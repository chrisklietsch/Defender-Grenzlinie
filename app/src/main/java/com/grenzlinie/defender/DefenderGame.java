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
            if (action == MotionEvent.ACTION_DOWN) {
                game.handleClick(x, y);
            } else if (action == MotionEvent.ACTION_MOVE) {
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
            else if (keyCode == KeyEvent.KEYCODE_BACK) game.goBack();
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
    
    private static final int BG_NORMAL = 0;
    private static final int BG_NIGHT = 1;
    private static final int BG_DAY = 2;

    private int screenWidth = 800;
    private int screenHeight = 600;
    private Player player;
    private ArrayList<Enemy> enemies;
    private ArrayList<Bullet> bullets;
    private int bgColor = Color.BLACK;
    private int bgOverlay = BG_NORMAL;
    private int difficulty = DIFFICULTY_NORMAL;
    private long waveTime = 0;
    private int score = 0;
    private int lives = 3;
    private boolean gameOver = false;
    private long gameOverTime = 0;
    private int gameState = 0; // 0=menu, 1=settings, 2=playing
    private int settingsMenu = 0; // 0=difficulty, 1=background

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

    public void handleClick(float x, float y) {
        if (gameState == 0) handleMenuClick(x, y);
        else if (gameState == 1) handleSettingsClick(x, y);
        else if (gameState == 2 && gameOver) {
            gameState = 0;
            reset();
        }
    }

    private void handleMenuClick(float x, float y) {
        int buttonWidth = 200;
        int buttonHeight = 60;
        int centerX = screenWidth / 2;
        int centerY = screenHeight / 2;

        if (x > centerX - buttonWidth/2 && x < centerX + buttonWidth/2 &&
            y > centerY - 60 && y < centerY) {
            startGame();
        } else if (x > centerX - buttonWidth/2 && x < centerX + buttonWidth/2 &&
                   y > centerY && y < centerY + 60) {
            gameState = 1;
        }
    }

    private void handleSettingsClick(float x, float y) {
        int buttonWidth = 180;
        int centerX = screenWidth / 2;
        int startY = screenHeight / 2 - 100;

        if (x > centerX - buttonWidth/2 && x < centerX + buttonWidth/2) {
            if (y > startY && y < startY + 50) {
                difficulty = DIFFICULTY_EASY;
            } else if (y > startY + 70 && y < startY + 120) {
                difficulty = DIFFICULTY_NORMAL;
            } else if (y > startY + 140 && y < startY + 190) {
                difficulty = DIFFICULTY_HARD;
            } else if (y > startY + 210 && y < startY + 260) {
                bgOverlay = BG_NORMAL;
            } else if (y > startY + 280 && y < startY + 330) {
                bgOverlay = BG_DAY;
            } else if (y > startY + 350 && y < startY + 400) {
                bgOverlay = BG_NIGHT;
            } else if (y > startY + 420 && y < startY + 470) {
                gameState = 0;
            }
        }
    }

    public void goBack() {
        if (gameState == 1) gameState = 0;
        else if (gameState == 2 && gameOver) {
            gameState = 0;
            reset();
        }
    }

    private void startGame() {
        gameState = 2;
        reset();
    }

    public void movePlayer(float x, float y) {
        if (player != null && gameState == 2 && !gameOver) {
            player.x = Math.max(20, Math.min(x, screenWidth - 20));
            player.y = Math.max(20, Math.min(y, screenHeight - 20));
        }
    }

    public void update(long deltaMs) {
        if (gameState != 2) return;

        if (gameOver) {
            if (System.currentTimeMillis() - gameOverTime > 3000) {
                gameState = 0;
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

    public void reset() {
        player = new Player(screenWidth / 2, screenHeight - 50);
        enemies.clear();
        bullets.clear();
        score = 0;
        lives = 3;
        gameOver = false;
        waveTime = 0;
    }

    private int getOverlayColor() {
        if (bgOverlay == BG_NIGHT) return Color.argb(80, 0, 0, 100);
        if (bgOverlay == BG_DAY) return Color.argb(60, 255, 200, 0);
        return Color.TRANSPARENT;
    }

    public void draw(Canvas canvas) {
        canvas.drawColor(Color.BLACK);
        
        Paint paint = new Paint();
        paint.setAntiAlias(true);

        if (gameState == 0) {
            drawMenu(canvas, paint);
        } else if (gameState == 1) {
            drawSettings(canvas, paint);
        } else {
            drawGame(canvas, paint);
        }
    }

    private void drawMenu(Canvas canvas, Paint paint) {
        int centerX = screenWidth / 2;
        int centerY = screenHeight / 2;

        paint.setColor(Color.GREEN);
        paint.setTextSize(64);
        canvas.drawText("DEFENDER", centerX - 180, centerY - 150, paint);
        canvas.drawText("GRENZLINIE", centerX - 200, centerY - 70, paint);

        int buttonWidth = 200;
        int buttonHeight = 60;

        paint.setColor(Color.BLUE);
        canvas.drawRect(centerX - buttonWidth/2, centerY - 60, centerX + buttonWidth/2, centerY, paint);
        paint.setColor(Color.WHITE);
        paint.setTextSize(32);
        canvas.drawText("START", centerX - 50, centerY - 20, paint);

        paint.setColor(Color.CYAN);
        canvas.drawRect(centerX - buttonWidth/2, centerY, centerX + buttonWidth/2, centerY + 60, paint);
        paint.setColor(Color.BLACK);
        canvas.drawText("SETTINGS", centerX - 70, centerY + 40, paint);
    }

    private void drawSettings(Canvas canvas, Paint paint) {
        int centerX = screenWidth / 2;
        int startY = screenHeight / 2 - 100;
        
        paint.setColor(Color.GREEN);
        paint.setTextSize(48);
        canvas.drawText("SETTINGS", centerX - 140, startY - 30, paint);

        paint.setTextSize(32);
        paint.setColor(Color.YELLOW);
        canvas.drawText("DIFFICULTY:", 30, startY + 30, paint);

        String[] difNames = {"EASY", "NORMAL", "HARD"};
        int[] difs = {DIFFICULTY_EASY, DIFFICULTY_NORMAL, DIFFICULTY_HARD};
        
        for (int i = 0; i < 3; i++) {
            int y = startY + 50 + i * 70;
            paint.setColor((difficulty == difs[i]) ? Color.GREEN : Color.WHITE);
            canvas.drawRect(centerX - 90, y, centerX + 90, y + 50, paint);
            paint.setColor(Color.BLACK);
            paint.setTextSize(28);
            canvas.drawText(difNames[i], centerX - 50, y + 35, paint);
        }

        paint.setColor(Color.YELLOW);
        paint.setTextSize(32);
        canvas.drawText("BACKGROUND:", 30, startY + 240, paint);

        String[] bgNames = {"NORMAL", "DAY", "NIGHT"};
        int[] bgVals = {BG_NORMAL, BG_DAY, BG_NIGHT};
        int[] bgColors = {Color.BLACK, Color.argb(60, 255, 200, 0), Color.argb(80, 0, 0, 100)};
        
        for (int i = 0; i < 3; i++) {
            int y = startY + 260 + i * 70;
            paint.setColor((bgOverlay == bgVals[i]) ? Color.GREEN : Color.GRAY);
            canvas.drawRect(centerX - 90, y, centerX + 90, y + 50, paint);
            paint.setColor(bgColors[i]);
            canvas.drawRect(centerX - 85, y + 5, centerX + 85, y + 45, paint);
            paint.setColor(Color.WHITE);
            paint.setTextSize(24);
            canvas.drawText(bgNames[i], centerX - 50, y + 32, paint);
        }

        paint.setColor(Color.RED);
        canvas.drawRect(centerX - 90, startY + 490, centerX + 90, startY + 540, paint);
        paint.setColor(Color.WHITE);
        paint.setTextSize(28);
        canvas.drawText("BACK", centerX - 40, startY + 525, paint);
    }

    private void drawGame(Canvas canvas, Paint paint) {
        canvas.drawColor(Color.BLACK);
        int overlayColor = getOverlayColor();
        if (overlayColor != Color.TRANSPARENT) {
            canvas.drawColor(overlayColor);
        }

        paint.setColor(Color.GREEN);
        paint.setTextSize(32);
        canvas.drawText("DEFENDER GRENZLINIE", 20, 40, paint);
        canvas.drawText("Score: " + score, 20, 80, paint);
        canvas.drawText("Lives: " + lives, screenWidth - 200, 80, paint);
        
        String diffStr = (difficulty == DIFFICULTY_HARD) ? "HARD" : (difficulty == DIFFICULTY_EASY) ? "EASY" : "NORMAL";
        canvas.drawText("Diff: " + diffStr, screenWidth / 2 - 80, 80, paint);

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
            canvas.drawText("GAME OVER", screenWidth / 2 - 240, screenHeight / 2 - 100, paint);
            
            paint.setTextSize(40);
            paint.setColor(Color.YELLOW);
            canvas.drawText("Score: " + score, screenWidth / 2 - 120, screenHeight / 2 + 50, paint);
            canvas.drawText("Restart in 3s...", screenWidth / 2 - 160, screenHeight / 2 + 150, paint);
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
