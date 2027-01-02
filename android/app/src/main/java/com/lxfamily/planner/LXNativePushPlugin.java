package com.lxfamily.planner;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.android.gms.common.ConnectionResult;
import com.google.android.gms.common.GoogleApiAvailability;
import com.google.android.gms.tasks.Tasks;
import com.google.firebase.messaging.FirebaseMessaging;

import java.util.concurrent.TimeUnit;

@CapacitorPlugin(name = "LXNativePush")
public class LXNativePushPlugin extends Plugin {

    @PluginMethod
    public void diagnose(PluginCall call) {
        JSObject result = new JSObject();
        int playServicesStatus = GoogleApiAvailability
            .getInstance()
            .isGooglePlayServicesAvailable(getContext());
        result.put("playServicesStatus", playServicesStatus);
        result.put(
            "playServicesMessage",
            GoogleApiAvailability.getInstance().getErrorString(playServicesStatus)
        );
        result.put(
            "playServicesAvailable",
            playServicesStatus == ConnectionResult.SUCCESS
        );
        result.put("packageName", getContext().getPackageName());

        call.resolve(result);
    }

    @PluginMethod
    public void getToken(PluginCall call) {
        int playServicesStatus = GoogleApiAvailability
            .getInstance()
            .isGooglePlayServicesAvailable(getContext());
        if (playServicesStatus != ConnectionResult.SUCCESS) {
            String status = GoogleApiAvailability
                .getInstance()
                .getErrorString(playServicesStatus);
            call.reject(
                "Google Play-Dienste sind nicht bereit: " + status + ".",
                "PLAY_SERVICES_" + playServicesStatus
            );
            return;
        }

        LXApplication application = (LXApplication) getContext().getApplicationContext();
        String server = call.getString("serverUrl", "");
        String expected = call.getString("projectId", "");
        JSObject options = call.getObject("androidConfig");
        PushProject project = options == null ? application.bundledProject(server) :
            new PushProject(server, options.getString("projectId"), options.getString("applicationId"),
                options.getString("senderId"), options.getString("apiKey"));
        application.pushWorker.execute(() -> {
            if (project == null ||
                !project.validFor(LXServerPreferencesPlugin.selectedServer(application), expected)) {
                call.reject("Firebase project mismatch", "FIREBASE_PROJECT_MISMATCH");
                return;
            }
            try {
                application.select(project);
                FirebaseMessaging messaging = FirebaseMessaging.getInstance();
                String token = Tasks.await(messaging.getToken(), 20, TimeUnit.SECONDS);
                if (token == null || token.trim().isEmpty() ||
                    !server.equals(LXServerPreferencesPlugin.selectedServer(application))) {
                    call.reject("No current Firebase token.", "FCM_TOKEN_EMPTY");
                    return;
                }
                messaging.setAutoInitEnabled(true);
                JSObject result = new JSObject();
                result.put("value", token);
                result.put("projectId", project.projectId());
                result.put("applicationId", project.applicationId());
                result.put("senderId", project.senderId());
                call.resolve(result);
            } catch (Exception error) {
                call.reject("Firebase registration failed.", "FCM_TOKEN_FAILED", error);
            }
        });
    }

    @PluginMethod
    public void unregister(PluginCall call) {
        LXApplication application = (LXApplication) getContext().getApplicationContext();
        application.pushWorker.execute(() -> {
            try {
                application.revoke();
                call.resolve();
            } catch (Exception error) {
                call.reject("Firebase token revocation failed.", "FCM_DELETE_FAILED", error);
            }
        });
    }
}
