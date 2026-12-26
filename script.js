
const canvas = document.getElementById("board");
const ctx = canvas.getContext("2d");

const scoreText = document.getElementById("score");
const bestText = document.getElementById("best");
const message = document.getElementById("message");
const startButton = document.getElementById("start");

const size = 20;
const cells = 20;

let snake, food, direction, nextDirection;
let score = 0;
let timer = null;
let running = false;

let best = Number(localStorage.getItem("snakeBest")) || 0;
bestText.textContent = best;

function resetGame() {
  snake = [{ x: 10, y: 10 }];
  direction = { x: 1, y: 0 };
  nextDirection = { x: 1, y: 0 };
  score = 0;
  scoreText.textContent = score;
  placeFood();
  draw();
}

function placeFood() {
  do {
    food = {
      x: Math.floor(Math.random() * cells),
      y: Math.floor(Math.random() * cells)
    };
  } while (snake.some(part =>
    part.x === food.x && part.y === food.y
  ));
}

function draw() {
  ctx.fillStyle = "#1e293b";
  ctx.fillRect(0, 0, 400, 400);

  ctx.fillStyle = "#ef4444";
  ctx.fillRect(food.x * size, food.y * size, size, size);

  snake.forEach((part, index) => {
    ctx.fillStyle = index === 0 ? "#86efac" : "#22c55e";
    ctx.fillRect(
      part.x * size + 1,
      part.y * size + 1,
      size - 2,
      size - 2
    );
  });
}

function gameOver() {
  running = false;
  clearInterval(timer);
  timer = null;
  message.textContent = "Game Over! Score: " + score;
  startButton.textContent = "Play Again";
}

function update() {
  direction = nextDirection;

  const head = {
    x: snake[0].x + direction.x,
    y: snake[0].y + direction.y
  };

  const eating = head.x === food.x && head.y === food.y;

  const body = eating ? snake : snake.slice(0, -1);

  if (
    head.x < 0 || head.x >= cells ||
    head.y < 0 || head.y >= cells ||
    body.some(part => part.x === head.x && part.y === head.y)
  ) {
    gameOver();
    return;
  }

  snake.unshift(head);

  if (eating) {
    score += 10;
    scoreText.textContent = score;

    if (score > best) {
      best = score;
      bestText.textContent = best;
      localStorage.setItem("snakeBest", best);
    }

    placeFood();
  } else {
    snake.pop();
  }

  draw();
}

function changeDirection(dir) {
  if (!running) return;

  const directions = {
    up: { x: 0, y: -1 },
    down: { x: 0, y: 1 },
    left: { x: -1, y: 0 },
    right: { x: 1, y: 0 }
  };

  const next = directions[dir];

  if (
    next.x === -direction.x &&
    next.y === -direction.y
  ) return;

  nextDirection = next;
}

document.addEventListener("keydown", event => {
  const keys = {
    ArrowUp: "up",
    ArrowDown: "down",
    ArrowLeft: "left",
    ArrowRight: "right"
  };

  if (keys[event.key]) {
    event.preventDefault();
    changeDirection(keys[event.key]);
  }
});

document.querySelectorAll("[data-dir]").forEach(button => {
  button.addEventListener("click", () => {
    changeDirection(button.dataset.dir);
  });
});

startButton.addEventListener("click", () => {
  clearInterval(timer);
  resetGame();
  running = true;
  message.textContent = "Game Started!";
  startButton.textContent = "Restart";
  timer = setInterval(update, 130);
});

resetGame();
