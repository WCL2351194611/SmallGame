// 游戏常量
const COLS = 10;
const ROWS = 20;
const BLOCK_SIZE = 20;

// 方块形状
const TETROMINOS = {
    I: [
        [0, 0, 0, 0],
        [1, 1, 1, 1],
        [0, 0, 0, 0],
        [0, 0, 0, 0]
    ],
    J: [
        [1, 0, 0],
        [1, 1, 1],
        [0, 0, 0]
    ],
    L: [
        [0, 0, 1],
        [1, 1, 1],
        [0, 0, 0]
    ],
    O: [
        [1, 1],
        [1, 1]
    ],
    S: [
        [0, 1, 1],
        [1, 1, 0],
        [0, 0, 0]
    ],
    T: [
        [0, 1, 0],
        [1, 1, 1],
        [0, 0, 0]
    ],
    Z: [
        [1, 1, 0],
        [0, 1, 1],
        [0, 0, 0]
    ]
};

// 方块颜色
const COLORS = {
    I: 'cyan',
    J: 'blue',
    L: 'orange',
    O: 'yellow',
    S: 'green',
    T: 'purple',
    Z: 'red'
};

// 游戏变量
let board = Array(ROWS).fill().map(() => Array(COLS).fill(0));
let currentTetromino = null;
let currentPosition = { x: 0, y: 0 };
let score = 0;
let level = 1;
let dropInterval = 1000;
let dropTimer = null;

// DOM元素
const gameBoard = document.getElementById('game-board');
const scoreElement = document.getElementById('score');
const levelElement = document.getElementById('level');
const gameOverElement = document.getElementById('game-over');
const finalScoreElement = document.getElementById('final-score');
const restartButton = document.getElementById('restart');
const exitButton = document.getElementById('exit');

// 初始化游戏
function init() {
    createBoard();
    generateTetromino();
    setupEventListeners();
    startGame();
}

// 创建游戏板
function createBoard() {
    gameBoard.style.width = `${COLS * BLOCK_SIZE}px`;
    gameBoard.style.height = `${ROWS * BLOCK_SIZE}px`;
}

// 生成随机方块
function generateTetromino() {
    const tetrominoKeys = Object.keys(TETROMINOS);
    const randomKey = tetrominoKeys[Math.floor(Math.random() * tetrominoKeys.length)];
    currentTetromino = {
        shape: TETROMINOS[randomKey],
        color: randomKey
    };
    currentPosition = {
        x: Math.floor(COLS / 2) - Math.floor(currentTetromino.shape[0].length / 2),
        y: 0
    };

    // 检查游戏是否结束
    if (!isValidMove(0, 0)) {
        gameOver();
    }
}

// 绘制游戏板
function drawBoard() {
    // 清空游戏板
    gameBoard.innerHTML = '';

    // 绘制固定的方块
    for (let y = 0; y < ROWS; y++) {
        for (let x = 0; x < COLS; x++) {
            if (board[y][x]) {
                const cell = document.createElement('div');
                cell.classList.add('cell', board[y][x]);
                cell.style.left = `${x * BLOCK_SIZE}px`;
                cell.style.top = `${y * BLOCK_SIZE}px`;
                gameBoard.appendChild(cell);
            }
        }
    }

    // 绘制当前方块
    if (currentTetromino) {
        for (let y = 0; y < currentTetromino.shape.length; y++) {
            for (let x = 0; x < currentTetromino.shape[y].length; x++) {
                if (currentTetromino.shape[y][x]) {
                    const cell = document.createElement('div');
                    cell.classList.add('tetromino', currentTetromino.color);
                    cell.style.left = `${(currentPosition.x + x) * BLOCK_SIZE}px`;
                    cell.style.top = `${(currentPosition.y + y) * BLOCK_SIZE}px`;
                    gameBoard.appendChild(cell);
                }
            }
        }
    }
}

// 检查移动是否有效
function isValidMove(offsetX, offsetY, newShape = currentTetromino.shape) {
    for (let y = 0; y < newShape.length; y++) {
        for (let x = 0; x < newShape[y].length; x++) {
            if (newShape[y][x]) {
                const newX = currentPosition.x + x + offsetX;
                const newY = currentPosition.y + y + offsetY;
                if (
                    newX < 0 ||
                    newX >= COLS ||
                    newY >= ROWS ||
                    (newY >= 0 && board[newY][newX])
                ) {
                    return false;
                }
            }
        }
    }
    return true;
}

// 移动方块
function moveTetromino(offsetX, offsetY) {
    if (isValidMove(offsetX, offsetY)) {
        currentPosition.x += offsetX;
        currentPosition.y += offsetY;
        drawBoard();
        return true;
    }
    return false;
}

// 旋转方块
function rotateTetromino() {
    const rotatedShape = rotateMatrix(currentTetromino.shape);
    if (isValidMove(0, 0, rotatedShape)) {
        currentTetromino.shape = rotatedShape;
        drawBoard();
    }
}

// 旋转矩阵
function rotateMatrix(matrix) {
    const N = matrix.length;
    const rotated = Array(N).fill().map(() => Array(N).fill(0));
    for (let y = 0; y < N; y++) {
        for (let x = 0; x < N; x++) {
            rotated[x][N - 1 - y] = matrix[y][x];
        }
    }
    return rotated;
}

// 固定方块
function lockTetromino() {
    for (let y = 0; y < currentTetromino.shape.length; y++) {
        for (let x = 0; x < currentTetromino.shape[y].length; x++) {
            if (currentTetromino.shape[y][x]) {
                const boardY = currentPosition.y + y;
                const boardX = currentPosition.x + x;
                if (boardY >= 0) {
                    board[boardY][boardX] = currentTetromino.color;
                }
            }
        }
    }
    clearLines();
    generateTetromino();
    updateScore();
}

// 消除完整行
function clearLines() {
    let linesCleared = 0;
    for (let y = ROWS - 1; y >= 0; y--) {
        if (board[y].every(cell => cell)) {
            board.splice(y, 1);
            board.unshift(Array(COLS).fill(0));
            linesCleared++;
            y++; // 重新检查当前行
        }
    }

    if (linesCleared > 0) {
        // 计算得分
        const linePoints = [0, 100, 300, 500, 800]; // 0, 1, 2, 3, 4行的得分
        score += linePoints[linesCleared] * level;
        updateScore();
    }
}

// 更新分数和等级
function updateScore() {
    scoreElement.textContent = score;
    
    // 计算等级
    const newLevel = Math.floor(score / 1000) + 1;
    if (newLevel > level) {
        level = newLevel;
        levelElement.textContent = level;
        // 增加下落速度
        dropInterval = Math.max(100, 1000 - (level - 1) * 100);
        if (dropTimer) {
            clearInterval(dropTimer);
            startGame();
        }
    }
}

// 游戏结束
function gameOver() {
    clearInterval(dropTimer);
    finalScoreElement.textContent = score;
    gameOverElement.style.display = 'flex';
}

// 重新开始游戏
function restartGame() {
    board = Array(ROWS).fill().map(() => Array(COLS).fill(0));
    score = 0;
    level = 1;
    dropInterval = 1000;
    gameOverElement.style.display = 'none';
    updateScore();
    generateTetromino();
    startGame();
}

// 退出游戏
function exitGame() {
    if (confirm('确定要退出游戏吗？')) {
        window.close();
    }
}

// 开始游戏
function startGame() {
    dropTimer = setInterval(() => {
        if (!moveTetromino(0, 1)) {
            lockTetromino();
        }
    }, dropInterval);
}

// 设置事件监听器
function setupEventListeners() {
    document.addEventListener('keydown', (e) => {
        switch (e.key) {
            case 'ArrowLeft':
                moveTetromino(-1, 0);
                break;
            case 'ArrowRight':
                moveTetromino(1, 0);
                break;
            case 'ArrowDown':
                moveTetromino(0, 1);
                break;
            case 'ArrowUp':
                rotateTetromino();
                break;
        }
    });

    restartButton.addEventListener('click', restartGame);
    exitButton.addEventListener('click', exitGame);
}

// 初始化游戏
init();
