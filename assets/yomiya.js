(() => {
  const pet = document.createElement('div');
  pet.className = 'yomiya';
  pet.textContent = 'Yomiya';
  pet.setAttribute('aria-hidden', 'true');
  document.body.append(pet);

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const steps = new Image();
  steps.src = 'assets/cr17.webp';
  let position = 0.86;
  let direction = -1;
  let previousFace = 0;
  let timer;

  function walk() {
    const width = pet.offsetWidth;
    const range = Math.max(1, document.documentElement.clientWidth - width - 16);
    if (position < 0.12) direction = 1;
    else if (position > 0.88) direction = -1;
    const distance = Math.min(0.55, (1.5 + Math.random() * 1.2) * width / range);
    const next = Math.max(0, Math.min(1, position + direction * distance));
    const duration = Math.abs(next - position) * range / (width * 0.00048);
    pet.style.setProperty('--facing', -direction);
    pet.style.setProperty('--travel', duration + 'ms');
    pet.classList.add('walking');
    position = next;
    pet.style.setProperty('--position', position);
    timer = setTimeout(rest, duration);
  }

  function rest() {
    pet.classList.remove('walking');
    pet.dataset.face = '0';
    timer = setTimeout(() => {
      previousFace = (previousFace + Math.floor(Math.random() * 2)) % 3 + 1;
      pet.dataset.face = previousFace;
      timer = setTimeout(() => {
        pet.dataset.face = '0';
        timer = setTimeout(walk, 1800 + Math.random() * 2400);
      }, 1800);
    }, 900);
  }

  function syncMotion() {
    clearTimeout(timer);
    pet.classList.remove('walking');
    pet.dataset.face = '0';
    pet.style.setProperty('--position', reduced.matches ? 1 : position);
    if (!reduced.matches && !document.hidden) timer = setTimeout(walk, 1200);
  }
  reduced.addEventListener('change', syncMotion);
  document.addEventListener('visibilitychange', syncMotion);
  syncMotion();
})();
