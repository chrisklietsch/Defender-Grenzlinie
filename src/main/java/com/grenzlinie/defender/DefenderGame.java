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
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.Button;
import android.widget.SeekBar;
import java.util.ArrayList;
import java.util.Random;

public class DefenderGame extends Activity {
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        FrameLayout mainLayout = new FrameLayout(this);
        GameSurfaceView gameView = new GameSurfaceView(this);
        mainLayout.addView(gameView);
        Button startBtn = new Button(this);
        startBtn.setText("START");
        LinearLayout ui = new LinearLayout(this);
        ui.setOrientation(LinearLayout.VERTICAL);
        ui.setBackgroundColor(Color.argb(220, 0, 0, 0));
        ui.addView(startBtn);
        SeekBar diffSlider = new SeekBar(this);
        diffSlider.setMax(5);
        diffSlider.setProgress(2);
        ui.addView(diffSlider);
        mainLayout.addView(ui);
        setContentView(mainLayout);
    }

    public boolean onTouchEvent(MotionEvent e) { return true; }
}

class GameSurfaceView extends SurfaceView implements SurfaceHolder.Callback {
    private GameThread thread;
    private GameEngine engine;

    public GameSurfaceView(Context ctx) {
        super(ctx);
        getHolder().addCallback(this);
        engine = new GameEngine();
    }

    public void surfaceCreated(SurfaceHolder h) {
        thread = new GameThread(h, engine);
        thread.start();
    }

    public void surfaceChanged(SurfaceHolder h, int f, int w, int ht) {
        engine.setSize(w, ht);
    }

    public void surfaceDestroyed(SurfaceHolder h) {
        try { thread.join(); } catch (Exception e) {}
    }
}

class GameThread extends Thread {
    private SurfaceHolder holder;
    private GameEngine engine;
    private volatile boolean running = true;

    public GameThread(SurfaceHolder h, GameEngine e) {
        holder = h;
        engine = e;
    }

    public void run() {
        long lastTime = System.currentTimeMillis();
        while (running) {
            long now = System.currentTimeMillis();
            float dt = (now - lastTime) / 1000f;
            lastTime = now;
            
            engine.update(dt);
            
            Canvas c = null;
            try {
                c = holder.lockCanvas();
                if (c != null) engine.draw(c);
            } finally {
                if (c != null) holder.unlockCanvasAndPost(c);
            }
            
            try { Thread.sleep(16); } catch (Exception e) {}
        }
    }
}

class GameEngine {
    private Player player;
    private ArrayList enemies = new ArrayList();
    private ArrayList bullets = new ArrayList();
    private int w = 1080, h = 1920;
    private int score = 0, level = 1, difficulty = 2;
    private boolean running = false;
    private Random rand = new Random();
    private float spawnTimer = 0;
    private Paint p = new Paint();

    public GameEngine() {
        player = new Player(540, 1700);
    }

    public void setSize(int width, int height) {
        w = width;
        h = height;
        player.x = w / 2;
        player.y = h - 150;
    }

    public void start() {
        running = true;
        score = 0;
        level = 1;
        enemies.clear();
        bullets.clear();
    }

    public void setDifficulty(int d) { difficulty = d; }

    public void handleTouch(MotionEvent e) {
        if (!running) return;
        float x = e.getX();
        if (x < w / 3) player.moveLeft();
        else if (x > 2 * w / 3) player.moveRight();
        else bullets.add(new Bullet(player.x, player.y, 0, -400));
    }

    public void update(float dt) {
        if (!running) return;
        
        player.update(dt, w);
        
        spawnTimer -= dt;
        if (spawnTimer <= 0) {
            spawnTimer = 2f - difficulty * 0.2f;
            enemies.add(new Enemy(rand.nextInt(w - 80), -50, 100 + level * 20));
        }
        
        for (int i = bullets.size() - 1; i >= 0; i--) {
            Bullet b = (Bullet)bullets.get(i);
            b.update(dt);
            if (b.y < 0) bullets.remove(i);
        }
        
        for (int i = enemies.size() - 1; i >= 0; i--) {
            Enemy e = (Enemy)enemies.get(i);
            e.update(dt);
            
            boolean hit = false;
            for (int j = bullets.size() - 1; j >= 0; j--) {
                if (e.hits((Bullet)bullets.get(j))) {
                    hit = true;
                    bullets.remove(j);
                    break;
                }
            }
            
            if (hit) {
                enemies.remove(i);
                score += 10 + difficulty * 5;
                level = 1 + score / 100;
            } else if (e.y > h) {
                running = false;
            } else if (e.hits(player)) {
                running = false;
            }
        }
    }

    public void draw(Canvas c) {
        c.drawColor(Color.rgb(50, 100, 150));
        
        p.setColor(Color.RED);
        for (int i = 0; i < enemies.size(); i++) {
            Enemy e = (Enemy)enemies.get(i);
            c.drawRect(e.x, e.y, e.x + 80, e.y + 80, p);
        }
        
        p.setColor(Color.YELLOW);
        for (int i = 0; i < bullets.size(); i++) {
            Bullet b = (Bullet)bullets.get(i);
            c.drawCircle(b.x, b.y, 5, p);
        }
        
        p.setColor(Color.GREEN);
        c.drawRect(player.x - 25, player.y, player.x + 25, player.y + 60, p);
        
        p.setColor(Color.WHITE);
        p.setTextSize(24);
        c.drawText("Score: " + score, 20, 40, p);
        c.drawText("Lvl: " + level, 20, 70, p);
        
        if (!running) {
            p.setColor(Color.argb(200, 0, 0, 0));
            c.drawRect(0, 0, w, h, p);
            p.setColor(Color.WHITE);
            p.setTextSize(50);
            c.drawText("GAME OVER", w/2 - 150, h/2, p);
        }
    }
}

class Player {
    public float x, y;
    private float vx = 0;

    public Player(float startX, float startY) {
        x = startX;
        y = startY;
    }

    public void moveLeft() { vx = -300; }
    public void moveRight() { vx = 300; }

    public void update(float dt, int w) {
        x += vx * dt;
        if (x < 25) x = 25;
        if (x > w - 25) x = w - 25;
        vx *= 0.95f;
    }

    public boolean hits(Enemy e) {
        return !(x + 25 < e.x || x - 25 > e.x + 80 ||
                 y + 60 < e.y || y > e.y + 80);
    }
}

class Enemy {
    public float x, y;
    private float speed;

    public Enemy(float startX, float startY, float s) {
        x = startX;
        y = startY;
        speed = s / 100f;
    }

    public void update(float dt) {
        y += speed * 100 * dt;
    }

    public boolean hits(Bullet b) {
        return b.x >= x && b.x <= x + 80 && b.y >= y && b.y <= y + 80;
    }

    public boolean hits(Player p) {
        return !(x + 80 < p.x - 25 || x > p.x + 25 ||
                 y + 80 < p.y || y > p.y + 60);
    }
}

class Bullet {
    public float x, y;
    private float vy;

    public Bullet(float sx, float sy, float vx, float vy) {
        x = sx;
        y = sy;
        this.vy = vy;
    }

    public void update(float dt) {
        y += vy * dt;
    }
}
