/* ==========================================================================
   CHRONOFLOW TIMER ENGINE
   High-Precision Stopwatch, Statistics, and Storage Logic
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // --- DOM Selection ---
  const engineContainer = document.getElementById('engineContainer');
  const progressRingBar = document.getElementById('progressRingBar');
  
  // Timer digits
  const hoursDisplay = document.getElementById('hours');
  const minutesDisplay = document.getElementById('minutes');
  const secondsDisplay = document.getElementById('seconds');
  const msDisplay = document.getElementById('milliseconds');
  const dialStatus = document.getElementById('dialStatus');
  
  // Buttons
  const startBtn = document.getElementById('startBtn');
  const pauseBtn = document.getElementById('pauseBtn');
  const resetBtn = document.getElementById('resetBtn');
  const lapBtn = document.getElementById('lapBtn');
  const exportBtn = document.getElementById('exportBtn');
  const themeToggleBtn = document.getElementById('themeToggleBtn');
  
  // Stats
  const statTotalLaps = document.getElementById('statTotalLaps');
  const statBestLap = document.getElementById('statBestLap');
  const statWorstLap = document.getElementById('statWorstLap');
  const statAvgLap = document.getElementById('statAvgLap');
  const bestLapCard = document.getElementById('bestLapCard');
  const worstLapCard = document.getElementById('worstLapCard');
  
  // Laps table
  const lapsTableWrapper = document.getElementById('lapsTableWrapper');
  const emptyState = document.getElementById('emptyState');
  const lapsTable = document.getElementById('lapsTable');
  const lapsList = document.getElementById('lapsList');

  // --- Engine State ---
  let isRunning = false;
  let startTime = 0;
  let elapsedTime = 0; // Cumulative time in milliseconds
  let intervalId = null;
  let laps = [];

  // --- Theme Setup ---
  let activeTheme = document.documentElement.classList.contains('light') ? 'light' : 'dark';

  // --- Circular Progress Constants ---
  // Dynamically calculate circumference based on SVG element radius
  let radius = progressRingBar.r.baseVal.value;
  let circumference = 2 * Math.PI * radius;
  
  // Setup SVG styles
  progressRingBar.style.strokeDasharray = `${circumference} ${circumference}`;
  progressRingBar.style.strokeDashoffset = circumference;

  // Handle screen resize to re-evaluate the radius for responsive layouts
  window.addEventListener('resize', () => {
    radius = progressRingBar.r.baseVal.value;
    circumference = 2 * Math.PI * radius;
    progressRingBar.style.strokeDasharray = `${circumference} ${circumference}`;
    updateProgressRing();
  });

  // --- Initialization ---
  loadFromLocalStorage();
  updateControlsState();
  updateStats();
  renderLapsTable();
  displayTime(elapsedTime);
  updateProgressRing();

  // --- Event Listeners ---
  startBtn.addEventListener('click', startTimer);
  pauseBtn.addEventListener('click', pauseTimer);
  resetBtn.addEventListener('click', resetTimer);
  lapBtn.addEventListener('click', recordLap);
  exportBtn.addEventListener('click', exportLaps);
  themeToggleBtn.addEventListener('click', toggleTheme);

  // Save current runtime if browser is closed/reloaded while stopwatch is running
  window.addEventListener('beforeunload', () => {
    if (isRunning) {
      elapsedTime = Date.now() - startTime;
    }
    saveToLocalStorage();
  });

  // Keyboard Shortcuts
  document.addEventListener('keydown', (e) => {
    // Focus safety: do not trigger shortcuts if user is typing in a form input (if any)
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

    if (e.code === 'Space') {
      e.preventDefault(); // Prevent page scrolling
      if (isRunning) {
        pauseTimer();
      } else {
        startTimer();
      }
    } else if (e.code === 'KeyL') {
      if (isRunning) {
        recordLap();
      }
    } else if (e.code === 'KeyR') {
      if (!isRunning && elapsedTime > 0) {
        resetTimer();
      }
    }
  });

  // --- Stopwatch Core Logic ---
  
  function startTimer() {
    if (isRunning) return; // Prevent double-triggering
    
    isRunning = true;
    startTime = Date.now() - elapsedTime;
    
    // Set ticking speed to roughly 10ms for smooth millisecond transition
    intervalId = setInterval(tick, 10);
    
    // UI Visual States
    engineContainer.classList.add('running');
    engineContainer.classList.remove('paused');
    dialStatus.textContent = "RUNNING";
    
    updateControlsState();
  }

  function pauseTimer() {
    if (!isRunning) return;
    
    isRunning = false;
    clearInterval(intervalId);
    intervalId = null;
    
    // Save final elapsed time snapshot
    elapsedTime = Date.now() - startTime;
    
    // UI Visual States
    engineContainer.classList.remove('running');
    engineContainer.classList.add('paused');
    dialStatus.textContent = "PAUSED";
    
    saveToLocalStorage();
    updateControlsState();
  }

  function resetTimer() {
    // Stop any active processes
    isRunning = false;
    if (intervalId) {
      clearInterval(intervalId);
      intervalId = null;
    }
    
    // Clear state
    elapsedTime = 0;
    startTime = 0;
    laps = [];
    
    // UI Visual States
    engineContainer.classList.remove('running', 'paused');
    dialStatus.textContent = "READY";
    
    // Clear local storage metrics
    localStorage.removeItem('chronoElapsedTime');
    localStorage.removeItem('chronoLaps');
    
    // Update elements
    displayTime(0);
    updateProgressRing();
    updateControlsState();
    updateStats();
    renderLapsTable();
  }

  function tick() {
    const currentMs = Date.now() - startTime;
    elapsedTime = currentMs;
    displayTime(currentMs);
    updateProgressRing();
  }

  // --- UI Formatting and Rendering ---

  function displayTime(ms) {
    const time = formatTime(ms);
    hoursDisplay.textContent = time.hStr;
    minutesDisplay.textContent = time.mStr;
    secondsDisplay.textContent = time.sStr;
    msDisplay.textContent = time.msStr;
  }

  function formatTime(ms) {
    const hours = Math.floor(ms / 3600000);
    const minutes = Math.floor((ms % 3600000) / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    const milliseconds = ms % 1000;

    const hStr = String(hours).padStart(2, '0');
    const mStr = String(minutes).padStart(2, '0');
    const sStr = String(seconds).padStart(2, '0');
    const msStr = String(milliseconds).padStart(3, '0');

    return { hStr, mStr, sStr, msStr, formatted: `${hStr}:${mStr}:${sStr}.${msStr}` };
  }

  function updateProgressRing() {
    if (elapsedTime === 0) {
      progressRingBar.style.strokeDashoffset = circumference;
      return;
    }
    
    // The ring fills up based on the progress of the current second (0ms to 999ms)
    const msInSecond = elapsedTime % 1000;
    const progressPercent = msInSecond / 1000;
    
    // Calculate offset (fills clockwise)
    const offset = circumference - (progressPercent * circumference);
    progressRingBar.style.strokeDashoffset = offset;
  }

  function updateControlsState() {
    if (isRunning) {
      startBtn.classList.add('hidden');
      pauseBtn.classList.remove('hidden');
      
      resetBtn.disabled = true;
      lapBtn.disabled = false;
    } else {
      pauseBtn.classList.add('hidden');
      startBtn.classList.remove('hidden');
      
      // If stopwatch has time recorded, reset is enabled
      resetBtn.disabled = elapsedTime === 0;
      lapBtn.disabled = true;
    }
    
    // Export only works if laps are recorded
    exportBtn.disabled = laps.length === 0;
  }

  // --- Laps Recording & Stats ---

  function recordLap() {
    if (!isRunning) return;
    
    const overallTime = elapsedTime;
    let lapTime;
    
    if (laps.length === 0) {
      lapTime = overallTime;
    } else {
      // Current lap time is total elapsed minus previous lap's overall time
      const prevOverall = laps[laps.length - 1].overallTime;
      lapTime = overallTime - prevOverall;
    }
    
    const lapId = laps.length + 1;
    laps.push({
      id: lapId,
      lapTime: lapTime,
      overallTime: overallTime
    });
    
    saveToLocalStorage();
    updateStats();
    renderLapsTable();
    
    // Micro scroll to the bottom of the lap table wrapper so user sees the new lap
    setTimeout(() => {
      lapsTableWrapper.scrollTop = lapsTableWrapper.scrollHeight;
    }, 50);
  }

  function updateStats() {
    const totalCount = laps.length;
    statTotalLaps.textContent = totalCount;
    
    // Reset highlights
    bestLapCard.classList.remove('stat-highlight-best');
    worstLapCard.classList.remove('stat-highlight-worst');
    
    if (totalCount === 0) {
      statBestLap.textContent = '--:--:--.--';
      statWorstLap.textContent = '--:--:--.--';
      statAvgLap.textContent = '--:--:--.--';
      return;
    }
    
    let minLap = laps[0].lapTime;
    let maxLap = laps[0].lapTime;
    let totalLapSum = 0;
    
    laps.forEach(lap => {
      if (lap.lapTime < minLap) minLap = lap.lapTime;
      if (lap.lapTime > maxLap) maxLap = lap.lapTime;
      totalLapSum += lap.lapTime;
    });
    
    const avgLapTime = Math.round(totalLapSum / totalCount);
    
    statBestLap.textContent = formatTime(minLap).formatted;
    statWorstLap.textContent = formatTime(maxLap).formatted;
    statAvgLap.textContent = formatTime(avgLapTime).formatted;
    
    // Highlight stats cards if we have multiple laps
    if (totalCount > 1) {
      bestLapCard.classList.add('stat-highlight-best');
      worstLapCard.classList.add('stat-highlight-worst');
    }
  }

  function renderLapsTable() {
    lapsList.innerHTML = '';
    
    if (laps.length === 0) {
      emptyState.classList.remove('hidden');
      lapsTable.classList.add('hidden');
      return;
    }
    
    emptyState.classList.add('hidden');
    lapsTable.classList.remove('hidden');
    
    // Find min and max lap times to highlight rows
    let minLapVal = laps[0].lapTime;
    let maxLapVal = laps[0].lapTime;
    
    if (laps.length > 1) {
      laps.forEach(l => {
        if (l.lapTime < minLapVal) minLapVal = l.lapTime;
        if (l.lapTime > maxLapVal) maxLapVal = l.lapTime;
      });
    }
    
    laps.forEach((lap, index) => {
      const row = document.createElement('tr');
      
      // Calculate Variance (Split difference compared to previous lap)
      let varianceText = '--';
      let varianceClass = '';
      
      if (index > 0) {
        const diff = lap.lapTime - laps[index - 1].lapTime;
        const diffSeconds = (diff / 1000).toFixed(3);
        
        if (diff > 0) {
          varianceText = `+${diffSeconds}s`;
          varianceClass = 'text-red';
        } else if (diff < 0) {
          varianceText = `${diffSeconds}s`; // Neg sign comes naturally
          varianceClass = 'text-green';
        } else {
          varianceText = '0.000s';
        }
      }
      
      // Determine if row is best or worst
      if (laps.length > 1) {
        if (lap.lapTime === minLapVal) {
          row.classList.add('lap-row-best');
        } else if (lap.lapTime === maxLapVal) {
          row.classList.add('lap-row-worst');
        }
      }
      
      row.innerHTML = `
        <td class="lap-num">Lap ${lap.id}</td>
        <td class="lap-time-value">${formatTime(lap.lapTime).formatted}</td>
        <td class="lap-time-value">${formatTime(lap.overallTime).formatted}</td>
        <td class="lap-variance ${varianceClass}">${varianceText}</td>
      `;
      
      lapsList.appendChild(row);
    });
  }

  // --- Export File Blob Logic ---

  function exportLaps() {
    if (laps.length === 0) return;
    
    const formattedDate = new Date().toLocaleString();
    let fileText = `==================================================\n`;
    fileText += `              CHRONOFLOW LAP RECORDS\n`;
    fileText += `==================================================\n`;
    fileText += `Export Date    : ${formattedDate}\n`;
    fileText += `Total Laps     : ${laps.length}\n`;
    fileText += `Total Duration : ${formatTime(elapsedTime).formatted}\n\n`;
    
    // Performance Statistics
    let minLap = laps[0];
    let maxLap = laps[0];
    let totalLapSum = 0;
    
    laps.forEach(lap => {
      if (lap.lapTime < minLap.lapTime) minLap = lap;
      if (lap.lapTime > maxLap.lapTime) maxLap = lap;
      totalLapSum += lap.lapTime;
    });
    const avgLapTime = Math.round(totalLapSum / laps.length);
    
    fileText += `--------------------------------------------------\n`;
    fileText += `PERFORMANCE STATISTICS\n`;
    fileText += `--------------------------------------------------\n`;
    fileText += `Best Lap     : ${formatTime(minLap.lapTime).formatted} (Lap #${minLap.id})\n`;
    fileText += `Worst Lap    : ${formatTime(maxLap.lapTime).formatted} (Lap #${maxLap.id})\n`;
    fileText += `Average Lap  : ${formatTime(avgLapTime).formatted}\n\n`;
    
    // Lap Logs
    fileText += `--------------------------------------------------\n`;
    fileText += `LAP HISTORY LOG\n`;
    fileText += `--------------------------------------------------\n`;
    
    laps.forEach((lap, index) => {
      let varianceText = '--';
      if (index > 0) {
        const diff = lap.lapTime - laps[index - 1].lapTime;
        const diffSec = (diff / 1000).toFixed(3);
        varianceText = diff > 0 ? `+${diffSec}s` : `${diffSec}s`;
      }
      fileText += `Lap ${String(lap.id).padStart(2, ' ')} | Split: ${formatTime(lap.lapTime).formatted} | Overall: ${formatTime(lap.overallTime).formatted} | Variance: ${varianceText}\n`;
    });
    
    fileText += `\n==================================================\n`;
    fileText += `Generated via ChronoFlow Stopwatch\n`;
    
    // Create download element
    const blob = new Blob([fileText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `chronoflow_lap_records_${new Date().toISOString().slice(0,10)}.txt`;
    
    document.body.appendChild(a);
    a.click();
    
    // Clean up
    setTimeout(() => {
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    }, 0);
  }

  // --- Theme Toggle Logic ---

  function toggleTheme() {
    if (activeTheme === 'dark') {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
      activeTheme = 'light';
    } else {
      document.documentElement.classList.remove('light');
      document.documentElement.classList.add('dark');
      activeTheme = 'dark';
    }
    localStorage.setItem('chronoTheme', activeTheme);
  }

  // --- Local Storage Management ---

  function saveToLocalStorage() {
    localStorage.setItem('chronoElapsedTime', elapsedTime);
    localStorage.setItem('chronoLaps', JSON.stringify(laps));
  }

  function loadFromLocalStorage() {
    const savedLaps = localStorage.getItem('chronoLaps');
    const savedElapsedTime = localStorage.getItem('chronoElapsedTime');
    
    if (savedLaps) {
      try {
        laps = JSON.parse(savedLaps);
      } catch (e) {
        laps = [];
      }
    }
    
    if (savedElapsedTime) {
      elapsedTime = parseFloat(savedElapsedTime);
    }
  }
});
