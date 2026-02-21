// popup.js - Handles the popup interface and sends commands to content script

const startBtn = document.getElementById('startBtn');
const stopBtn = document.getElementById('stopBtn');
const durationInput = document.getElementById('duration');
const statusDiv = document.getElementById('status');
const timerDisplay = document.getElementById('timerDisplay');

let countdownInterval;

// Check current exam status on popup load
chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
  if (tabs[0]) {
    chrome.tabs.sendMessage(tabs[0].id, { action: 'getStatus' }, (response) => {
      if (chrome.runtime.lastError) {
        // Content script might not be loaded yet
        return;
      }
      if (response && response.active) {
        updateUIForActiveExam(response.remainingTime);
      }
    });
  }
});

// Start exam button click
startBtn.addEventListener('click', async () => {
  const duration = parseInt(durationInput.value);
  
  if (!duration || duration < 1 || duration > 300) {
    statusDiv.textContent = '⚠️ Please enter a valid duration (1-300 minutes)';
    statusDiv.style.background = 'rgba(244, 67, 54, 0.3)';
    return;
  }

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  
  if (!tab) {
    statusDiv.textContent = '❌ Error: Could not access current tab';
    return;
  }

  // Send message to content script to start exam mode
  chrome.tabs.sendMessage(tab.id, {
    action: 'startExam',
    duration: duration * 60 // Convert to seconds
  }, (response) => {
    if (chrome.runtime.lastError) {
      statusDiv.textContent = '❌ Error: ' + chrome.runtime.lastError.message;
      statusDiv.style.background = 'rgba(244, 67, 54, 0.3)';
      return;
    }

    if (response && response.success) {
      updateUIForActiveExam(duration * 60);
      // Close popup after starting
      setTimeout(() => window.close(), 1000);
    } else {
      statusDiv.textContent = '❌ Failed to start exam mode';
      statusDiv.style.background = 'rgba(244, 67, 54, 0.3)';
    }
  });
});

// Emergency stop button
stopBtn.addEventListener('click', async () => {
  const confirmed = confirm('Are you sure you want to stop the exam? This will be logged as an early exit.');
  
  if (!confirmed) return;

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

  if (!tab) {
    statusDiv.textContent = '❌ Error: Could not access current tab';
    return;
  }

  chrome.tabs.sendMessage(tab.id, {
    action: 'stopExam',
    reason: 'emergency_stop'
  }, (response) => {
    if (response && response.success) {
      updateUIForInactive();
      setTimeout(() => window.close(), 500);
    }
  });
});

// Update UI for active exam
function updateUIForActiveExam(remainingSeconds) {
  startBtn.disabled = true;
  stopBtn.disabled = false;
  durationInput.disabled = true;
  statusDiv.classList.add('active');
  statusDiv.textContent = '✅ Exam Mode Active - Fullscreen Locked';
  timerDisplay.style.display = 'block';
  
  // Start countdown display
  updateTimerDisplay(remainingSeconds);
  countdownInterval = setInterval(() => {
    remainingSeconds--;
    if (remainingSeconds <= 0) {
      clearInterval(countdownInterval);
      updateUIForInactive();
    } else {
      updateTimerDisplay(remainingSeconds);
    }
  }, 1000);
}

// Update UI for inactive state
function updateUIForInactive() {
  startBtn.disabled = false;
  stopBtn.disabled = true;
  durationInput.disabled = false;
  statusDiv.classList.remove('active');
  statusDiv.textContent = 'Exam ended. You may now exit fullscreen.';
  statusDiv.style.background = 'rgba(76, 175, 80, 0.3)';
  timerDisplay.style.display = 'none';
  if (countdownInterval) {
    clearInterval(countdownInterval);
  }
}

// Format and display timer
function updateTimerDisplay(seconds) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  
  timerDisplay.textContent = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
