package com.example.call_navigator;

import android.app.Service;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.PixelFormat;
import android.os.Build;
import android.os.IBinder;
import android.provider.Settings;
import android.telecom.TelecomManager;
import android.util.Log;
import android.view.Gravity;
import android.view.LayoutInflater;
import android.view.MotionEvent;
import android.view.View;
import android.view.WindowManager;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.content.Context;
import android.graphics.drawable.GradientDrawable;

/**
 * Overlay service that shows a floating call window over any app
 * Works even when not the default dialer
 */
public class CallOverlayService extends Service {
    private static final String TAG = "CallOverlayService";
    
    public static final String ACTION_SHOW_CALL = "SHOW_CALL";
    public static final String ACTION_HIDE_CALL = "HIDE_CALL";
    public static final String ACTION_UPDATE_DURATION = "UPDATE_DURATION";
    public static final String EXTRA_PHONE_NUMBER = "phone_number";
    public static final String EXTRA_CALL_DURATION = "call_duration";
    public static final String EXTRA_CALL_STATE = "call_state";
    public static final String EXTRA_CONTACT_NAME = "contact_name";
    
    private WindowManager windowManager;
    private View callOverlay;
    private TextView phoneNumberText;
    private TextView contactNameText;
    private TextView durationText;
    private TextView statusText;
    private Button endCallButton;
    private Button muteButton;
    private Button speakerButton;
    
    private boolean isShowing = false;
    private String currentPhoneNumber = "";
    private String currentState = "";

    @Override
    public void onCreate() {
        super.onCreate();
        windowManager = (WindowManager) getSystemService(WINDOW_SERVICE);
        createCallOverlay();
        Log.d(TAG, "CallOverlayService created");
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (intent != null && intent.getAction() != null) {
            String action = intent.getAction();
            Log.d(TAG, "onStartCommand: " + action);
            
            switch (action) {
                case ACTION_SHOW_CALL:
                    String phoneNumber = intent.getStringExtra(EXTRA_PHONE_NUMBER);
                    String contactName = intent.getStringExtra(EXTRA_CONTACT_NAME);
                    String callState = intent.getStringExtra(EXTRA_CALL_STATE);
                    showCallOverlay(phoneNumber, callState, contactName);
                    break;
                case ACTION_HIDE_CALL:
                    hideCallOverlay();
                    break;
                case ACTION_UPDATE_DURATION:
                    String duration = intent.getStringExtra(EXTRA_CALL_DURATION);
                    updateCallDuration(duration);
                    break;
            }
        }
        return START_STICKY;
    }

    private void createCallOverlay() {
        // Create the overlay layout programmatically
        callOverlay = new LinearLayout(this);
        LinearLayout layout = (LinearLayout) callOverlay;
        layout.setOrientation(LinearLayout.VERTICAL);
        layout.setPadding(20, 20, 20, 20);
        
        // Set background
        GradientDrawable background = new GradientDrawable();
        background.setColor(Color.parseColor("#1E1E1E"));
        background.setCornerRadius(20);
        layout.setBackground(background);
        
        // Contact name (optional)
        contactNameText = new TextView(this);
        contactNameText.setTextColor(Color.WHITE);
        contactNameText.setTextSize(18);
        contactNameText.setGravity(Gravity.CENTER);
        contactNameText.setText("");
        layout.addView(contactNameText);

        // Phone number display
        phoneNumberText = new TextView(this);
        phoneNumberText.setTextColor(Color.parseColor("#BDBDBD"));
        phoneNumberText.setTextSize(14);
        phoneNumberText.setGravity(Gravity.CENTER);
        phoneNumberText.setText("Unknown");
        layout.addView(phoneNumberText);
        
        // Call status
        statusText = new TextView(this);
        statusText.setTextColor(Color.GREEN);
        statusText.setTextSize(14);
        statusText.setGravity(Gravity.CENTER);
        statusText.setText("Calling...");
        layout.addView(statusText);
        
        // Duration display
        durationText = new TextView(this);
        durationText.setTextColor(Color.WHITE);
        durationText.setTextSize(16);
        durationText.setGravity(Gravity.CENTER);
        durationText.setText("00:00");
        layout.addView(durationText);
        
        // Button container
        LinearLayout buttonContainer = new LinearLayout(this);
        buttonContainer.setOrientation(LinearLayout.HORIZONTAL);
        buttonContainer.setGravity(Gravity.CENTER);
        
        // Mute button
        muteButton = createCallButton("Mute", Color.BLUE);
        muteButton.setOnClickListener(v -> {
            try {
                CallTrackingInCallService.setMutedState(true);
            } catch (Exception e) {
                Log.e(TAG, "Mute failed", e);
            }
        });
        buttonContainer.addView(muteButton);
        
        // Speaker button
        speakerButton = createCallButton("Speaker", Color.CYAN);
        speakerButton.setOnClickListener(v -> {
            try {
                CallTrackingInCallService.setSpeaker(true);
            } catch (Exception e) {
                Log.e(TAG, "Speaker failed", e);
            }
        });
        buttonContainer.addView(speakerButton);
        
        // End call button
        endCallButton = createCallButton("End", Color.RED);
        endCallButton.setOnClickListener(v -> {
            try {
                CallTrackingInCallService.endCurrentCall();
                hideCallOverlay();
            } catch (Exception e) {
                Log.e(TAG, "End call failed", e);
                // Fallback - try to end via TelecomManager
                TelecomManager tm = (TelecomManager) getSystemService(Context.TELECOM_SERVICE);
                if (tm != null && Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                    tm.endCall();
                }
            }
        });
        buttonContainer.addView(endCallButton);
        
        layout.addView(buttonContainer);
        
        // Make the overlay draggable
        makeOverlayDraggable();
    }
    
    private Button createCallButton(String text, int color) {
        Button button = new Button(this);
        button.setText(text);
        button.setTextColor(Color.WHITE);
        button.setTextSize(12);
        
        GradientDrawable bg = new GradientDrawable();
        bg.setColor(color);
        bg.setCornerRadius(15);
        button.setBackground(bg);
        
        LinearLayout.LayoutParams params = new LinearLayout.LayoutParams(
            120, 80);
        params.setMargins(5, 10, 5, 5);
        button.setLayoutParams(params);
        
        return button;
    }
    
    private void makeOverlayDraggable() {
        callOverlay.setOnTouchListener(new View.OnTouchListener() {
            private int initialX, initialY;
            private float initialTouchX, initialTouchY;

            @Override
            public boolean onTouch(View v, MotionEvent event) {
                switch (event.getAction()) {
                    case MotionEvent.ACTION_DOWN:
                        initialX = ((WindowManager.LayoutParams) callOverlay.getLayoutParams()).x;
                        initialY = ((WindowManager.LayoutParams) callOverlay.getLayoutParams()).y;
                        initialTouchX = event.getRawX();
                        initialTouchY = event.getRawY();
                        return true;
                    case MotionEvent.ACTION_MOVE:
                        WindowManager.LayoutParams params = (WindowManager.LayoutParams) callOverlay.getLayoutParams();
                        params.x = initialX + (int) (event.getRawX() - initialTouchX);
                        params.y = initialY + (int) (event.getRawY() - initialTouchY);
                        windowManager.updateViewLayout(callOverlay, params);
                        return true;
                }
                return false;
            }
        });
    }

    private void showCallOverlay(String phoneNumber, String callState, String contactName) {
        if (!Settings.canDrawOverlays(this)) {
            Log.e(TAG, "Overlay permission not granted");
            return;
        }
        
        if (isShowing) {
            updateCallInfo(phoneNumber, callState, contactName);
            return;
        }

        try {
            WindowManager.LayoutParams params = new WindowManager.LayoutParams(
                WindowManager.LayoutParams.WRAP_CONTENT,
                WindowManager.LayoutParams.WRAP_CONTENT,
                Build.VERSION.SDK_INT >= Build.VERSION_CODES.O ?
                    WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY :
                    WindowManager.LayoutParams.TYPE_PHONE,
                WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE |
                WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
                PixelFormat.TRANSLUCENT
            );
            
            params.gravity = Gravity.TOP | Gravity.START;
            params.x = 50;
            params.y = 100;
            
            windowManager.addView(callOverlay, params);
            isShowing = true;
            
            updateCallInfo(phoneNumber, callState, contactName);
            Log.d(TAG, "Call overlay shown for: " + phoneNumber);
            
        } catch (Exception e) {
            Log.e(TAG, "Failed to show overlay", e);
        }
    }
    
    private void updateCallInfo(String phoneNumber, String callState, String contactName) {
        if (phoneNumber != null && !phoneNumber.isEmpty()) {
            currentPhoneNumber = phoneNumber;
            phoneNumberText.setText(phoneNumber);
        }
        if (contactName != null && !contactName.isEmpty()) {
            contactNameText.setText(contactName);
            contactNameText.setVisibility(View.VISIBLE);
        } else {
            contactNameText.setText("");
            contactNameText.setVisibility(View.GONE);
        }
        
        if (callState != null) {
            currentState = callState;
            switch (callState) {
                case "DIALING":
                    statusText.setText("Calling...");
                    statusText.setTextColor(Color.YELLOW);
                    break;
                case "CONNECTED":
                    statusText.setText("Connected");
                    statusText.setTextColor(Color.GREEN);
                    break;
                case "RINGING":
                    statusText.setText("Incoming Call");
                    statusText.setTextColor(Color.CYAN);
                    break;
                default:
                    statusText.setText("In Call");
                    statusText.setTextColor(Color.WHITE);
                    break;
            }
        }
    }
    
    private void updateCallDuration(String duration) {
        if (isShowing && duration != null) {
            durationText.setText(duration);
        }
    }

    private void hideCallOverlay() {
        if (isShowing && callOverlay != null) {
            try {
                windowManager.removeView(callOverlay);
                isShowing = false;
                Log.d(TAG, "Call overlay hidden");
            } catch (Exception e) {
                Log.e(TAG, "Failed to hide overlay", e);
            }
        }
    }

    @Override
    public void onDestroy() {
        hideCallOverlay();
        Log.d(TAG, "CallOverlayService destroyed");
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }
}
