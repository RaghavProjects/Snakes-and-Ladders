const board = document.getElementById("board");
const overlay = document.getElementById("overlay");

const rollBtn = document.getElementById("rollDice");
const restartBtn = document.getElementById("restartBtn");
const resetBtn = document.getElementById("resetBtn");

const gameLog = document.getElementById("gameLog");
const diceDisplay = document.getElementById("dice");
const turnDisplay = document.getElementById("turnDisplay");

const p1Pos = document.getElementById("p1-pos");
const p2Pos = document.getElementById("p2-pos");

let currentPlayer = 1;
let positions = [1, 1];
let gameOver = false;

const snakes = {
  97: 65,
  87: 34,
  62: 18,
  56: 16,
  50: 11,
  16: 6
};

const ladders = {
  1: 21,
  4: 24,
  28: 52,
  45: 66,
  71: 91,
  79: 98
};

function createBoard() {
  board.innerHTML = "";

  for (let row = 9; row >= 0; row--) {
    for (let col = 0; col < 10; col++) {
      let num;

      if (row % 2 === 0) {
        num = row * 10 + col + 1;
      } else {
        num = row * 10 + (10 - col);
      }

      const cell = document.createElement("div");
      cell.className = "cell";

      if ((row + col) % 2 === 0) {
        cell.classList.add("alt");
      }

      cell.id = `cell-${num}`;
      cell.textContent = num;

      board.appendChild(cell);
    }
  }
}

function getCellCenter(num) {
  const cellSize = 80;
  const rowFromBottom = Math.floor((num - 1) / 10);
  const row = 9 - rowFromBottom;

  let col;

  if (rowFromBottom % 2 === 0) {
    col = (num - 1) % 10;
  } else {
    col = 9 - ((num - 1) % 10);
  }

  return {
    x: col * cellSize + cellSize / 2,
    y: row * cellSize + cellSize / 2
  };
}

function drawPlayers() {
  document.querySelectorAll(".player").forEach(p => p.remove());

  positions.forEach((pos, index) => {
    const token = document.createElement("div");
    token.classList.add("player", index === 0 ? "player1" : "player2");

    const cell = document.getElementById(`cell-${pos}`);
    if (cell) cell.appendChild(token);
  });

  p1Pos.innerText = positions[0];
  p2Pos.innerText = positions[1];
}

function addLog(text) {
  gameLog.innerHTML += `<div>${text}</div>`;
  gameLog.scrollTop = gameLog.scrollHeight;
}

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function movePlayer(playerIndex, dice) {
  let pos = positions[playerIndex];

  for (let i = 0; i < dice; i++) {
    if (pos < 100) {
      pos++;
      positions[playerIndex] = pos;
      drawPlayers();
      await delay(220);
    }
  }

  await delay(300);

  if (snakes[pos]) {
    addLog(`🐍 ${playerIndex === 0 ? "You" : "AI"} got bitten by a snake!`);
    pos = snakes[pos];
    await delay(500);
  } else if (ladders[pos]) {
    addLog(`🪜 ${playerIndex === 0 ? "You" : "AI"} climbed a ladder!`);
    pos = ladders[pos];
    await delay(500);
  }

  positions[playerIndex] = pos;
  drawPlayers();

  return pos;
}

async function playTurn() {
  if (gameOver) return;

  rollBtn.disabled = true;

  const dice = Math.floor(Math.random() * 6) + 1;
  diceDisplay.innerHTML = dice;

  addLog(`${currentPlayer === 1 ? "You" : "AI"} rolled ${dice}`);

  const finalPos = await movePlayer(currentPlayer - 1, dice);

  if (finalPos === 100) {
    addLog(currentPlayer === 1 ? "🏆 You win!" : "🤖 AI wins!");
    gameOver = true;
    rollBtn.disabled = true;
    return;
  }

  if (dice === 6) {
    addLog("🎉 Rolled 6 — extra turn!");

    if (currentPlayer === 1) {
      rollBtn.disabled = false;
    } else {
      await delay(1000);
      playTurn();
    }

    return;
  }

  currentPlayer = currentPlayer === 1 ? 2 : 1;
  turnDisplay.innerHTML = currentPlayer === 1 ? "You" : "AI";

  if (currentPlayer === 2) {
    await delay(1200);
    playTurn();
  } else {
    rollBtn.disabled = false;
  }
}

function restartGame() {
  positions = [1, 1];
  currentPlayer = 1;
  gameOver = false;

  gameLog.innerHTML = "";
  diceDisplay.innerHTML = "🎲";
  turnDisplay.innerHTML = "You";
  rollBtn.disabled = false;

  drawPlayers();
}

function drawSnake(start, end, color) {
  const s = getCellCenter(start);
  const e = getCellCenter(end);

  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");

  const midX = (s.x + e.x) / 2;
  const midY = (s.y + e.y) / 2;

  const d = `
    M ${s.x} ${s.y}
    C ${midX - 80} ${midY - 100},
      ${midX + 80} ${midY + 100},
      ${e.x} ${e.y}
  `;

  path.setAttribute("d", d);
  path.setAttribute("stroke", color);
  path.setAttribute("stroke-width", "18");
  path.setAttribute("fill", "none");
  path.setAttribute("stroke-linecap", "round");
  path.setAttribute("opacity", "0.95");

  overlay.appendChild(path);

  const head = document.createElementNS("http://www.w3.org/2000/svg", "circle");
  head.setAttribute("cx", s.x);
  head.setAttribute("cy", s.y);
  head.setAttribute("r", "20");
  head.setAttribute("fill", color);
  head.setAttribute("stroke", "#222");
  head.setAttribute("stroke-width", "2");

  overlay.appendChild(head);

  const eye1 = document.createElementNS("http://www.w3.org/2000/svg", "circle");
  eye1.setAttribute("cx", s.x - 7);
  eye1.setAttribute("cy", s.y - 5);
  eye1.setAttribute("r", "4");
  eye1.setAttribute("fill", "white");

  const eye2 = document.createElementNS("http://www.w3.org/2000/svg", "circle");
  eye2.setAttribute("cx", s.x + 7);
  eye2.setAttribute("cy", s.y - 5);
  eye2.setAttribute("r", "4");
  eye2.setAttribute("fill", "white");

  overlay.appendChild(eye1);
  overlay.appendChild(eye2);
}

function drawLadder(start, end) {
  const s = getCellCenter(start);
  const e = getCellCenter(end);

  const dx = e.x - s.x;
  const dy = e.y - s.y;
  const length = Math.sqrt(dx * dx + dy * dy);

  const offsetX = (-dy / length) * 12;
  const offsetY = (dx / length) * 12;

  const rail1 = document.createElementNS("http://www.w3.org/2000/svg", "line");
  const rail2 = document.createElementNS("http://www.w3.org/2000/svg", "line");

  rail1.setAttribute("x1", s.x + offsetX);
  rail1.setAttribute("y1", s.y + offsetY);
  rail1.setAttribute("x2", e.x + offsetX);
  rail1.setAttribute("y2", e.y + offsetY);

  rail2.setAttribute("x1", s.x - offsetX);
  rail2.setAttribute("y1", s.y - offsetY);
  rail2.setAttribute("x2", e.x - offsetX);
  rail2.setAttribute("y2", e.y - offsetY);

  [rail1, rail2].forEach(rail => {
    rail.setAttribute("stroke", "#b5651d");
    rail.setAttribute("stroke-width", "7");
    rail.setAttribute("stroke-linecap", "round");
    overlay.appendChild(rail);
  });

  for (let i = 1; i <= 5; i++) {
    const t = i / 6;

    const x = s.x + dx * t;
    const y = s.y + dy * t;

    const rung = document.createElementNS("http://www.w3.org/2000/svg", "line");

    rung.setAttribute("x1", x + offsetX);
    rung.setAttribute("y1", y + offsetY);
    rung.setAttribute("x2", x - offsetX);
    rung.setAttribute("y2", y - offsetY);
    rung.setAttribute("stroke", "#8b4513");
    rung.setAttribute("stroke-width", "6");
    rung.setAttribute("stroke-linecap", "round");

    overlay.appendChild(rung);
  }
}

function drawSnakesAndLadders() {
  overlay.innerHTML = "";

  Object.entries(snakes).forEach(([start, end], index) => {
    const colors = ["green", "purple", "red", "dodgerblue", "orange", "limegreen"];
    drawSnake(Number(start), Number(end), colors[index % colors.length]);
  });

  Object.entries(ladders).forEach(([start, end]) => {
    drawLadder(Number(start), Number(end));
  });
}

rollBtn.addEventListener("click", playTurn);
restartBtn.addEventListener("click", restartGame);
resetBtn.addEventListener("click", () => location.reload());

createBoard();
drawSnakesAndLadders();
drawPlayers();