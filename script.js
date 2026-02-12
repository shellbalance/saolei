const gridElement = document.getElementById('grid');
const difficultySelect = document.getElementById('difficulty');
const newGameBtn = document.getElementById('new-game');
const bombCountElement = document.getElementById('bomb-count');
const timerElement = document.getElementById('timer');

// Modal elements
const modal = document.getElementById('modal');
const modalTitle = document.getElementById('modal-title');
const modalMessage = document.getElementById('modal-message');
const modalRestart = document.getElementById('modal-restart');

let width = 9;
let height = 9;
let bombCount = 10;
let flags = 0;
let squares = [];
let isGameOver = false;
let timer;
let time = 0;
let isTimerRunning = false;

const difficulties = {
    easy: { width: 9, height: 9, bombs: 10 },
    medium: { width: 16, height: 16, bombs: 40 },
    hard: { width: 30, height: 16, bombs: 99 }
};

function startTimer() {
    if (isTimerRunning) return;
    isTimerRunning = true;
    timer = setInterval(() => {
        time++;
        timerElement.innerText = time;
    }, 1000);
}

function stopTimer() {
    clearInterval(timer);
    isTimerRunning = false;
}

function showModal(title, message) {
    modalTitle.innerText = title;
    modalMessage.innerText = message;
    modal.classList.remove('hidden');
}

function hideModal() {
    modal.classList.add('hidden');
}

function resetGame() {
    stopTimer();
    hideModal();
    time = 0;
    timerElement.innerText = 0;
    gridElement.innerHTML = '';
    squares = [];
    isGameOver = false;
    flags = 0;
    
    const diff = difficulties[difficultySelect.value];
    width = diff.width;
    height = diff.height;
    bombCount = diff.bombs;
    
    bombCountElement.innerText = bombCount;
    
    // Adjust grid CSS: update to match new cell size (30px + 2px gap)
    gridElement.style.gridTemplateColumns = `repeat(${width}, 30px)`;
    gridElement.style.gridTemplateRows = `repeat(${height}, 30px)`;
    
    createBoard();
}

function createBoard() {
    const bombArray = Array(bombCount).fill('bomb');
    const emptyArray = Array(width * height - bombCount).fill('valid');
    const gameArray = emptyArray.concat(bombArray);
    const shuffledArray = gameArray.sort(() => Math.random() - 0.5);

    for (let i = 0; i < width * height; i++) {
        const square = document.createElement('div');
        square.setAttribute('id', i);
        square.classList.add('cell');
        square.dataset.type = shuffledArray[i];
        gridElement.appendChild(square);
        squares.push(square);

        square.addEventListener('click', function(e) {
            click(square);
        });

        square.oncontextmenu = function(e) {
            e.preventDefault();
            addFlag(square);
        }
    }

    for (let i = 0; i < squares.length; i++) {
        let total = 0;
        const isLeftEdge = (i % width === 0);
        const isRightEdge = (i % width === width - 1);

        if (squares[i].dataset.type === 'valid') {
            if (i > 0 && !isLeftEdge && squares[i - 1].dataset.type === 'bomb') total++;
            if (i > width - 1 && !isRightEdge && squares[i + 1 - width].dataset.type === 'bomb') total++;
            if (i > width && squares[i - width].dataset.type === 'bomb') total++;
            if (i > width + 1 && !isLeftEdge && squares[i - 1 - width].dataset.type === 'bomb') total++;
            if (i < width * height - 1 && !isRightEdge && squares[i + 1].dataset.type === 'bomb') total++;
            if (i < width * height - width + 1 && !isLeftEdge && squares[i - 1 + width].dataset.type === 'bomb') total++;
            if (i < width * height - width - 1 && !isRightEdge && squares[i + 1 + width].dataset.type === 'bomb') total++;
            if (i < width * height - width && squares[i + width].dataset.type === 'bomb') total++;
            squares[i].setAttribute('data', total);
        }
    }
}

function addFlag(square) {
    if (isGameOver) return;
    if (!square.classList.contains('revealed') && (flags < bombCount || square.classList.contains('flagged'))) {
        if (!square.classList.contains('flagged')) {
            square.classList.add('flagged');
            square.innerHTML = '🚩';
            flags++;
            bombCountElement.innerText = bombCount - flags;
            checkForWin();
        } else {
            square.classList.remove('flagged');
            square.innerHTML = '';
            flags--;
            bombCountElement.innerText = bombCount - flags;
        }
    }
}

function click(square) {
    if (isGameOver) return;
    if (square.classList.contains('revealed') || square.classList.contains('flagged')) return;
    
    startTimer();

    if (square.dataset.type === 'bomb') {
        gameOver(square);
    } else {
        let total = square.getAttribute('data');
        if (total != 0) {
            square.classList.add('revealed');
            square.innerHTML = total;
            square.classList.add('c' + total);
            checkForWin();
            return;
        }
        checkSquare(square, parseInt(square.id));
    }
    square.classList.add('revealed');
    checkForWin();
}

function checkSquare(square, currentId) {
    const isLeftEdge = (currentId % width === 0);
    const isRightEdge = (currentId % width === width - 1);

    setTimeout(() => {
        if (currentId > 0 && !isLeftEdge) {
            const newId = squares[parseInt(currentId) - 1].id;
            const newSquare = document.getElementById(newId);
            click(newSquare);
        }
        if (currentId > width - 1 && !isRightEdge) {
            const newId = squares[parseInt(currentId) + 1 - width].id;
            const newSquare = document.getElementById(newId);
            click(newSquare);
        }
        if (currentId > width) {
            const newId = squares[parseInt(currentId - width)].id;
            const newSquare = document.getElementById(newId);
            click(newSquare);
        }
        if (currentId > width + 1 && !isLeftEdge) {
            const newId = squares[parseInt(currentId) - 1 - width].id;
            const newSquare = document.getElementById(newId);
            click(newSquare);
        }
        if (currentId < width * height - 1 && !isRightEdge) {
            const newId = squares[parseInt(currentId) + 1].id;
            const newSquare = document.getElementById(newId);
            click(newSquare);
        }
        if (currentId < width * height - width + 1 && !isLeftEdge) {
            const newId = squares[parseInt(currentId) - 1 + width].id;
            const newSquare = document.getElementById(newId);
            click(newSquare);
        }
        if (currentId < width * height - width - 1 && !isRightEdge) {
            const newId = squares[parseInt(currentId) + 1 + width].id;
            const newSquare = document.getElementById(newId);
            click(newSquare);
        }
        if (currentId < width * height - width) {
            const newId = squares[parseInt(currentId) + width].id;
            const newSquare = document.getElementById(newId);
            click(newSquare);
        }
    }, 10);
}

function gameOver(square) {
    isGameOver = true;
    stopTimer();
    squares.forEach(square => {
        if (square.dataset.type === 'bomb') {
            square.innerHTML = '💣';
            square.classList.remove('flagged');
            square.classList.add('revealed', 'bomb');
        }
    });
    // Delay modal slightly to show the bomb
    setTimeout(() => {
        showModal('💥 游戏结束', '你踩到雷了！再接再厉。');
    }, 500);
}

function checkForWin() {
    let matches = 0;
    for (let i = 0; i < squares.length; i++) {
        if (squares[i].classList.contains('flagged') && squares[i].dataset.type === 'bomb') {
            matches++;
        }
        if (squares[i].classList.contains('revealed') && squares[i].dataset.type === 'valid') {
            matches++;
        }
    }
    const reveals = squares.filter(s => s.classList.contains('revealed') && s.dataset.type === 'valid').length;
    const totalValid = width * height - bombCount;
    
    if (reveals === totalValid) {
        isGameOver = true;
        stopTimer();
        squares.forEach(square => {
            if (square.dataset.type === 'bomb' && !square.classList.contains('flagged')) {
                addFlag(square);
            }
        });
        setTimeout(() => {
            showModal('🎉 恭喜获胜！', `你赢了！总用时: ${time} 秒`);
        }, 300);
    }
}

newGameBtn.addEventListener('click', resetGame);
difficultySelect.addEventListener('change', resetGame);
modalRestart.addEventListener('click', resetGame);

resetGame();