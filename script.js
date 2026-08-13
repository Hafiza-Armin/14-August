/* ============================================================
   14 AUGUST — PAKISTAN INDEPENDENCE DAY TRIBUTE
   Vanilla JS · Navbar · Menu · Scroll reveals · Parallax · Celebration
   ============================================================ */

(function () {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Navbar: transparent → glass on scroll ---------- */
  const nav = document.getElementById('nav');
  const onNavScroll = () => nav.classList.toggle('scrolled', window.scrollY > 40);
  onNavScroll();
  window.addEventListener('scroll', onNavScroll, { passive: true });

  /* ---------- Mobile menu ---------- */
  const burger = document.getElementById('burger');
  const mobileMenu = document.getElementById('mobileMenu');

  burger.addEventListener('click', () => {
    const open = document.body.classList.toggle('menu-open');
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });
  mobileMenu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      document.body.classList.remove('menu-open');
      burger.setAttribute('aria-expanded', 'false');
    });
  });

  /* ---------- Scroll-reveal system ---------- */
  const revealEls = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.16, rootMargin: '0px 0px -7% 0px' }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('revealed'));
  }

  /* ---------- Gentle parallax ---------- */
  const parallaxEls = document.querySelectorAll('[data-parallax]');
  if (parallaxEls.length && !reduceMotion) {
    let ticking = false;
    const update = () => {
      const vh = window.innerHeight;
      parallaxEls.forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.bottom < -80 || r.top > vh + 80) return;
        const speed = parseFloat(el.dataset.parallax) || 0.06;
        const offset = (r.top + r.height / 2 - vh / 2) * speed;
        el.style.transform = 'translate3d(0,' + offset.toFixed(1) + 'px,0)';
      });
      ticking = false;
    };
    window.addEventListener('scroll', () => {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }

  /* ============================================================
     CELEBRATE PAKISTAN — elegant confetti + rising glow particles
     ============================================================ */
  const celebrateBtn = document.getElementById('celebrateBtn');
  const overlay = document.getElementById('celebrate');
  const canvas = document.getElementById('confettiCanvas');

  if (celebrateBtn && overlay && canvas) {
    const ctx = canvas.getContext('2d');
    let celebrating = false;
    let rafId = null;

    const COLORS = ['#ffffff', '#eaf6ee', '#0a5a2c', '#178a4c', '#01411C', '#c9a24b'];
    const pickColor = () => {
      const r = Math.random();
      if (r < 0.42) return Math.random() < 0.5 ? COLORS[0] : COLORS[1]; // whites
      if (r < 0.88) return COLORS[2 + Math.floor(Math.random() * 3)];    // greens
      return COLORS[5];                                                  // rare gold
    };

    const sizeCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const launch = () => {
      if (celebrating) return;
      celebrating = true;

      /* button micro-interaction */
      celebrateBtn.classList.remove('pulse');
      void celebrateBtn.offsetWidth;
      celebrateBtn.classList.add('pulse');

      sizeCanvas();
      overlay.classList.add('active');

      const W = window.innerWidth, H = window.innerHeight;
      const pieces = [], glows = [];
      const count = reduceMotion ? 50 : 150;

      for (let i = 0; i < count; i++) {
        pieces.push({
          x: Math.random() * W,
          y: -30 - Math.random() * H * 0.3,
          vx: (Math.random() - 0.5) * 1.5,
          vy: 1.8 + Math.random() * 2.6,
          w: 6 + Math.random() * 6,
          h: 4 + Math.random() * 5,
          rot: Math.random() * Math.PI,
          vr: (Math.random() - 0.5) * 0.18,
          sway: Math.random() * Math.PI * 2,
          color: pickColor(),
          life: 0,
          ttl: 240 + Math.random() * 90
        });
      }
      for (let i = 0; i < 36; i++) {
        glows.push({
          x: Math.random() * W,
          y: H + 10 + Math.random() * 60,
          vy: -(0.8 + Math.random() * 1.6),
          r: 0.8 + Math.random() * 1.9,
          tw: Math.random() * Math.PI * 2,
          life: 0,
          ttl: 220 + Math.random() * 80
        });
      }

      const start = performance.now();

      const frame = (now) => {
        const elapsed = now - start;
        ctx.clearRect(0, 0, W, H);

        /* confetti */
        pieces.forEach((p) => {
          p.life++;
          p.sway += 0.045;
          p.x += p.vx + Math.sin(p.sway) * 0.7;
          p.y += p.vy;
          p.vy = Math.min(p.vy + 0.02, 4.4);
          p.rot += p.vr;
          const fade = p.life > p.ttl - 70 ? Math.max(0, (p.ttl - p.life) / 70) : 1;
          ctx.save();
          ctx.globalAlpha = fade;
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * (0.6 + Math.abs(Math.sin(p.sway)) * 0.6));
          ctx.restore();
        });

        /* rising glowing particles */
        glows.forEach((g) => {
          g.life++;
          g.y += g.vy;
          g.tw += 0.08;
          const fade = g.life > g.ttl - 60 ? Math.max(0, (g.ttl - g.life) / 60) : 1;
          ctx.save();
          ctx.globalAlpha = fade * (0.55 + Math.sin(g.tw) * 0.35);
          ctx.shadowColor = '#bfe3cd';
          ctx.shadowBlur = 12;
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        });

        if (elapsed < 3800) {
          rafId = requestAnimationFrame(frame);
        } else {
          ctx.clearRect(0, 0, W, H);
          overlay.classList.remove('active');
          setTimeout(() => { celebrating = false; }, 650);
        }
      };
      rafId = requestAnimationFrame(frame);
    };

    celebrateBtn.addEventListener('click', launch);
    window.addEventListener('resize', () => { if (celebrating) sizeCanvas(); });
  }
})();

/* ============================================================
   GALLERY — "The Beauty of Pakistan" modal
   ============================================================ */
(function () {
  'use strict';

  const modal = document.getElementById('galleryModal');
  if (!modal) return;

  const art      = modal.querySelector('.g-modal-art');
  const title    = modal.querySelector('.g-modal-title');
  const desc     = modal.querySelector('.g-modal-desc');
  const closeBtn = modal.querySelector('.g-close');
  let lastFocus  = null;

  const openModal = (card) => {
    lastFocus = card;
    art.style.background = card.style.getPropertyValue('--g');
    title.textContent = card.dataset.title;
    desc.textContent  = card.dataset.modal;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('g-modal-open');
    closeBtn.focus();
  };

  const closeModal = () => {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('g-modal-open');
    if (lastFocus) lastFocus.focus();
  };

  document.querySelectorAll('.g-card').forEach((card) => {
    card.addEventListener('click', () => openModal(card));
  });
  modal.querySelectorAll('[data-close]').forEach((el) => {
    el.addEventListener('click', closeModal);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('open')) closeModal();
  });
})();

/* ============================================================
   GALLERY — "The Beauty of Pakistan" modal (with images)
   ============================================================ */
(function () {
  'use strict';

  const modal = document.getElementById('galleryModal');
  if (!modal) return;

  const art      = modal.querySelector('.g-modal-art');
  const modalImg = modal.querySelector('.g-modal-img');
  const title    = modal.querySelector('.g-modal-title');
  const desc     = modal.querySelector('.g-modal-desc');
  const closeBtn = modal.querySelector('.g-close');
  let lastFocus  = null;

  const openModal = (card) => {
    lastFocus = card;
    art.style.background = card.style.getPropertyValue('--g'); // fallback gradient
    if (card.dataset.img) {
      modalImg.src = card.dataset.img;
      modalImg.alt = card.dataset.title;
      modalImg.style.display = 'block';
    } else {
      modalImg.style.display = 'none';
    }
    title.textContent = card.dataset.title;
    desc.textContent  = card.dataset.modal;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('g-modal-open');
    closeBtn.focus();
  };

  const closeModal = () => {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('g-modal-open');
    if (lastFocus) lastFocus.focus();
  };

  document.querySelectorAll('.g-card').forEach((card) => {
    card.addEventListener('click', () => openModal(card));
  });
  modal.querySelectorAll('[data-close]').forEach((el) => {
    el.addEventListener('click', closeModal);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('open')) closeModal();
  });
})();
/* ============================================================
   FOOTER — Celebrate Pakistan engine
   ============================================================ */
(function(){
  if (window.__pkfInit) return; window.__pkfInit = true;
  var overlay = document.querySelector('.pkf-overlay');
  if (!overlay) return;
  var canvas = overlay.querySelector('canvas');
  var ctx = canvas.getContext('2d');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var celebrating = false;

  function size(){var d=Math.min(window.devicePixelRatio||1,2);canvas.width=innerWidth*d;canvas.height=innerHeight*d;ctx.setTransform(d,0,0,d,0,0);}
  var COLORS=['#ffffff','#eaf6ee','#0a5a2c','#178a4c','#01411C','#c9a24b'];
  function pick(){var r=Math.random();if(r<.42)return Math.random()<.5?COLORS[0]:COLORS[1];if(r<.88)return COLORS[2+Math.floor(Math.random()*3)];return COLORS[5];}

  function launch(btn){
    if(celebrating)return;celebrating=true;
    if(btn){btn.classList.remove('pkf-pulse');void btn.offsetWidth;btn.classList.add('pkf-pulse');}
    size();overlay.classList.add('pkf-active');
    var W=innerWidth,H=innerHeight,pieces=[],glows=[],n=reduce?50:150,i;
    for(i=0;i<n;i++){pieces.push({x:Math.random()*W,y:-30-Math.random()*H*.3,vx:(Math.random()-.5)*1.5,vy:1.8+Math.random()*2.6,w:6+Math.random()*6,h:4+Math.random()*5,rot:Math.random()*Math.PI,vr:(Math.random()-.5)*.18,sway:Math.random()*6.28,color:pick(),life:0,ttl:240+Math.random()*90});}
    for(i=0;i<36;i++){glows.push({x:Math.random()*W,y:H+10+Math.random()*60,vy:-(0.8+Math.random()*1.6),r:0.8+Math.random()*1.9,tw:Math.random()*6.28,life:0,ttl:220+Math.random()*80});}
    var start=performance.now();
    function frame(now){
      ctx.clearRect(0,0,W,H);
      pieces.forEach(function(p){p.life++;p.sway+=.045;p.x+=p.vx+Math.sin(p.sway)*.7;p.y+=p.vy;p.vy=Math.min(p.vy+.02,4.4);p.rot+=p.vr;var f=p.life>p.ttl-70?Math.max(0,(p.ttl-p.life)/70):1;ctx.save();ctx.globalAlpha=f;ctx.translate(p.x,p.y);ctx.rotate(p.rot);ctx.fillStyle=p.color;ctx.fillRect(-p.w/2,-p.h/2,p.w,p.h*(0.6+Math.abs(Math.sin(p.sway))*0.6));ctx.restore();});
      glows.forEach(function(g){g.life++;g.y+=g.vy;g.tw+=.08;var f=g.life>g.ttl-60?Math.max(0,(g.ttl-g.life)/60):1;ctx.save();ctx.globalAlpha=f*(0.55+Math.sin(g.tw)*0.35);ctx.shadowColor='#bfe3cd';ctx.shadowBlur=12;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(g.x,g.y,g.r,0,6.283);ctx.fill();ctx.restore();});
      if(now-start<3800){requestAnimationFrame(frame);}
      else{ctx.clearRect(0,0,W,H);overlay.classList.remove('pkf-active');setTimeout(function(){celebrating=false;},650);}
    }
    requestAnimationFrame(frame);
  }

  document.querySelectorAll('[data-celebrate], #celebrateBtn').forEach(function(b){
    b.addEventListener('click',function(){launch(b);});
  });
  addEventListener('resize',function(){if(celebrating)size();});
})();