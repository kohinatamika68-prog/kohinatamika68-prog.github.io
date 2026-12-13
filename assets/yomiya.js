(() => {
  const pet = document.createElement('div');
  pet.className = 'yomiya';
  pet.setAttribute('aria-hidden', 'true');
  document.body.append(pet);
  const toggle = document.querySelector('#pet');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const steps = new Image();
  steps.src = 'assets/cr17.webp';

  // Coordinates follow the sprite's feet, not the top of its hat.
  let size, minX, maxX, ceiling, floor, ledges, surface;
  let x, y, direction = -1, vy = 0, state, remaining, face = 0;
  let frame, previous, dirty = true, hold, jump;
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));

  function measure() {
    dirty = false;
    const onFloor = surface === floor;
    size = pet.offsetWidth;
    minX = size * .42;
    maxX = document.documentElement.clientWidth - minX;
    ceiling = document.querySelector('header').getBoundingClientRect().bottom + size * .92;
    floor = {left:minX, right:maxX, top:innerHeight - 5};
    ceiling = Math.min(ceiling, floor.top);
    ledges = [];
    const range = document.createRange();
    const targets = 'article h2, article h3, article p, .line span, .line a, .paper strong, .topics span';
    for (const node of document.querySelectorAll(targets)) {
      range.selectNodeContents(node);
      for (const rect of range.getClientRects()) {
        const left = Math.max(rect.left, minX);
        const right = Math.min(rect.right, maxX);
        if (rect.top >= ceiling && rect.top < floor.top - 18 && right - left > 50)
          ledges.push({left,right,top:rect.top});
      }
    }
    ledges.sort((a,b)=>a.top-b.top);
    if (x == null || reduced.matches && !hold) {
      const start = reduced.matches ? floor : ledges.find(l=>l.right-l.left>140) || floor;
      x = reduced.matches ? maxX : start.right - 20;
      land(start);
    } else {
      x = clamp(x,minX,maxX);
      y = clamp(y,ceiling,floor.top);
      if (state === 'jump') fall();
      if (state !== 'drag' && state !== 'fall') {
        const current = onFloor || y >= floor.top ? floor :
          ledges.find(l=>Math.abs(l.top-y)<4 && l.left<=x && x<=l.right);
        if (current) { surface = current; y = current.top; }
        else fall();
      }
    }
  }

  function pose(next, expression = 0) {
    state = next;
    pet.dataset.state = next;
    pet.dataset.face = expression;
    pet.classList.toggle('walking', next === 'walk');
    pet.style.setProperty('--facing', -direction);
  }

  function land(line) {
    surface = line;
    y = line.top;
    x = clamp(x,line.left,line.right);
    direction = x > (line.left+line.right)/2 ? -1 : 1;
    pause();
  }

  function pause() {
    face = (face + Math.floor(Math.random()*2)) % 3 + 1;
    pose('rest',reduced.matches ? 0 : face);
    remaining = 2.5 + Math.random()*2;
  }

  function fall() {
    vy = 0;
    pose('fall');
  }

  function advance(dt) {
    remaining -= dt;
    if (state === 'rest') {
      if (remaining < 1) pet.dataset.face = '0';
      if (remaining > 0) return;
      if (surface === floor && ledges.length) {
        const next = ledges.find(l=>l.right-l.left>120) || ledges[0];
        jump = {from:x,to:next.left+12};
        remaining = .85;
        pose('jump',1);
        return;
      }
      pose('walk');
      remaining = 3.5 + Math.random()*1.5;
    }
    if (state === 'jump') {
      const t = Math.min(1,1-remaining/.85);
      x = jump.from + (jump.to-jump.from)*t;
      y = ceiling + (floor.top-ceiling)*(1-t)**2;
      if (t===1) fall();
    } else if (state === 'walk') {
      x += direction * size * .49 * dt;
      if (x <= surface.left || x >= surface.right) {
        x = clamp(x,surface.left,surface.right);
        if (surface === floor) land(floor);
        else fall();
      } else if (remaining<=0) pause();
    } else if (state === 'fall') {
      const before = y;
      vy += 1050 * dt;
      y += vy * dt;
      const below = ledges.find(l=>l.top > before && l.top <= y &&
        x >= l.left-8 && x <= l.right+8);
      if (below) land(below);
      else if (y >= floor.top) land(floor);
    }
  }

  function paint() {
    pet.style.transform = 'translate3d(' + (x-size*.5) + 'px,' + (y-size*.935) + 'px,0)';
  }

  function tick(now) {
    const dt = Math.min((now-previous)/1000,.05);
    previous = now;
    if (dirty) measure();
    if (!hold && !reduced.matches) advance(dt);
    paint();
    if (!reduced.matches && !hold) frame = requestAnimationFrame(tick);
  }

  function refresh() {
    cancelAnimationFrame(frame);
    dirty = true;
    previous = performance.now();
    if (!pet.hidden && !document.hidden) frame = requestAnimationFrame(tick);
  }

  // Listen through the transparent sprite so ordinary clicks still reach links.
  window.addEventListener('pointerdown', e=>{
    if (pet.hidden || hold || !e.isPrimary || e.button !== 0 || document.querySelector('dialog[open]')) return;
    if (Math.abs(e.clientX-x)>size*.35 || e.clientY<y-size*.91 || e.clientY>y) return;
    const {pointerId,clientX,clientY} = e;
    hold = {pointerId,clientX,clientY,dx:x-clientX,dy:y-clientY};
    hold.timer = setTimeout(()=>{
      document.body.setPointerCapture(pointerId);
      document.body.classList.add('dragging-pet');
      pose('drag',2);
    },320);
    if (e.pointerType === 'mouse') e.preventDefault();
  },true);

  window.addEventListener('pointermove', e=>{
    if (hold?.pointerId !== e.pointerId) return;
    if (state !== 'drag') {
      if (Math.hypot(e.clientX-hold.clientX,e.clientY-hold.clientY)>9) release();
      return;
    }
    x = clamp(e.clientX+hold.dx,minX,maxX);
    y = clamp(e.clientY+hold.dy,ceiling,floor.top);
    paint();
  });

  function release() {
    if (!hold) return;
    clearTimeout(hold.timer);
    hold = null;
    document.body.classList.remove('dragging-pet');
    if (state === 'drag') {
      if (reduced.matches) pose('rest');
      else fall();
    }
    refresh();
  }
  for (const event of ['pointerup','pointercancel','lostpointercapture']) {
    window.addEventListener(event,e=>{if (hold?.pointerId===e.pointerId) release()},true);
  }
  window.addEventListener('blur',release);
  toggle.onclick = ()=>{
    pet.hidden = !pet.hidden;
    toggle.setAttribute('aria-pressed',String(!pet.hidden));
    refresh();
  };
  window.addEventListener('scroll',refresh,{passive:true});
  window.addEventListener('resize',refresh);
  document.addEventListener('visibilitychange',refresh);
  reduced.addEventListener('change',refresh);
  new ResizeObserver(refresh).observe(document.querySelector('main'));
  new MutationObserver(refresh).observe(document.querySelector('article'),{childList:true,subtree:true});
  document.fonts.ready.then(refresh);
  refresh();
})();
