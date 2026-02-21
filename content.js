// content.js - Handles fullscreen lockdown, keyboard blocking, and violation detection

let examActive = false;
let examEndTime = null;
let fullscreenCheckInterval = null;
let audioContext = null;
let currentBeep = null;
let violationCount = 0;
let warningOverlay = null;

// Listen for messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'startExam') {
    startExamMode(request.duration);
    sendResponse({ success: true });
  } else if (request.action === 'stopExam') {
    stopExamMode(request.reason || 'manual_stop');
    sendResponse({ success: true });
  } else if (request.action === 'getStatus') {
    const remainingTime = examActive ? Math.max(0, Math.floor((examEndTime - Date.now()) / 1000)) : 0;
    sendResponse({ active: examActive, remainingTime });
  }
  return true;
});

// Start exam mode
function startExamMode(durationSeconds) {
  examActive = true;
  examEndTime = Date.now() + (durationSeconds * 1000);
  violationCount = 0;

  // Log exam start
  logEvent('exam_started', { duration: durationSeconds });

  // Notify background script so it can enforce tab/window monitoring
  chrome.runtime.sendMessage({ action: 'examStarted' });

  // Enter fullscreen
  enterFullscreen();

  // Start monitoring
  startMonitoring();

  // Set timer to end exam
  setTimeout(() => {
    if (examActive) {
      endExam();
    }
  }, durationSeconds * 1000);

  showNotification('🔒 Exam Mode Activated', 'Fullscreen is now locked. Good luck!', 'success');
}

// Stop exam mode (emergency)
function stopExamMode(reason) {
  logEvent('exam_stopped', { reason, violations: violationCount });
  endExam(true);
}

// End exam normally
function endExam(emergency = false) {
  examActive = false;
  examEndTime = null;

  // Notify background script so it stops tab/window monitoring
  chrome.runtime.sendMessage({ action: 'examEnded' });

  stopMonitoring();
  exitFullscreen();
  
  if (currentBeep) {
    stopBeepSound();
  }

  const message = emergency ? 
    '⚠️ Exam ended early' : 
    '✅ Time\'s up! You may now exit fullscreen.';
  
  showNotification('Exam Complete', message, emergency ? 'warning' : 'success', 5000);
  
  logEvent('exam_ended', { 
    emergency, 
    violations: violationCount 
  });
}

// Enter fullscreen
function enterFullscreen() {
  // Fullscreen API requires user gesture, so we need to handle this carefully
  const elem = document.documentElement;
  
  if (!elem) {
    setTimeout(enterFullscreen, 100);
    return;
  }
  
  if (elem.requestFullscreen) {
    elem.requestFullscreen().catch(err => {
      console.error('Fullscreen request failed:', err);
      // Only show error if it's not a user gesture issue
      if (!err.message.includes('user gesture')) {
        showNotification('Fullscreen Required', 'Please press F11 to enter fullscreen mode manually.', 'warning');
      }
    });
  } else {
    // Fallback for browsers that don't support requestFullscreen
    showNotification('Fullscreen Required', 'Please press F11 to enter fullscreen mode.', 'warning');
  }
}

// Exit fullscreen
function exitFullscreen() {
  if (document.exitFullscreen && document.fullscreenElement) {
    document.exitFullscreen().catch(err => {
      console.error('Exit fullscreen failed:', err);
    });
  }
}

// Start monitoring for violations
function startMonitoring() {
  // Monitor fullscreen changes
  document.addEventListener('fullscreenchange', handleFullscreenChange);
  document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
  document.addEventListener('mozfullscreenchange', handleFullscreenChange);
  
  // Block keyboard shortcuts
  document.addEventListener('keydown', blockKeyboardShortcuts, { capture: true });
  
  // Monitor visibility changes (tab switching)
  document.addEventListener('visibilitychange', handleVisibilityChange);
  
  // Monitor window blur (switching windows)
  window.addEventListener('blur', handleWindowBlur);
  
  // Periodic fullscreen check
  fullscreenCheckInterval = setInterval(checkFullscreenStatus, 1000);
  
  // Block context menu
  document.addEventListener('contextmenu', preventContextMenu);
}

// Stop monitoring
function stopMonitoring() {
  document.removeEventListener('fullscreenchange', handleFullscreenChange);
  document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
  document.removeEventListener('mozfullscreenchange', handleFullscreenChange);
  document.removeEventListener('keydown', blockKeyboardShortcuts, { capture: true });
  document.removeEventListener('visibilitychange', handleVisibilityChange);
  window.removeEventListener('blur', handleWindowBlur);
  document.removeEventListener('contextmenu', preventContextMenu);
  
  if (fullscreenCheckInterval) {
    clearInterval(fullscreenCheckInterval);
    fullscreenCheckInterval = null;
  }
}

// Handle fullscreen change
function handleFullscreenChange() {
  if (!examActive) return;
  
  const isFullscreen = !!(document.fullscreenElement || 
                           document.webkitFullscreenElement || 
                           document.mozFullScreenElement);
  
  if (!isFullscreen) {
    handleViolation('fullscreen_exit_attempt');
    // Force back to fullscreen
    setTimeout(enterFullscreen, 100);
  }
}

// Block keyboard shortcuts
function blockKeyboardShortcuts(e) {
  if (!examActive) return;
  
  const blockedKeys = [
    { key: 'F11' }, // Fullscreen toggle
    { key: 'Escape' }, // Exit fullscreen
    { key: 't', ctrl: true }, // New tab
    { key: 'w', ctrl: true }, // Close tab
    { key: 'Tab', ctrl: true }, // Switch tabs
    { key: 'Tab', alt: true }, // Switch windows
    { key: 'n', ctrl: true }, // New window
    { key: 'Tab', shift: true, ctrl: true }, // Previous tab
    { key: 'F4', alt: true }, // Close window
    { key: 'd', ctrl: true }, // Bookmark
    { key: 'h', ctrl: true }, // History
    { key: 'j', ctrl: true }, // Downloads
  ];
  
  const isBlocked = blockedKeys.some(blocked => {
    const keyMatch = e.key === blocked.key;
    const ctrlMatch = blocked.ctrl ? (e.ctrlKey || e.metaKey) : !e.ctrlKey && !e.metaKey;
    const altMatch = blocked.alt ? e.altKey : !e.altKey;
    const shiftMatch = blocked.shift ? e.shiftKey : !e.shiftKey;
    
    return keyMatch && ctrlMatch && altMatch && shiftMatch;
  });
  
  if (isBlocked) {
    e.preventDefault();
    e.stopPropagation();
    handleViolation('keyboard_shortcut_blocked', { key: e.key, ctrl: e.ctrlKey, alt: e.altKey });
    return false;
  }
}

// Handle visibility change (tab switching)
function handleVisibilityChange() {
  if (!examActive) return;
  
  if (document.hidden) {
    handleViolation('tab_switch_detected');
  }
}

// Handle window blur
function handleWindowBlur() {
  if (!examActive) return;
  
  handleViolation('window_focus_lost');
  
  // Try to regain focus
  setTimeout(() => {
    window.focus();
  }, 100);
}

// Prevent context menu
function preventContextMenu(e) {
  if (examActive) {
    e.preventDefault();
    return false;
  }
}

// Periodic fullscreen check
function checkFullscreenStatus() {
  if (!examActive) return;
  
  const isFullscreen = !!(document.fullscreenElement || 
                           document.webkitFullscreenElement || 
                           document.mozFullScreenElement);
  
  if (!isFullscreen) {
    enterFullscreen();
  }
}

// Handle violation
function handleViolation(type, data = {}) {
  violationCount++;
  
  logEvent('violation_detected', { 
    type, 
    data, 
    count: violationCount,
    timestamp: new Date().toISOString()
  });
  
  // Show warning
  showWarningOverlay(type);
  
  // Play alert sound for 10 seconds
  playBeepSound(10000);
  
  // Notify background script
  chrome.runtime.sendMessage({
    action: 'violation',
    type,
    count: violationCount
  });
}

// Show warning overlay
function showWarningOverlay(violationType) {
  // Wait for body to be available
  if (!document.body) {
    setTimeout(() => showWarningOverlay(violationType), 100);
    return;
  }
  
  // Remove existing overlay if present
  if (warningOverlay) {
    warningOverlay.remove();
  }
  
  const messages = {
    'fullscreen_exit_attempt': '⚠️ Fullscreen cannot be exited during the exam!',
    'keyboard_shortcut_blocked': '⚠️ Keyboard shortcuts are disabled during the exam!',
    'tab_switch_detected': '⚠️ Tab switching is not allowed during the exam!',
    'window_focus_lost': '⚠️ Stay focused on the exam window!',
  };
  
  const overlay = document.createElement('div');
  overlay.id = 'exam-warning-overlay';
  overlay.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(255, 0, 0, 0.9);
    color: white;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    z-index: 999999;
    font-family: Arial, sans-serif;
    animation: pulse 0.5s ease-in-out;
  `;
  
  const message = document.createElement('div');
  message.style.cssText = `
    font-size: 48px;
    font-weight: bold;
    text-align: center;
    padding: 20px;
    text-shadow: 2px 2px 4px rgba(0,0,0,0.5);
  `;
  message.textContent = messages[violationType] || '⚠️ Violation detected!';
  
  const subMessage = document.createElement('div');
  subMessage.style.cssText = `
    font-size: 24px;
    margin-top: 20px;
    text-align: center;
  `;
  subMessage.textContent = `Violation #${violationCount} - This has been logged`;
  
  const countdown = document.createElement('div');
  countdown.style.cssText = `
    font-size: 72px;
    margin-top: 30px;
    font-weight: bold;
  `;
  countdown.textContent = '10';
  
  overlay.appendChild(message);
  overlay.appendChild(subMessage);
  overlay.appendChild(countdown);
  document.body.appendChild(overlay);
  
  warningOverlay = overlay;
  
  // Countdown from 10 to 0
  let count = 10;
  const countdownInterval = setInterval(() => {
    count--;
    countdown.textContent = count;
    if (count <= 0) {
      clearInterval(countdownInterval);
      overlay.remove();
      warningOverlay = null;
    }
  }, 1000);
}

// Play beep sound
function playBeepSound(duration) {
  // Stop any existing beep
  if (currentBeep) {
    stopBeepSound();
  }
  
  try {
    // Create audio context
    audioContext = audioContext || new (window.AudioContext || window.webkitAudioContext)();
    
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.value = 800; // Frequency in Hz
    oscillator.type = 'sine';
    
    // Pulsing effect
    gainNode.gain.setValueAtTime(0, audioContext.currentTime);
    const pulseInterval = 0.2;
    const numPulses = Math.ceil(duration / 1000 / pulseInterval);
    
    for (let i = 0; i < numPulses; i++) {
      const time = audioContext.currentTime + (i * pulseInterval);
      gainNode.gain.linearRampToValueAtTime(0.3, time);
      gainNode.gain.linearRampToValueAtTime(0, time + pulseInterval / 2);
    }
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + duration / 1000);
    
    currentBeep = { oscillator, gainNode };
    
    // Auto cleanup
    setTimeout(() => {
      currentBeep = null;
    }, duration);
    
  } catch (error) {
    console.error('Audio playback error:', error);
  }
}

// Stop beep sound
function stopBeepSound() {
  if (currentBeep && currentBeep.oscillator) {
    try {
      currentBeep.oscillator.stop();
      currentBeep = null;
    } catch (error) {
      console.error('Error stopping sound:', error);
    }
  }
}

// Show notification
function showNotification(title, message, type = 'info', duration = 3000) {
  // Wait for body to be available
  if (!document.body) {
    setTimeout(() => showNotification(title, message, type, duration), 100);
    return;
  }
  
  const notification = document.createElement('div');
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: ${type === 'success' ? '#4CAF50' : type === 'warning' ? '#FF9800' : type === 'error' ? '#F44336' : '#2196F3'};
    color: white;
    padding: 20px 30px;
    border-radius: 10px;
    box-shadow: 0 4px 20px rgba(0,0,0,0.3);
    z-index: 999998;
    font-family: Arial, sans-serif;
    max-width: 400px;
    animation: slideIn 0.3s ease-out;
  `;
  
  const titleEl = document.createElement('div');
  titleEl.style.cssText = 'font-size: 18px; font-weight: bold; margin-bottom: 5px;';
  titleEl.textContent = title;
  const messageEl = document.createElement('div');
  messageEl.style.cssText = 'font-size: 14px;';
  messageEl.textContent = message;
  notification.appendChild(titleEl);
  notification.appendChild(messageEl);
  
  document.body.appendChild(notification);
  
  setTimeout(() => {
    notification.style.animation = 'slideOut 0.3s ease-in';
    setTimeout(() => notification.remove(), 300);
  }, duration);
}

// Log events to storage
function logEvent(eventType, data) {
  chrome.storage.local.get(['examLogs'], (result) => {
    const logs = result.examLogs || [];
    logs.push({
      timestamp: new Date().toISOString(),
      type: eventType,
      data,
      url: window.location.href
    });
    
    // Keep only last 100 logs
    if (logs.length > 100) {
      logs.shift();
    }
    
    chrome.storage.local.set({ examLogs: logs });
  });
}

// Add CSS animations when DOM is ready
function initializeStyles() {
  if (!document.head) {
    setTimeout(initializeStyles, 100);
    return;
  }
  
  const style = document.createElement('style');
  style.textContent = `
    @keyframes pulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.7; }
    }
    
    @keyframes slideIn {
      from {
        transform: translateX(400px);
        opacity: 0;
      }
      to {
        transform: translateX(0);
        opacity: 1;
      }
    }
    
    @keyframes slideOut {
      from {
        transform: translateX(0);
        opacity: 1;
      }
      to {
        transform: translateX(400px);
        opacity: 0;
      }
    }
  `;
  document.head.appendChild(style);
}

// Initialize styles when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeStyles);
} else {
  initializeStyles();
}
