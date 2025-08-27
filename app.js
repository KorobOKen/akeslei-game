// Игра "Акеслей" - ПОЛНОСТЬЮ ИСПРАВЛЕННАЯ версия со всеми доработками

let game = null;

// Класс анимированного Акеслея-человечка с ПОЛНОЙ анимацией
class Akeslei {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 12;
        this.height = 16;
        this.speed = 4;
        this.normalSpeed = 4;
        this.slowSpeed = 1;
        this.isSlowed = false;
        this.animationFrame = 0;
        this.animationTimer = 0;
        this.isMoving = false;
        this.vx = 0;
        this.vy = 0;
    }
    
    update(keys, houseX, houseY, houseWidth, houseHeight) {
        let deltaX = 0, deltaY = 0;
        
        if (keys['ArrowLeft'] || keys['KeyA']) deltaX = -this.speed;
        if (keys['ArrowRight'] || keys['KeyD']) deltaX = this.speed;
        if (keys['ArrowUp'] || keys['KeyW']) deltaY = -this.speed;
        if (keys['ArrowDown'] || keys['KeyS']) deltaY = this.speed;
        
        // Нормализация диагонального движения
        if (deltaX !== 0 && deltaY !== 0) {
            deltaX *= 0.707;
            deltaY *= 0.707;
        }
        
        this.x = Math.max(houseX, Math.min(houseX + houseWidth - this.width, this.x + deltaX));
        this.y = Math.max(houseY, Math.min(houseY + houseHeight - this.height, this.y + deltaY));
        
        this.isMoving = (deltaX !== 0 || deltaY !== 0);
        if (this.isMoving) {
            this.animationTimer += 16;
            if (this.animationTimer > 200) {
                this.animationFrame = (this.animationFrame + 1) % 2;
                this.animationTimer = 0;
            }
        }
    }
    
    slowDown() {
        this.isSlowed = true;
        this.speed = this.slowSpeed;
    }
    
    speedUp() {
        this.isSlowed = false;
        this.speed = this.normalSpeed;
    }
    
    draw(ctx) {
        ctx.fillStyle = '#39ff14';
        
        // Голова
        ctx.fillRect(this.x + 3, this.y, 6, 4);
        // Тело  
        ctx.fillRect(this.x + 4, this.y + 4, 4, 8);
        // Руки
        ctx.fillRect(this.x + 1, this.y + 5, 2, 6);
        ctx.fillRect(this.x + 9, this.y + 5, 2, 6);
        // Ноги с анимацией
        if (this.isMoving) {
            if (this.animationFrame === 0) {
                ctx.fillRect(this.x + 3, this.y + 12, 2, 4);
                ctx.fillRect(this.x + 7, this.y + 12, 2, 4);
            } else {
                ctx.fillRect(this.x + 4, this.y + 12, 2, 4);
                ctx.fillRect(this.x + 6, this.y + 12, 2, 4);
            }
        } else {
            ctx.fillRect(this.x + 3, this.y + 12, 2, 4);
            ctx.fillRect(this.x + 7, this.y + 12, 2, 4);
        }
        
        // ПОДПИСЬ "Акеслей"
        ctx.fillStyle = '#ffffff';
        ctx.font = '12px Courier New';
        ctx.textAlign = 'center';
        ctx.fillText('Акеслей', this.x + this.width/2, this.y - 5);
    }
}

// Класс Куизни с русскими именами и подписями
class Kuiznya {
    constructor(x, y, size, color, speed) {
        this.x = x;
        this.y = y;
        this.vx = speed.x;
        this.vy = speed.y;
        this.size = size;
        this.color = color;
        this.tentacles = [];
        this.timer = 0;
        
        // Русские имена
        const names = ["Василий", "Петр", "Иван", "Николай", "Михаил", "Александр", 
                       "Сергей", "Дмитрий", "Андрей", "Алексей", "Владимир", "Павел", 
                       "Борис", "Олег", "Юрий", "Виктор", "Игорь", "Евгений", "Анатолий", "Валерий"];
        this.name = `Куизня ${names[Math.floor(Math.random() * names.length)]}`;
        
        console.log(`Куизня ${this.name} создана`);
    }
    
    update(house, akeslei) {
        this.x += this.vx;
        this.y += this.vy;
        this.timer++;
        
        // Обновление щупалец каждые 10 кадров
        if (this.timer % 10 === 0) {
            this.tentacles = [];
            const numTentacles = Math.floor(this.size / 15) + 3;
            
            for (let i = 0; i < numTentacles; i++) {
                let targetX, targetY;
                
                // 90% шанс тянуться к Акеслею
                if (akeslei && Math.random() < 0.9) {
                    const predict = 30;
                    targetX = akeslei.x + (Math.random() - 0.5) * predict;
                    targetY = akeslei.y + (Math.random() - 0.5) * predict;
                } else {
                    // Случайная точка в доме
                    targetX = house.x + Math.random() * house.width;
                    targetY = house.y + Math.random() * house.height;
                }
                
                const dx = targetX - this.x;
                const dy = targetY - this.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance > 0) {
                    const length = Math.min(150, distance * 1.2);
                    const endX = this.x + (dx / distance) * length;
                    const endY = this.y + (dy / distance) * length;
                    
                    // Проверяем что щупальце достигает области дома
                    if (this.lineIntersectsRect(this.x, this.y, endX, endY, house)) {
                        this.tentacles.push({ 
                            startX: this.x, 
                            startY: this.y, 
                            endX, 
                            endY 
                        });
                    }
                }
            }
        }
    }
    
    draw(ctx) {
        ctx.save();
        
        // Рисование щупалец
        ctx.strokeStyle = '#90ee90';
        ctx.lineWidth = 4;
        for (const tentacle of this.tentacles) {
            ctx.beginPath();
            ctx.moveTo(tentacle.startX, tentacle.startY);
            ctx.lineTo(tentacle.endX, tentacle.endY);
            ctx.stroke();
        }
        
        // Тело Куизни
        ctx.fillStyle = this.color;
        ctx.fillRect(
            Math.round(this.x - this.size/2), 
            Math.round(this.y - this.size/2), 
            this.size, 
            this.size
        );
        
        // ИМЯ НАД КУИЗНЕЙ
        ctx.fillStyle = '#ffffff';
        ctx.font = '12px Courier New';
        ctx.textAlign = 'center';
        ctx.fillText(this.name, this.x, this.y - this.size/2 - 8);
        
        ctx.restore();
    }
    
    checkTentacleCollision(akeslei) {
        for (const tentacle of this.tentacles) {
            const distance = this.pointToLineDistance(
                akeslei.x + akeslei.width/2, akeslei.y + akeslei.height/2,
                tentacle.startX, tentacle.startY,
                tentacle.endX, tentacle.endY
            );
            
            if (distance < akeslei.width / 2 + 5) {
                return true;
            }
        }
        return false;
    }
    
    // Притяжение Акеслея к этой Куизне
    pullAkeseleiToKuiznya(akeslei) {
        const dx = this.x - (akeslei.x + akeslei.width/2);
        const dy = this.y - (akeslei.y + akeslei.height/2);
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance > 0) {
            const pullForce = 2.0;
            akeslei.x += (dx / distance) * pullForce;
            akeslei.y += (dy / distance) * pullForce;
        }
    }
    
    lineIntersectsRect(x1, y1, x2, y2, house) {
        return (x2 >= house.x && x2 <= house.x + house.width &&
                y2 >= house.y && y2 <= house.y + house.height);
    }
    
    pointToLineDistance(px, py, x1, y1, x2, y2) {
        const dx = x2 - x1;
        const dy = y2 - y1;
        const length = Math.sqrt(dx * dx + dy * dy);
        
        if (length === 0) return Math.sqrt((px - x1) ** 2 + (py - y1) ** 2);
        
        const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / (length * length)));
        const projX = x1 + t * dx;
        const projY = y1 + t * dy;
        
        return Math.sqrt((px - projX) ** 2 + (py - projY) ** 2);
    }
}

// Основной класс игры
class AkeseleiGame {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        
        // Конфигурация игры
        this.config = {
            colors: {
                background: '#1a2e0a',
                house: '#2d5016',
                houseBorder: '#39ff14',
                kuiznyaVariants: ['#228b22', '#32cd32', '#90ee90', '#00ff00', '#7fff00'],
                caravan: '#ffff00'
            },
            kuiznyaSizes: [30, 40, 50, 60], // УВЕЛИЧЕННЫЕ размеры
            initialSpeed: 1.2,
            speedIncrement: 0.2,
            pushForce: 2.0
        };
        
        this.gameState = 'start';
        this.akeslei = null;
        this.enemies = [];
        this.caravans = [];
        this.touchingEnemy = null;
        
        this.resetGameVariables();
        this.init();
    }
    
    resetGameVariables() {
        this.startTime = 0;
        this.score = 0;
        this.currentSpeed = this.config.initialSpeed;
        this.lastSpeedIncrease = 0;
        this.lastEnemySpawn = 0;
        
        this.houseWidth = 0;
        this.houseHeight = 0;
        this.houseX = 0;
        this.houseY = 0;
        
        this.keys = {};
    }
    
    init() {
        this.setupCanvas();
        this.setupControls();
        this.setupEventListeners();
        this.showStartScreen();
        this.gameLoop();
        
        console.log('Игра инициализирована в состоянии:', this.gameState);
    }
    
    setupCanvas() {
        const updateCanvasSize = () => {
            const rect = this.canvas.getBoundingClientRect();
            this.canvas.width = rect.width;
            this.canvas.height = rect.height;
            
            // Размеры дома (70% от размера экрана)
            this.houseWidth = this.canvas.width * 0.7;
            this.houseHeight = this.canvas.height * 0.7;
            this.houseX = (this.canvas.width - this.houseWidth) / 2;
            this.houseY = (this.canvas.height - this.houseHeight) / 2;
            
            console.log('Canvas размер:', this.canvas.width, 'x', this.canvas.height);
            console.log('Дом позиция:', this.houseX, this.houseY, this.houseWidth, this.houseHeight);
        };
        
        updateCanvasSize();
        window.addEventListener('resize', updateCanvasSize);
    }
    
    showStartScreen() {
        const startScreen = document.getElementById('startScreen');
        const gameOverScreen = document.getElementById('gameOverScreen');
        
        startScreen.classList.remove('hidden');
        gameOverScreen.classList.add('hidden');
        this.gameState = 'start';
        console.log('Показан стартовый экран');
    }
    
    showGameOverScreen(capturingEnemyName) {
        const startScreen = document.getElementById('startScreen');
        const gameOverScreen = document.getElementById('gameOverScreen');
        
        startScreen.classList.add('hidden');
        gameOverScreen.classList.remove('hidden');
        
        // Персонализированное сообщение с именем Куизни
        const message = capturingEnemyName ? 
            `Акеслея захватил ${capturingEnemyName} и вытащил из дома!` : 
            'Акеслей покинул дом и проиграл';
        document.getElementById('gameOverMessage').textContent = message;
        
        this.gameState = 'gameOver';
        console.log('Показан экран окончания игры');
    }
    
    hideAllScreens() {
        const startScreen = document.getElementById('startScreen');
        const gameOverScreen = document.getElementById('gameOverScreen');
        
        startScreen.classList.add('hidden');
        gameOverScreen.classList.add('hidden');
        console.log('Все экраны скрыты');
    }
    
    setupControls() {
        document.addEventListener('keydown', (e) => {
            if (this.gameState === 'playing') {
                this.keys[e.code] = true;
                e.preventDefault();
            }
        });
        
        document.addEventListener('keyup', (e) => {
            if (this.gameState === 'playing') {
                this.keys[e.code] = false;
                e.preventDefault();
            }
        });
    }
    
    setupEventListeners() {
        document.getElementById('startButton').addEventListener('click', (e) => {
            e.preventDefault();
            console.log('Нажата кнопка старта');
            this.startGame();
        });
        
        document.getElementById('restartButton').addEventListener('click', (e) => {
            e.preventDefault();
            this.restartGame();
        });
    }
    
    startGame() {
        console.log('Начало игры - смена состояния на playing');
        
        this.gameState = 'playing';
        this.score = 0;
        this.startTime = Date.now();
        this.currentSpeed = this.config.initialSpeed;
        this.lastSpeedIncrease = Date.now();
        this.lastEnemySpawn = Date.now();
        
        this.enemies = [];
        this.caravans = [];
        this.touchingEnemy = null;
        
        // ПРАВИЛЬНОЕ создание Акеслея в центре дома
        const centerX = this.houseX + this.houseWidth / 2;
        const centerY = this.houseY + this.houseHeight / 2;
        this.akeslei = new Akeslei(centerX, centerY);
        
        this.hideAllScreens();
        
        console.log('Игра запущена. Акеслей создан в:', centerX, centerY);
    }
    
    restartGame() {
        this.startGame();
    }
    
    update() {
        if (this.gameState !== 'playing') return;
        
        const now = Date.now();
        
        // Увеличение скорости каждые 8 секунд
        if (now - this.lastSpeedIncrease > 8000) {
            this.currentSpeed += this.config.speedIncrement;
            this.lastSpeedIncrease = now;
        }
        
        // Спавн врагов каждые 2.5 секунды
        const spawnRate = Math.max(1200, 2500 / this.currentSpeed);
        if (now - this.lastEnemySpawn > spawnRate) {
            this.spawnEnemy();
            this.lastEnemySpawn = now;
        }
        
        // Спавн караванов
        if (Math.random() < 0.01) {
            this.spawnCaravan();
        }
        
        // Обновляем Акеслея
        if (this.akeslei) {
            this.akeslei.update(this.keys, this.houseX, this.houseY, this.houseWidth, this.houseHeight);
        }
        
        // Обновляем врагов
        this.updateEnemies();
        
        // Обновляем караваны
        this.updateCaravans();
        
        // Проверяем коллизии
        this.checkCollisions();
        
        // Обновляем UI
        this.updateUI();
    }
    
    spawnEnemy() {
        if (this.gameState !== 'playing') return;
        
        const side = Math.floor(Math.random() * 4);
        const size = this.config.kuiznyaSizes[Math.floor(Math.random() * this.config.kuiznyaSizes.length)];
        const color = this.config.colors.kuiznyaVariants[Math.floor(Math.random() * this.config.colors.kuiznyaVariants.length)];
        
        let x, y, vx, vy;
        
        switch(side) {
            case 0: // сверху
                x = Math.random() * this.canvas.width;
                y = -size;
                vx = (Math.random() - 0.5) * 2;
                vy = Math.random() * 1.5 + 0.8;
                break;
            case 1: // справа
                x = this.canvas.width + size;
                y = Math.random() * this.canvas.height;
                vx = -(Math.random() * 1.5 + 0.8);
                vy = (Math.random() - 0.5) * 2;
                break;
            case 2: // снизу
                x = Math.random() * this.canvas.width;
                y = this.canvas.height + size;
                vx = (Math.random() - 0.5) * 2;
                vy = -(Math.random() * 1.5 + 0.8);
                break;
            case 3: // слева
                x = -size;
                y = Math.random() * this.canvas.height;
                vx = Math.random() * 1.5 + 0.8;
                vy = (Math.random() - 0.5) * 2;
                break;
        }
        
        const speed = {
            x: vx * this.currentSpeed,
            y: vy * this.currentSpeed
        };
        
        const enemy = new Kuiznya(x, y, size, color, speed);
        this.enemies.push(enemy);
        console.log(`Враг ${enemy.name} создан`);
    }
    
    spawnCaravan() {
        if (this.gameState !== 'playing') return;
        
        const y = Math.random() < 0.5 ? 80 : this.canvas.height - 80;
        const direction = Math.random() < 0.5 ? 1 : -1;
        const x = direction > 0 ? -200 : this.canvas.width + 200;
        
        const caravan = {
            x, y, vx: direction * 2.5, vy: 0,
            width: 80, height: 16, // УВЕЛИЧЕННЫЙ размер
            segments: [],
            collected: false
        };
        
        // 10 квадратиков в караване
        for (let i = 0; i < 10; i++) {
            caravan.segments.push({
                x: x + i * 8,
                y: y,
                size: 8
            });
        }
        
        this.caravans.push(caravan);
    }
    
    updateEnemies() {
        if (this.gameState !== 'playing') return;
        
        const house = { 
            x: this.houseX, 
            y: this.houseY, 
            width: this.houseWidth, 
            height: this.houseHeight 
        };
        
        this.enemies = this.enemies.filter(enemy => {
            enemy.update(house, this.akeslei);
            
            // Удаляем если далеко
            return !(enemy.x < -300 || enemy.x > this.canvas.width + 300 || 
                     enemy.y < -300 || enemy.y > this.canvas.height + 300);
        });
    }
    
    updateCaravans() {
        if (this.gameState !== 'playing') return;
        
        this.caravans = this.caravans.filter(caravan => {
            if (caravan.collected) return false;
            
            caravan.x += caravan.vx;
            
            for (let i = 0; i < caravan.segments.length; i++) {
                caravan.segments[i].x += caravan.vx;
                caravan.segments[i].y = caravan.y + Math.sin(Date.now() * 0.008 + i * 0.5) * 4;
            }
            
            return !(caravan.x < -300 || caravan.x > this.canvas.width + 300);
        });
    }
    
    checkCollisions() {
        if (this.gameState !== 'playing' || !this.akeslei) return;
        
        let isTouchingAnyEnemy = false;
        let currentTouchingEnemy = null;
        
        // Проверка столкновения с щупальцами
        for (const enemy of this.enemies) {
            if (enemy.checkTentacleCollision(this.akeslei)) {
                isTouchingAnyEnemy = true;
                currentTouchingEnemy = enemy;
                
                // МЕХАНИКА ПРИТЯЖЕНИЯ К КУИЗНЕ
                enemy.pullAkeseleiToKuiznya(this.akeslei);
                
                // ЗАМЕДЛЕНИЕ при касании
                this.akeslei.slowDown();
                break;
            }
        }
        
        // Восстановление скорости если не касается щупалец
        if (!isTouchingAnyEnemy) {
            this.akeslei.speedUp();
            this.touchingEnemy = null;
        } else {
            this.touchingEnemy = currentTouchingEnemy;
        }
        
        // Проверка столкновения с караванами
        for (let i = this.caravans.length - 1; i >= 0; i--) {
            const caravan = this.caravans[i];
            for (const segment of caravan.segments) {
                const dx = (this.akeslei.x + this.akeslei.width/2) - segment.x;
                const dy = (this.akeslei.y + this.akeslei.height/2) - segment.y;
                if (Math.sqrt(dx * dx + dy * dy) < this.akeslei.width / 2 + segment.size / 2) {
                    this.score += 150;
                    caravan.collected = true;
                    console.log('Караван собран! Очки:', this.score);
                    break;
                }
            }
        }
        
        // Проверка выхода за границы дома (КОНЕЦ ИГРЫ)
        if (this.akeslei.x <= this.houseX || 
            this.akeslei.x >= this.houseX + this.houseWidth - this.akeslei.width ||
            this.akeslei.y <= this.houseY || 
            this.akeslei.y >= this.houseY + this.houseHeight - this.akeslei.height) {
            
            const capturingEnemyName = this.touchingEnemy ? this.touchingEnemy.name : null;
            this.gameOver(capturingEnemyName);
        }
    }
    
    gameOver(capturingEnemyName) {
        console.log('Игра окончена. Захвативший враг:', capturingEnemyName);
        
        const survivalTime = Math.floor((Date.now() - this.startTime) / 1000);
        
        document.getElementById('finalTime').textContent = survivalTime;
        document.getElementById('finalScore').textContent = this.score;
        
        this.showGameOverScreen(capturingEnemyName);
    }
    
    updateUI() {
        if (this.gameState === 'playing' && this.startTime > 0) {
            const survivalTime = Math.floor((Date.now() - this.startTime) / 1000);
            document.getElementById('timeDisplay').textContent = survivalTime;
            document.getElementById('scoreDisplay').textContent = this.score;
        }
    }
    
    render() {
        this.ctx.save();
        this.ctx.imageSmoothingEnabled = false;
        
        // Очистка
        this.ctx.fillStyle = this.config.colors.background;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Дом
        this.ctx.fillStyle = this.config.colors.house;
        this.ctx.fillRect(this.houseX, this.houseY, this.houseWidth, this.houseHeight);
        
        // Граница дома
        this.ctx.strokeStyle = this.config.colors.houseBorder;
        this.ctx.lineWidth = 3;
        this.ctx.strokeRect(this.houseX, this.houseY, this.houseWidth, this.houseHeight);
        
        if (this.gameState === 'playing') {
            // Караваны
            this.ctx.fillStyle = this.config.colors.caravan;
            for (const caravan of this.caravans) {
                for (const segment of caravan.segments) {
                    this.ctx.fillRect(segment.x - segment.size/2, segment.y - segment.size/2, 
                        segment.size, segment.size);
                }
            }
            
            // Враги и щупальца
            for (const enemy of this.enemies) {
                enemy.draw(this.ctx);
            }
            
            // Акеслей-человечек с подписью
            if (this.akeslei) {
                this.akeslei.draw(this.ctx);
            }
        }
        
        this.ctx.restore();
    }
    
    gameLoop() {
        this.update();
        this.render();
        requestAnimationFrame(() => this.gameLoop());
    }
}

// Инициализация игры
document.addEventListener('DOMContentLoaded', () => {
    game = new AkeseleiGame();
    console.log('Игра "Акеслей" загружена со всеми исправлениями');
});
