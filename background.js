// background.js - Service worker for tab monitoring and refocusing

let examActiveTabId = null;
let examActive = false;

// Listen for messages from content script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'violation') {
    handleViolation(sender.tab.id, request.type, request.count);
  }
  return true;
});

// Listen for tab activation changes
chrome.tabs.onActivated.addListener((activeInfo) => {
  if (examActive && examActiveTabId && activeInfo.tabId !== examActiveTabId) {
    // User tried to switch to another tab during exam
    console.log('Tab switch detected during exam');
    
    // Try to switch back to exam tab
    chrome.tabs.update(examActiveTabId, { active: true }, () => {
      if (chrome.runtime.lastError) {
        console.error('Could not switch back to exam tab:', chrome.runtime.lastError);
      }
    });
  }
});

// Listen for window focus changes
chrome.windows.onFocusChanged.addListener((windowId) => {
  if (examActive && examActiveTabId && windowId === chrome.windows.WINDOW_ID_NONE) {
    // Window lost focus during exam
    console.log('Window focus lost during exam');
    
    // Try to refocus the exam tab
    chrome.tabs.get(examActiveTabId, (tab) => {
      if (!chrome.runtime.lastError && tab) {
        chrome.windows.update(tab.windowId, { focused: true });
      }
    });
  }
});

// Listen for tab closure attempts
chrome.tabs.onRemoved.addListener((tabId, removeInfo) => {
  if (examActive && tabId === examActiveTabId) {
    console.log('Exam tab was closed');
    examActive = false;
    examActiveTabId = null;
    
    // Log the closure
    logEvent('exam_tab_closed', { tabId, removeInfo });
  }
});

// Handle violations reported by content script
function handleViolation(tabId, type, count) {
  console.log(`Violation detected on tab ${tabId}: ${type} (count: ${count})`);
  
  // Store violation in storage
  chrome.storage.local.get(['violations'], (result) => {
    const violations = result.violations || [];
    violations.push({
      timestamp: new Date().toISOString(),
      tabId,
      type,
      count
    });
    
    chrome.storage.local.set({ violations });
  });
  
  // If too many violations, could implement additional actions here
  if (count >= 5) {
    console.warn('High violation count detected:', count);
  }
}

// Log events to storage
function logEvent(eventType, data) {
  chrome.storage.local.get(['backgroundLogs'], (result) => {
    const logs = result.backgroundLogs || [];
    logs.push({
      timestamp: new Date().toISOString(),
      type: eventType,
      data
    });
    
    // Keep only last 50 logs
    if (logs.length > 50) {
      logs.shift();
    }
    
    chrome.storage.local.set({ backgroundLogs: logs });
  });
}

// Listen for exam start/stop from content script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'examStarted') {
    examActive = true;
    examActiveTabId = sender.tab.id;
    console.log('Exam started on tab:', examActiveTabId);
  } else if (request.action === 'examEnded') {
    examActive = false;
    examActiveTabId = null;
    console.log('Exam ended');
  }
});

console.log('Exam Lockdown Extension background script loaded');
