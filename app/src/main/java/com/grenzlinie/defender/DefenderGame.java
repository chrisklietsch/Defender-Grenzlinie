package com.grenzlinie.defender;

import android.app.Activity;
import android.content.res.AssetManager;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.media.MediaPlayer;
import android.os.Bundle;
import android.view.KeyEvent;
import android.view.MotionEvent;
import android.view.SurfaceHolder;
import android.view.SurfaceView;
import java.io.IOException;
import java.util.ArrayList;
import java.util.Iterator;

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
        if (gameView != null) gameView.pauseGame();
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (gameView != null) gameView.resumeGame();
    }

    @Override
    protected void onDestroy() {
        super.onDestroy();
        if (gameView != null) gameView.stop();
    }

    @Override
    public boolean onTouchEvent(MotionEvent event) {
        if (gameView != null) gameView.handleTouch(event);
        return true;
    }

    @Override
    public boolean onKeyDown(int keyCode, KeyEvent event) {
        if (gameView != null) gameView.handleKey(keyCode, true);
        return true;
    }

    @Override
    public boolean onKeyUp(int keyCode, KeyEvent event) {
        if (gameView != null) gameView.handleKey(keyCode, false);
        return true;
    }
}

class GameView extends SurfaceView implements SurfaceHolder.Callback, Runnable {
    private Thread renderThread;
    private volatile boolean running = false;
    private Game game;
    private AssetManager assets;
    private Paint paint;

    public GameView(Activity activity) {
        super(activity);
        this.assets = activity.getAssets();
        this.game = new Game(assets);
        this.paint = new Paint();
        getHolder().addCallback(this);
        setFocusable(true);
    }

    @Override
    public void surfaceCreated(SurfaceHolder holder) {
        if (!running) {
            running = true;
            renderThread = new Thread(this);
            renderThread.start();
        }
    }

    @Override
    public void surfaceChanged(SurfaceHolder holder, int format, int width, int height) {
        game.setScreenSize(width, height);
    }

    @Override
    public void surfaceDestroyed(SurfaceHolder holder) {
        stop();
    }

    @Override
    public void run() {
        long lastTime = System.currentTimeMillis();
        while (running) {
            long now = System.currentTimeMillis();
            long dt = now - lastTime;
            lastTime = now;

            game.update(dt);

            SurfaceHolder holder = getHolder();
            Canvas canvas = null;
            try {
                canvas = holder.lockCanvas();
                if (canvas != null) {
                    canvas.drawColor(Color.BLACK);
                    game.draw(canvas);
                }
            } finally {
                if (canvas != null) {
                    holder.unlockCanvasAndPost(canvas);
                }
            }

            try {
                Thread.sleep(16); // ~60 FPS
            } catch (InterruptedException e) {
                e.printStackTrace();
            }
        }
    }

    public void handleTouch(MotionEvent event) {
        game.handleTouch((int) event.getX(), (int) event.getY());
    }

    public void handleKey(int keyCode, boolean pressed) {
        game.handleKey(keyCode, pressed);
    }

    public void pauseGame() {
        game.pause();
    }

    public void resumeGame() {
        game.resume();
    }

    public void stop() {
        running = false;
        if (renderThread != null) {
            try {
                renderThread.join();
            } catch (InterruptedException e) {
                e.printStackTrace();
            }
        }
        game.cleanup();
    }
}

class Game {
    private AssetManager assets;
    private int screenWidth = 800, screenHeight = 600;
    private int state = 0; // 0=menu, 1=playing
    private Player player;
    private ArrayList<Enemy> enemies;
    private ArrayList<Bullet> bullets;
    private int score = 0, lives = 3;
    private long spawnTimer = 0;
    private Bitmap playerImg, droneImg, backgroundImg;
    private MediaPlayer music;

    public Game(AssetManager assets) {
        this.assets = assets;
        loadAssets();
        reset();
    }

    private void loadAssets() {
        try {
            playerImg = BitmapFactory.decodeStream(assets.open("images/player.png"));
            droneImg = BitmapFactory.decodeStream(assets.open("images/enemy.png"));
            backgroundImg = BitmapFactory.decodeStream(assets.open("images/background.png"));
            
            music = new MediaPlayer();
            music.setDataSource(assets.openFd("sounds/musik.mp3"));
            music.prepare();
            music.setLooping(true);
        } catch (IOException e) {
            e.printStackTrace();
        }
    }

    private void reset() {
        player = new Player(100, screenHeight / 2, playerImg);
        enemies = new ArrayList<>();
        bullets = new ArrayList<>();
        score = 0;
        lives = 3;
        spawnTimer = 0;
        state = 0;
    }

    public void setScreenSize(int w, int h) {
        screenWidth = w;
        screenHeight = h;
    }

    public void update(long dt) {
        if (state == 0) {
            // Menu state
            if (spawnTimer++ > 100) {
                state = 1; // Auto-start after 1.6 seconds
                if (music != null) music.start();
            }
        } else if (state == 1) {
            // Playing state
            player.update(screenWidth, screenHeight);

            spawnTimer++;
            if (spawnTimer % 60 == 0) {
                enemies.add(new Enemy(screenWidth, (int) (Math.random() * (screenHeight - 60)), droneImg));
            }

            for (Enemy e : enemies) {
                e.update();
            }

            for (Iterator<Bullet> it = bullets.iterator(); it.hasNext(); ) {
                Bullet b = it.next();
                b.update();
                if (b.x < 0 || b.x > screenWidth) it.remove();
            }

            // Collision detection
            for (Iterator<Enemy> it = enemies.iterator(); it.hasNext(); ) {
                Enemy e = it.next();
                for (Bullet b : bullets) {
                    if (e.collidesWith(b)) {
                        it.remove();
                        score += 10;
                        break;
                    }
                }
                if (e.x < 0) {
                    it.remove();
                    lives--;
                }
            }

            if (lives <= 0) {
                state = 0;
                reset();
            }
        }
    }

    public void draw(Canvas canvas) {
        // Draw background
        if (backgroundImg != null) {
            canvas.drawBitmap(backgroundImg, 0, 0, null);
        } else {
            canvas.drawColor(Color.BLACK);
        }

        Paint paint = new Paint();
        paint.setColor(Color.WHITE);
        paint.setTextSize(32);

        if (state == 0) {
            // Menu
            canvas.drawText("DEFENDER GRENZLINIE", 200, 150, paint);
            canvas.drawText("TOUCH TO START", 250, 300, paint);
        } else {
            // Game
            player.draw(canvas);
            for (Enemy e : enemies) {
                e.draw(canvas);
            }
            for (Bullet b : bullets) {
                b.draw(canvas);
            }

            paint.setTextSize(24);
            canvas.drawText("Score: " + score, 20, 50, paint);
            canvas.drawText("Lives: " + lives, 20, 100, paint);
        }
    }

    public void handleTouch(int x, int y) {
        if (state == 0) {
            state = 1;
            if (music != null && !music.isPlaying()) music.start();
        } else {
            player.touchAt(x, screenHeight);
        }
    }

    public void handleKey(int keyCode, boolean pressed) {
        if (keyCode == KeyEvent.KEYCODE_DPAD_UP) {
            player.moveUp(pressed);
        } else if (keyCode == KeyEvent.KEYCODE_DPAD_DOWN) {
            player.moveDown(pressed);
        } else if (keyCode == KeyEvent.KEYCODE_SPACE) {
            if (pressed) player.shoot(bullets);
        }
    }

    public void pause() {
        if (music != null && music.isPlaying()) music.pause();
    }

    public void resume() {
        if (music != null && !music.isPlaying() && state == 1) music.start();
    }

    public void cleanup() {
        if (music != null) {
            music.stop();
            music.release();
        }
        if (playerImg != null) playerImg.recycle();
        if (droneImg != null) droneImg.recycle();
        if (backgroundImg != null) backgroundImg.recycle();
    }
}

class Player {
    int x, y, width = 50, height = 50, speed = 6;
    private Bitmap img;
    private boolean movingLeft = false, movingRight = false;

    public Player(int x, int y, Bitmap img) {
        this.x = x;
        this.y = y;
        this.img = img;
    }

    public void update(int screenW, int screenH) {
        if (movingLeft && x > 0) x -= speed;
        if (movingRight && x < screenW - width) x += speed;
    }

    public void draw(Canvas canvas) {
        if (img != null) {
            canvas.drawBitmap(img, x, y, null);
        } else {
            Paint p = new Paint();
            p.setColor(Color.GREEN);
            canvas.drawRect(x, y, x + width, y + height, p);
        }
    }

    public void moveUp(boolean pressed) {
        movingLeft = pressed;
    }

    public void moveDown(boolean pressed) {
        movingRight = pressed;
    }

    public void shoot(ArrayList<Bullet> bullets) {
        bullets.add(new Bullet(x + width, y + height / 2, -8, null)); // -8 = nach oben
    }

    public void touchAt(int x, int screenH) {
        if (x < screenH / 2) {
            y = x;
        }
    }

    public boolean collidesWith(Enemy e) {
        return !(x + width < e.x || x > e.x + e.width || y + height < e.y || y > e.y + e.height);
    }
}

class Enemy {
    int x, y, width = 30, height = 30, speed = 3;
    private Bitmap img;

    public Enemy(int x, int y, Bitmap img) {
        this.x = x;
        this.y = y;
        this.img = img;
    }

    public void update() {
        x -= speed;
    }

    public void draw(Canvas canvas) {
        if (img != null) {
            // Bitmap um -90 Grad drehen (nach links)
            android.graphics.Matrix matrix = new android.graphics.Matrix();
            matrix.postRotate(-90);
            Bitmap rotated = Bitmap.createBitmap(img, 0, 0, img.getWidth(), img.getHeight(), matrix, true);
            canvas.drawBitmap(rotated, x, y, null);
        } else {
            Paint p = new Paint();
            p.setColor(Color.RED);
            canvas.drawRect(x, y, x + width, y + height, p);
        }
    }

    public boolean collidesWith(Bullet b) {
        return !(x + width < b.x || x > b.x + b.width || y + height < b.y || y > b.y + b.height);
    }
}

class Bullet {
    int x, y, width = 15, height = 10, speed = 8;
    private Bitmap img;

    public Bullet(int x, int y, int speed, Bitmap img) {
        this.x = x;
        this.y = y;
        this.speed = speed;
        this.img = img;
    }

    public void update() {
        x += speed;
    }

    public void draw(Canvas canvas) {
        if (img != null) {
            canvas.drawBitmap(img, x, y, null);
        } else {
            Paint p = new Paint();
            p.setColor(Color.YELLOW);
            canvas.drawRect(x, y, x + width, y + height, p);
        }
    }
}
