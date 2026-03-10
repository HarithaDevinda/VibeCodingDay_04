document.addEventListener('DOMContentLoaded', () => {
    // Initialize Icons immediately
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }

    // Theme Toggle Logic
    const themeToggle = document.getElementById('theme-toggle');
    const body = document.body;

    const updateThemeIcon = (isDark) => {
        const themeIcon = themeToggle.querySelector('i');
        if (themeIcon && typeof lucide !== 'undefined') {
            themeIcon.setAttribute('data-lucide', isDark ? 'sun' : 'moon');
            lucide.createIcons();
        }
    };

    // Load saved theme
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
        body.classList.add('dark-theme');
        updateThemeIcon(true);
    }

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const isDark = body.classList.toggle('dark-theme');
            localStorage.setItem('theme', isDark ? 'dark' : 'light');
            updateThemeIcon(isDark);
        });
    }

    // Navigation and Tool Switching
    const navLinks = document.querySelectorAll('.nav-links a');
    const tools = {
        'nav-gpa': document.getElementById('gpa-tool'),
        'nav-timer': document.getElementById('timer-tool')
    };

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');
            
            Object.values(tools).forEach(t => t.style.display = 'none');
            const targetTool = tools[link.id];
            if (targetTool) {
                targetTool.style.display = 'block';
            }
        });
    });

    // GPA Calculator Logic
    const gpaRows = document.getElementById('gpa-rows');
    const addRowBtn = document.getElementById('add-row');
    const calculateGpaBtn = document.getElementById('calculate-gpa');
    const gpaResult = document.getElementById('gpa-result');

    const gradeMap = {
        'A': 4.0, 'A-': 3.7, 'B+': 3.3, 'B': 3.0, 'B-': 2.7, 'C+': 2.3, 'C': 2.0, 'F': 0.0
    };

    if (addRowBtn) {
        addRowBtn.addEventListener('click', () => {
            const row = document.createElement('div');
            row.className = 'gpa-row';
            row.innerHTML = `
                <input type="text" placeholder="e.g. Science" class="input-field">
                <input type="text" placeholder="A" class="input-field grade">
                <input type="text" value="3" class="input-field credits">
            `;
            gpaRows.appendChild(row);
        });
    }

    if (calculateGpaBtn) {
        calculateGpaBtn.addEventListener('click', () => {
            const gradeInputs = document.querySelectorAll('.grade');
            const creditInputs = document.querySelectorAll('.credits');
            let totalWeightedPoints = 0;
            let totalCredits = 0;

            for (let i = 0; i < gradeInputs.length; i++) {
                const gradeText = gradeInputs[i].value.trim().toUpperCase();
                const creditValue = parseFloat(creditInputs[i].value);
                
                let points = gradeMap[gradeText];
                if (points === undefined) points = parseFloat(gradeText); 

                if (!isNaN(points) && !isNaN(creditValue)) {
                    totalWeightedPoints += points * creditValue;
                    totalCredits += creditValue;
                }
            }

            const gpa = totalCredits > 0 ? (totalWeightedPoints / totalCredits).toFixed(2) : '0.00';
            gpaResult.textContent = gpa;
        });
    }

    // Pomodoro Timer Logic
    let timerInterval;
    let initialTime = 25 * 60;
    let timeLeft = initialTime;
    let sessionsDone = 0;
    let totalFocusSeconds = 0;

    const timerDisplay = document.getElementById('timer-display');
    const startBtn = document.getElementById('start-timer');
    const pauseBtn = document.getElementById('pause-timer');
    const resetBtn = document.getElementById('reset-timer');
    const bellSound = document.getElementById('timer-bell');
    const modeBtns = document.querySelectorAll('.mode-btn');
    const sessionsCountEl = document.getElementById('sessions-count');
    const totalFocusTimeEl = document.getElementById('total-focus-time');

    function updateTimerDisplay() {
        if (timerDisplay) {
            const minutes = Math.floor(timeLeft / 60);
            const seconds = timeLeft % 60;
            timerDisplay.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        }
    }

    function updateStats() {
        if (sessionsCountEl) sessionsCountEl.textContent = sessionsDone;
        if (totalFocusTimeEl) {
            const mins = Math.floor(totalFocusSeconds / 60);
            totalFocusTimeEl.textContent = `${mins}m`;
        }
    }

    modeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            clearInterval(timerInterval);
            timerInterval = null;
            modeBtns.forEach(b => {
                b.classList.remove('active');
                b.style.background = 'transparent';
                b.style.color = 'var(--primary)';
            });
            btn.classList.add('active');
            btn.style.background = 'var(--primary)';
            btn.style.color = 'white';
            
            initialTime = parseInt(btn.dataset.time) * 60;
            timeLeft = initialTime;
            updateTimerDisplay();
            if (startBtn) {
                startBtn.innerHTML = '<i data-lucide="play"></i> Start Session';
                if (typeof lucide !== 'undefined') lucide.createIcons();
            }
        });
    });

    // Initialize first mode appearance
    const activeMode = document.querySelector('.mode-btn.active');
    if (activeMode) {
        activeMode.style.background = 'var(--primary)';
        activeMode.style.color = 'white';
    }

    if (startBtn) {
        startBtn.addEventListener('click', () => {
            if (!timerInterval) {
                startBtn.innerHTML = '<i data-lucide="zap"></i> Focus Active';
                if (typeof lucide !== 'undefined') lucide.createIcons();
                timerInterval = setInterval(() => {
                    if (timeLeft > 0) {
                        timeLeft--;
                        if (document.querySelector('.mode-btn.active').textContent === 'Work') {
                            totalFocusSeconds++;
                            updateStats();
                        }
                        updateTimerDisplay();
                    } else {
                        clearInterval(timerInterval);
                        timerInterval = null;
                        
                        if (document.querySelector('.mode-btn.active').textContent === 'Work') {
                            sessionsDone++;
                            updateStats();
                        }

                        startBtn.innerHTML = '<i data-lucide="play"></i> Start Session';
                        if (typeof lucide !== 'undefined') lucide.createIcons();
                        if (bellSound) bellSound.play().catch(e => console.log('Audio play blocked'));
                        alert('Session complete! Time for a break.');
                    }
                }, 1000);
            }
        });
    }

    if (pauseBtn) {
        pauseBtn.addEventListener('click', () => {
            clearInterval(timerInterval);
            timerInterval = null;
            if (startBtn) {
                startBtn.innerHTML = '<i data-lucide="play"></i> Resume';
                if (typeof lucide !== 'undefined') lucide.createIcons();
            }
        });
    }

    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            clearInterval(timerInterval);
            timerInterval = null;
            timeLeft = initialTime;
            updateTimerDisplay();
            if (startBtn) {
                startBtn.innerHTML = '<i data-lucide="play"></i> Start Session';
                if (typeof lucide !== 'undefined') lucide.createIcons();
            }
        });
    }
});