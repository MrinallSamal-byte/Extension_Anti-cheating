# ✅ Testing Checklist

Use this checklist to verify the extension works correctly.

## Pre-Installation Tests

- [ ] All files present in folder
- [ ] No syntax errors in JSON files
- [ ] SVG icons display correctly

## Installation Tests

- [ ] Extension loads without errors in `chrome://extensions/`
- [ ] No red error messages
- [ ] Extension icon appears in toolbar
- [ ] "Exam Lockdown Mode" name displays correctly

## Popup Interface Tests

- [ ] Clicking icon opens popup
- [ ] Popup displays correctly (no layout issues)
- [ ] Timer input accepts numbers
- [ ] Timer input validates range (1-300)
- [ ] "Start Exam Mode" button is clickable
- [ ] "Emergency Stop" button is disabled initially

## Fullscreen Tests

### Basic Fullscreen
- [ ] Clicking "Start Exam" enters fullscreen
- [ ] Page goes fullscreen immediately
- [ ] Browser UI is hidden
- [ ] Website content fills screen

### Fullscreen Exit Prevention
- [ ] Pressing F11 → Blocked + Warning appears
- [ ] Pressing Escape → Blocked + Warning appears
- [ ] Double-clicking page edge → Warning appears
- [ ] Forced back to fullscreen automatically

## Keyboard Blocking Tests

Test each blocked shortcut:
- [ ] Ctrl+T (New tab) → Blocked + Warning
- [ ] Ctrl+W (Close tab) → Blocked + Warning
- [ ] Ctrl+Tab (Next tab) → Blocked + Warning
- [ ] Ctrl+Shift+Tab (Previous tab) → Blocked + Warning
- [ ] Ctrl+N (New window) → Blocked + Warning
- [ ] Alt+F4 (Close window) → May work (OS-level)
- [ ] Ctrl+D (Bookmark) → Blocked + Warning
- [ ] Ctrl+H (History) → Blocked + Warning

## Warning System Tests

### Warning Overlay
- [ ] Red overlay appears on violation
- [ ] Covers entire screen
- [ ] Warning message displays clearly
- [ ] Violation count shows correctly
- [ ] 10-second countdown displays
- [ ] Overlay disappears after 10 seconds

### Sound Alert
- [ ] Beep sound plays on violation
- [ ] Sound is audible (not silent)
- [ ] Sound has pulsing effect
- [ ] Sound lasts approximately 10 seconds
- [ ] Sound stops after 10 seconds
- [ ] Can play multiple sounds (if multiple violations)

## Tab Switching Tests

- [ ] Attempting to switch tabs triggers warning
- [ ] Forced back to exam tab
- [ ] Tab switching is logged

## Window Focus Tests

- [ ] Clicking outside Chrome triggers warning
- [ ] Alt+Tab detection works (partial)
- [ ] Window regains focus automatically
- [ ] Focus loss is logged

## Timer Tests

### Timer Display
- [ ] Timer counts down in popup
- [ ] Time format is HH:MM:SS
- [ ] Updates every second
- [ ] Accurate countdown

### Timer Expiration
- [ ] Timer reaches 00:00:00
- [ ] Fullscreen exits automatically
- [ ] Success notification appears
- [ ] "Time's up" message shows
- [ ] Can close/minimize after expiration

## Emergency Stop Tests

- [ ] "Emergency Stop" button enables during exam
- [ ] Clicking shows confirmation dialog
- [ ] Confirming stops exam immediately
- [ ] Fullscreen exits
- [ ] Logged as emergency stop
- [ ] Timer stops counting

## Logging Tests

Open Chrome DevTools (F12) → Application → Storage → Local Storage:

### examLogs
- [ ] Exam start logged
- [ ] Violations logged with timestamps
- [ ] Exam end logged
- [ ] URL included in logs
- [ ] Event types are correct

### violations
- [ ] Each violation recorded
- [ ] Type specified (fullscreen_exit, keyboard_shortcut, etc.)
- [ ] Count increments correctly
- [ ] Timestamp included

### backgroundLogs
- [ ] Tab events logged
- [ ] Window events logged
- [ ] Extension lifecycle events logged

## Multi-Tab Scenarios

- [ ] Starting exam in Tab A
- [ ] Opening new tab → Forced back to Tab A
- [ ] Switching to existing tab → Forced back to Tab A
- [ ] Closing exam tab → Exam ends (logged)

## Edge Cases

- [ ] Starting exam with 1-minute duration
- [ ] Starting exam with 300-minute duration (5 hours)
- [ ] Multiple violations in quick succession
- [ ] Pausing video/audio during exam (should continue)
- [ ] Navigating within same tab (should maintain fullscreen)
- [ ] Browser window resize (should maintain fullscreen)

## Performance Tests

- [ ] No significant CPU usage spike
- [ ] No memory leaks during long exams
- [ ] Smooth animations
- [ ] No lag when typing/scrolling
- [ ] Sound doesn't stutter

## Error Handling Tests

- [ ] Invalid timer input (0, -1, 301, text) → Shows error
- [ ] Extension reload during exam → Graceful recovery
- [ ] Content script not loaded → Proper error message
- [ ] Audio context blocked → Fallback (no crash)

## Browser Compatibility

Test on different Chrome versions:
- [ ] Chrome 120+ (Latest)
- [ ] Chrome 115+ (Slightly older)
- [ ] Chromium-based (Edge, Brave) - Optional

## Real-World Scenario Tests

### HackerRank Test
- [ ] Navigate to HackerRank challenge
- [ ] Start 30-minute exam
- [ ] Work on problem
- [ ] Attempt to exit → Warning works
- [ ] Complete within time
- [ ] Timer expires correctly

### Practice Coding Platform
- [ ] LeetCode/CodeChef/Codeforces
- [ ] Set appropriate duration
- [ ] Test while coding
- [ ] Verify no interference with code editor
- [ ] Timer and monitoring work

## Final Verification

- [ ] Extension doesn't break any websites
- [ ] All features work as documented
- [ ] No console errors
- [ ] Logs are clean and readable
- [ ] Extension icon displays correctly
- [ ] Popup closes properly after starting
- [ ] Can be disabled/removed cleanly

## Security & Privacy Checks

- [ ] No data sent to external servers
- [ ] Logs stored locally only
- [ ] No unnecessary permissions requested
- [ ] User consent required to activate
- [ ] Transparent about functionality

---

## Test Results

**Date Tested**: _______________

**Chrome Version**: _______________

**OS**: _______________

**Overall Status**: ⬜ PASS | ⬜ FAIL

**Notes**:
```
[Write any issues, bugs, or observations here]
```

---

## Common Issues & Solutions

**Issue**: Warning doesn't appear
- Check console for errors
- Verify content.js is loaded
- Try refreshing page

**Issue**: Sound doesn't play
- Check system volume
- Allow autoplay in Chrome settings
- Test on different website

**Issue**: Can't exit fullscreen after timer
- Press F11 twice
- Reload extension
- Check for stuck state in storage

**Issue**: Extension won't load
- Check manifest.json syntax
- Verify all files present
- Look for error in extensions page

---

**Testing Complete!** ✅

If all tests pass, the extension is ready for use! 🎉
