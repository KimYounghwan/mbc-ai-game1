// 게임 상태 관리
class TypingGame {
    constructor() {
        this.score = 0;
        this.level = 1;
        this.lives = 3;
        this.combo = 0;
        this.maxCombo = 0;
        this.wordsTyped = 0;
        this.wordsMissed = 0;
        this.isPaused = false;
        this.isGameOver = false;
        this.activeWords = [];
        this.baseSpeed = 1;
        this.baseWordCount = 10;
        this.wordsForNextLevel = 10;
        this.currentEffect = null;
        this.effectTimeout = null;
        this.gameLoop = null;
        this.spawnInterval = null;
        this.chaosMode = false;

        this.initElements();
        this.initEventListeners();
    }

    initElements() {
        this.screens = {
            start: document.getElementById('start-screen'),
            howToPlay: document.getElementById('how-to-play-screen'),
            game: document.getElementById('game-screen'),
            pause: document.getElementById('pause-screen'),
            gameover: document.getElementById('gameover-screen')
        };
        this.wordsContainer = document.getElementById('words-container');
        this.wordInput = document.getElementById('word-input');
        this.scoreEl = document.getElementById('score');
        this.levelEl = document.getElementById('level');
        this.livesEl = document.getElementById('lives');
        this.comboEl = document.getElementById('combo');
        this.effectIndicator = document.getElementById('effect-indicator');
        this.effectIcon = document.getElementById('effect-icon');
        this.effectText = document.getElementById('effect-text');
        this.effectTimer = document.getElementById('effect-timer');
    }

    initEventListeners() {
        document.getElementById('start-btn').addEventListener('click', () => this.startGame());
        document.getElementById('how-to-play-btn').addEventListener('click', () => this.showScreen('howToPlay'));
        document.getElementById('back-to-start-btn').addEventListener('click', () => this.showScreen('start'));
        document.getElementById('pause-btn').addEventListener('click', () => this.togglePause());
        document.getElementById('resume-btn').addEventListener('click', () => this.togglePause());
        document.getElementById('quit-btn').addEventListener('click', () => this.quitGame());
        document.getElementById('retry-btn').addEventListener('click', () => this.startGame());
        document.getElementById('home-btn').addEventListener('click', () => this.showScreen('start'));

        this.wordInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.checkWord();
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.screens.game.classList.contains('active')) {
                this.togglePause();
            }
        });
    }

    showScreen(screenName) {
        Object.values(this.screens).forEach(s => s.classList.remove('active'));
        this.screens[screenName].classList.add('active');
    }

    startGame() {
        this.score = 0;
        this.level = 1;
        this.lives = 3;
        this.combo = 0;
        this.maxCombo = 0;
        this.wordsTyped = 0;
        this.wordsMissed = 0;
        this.isPaused = false;
        this.isGameOver = false;
        this.activeWords = [];
        this.baseSpeed = 1;
        this.wordsForNextLevel = 10;
        this.currentEffect = null;
        this.chaosMode = false;

        this.clearEffects();
        this.wordsContainer.innerHTML = '';
        this.updateUI();
        this.updateLives();
        this.showScreen('game');
        this.wordInput.value = '';
        this.wordInput.focus();

        this.startGameLoop();
        this.startSpawning();
    }

    startGameLoop() {
        const loop = () => {
            if (!this.isPaused && !this.isGameOver) {
                this.updateWords();
            }
            this.gameLoop = requestAnimationFrame(loop);
        };
        loop();
    }

    startSpawning() {
        const spawn = () => {
            if (!this.isPaused && !this.isGameOver) {
                const maxWords = this.baseWordCount + (this.level - 1) * 2;
                if (this.activeWords.length < maxWords) {
                    this.spawnWord();
                }
            }
            const interval = Math.max(1000 - this.level * 50, 400);
            this.spawnInterval = setTimeout(spawn, interval);
        };
        spawn();
    }

    spawnWord() {
        const isItem = Math.random() < 0.1;
        const text = isItem ? WordUtils.getRandomItemWord() :
            (this.currentEffect?.type === 'hard' ? WordUtils.getVeryHardWord() : WordUtils.getRandomWord(this.level));

        const word = document.createElement('div');
        word.className = 'word' + (isItem ? ' item' : '');
        word.textContent = text;

        const direction = this.chaosMode ? Math.floor(Math.random() * 4) : 0;
        const gameArea = document.getElementById('game-area');
        const areaWidth = gameArea.offsetWidth;
        const areaHeight = gameArea.offsetHeight;

        let x, y, dx = 0, dy = 1;

        switch (direction) {
            case 0: // 위에서
                x = Math.random() * (areaWidth - 150);
                y = -50;
                dy = 1;
                break;
            case 1: // 아래에서
                x = Math.random() * (areaWidth - 150);
                y = areaHeight;
                dy = -1;
                break;
            case 2: // 왼쪽에서
                x = -150;
                y = Math.random() * (areaHeight - 100);
                dx = 1;
                dy = 0;
                break;
            case 3: // 오른쪽에서
                x = areaWidth;
                y = Math.random() * (areaHeight - 100);
                dx = -1;
                dy = 0;
                break;
        }

        word.style.left = x + 'px';
        word.style.top = y + 'px';

        const wordData = { element: word, text, isItem, x, y, dx, dy };
        this.activeWords.push(wordData);
        this.wordsContainer.appendChild(word);
    }

    updateWords() {
        if (this.currentEffect?.type === 'freeze') return;

        const speed = this.getSpeed();
        const gameArea = document.getElementById('game-area');
        const areaHeight = gameArea.offsetHeight;
        const areaWidth = gameArea.offsetWidth;

        for (let i = this.activeWords.length - 1; i >= 0; i--) {
            const word = this.activeWords[i];
            word.x += word.dx * speed;
            word.y += word.dy * speed;
            word.element.style.left = word.x + 'px';
            word.element.style.top = word.y + 'px';

            if (this.currentEffect?.type === 'invisible') {
                word.element.classList.add('invisible-effect');
            } else {
                word.element.classList.remove('invisible-effect');
            }

            // 화면 밖으로 나갔는지 체크
            const outOfBounds = (word.dy > 0 && word.y > areaHeight) ||
                (word.dy < 0 && word.y < -50) ||
                (word.dx > 0 && word.x > areaWidth) ||
                (word.dx < 0 && word.x < -150);

            if (outOfBounds) {
                this.missWord(i);
            }
        }
    }

    getSpeed() {
        let speed = this.baseSpeed + (this.level - 1) * 0.2;
        if (this.currentEffect?.type === 'speed') speed *= 1.5;
        return speed;
    }

    checkWord() {
        const input = this.wordInput.value.trim();
        if (!input) return;

        const matchIndex = this.activeWords.findIndex(w => w.text === input);

        if (matchIndex !== -1) {
            const word = this.activeWords[matchIndex];

            if (word.isItem) {
                this.applyItemEffect(word.text);
            }

            this.showScorePopup(word.x, word.y);
            word.element.classList.add('matched');

            setTimeout(() => {
                word.element.remove();
            }, 400);

            this.activeWords.splice(matchIndex, 1);
            this.combo++;
            this.wordsTyped++;
            this.score += 10 * (1 + Math.floor(this.combo / 5) * 0.5);

            if (this.combo > this.maxCombo) this.maxCombo = this.combo;
            if (this.combo > 0 && this.combo % 10 === 0) this.showComboPopup();

            this.checkLevelUp();
            this.updateUI();
        } else {
            this.combo = 0;
            this.updateUI();
        }

        this.wordInput.value = '';
    }

    missWord(index) {
        const word = this.activeWords[index];
        word.element.remove();
        this.activeWords.splice(index, 1);
        this.wordsMissed++;
        this.lives--;
        this.combo = 0;
        this.updateLives();
        this.updateUI();

        if (this.lives <= 0) this.gameOver();
    }

    applyItemEffect(word) {
        const effect = WordUtils.getItemEffect(word);
        if (!effect) return;

        if (this.effectTimeout) {
            clearTimeout(this.effectTimeout);
            this.clearEffects();
        }

        this.currentEffect = effect;

        if (effect.type === 'chaos') this.chaosMode = true;

        this.showEffectIndicator(effect);

        let remaining = effect.duration / 1000;
        const updateTimer = () => {
            this.effectTimer.textContent = remaining + 's';
            remaining--;
            if (remaining >= 0) setTimeout(updateTimer, 1000);
        };
        updateTimer();

        this.effectTimeout = setTimeout(() => {
            this.clearEffects();
        }, effect.duration);
    }

    showEffectIndicator(effect) {
        const icons = { freeze: '❄️', invisible: '👻', speed: '⚡', hard: '💀', chaos: '🌀' };
        const texts = { freeze: '시간 정지!', invisible: '투명화!', speed: '가속!', hard: '어려움!', chaos: '혼돈!' };

        this.effectIndicator.className = 'effect-indicator ' + effect.type;
        this.effectIcon.textContent = icons[effect.type];
        this.effectText.textContent = texts[effect.type];
        this.effectIndicator.classList.remove('hidden');
    }

    clearEffects() {
        this.currentEffect = null;
        this.chaosMode = false;
        this.effectIndicator.classList.add('hidden');
        if (this.effectTimeout) {
            clearTimeout(this.effectTimeout);
            this.effectTimeout = null;
        }
    }

    checkLevelUp() {
        if (this.wordsTyped >= this.wordsForNextLevel) {
            this.level++;
            this.wordsForNextLevel += 10 + this.level * 2;
            this.updateUI();
        }
    }

    showScorePopup(x, y) {
        const popup = document.createElement('div');
        popup.className = 'score-popup';
        popup.textContent = '+' + (10 * (1 + Math.floor(this.combo / 5) * 0.5));
        popup.style.left = x + 'px';
        popup.style.top = y + 'px';
        this.wordsContainer.appendChild(popup);
        setTimeout(() => popup.remove(), 600);
    }

    showComboPopup() {
        const popup = document.createElement('div');
        popup.className = 'combo-popup';
        popup.textContent = this.combo + ' COMBO!';
        document.body.appendChild(popup);
        setTimeout(() => popup.remove(), 800);
    }

    updateUI() {
        this.scoreEl.textContent = Math.floor(this.score);
        this.levelEl.textContent = this.level;
        this.comboEl.textContent = this.combo;
    }

    updateLives() {
        const hearts = this.livesEl.querySelectorAll('.heart');
        hearts.forEach((h, i) => {
            h.classList.toggle('lost', i >= this.lives);
        });
    }

    togglePause() {
        this.isPaused = !this.isPaused;
        this.screens.pause.classList.toggle('active', this.isPaused);
        if (!this.isPaused) this.wordInput.focus();
    }

    quitGame() {
        this.stopGame();
        this.showScreen('start');
    }

    gameOver() {
        this.isGameOver = true;
        this.stopGame();

        document.getElementById('final-score').textContent = Math.floor(this.score);
        document.getElementById('final-level').textContent = this.level;
        document.getElementById('max-combo').textContent = this.maxCombo;

        const total = this.wordsTyped + this.wordsMissed;
        const accuracy = total > 0 ? Math.round((this.wordsTyped / total) * 100) : 0;
        document.getElementById('accuracy').textContent = accuracy + '%';

        this.showScreen('gameover');
    }

    stopGame() {
        if (this.gameLoop) {
            cancelAnimationFrame(this.gameLoop);
            this.gameLoop = null;
        }
        if (this.spawnInterval) {
            clearTimeout(this.spawnInterval);
            this.spawnInterval = null;
        }
        this.clearEffects();
    }
}

// 게임 시작
const game = new TypingGame();
