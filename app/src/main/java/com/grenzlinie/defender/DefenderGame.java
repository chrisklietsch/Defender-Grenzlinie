package com.grenzlinie.defender;

import android.app.Activity;
import android.content.Context;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.os.Bundle;
import android.view.SurfaceHolder;
import android.view.SurfaceView;
import android.view.MotionEvent;

public class DefenderGame extends Activity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        GameView gameView = new GameView(this);
        setContentView(gameView);
    }

    @Override
    public boolean onTouchEvent(MotionEvent event) {
        return true;
    }
}

class GameView extends SurfaceView implements SurfaceHolder.Callback {
    private GameThread gameThread;

    public GameView(Context context) {
        super(context);
        getHolder().addCallback(this);
    }

    public void surfaceCreated(SurfaceHolder holder) {
        gameThread = new GameThread(holder);
        gameThread.start();
    }

    public void surfaceChanged(SurfaceHolder holder, int format, int width, int height) {}

    public void surfaceDestroyed(SurfaceHolder holder) {
        gameThread.stopGame();
    }
}

class GameThread extends Thread {
    private SurfaceHolder holder;
    private volatile boolean running = true;
    private Paint paint = new Paint();

    public GameThread(SurfaceHolder holder) {
        this.holder = holder;
    }

    public void run() {
        while (running) {
            Canvas canvas = null;
            try {
                canvas = holder.lockCanvas();
                if (canvas != null) {
                    // Draw game
                    paint.setColor(Color.BLUE);
                    canvas.drawColor(Color.BLACK);
                    canvas.drawText("Defender Grenzlinie", 100, 100, paint);
                }
            } finally {
                if (canvas != null) {
                    holder.unlockCanvasAndPost(canvas);
                }
            }

            try {
                Thread.sleep(16);
            } catch (InterruptedException e) {}
        }
    }

    public void stopGame() {
        running = false;
    }
}
