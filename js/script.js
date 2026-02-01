document.addEventListener("DOMContentLoaded", () => {

  const startScreen = document.getElementById("start-screen");
  const gameScreen = document.getElementById("game-screen");
  const startBtn = document.getElementById("start-btn");
  const restartBtn = document.getElementById("restart-btn");
  const fullscreenBtn = document.getElementById("fullscreen-btn");

  const audioClick = document.getElementById("audio-click");
  const audioCorrect = document.getElementById("audio-correct");
  const audioWrong = document.getElementById("audio-wrong");

  let audioUnlocked = false;

  const pairs = [
    { id: 1, lImg: "img/kiri1.png", lTxt: "Menghormati hari raya agama lain", rImg: "img/kanan1.png", rTxt: "Menunjukkan rasa hormat dan persahabatan" },
    { id: 2, lImg: "img/kiri2.png", lTxt: "Bermain bersama tanpa membeda agama", rImg: "img/kanan2.png", rTxt: "Tidak diskriminasi dalam pergaulan" },
    { id: 3, lImg: "img/kiri3.png", lTxt: "Membiarkan teman beribadah dengan tenang", rImg: "img/kanan3.png", rTxt: "Menghormati hak beribadah" },
    { id: 4, lImg: "img/kiri4.png", lTxt: "Memberi ucapan selamat hari raya", rImg: "img/kanan4.png", rTxt: "Menghargai perayaan agama lain" },
    { id: 5, lImg: "img/kiri5.png", lTxt: "Ada teman yang memiliki makanan khas budaya berbeda dari yang biasa kamu makan", rImg: "img/kanan5.png", rTxt: "Mencoba mencicipi makanan teman dan menghargai kebiasaannya" }
  ];

  const leftCol = document.getElementById("left");
  const rightCol = document.getElementById("right");
  const svg = document.getElementById("lines-svg");
  const container = document.getElementById("gameContainer");
  const scoreEl = document.getElementById("score");

  let selectedLeft = null;
  let score = 0;

  function shuffle(arr) { return arr.sort(() => Math.random() - 0.5); }

  function playClick() {
    if (!audioUnlocked) return;
    audioClick.currentTime = 0;
    audioClick.play();
  }

  function fadeTo(from, to) {
    from.classList.remove("active");
    from.classList.add("hidden");
    setTimeout(() => {
      to.classList.remove("hidden");
      to.classList.add("active");
    }, 400);
  }

  startBtn.onclick = () => {
    audioUnlocked = true;
    playClick();
    fadeTo(startScreen, gameScreen);
    startGame();
  };

  restartBtn.onclick = () => {
    playClick();
    fadeTo(gameScreen, startScreen);
    audioUnlocked = false;
  };

  fullscreenBtn.onclick = () => {
    playClick();
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      fullscreenBtn.textContent = "Keluar Mode Presentasi";
    } else {
      document.exitFullscreen();
      fullscreenBtn.textContent = "Mode Presentasi (Layar Penuh)";
    }
  };

  window.addEventListener("resize", () => svg.innerHTML = "");

  function startGame() {
    leftCol.innerHTML = "";
    rightCol.innerHTML = "";
    svg.innerHTML = "";
    score = 0;
    scoreEl.textContent = score;

    shuffle([...pairs]).forEach(p => {
      const d = document.createElement("div");
      d.className = "item";
      d.dataset.id = p.id;
      d.innerHTML = `<img src="${p.lImg}"><p>${p.lTxt}</p>`;
      d.onclick = () => {
        playClick();
        selectLeft(d);
      };
      leftCol.appendChild(d);
    });

    shuffle([...pairs]).forEach(p => {
      const d = document.createElement("div");
      d.className = "item";
      d.dataset.id = p.id;
      d.innerHTML = `<img src="${p.rImg}"><p>${p.rTxt}</p>`;
      d.onclick = () => {
        playClick();
        selectRight(d);
      };
      rightCol.appendChild(d);
    });
  }

  function selectLeft(el) {
    document.querySelectorAll(".left .item").forEach(i => i.classList.remove("selected"));
    if (el.classList.contains("locked")) return;
    selectedLeft = el;
    el.classList.add("selected");
  }

  function selectRight(el) {
    if (!selectedLeft || el.classList.contains("locked")) return;

    const correct = selectedLeft.dataset.id === el.dataset.id;
    drawLine(selectedLeft, el, correct);

    if (correct) {
      audioCorrect.currentTime = 0;
      audioCorrect.play();
      selectedLeft.classList.add("correct", "locked");
      el.classList.add("correct", "locked");
      score += 10;
    } else {
      audioWrong.currentTime = 0;
      audioWrong.play();
      selectedLeft.classList.add("wrong");
      el.classList.add("wrong");
      setTimeout(() => {
        selectedLeft.classList.remove("wrong");
        el.classList.remove("wrong");
      }, 700);
    }

    selectedLeft.classList.remove("selected");
    selectedLeft = null;
    scoreEl.textContent = score;
  }

  function drawLine(left, right, correct) {
    const l = left.getBoundingClientRect();
    const r = right.getBoundingClientRect();
    const c = container.getBoundingClientRect();

    const x1 = l.left + l.width - c.left;
    const y1 = l.top + l.height / 2 - c.top;
    const x2 = r.left - c.left;
    const y2 = r.top + r.height / 2 - c.top;

    const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
    line.setAttribute("x1", x1);
    line.setAttribute("y1", y1);
    line.setAttribute("x2", x2);
    line.setAttribute("y2", y2);
    line.setAttribute("stroke", correct ? "#22c55e" : "#ef4444");
    line.setAttribute("stroke-width", "4");
    line.setAttribute("stroke-linecap", "round");

    const length = Math.hypot(x2 - x1, y2 - y1);
    line.style.strokeDasharray = length;
    line.style.strokeDashoffset = length;
    line.style.animation = "draw-line 0.4s ease forwards";

    svg.appendChild(line);
  }

});
