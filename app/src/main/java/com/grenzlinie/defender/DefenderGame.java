package com.grenzlinie.defender;

import android.app.Activity;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.os.Bundle;
import android.view.MotionEvent;
import android.view.SurfaceHolder;
import android.view.SurfaceView;
import android.view.KeyEvent;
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

class GameView extends SurfaceView implements SurfaceHolder.Callback {
    private GameThread gameThread;
    private Game game;
    private volatile boolean isRunning = false;

    public GameView(Activity activity) {
        super(activity);
        getHolder().addCallback(this);
        game = new Game();
    }

    @Override
    public void surfaceCreated(SurfaceHolder holder) {
        if (!isRunning) {
            isRunning = true;
            gameThread = new GameThread(this, game);
            gameThread.start();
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

    public void pauseGame() {
        if (gameThread != null) gameThread.pauseThread();
    }

    public void resumeGame() {
        if (gameThread != null) gameThread.resumeThread();
    }

    public void stop() {
        isRunning = false;
        if (gameThread != null) {
            try {
                gameThread.join(2000);
            } catch (InterruptedException e) {
            }
        }
    }

    public void handleTouch(MotionEvent event) {
        if (game != null) {
            float x = event.getX();
            float y = event.getY();
            int action = event.getAction();
            if (action == MotionEvent.ACTION_DOWN || action == MotionEvent.ACTION_MOVE) {
                game.movePlayer(x, y);
            }
        }
    }

    public void handleKey(int keyCode, boolean down) {
        if (game != null) {
            if (keyCode == KeyEvent.KEYCODE_DPAD_UP) game.keyUp = down;
            else if (keyCode == KeyEvent.KEYCODE_DPAD_DOWN) game.keyDown = down;
            else if (keyCode == KeyEvent.KEYCODE_DPAD_LEFT) game.keyLeft = down;
            else if (keyCode == KeyEvent.KEYCODE_DPAD_RIGHT) game.keyRight = down;
            else if (keyCode == KeyEvent.KEYCODE_SPACE || keyCode == KeyEvent.KEYCODE_BUTTON_A) game.keyShoot = down;
        }
    }

    public void draw(Canvas canvas) {
        if (canvas == null) return;
        game.draw(canvas);
    }
}

class GameThread extends Thread {
    private GameView gameView;
    private Game game;
    private volatile boolean isRunning = false;
    private volatile boolean isPaused = false;
    private static final int FPS = 60;
    private static final int FRAME_TIME = 1000 / FPS;

    public GameThread(GameView view, Game game) {
        this.gameView = view;
        this.game = game;
        this.isRunning = true;
    }

    @Override
    public void run() {
        SurfaceHolder holder = gameView.getHolder();
        long lastTime = System.currentTimeMillis();

        while (isRunning) {
            if (isPaused) {
                try {
                    Thread.sleep(100);
                } catch (InterruptedException e) {
                }
                continue;
            }

            long now = System.currentTimeMillis();
            long elapsed = now - lastTime;
            lastTime = now;

            if (elapsed > 0) {
                game.update(Math.min(elapsed, FRAME_TIME));
            }

            Canvas canvas = null;
            try {
                canvas = holder.lockCanvas();
                if (canvas != null) {
                    gameView.draw(canvas);
                }
            } catch (Exception e) {
            } finally {
                if (canvas != null) {
                    try {
                        holder.unlockCanvasAndPost(canvas);
                    } catch (Exception e) {
                    }
                }
            }

            long frameTime = System.currentTimeMillis() - now;
            if (frameTime < FRAME_TIME) {
                try {
                    Thread.sleep(FRAME_TIME - frameTime);
                } catch (InterruptedException e) {
                }
            }
        }
    }

    public void pauseThread() {
        isPaused = true;
    }

    public void resumeThread() {
        isPaused = false;
    }
}

class Game {
    private static final int DIFFICULTY_EASY = 1;
    private static final int DIFFICULTY_NORMAL = 2;
    private static final int DIFFICULTY_HARD = 3;

    private int screenWidth = 800;
    private int screenHeight = 600;
    private Player player;
    private ArrayList<Enemy> enemies;
    private ArrayList<Bullet> bullets;
    private int bgColor = Color.BLACK;
    private int difficulty = DIFFICULTY_NORMAL;
    private long waveTime = 0;
    private int score = 0;
    private int lives = 3;
    private boolean gameOver = false;
    private long gameOverTime = 0;

    public boolean keyUp = false;
    public boolean keyDown = false;
    public boolean keyLeft = false;
    public boolean keyRight = false;
    public boolean keyShoot = false;

    public Game() {
        this.player = new Player(400, 550);
        this.enemies = new ArrayList<>();
        this.bullets = new ArrayList<>();
    }

    public void setScreenSize(int w, int h) {
        this.screenWidth = w;
        this.screenHeight = h;
        if (player == null) {
            player = new Player(w / 2, h - 50);
        }
    }

    public void movePlayer(float x, float y) {
        if (player != null && !gameOver) {
            player.x = Math.max(20, Math.min(x, screenWidth - 20));
            player.y = Math.max(20, Math.min(y, screenHeight - 20));
        }
    }

    public void update(long deltaMs) {
        if (gameOver) {
            if (System.currentTimeMillis() - gameOverTime > 3000) {
                reset();
            }
            return;
        }

        float delta = deltaMs / 1000.0f;
        
        if (player == null) return;

        if (keyLeft) player.x -= 400 * delta;
        if (keyRight) player.x += 400 * delta;
        if (keyUp) player.y -= 400 * delta;
        if (keyDown) player.y += 400 * delta;

        player.x = Math.max(20, Math.min(player.x, screenWidth - 20));
        player.y = Math.max(20, Math.min(player.y, screenHeight - 20));

        if (keyShoot) {
            player.shoot(bullets, screenWidth, screenHeight);
        }

        waveTime += deltaMs;
        int interval = (difficulty == DIFFICULTY_HARD) ? 600 : (difficulty == DIFFICULTY_EASY) ? 1500 : 1000;
        if (waveTime > interval) {
            spawnEnemy();
            waveTime = 0;
        }

        for (Bullet b : bullets) {
            b.update(delta);
        }

        for (Enemy e : enemies) {
            e.update(delta, screenWidth, screenHeight);
        }

        Iterator<Bullet> bIter = bullets.iterator();
        while (bIter.hasNext()) {
            Bullet b = bIter.next();
            if (b.y < 0) {
                bIter.remove();
            } else {
                Iterator<Enemy> eIter = enemies.iterator();
                while (eIter.hasNext()) {
                    Enemy e = eIter.next();
                    if (b.hits(e)) {
                        eIter.remove();
                        bIter.remove();
                        score += (difficulty == DIFFICULTY_HARD) ? 30 : (difficulty == DIFFICULTY_EASY) ? 10 : 20;
                        break;
                    }
                }
            }
        }

        Iterator<Enemy> eIter = enemies.iterator();
        while (eIter.hasNext()) {
            Enemy e = eIter.next();
            if (e.hits(player)) {
                eIter.remove();
                lives--;
                if (lives < 0) {
                    gameOver = true;
                    gameOverTime = System.currentTimeMillis();
                }
            } else if (e.y > screenHeight) {
                eIter.remove();
                lives--;
                if (lives < 0) {
                    gameOver = true;
                    gameOverTime = System.currentTimeMillis();
                }
            }
        }
    }

    private void spawnEnemy() {
        int x = (int) (Math.random() * (screenWidth - 40) + 20);
        int y = 20;
        enemies.add(new Enemy(x, y, difficulty));
    }

    public void setDifficulty(int diff) {
        this.difficulty = diff;
        reset();
    }

    public void setBackground(int color) {
        this.bgColor = color;
    }

    public void reset() {
        player = new Player(screenWidth / 2, screenHeight - 50);
        enemies.clear();
        bullets.clear();
        score = 0;
        lives = 3;
        gameOver = false;
        waveTime = 0;
    }

    public void draw(Canvas canvas) {
        canvas.drawColor(bgColor);
        
        Paint paint = new Paint();
        paint.setAntiAlias(true);

        paint.setColor(Color.GREEN);
        paint.setTextSize(32);
        canvas.drawText("DEFENDER GRENZLINIE", 20, 40, paint);
        canvas.drawText("Score: " + score, 20, 80, paint);
        canvas.drawText("Lives: " + lives, screenWidth - 200, 80, paint);
        
        String diffStr = (difficulty == DIFFICULTY_HARD) ? "HARD" : (difficulty == DIFFICULTY_EASY) ? "EASY" : "NORMAL";
        canvas.drawText("Difficulty: " + diffStr, screenWidth / 2 - 100, 80, paint);

        if (player != null) {
            player.draw(canvas);
        }

        for (Enemy e : enemies) {
            e.draw(canvas);
        }

        for (Bullet b : bullets) {
            b.draw(canvas);
        }

        if (gameOver) {
            paint.setColor(Color.RED);
            paint.setTextSize(80);
            paint.setStyle(Paint.Style.FILL);
            canvas.drawText("GAME OVER", screenWidth / 2 - 200, screenHeight / 2 - 100, paint);
            
            paint.setTextSize(40);
            paint.setColor(Color.YELLOW);
            canvas.drawText("Final Score: " + score, screenWidth / 2 - 150, screenHeight / 2 + 50, paint);
            canvas.drawText("Restarting in 3 seconds...", screenWidth / 2 - 200, screenHeight / 2 + 150, paint);
        }
    }
}

class Player {
    public float x, y;
    private static final int SIZE = 15;
    private long lastShootTime = 0;
    private static final int SHOOT_COOLDOWN = 200;

    public Player(float x, float y) {
        this.x = x;
        this.y = y;
    }

    public void shoot(ArrayList<Bullet> bullets, int screenWidth, int screenHeight) {
        long now = System.currentTimeMillis();
        if (now - lastShootTime > SHOOT_COOLDOWN) {
            bullets.add(new Bullet(x, y));
            lastShootTime = now;
        }
    }

    public void draw(Canvas canvas) {
        Paint paint = new Paint();
        paint.setColor(Color.WHITE);
        paint.setStyle(Paint.Style.FILL);
        canvas.drawCircle(x, y, SIZE, paint);
        paint.setColor(Color.CYAN);
        paint.setStrokeWidth(2);
        paint.setStyle(Paint.Style.STROKE);
        canvas.drawCircle(x, y, SIZE + 5, paint);
    }
}

class Enemy {
    public float x, y;
    private static final int SIZE = 12;
    private float speed;

    public Enemy(float x, float y, int difficulty) {
        this.x = x;
        this.y = y;
        this.speed = (difficulty == 3) ? 150 : (difficulty == 1) ? 80 : 120;
    }

    public void update(float delta, int screenWidth, int screenHeight) {
        y += speed * delta;
    }

    public void draw(Canvas canvas) {
        Paint paint = new Paint();
        paint.setColor(Color.RED);
        paint.setStyle(Paint.Style.FILL);
        canvas.drawCircle(x, y, SIZE, paint);
        paint.setColor(Color.YELLOW);
        paint.setStrokeWidth(2);
        paint.setStyle(Paint.Style.STROKE);
        canvas.drawCircle(x, y, SIZE + 3, paint);
    }

    public boolean hits(Player p) {
        float dx = x - p.x;
        float dy = y - p.y;
        return Math.sqrt(dx * dx + dy * dy) < (SIZE + 15);
    }
}

class Bullet {
    public float x, y;
    private static final int SIZE = 4;
    private static final int SPEED = 500;

    public Bullet(float x, float y) {
        this.x = x;
        this.y = y;
    }

    public void update(float delta) {
        y -= SPEED * delta;
    }

    public void draw(Canvas canvas) {
        Paint paint = new Paint();
        paint.setColor(Color.YELLOW);
        paint.setStyle(Paint.Style.FILL);
        canvas.drawCircle(x, y, SIZE, paint);
    }

    public boolean hits(Enemy e) {
        float dx = x - e.x;
        float dy = y - e.y;
        return Math.sqrt(dx * dx + dy * dy) < (SIZE + 12);
    }
}
