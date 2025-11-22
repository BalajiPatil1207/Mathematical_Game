const board = document.getElementById("board");
const scoreSpan = document.getElementById("score");
const timeSpan = document.getElementById("time");
const highScoreSpan = document.getElementById("highScoreValue");

const bgSong = new Audio("./assetes/gameSong.mp3");
const bgEndSong = new Audio("./assetes/game-over.mp3");
const correctAns = new Audio("./assetes/rightAns.mp3");
const wrongAns = new Audio("./assetes/wrong_ans.mp3");

let score = 0, time = 60, timer;
let correctAnswer = 0, streak = 0;
let gameType = "multiplication"; // default

// Load high score
let highScore = localStorage.getItem("mathGameHighScore") || 0;
highScoreSpan.textContent = highScore;

// Show main menu with start button
function attachStartButton() {
  board.innerHTML = `<button class="start-btn" id="startBtn">START GAME</button>`;
  document.getElementById("startBtn").addEventListener("click", showGameChoices);
}

// Show game type choices
function showGameChoices() {
  board.innerHTML = `
    <div class="list-choice">
      <button data-type="addition">Addition ➕</button>
      <button data-type="subtraction">Subtraction ➖</button>
      <button data-type="multiplication">Multiplication ✖️</button>
      <button data-type="division">Division ➗</button>
    </div>
  `;

  document.querySelectorAll(".list-choice button").forEach(btn => {
    btn.addEventListener("click", () => {
      gameType = btn.dataset.type;
      startGame();
    });
  });
}

// Start the game
function startGame() {
  bgSong.currentTime = 0;
  bgSong.play();

  score = 0; time = 60; streak = 0;
  scoreSpan.textContent = score;
  timeSpan.textContent = time;

  generateQuestion();

  clearInterval(timer);
  timer = setInterval(() => {
    time--;
    timeSpan.textContent = time;
    if(time <= 0){ clearInterval(timer); gameOver(); }
  }, 1000);
}

// Generate question based on selected type
function generateQuestion() {
  let num1 = Math.floor(Math.random()*10)+1;
  let num2 = Math.floor(Math.random()*10)+1;

  switch(gameType) {
    case "addition": correctAnswer = num1 + num2; break;
    case "subtraction": 
      if(num2 > num1) [num1, num2] = [num2, num1]; 
      correctAnswer = num1 - num2; 
      break;
    case "multiplication": correctAnswer = num1 * num2; break;
    case "division": 
      correctAnswer = num1; 
      num1 = num1*num2; // make divisible
      break;
  }

  const symbol = gameType==="addition" ? "+" :
                 gameType==="subtraction" ? "-" :
                 gameType==="multiplication" ? "×" : "÷";

  board.innerHTML = `
    <div class="ques">${num1} ${symbol} ${num2} = ?</div>
    <div>
      <input type="number" id="userAnswer" placeholder="Enter answer">
      <button class="submit-btn">Submit</button>
    </div>
    <div id="feedback" class="feedback"></div>
  `;

  document.querySelector(".submit-btn").addEventListener("click", checkAnswer);
}

// Check user's answer
function checkAnswer() {
  const userAnswer = Number(document.getElementById("userAnswer").value);
  const feedback = document.getElementById("feedback");
  feedback.innerHTML = "";

  const img = document.createElement("img");
  img.classList.add("logo");

  let sound;
  if(userAnswer === correctAnswer) {
    score += 5 + streak; streak++;
    img.src = "https://media1.tenor.com/images/aaf7f2bb862a0004acad5bff2b08d927/tenor.gif?itemid=10721555";
    sound = correctAns;
  } else {
    score -= 3; if(score<0) score=0;
    streak = 0;
    img.src = "https://media0.giphy.com/media/v1.Y2lkPTc5MGI3NjExeW9iZWc5c3FnNmt5c2p3dHEwNjVueW1mMXNkc3hlbGxnZmc5ZHdwdiZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/yJexcB8wvjqftCOMao/giphy.gif";
    sound = wrongAns;
  }

  feedback.appendChild(img);
  scoreSpan.textContent = score;

  sound.currentTime = 0;
  sound.play();

  sound.onended = () => { if(time>0) generateQuestion(); };
}

// Game over
function gameOver() {
  bgSong.pause(); bgEndSong.currentTime = 0; bgEndSong.play();

  if(score>highScore){ highScore = score; localStorage.setItem("mathGameHighScore",highScore); highScoreSpan.textContent = highScore; }

  board.innerHTML = `
    <div class="game-over">
      <h2>Game Over!</h2>
      <p>Your Score: ${score}</p>
      <button class="replay-btn">Replay</button>
      <button class="exit-btn">Exit</button>
    </div>
  `;

  document.querySelector(".replay-btn").addEventListener("click", showGameChoices);
  document.querySelector(".exit-btn").addEventListener("click", attachStartButton);
}
// Inside checkAnswer()
function checkAnswer() {
  const userAnswer = Number(document.getElementById("userAnswer").value);
  const feedback = document.getElementById("feedback");
  feedback.innerHTML = "";

  const img = document.createElement("img");
  img.classList.add("logo");

  let badge = document.createElement("div");
  badge.classList.add("streak-badge");

  let sound;
  if(userAnswer === correctAnswer) {
    score += 5 + streak; 
    streak++;
    img.src = "https://media1.tenor.com/images/aaf7f2bb862a0004acad5bff2b08d927/tenor.gif?itemid=10721555";
    sound = correctAns;

    // Assign streak badges
    if(streak === 3) {
      badge.innerText = "🥉 Bronze Streak!";
    } else if(streak === 5) {
      badge.innerText = "🥈 Silver Streak!";
    } else if(streak === 10) {
      badge.innerText = "🥇 Gold Streak!";
    }
  } else {
    score -= 3; if(score<0) score=0;
    streak = 0;
    img.src = "https://media0.giphy.com/media/v1.Y2lkPTc5MGI3NjExeW9iZWc5c3FnNmt5c2p3dHEwNjVueW1mMXNkc3hlbGxnZmc5ZHdwdiZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/yJexcB8wvjqftCOMao/giphy.gif";
    sound = wrongAns;
  }

  feedback.appendChild(img);

  // Show badge if available
  if(badge.innerText) {
    badge.style.marginTop = "10px";
    badge.style.fontSize = "20px";
    badge.style.fontWeight = "800";
    badge.style.color = "#ffd700";
    badge.style.textShadow = "0 0 10px #fff, 0 0 20px #ff00ff";
    feedback.appendChild(badge);
  }

  scoreSpan.textContent = score;

  sound.currentTime = 0;
  sound.play();

  sound.onended = () => { if(time>0) generateQuestion(); };
}

// Initial
attachStartButton();
