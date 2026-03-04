// script.js - Supraviețuire în Arena Cyber – Luptător Ceresc

class Cloud {
    constructor(game) {
        this.game = game;
        this.reset();
    }

    reset() {
        this.x = -150 - Math.random() * 200;
        this.y = Math.random() * (this.game.canvas.height * 0.55);
        this.size = Math.random() * 90 + 70;
        this.speed = Math.random() * 0.5 + 0.2;
        this.opacity = Math.random() * 0.35 + 0.25;
    }

    update() {
        this.x += this.speed;
        if (this.x > this.game.canvas.width + 150) {
            this.reset();
        }
    }

    draw() {
        const ctx = this.game.ctx;
        ctx.globalAlpha = this.opacity;
        ctx.fillStyle = "#ffffff";

        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size * 0.6, 0, Math.PI * 2);
        ctx.arc(this.x + this.size * 0.45, this.y - this.size * 0.35, this.size * 0.55, 0, Math.PI * 2);
        ctx.arc(this.x - this.size * 0.4, this.y - this.size * 0.25, this.size * 0.75, 0, Math.PI * 2);
        ctx.arc(this.x + this.size * 0.7, this.y + this.size * 0.15, this.size * 0.45, 0, Math.PI * 2);
        ctx.arc(this.x - this.size * 0.2, this.y + this.size * 0.2, this.size * 0.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = 1;
    }
}

class Particle {
    constructor(game, x, y, color = '#ffffff') {
        this.game = game;
        this.x = x;
        this.y = y;
        this.size = Math.random() * 4 + 1;
        this.speedX = Math.random() * 3 - 1.5;
        this.speedY = Math.random() * 3 - 1.5;
        this.alpha = 1;
        this.color = color;
    }

    update() {
        this.x += this.speedX;
        this.y += this.speedY;
        this.alpha -= 0.015;
    }

    draw() {
        this.game.ctx.save();
        this.game.ctx.globalAlpha = this.alpha;
        this.game.ctx.fillStyle = this.color;
        this.game.ctx.beginPath();
        this.game.ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        this.game.ctx.fill();
        this.game.ctx.restore();
    }
}

class Player {
    constructor(game) {
        this.game = game;
        this.width = 64;
        this.height = 64;
        this.x = game.canvas.width / 2 - this.width / 2;
        this.y = game.canvas.height - this.height - 40;
        this.speed = 6;
        this.keys = {};
        // this.image = new Image(); this.image.src = 'airplane.png'; // decomentează când ai imagine

        this.angle = 0;
        this.targetAngle = 0;
    }

    handleKeyDown(e) {
        this.keys[e.key.toLowerCase()] = true;
        if (e.code === 'Space' && !e.repeat) this.shoot();
    }

    handleKeyUp(e) {
        this.keys[e.key.toLowerCase()] = false;
    }

    update() {
        let dx = 0, dy = 0;

        if (this.keys['a'] || this.keys['arrowleft'])  dx -= 1;
        if (this.keys['d'] || this.keys['arrowright']) dx += 1;
        if (this.keys['w'] || this.keys['arrowup'])    dy -= 1;
        if (this.keys['s'] || this.keys['arrowdown'])  dy += 1;

        // normalizare diagonală
        if (dx !== 0 && dy !== 0) {
            dx *= 0.707;
            dy *= 0.707;
        }

        this.x += dx * this.speed;
        this.y += dy * this.speed;

        // limite
        this.x = Math.max(0, Math.min(this.x, this.game.canvas.width - this.width));
        this.y = Math.max(20, Math.min(this.y, this.game.canvas.height - this.height - 20));

        // rotație ușoară la mișcare
        this.targetAngle = dx * 0.4;
        this.angle += (this.targetAngle - this.angle) * 0.15;
    }

    draw() {
        const ctx = this.game.ctx;
        ctx.save();
        ctx.translate(this.x + this.width / 2, this.y + this.height / 2);
        ctx.rotate(this.angle);

        // desen avion simplificat (înlocuiește cu sprite când ai)
        ctx.fillStyle = '#e0f7ff';
        ctx.beginPath();
        ctx.moveTo(0, -this.height/2);
        ctx.lineTo(-this.width/2, this.height/2);
        ctx.lineTo(this.width/2, this.height/2);
        ctx.closePath();
        ctx.fill();

        // cockpit
        ctx.fillStyle = '#00d4ff';
        ctx.beginPath();
        ctx.arc(0, -this.height*0.15, 12, 0, Math.PI*2);
        ctx.fill();

        ctx.restore();
    }

    shoot() {
        const proj = new Projectile(
            this.game,
            this.x + this.width / 2,
            this.y + 10
        );
        proj.angle = this.angle;
        this.game.projectiles.push(proj);
        this.game.shootSound.currentTime = 0;
        this.game.shootSound.play();
    }
}

class Projectile {
    constructor(game, x, y) {
        this.game = game;
        this.x = x;
        this.y = y;
        this.width = 6;
        this.height = 24;
        this.speed = 12;
        this.angle = 0;
        this.color = '#00ffff';
    }

    update() {
        const vx = Math.sin(this.angle) * this.speed;
        const vy = -Math.cos(this.angle) * this.speed;
        this.x += vx;
        this.y += vy;
    }

    draw() {
        const ctx = this.game.ctx;
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle);

        // trail mic
        ctx.fillStyle = 'rgba(0,255,255,0.4)';
        ctx.fillRect(-this.width/2 - 4, -this.height, this.width + 8, this.height*1.8);

        ctx.fillStyle = this.color;
        ctx.fillRect(-this.width/2, -this.height/2, this.width, this.height);

        ctx.restore();
    }
}

class Enemy {
    constructor(game) {
        this.game = game;
        this.width = 60;
        this.height = 60;
        this.x = Math.random() * (game.canvas.width - this.width);
        this.y = -this.height - 20;
        this.speed = 2.2 + game.level * 0.4;
        this.hp = 40;
        this.color = '#ff3040';
    }

    update() {
        this.y += this.speed;
    }

    draw() {
        const ctx = this.game.ctx;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.moveTo(this.x + this.width/2, this.y);
        ctx.lineTo(this.x, this.y + this.height);
        ctx.lineTo(this.x + this.width, this.y + this.height);
        ctx.closePath();
        ctx.fill();
    }
}

class EnemyBoss extends Enemy {
    constructor(game) {
        super(game);
        this.width = 120;
        this.height = 120;
        this.speed = 1.4 + game.level * 0.25;
        this.hp = 180;
        this.color = '#c300ff';
        this.phase = 0;
    }

    update() {
        this.y += this.speed;
        this.phase += 0.04;
        this.x += Math.sin(this.phase) * 3.5;
        this.x = Math.max(20, Math.min(this.x, this.game.canvas.width - this.width - 20));
    }
}

class PowerUp {
    constructor(game) {
        this.game = game;
        this.x = Math.random() * (game.canvas.width - 32);
        this.y = -40;
        this.size = 32;
        this.speed = 2.8;
        this.type = Math.random() < 0.6 ? 'health' : 'score';
    }

    update() {
        this.y += this.speed;
    }

    draw() {
        const ctx = this.game.ctx;
        ctx.save();
        ctx.translate(this.x + this.size/2, this.y + this.size/2);
        ctx.rotate(Date.now() * 0.002);

        ctx.fillStyle = this.type === 'health' ? '#00ff9d' : '#ffd700';
        ctx.beginPath();
        ctx.arc(0, 0, this.size/2, 0, Math.PI*2);
        ctx.fill();

        ctx.restore();
    }
}

class GameManager {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.resizeCanvas();

        this.player = new Player(this);
        this.enemies = [];
        this.projectiles = [];
        this.powerUps = [];
        this.particles = [];
        this.clouds = [];

        this.score = 0;
        this.time = 0;
        this.level = 1;
        this.hp = 100;
        this.maxHp = 100;
        this.paused = false;
        this.gameOver = false;

        this.lastFrameTime = 0;
        this.frameCount = 0;
        this.fps = 0;

        this.bgMusic = document.getElementById('bgMusic');
        this.shootSound = document.getElementById('shootSound');
        this.explosionSound = document.getElementById('explosionSound');

        this.mode = 'normal'; // normal / neon

        // inițializare nori
        for (let i = 0; i < 14; i++) {
            this.clouds.push(new Cloud(this));
        }

        window.addEventListener('resize', () => this.resizeCanvas());
        this.setupControls();
    }

    resizeCanvas() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    setupControls() {
        document.addEventListener('keydown', (e) => {
            if (e.code === 'KeyP') {
                this.togglePause();
                e.preventDefault();
            }
            this.player.handleKeyDown(e);
        });

        document.addEventListener('keyup', (e) => {
            this.player.handleKeyUp(e);
        });
    }

    togglePause() {
        this.paused = !this.paused;
        const msg = document.getElementById('message');

        if (this.paused) {
            this.bgMusic.pause();
            msg.textContent = 'PAUZĂ';
            msg.style.display = 'block';
        } else {
            this.bgMusic.play().catch(()=>{});
            msg.style.display = 'none';
            this.animate(performance.now());
        }
    }

    start() {
        document.getElementById('score').textContent = `Scor: ${this.score}`;
        document.getElementById('timer').textContent = `Timp: ${this.time}s`;
        document.getElementById('hpBar').style.width = '100%';

        this.spawnInterval = setInterval(() => this.trySpawnEnemy(), 1800 - this.level * 120);
        this.powerUpInterval = setInterval(() => this.spawnPowerUp(), 9000);
        this.timerInterval = setInterval(() => {
            if (!this.paused && !this.gameOver) {
                this.time++;
                document.getElementById('timer').textContent = `Timp: ${this.time}s`;
            }
        }, 1000);

        this.bgMusic.play().catch(()=>{});
        this.animate(performance.now());
    }

    trySpawnEnemy() {
        if (this.paused || this.gameOver) return;
        const isBoss = Math.random() < 0.08 + this.level * 0.04;
        const enemy = isBoss ? new EnemyBoss(this) : new Enemy(this);
        this.enemies.push(enemy);
    }

    spawnPowerUp() {
        if (this.paused || this.gameOver) return;
        const pu = new PowerUp(this);
        this.powerUps.push(pu);
    }

    createExplosion(x, y, count = 18, color = '#ff6b6b') {
        for (let i = 0; i < count; i++) {
            this.particles.push(new Particle(this, x, y, color));
        }
        this.explosionSound.currentTime = 0;
        this.explosionSound.play().catch(()=>{});
    }

    flashScreen() {
        document.body.classList.add('flash');
        setTimeout(() => document.body.classList.remove('flash'), 180);
    }

    showMessage(text, duration = 2200) {
        const msg = document.getElementById('message');
        msg.textContent = text;
        msg.style.display = 'block';
        setTimeout(() => { msg.style.display = 'none'; }, duration);
    }

    levelUp() {
        this.level++;
        this.showMessage(`Nivel ${this.level}!`, 1800);
        clearInterval(this.spawnInterval);
        this.spawnInterval = setInterval(() => this.trySpawnEnemy(), Math.max(600, 1800 - this.level * 140));
    }

    endGame() {
        this.gameOver = true;
        clearInterval(this.spawnInterval);
        clearInterval(this.powerUpInterval);
        clearInterval(this.timerInterval);

        this.showMessage('GAME OVER', 999999);

        // Adaugă buton de restart în overlay-ul message
        const msg = document.getElementById('message');
        // curăță butonul anterior dacă există
        const existing = document.getElementById('restartOverlayBtn');
        if (existing) existing.remove();

        const restartOverlayBtn = document.createElement('button');
        restartOverlayBtn.id = 'restartOverlayBtn';
        restartOverlayBtn.className = 'restart-btn';
        restartOverlayBtn.textContent = 'Joacă din nou';
        restartOverlayBtn.addEventListener('click', () => {
            location.reload();
        });

        // Asigură că overlay-ul permite interacțiune
        msg.style.display = 'block';
        msg.style.pointerEvents = 'auto';
        msg.appendChild(restartOverlayBtn);

        const highScore = localStorage.getItem('skyFighterHighScore') || 0;
        if (this.score > highScore) {
            localStorage.setItem('skyFighterHighScore', this.score);
            this.showMessage(`Record nou: ${this.score}!`, 4000);
        }
    }

    toggleNeonMode() {
        this.mode = this.mode === 'normal' ? 'neon' : 'normal';
        document.body.classList.toggle('neon', this.mode === 'neon');
    }

    checkCollision(a, b) {
        return (
            a.x < b.x + b.width &&
            a.x + a.width > b.x &&
            a.y < b.y + b.height &&
            a.y + a.height > b.y
        );
    }

    update() {
        if (this.paused || this.gameOver) return;

        this.player.update();

        // proiectile
        for (let i = this.projectiles.length - 1; i >= 0; i--) {
            const p = this.projectiles[i];
            p.update();
            if (p.y < -50 || p.x < -50 || p.x > this.canvas.width + 50) {
                this.projectiles.splice(i, 1);
                continue;
            }
        }

        // inamici
        for (let i = this.enemies.length - 1; i >= 0; i--) {
            const e = this.enemies[i];
            e.update();

            if (e.y > this.canvas.height + 50) {
                this.enemies.splice(i, 1);
                continue;
            }

            // coliziune cu jucător
            if (this.checkCollision(this.player, e)) {
                this.hp -= e instanceof EnemyBoss ? 35 : 18;
                this.enemies.splice(i, 1);
                this.createExplosion(this.player.x + this.player.width/2, this.player.y + this.player.height/2, 24, '#ff3040');
                this.flashScreen();

                if (this.hp <= 0) this.endGame();
                continue;
            }

            // coliziune cu proiectile
            for (let j = this.projectiles.length - 1; j >= 0; j--) {
                if (this.checkCollision(this.projectiles[j], e)) {
                    this.projectiles.splice(j, 1);
                    e.hp -= 25;
                    this.createExplosion(e.x + e.width/2, e.y + e.height/2, 12);

                    if (e.hp <= 0) {
                        this.enemies.splice(i, 1);
                        this.score += e instanceof EnemyBoss ? 80 : 20;
                        this.createExplosion(e.x + e.width/2, e.y + e.height/2, 28, '#ffaa00');

                        if (this.score % 150 === 0) this.levelUp();
                    }
                    break;
                }
            }
        }

        // power-up-uri
        for (let i = this.powerUps.length - 1; i >= 0; i--) {
            const pu = this.powerUps[i];
            pu.update();

            if (pu.y > this.canvas.height + 50) {
                this.powerUps.splice(i, 1);
                continue;
            }

            if (this.checkCollision(this.player, pu)) {
                this.powerUps.splice(i, 1);
                if (pu.type === 'health') {
                    this.hp = Math.min(this.maxHp, this.hp + 30);
                    this.showMessage('+30 HP', 1200);
                } else {
                    this.score += 50;
                }
                this.createExplosion(pu.x + pu.size/2, pu.y + pu.size/2, 16, pu.type === 'health' ? '#00ff9d' : '#ffd700');
            }
        }

        // particule
        for (let i = this.particles.length - 1; i >= 0; i--) {
            this.particles[i].update();
            if (this.particles[i].alpha <= 0.05) {
                this.particles.splice(i, 1);
            }
        }

        // nori
        this.clouds.forEach(c => c.update());

        // HUD
        document.getElementById('score').textContent = `Scor: ${this.score}`;
        document.getElementById('hpBar').style.width = `${Math.max(0, this.hp / this.maxHp * 100)}%`;

        // FPS
        this.frameCount++;
    }

    draw() {
        const ctx = this.ctx;
        const w = this.canvas.width;
        const h = this.canvas.height;

        // cer gradient
        const grad = ctx.createLinearGradient(0, 0, 0, h);
        if (this.mode === 'neon') {
            grad.addColorStop(0, '#0a0033');
            grad.addColorStop(0.5, '#330066');
            grad.addColorStop(1, '#660033');
        } else {
            grad.addColorStop(0, '#4facfe');
            grad.addColorStop(0.45, '#00f2fe');
            grad.addColorStop(1, '#a1c4fd');
        }
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);

        // nori
        this.clouds.forEach(c => c.draw());

        // elemente joc
        this.projectiles.forEach(p => p.draw());
        this.enemies.forEach(e => e.draw());
        this.powerUps.forEach(pu => pu.draw());
        this.player.draw();
        this.particles.forEach(p => p.draw());
    }

    animate(timestamp) {
        if (!this.lastFrameTime) this.lastFrameTime = timestamp;
        const delta = timestamp - this.lastFrameTime;
        this.lastFrameTime = timestamp;

        if (delta > 0) {
            this.frameCount++;
            if (delta > 1000) {
                this.fps = Math.round(this.frameCount * 1000 / delta);
                this.frameCount = 0;
            }
            document.getElementById('fps').textContent = `FPS: ${this.fps}`;
        }

        this.update();
        this.draw();

        if (!this.paused && !this.gameOver) {
            requestAnimationFrame(ts => this.animate(ts));
        }
    }
}

// ────────────────────────────────────────────────
const canvas = document.getElementById('gameCanvas');
let game = null;

// Evenimente butoane
document.getElementById('startBtn').addEventListener('click', () => {
    document.getElementById('menu').style.display = 'none';
    document.getElementById('gameSection').style.display = 'block';
    game = new GameManager(canvas);
    game.start();
});

document.getElementById('restartBtn').addEventListener('click', () => {
    location.reload();
});

document.getElementById('instructionsBtn').addEventListener('click', () => {
    document.getElementById('menu').style.display = 'none';
    document.getElementById('instructions').style.display = 'block';
});

document.getElementById('backBtn').addEventListener('click', () => {
    document.getElementById('instructions').style.display = 'none';
    document.getElementById('menu').style.display = 'block';
});

// Neon mode button removed from HTML; toggle remains available programmatically if needed.