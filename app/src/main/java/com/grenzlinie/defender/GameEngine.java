package com.grenzlinie.defender;

import android.content.Context;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.Color;
import android.graphics.RectF;
import android.view.MotionEvent;
import android.view.KeyEvent;
import android.os.Build;
import java.util.*;

public class GameEngine {
    private Context context;
    private int screenWidth = 800;
    private int screenHeight = 600;
    private Paint paint = new Paint();
    
    // Game state
    private Player player;
    private List<Enemy> enemies;
    private List<Projectile> projectiles;
    private float gameTime = 0;
    private int score = 0;
    private int difficulty = 1;
    private boolean dayMode = true;
    private float timeOfDay = 0.5f; // 0=night, 1=day
    
    // Input handling
    private Set<Integer> pressedKeys = new HashSet<>();
    private float touchX = 0;
    private float touchY = 0;
    
    public GameEngine(Context context) {
        this.context = context;
        initGame();
    }
    
    private void initGame() {
        player = new Player(400, 500);
        enemies = new ArrayList<>();
        projectiles = new ArrayList<>();
        spawnEnemies();
    }
    
    private void spawnEnemies() {
        Random rand = new Random();
        for (int i = 0; i < 3 + difficulty; i++) {
            enemies.add(new Enemy(
                rand.nextFloat() * screenWidth,
                rand.nextFloat() * 200,
                difficulty
            ));
        }
    }
    
    public void setScreenSize(int width, int height) {
        screenWidth = width;
        screenHeight = height;
    }
    
    public void update(float deltaTime) {
        gameTime += deltaTime;
        timeOfDay = (float)Math.sin(gameTime * 0.1f) * 0.5f + 0.5f;
        
        // Update player
        player.update(deltaTime, pressedKeys, touchX, touchY);
        
        // Update enemies
        for (Enemy enemy : enemies) {
            enemy.update(deltaTime);
            
            // Collision with player
            if (player.collidesWith(enemy)) {
                // Game Over
                initGame();
                return;
            }
        }
        
        // Update projectiles
        for (int i = projectiles.size() - 1; i >= 0; i--) {
            Projectile proj = projectiles.get(i);
            proj.update(deltaTime);
            
            if (proj.isOffScreen(screenWidth, screenHeight)) {
                projectiles.remove(i);
                continue;
            }
            
            // Check collision with enemies
            for (int j = enemies.size() - 1; j >= 0; j--) {
                Enemy enemy = enemies.get(j);
                if (proj.collidesWith(enemy)) {
                    projectiles.remove(i);
                    enemies.remove(j);
                    score += 10 * difficulty;
                    break;
                }
            }
        }
        
        // Spawn new enemies if needed
        if (enemies.isEmpty()) {
            difficulty++;
            spawnEnemies();
        }
    }
    
    public void render(Canvas canvas) {
        // Background with day/night overlay
        canvas.drawColor(Color.BLACK);
        
        if (dayMode) {
            canvas.drawColor(Color.argb((int)(100 * (1 - timeOfDay)), 100, 149, 237));
        } else {
            canvas.drawColor(Color.argb((int)(150 * timeOfDay), 50, 50, 100));
        }
        
        // Draw game objects
        player.render(canvas);
        
        for (Enemy enemy : enemies) {
            enemy.render(canvas);
        }
        
        for (Projectile proj : projectiles) {
            proj.render(canvas);
        }
        
        // Draw HUD
        paint.setColor(Color.WHITE);
        paint.setTextSize(40);
        canvas.drawText("Score: " + score, 20, 50, paint);
        canvas.drawText("Difficulty: " + difficulty, 20, 100, paint);
    }
    
    public boolean onTouchEvent(MotionEvent event) {
        touchX = event.getX();
        touchY = event.getY();
        return true;
    }
    
    public boolean onKeyDown(int keyCode, KeyEvent event) {
        pressedKeys.add(keyCode);
        return true;
    }
    
    public boolean onKeyUp(int keyCode, KeyEvent event) {
        pressedKeys.remove(keyCode);
        return true;
    }
    
    // Helper classes
    private static class Player {
        float x, y;
        float width = 50, height = 50;
        float speed = 300;
        
        Player(float x, float y) {
            this.x = x;
            this.y = y;
        }
        
        void update(float dt, Set<Integer> keys, float touchX, float touchY) {
            if (keys.contains(KeyEvent.KEYCODE_A) || keys.contains(KeyEvent.KEYCODE_DPAD_LEFT)) {
                x -= speed * dt;
            }
            if (keys.contains(KeyEvent.KEYCODE_D) || keys.contains(KeyEvent.KEYCODE_DPAD_RIGHT)) {
                x += speed * dt;
            }
            
            // Follow touch
            if (touchX > 0) {
                x = touchX - width / 2;
            }
        }
        
        void render(Canvas canvas) {
            Paint paint = new Paint();
            paint.setColor(Color.GREEN);
            canvas.drawRect(x, y, x + width, y + height, paint);
        }
        
        boolean collidesWith(Enemy enemy) {
            return (x < enemy.x + enemy.width && x + width > enemy.x &&
                    y < enemy.y + enemy.height && y + height > enemy.y);
        }
    }
    
    private static class Enemy {
        float x, y;
        float width = 40, height = 40;
        float speedX, speedY;
        int difficulty;
        
        Enemy(float x, float y, int diff) {
            this.x = x;
            this.y = y;
            this.difficulty = diff;
            Random rand = new Random();
            this.speedX = (rand.nextFloat() - 0.5f) * 100 * diff;
            this.speedY = 50 + rand.nextFloat() * 100 * diff;
        }
        
        void update(float dt) {
            x += speedX * dt;
            y += speedY * dt;
        }
        
        void render(Canvas canvas) {
            Paint paint = new Paint();
            paint.setColor(Color.RED);
            canvas.drawRect(x, y, x + width, y + height, paint);
        }
    }
    
    private static class Projectile {
        float x, y;
        float width = 5, height = 20;
        float speedY = -500;
        
        Projectile(float x, float y) {
            this.x = x;
            this.y = y;
        }
        
        void update(float dt) {
            y += speedY * dt;
        }
        
        void render(Canvas canvas) {
            Paint paint = new Paint();
            paint.setColor(Color.YELLOW);
            canvas.drawRect(x, y, x + width, y + height, paint);
        }
        
        boolean isOffScreen(int width, int height) {
            return y < 0 || y > height;
        }
        
        boolean collidesWith(Enemy enemy) {
            return (x < enemy.x + enemy.width && x + width > enemy.x &&
                    y < enemy.y + enemy.height && y + height > enemy.y);
        }
    }
}
