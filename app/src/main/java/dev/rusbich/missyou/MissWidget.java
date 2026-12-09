package dev.rusbich.missyou;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.widget.RemoteViews;

public class MissWidget extends AppWidgetProvider {
    static final String TAP = "dev.rusbich.missyou.TAP";
    @Override public void onReceive(Context context, Intent intent) {
        super.onReceive(context,intent);
        if (TAP.equals(intent.getAction())) {
            Store.tap(context);
            SyncJob.widgetStatus="";
            refresh(context);
            SyncJob.debounce(context);
        }
    }
    @Override public void onUpdate(Context context, AppWidgetManager manager,int[] widgetIds) {
        refresh(context);
        SyncJob.schedulePeriodic(context);
        SyncJob.runNow(context,null);
    }
    static void refresh(Context context) {
        AppWidgetManager manager=AppWidgetManager.getInstance(context);
        int[] ids=manager.getAppWidgetIds(new ComponentName(context,MissWidget.class));
        for (int id: ids) {
            RemoteViews view=new RemoteViews(context.getPackageName(),R.layout.widget);
            view.setTextViewText(R.id.sent,String.valueOf(Store.sent(context)+Store.pending(context)));
            view.setTextViewText(R.id.received,String.valueOf(Store.received(context)));
            int n=Store.pending(context);
            view.setTextViewText(R.id.status,!SyncJob.widgetStatus.isEmpty()?SyncJob.widgetStatus:(n>0?"♥ × "+n+" · отправка через 5 сек.":"Скучаю по тебе"));
            Intent intent=new Intent(context,MissWidget.class).setAction(TAP);
            PendingIntent tap=PendingIntent.getBroadcast(context,0,intent,
                    PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            view.setOnClickPendingIntent(R.id.widget_root,tap);
            view.setOnClickPendingIntent(R.id.sent,tap);
            view.setOnClickPendingIntent(R.id.received,tap);
            view.setOnClickPendingIntent(R.id.status,tap);
            manager.updateAppWidget(id,view);
        }
    }
}
