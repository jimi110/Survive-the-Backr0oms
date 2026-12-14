// Backrooms — Nivel 0 · Fase 1: una habitación con atmósfera
// Todo en la raíz del repositorio: index.html, style.css, main.js

(() => {
  const canvas = document.getElementById('game');
  const overlay = document.getElementById('overlay');

  // ---------- Renderer (resolución interna reducida, estética retro) ----------
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false });
  renderer.setPixelRatio(0.5);
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  const FOG = 0x6e6128;
  renderer.setClearColor(FOG);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(FOG, 0.07);
  const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.05, 60);
  scene.add(new THREE.AmbientLight(0xcfc080, 0.35));

  window.addEventListener('resize', () => {
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
  });

  // ---------- Texturas procedurales ----------
  function makeTexture(size, draw) {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    draw(c.getContext('2d'), size);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.magFilter = THREE.NearestFilter;
    t.minFilter = THREE.NearestMipmapNearestFilter;
    return t;
  }
  function noise(ctx, size, amount) {
    for (let i = 0; i < size * size * 0.35; i++) {
      const v = Math.random() * amount;
      ctx.fillStyle = Math.random() < 0.5 ? `rgba(0,0,0,${v})` : `rgba(255,240,150,${v * 0.6})`;
      ctx.fillRect((Math.random() * size) | 0, (Math.random() * size) | 0, 1, 1);
    }
  }
  const wallTex = () => makeTexture(64, (ctx, s) => {
    ctx.fillStyle = '#c4ae52'; ctx.fillRect(0, 0, s, s);
    for (let x = 0; x < s; x += 8) { ctx.fillStyle = 'rgba(120,95,20,0.35)'; ctx.fillRect(x, 0, 2, s); }
    for (let x = 4; x < s; x += 16) { ctx.fillStyle = 'rgba(230,210,120,0.25)'; ctx.fillRect(x, 0, 1, s); }
    const g = ctx.createLinearGradient(0, s * 0.7, 0, s);
    g.addColorStop(0, 'rgba(60,40,0,0)'); g.addColorStop(1, 'rgba(60,40,0,0.45)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, s, s);
    noise(ctx, s, 0.25);
  });
  const floorTex = makeTexture(64, (ctx, s) => {
    ctx.fillStyle = '#7d6c2c'; ctx.fillRect(0, 0, s, s);
    noise(ctx, s, 0.5);
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = 'rgba(40,30,5,0.18)';
      ctx.beginPath(); ctx.arc(Math.random() * s, Math.random() * s, 4 + Math.random() * 8, 0, 7); ctx.fill();
    }
  });
  floorTex.repeat.set(6, 6);
  const ceilTex = makeTexture(64, (ctx, s) => {
    ctx.fillStyle = '#b9b088'; ctx.fillRect(0, 0, s, s);
    ctx.strokeStyle = 'rgba(80,70,40,0.7)'; ctx.lineWidth = 2; ctx.strokeRect(0, 0, s, s);
    for (let i = 0; i < 70; i++) { ctx.fillStyle = 'rgba(70,60,30,0.5)'; ctx.fillRect((Math.random() * s) | 0, (Math.random() * s) | 0, 1, 1); }
    noise(ctx, s, 0.2);
  });
  ceilTex.repeat.set(6, 6);

  // ---------- Geometría ----------
  const H = 3;
  const walls = []; // AABB para colisiones {x,z,w,d}
  function addWall(x, z, w, d) {
    const tex = wallTex();
    tex.repeat.set(Math.max(w, d) / 2, 1);
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, H, d), new THREE.MeshLambertMaterial({ map: tex }));
    mesh.position.set(x, H / 2, z);
    scene.add(mesh);
    walls.push({ x, z, w, d });
  }
  const T = 0.3;
  // Habitación principal 12×12 centrada en (0,0)
  addWall(0, -6, 12 + T, T);          // norte
  addWall(-6, 0, T, 12);              // oeste
  addWall(6, 0, T, 12);               // este
  addWall(-3.5, 6, 5 + T, T);         // sur izquierda
  addWall(3.5, 6, 5 + T, T);          // sur derecha (hueco central de 2 m)
  // Pasillo hacia el sur
  addWall(-1, 11, T, 10);
  addWall(1, 11, T, 10);
  addWall(0, 16, 2 + T, T);
  // Detalles que rompen la simetría
  addWall(2.5, -2, 1, 1);             // pilar
  addWall(-3, 1.5, 4, T);             // tabique
  addWall(-5, -3.5, T, 5);            // tabique junto a la pared oeste

  // Suelo y techo (largo para cubrir habitación y pasillo)
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshLambertMaterial({ map: floorTex }));
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, 6);
  scene.add(floor);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshLambertMaterial({ map: ceilTex }));
  ceil.rotation.x = Math.PI / 2; ceil.position.set(0, H, 6);
  scene.add(ceil);

  // ---------- Luces fluorescentes ----------
  const fixtures = [];
  function addLight(x, z, opts = {}) {
    const panel = new THREE.Mesh(
      new THREE.BoxGeometry(1.2, 0.05, 0.5),
      new THREE.MeshBasicMaterial({ color: 0xfffbd0 })
    );
    panel.position.set(x, H - 0.03, z);
    scene.add(panel);
    let light = null;
    if (!opts.dead) {
      light = new THREE.PointLight(0xfff2b0, 1.1, 11, 1.6);
      light.position.set(x, H - 0.4, z);
      scene.add(light);
    } else {
      panel.material.color.set(0x3a3820);
    }
    fixtures.push({ panel, light, base: 1.1, nextFlicker: Math.random() * 6, flickerEnd: 0, unstable: !!opts.unstable });
  }
  addLight(-2.5, -3);
  addLight(2.5, 3, { unstable: true });
  addLight(-3, 3.5, { dead: true });
  addLight(3, -3.5, { dead: true });
  addLight(0, 10.5);

  function updateLights(t) {
    for (const f of fixtures) {
      if (!f.light) continue;
      let k = 1;
      if (t > f.nextFlicker && t > f.flickerEnd) {
        f.flickerEnd = t + 0.15 + Math.random() * (f.unstable ? 1.2 : 0.5);
        f.nextFlicker = f.flickerEnd + (f.unstable ? 1 + Math.random() * 4 : 6 + Math.random() * 20);
      }
      if (t < f.flickerEnd) k = Math.random() < 0.45 ? 0.1 : 1;
      f.light.intensity = f.base * k;
      f.panel.material.color.setHex(k < 0.5 ? 0x8a8664 : 0xfffbd0);
    }
  }

  // ---------- Audio (zumbido + pasos) ----------
  let audio = null;
  function startAudio() {
    if (audio) { audio.ctx.resume(); return; }
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
    const hum = ctx.createGain(); hum.gain.value = 0.07; hum.connect(master);
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 600; lp.connect(hum);
    [60, 120, 180.5].forEach((f, i) => {
      const o = ctx.createOscillator(); o.type = i === 0 ? 'sine' : 'sawtooth'; o.frequency.value = f;
      const g = ctx.createGain(); g.gain.value = i === 0 ? 1 : 0.25; o.connect(g); g.connect(lp); o.start();
    });
    const buf = ctx.createBuffer(1, ctx.sampleRate * 0.15, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
    audio = { ctx, master, hum, stepBuf: buf };
  }
  function playStep(run) {
    if (!audio) return;
    const { ctx, master, stepBuf } = audio;
    const src = ctx.createBufferSource(); src.buffer = stepBuf;
    src.playbackRate.value = 0.8 + Math.random() * 0.3;
    const bp = ctx.createBiquadFilter(); bp.type = 'lowpass'; bp.frequency.value = run ? 500 : 320;
    const g = ctx.createGain(); g.gain.value = run ? 0.45 : 0.28;
    src.connect(bp); bp.connect(g); g.connect(master); src.start();
  }

  // ---------- Controles ----------
  const keys = {};
  let yaw = 0, pitch = 0, locked = false;
  const SENS = 0.0022;
  const pos = new THREE.Vector3(0, 1.6, 3);

  window.addEventListener('keydown', e => { keys[e.code] = true; });
  window.addEventListener('keyup', e => { keys[e.code] = false; });
  const isTouch = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
  const touchUI = document.getElementById('touchUI');
  if (isTouch) document.body.classList.add('touch');
  function setLocked(v) {
    locked = v;
    overlay.style.display = v ? 'none' : 'flex';
    touchUI.classList.toggle('on', v);
    if (!v) { joy.x = joy.y = 0; touchRun = false; }
  }
  overlay.addEventListener('click', () => {
    startAudio();
    if (isTouch) {
      setLocked(true);
      const el = document.documentElement;
      if (el.requestFullscreen) el.requestFullscreen().catch(() => {});
      if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(() => {});
    } else canvas.requestPointerLock();
  });
  document.addEventListener('pointerlockchange', () => {
    setLocked(document.pointerLockElement === canvas);
  });
  document.addEventListener('mousemove', e => {
    if (!locked) return;
    yaw -= e.movementX * SENS;
    pitch = Math.max(-1.45, Math.min(1.45, pitch - e.movementY * SENS));
  });

  // ---------- Controles táctiles ----------
  const joy = { x: 0, y: 0 };
  let touchRun = false, joyId = null, lookId = null, jox = 0, joy0 = 0, lx = 0, ly = 0;
  const joyBase = document.getElementById('joyBase'), joyKnob = document.getElementById('joyKnob');
  const JR = 50, TSENS = 0.0055;
  canvas.addEventListener('touchstart', e => {
    e.preventDefault();
    if (!locked) return;
    for (const t of e.changedTouches) {
      if (t.clientX < window.innerWidth / 2 && joyId === null) {
        joyId = t.identifier; jox = t.clientX; joy0 = t.clientY;
        joyBase.style.left = jox + 'px'; joyBase.style.top = joy0 + 'px';
        joyKnob.style.transform = 'translate(0,0)'; joyBase.classList.add('show');
      } else if (t.clientX >= window.innerWidth / 2 && lookId === null) {
        lookId = t.identifier; lx = t.clientX; ly = t.clientY;
      }
    }
  }, { passive: false });
  canvas.addEventListener('touchmove', e => {
    e.preventDefault();
    for (const t of e.changedTouches) {
      if (t.identifier === joyId) {
        let dx = t.clientX - jox, dy = t.clientY - joy0;
        const d = Math.hypot(dx, dy);
        if (d > JR) { dx = dx / d * JR; dy = dy / d * JR; }
        joyKnob.style.transform = `translate(${dx}px,${dy}px)`;
        joy.x = Math.abs(dx) / JR < 0.12 ? 0 : dx / JR;
        joy.y = Math.abs(dy) / JR < 0.12 ? 0 : dy / JR;
      } else if (t.identifier === lookId) {
        yaw -= (t.clientX - lx) * TSENS;
        pitch = Math.max(-1.45, Math.min(1.45, pitch - (t.clientY - ly) * TSENS));
        lx = t.clientX; ly = t.clientY;
      }
    }
  }, { passive: false });
  function endTouch(e) {
    for (const t of e.changedTouches) {
      if (t.identifier === joyId) { joyId = null; joy.x = joy.y = 0; joyBase.classList.remove('show'); }
      if (t.identifier === lookId) lookId = null;
    }
  }
  canvas.addEventListener('touchend', endTouch);
  canvas.addEventListener('touchcancel', endTouch);
  const runBtn = document.getElementById('runBtn');
  runBtn.addEventListener('touchstart', e => { e.preventDefault(); touchRun = true; runBtn.classList.add('on'); }, { passive: false });
  runBtn.addEventListener('touchend', () => { touchRun = false; runBtn.classList.remove('on'); });
  runBtn.addEventListener('touchcancel', () => { touchRun = false; runBtn.classList.remove('on'); });
  document.getElementById('pauseBtn').addEventListener('touchstart', e => {
    e.preventDefault();
    if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {});
    setLocked(false);
  }, { passive: false });

  const R = 0.3;
  function blocked(x, z) {
    for (const b of walls) {
      if (x > b.x - b.w / 2 - R && x < b.x + b.w / 2 + R && z > b.z - b.d / 2 - R && z < b.z + b.d / 2 + R) return true;
    }
    return false;
  }

  // ---------- Bucle principal ----------
  let last = performance.now(), stepDist = 0, bob = 0;
  function loop(now) {
    requestAnimationFrame(loop);
    const dt = Math.min((now - last) / 1000, 0.1); last = now;
    const t = now / 1000;

    if (locked) {
      const run = keys.ShiftLeft || keys.ShiftRight || touchRun;
      const speed = run ? 4.2 : 2.4;
      let fx = 0, fz = 0;
      if (keys.KeyW || keys.ArrowUp) fz -= 1;
      if (keys.KeyS || keys.ArrowDown) fz += 1;
      if (keys.KeyA || keys.ArrowLeft) fx -= 1;
      if (keys.KeyD || keys.ArrowRight) fx += 1;
      fx += joy.x; fz += joy.y;
      const len = Math.hypot(fx, fz);
      if (len > 0) {
        if (len > 1) { fx /= len; fz /= len; }
        const sin = Math.sin(yaw), cos = Math.cos(yaw);
        const dx = (fx * cos + fz * sin) * speed * dt;
        const dz = (-fx * sin + fz * cos) * speed * dt;
        if (!blocked(pos.x + dx, pos.z)) pos.x += dx;
        if (!blocked(pos.x, pos.z + dz)) pos.z += dz;
        stepDist += speed * dt;
        bob += speed * dt * 2.6;
        if (stepDist > (run ? 1.7 : 1.4)) { stepDist = 0; playStep(run); }
      }
    }
    camera.position.set(pos.x, pos.y + Math.sin(bob) * 0.03, pos.z);
    camera.rotation.set(pitch, yaw, 0, 'YXZ');

    updateLights(t);
    if (audio) audio.hum.gain.value = 0.06 + (Math.random() < 0.02 ? 0.03 : 0);
    renderer.render(scene, camera);
  }
  requestAnimationFrame(loop);

  // ---------- Instalación como app ----------
  const installBtn = document.getElementById('install');
  let deferred = null;
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; installBtn.hidden = false; });
  installBtn.addEventListener('click', async ev => {
    ev.stopPropagation();
    if (!deferred) return;
    deferred.prompt(); await deferred.userChoice; deferred = null; installBtn.hidden = true;
  });
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  if (/iphone|ipad|ipod/i.test(navigator.userAgent) && !standalone) document.getElementById('iosHint').hidden = false;
})();
