package dev.rusbich.missyou;

import android.app.Activity;
import android.os.Bundle;
import android.graphics.Color;
import android.view.Gravity;
import android.widget.Button;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.TextView;

public class MainActivity extends Activity {
    private TextView message;
    @Override public void onCreate(Bundle b) {
        super.onCreate(b);
        LinearLayout layout=new LinearLayout(this);
        layout.setOrientation(LinearLayout.VERTICAL);
        layout.setPadding(42,65,42,32);
        layout.setBackgroundColor(Color.rgb(33,28,36));
        TextView title=new TextView(this);
        title.setText("♥  Miss You");
        title.setTextSize(32);
        title.setTextColor(Color.rgb(255,134,165));
        layout.addView(title);
        TextView intro=new TextView(this);
        intro.setText("Введи API_KEY из Cloudflare. Он останется только на телефоне. Затем добавь виджет Miss You на главный экран.");
        intro.setTextColor(Color.WHITE);
        intro.setTextSize(16);
        intro.setPadding(0,20,0,22);
        layout.addView(intro);
        EditText key=new EditText(this);
        key.setSingleLine(true);
        key.setHint("Cloudflare API_KEY");
        key.setText(Store.key(this));
        key.setTextColor(Color.WHITE);
        key.setHintTextColor(Color.LTGRAY);
        key.setInputType( android.text.InputType.TYPE_CLASS_TEXT | android.text.InputType.TYPE_TEXT_VARIATION_PASSWORD );
        layout.addView(key);
        if(!Store.key(this).isEmpty()) key.setVisibility(android.view.View.GONE);
        Button save=new Button(this);
        save.setText(Store.key(this).isEmpty()?"Сохранить и обновить":"Обновить счётчики");
        layout.addView(save);
        Button change=new Button(this);
        change.setText("Изменить API-ключ");
        layout.addView(change);
        change.setOnClickListener(v -> key.setVisibility(android.view.View.VISIBLE));
        message=new TextView(this);
        message.setTextColor(Color.WHITE);
        message.setGravity(Gravity.CENTER_HORIZONTAL);
        message.setPadding(0,18,0,0);
        layout.addView(message);
        save.setOnClickListener(v -> {
            String entered=key.getText().toString().trim();
            if (entered.isEmpty()) { message.setText("Укажи API_KEY"); return; }
            Store.setKey(this,entered);
            key.setVisibility(android.view.View.GONE);
            save.setText("Обновить счётчики");
            MissWidget.refresh(this);
            SyncJob.schedulePeriodic(this);
            message.setText("Ключ сохранён. Обновляю счётчики…");
            SyncJob.runNow(this, () -> runOnUiThread(() -> message.setText(SyncJob.status+"\nОтправлено: "+Store.sent(this)+" / Получено: "+Store.received(this))));
        });
        setContentView(layout);
        SyncJob.schedulePeriodic(this);
    }
}
