(function () {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;

  // Image slots: load if the file exists in /static, otherwise keep the striped placeholder + filename
  document.querySelectorAll('.ph[data-src]').forEach(function (ph) {
    var lab = document.createElement('span');
    lab.className = 'ph-label';
    lab.textContent = ph.dataset.label || ph.dataset.src.split('/').pop();
    ph.appendChild(lab);
    var img = new Image();
    img.alt = ph.dataset.alt || '';
    img.decoding = 'async';
    img.onload = function () { ph.classList.add('loaded'); };
    // ChatGPT saves PNGs — if scene-x.jpg isn't there, try scene-x.png, then .webp
    var alts = ['.png', '.webp'];
    img.onerror = function () {
      var next = alts.shift();
      if (next) img.src = ph.dataset.src.replace(/\.\w+$/, next);
    };
    img.src = ph.dataset.src;
    ph.insertBefore(img, ph.firstChild);
  });

  // Word-by-word headline (text stays readable for search engines + screen readers)
  document.querySelectorAll('[data-split]').forEach(function (el) {
    var text = el.textContent.trim().replace(/\s+/g, ' ');
    el.setAttribute('aria-label', text);
    el.innerHTML = text.split(' ').map(function (w, i) {
      var safe = w.replace(/&/g, '&amp;').replace(/</g, '&lt;');
      return '<span class="w" aria-hidden="true" style="--i:' + i + '">' + safe + '</span>';
    }).join(' ');
  });

  // Reveal on scroll
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.15, rootMargin: '0px 0px -5% 0px' });
  document.querySelectorAll('[data-reveal]').forEach(function (el) { io.observe(el); });

  // Scroll: progress bar, parallax, navbar state
  var px = Array.prototype.slice.call(document.querySelectorAll('[data-parallax]'));
  var nav = document.querySelector('.navbar');
  var ticking = false;
  function frame() {
    ticking = false;
    var vh = innerHeight, st = scrollY;
    var max = root.scrollHeight - vh;
    root.style.setProperty('--p', max > 0 ? (st / max).toFixed(4) : 0);
    if (nav) nav.classList.toggle('scrolled', st > 8);
    if (reduce) return;
    px.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      var c = r.top + r.height / 2 - vh / 2;
      el.style.setProperty('--py', (c * -parseFloat(el.dataset.parallax || 0.15)).toFixed(1) + 'px');
    });
  }
  addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
  addEventListener('resize', frame);
  frame();

  if (reduce || !matchMedia('(pointer: fine)').matches) return;

  // Hero: cursor spotlight + laptop tilt + floating chips depth
  var hero = document.querySelector('.ihero');
  if (hero) {
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      hero.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
      hero.style.setProperty('--my', (y * 100).toFixed(1) + '%');
      hero.style.setProperty('--tx', (x - 0.5).toFixed(3));
      hero.style.setProperty('--ty', (y - 0.5).toFixed(3));
    });
    hero.addEventListener('pointerleave', function () {
      hero.style.setProperty('--tx', 0); hero.style.setProperty('--ty', 0);
    });
  }

  // Gentle 3D tilt on visual panels
  document.querySelectorAll('.service-visual, [data-tilt]').forEach(function (el) {
    el.addEventListener('pointermove', function (e) {
      var r = el.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = 'perspective(900px) rotateY(' + (x * 6).toFixed(2) + 'deg) rotateX(' + (-y * 6).toFixed(2) + 'deg)';
    });
    el.addEventListener('pointerleave', function () { el.style.transform = ''; });
  });
})();
