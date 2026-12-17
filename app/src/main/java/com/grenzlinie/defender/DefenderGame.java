package com.grenzlinie.defender;

import android.app.Activity;
import android.os.Bundle;
import android.widget.TextView;

public class DefenderGame extends Activity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        
        try {
            TextView tv = new TextView(this);
            tv.setText("TEST OK - Game läuft!");
            tv.setTextSize(24);
            setContentView(tv);
        } catch (Exception e) {
            android.util.Log.e("DefenderGame", "ERROR: " + e.getMessage());
        }
    }
}

