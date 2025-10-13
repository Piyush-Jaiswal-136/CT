package com.example.call_navigator;

import android.app.Activity;
import android.content.Intent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.IntentFilter;
import android.graphics.Color;
import android.graphics.drawable.GradientDrawable;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.util.Log;
import android.view.Gravity;
import android.view.View;
import android.view.WindowManager;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;

/**
 * Native active call UI for ongoing calls when user is outside the app
 * Provides full call control functionality
 */
public class ActiveCallActivity extends Activity {
    private static final String TAG = "ActiveCallActivity";
    
    public static final String EXTRA_CALL_NUMBER = "extra_call_number";
    public static final String EXTRA_CONTACT_NAME = "extra_contact_name";
    public static final String EXTRA_CALL_DURATION = "extra_call_duration";
    private static final String EXTRA_CALL_STATE = "extra_call_state_internal";
    
    private TextView phoneNumberText;
    private TextView contactNameText;
    private TextView durationText;
    private Button endCallButton;
    private Button muteButton;
    private Button speakerButton;
    private Button holdButton;
    private Button keypadButton;
    private Button addCallButton;
    
    private Handler durationHandler;
    private Runnable durationRunnable;
    private long callStartTime = 0;
    private boolean isMuted = false;
    private boolean isSpeakerOn = false;
    private boolean isOnHold = false;
    private String currentState = "DIALING";
    private final BroadcastReceiver disconnectReceiver = new BroadcastReceiver() {
        @Override
        public void onReceive(Context context, Intent intent) {
            try {
                String action = intent.getAction();
                if (CallTrackingInCallService.ACTION_CALL_DISCONNECTED.equals(action)) {
                    Log.d(TAG, "Received disconnect broadcast, finishing ActiveCallActivity");
                    finish();
                }
            } catch (Throwable ignored) {}
        }
    };
    
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        
        // Configure for call screen behavior
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O_MR1) {
                setShowWhenLocked(true);
                setTurnScreenOn(true);
            } else {
                getWindow().addFlags(
                    WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED |
                    WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON |
                    WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON
                );
            }
        } catch (Throwable ignored) {}
        
        createUI();
        updateCallInfo();
        startDurationTimer();
        try {
            IntentFilter f = new IntentFilter(CallTrackingInCallService.ACTION_CALL_DISCONNECTED);
            registerReceiver(disconnectReceiver, f);
        } catch (Throwable ignored) {}
        
        Log.d(TAG, "ActiveCallActivity created");
    }
    
    private void createUI() {
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setBackgroundColor(Color.parseColor("#13151A"));
        root.setGravity(Gravity.CENTER_HORIZONTAL);
        int padH = (int)(32 * getResources().getDisplayMetrics().density);
        int padV = (int)(48 * getResources().getDisplayMetrics().density);
        root.setPadding(padH, padV, padH, padV);
        
        // Contact name (if available)
        contactNameText = new TextView(this);
        contactNameText.setTextColor(Color.WHITE);
        contactNameText.setTextSize(26);
        contactNameText.setGravity(Gravity.CENTER);
        contactNameText.setText("");
        contactNameText.setVisibility(View.GONE);
        LinearLayout.LayoutParams nameParams = new LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.MATCH_PARENT, 
            LinearLayout.LayoutParams.WRAP_CONTENT
        );
        nameParams.setMargins(0, 0, 0, 10);
        root.addView(contactNameText, nameParams);
        
        // Phone number display
        phoneNumberText = new TextView(this);
        phoneNumberText.setTextColor(Color.parseColor("#9AA3B2"));
        phoneNumberText.setTextSize(18);
        phoneNumberText.setGravity(Gravity.CENTER);
        phoneNumberText.setText("Unknown");
        LinearLayout.LayoutParams numberParams = new LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.MATCH_PARENT, 
            LinearLayout.LayoutParams.WRAP_CONTENT
        );
        numberParams.setMargins(0, 0, 0, 30);
        root.addView(phoneNumberText, numberParams);
        
        // Duration display
        durationText = new TextView(this);
        durationText.setTextColor(Color.parseColor("#4CAF50"));
        durationText.setTextSize(16);
        durationText.setGravity(Gravity.CENTER);
        durationText.setText("00:00");
        LinearLayout.LayoutParams durationParams = new LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.MATCH_PARENT, 
            LinearLayout.LayoutParams.WRAP_CONTENT
        );
        durationParams.setMargins(0, 0, 0, 50);
        root.addView(durationText, durationParams);
        
        // First row of buttons
        LinearLayout firstButtonRow = new LinearLayout(this);
        firstButtonRow.setOrientation(LinearLayout.HORIZONTAL);
        firstButtonRow.setGravity(Gravity.CENTER);
        LinearLayout.LayoutParams firstRowParams = new LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.MATCH_PARENT, 
            LinearLayout.LayoutParams.WRAP_CONTENT
        );
        firstRowParams.setMargins(0, 20, 0, 20);
        
        // Mute button
        muteButton = createCallButton("Mute", Color.parseColor("#2E6CF6"));
        muteButton.setOnClickListener(v -> toggleMute());
        firstButtonRow.addView(muteButton);
        
        // Speaker button
        speakerButton = createCallButton("Speaker", Color.parseColor("#00BCD4"));
        speakerButton.setOnClickListener(v -> toggleSpeaker());
        firstButtonRow.addView(speakerButton);
        
        // Hold button
        holdButton = createCallButton("Hold", Color.parseColor("#FF9800"));
        holdButton.setOnClickListener(v -> toggleHold());
        firstButtonRow.addView(holdButton);
        
        root.addView(firstButtonRow, firstRowParams);
        
        // Second row of buttons
        LinearLayout secondButtonRow = new LinearLayout(this);
        secondButtonRow.setOrientation(LinearLayout.HORIZONTAL);
        secondButtonRow.setGravity(Gravity.CENTER);
        LinearLayout.LayoutParams secondRowParams = new LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.MATCH_PARENT, 
            LinearLayout.LayoutParams.WRAP_CONTENT
        );
        secondRowParams.setMargins(0, 0, 0, 30);
        
        // Keypad button
        keypadButton = createCallButton("Keypad", Color.parseColor("#7C3AED"));
        keypadButton.setOnClickListener(v -> showKeypad());
        secondButtonRow.addView(keypadButton);
        
        // Add call button
        addCallButton = createCallButton("Add Call", Color.parseColor("#607D8B"));
        addCallButton.setOnClickListener(v -> addCall());
        secondButtonRow.addView(addCallButton);
        
        // Back to app button
        Button backToAppButton = createCallButton("Back to App", Color.parseColor("#4B5563"));
        backToAppButton.setOnClickListener(v -> backToApp());
        secondButtonRow.addView(backToAppButton);
        
        root.addView(secondButtonRow, secondRowParams);
        
        // End call button (full width)
        endCallButton = createCallButton("End Call", Color.parseColor("#EF4444"));
        LinearLayout.LayoutParams endCallParams = new LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.MATCH_PARENT, 
            (int)(56 * getResources().getDisplayMetrics().density)
        );
        endCallParams.setMargins(20, 20, 20, 0);
        endCallButton.setLayoutParams(endCallParams);
        endCallButton.setOnClickListener(v -> endCall());
        
        root.addView(endCallButton, endCallParams);
        setContentView(root);
    }
    
    private Button createCallButton(String text, int color) {
        Button button = new Button(this);
        button.setText(text);
        button.setTextColor(Color.WHITE);
        button.setTextSize(14);
        
        GradientDrawable bg = new GradientDrawable();
        bg.setColor(color);
        bg.setCornerRadius(22);
        button.setBackground(bg);
        
        LinearLayout.LayoutParams params = new LinearLayout.LayoutParams(
            0, (int)(56 * getResources().getDisplayMetrics().density), 1f
        );
        params.setMargins((int)(8 * getResources().getDisplayMetrics().density), 0, (int)(8 * getResources().getDisplayMetrics().density), 0);
        button.setLayoutParams(params);
        
        return button;
    }
    
    private void updateCallInfo() {
        Intent intent = getIntent();
        if (intent != null) {
            String phoneNumber = intent.getStringExtra(EXTRA_CALL_NUMBER);
            String contactName = intent.getStringExtra(EXTRA_CONTACT_NAME);
            String duration = intent.getStringExtra(EXTRA_CALL_DURATION);
            String passedState = intent.getStringExtra(EXTRA_CALL_STATE);
            if (passedState != null) currentState = passedState;
            
            if (phoneNumber != null && !phoneNumber.isEmpty()) {
                phoneNumberText.setText(phoneNumber);
            }
            
            if (contactName != null && !contactName.isEmpty()) {
                contactNameText.setText(contactName);
                contactNameText.setVisibility(View.VISIBLE);
                phoneNumberText.setTextSize(18); // Make number smaller when name is shown
            }
            
            if (duration != null && !duration.isEmpty()) {
                durationText.setText(duration);
            }

            // Reflect state in UI
            if ("DIALING".equals(currentState) || "CONNECTING".equals(currentState)) {
                durationText.setText("Calling...");
                durationText.setTextColor(Color.parseColor("#FF9800"));
            } else {
                durationText.setTextColor(Color.parseColor("#4CAF50"));
            }
        }
    }
    
    private void toggleMute() {
        try {
            isMuted = !isMuted;
            boolean success = CallTrackingInCallService.setMutedState(isMuted);
            if (success) {
                muteButton.setText(isMuted ? "Unmute" : "Mute");
                muteButton.setBackground(createButtonBackground(
                    isMuted ? Color.parseColor("#FF5722") : Color.parseColor("#2196F3")
                ));
            }
        } catch (Exception e) {
            Log.e(TAG, "Mute toggle failed", e);
        }
    }
    
    private void toggleSpeaker() {
        try {
            isSpeakerOn = !isSpeakerOn;
            boolean success = CallTrackingInCallService.setSpeaker(isSpeakerOn);
            if (success) {
                speakerButton.setText(isSpeakerOn ? "Earpiece" : "Speaker");
                speakerButton.setBackground(createButtonBackground(
                    isSpeakerOn ? Color.parseColor("#FF5722") : Color.parseColor("#00BCD4")
                ));
            }
        } catch (Exception e) {
            Log.e(TAG, "Speaker toggle failed", e);
        }
    }
    
    private void toggleHold() {
        try {
            isOnHold = !isOnHold;
            boolean success = isOnHold ? 
                CallTrackingInCallService.holdCurrentCall() : 
                CallTrackingInCallService.unholdCurrentCall();
            if (success) {
                holdButton.setText(isOnHold ? "Unhold" : "Hold");
                holdButton.setBackground(createButtonBackground(
                    isOnHold ? Color.parseColor("#FF5722") : Color.parseColor("#FF9800")
                ));
                
                if (isOnHold) {
                    stopDurationTimer();
                    durationText.setText("On Hold");
                    durationText.setTextColor(Color.parseColor("#FF9800"));
                } else {
                    startDurationTimer();
                    durationText.setTextColor(Color.parseColor("#4CAF50"));
                }
            }
        } catch (Exception e) {
            Log.e(TAG, "Hold toggle failed", e);
        }
    }
    
    private void showKeypad() {
        // TODO: Implement keypad dialog or activity
        Log.d(TAG, "Keypad functionality not implemented yet");
    }
    
    private void addCall() {
        // TODO: Implement add call functionality
        Log.d(TAG, "Add call functionality not implemented yet");
    }
    
    private void backToApp() {
        try {
            Intent intent = new Intent(this, MainActivity.class);
            intent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
            intent.putExtra("navigateRoute", "/call");
            startActivity(intent);
        } catch (Exception e) {
            Log.e(TAG, "Failed to return to app", e);
        }
    }
    
    private void endCall() {
        try {
            CallTrackingInCallService.endCurrentCall();
            finish();
        } catch (Exception e) {
            Log.e(TAG, "End call failed", e);
            finish();
        }
    }
    
    private GradientDrawable createButtonBackground(int color) {
        GradientDrawable bg = new GradientDrawable();
        bg.setColor(color);
        bg.setCornerRadius(25);
        return bg;
    }
    
    private void startDurationTimer() {
        if (callStartTime == 0) {
            callStartTime = System.currentTimeMillis();
        }
        
        if (durationHandler != null && durationRunnable != null) {
            stopDurationTimer();
        }
        
        durationHandler = new Handler(Looper.getMainLooper());
        durationRunnable = new Runnable() {
            @Override
            public void run() {
                if (callStartTime > 0 && !isOnHold) {
                    long elapsed = System.currentTimeMillis() - callStartTime;
                    int seconds = (int) (elapsed / 1000);
                    int minutes = seconds / 60;
                    seconds = seconds % 60;
                    
                    String duration = String.format("%02d:%02d", minutes, seconds);
                    durationText.setText(duration);
                    
                    durationHandler.postDelayed(this, 1000);
                }
            }
        };
        durationHandler.post(durationRunnable);
    }
    
    private void stopDurationTimer() {
        if (durationHandler != null && durationRunnable != null) {
            durationHandler.removeCallbacks(durationRunnable);
        }
    }
    
    @Override
    protected void onDestroy() {
        stopDurationTimer();
        Log.d(TAG, "ActiveCallActivity destroyed");
        try { unregisterReceiver(disconnectReceiver); } catch (Throwable ignored) {}
        super.onDestroy();
    }
    
    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        updateCallInfo();
    }
    
    @Override
    public void onBackPressed() {
        // Don't allow back button to close the call screen
        // User must use End Call or Back to App buttons
    }
}
