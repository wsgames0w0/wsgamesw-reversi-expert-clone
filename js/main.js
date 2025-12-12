const game = new Game();

// UI State
let selectedColor = 'black';
let selectedDifficulty = 'normal';

function setPlayerColor(color) {
    selectedColor = color;
    document.querySelectorAll('.toggle-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.value === color);
    });
}

function setDifficulty(diff) {
    selectedDifficulty = diff;
    document.querySelectorAll('.diff-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.diff === diff);
    });
}

function startGame() {
    document.getElementById('title-screen').classList.remove('active');
    document.getElementById('game-screen').classList.add('active');
    game.start(selectedColor, selectedDifficulty);
}

function backToTitle() {
    document.getElementById('game-screen').classList.remove('active');
    document.getElementById('title-screen').classList.add('active');
    game.gameActive = false;
}

function resetGame() {
    game.start(selectedColor, selectedDifficulty);
}
