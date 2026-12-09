package dev.rusbich.missyou;

import android.content.Context;
import android.content.SharedPreferences;

final class Store {
    static final String BASE = "https://miss-you.rusbich3.workers.dev";
    static final String USER_ID = "1275595137";
    private static SharedPreferences p(Context c) {
        return c.getApplicationContext().getSharedPreferences("miss_you", Context.MODE_PRIVATE);
    }
    static synchronized String key(Context c) { return p(c).getString("api_key", "").trim(); }
    static synchronized void setKey(Context c, String key) {
        p(c).edit().putString("api_key", key.trim()).apply();
    }
    static synchronized int pending(Context c) { return p(c).getInt("pending", 0); }
    static synchronized void tap(Context c) {
        SharedPreferences s=p(c);
        s.edit().putLong("lastTap",System.currentTimeMillis()).putInt("pending", Math.min(1000000, s.getInt("pending",0)+1)).apply();
    }
    static synchronized void confirmed(Context c, int amount) {
        SharedPreferences s=p(c);
        int current=s.getInt("pending",0);
        s.edit().putInt("pending", Math.max(0,current-amount))
            .putInt("sent",s.getInt("sent",0)+amount).apply();
    }
    static synchronized int sent(Context c) { return p(c).getInt("sent",0); }
    static synchronized int received(Context c) { return p(c).getInt("received",0); }
    static synchronized void stats(Context c,int sent,int received) {
        p(c).edit().putInt("sent",sent).putInt("received",received).apply();
    }
    static synchronized long lastTap(Context c) { return p(c).getLong("lastTap",0); }
    private Store() {}
}
