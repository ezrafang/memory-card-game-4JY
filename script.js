// 遊戲使用的表情符號（15 對，適合小朋友的可愛圖案）
const emojis = [
    '🐶', '🐱', '🐰', '🐻', '🦊',
    '🐼', '🐨', '🦁', '🐸', '🐵',
    '🐯', '🐮', '🐷', '🐹', '🐔'
];

// 關卡設定（6 個關卡，包含移動次數限制）
const levelConfig = {
    1: { cols: 2, rows: 2, pairs: 2, maxMoves: 8 },     // 2x2 = 4 張卡片
    2: { cols: 3, rows: 2, pairs: 3, maxMoves: 12 },    // 2x3 = 6 張卡片
    3: { cols: 4, rows: 3, pairs: 6, maxMoves: 20 },    // 3x4 = 12 張卡片
    4: { cols: 4, rows: 4, pairs: 8, maxMoves: 28 },    // 4x4 = 16 張卡片
    5: { cols: 5, rows: 4, pairs: 10, maxMoves: 35 },   // 4x5 = 20 張卡片
    6: { cols: 6, rows: 5, pairs: 15, maxMoves: 50 }    // 5x6 = 30 張卡片
};

const MAX_LEVEL = 6;

// 遊戲狀態
let currentLevel = 1;
let unlockedLevel = 1;
let cards = [];
let flippedCards = [];
let matchedPairs = 0;
let moves = 0;
let maxMoves = 8;
let isLocked = false;

// DOM 元素
const levelSelect = document.getElementById('level-select');
const gameScreen = document.getElementById('game-screen');
const winScreen = document.getElementById('win-screen');
const loseScreen = document.getElementById('lose-screen');
const fireworksContainer = document.getElementById('fireworks-container');
const gameBoard = document.getElementById('game-board');
const movesDisplay = document.getElementById('moves');
const maxMovesDisplay = document.getElementById('max-moves');
const pairsDisplay = document.getElementById('pairs');
const totalPairsDisplay = document.getElementById('total-pairs');
const currentLevelDisplay = document.getElementById('current-level');
const restartBtn = document.getElementById('restart-btn');
const backBtn = document.getElementById('back-btn');
const nextLevelBtn = document.getElementById('next-level-btn');
const replayBtn = document.getElementById('replay-btn');
const menuBtn = document.getElementById('menu-btn');
const retryBtn = document.getElementById('retry-btn');
const loseMenuBtn = document.getElementById('lose-menu-btn');
const levelBtns = document.querySelectorAll('.level-btn');

// 從 localStorage 讀取進度
function loadProgress() {
    const saved = localStorage.getItem('memoryGameUnlockedLevel');
    if (saved) {
        unlockedLevel = parseInt(saved);
    }
    updateLevelButtons();
}

// 儲存進度
function saveProgress() {
    localStorage.setItem('memoryGameUnlockedLevel', unlockedLevel.toString());
}

// 更新關卡按鈕狀態（所有關卡都可自由選擇）
function updateLevelButtons() {
    levelBtns.forEach(btn => {
        const level = parseInt(btn.dataset.level);
        const lockSpan = document.getElementById(`lock-${level}`);

        // 所有關卡都解鎖，讓小朋友可以自由選擇
        btn.classList.remove('locked');
        btn.classList.add('unlocked');
        lockSpan.textContent = '';
    });
}

// 顯示關卡選擇畫面
function showLevelSelect() {
    levelSelect.style.display = 'block';
    gameScreen.style.display = 'none';
    winScreen.style.display = 'none';
    loseScreen.style.display = 'none';
    updateLevelButtons();
}

// 開始遊戲（所有關卡都可自由選擇）
function startGame(level) {
    currentLevel = level;

    // 切換畫面
    levelSelect.style.display = 'none';
    gameScreen.style.display = 'block';
    winScreen.style.display = 'none';
    loseScreen.style.display = 'none';

    initGame();
}

// 初始化遊戲
function initGame() {
    const config = levelConfig[currentLevel];

    // 重置狀態
    cards = [];
    flippedCards = [];
    matchedPairs = 0;
    moves = 0;
    maxMoves = config.maxMoves;
    isLocked = false;

    // 更新顯示
    movesDisplay.textContent = moves;
    maxMovesDisplay.textContent = maxMoves;
    pairsDisplay.textContent = matchedPairs;
    totalPairsDisplay.textContent = config.pairs;
    currentLevelDisplay.textContent = currentLevel;

    // 更新移動次數顯示的狀態
    updateMovesDisplayStyle();

    // 設定遊戲板的 class
    gameBoard.className = 'game-board level-' + currentLevel;

    // 選擇這個關卡需要的表情符號
    const levelEmojis = emojis.slice(0, config.pairs);

    // 建立卡片陣列（每個表情符號出現兩次）
    const cardValues = [...levelEmojis, ...levelEmojis];

    // 洗牌
    shuffleArray(cardValues);

    // 清空遊戲板
    gameBoard.innerHTML = '';

    // 建立卡片元素
    cardValues.forEach((emoji, index) => {
        const card = createCard(emoji, index);
        cards.push(card);
        gameBoard.appendChild(card);
    });
}

// 建立單張卡片
function createCard(emoji, index) {
    const card = document.createElement('div');
    card.classList.add('card');
    card.dataset.index = index;
    card.dataset.emoji = emoji;

    card.innerHTML = `
        <div class="card-face card-back"></div>
        <div class="card-face card-front">${emoji}</div>
    `;

    card.addEventListener('click', () => flipCard(card));

    return card;
}

// 翻轉卡片
function flipCard(card) {
    // 檢查是否可以翻轉
    if (isLocked) return;
    if (card.classList.contains('flipped')) return;
    if (card.classList.contains('matched')) return;
    if (flippedCards.length >= 2) return;

    // 翻轉卡片
    card.classList.add('flipped');
    flippedCards.push(card);

    // 如果翻了兩張卡片，檢查是否配對
    if (flippedCards.length === 2) {
        moves++;
        movesDisplay.textContent = moves;
        updateMovesDisplayStyle();
        checkMatch();
    }
}

// 更新移動次數顯示樣式
function updateMovesDisplayStyle() {
    const movesDisplayEl = document.querySelector('.moves-display');
    const remaining = maxMoves - moves;
    const percentage = remaining / maxMoves;

    movesDisplayEl.classList.remove('warning', 'danger');

    if (percentage <= 0.2) {
        movesDisplayEl.classList.add('danger');
    } else if (percentage <= 0.4) {
        movesDisplayEl.classList.add('warning');
    }
}

// 檢查配對
function checkMatch() {
    const [card1, card2] = flippedCards;
    const isMatch = card1.dataset.emoji === card2.dataset.emoji;

    if (isMatch) {
        // 配對成功
        card1.classList.add('matched');
        card2.classList.add('matched');
        matchedPairs++;
        pairsDisplay.textContent = matchedPairs;
        flippedCards = [];

        // 檢查是否過關
        const config = levelConfig[currentLevel];
        if (matchedPairs === config.pairs) {
            setTimeout(() => {
                showWinScreen();
            }, 500);
        }
    } else {
        // 配對失敗，翻回去
        isLocked = true;
        setTimeout(() => {
            card1.classList.remove('flipped');
            card2.classList.remove('flipped');
            flippedCards = [];
            isLocked = false;

            // 檢查是否用完移動次數
            if (moves >= maxMoves) {
                setTimeout(() => {
                    showLoseScreen();
                }, 300);
            }
        }, 1000);
    }
}

// 顯示過關畫面
function showWinScreen() {
    document.getElementById('win-level').textContent = currentLevel;
    document.getElementById('win-moves').textContent = moves;

    // 解鎖下一關
    if (currentLevel < MAX_LEVEL && currentLevel >= unlockedLevel) {
        unlockedLevel = currentLevel + 1;
        saveProgress();
    }

    // 如果是最後一關，隱藏「下一關」按鈕
    if (currentLevel >= MAX_LEVEL) {
        nextLevelBtn.style.display = 'none';
    } else {
        nextLevelBtn.style.display = 'inline-block';
    }

    winScreen.style.display = 'flex';

    // 開始放煙火
    startFireworks();
}

// 顯示失敗畫面
function showLoseScreen() {
    loseScreen.style.display = 'flex';
}

// ===== 煙火動畫 =====
function startFireworks() {
    // 清空之前的煙火
    fireworksContainer.innerHTML = '';

    // 發射多個煙火
    for (let i = 0; i < 5; i++) {
        setTimeout(() => {
            createFirework();
        }, i * 600);
    }

    // 持續發射煙火
    const fireworkInterval = setInterval(() => {
        if (winScreen.style.display === 'none') {
            clearInterval(fireworkInterval);
            return;
        }
        createFirework();
    }, 800);
}

function createFirework() {
    const colors = ['#ff6b6b', '#4ecdc4', '#ffe66d', '#95e1d3', '#f38181', '#aa96da', '#fcbad3', '#a8d8ea'];

    // 隨機位置
    const x = Math.random() * window.innerWidth;
    const y = Math.random() * (window.innerHeight * 0.6) + 50;

    // 創建爆炸粒子
    const particleCount = 20;
    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.className = 'firework';

        const angle = (i / particleCount) * Math.PI * 2;
        const velocity = 50 + Math.random() * 80;
        const tx = Math.cos(angle) * velocity;
        const ty = Math.sin(angle) * velocity;

        particle.style.left = x + 'px';
        particle.style.top = y + 'px';
        particle.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        particle.style.setProperty('--tx', tx + 'px');
        particle.style.setProperty('--ty', ty + 'px');

        fireworksContainer.appendChild(particle);

        // 動畫結束後移除
        setTimeout(() => {
            particle.remove();
        }, 1500);
    }
}

// 洗牌演算法 (Fisher-Yates)
function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

// ===== 事件監聽 =====

// 關卡選擇按鈕
levelBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const level = parseInt(btn.dataset.level);
        startGame(level);
    });
});

// 重新開始按鈕
restartBtn.addEventListener('click', initGame);

// 返回選單按鈕
backBtn.addEventListener('click', showLevelSelect);

// 下一關按鈕
nextLevelBtn.addEventListener('click', () => {
    if (currentLevel < MAX_LEVEL) {
        startGame(currentLevel + 1);
    }
});

// 再玩一次按鈕
replayBtn.addEventListener('click', () => {
    winScreen.style.display = 'none';
    initGame();
});

// 返回選單按鈕（過關畫面）
menuBtn.addEventListener('click', showLevelSelect);

// 再試一次按鈕（失敗畫面）
retryBtn.addEventListener('click', () => {
    loseScreen.style.display = 'none';
    initGame();
});

// 返回選單按鈕（失敗畫面）
loseMenuBtn.addEventListener('click', showLevelSelect);

// 啟動遊戲
loadProgress();
showLevelSelect();
