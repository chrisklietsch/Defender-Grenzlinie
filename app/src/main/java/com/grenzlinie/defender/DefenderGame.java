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
    private GameView gameView;
    
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        gameView = new GameView(this);
        setContentView(gameView);
    }

    @Override
    protected void onPause() {
        super.onPause();
        if (gameView != null) {
            gameView.pause();
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (gameView != null) {
            gameView.resume();
        }
    }

    @Override
    protected void onDestroy() {
        super.onDestroy();
        if (gameView != null) {
            gameView.destroy();
        }
    }

    @Override
    public boolean onTouchEvent(MotionEvent event) {
        if (gameView != null) {
            gameView.handleTouch(event.getX(), event.getY(), event.getAction());
        }
        return true;
    }
}

class GameView extends SurfaceView implements SurfaceHolder.Callback {
    private GameThread gameThread;
    private boolean isRunning = false;

    public GameView(Context context) {
        super(context);
        getHolder().addCallback(this);
    }

    @Override
    public void surfaceCreated(SurfaceHolder holder) {
        if (!isRunning) {
            isRunning = true;
            gameThread = new GameThread(holder);
            gameThread.start();
        }
    }

    @Override
    public void surfaceChanged(SurfaceHolder holder, int format, int width, int height) {
    }

    @Override
    public void surfaceDestroyed(SurfaceHolder holder) {
        pause();
    }

    public void pause() {
        if (gameThread != null) {
            gameThread.stopGame();
            try {
                gameThread.join();
            } catch (InterruptedException e) {
            }
            gameThread = null;
            isRunning = false;
        }
    }

    public void resume() {
        if (!isRunning && getHolder() != null) {
            isRunning = true;
            gameThread = new GameThread(getHolder());
            gameThread.start();
        }
    }

    public void destroy() {
        pause();
    }

    public void handleTouch(float x, float y, int action) {
        // Touch handling for game
    }
}

class GameThread extends Thread {
    private SurfaceHolder holder;
    private volatile boolean running = true;
    private Paint textPaint;
    private Paint bgPaint;
    private long lastTime = 0;
    private int frameCount = 0;
    private int fps = 0;

    public GameThread(SurfaceHolder holder) {
        this.holder = holder;
        
        textPaint = new Paint();
        textPaint.setColor(Color.WHITE);
        textPaint.setTextSize(32);
        
        bgPaint = new Paint();
        bgPaint.setColor(Color.BLACK);
        
        lastTime = System.currentTimeMillis();
    }

    @Override
    public void run() {
        while (running) {
            Canvas canvas = null;
            try {
                canvas = holder.lockCanvas(null);
                if (canvas != null) {
                    synchronized (holder) {
                        // Clear screen
                        canvas.drawRect(0, 0, canvas.getWidth(), canvas.getHeight(), bgPaint);
                        
                        // Draw game
                        canvas.drawText("Defender Grenzlinie", 50, 100, textPaint);
                        canvas.drawText("FPS: " + fps, 50, 150, textPaint);
                        
                        // Calculate FPS
                        frameCount++;
                        long currentTime = System.currentTimeMillis();
                        if (currentTime - lastTime >= 1000) {
                            fps = frameCount;
                            frameCount = 0;
                            lastTime = currentTime;
                        }
                    }
                }
            } catch (Exception e) {
                // Silently handle exceptions
            } finally {
                if (canvas != null) {
                    try {
                        holder.unlockCanvasAndPost(canvas);
                    } catch (Exception e) {
                    }
                }
            }

            // 60 FPS
            try {
                Thread.sleep(16);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
        }
    }

    public void stopGame() {
        running = false;
    }
}

