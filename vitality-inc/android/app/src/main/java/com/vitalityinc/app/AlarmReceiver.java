package com.vitalityinc.app;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.Build;

import org.json.JSONArray;
import org.json.JSONObject;

/** Rappels « Pou fè jodi a » : textes neutres (ni nom, ni montant), reprogrammés après un redémarrage. */
public class AlarmReceiver extends BroadcastReceiver {
    private static final int MAX = 12;
    static final String PREFS = "rapel";

    @Override
    public void onReceive(Context ctx, Intent intent) {
        if (Intent.ACTION_BOOT_COMPLETED.equals(intent.getAction())) {
            scheduleAll(ctx, ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString("list", "[]"));
            return;
        }
        show(ctx, intent.getIntExtra("id", 1), intent.getStringExtra("title"), intent.getStringExtra("body"));
    }

    static int scheduleAll(Context ctx, String json) {
        AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
        for (int i = 0; i < MAX; i++) am.cancel(pending(ctx, i, "", ""));
        JSONArray list;
        try { list = new JSONArray(json == null ? "[]" : json); } catch (Exception e) { return 0; }
        int n = 0;
        for (int i = 0; i < list.length() && i < MAX; i++) {
            JSONObject a = list.optJSONObject(i);
            if (a == null || a.optLong("at") <= System.currentTimeMillis()) continue;
            am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, a.optLong("at"), pending(ctx, i, a.optString("title"), a.optString("body")));
            n++;
        }
        return n;
    }

    private static PendingIntent pending(Context ctx, int i, String title, String body) {
        Intent it = new Intent(ctx, AlarmReceiver.class).putExtra("title", title).putExtra("body", body).putExtra("id", i);
        return PendingIntent.getBroadcast(ctx, 1000 + i, it, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    private static void show(Context ctx, int id, String title, String body) {
        NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
        MainActivity.createChannel(ctx);
        Intent open = new Intent(ctx, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        PendingIntent pi = PendingIntent.getActivity(ctx, 0, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(ctx, MainActivity.CHANNEL) : new Notification.Builder(ctx);
        b.setSmallIcon(R.drawable.ic_notif).setContentTitle(title == null ? "VITALITY INC." : title).setContentText(body == null ? "" : body)
                .setColor(0xFF0E2A50).setAutoCancel(true).setContentIntent(pi).setVisibility(Notification.VISIBILITY_PRIVATE);
        try { nm.notify(id, b.build()); } catch (SecurityException ignored) { /* notifications refusées */ }
    }
}
