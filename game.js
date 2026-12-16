(function () {
  'use strict';

  var ROOMS = [
    { title: 'Room 1 : The Jungle gate',
      riddle: 'I am yellow and curved , Monkeys love to eat me. What am I ?',
      answers: ['Lemon', 'Banana', 'Mango'], correct: 1 },
    { title: 'Room 2 : The Bridge',
      riddle: 'I am white and cold. I fall from the sky. I melt in your hand. What am I ?',
      answers: ['Sand', 'Snow', 'Sugar'], correct: 1 },
    { title: 'Room 3 : The Temple Door',
      riddle: 'I have hands but cannot clap. I have a face but cannot smile. I tell you when to wake up. What am I ?',
      answers: ['A mirror', 'A clock', 'A door'], correct: 1 }
  ];

  var el = {
    intro: document.getElementById('view-intro'),
    room: document.getElementById('view-room'),
    treasure: document.getElementById('view-treasure'),
    sunset: document.getElementById('scene-sunset'),
    jungle: document.getElementById('scene-jungle'),
    title: document.getElementById('room-title'),
    keysLabel: document.getElementById('room-keys'),
    riddle: document.getElementById('riddle-text'),
    answers: document.getElementById('answers'),
    nudge: document.getElementById('nudge'),
    keybar: document.getElementById('keybar'),
    flying: document.getElementById('flying'),
    start: document.getElementById('start-btn'),
    again: document.getElementById('again-btn'),
    confetti: document.getElementById('confetti')
  };

  var state = { room: 0, keys: 0, busy: false };

  (function stars() {
    var g = document.getElementById('stars');
    if (!g) return;
    for (var i = 0; i < 70; i++) {
      var c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      c.setAttribute('cx', (Math.random() * 1600).toFixed(0));
      c.setAttribute('cy', (Math.random() * 380).toFixed(0));
      c.setAttribute('r', (Math.random() * 2.4 + 0.8).toFixed(1));
      c.setAttribute('opacity', (0.35 + Math.random() * 0.6).toFixed(2));
      g.appendChild(c);
    }
  })();

  function show(view) {
    [el.intro, el.room, el.treasure].forEach(function (v) { v.classList.remove('active'); });
    view.classList.add('active');
  }
  function scene(which) {
    el.sunset.classList.toggle('active', which === 'sunset');
    el.jungle.classList.toggle('active', which === 'jungle');
  }

  function resetGame() {
    state.room = 0; state.keys = 0; state.busy = false;
    document.body.classList.remove('unlocked', 'chest-open');
    Array.prototype.forEach.call(el.keybar.children, function (k) { k.classList.remove('on'); });
    el.nudge.classList.remove('show');
  }

  function startGame() {
    resetGame();
    scene('jungle');
    renderRoom();
    show(el.room);
  }

  function renderRoom() {
    var r = ROOMS[state.room];
    document.body.classList.remove('unlocked');
    el.title.textContent = r.title;
    el.keysLabel.textContent = 'find key ' + (state.room + 1) + ' of 3';
    el.riddle.textContent = r.riddle;
    el.answers.innerHTML = '';
    r.answers.forEach(function (label, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'answer';
      b.textContent = label;
      b.addEventListener('click', function () { choose(i, b); });
      el.answers.appendChild(b);
    });
    el.nudge.classList.remove('show');
  }

  function choose(i, btn) {
    if (state.busy) return;
    var r = ROOMS[state.room];
    if (i !== r.correct) {
      btn.classList.remove('wrong');
      void btn.offsetWidth;
      btn.classList.add('wrong');
      el.nudge.textContent = 'Try again!';
      el.nudge.classList.add('show');
      setTimeout(function () { btn.classList.remove('wrong'); }, 520);
      return;
    }
    state.busy = true;
    btn.classList.add('right');
    document.body.classList.add('unlocked');
    setTimeout(flyKey, 520);
    setTimeout(function () {
      state.keys++;
      var slot = el.keybar.children[state.keys - 1];
      if (slot) slot.classList.add('on');
      state.busy = false;
      if (state.keys >= 3) {
        setTimeout(finish, 480);
      } else {
        state.room++;
        setTimeout(function () { renderRoom(); }, 400);
      }
    }, 1450);
  }

  function flyKey() {
    var lock = document.getElementById('lock');
    var target = el.keybar.children[state.keys];
    if (!lock || !target) return;
    var from = lock.getBoundingClientRect();
    var to = target.getBoundingClientRect();
    var k = document.createElement('div');
    k.className = 'fly-key';
    k.style.left = (from.left + from.width / 2 - 23) + 'px';
    k.style.top = (from.top + from.height / 2 - 23) + 'px';
    el.flying.appendChild(k);
    requestAnimationFrame(function () {
      var dx = (to.left + to.width / 2) - (from.left + from.width / 2);
      var dy = (to.top + to.height / 2) - (from.top + from.height / 2);
      k.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(.55) rotate(20deg)';
      k.style.opacity = '.15';
    });
    setTimeout(function () { if (k.parentNode) k.parentNode.removeChild(k); }, 950);
  }

  function finish() {
    scene('sunset');
    document.body.classList.add('chest-open');
    show(el.treasure);
    burst(120);
  }

  function burst(n) {
    var cv = el.confetti;
    if (!cv) return;
    var ctx = cv.getContext('2d');
    var W = cv.width = window.innerWidth, H = cv.height = window.innerHeight;
    var colors = ['#ffc93c', '#ff9f1c', '#57c785', '#ffe07a', '#ff7aa2', '#4aa8ff'];
    var parts = [];
    for (var i = 0; i < n; i++) {
      parts.push({
        x: W * 0.5 + (Math.random() - 0.5) * W * 0.6, y: H * 0.34 + (Math.random() - 0.5) * 80,
        vx: (Math.random() - 0.5) * 10, vy: -Math.random() * 11 - 2,
        s: 6 + Math.random() * 9, c: colors[Math.floor(Math.random() * colors.length)],
        r: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.3, life: 150
      });
    }
    (function frame() {
      ctx.clearRect(0, 0, W, H);
      var alive = 0;
      parts.forEach(function (p) {
        if (p.life <= 0) return;
        alive++;
        p.vy += 0.3; p.x += p.vx; p.y += p.vy; p.r += p.vr; p.life--;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r);
        ctx.globalAlpha = Math.max(0, p.life / 150); ctx.fillStyle = p.c;
        ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 0.62);
        ctx.restore();
      });
      if (alive) requestAnimationFrame(frame); else ctx.clearRect(0, 0, W, H);
    })();
  }

  el.start.addEventListener('click', startGame);
  el.again.addEventListener('click', function () {
    resetGame();
    scene('sunset');
    show(el.intro);
  });
  window.addEventListener('resize', function () {
    el.confetti.width = window.innerWidth;
    el.confetti.height = window.innerHeight;
  });

  function fitScenes() {
    var portrait = window.innerHeight > window.innerWidth * 1.05;
    var boxes = {
      'scene-sunset': portrait ? '700 40 900 860' : '0 0 1600 900',
      'scene-jungle': portrait ? '820 20 800 880' : '0 0 1600 900'
    };
    Object.keys(boxes).forEach(function (id) {
      var svg = document.querySelector('#' + id + ' svg');
      if (svg) svg.setAttribute('viewBox', boxes[id]);
    });
  }
  fitScenes();
  window.addEventListener('resize', fitScenes);
  window.addEventListener('orientationchange', function () { setTimeout(fitScenes, 120); });

  scene('sunset');
  show(el.intro);
})();
