(() => {
  const student = localStorage.getItem('mm_user') || 'student';
  const attemptKey = JSON.stringify(['board-paper-attempt', student, location.pathname]);
  const submit = document.getElementById('submit-btn');
  const status = document.getElementById('paper-status');
  const countdown = document.getElementById('paper-countdown');
  const reviewDelay = Number(countdown.dataset.reviewMinutes ?? 40) * 60 * 1000;
  const scheme = document.getElementById('paper-marking-scheme');
  const schemeTitle = document.getElementById('paper-scheme-title');
  const schemeContent = document.getElementById('paper-scheme-content');
  const schemeTemplate = document.getElementById('paper-scheme-template');

  function savedAttempt() {
    try {
      const saved = JSON.parse(sessionStorage.getItem(attemptKey));
      if (saved && Number.isFinite(saved.startedAt) && typeof saved.submitted === 'boolean') {
        return saved;
      }
    } catch {
      // Keep the current attempt usable when session storage is unavailable.
    }
    return { startedAt: Date.now(), submitted: false };
  }

  let attempt = savedAttempt();

  function saveAttempt() {
    try {
      sessionStorage.setItem(attemptKey, JSON.stringify(attempt));
    } catch {
      // The attempt remains active in this page.
    }
  }

  function updateReview() {
    const secondsLeft = Math.max(0, Math.ceil((attempt.startedAt + reviewDelay - Date.now()) / 1000));
    const ready = attempt.submitted && secondsLeft === 0;
    const minutes = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
    const seconds = String(secondsLeft % 60).padStart(2, '0');
    const time = `${minutes}:${seconds}`;

    if (countdown.textContent !== time) countdown.textContent = time;
    countdown.hidden = secondsLeft === 0;

    let message = 'Earliest review in';
    let buttonText = 'Submit Test';
    if (ready) {
      message = 'Test submitted. Marking scheme available.';
      buttonText = 'View Marking Scheme';
      if (scheme.hidden) {
        schemeContent.append(schemeTemplate.content.cloneNode(true));
        scheme.hidden = false;
      }
    } else if (attempt.submitted) {
      message = 'Test submitted. Marking scheme available in';
      buttonText = 'Submitted';
    } else if (secondsLeft === 0) {
      message = 'Submit your test to view the marking scheme.';
    }

    if (status.textContent !== message) status.textContent = message;
    if (submit.textContent !== buttonText) submit.textContent = buttonText;
    submit.disabled = attempt.submitted && !ready;
  }

  function viewScheme() {
    schemeTitle.focus();
    scheme.scrollIntoView({ block: 'start' });
  }

  submit.addEventListener('click', () => {
    attempt.submitted = true;
    saveAttempt();
    updateReview();
    if (!scheme.hidden) viewScheme();
  });

  document.getElementById('restart-paper').addEventListener('click', () => {
    attempt = { startedAt: Date.now(), submitted: false };
    saveAttempt();
    scheme.hidden = true;
    schemeContent.replaceChildren();
    updateReview();
    window.scrollTo(0, 0);
    document.getElementById('paper-title').focus({ preventScroll: true });
  });

  document.getElementById('print-paper').addEventListener('click', () => window.print());
  saveAttempt();
  updateReview();
  setInterval(updateReview, 1000);
})();
