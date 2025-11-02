# 🔒 Exam Lockdown Mode - Chrome Extension

A Chrome Extension (Manifest V3) that locks your browser tab in fullscreen mode during exams to help you stay focused and prevent accidental distractions.

## ⚠️ Important Disclaimer

This extension is designed as a **self-monitoring tool** for students who want to maintain focus during online exams. It is:

- ✅ **Consent-based**: Only activates when you explicitly click "Start Exam"
- ✅ **Transparent**: All actions are logged for your review
- ✅ **Educational**: Helps build self-discipline and exam focus
- ⚠️ **Not foolproof**: Should not be relied upon as the sole anti-cheating measure
- ⚠️ **For personal use**: Best used for practice tests and self-administered exams

**Note**: This extension cannot prevent all methods of exiting fullscreen or switching applications. Use responsibly and ethically.

## 🎯 Features

### Core Functionality
1. **Fullscreen Lock**: Automatically enters and maintains fullscreen mode during exam
2. **Timer-Based**: Set custom exam duration (1-300 minutes)
3. **Keyboard Blocking**: Disables common shortcuts that could interrupt the exam:
   - F11 (Fullscreen toggle)
   - Escape (Exit fullscreen)
   - Ctrl+T (New tab)
   - Ctrl+W (Close tab)
   - Ctrl+Tab (Switch tabs)
   - Alt+Tab (Switch windows)
   - And more...

4. **Violation Detection & Alerts**:
   - Detects fullscreen exit attempts
   - Monitors tab switching
   - Tracks window focus loss
   - Logs all violation attempts

5. **Warning System**:
   - Full-screen red warning overlay
   - 10-second countdown display
   - Audible beep alert (pulsing tone)
   - Violation counter
   - All events logged to storage

6. **Automatic Timer**:
   - Countdown timer display in popup
   - Auto-exits fullscreen when time expires
   - Success notification on completion

## 📁 Files Structure

```
exam-lockdown-extension/
├── manifest.json          # Extension configuration (Manifest V3)
├── popup.html            # Extension popup interface
├── popup.js              # Popup logic and timer management
├── content.js            # Main lockdown logic, monitoring, and alerts
├── background.js         # Tab monitoring and refocusing
├── icon16.svg            # Extension icon (16x16)
├── icon48.svg            # Extension icon (48x48)
├── icon128.svg           # Extension icon (128x128)
└── README.md             # This file
```

## 🚀 Installation Instructions

### Step 1: Download the Extension Files
All files are already created in:
```
C:\AllinOneWebsite\anticheating for Hackerrank\exam-lockdown-extension\
```

### Step 2: Open Chrome Extensions Page
1. Open Google Chrome
2. Navigate to: `chrome://extensions/`
3. Or click: Menu (⋮) → Extensions → Manage Extensions

### Step 3: Enable Developer Mode
- Toggle the **"Developer mode"** switch in the top-right corner

### Step 4: Load the Extension
1. Click **"Load unpacked"** button
2. Navigate to: `C:\AllinOneWebsite\anticheating for Hackerrank\exam-lockdown-extension\`
3. Select the folder and click **"Select Folder"**

### Step 5: Verify Installation
- You should see "Exam Lockdown Mode" in your extensions list
- A lock icon (🔒) should appear in your Chrome toolbar
- Status should show "Enabled"

## 📖 How to Use

### Starting an Exam

1. **Navigate to your exam page** (e.g., HackerRank, LeetCode, etc.)

2. **Click the extension icon** in your toolbar

3. **Set exam duration**:
   - Enter time in minutes (1-300)
   - Default is 60 minutes

4. **Click "Start Exam Mode"**:
   - Tab will enter fullscreen immediately
   - Timer starts counting down
   - Monitoring begins

5. **Focus on your exam**:
   - Stay in fullscreen mode
   - Don't switch tabs or windows
   - Complete your work within the time limit

### During the Exam

**If you try to:**
- Exit fullscreen → Forced back + warning
- Press blocked shortcuts → Blocked + warning
- Switch tabs → Forced back + warning
- Switch windows → Forced back + warning

**Each violation triggers:**
- 🚨 Full-screen red warning overlay
- 🔊 10-second beep sound
- 📝 Logged to storage
- ⏱️ 10-second countdown display

### Ending the Exam

**Automatic end** (recommended):
- Timer expires naturally
- Fullscreen exits automatically
- Success notification appears
- You can close/minimize freely

**Emergency stop**:
- Click extension icon
- Click "Emergency Stop" button
- Confirm the action
- Logged as early exit

## 🧪 Testing the Extension

### Safe Testing Method

1. **Use a practice page first** (not a real exam):
   ```
   https://example.com
   ```

2. **Set a short timer** (1-2 minutes) for testing

3. **Try these actions** to test monitoring:
   - Press F11 → Should block and warn
   - Press Escape → Should block and warn
   - Press Ctrl+T → Should block and warn
   - Click outside browser → Should warn about focus loss

4. **Verify**:
   - ✅ Warning overlay appears
   - ✅ Beep sound plays
   - ✅ Forced back to fullscreen
   - ✅ Timer continues counting

5. **Wait for timer to expire** or use Emergency Stop

### Testing Checklist

- [ ] Extension loads without errors
- [ ] Popup displays correctly
- [ ] Timer input accepts values
- [ ] "Start Exam" enters fullscreen
- [ ] Keyboard shortcuts are blocked
- [ ] Warning overlay appears on violations
- [ ] Sound alert plays for 10 seconds
- [ ] Timer expires and exits fullscreen
- [ ] Emergency stop works
- [ ] Logs are saved to storage

## 📊 Viewing Logs

To view violation logs:

1. Right-click extension icon → "Inspect popup"
2. Go to "Application" tab → "Storage" → "Local Storage"
3. Look for:
   - `examLogs`: All exam events
   - `violations`: Violation attempts
   - `backgroundLogs`: Background events

## 🔧 Troubleshooting

### Extension won't load
- Check all files are present
- Verify manifest.json syntax
- Check Chrome console for errors

### Fullscreen doesn't work
- Some websites block fullscreen API
- Try on a different website
- Check browser permissions

### Sound doesn't play
- Check browser sound permissions
- Unmute your system audio
- Some sites block Web Audio API

### Shortcuts still work
- Some shortcuts are OS-level (can't block)
- Alt+Tab is partially blockable
- Extension does its best within Chrome's limits

### Timer doesn't start
- Click extension icon again
- Check console for errors
- Reload the extension

## ⚖️ Ethical Use Guidelines

### ✅ Appropriate Uses:
- Personal study sessions
- Practice exams
- Self-administered tests
- Building focus habits
- Time management training

### ❌ Inappropriate Uses:
- Bypassing official proctoring systems
- Replacing authorized exam software
- Claiming it provides complete security
- Using without instructor permission (if required)

## 🔐 Privacy & Security

- **No data sent externally**: All logs stored locally
- **No tracking**: No analytics or monitoring services
- **No permissions abuse**: Only uses necessary permissions
- **Open source**: All code is visible and reviewable
- **User consent**: Only activates when you start it

## 🛠️ Technical Details

### Chrome APIs Used:
- **chrome.tabs**: Tab management and monitoring
- **chrome.storage**: Local data persistence
- **chrome.runtime**: Message passing between scripts
- **chrome.windows**: Window focus detection

### Web APIs Used:
- **Fullscreen API**: Entering/exiting fullscreen
- **Web Audio API**: Generating beep sounds
- **Keyboard Events**: Detecting and blocking shortcuts
- **Visibility API**: Detecting tab switches

### Browser Limitations:
- Cannot block all OS-level shortcuts
- Cannot prevent force-quit of browser
- Cannot detect screen recording software
- Cannot prevent virtual machines
- Cannot block external monitors

## 🐛 Known Limitations

1. **Alt+Tab**: Partially blockable (OS-dependent)
2. **Task Manager**: Cannot prevent closing Chrome
3. **Multiple Monitors**: Cannot detect secondary displays
4. **VM/Remote Desktop**: Cannot detect virtualization
5. **Screen Recording**: Cannot detect recording software

## 📝 License

This extension is provided as-is for educational purposes. Use responsibly and ethically.

## 🤝 Support

For issues or questions:
1. Check the troubleshooting section
2. Review Chrome extension documentation
3. Check browser console for errors

## 🔄 Version History

**v1.0** (Current)
- Initial release
- Fullscreen locking
- Keyboard shortcut blocking
- Violation detection and alerts
- Timer-based exam mode
- Logging system

---

**Remember**: This tool is meant to help you focus, not to replace official proctoring systems. Always follow your institution's exam policies and guidelines.

🎓 **Good luck with your exams!**
