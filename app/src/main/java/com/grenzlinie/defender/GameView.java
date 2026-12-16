package com.grenzlinie.defender;

import android.content.Context;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.Color;
import android.view.MotionEvent;
import android.view.KeyEvent;
import android.view.SurfaceView;
import android.view.SurfaceHolder;

public class GameView extends SurfaceView implements Runnable, SurfaceHolder.Callback {
    private SurfaceHolder holder;
    private Thread gameThread;
    private volatile boolean running = false;
    private GameEngine engine;

    public GameView(Context context) {
        super(context);
        holder = getHolder();
        holder.addCallback(this);
        engine = new GameEngine(context);
    }

    @Override
    public void surfaceCreated(SurfaceHolder holder) {
        running = true;
        gameThread = new Thread(this);
        gameThread.start();
    }

    @Override
    public void surfaceChanged(SurfaceHolder holder, int format, int width, int height) {
        engine.setScreenSize(width, height);
    }

    @Override
    public void surfaceDestroyed(SurfaceHolder holder) {
        running = false;
        try {
            gameThread.join();
        } catch (InterruptedException e) {
            e.printStackTrace();
        }
    }

    @Override
    public void run() {
        long lastTime = System.currentTimeMillis();
        while (running) {
            long currentTime = System.currentTimeMillis();
            float deltaTime = (currentTime - lastTime) / 1000f;
            lastTime = currentTime;

            engine.update(deltaTime);

            Canvas canvas = holder.lockCanvas();
            if (canvas != null) {
                try {
                    engine.render(canvas);
                } finally {
                    holder.unlockCanvasAndPost(canvas);
                }
            }

            try {
                Thread.sleep(16);
            } catch (InterruptedException e) {
                e.printStackTrace();
            }
        }
    }

    @Override
    public boolean onTouchEvent(MotionEvent event) {
        engine.onTouchEvent(event);
        return true;
    }

    @Override
    public boolean onKeyDown(int keyCode, KeyEvent event) {
        return engine.onKeyDown(keyCode, event);
    }

    @Override
    public boolean onKeyUp(int keyCode, KeyEvent event) {
        return engine.onKeyUp(keyCode, event);
    }

    public void onResume() {
        // Resume logic
    }

    public void onPause() {
        // Pause logic
    }
}
