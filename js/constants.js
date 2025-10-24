// Constantes do jogo
const COLS = 10;
const ROWS = 20;
const BLOCK_SIZE = 30;

// Cores das peças
const COLORS = [
    null,
    '#00FFFF', // I - Ciano
    '#0000FF', // J - Azul
    '#FF7F00', // L - Laranja  
    '#FFFF00', // O - Amarelo
    '#00FF00', // S - Verde
    '#800080', // T - Roxo
    '#FF0000'  // Z - Vermelho
];

// Pontuação
const POINTS = {
    SINGLE: 100,
    DOUBLE: 300,
    TRIPLE: 500,
    TETRIS: 800,
    SOFT_DROP: 1,
    HARD_DROP: 2
};

// Velocidades por nível (ms)
const LEVEL_SPEED = {
    1: 1000,
    2: 900,
    3: 800,
    4: 700,
    5: 600,
    6: 500,
    7: 400,
    8: 300,
    9: 200,
    10: 100
};