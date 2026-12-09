package dev.rusbich.missyou;

import android.app.job.JobInfo;
import android.app.job.JobParameters;
import android.app.job.JobScheduler;
import android.app.job.JobService;
import android.content.ComponentName;
import android.content.Context;
import android.os.Handler;
import android.os.Looper;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import org.json.JSONObject;

public class SyncJob extends JobService {
    private static final int DEBOUNCE_ID=4011;
    private static final int PERIODIC_ID=4012;
    private static final Handler handler=new Handler(Looper.getMainLooper());
    private static final ExecutorService executor=Executors.newSingleThreadExecutor();
    private static final Object lock=new Object();
    private static Runnable delayed;
    private static boolean busy=false;
    static volatile String status="Нет подключения";
    static volatile String widgetStatus="";

    static void debounce(Context c) {
        Context app=c.getApplicationContext();
        synchronized(lock) {
            if (delayed!=null) handler.removeCallbacks(delayed);
            delayed=() -> runNow(app,null);
            handler.postDelayed(delayed,5000);
        }
        // OS fallback when the process has been stopped; may be delayed by battery policy.
        schedule(app,DEBOUNCE_ID,5000,false);
    }
    static void schedulePeriodic(Context c) {
        schedule(c,PERIODIC_ID,0,true);
    }
    private static void schedule(Context c,int id,long delay,boolean periodic) {
        JobScheduler js=(JobScheduler)c.getSystemService(Context.JOB_SCHEDULER_SERVICE);
        JobInfo.Builder b=new JobInfo.Builder(id,new ComponentName(c,SyncJob.class))
                .setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY)
                .setPersisted(periodic);
        if(periodic) b.setPeriodic(15*60*1000L);
        else b.setMinimumLatency(delay);
        try { js.schedule(b.build()); } catch (RuntimeException e) { android.util.Log.e("MissYou", "Job scheduling failed", e); }
    }
    static void runNow(Context context,Runnable finished) {
        Context app=context.getApplicationContext();
        executor.execute(() -> {
            synchronized(lock) {
                if(busy) { if(finished!=null) finished.run(); return; }
                busy=true;
            }
            try { sync(app); }
            finally {
                synchronized(lock) { busy=false; }
                if(finished!=null) finished.run();
            }
        });
    }
    private static void sync(Context c) {
        String key=Store.key(c);
        if(key.isEmpty()) { status="Введите API_KEY"; widgetStatus=status; MissWidget.refresh(c); return; }
        status="Подключено";
        int n=Store.pending(c);
        if(n>0 && System.currentTimeMillis()-Store.lastTap(c)>=5000) {
            // Cloudflare Worker limits batches to 10,000.
            int amount=Math.min(n,10000);
            widgetStatus="Отправляем ♥ × "+amount;
            MissWidget.refresh(c);
            try {
                JSONObject payload=new JSONObject().put("amount",amount);
                JSONObject result=call("/miss?id="+Store.USER_ID,"POST",payload,key);
                if(result.optBoolean("success",false)) {
                    Store.confirmed(c,amount);
                    widgetStatus=Store.pending(c)>0?"Ожидают отправки: "+Store.pending(c):"Отправлено ✓ × "+amount;
                } else { widgetStatus="Ошибка отправки"; }
            } catch(Exception e) { status="Ошибка отправки: "+e.getClass().getSimpleName()+" "+e.getMessage(); widgetStatus="Ожидает сети / ошибка API"; }
        }
        try {
            JSONObject result=call("/stats?id="+Store.USER_ID,"GET",null,key);
            Store.stats(c,result.getInt("sent"),result.getInt("received"));
        } catch(Exception e) { status="Ошибка API: "+e.getClass().getSimpleName()+" "+e.getMessage(); }
        MissWidget.refresh(c);
    }
    private static JSONObject call(String path,String method,JSONObject body,String key) throws Exception {
        HttpURLConnection conn=(HttpURLConnection)new URL(Store.BASE+path).openConnection();
        conn.setConnectTimeout(8000);
        conn.setReadTimeout(8000);
        conn.setRequestMethod(method);
        conn.setRequestProperty("Authorization","Bearer "+key);
        if(body!=null) {
            conn.setDoOutput(true);
            conn.setRequestProperty("Content-Type","application/json");
            try(java.io.OutputStream out=conn.getOutputStream()) {
                out.write(body.toString().getBytes(StandardCharsets.UTF_8));
            }
        }
        try {
            if(conn.getResponseCode()<200 || conn.getResponseCode()>=300)
                throw new IllegalStateException("HTTP "+conn.getResponseCode());
            try(InputStream in=conn.getInputStream()) {
                return new JSONObject(new String(readBytes(in),StandardCharsets.UTF_8));
            }
        } finally { conn.disconnect(); }
    }
    private static byte[] readBytes(InputStream in) throws java.io.IOException {
        java.io.ByteArrayOutputStream out=new java.io.ByteArrayOutputStream();
        byte[] buf=new byte[4096]; int n;
        while((n=in.read(buf))!=-1) out.write(buf,0,n);
        return out.toByteArray();
    }
    @Override public boolean onStartJob(JobParameters params) {
        runNow(this,() -> jobFinished(params,false));
        return true;
    }
    @Override public boolean onStopJob(JobParameters params) {
        return true;
    }
}
