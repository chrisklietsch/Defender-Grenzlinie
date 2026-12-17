package com.grenzlinie.defender;

import android.app.Activity;
import android.os.Bundle;
import android.widget.TextView;

public class DefenderGame extends Activity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        TextView tv = new TextView(this);
        tv.setText("DEFENDER GRENZLINIE\n\nTEST OK\n\nGame läuft!");
        tv.setTextSize(32);
        setContentView(tv);
    }
}
