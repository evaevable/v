// ===== 游戏配置 =====
const CONFIG = {
    GAME_DURATION: 60, // 游戏时长（秒）
    
    DIFFICULTIES: {
        EASY: {
            name: '简单',
            targetSize: 70,
            targetLifetime: 2000,    // 目标存活时间（毫秒）
            spawnInterval: 800,      // 生成间隔
            maxTargets: 3,           // 最大同时目标数
            pointsPerHit: 10,
            color: '#4CAF50'
        },
        MEDIUM: {
            name: '中等',
            targetSize: 50,
            targetLifetime: 1500,
            spawnInterval: 600,
            maxTargets: 4,
            pointsPerHit: 20,
            color: '#FF9800'
        },
        HARD: {
            name: '困难',
            targetSize: 35,
            targetLifetime: 1000,
            spawnInterval: 400,
            maxTargets: 5,
            pointsPerHit: 30,
            color: '#F44336'
        }
    }
};

// ===== 游戏状态 =====
class GameState {
    constructor() {
        this.reset();
    }

    reset() {
        this.score = 0;
        this.hits = 0;
        this.misses = 0;
        this.totalClicks = 0;
        this.totalTargets = 0;
        this.reactionTimes = [];
        this.combo = 0;
        this.maxCombo = 0;
        this.startTime = 0;
        this.remainingTime = CONFIG.GAME_DURATION;
        this.isPlaying = false;
        this.difficulty = null;
    }

    addHit(reactionTime) {
        this.hits++;
        this.totalTargets++;
        this.reactionTimes.push(reactionTime);
        this.combo++;
        this.maxCombo = Math.max(this.maxCombo, this.combo);
        
        // 根据反应时间计算额外奖励
        const basePoints = this.difficulty.pointsPerHit;
        let bonus = 0;
        if (reactionTime < 200) bonus = basePoints * 2;
        else if (reactionTime < 300) bonus = basePoints;
        else if (reactionTime < 500) bonus = Math.floor(basePoints * 0.5);
        
        this.score += basePoints + bonus + (this.combo * 2);
    }

    addMiss() {
        this.misses++;
        this.totalTargets++;
        this.combo = 0;
    }

    getAccuracy() {
        if (this.totalClicks === 0) return 0;
        return Math.round((this.hits / this.totalClicks) * 100);
    }

    getAvgReactionTime() {
        if (this.reactionTimes.length === 0) return 0;
        const sum = this.reactionTimes.reduce((a, b) => a + b, 0);
        return Math.round(sum / this.reactionTimes.length);
    }

    getGrade() {
        const accuracy = this.getAccuracy();
        const avgReaction = this.getAvgReactionTime();
        
        if (accuracy >= 95 && avgReaction < 250) return { letter: 'S', text: '完美！', color: '#FFD700' };
        if (accuracy >= 85 && avgReaction < 350) return { letter: 'A', text: '优秀！', color: '#4CAF50' };
        if (accuracy >= 75 && avgReaction < 450) return { letter: 'B', text: '良好', color: '#2196F3' };
        if (accuracy >= 60 && avgReaction < 550) return { letter: 'C', text: '还行', color: '#FF9800' };
        return { letter: 'D', text: '继续加油', color: '#F44336' };
    }
}

// ===== 2D目标类（保留备用）=====
class Target {
    constructor(x, y, size, createdTime, id) {
        this.x = x;
        this.y = y;
        this.size = size;
        this.createdTime = createdTime;
        this.id = id;
        this.isHit = false;
        this.pulsePhase = 0;
    }

    draw(ctx, currentTime, lifetime, color) {
        // 计算剩余生命值
        const age = currentTime - this.createdTime;
        const lifeRatio = 1 - (age / lifetime);
        
        if (lifeRatio <= 0) return false; // 目标过期

        // 脉冲效果
        this.pulsePhase += 0.1;
        const pulse = Math.sin(this.pulsePhase) * 3;
        const currentSize = this.size + pulse;

        // 外圈（警告圈）
        ctx.beginPath();
        ctx.arc(this.x, this.y, currentSize + 5, 0, Math.PI * 2);
        ctx.strokeStyle = lifeRatio < 0.3 ? '#F44336' : 'rgba(255, 255, 255, 0.5)';
        ctx.lineWidth = 3;
        ctx.stroke();

        // 主体目标
        const gradient = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, currentSize);
        gradient.addColorStop(0, color);
        gradient.addColorStop(0.7, color);
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
        
        ctx.beginPath();
        ctx.arc(this.x, this.y, currentSize, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();

        // 中心点
        ctx.beginPath();
        ctx.arc(this.x, this.y, currentSize * 0.2, 0, Math.PI * 2);
        ctx.fillStyle = 'white';
        ctx.fill();

        // 生命条
        const barWidth = this.size * 2;
        const barHeight = 4;
        const barX = this.x - barWidth / 2;
        const barY = this.y + this.size + 15;

        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(barX, barY, barWidth, barHeight);
        
        ctx.fillStyle = lifeRatio > 0.5 ? '#4CAF50' : lifeRatio > 0.25 ? '#FF9800' : '#F44336';
        ctx.fillRect(barX, barY, barWidth * lifeRatio, barHeight);

        return true; // 目标仍然存活
    }

    isClicked(clickX, clickY) {
        const distance = Math.sqrt((clickX - this.x) ** 2 + (clickY - this.y) ** 2);
        return distance <= this.size;
    }
}

// 使用3D目标（如果可用）
const TargetClass = typeof Target3D !== 'undefined' ? Target3D : Target;

// ===== 游戏管理器 =====
class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.state = new GameState();
        this.targets = [];
        this.targetIdCounter = 0;
        this.lastSpawnTime = 0;
        this.gameTimer = null;
        this.spawnTimer = null;

        this.setupCanvas();
        this.setupEventListeners();
        
        // 初始化3D背景系统
        if (typeof Background3D !== 'undefined') {
            this.background3D = new Background3D(this.canvas);
        }
        
        // 初始化音效系统
        if (typeof audioManager !== 'undefined') {
            // 用户首次交互时初始化音频
            document.addEventListener('click', () => {
                audioManager.init();
            }, { once: true });
        }
    }

    setupCanvas() {
        const container = document.getElementById('gameContainer');
        this.canvas.width = container.clientWidth;
        this.canvas.height = container.clientHeight;
        
        // 更新3D背景画布尺寸
        if (this.background3D) {
            this.background3D.updateCanvasSize(this.canvas.width, this.canvas.height);
        }
    }

    setupEventListeners() {
        this.canvas.addEventListener('click', (e) => this.handleClick(e));
        window.addEventListener('resize', () => this.setupCanvas());
    }

    startGame(difficulty) {
        this.state.reset();
        this.state.difficulty = CONFIG.DIFFICULTIES[difficulty];
        this.state.isPlaying = true;
        this.state.startTime = Date.now();
        this.targets = [];

        // 隐藏菜单，显示游戏界面
        document.getElementById('startMenu').style.display = 'none';
        document.getElementById('gameCanvas').style.display = 'block';
        document.getElementById('hud').style.display = 'flex';

        // 倒计时
        this.showCountdown(() => {
            this.startGameLoop();
            this.startTimers();
        });
    }

    showCountdown(callback) {
        const countdownEl = document.getElementById('countdown');
        countdownEl.style.display = 'block';
        let count = 3;

        const countInterval = setInterval(() => {
            if (count > 0) {
                countdownEl.textContent = count;
                // 播放倒计时音效
                if (typeof audioManager !== 'undefined') {
                    audioManager.playCountdown();
                }
                count--;
            } else {
                countdownEl.textContent = 'GO!';
                // 播放开始音效
                if (typeof audioManager !== 'undefined') {
                    audioManager.playGameStart();
                }
                setTimeout(() => {
                    countdownEl.style.display = 'none';
                    callback();
                }, 500);
                clearInterval(countInterval);
            }
        }, 1000);
    }

    startTimers() {
        // 游戏计时器
        this.gameTimer = setInterval(() => {
            this.state.remainingTime--;
            document.getElementById('timeDisplay').textContent = this.state.remainingTime;

            if (this.state.remainingTime <= 0) {
                this.endGame();
            }
        }, 1000);

        // 目标生成器
        this.spawnTimer = setInterval(() => {
            this.spawnTarget();
        }, this.state.difficulty.spawnInterval);
    }

    spawnTarget() {
        if (this.targets.length >= this.state.difficulty.maxTargets) return;

        const margin = this.state.difficulty.targetSize + 20;
        const x = margin + Math.random() * (this.canvas.width - margin * 2);
        const y = margin + 80 + Math.random() * (this.canvas.height - margin * 2 - 80);

        // 使用3D目标类（如果可用）
        const target = new TargetClass(
            x, y,
            this.state.difficulty.targetSize,
            Date.now(),
            this.targetIdCounter++,
            this.canvas.width,
            this.canvas.height
        );

        this.targets.push(target);
    }

    handleClick(e) {
        if (!this.state.isPlaying) return;

        const rect = this.canvas.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const clickY = e.clientY - rect.top;

        this.state.totalClicks++;

        // 检查是否命中目标
        let hit = false;
        for (let i = this.targets.length - 1; i >= 0; i--) {
            const target = this.targets[i];
            if (target.isClicked(clickX, clickY)) {
                const reactionTime = Date.now() - target.createdTime;
                this.state.addHit(reactionTime);
                this.showHitMarker(clickX, clickY, `+${this.state.difficulty.pointsPerHit}`);
                this.targets.splice(i, 1);
                hit = true;
                
                // 播放命中音效
                if (typeof audioManager !== 'undefined') {
                    audioManager.playHit();
                    // 连击音效
                    if (this.state.combo >= 3) {
                        setTimeout(() => audioManager.playCombo(this.state.combo), 50);
                    }
                }
                break;
            }
        }

        if (!hit) {
            this.showMissMarker(clickX, clickY);
            this.state.combo = 0;
            
            // 播放未命中音效
            if (typeof audioManager !== 'undefined') {
                audioManager.playMiss();
            }
        }

        this.updateHUD();
    }

    showHitMarker(x, y, text) {
        const marker = document.createElement('div');
        marker.className = 'hit-marker';
        marker.textContent = text;
        marker.style.left = x + 'px';
        marker.style.top = y + 'px';
        document.getElementById('gameContainer').appendChild(marker);

        setTimeout(() => marker.remove(), 600);
    }

    showMissMarker(x, y) {
        const marker = document.createElement('div');
        marker.className = 'miss-marker';
        marker.textContent = '×';
        marker.style.left = x + 'px';
        marker.style.top = y + 'px';
        document.getElementById('gameContainer').appendChild(marker);

        setTimeout(() => marker.remove(), 500);
    }



    updateHUD() {
        document.getElementById('scoreDisplay').textContent = this.state.score;
        document.getElementById('accuracyDisplay').textContent = this.state.getAccuracy() + '%';
        document.getElementById('comboDisplay').textContent = this.state.combo;
    }

    startGameLoop() {
        const gameLoop = () => {
            if (!this.state.isPlaying) return;

            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

            // 绘制3D背景（如果可用）
            if (this.background3D) {
                this.background3D.draw();
            } else {
                // 降级方案：绘制简单网格
                this.drawGrid();
            }

            // 按深度排序目标（从远到近绘制，实现正确的遮挡关系）
            if (this.targets.length > 0 && this.targets[0].z !== undefined) {
                this.targets.sort((a, b) => a.z - b.z);
            }

            // 更新和绘制目标
            const currentTime = Date.now();
            this.targets = this.targets.filter(target => {
                const isAlive = target.draw(
                    this.ctx,
                    currentTime,
                    this.state.difficulty.targetLifetime,
                    this.state.difficulty.color
                );

                if (!isAlive && !target.isHit) {
                    this.state.addMiss();
                    this.updateHUD();
                }

                return isAlive;
            });

            requestAnimationFrame(gameLoop);
        };

        gameLoop();
    }

    drawGrid() {
        const gridSize = 50;
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
        this.ctx.lineWidth = 1;

        for (let x = 0; x < this.canvas.width; x += gridSize) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, this.canvas.height);
            this.ctx.stroke();
        }

        for (let y = 0; y < this.canvas.height; y += gridSize) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(this.canvas.width, y);
            this.ctx.stroke();
        }
    }

    endGame() {
        this.state.isPlaying = false;
        clearInterval(this.gameTimer);
        clearInterval(this.spawnTimer);

        this.canvas.style.display = 'none';
        document.getElementById('hud').style.display = 'none';

        // 播放游戏结束音效
        if (typeof audioManager !== 'undefined') {
            audioManager.playGameEnd();
        }

        this.showResults();
    }

    cancelGame() {
        // 停止游戏
        this.state.isPlaying = false;
        clearInterval(this.gameTimer);
        clearInterval(this.spawnTimer);

        // 清空目标
        this.targets = [];

        // 隐藏游戏界面
        this.canvas.style.display = 'none';
        document.getElementById('hud').style.display = 'none';
        document.getElementById('countdown').style.display = 'none';

        // 显示主菜单
        document.getElementById('startMenu').style.display = 'block';

        // 播放取消音效
        if (typeof audioManager !== 'undefined') {
            audioManager.playMiss();
        }
    }

    showResults() {
        const grade = this.state.getGrade();

        document.getElementById('finalScore').textContent = this.state.score;
        document.getElementById('finalAccuracy').textContent = this.state.getAccuracy() + '%';
        document.getElementById('finalTargets').textContent = this.state.totalTargets;
        document.getElementById('finalHits').textContent = this.state.hits;
        document.getElementById('finalMisses').textContent = this.state.misses;
        document.getElementById('finalReaction').textContent = this.state.getAvgReactionTime() + 'ms';
        document.getElementById('finalCombo').textContent = this.state.maxCombo;

        const gradeDisplay = document.getElementById('gradeDisplay');
        gradeDisplay.querySelector('.grade-letter').textContent = grade.letter;
        gradeDisplay.querySelector('.grade-text').textContent = grade.text;
        gradeDisplay.querySelector('.grade-letter').style.color = grade.color;

        // 播放评级音效
        if (typeof audioManager !== 'undefined' && grade.letter === 'S') {
            setTimeout(() => audioManager.playPerfect(), 300);
        }

        document.getElementById('resultScreen').style.display = 'block';
    }
}

// ===== 全局函数 =====
let game;

window.addEventListener('DOMContentLoaded', () => {
    game = new Game();
});

function startGame(difficulty) {
    game.startGame(difficulty);
}

function resetGame() {
    document.getElementById('resultScreen').style.display = 'none';
    document.getElementById('startMenu').style.display = 'block';
}

function backToMenu() {
    document.getElementById('resultScreen').style.display = 'none';
    document.getElementById('startMenu').style.display = 'block';
}

function toggleAudio() {
    if (typeof audioManager !== 'undefined') {
        const enabled = audioManager.toggle();
        document.getElementById('audioToggle').textContent = enabled ? '🔊' : '🔇';
        
        // 播放测试音效
        if (enabled) {
            audioManager.init();
            setTimeout(() => audioManager.playHit(), 100);
        }
    }
}
