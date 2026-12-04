const puzzles = [
  {
    kicker: "謎1 / 6",
    location: "図書室",
    title: "図書室の並び",
    story: "図書室の棚には、次の本が並んでいます。「規則に合わない本」を特定せよ。",
    content: `
      <div class="clue-grid" role="table" aria-label="棚の一覧">
        <div><span>物理</span><strong>2階</strong></div>
        <div><span>化学</span><strong>3階</strong></div>
        <div><span>歴史</span><strong>5階</strong></div>
        <div><span>数学</span><strong>7階</strong></div>
        <div><span>美術</span><strong>12階</strong></div>
        <div><span>英語</span><strong>13階</strong></div>
      </div>
    `,
    answers: ["美術", "美術室"],
    hint: "ジャンルではなく、棚の数字が持つ性質に注目してください。",
  },
  {
    kicker: "謎2 / 6",
    location: "教室",
    title: "重なる時計",
    story: "時計の短針と長針が重なる、午後3時から4時までの時刻を答えよ。ボス謎では分の「16」を使う。",
    content: `
      <div class="sequence" aria-label="時計の位置">
        <span class="mark">3</span><span>時</span>
        <span class="mark">●</span><span>分</span>
      </div>
    `,
    answers: ["3時16分22秒", "15時16分22秒", "3時16分", "15時16分", "16分22秒", "16"],
    hint: "針は一定の速さで動きます。正確には約16分22秒です。",
  },
  {
    kicker: "謎3 / 6",
    location: "黒板",
    title: "アルファベットの順",
    story: "黒板には「A D G J M ?」と書かれている。次の文字は何か。",
    content: `
      <div class="sequence" aria-label="アルファベットの並び">
        <span class="mark">A</span><span class="mark">D</span><span class="mark">G</span>
        <span class="mark">J</span><span class="mark">M</span><span class="mark">?</span>
      </div>
    `,
    answers: ["P", "ピー", "ｐ"],
    hint: "アルファベットを1、2、3の順で数え、3文字ずつ進んでみましょう。",
  },
  {
    kicker: "謎4 / 6",
    location: "体育館",
    title: "カードの規則",
    story: "カードには「●  ●●  ●●●  ●  ●●●●  ●●●●●●」と並んでいる。黒丸の並びが表す数字の規則は何か。",
    content: `
      <div class="sequence" aria-label="カードの並び">
        <span class="mark">●</span><span class="mark">●●</span><span class="mark">●●●</span>
        <span class="mark">●</span><span class="mark">●●●●●</span><span class="mark">●●●●●●</span>
      </div>
    `,
    answers: ["素数", "素数の数え方", "素数の並び", "prime", "c"],
    hint: "カードは1から6の数字を表しています。素数だけが並ぶ規則を考えてください。",
  },
  {
    kicker: "謎5 / 6",
    location: "保健室",
    title: "曜日のカード",
    story: "カードには曜日と数字が対応しています。月・火・水・木・金に並ぶ5番目の数字は何か。",
    content: `
      <div class="clue-grid" role="table" aria-label="曜日カード">
        <div><span>月</span><strong>1番目 → 2</strong></div>
        <div><span>火</span><strong>2番目 → 3</strong></div>
        <div><span>水</span><strong>3番目 → 5</strong></div>
        <div><span>木</span><strong>4番目 → 7</strong></div>
        <div><span>金</span><strong>5番目 → ?</strong></div>
      </div>
    `,
    answers: ["11", "十一"],
    hint: "曜日ではなく、1番目から数えての「素数」を当てはめてください。",
  },
];

const boss = {
  kicker: "ボス謎",
  location: "校舎案内図",
  title: "鍵はどこに隠されている",
  story: "前の5つの答えを、案内図の記号へ置き換えよ。最後に残る部屋を選べ。",
  content: `
    <div class="boss-map">
      <div class="map-row">
        <div>        <strong>美術</strong>理科室</div>
        <div><strong>16</strong>音楽室</div>
        <div><strong>P</strong>体育館</div>
        <div><strong>素数</strong>理科室</div>
        <div><strong>11</strong>図書室</div>
      </div>
    </div>
  `,
  answers: ["図書室", "としょしつ", "library"],
  hint: "答えを順番に置き換えると、理科室・音楽室・体育館・理科室・図書室となります。",
};

const startScreen = document.querySelector("#start-screen");
const gameScreen = document.querySelector("#game-screen");
const resultScreen = document.querySelector("#result-screen");
const startButton = document.querySelector("#start-button");
const restartButton = document.querySelector("#restart-button");
const submitButton = document.querySelector("#submit-button");
const hintButton = document.querySelector("#hint-button");
const backButton = document.querySelector("#back-button");
const answerInput = document.querySelector("#answer-input");
const feedback = document.querySelector("#feedback");
const hintBox = document.querySelector("#hint-box");
const timerElement = document.querySelector("#timer");

let currentStep = 0;
let startedAt = 0;
let remainingSeconds = 30 * 60;
let timerId = null;
let hintCount = 0;
let hintOpened = false;

function normalizeAnswer(value) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[Ａ-Ｚａ-ｚ０-９]/g, char => String.fromCharCode(char.charCodeAt(0) - 0xFEE0))
    .replace(/\s+/g, "");
}

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function updateTimer() {
  remainingSeconds -= 1;
  timerElement.textContent = formatTime(Math.max(0, remainingSeconds));

  if (remainingSeconds <= 0) {
    clearInterval(timerId);
    showResult(false);
  }
}

function startGame() {
  currentStep = 0;
  remainingSeconds = 30 * 60;
  hintCount = 0;
  hintOpened = false;
  startedAt = Date.now();
  timerElement.textContent = formatTime(remainingSeconds);
  startScreen.hidden = true;
  resultScreen.hidden = true;
  gameScreen.hidden = false;
  clearInterval(timerId);
  timerId = setInterval(updateTimer, 1000);
  renderPuzzle();
}

function getPuzzle() {
  return currentStep < puzzles.length ? puzzles[currentStep] : boss;
}

function renderPuzzle() {
  const puzzle = getPuzzle();
  hintOpened = false;
  hintBox.hidden = true;
  hintBox.textContent = "";
  feedback.textContent = "";
  feedback.className = "feedback";
  answerInput.value = "";

  document.querySelector("#puzzle-kicker").textContent = puzzle.kicker;
  document.querySelector("#puzzle-location").textContent = puzzle.location;
  document.querySelector("#puzzle-title").textContent = puzzle.title;
  document.querySelector("#puzzle-story").textContent = puzzle.story;
  document.querySelector("#puzzle-content").innerHTML = puzzle.content;

  answerInput.placeholder = currentStep === puzzles.length ? "場所を入力" : "答えを入力";
  backButton.hidden = currentStep === 0;

  document.querySelectorAll("#progress-list li").forEach((item, index) => {
    item.classList.toggle("active", index === currentStep);
    item.classList.toggle("done", index < currentStep);
  });

  window.scrollTo({ top: 0, behavior: "smooth" });
  setTimeout(() => answerInput.focus(), 300);
}

function checkAnswer() {
  const puzzle = getPuzzle();
  const answer = normalizeAnswer(answerInput.value);
  const isCorrect = puzzle.answers.some(expected => normalizeAnswer(expected) === answer);

  if (!answer) {
    feedback.textContent = "答えを入力してください。";
    feedback.className = "feedback";
    return;
  }

  if (isCorrect) {
    feedback.textContent = currentStep === puzzles.length
      ? "正解。鍵は図書室に隠されていた！"
      : "正解。次の謎に進めます。";
    feedback.className = "feedback correct";
    submitButton.disabled = true;

    setTimeout(() => {
      submitButton.disabled = false;
      if (currentStep === puzzles.length) {
        clearInterval(timerId);
        showResult(true);
      } else {
        currentStep += 1;
        renderPuzzle();
      }
    }, 700);
  } else {
    feedback.textContent = "違います。手がかりを見直してみましょう。";
    feedback.className = "feedback";
  }
}

function showHint() {
  if (!hintOpened) {
    hintOpened = true;
    hintCount += 1;
  }
  hintBox.textContent = getPuzzle().hint;
  hintBox.hidden = false;
}

function showResult(cleared) {
  clearInterval(timerId);
  gameScreen.hidden = true;
  resultScreen.hidden = false;

  const elapsed = Math.floor((Date.now() - startedAt) / 1000);
  const elapsedSeconds = Math.min(30 * 60 - remainingSeconds, 30 * 60);

  document.querySelector("#result-title").textContent = cleared ? "謎を解き明かした" : "時間切れ";
  document.querySelector("#result-message").textContent = cleared
    ? "鍵は図書室に隠されていました。放課後の校舎で、事件は解決です。"
    : "制限時間になりました。再挑戦して謎を解き明かしましょう。";
  document.querySelector("#result-time").textContent =
    cleared ? formatTime(elapsedSeconds) : "30:00";
  document.querySelector("#result-hints").textContent = `${hintCount}回`;
  document.querySelector(".seal").textContent = cleared ? "解" : "終";
}

startButton.addEventListener("click", startGame);
restartButton.addEventListener("click", startGame);
submitButton.addEventListener("click", checkAnswer);
hintButton.addEventListener("click", showHint);
backButton.addEventListener("click", () => {
  if (currentStep > 0) {
    currentStep -= 1;
    renderPuzzle();
  }
});
answerInput.addEventListener("keydown", event => {
  if (event.key === "Enter") checkAnswer();
});
