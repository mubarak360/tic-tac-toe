
// ==========================================
// DOM ELEMENTS
// ==========================================

const cells = [...document.querySelectorAll('.cell')];
const modeButtons = document.querySelectorAll('.mode-btn');

const turnLabel = document.querySelector('#turn-label');
const xLabel = document.querySelector('#x-label');

const oScore = document.querySelector('#o-score');
const xScore = document.querySelector('#x-score');
const roundNumber = document.querySelector('#round-number');

const resultModal = document.querySelector('#result-modal');
const resultTitle = document.querySelector('#result-title');
const resultMessage = document.querySelector('#result-message');
const resultMark = document.querySelector('#result-mark');


// ==========================================
// GAME VARIABLES
// ==========================================

const wins = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6]
];

let board;
let current;
let gameOver;

let mode = 'ai';
let scores = { O: 0, X: 0 };
let round = 1;


// ==========================================
// START AND UPDATE GAME
// ==========================================

function startRound() {
    board = Array(9).fill('');
    current = 'O';
    gameOver = false;

    cells.forEach(cell => {
        cell.textContent = '';
        cell.disabled = false;
        cell.className = 'cell';
    });

    resultModal.classList.add('hidden');

    updateStatus();
}

function updateStatus() {
    if (gameOver) return;

    const player = current === 'O'
        ? (mode === 'ai' ? 'YOUR' : "O'S")
        : (mode === 'ai' ? "AI'S" : "X'S");

    turnLabel.textContent = `${player} TURN`;
}


// ==========================================
// WINNER DETECTION
// ==========================================

function getWinner(state) {
    for (const line of wins) {
        const [a, b, c] = line;

        if (
            state[a] &&
            state[a] === state[b] &&
            state[a] === state[c]
        ) {
            return {
                mark: state[a],
                line
            };
        }
    }

    return state.every(Boolean)
        ? { mark: 'draw', line: [] }
        : null;
}


// ==========================================
// PLAY GAME
// ==========================================

function play(index, mark = current) {
    if (gameOver || board[index]) return;

    board[index] = mark;

    const cell = cells[index];

    cell.textContent = mark;
    cell.classList.add(mark.toLowerCase());
    cell.disabled = true;

    const winner = getWinner(board);

    if (winner) {
        finish(winner);
        return;
    }

    current = mark === 'O' ? 'X' : 'O';

    updateStatus();

    if (mode === 'ai' && current === 'X') {
        window.setTimeout(aiTurn, 420);
    }
}


// ==========================================
// FINISH GAME
// ==========================================

function finish(winner) {
    gameOver = true;

    if (winner.mark === 'draw') {
        turnLabel.textContent = 'DRAW';

        showResult(
            'It’s a draw!',
            'A very evenly matched round.',
            'draw'
        );

        return;
    }

    winner.line.forEach(index => {
        cells[index].classList.add('win');
    });

    scores[winner.mark]++;

    oScore.textContent = scores.O;
    xScore.textContent = scores.X;

    const isYou = winner.mark === 'O';

    turnLabel.textContent = `${winner.mark} WINS`;

    showResult(
        isYou
            ? 'You win!'
            : (mode === 'ai' ? 'AI wins!' : 'Player X wins!'),

        isYou
            ? 'That was a clever move.'
            : 'Good game — try another round.',

        winner.mark
    );
}


// ==========================================
// RESULT MODAL
// ==========================================

function showResult(title, message, mark) {
    resultTitle.textContent = title;
    resultMessage.textContent = message;

    resultMark.textContent = mark === 'draw' ? '—' : mark;

    resultMark.style.background =
        mark === 'X'
            ? 'var(--pink)'
            : mark === 'draw'
                ? 'var(--blue)'
                : 'var(--orange)';

    window.setTimeout(() => {
        resultModal.classList.remove('hidden');
    }, 520);
}


// ==========================================
// AI LOGIC
// ==========================================

function findMove(mark) {
    for (let i = 0; i < 9; i++) {
        if (!board[i]) {
            const test = [...board];

            test[i] = mark;

            if (getWinner(test)?.mark === mark) {
                return i;
            }
        }
    }

    return null;
}

function aiTurn() {
    if (gameOver) return;

    // Try to win
    let move = findMove('X');

    // Block the opponent
    if (move === null) {
        move = findMove('O');
    }

    // Take the center
    if (move === null && !board[4]) {
        move = 4;
    }

    // Choose a corner or any available cell
    if (move === null) {
        const corners = [0, 2, 6, 8].filter(
            index => !board[index]
        );

        const open = board
            .map((value, index) => !value ? index : null)
            .filter(index => index !== null);

        const choices = corners.length ? corners : open;

        move = choices[
            Math.floor(Math.random() * choices.length)
        ];
    }

    play(move, 'X');
}


// ==========================================
// EVENT LISTENERS
// ==========================================

// Board cell clicks
cells.forEach(cell => {
    cell.addEventListener('click', () => {
        if (mode === 'ai' && current === 'X') return;

        play(Number(cell.dataset.index));
    });
});


// ==========================================
// ROUND CONTROLS
// ==========================================

function nextRound() {
    round++;

    roundNumber.textContent = round;

    startRound();
}

document.querySelector('#new-round')
    .addEventListener('click', nextRound);

document.querySelector('#play-again')
    .addEventListener('click', nextRound);


// ==========================================
// RESET SCORES
// ==========================================

document.querySelector('#reset-scores')
    .addEventListener('click', () => {
        scores = { O: 0, X: 0 };
        round = 1;

        oScore.textContent = xScore.textContent = '0';
        roundNumber.textContent = '1';

        startRound();
    });


// ==========================================
// GAME MODE SWITCHING
// ==========================================

modeButtons.forEach(button => {
    button.addEventListener('click', () => {
        mode = button.dataset.mode;

        modeButtons.forEach(item => {
            item.classList.toggle('active', item === button);
        });

        xLabel.innerHTML = mode === 'ai'
            ? 'AI <b>X</b>'
            : 'PLAYER 2 <b>X</b>';

        scores = { O: 0, X: 0 };

        oScore.textContent = xScore.textContent = '0';

        round = 1;
        roundNumber.textContent = '1';

        startRound();
    });
});


// ==========================================
// INITIALIZE GAME
// ==========================================

startRound();
