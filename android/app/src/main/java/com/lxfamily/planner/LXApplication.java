package com.lxfamily.planner;

import android.app.Application;
import android.content.SharedPreferences;

import com.google.android.gms.tasks.Tasks;
import com.google.firebase.FirebaseApp;
import com.google.firebase.FirebaseOptions;
import com.google.firebase.messaging.FirebaseMessaging;

import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;

/** Firebase Messaging uses the default app. Restore it before services start
 * and serialize all project changes, including changes while LX is reloading. */
public class LXApplication extends Application {
    final ExecutorService pushWorker = Executors.newSingleThreadExecutor();
    private SharedPreferences saved;
    private PushProject active;
    private FirebaseApp app;

    @Override
    public void onCreate() {
        super.onCreate();
        saved = getSharedPreferences("lx_push_project", MODE_PRIVATE);
        String selected = LXServerPreferencesPlugin.selectedServer(this);
        if (saved.contains("server")) {
            PushProject previous = new PushProject(saved.getString("server", ""),
                saved.getString("projectId", ""), saved.getString("applicationId", ""),
                saved.getString("senderId", ""), saved.getString("apiKey", ""));
            if (previous.validFor(previous.server(), previous.projectId())) {
                initialize(previous);
                if (!selected.equals(previous.server()) || saved.getBoolean("revoking", false)) {
                    revokeAsync();
                }
            }
        } else if (!saved.getBoolean("migrated", false)) {
            // Only pre-1.23 installations already have a selected server here.
            if (!selected.isEmpty()) {
                PushProject bundled = bundledProject(selected);
                if (bundled != null && bundled.validFor(selected, bundled.projectId())) {
                    initialize(bundled);
                    persist(false);
                }
            }
            saved.edit().putBoolean("migrated", true).apply();
        }
    }

    PushProject bundledProject(String server) {
        FirebaseOptions options = FirebaseOptions.fromResource(this);
        if (options == null) return null;
        return new PushProject(server, options.getProjectId(), options.getApplicationId(),
            options.getGcmSenderId(), options.getApiKey());
    }

    private void initialize(PushProject project) {
        FirebaseOptions options = new FirebaseOptions.Builder()
            .setApplicationId(project.applicationId()).setProjectId(project.projectId())
            .setGcmSenderId(project.senderId()).setApiKey(project.apiKey()).build();
        app = FirebaseApp.initializeApp(this, options);
        active = project;
    }

    private void persist(boolean revoking) {
        saved.edit().putString("server", active.server()).putString("projectId", active.projectId())
            .putString("applicationId", active.applicationId()).putString("senderId", active.senderId())
            .putString("apiKey", active.apiKey()).putBoolean("revoking", revoking).apply();
    }

    void select(PushProject project) throws Exception {
        if (!project.equals(active) || saved.getBoolean("revoking", false)) {
            revoke();
            initialize(project);
        }
        persist(false);
    }

    void revokeAsync() {
        pushWorker.execute(() -> {
            try {
                revoke();
            } catch (Exception offline) {
                // Retry on process restart or before requesting another token.
            }
        });
    }

    void revoke() throws Exception {
        if (app == null) return;
        persist(true);
        FirebaseMessaging messaging = FirebaseMessaging.getInstance();
        messaging.setAutoInitEnabled(false);
        Tasks.await(messaging.deleteToken(), 12, TimeUnit.SECONDS);
        app.delete();
        app = null;
        active = null;
        saved.edit().clear().putBoolean("migrated", true).apply();
    }
}
