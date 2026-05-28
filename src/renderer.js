const WORK = 'work';
const SHORT_BREAK = 'short-break';
const LONG_BREAK = 'long-break';

let currentState = WORK;
let timeLeft = 25 * 60;
let timerInterval = null;
let isRunning = false;
let pomodoroCount = 0;

const timerDisplay = document.getElementById('timer');
const statusDisplay = document.getElementById('status');
const startBtn = document.getElementById('startBtn');
const resetBtn = document.getElementById('resetBtn');
const tomatoElement = document.getElementById('tomato');
const tomatoIcons = document.getElementById('tomatoIcons');

const workTimeInput = document.getElementById('workTime');
const shortBreakInput = document.getElementById('shortBreak');
const longBreakInput = document.getElementById('longBreak');

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

function updateDisplay() {
  timerDisplay.textContent = formatTime(timeLeft);

  statusDisplay.className = 'status';
  if (currentState === WORK) {
    statusDisplay.textContent = '工作时间';
    statusDisplay.classList.add('work');
  } else if (currentState === SHORT_BREAK) {
    statusDisplay.textContent = '短休息';
    statusDisplay.classList.add('short-break');
  } else {
    statusDisplay.textContent = '长休息';
    statusDisplay.classList.add('long-break');
  }
}

function updateTomatoIcons() {
  tomatoIcons.innerHTML = '';
  for (let i = 0; i < pomodoroCount; i++) {
    const miniTomato = document.createElement('div');
    miniTomato.className = 'tomato-mini';
    tomatoIcons.appendChild(miniTomato);
  }
}

function saveSettings() {
  localStorage.setItem('pomodoroSettings', JSON.stringify({
    workTime: workTimeInput.value,
    shortBreak: shortBreakInput.value,
    longBreak: longBreakInput.value
  }));
}

function loadSettings() {
  const settings = JSON.parse(localStorage.getItem('pomodoroSettings'));
  if (settings) {
    workTimeInput.value = settings.workTime;
    shortBreakInput.value = settings.shortBreak;
    longBreakInput.value = settings.longBreak;
  }
}

function getTimeForState(state) {
  if (state === WORK) return parseInt(workTimeInput.value) * 60;
  if (state === SHORT_BREAK) return parseInt(shortBreakInput.value) * 60;
  if (state === LONG_BREAK) return parseInt(longBreakInput.value) * 60;
  return 25 * 60;
}

function switchToNextState() {
  if (currentState === WORK) {
    pomodoroCount++;
    updateTomatoIcons();

    if (pomodoroCount % 4 === 0) {
      currentState = LONG_BREAK;
    } else {
      currentState = SHORT_BREAK;
    }
    showNotification('番茄钟', '工作时间结束！休息一下吧~');
  } else {
    currentState = WORK;
    showNotification('番茄钟', '休息结束！开始新的番茄吧！');
  }
  timeLeft = getTimeForState(currentState);
  updateDisplay();
}

function showNotification(title, body) {
  if (window.electronAPI) {
    window.electronAPI.showNotification(title, body);
  } else {
    if (Notification.permission === 'granted') {
      new Notification(title, { body });
    }
  }
}

function startTimer() {
  if (isRunning) {
    pauseTimer();
    return;
  }

  isRunning = true;
  startBtn.textContent = '暂停';
  tomatoElement.classList.add('running');

  timerInterval = setInterval(() => {
    timeLeft--;
    updateDisplay();

    if (timeLeft <= 0) {
      clearInterval(timerInterval);
      isRunning = false;
      startBtn.textContent = '开始';
      tomatoElement.classList.remove('running');
      switchToNextState();
    }
  }, 1000);
}

function pauseTimer() {
  isRunning = false;
  startBtn.textContent = '继续';
  tomatoElement.classList.remove('running');
  clearInterval(timerInterval);
}

function resetTimer() {
  isRunning = false;
  startBtn.textContent = '开始';
  tomatoElement.classList.remove('running');
  clearInterval(timerInterval);
  timeLeft = getTimeForState(currentState);
  updateDisplay();
}

startBtn.addEventListener('click', startTimer);
resetBtn.addEventListener('click', resetTimer);

workTimeInput.addEventListener('change', () => {
  saveSettings();
  if (!isRunning && currentState === WORK) {
    timeLeft = getTimeForState(WORK);
    updateDisplay();
  }
});

shortBreakInput.addEventListener('change', () => {
  saveSettings();
  if (!isRunning && currentState === SHORT_BREAK) {
    timeLeft = getTimeForState(SHORT_BREAK);
    updateDisplay();
  }
});

longBreakInput.addEventListener('change', () => {
  saveSettings();
  if (!isRunning && currentState === LONG_BREAK) {
    timeLeft = getTimeForState(LONG_BREAK);
    updateDisplay();
  }
});

loadSettings();
timeLeft = getTimeForState(WORK);
updateDisplay();
updateTomatoIcons();