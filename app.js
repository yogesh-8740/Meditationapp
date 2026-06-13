/* =============================================
   SERENITY MEDITATION APP — Enhanced JS
   Features: Timer, Sound Picker, Progress Ring,
   Breath Guide, Stats, Particles, Keyboard, etc.
   ============================================= */

(() => {

  /* ---- DOM Refs ---- */
  const song          = document.getElementById('song');
  const bgVideo       = document.getElementById('bg-video');
  const playBtn       = document.getElementById('play-btn');
  const iconPlay      = playBtn.querySelector('.icon-play');
  const iconPause     = playBtn.querySelector('.icon-pause');
  const progressCircle= document.getElementById('progress-circle');
  const timeText      = document.getElementById('time-text');
  const timeDisplay   = document.querySelector('.time-display');
  const timeBtns      = document.querySelectorAll('.time-btn');
  const sceneBtns     = document.querySelectorAll('.scene-btn');
  const currentSceneName = document.getElementById('current-scene-name');
  const currentSceneMood = document.getElementById('current-scene-mood');
  const ringPlayer    = document.getElementById('ring-player');
  const progressFill  = document.getElementById('progress-bar-fill');
  const elapsedEl     = document.getElementById('elapsed-time');
  const totalTimeEl   = document.getElementById('total-time');
  const volumeSlider  = document.getElementById('volume-slider');
  const volumeVal     = document.getElementById('volume-val');
  const breathOrb     = document.getElementById('breath-orb');
  const breathLabel   = document.getElementById('breath-label');
  const affirmText    = document.getElementById('affirmation-text');
  const refreshQuote  = document.getElementById('refresh-quote');
  const sessionToast  = document.getElementById('session-toast');
  const toastClose    = document.getElementById('toast-close');
  const sessionCountEl= document.getElementById('session-count');
  const navTabs       = document.querySelectorAll('.nav-tab');
  const canvas        = document.getElementById('particles');

  // Stats
  const statStreak    = document.getElementById('stat-streak');
  const statTotalMins = document.getElementById('stat-total-mins');
  const statSessions  = document.getElementById('stat-sessions');
  const statLongest   = document.getElementById('stat-longest');

  /* ---- State ---- */
  let fakeDuration = 600;   // seconds chosen by user
  let isPlaying = false;
  let sessionData = loadStats();

  /* ---- Circumference of progress circle (r=200) ---- */
  const RADIUS = 200;
  const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
  progressCircle.style.strokeDasharray  = CIRCUMFERENCE;
  progressCircle.style.strokeDashoffset = CIRCUMFERENCE;

  /* =====================
     PLAY / PAUSE
     ===================== */
  function setPlaying(state) {
    isPlaying = state;
    if (state) {
      song.play();
      bgVideo.play();
      iconPlay.classList.add('hidden');
      iconPause.classList.remove('hidden');
      ringPlayer.classList.add('playing');
    } else {
      song.pause();
      bgVideo.pause();
      iconPlay.classList.remove('hidden');
      iconPause.classList.add('hidden');
      ringPlayer.classList.remove('playing');
    }
  }

  playBtn.addEventListener('click', () => setPlaying(!isPlaying));

  /* ---- Space bar shortcut ---- */
  document.addEventListener('keydown', e => {
    if (e.code === 'Space' && e.target.tagName !== 'INPUT') {
      e.preventDefault();
      setPlaying(!isPlaying);
    }
  });

  /* =====================
     SCENE PICKER
     ===================== */
  sceneBtns.forEach(btn => {
    btn.addEventListener('click', function () {
      sceneBtns.forEach(b => b.classList.remove('active'));
      this.classList.add('active');

      const soundSrc = this.dataset.sound;
      const videoSrc = this.dataset.video;
      const name     = this.dataset.name;
      const mood     = this.querySelector('.scene-mood').textContent;
      const color    = this.dataset.color;

      // Swap audio & video with a fade
      bgVideo.style.opacity = '0';
      setTimeout(() => {
        song.src  = soundSrc;
        bgVideo.src = videoSrc;
        bgVideo.style.opacity = '1';
        if (isPlaying) {
          song.play();
          bgVideo.play();
        }
      }, 400);

      currentSceneName.textContent = name;
      currentSceneMood.textContent = mood;

      // Update accent colour
      document.documentElement.style.setProperty('--accent', color);
      document.documentElement.style.setProperty('--accent-glow', hexToRgba(color, 0.4));
    });
  });

  /* =====================
     TIME SELECT
     ===================== */
  timeBtns.forEach(btn => {
    btn.addEventListener('click', function () {
      timeBtns.forEach(b => b.classList.remove('active'));
      this.classList.add('active');
      fakeDuration = parseInt(this.dataset.time, 10);
      song.currentTime = 0;
      updateTimerDisplay(fakeDuration);
      progressCircle.style.strokeDashoffset = CIRCUMFERENCE;
      progressFill.style.width = '0%';
      totalTimeEl.textContent = formatTime(fakeDuration) + ' total';
      elapsedEl.textContent   = '0:00 elapsed';
    });
  });

  /* =====================
     AUDIO TIME UPDATE
     ===================== */
  song.addEventListener('timeupdate', () => {
    const current  = song.currentTime;
    const elapsed  = Math.min(current, fakeDuration);
    const remaining = fakeDuration - elapsed;
    const progress  = CIRCUMFERENCE - (elapsed / fakeDuration) * CIRCUMFERENCE;

    progressCircle.style.strokeDashoffset = Math.max(0, progress);
    updateTimerDisplay(remaining);

    const pct = (elapsed / fakeDuration) * 100;
    progressFill.style.width = pct + '%';
    elapsedEl.textContent    = formatTime(Math.floor(elapsed)) + ' elapsed';

    if (elapsed >= fakeDuration) {
      onSessionComplete();
    }
  });

  function onSessionComplete() {
    setPlaying(false);
    song.currentTime = 0;
    progressCircle.style.strokeDashoffset = 0;

    // Update stats
    sessionData.sessions++;
    sessionData.totalMins += Math.round(fakeDuration / 60);
    sessionData.longest = Math.max(sessionData.longest, Math.round(fakeDuration / 60));
    const today = new Date().toDateString();
    if (sessionData.lastDate !== today) {
      sessionData.streak = sessionData.lastDate === yesterday() ? sessionData.streak + 1 : 1;
      sessionData.lastDate = today;
    }
    saveStats(sessionData);
    renderStats();

    // Show toast
    sessionToast.classList.remove('hidden');
    sessionCountEl.textContent = sessionData.sessions;

    // Confetti-ish: pulse the ring three times
    let count = 0;
    const pulse = setInterval(() => {
      ringPlayer.style.transform = count % 2 === 0 ? 'scale(1.03)' : 'scale(1)';
      count++;
      if (count > 5) {
        clearInterval(pulse);
        ringPlayer.style.transform = '';
      }
    }, 200);
  }

  toastClose.addEventListener('click', () => sessionToast.classList.add('hidden'));

  /* =====================
     VOLUME
     ===================== */
  song.volume = parseFloat(volumeSlider.value);

  volumeSlider.addEventListener('input', function () {
    song.volume = parseFloat(this.value);
    volumeVal.textContent = Math.round(this.value * 100) + '%';
  });

  /* =====================
     NAV TABS (cosmetic)
     ===================== */
  navTabs.forEach(tab => {
    tab.addEventListener('click', function () {
      navTabs.forEach(t => t.classList.remove('active'));
      this.classList.add('active');
    });
  });

  /* =====================
     BREATH GUIDE
     Animate label in sync with the orb CSS animation (4s in, 4s out)
     ===================== */
  const breathPhrases = [
    ['Breathe In', 'Breathe Out'],
    ['Inhale', 'Exhale'],
    ['Expand', 'Release'],
  ];

  let breathPhaseIdx = 0;
  let breathPhraseIdx = 0;

  setInterval(() => {
    const [inWord, outWord] = breathPhrases[breathPhraseIdx % breathPhrases.length];
    breathPhaseIdx = (breathPhaseIdx + 1) % 2;
    breathLabel.style.opacity = '0';
    setTimeout(() => {
      breathLabel.textContent = breathPhaseIdx === 1 ? inWord : outWord;
      breathLabel.style.opacity = '1';
      breathLabel.style.transition = 'opacity 0.6s ease';
    }, 300);
    if (breathPhaseIdx === 0) breathPhraseIdx++;
  }, 4000);

  /* =====================
     AFFIRMATIONS
     ===================== */
  const affirmations = [
    '"Stillness is not the absence of life, but the presence of peace."',
    '"The mind is like water. When calm, everything becomes clear."',
    '"You are here. That is enough."',
    '"Breathe. Let go. And remind yourself that this moment is the only moment you ever truly have."',
    '"In the middle of movement and chaos, keep stillness inside of you."',
    '"Rest and be thankful."',
    '"Within you, there is a stillness and a sanctuary to which you can retreat at any time."',
    '"The present moment always will have been."',
    '"Silence is not empty — it is full of answers."',
    '"Let the waves of the universe rise and fall as they will."',
  ];

  let currentAffirmIdx = 0;

  function rotateAffirmation(direction = 1) {
    currentAffirmIdx = (currentAffirmIdx + direction + affirmations.length) % affirmations.length;
    affirmText.style.opacity = '0';
    setTimeout(() => {
      affirmText.textContent = affirmations[currentAffirmIdx];
      affirmText.style.opacity = '1';
      affirmText.style.transition = 'opacity 0.5s ease';
    }, 250);
  }

  refreshQuote.addEventListener('click', () => rotateAffirmation(1));

  // Cycle affirmations every 30s automatically
  setInterval(() => rotateAffirmation(1), 30000);

  /* =====================
     STATS
     ===================== */
  function renderStats() {
    statStreak.textContent    = sessionData.streak;
    statTotalMins.textContent = sessionData.totalMins;
    statSessions.textContent  = sessionData.sessions;
    statLongest.textContent   = sessionData.longest;
    sessionCountEl.textContent = sessionData.sessions;
  }

  function loadStats() {
    try {
      const raw = localStorage.getItem('serenity_stats');
      return raw ? JSON.parse(raw) : defaultStats();
    } catch {
      return defaultStats();
    }
  }

  function saveStats(data) {
    try { localStorage.setItem('serenity_stats', JSON.stringify(data)); } catch {}
  }

  function defaultStats() {
    return { sessions: 0, totalMins: 0, streak: 0, longest: 0, lastDate: '' };
  }

  function yesterday() {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return d.toDateString();
  }

  renderStats();

  /* =====================
     HELPERS
     ===================== */
  function formatTime(secs) {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  }

  function updateTimerDisplay(remaining) {
    timeText.textContent = formatTime(Math.max(0, Math.ceil(remaining)));
  }

  function hexToRgba(hex, alpha) {
    const r = parseInt(hex.slice(1,3), 16);
    const g = parseInt(hex.slice(3,5), 16);
    const b = parseInt(hex.slice(5,7), 16);
    return `rgba(${r},${g},${b},${alpha})`;
  }

  /* =====================
     PARTICLES (ambient ambient floating dots)
     ===================== */
  const ctx = canvas.getContext('2d');
  let W, H, particles = [];

  function resizeCanvas() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  class Particle {
    constructor() { this.reset(); }
    reset() {
      this.x = Math.random() * W;
      this.y = Math.random() * H;
      this.r = Math.random() * 1.5 + 0.3;
      this.speedY = -(Math.random() * 0.3 + 0.1);
      this.speedX = (Math.random() - 0.5) * 0.15;
      this.alpha  = Math.random() * 0.4 + 0.1;
      this.life   = 0;
      this.maxLife = Math.random() * 300 + 200;
    }
    update() {
      this.x += this.speedX;
      this.y += this.speedY;
      this.life++;
      if (this.life > this.maxLife || this.y < -5) this.reset();
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,255,255,${this.alpha * (1 - this.life / this.maxLife)})`;
      ctx.fill();
    }
  }

  for (let i = 0; i < 80; i++) {
    const p = new Particle();
    p.life = Math.random() * p.maxLife; // stagger
    particles.push(p);
  }

  function animateParticles() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => { p.update(); p.draw(); });
    requestAnimationFrame(animateParticles);
  }

  animateParticles();

  /* ---- Initial display ---- */
  updateTimerDisplay(fakeDuration);
  totalTimeEl.textContent = formatTime(fakeDuration) + ' total';

})();
