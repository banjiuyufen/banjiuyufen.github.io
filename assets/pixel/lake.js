// The lake is a still illustration until a visitor chooses to interact with it.
(() => {
  'use strict';
  const el = id => document.getElementById(id);
  const controls = el('lake-controls'), lake = el('landscape'), hint = el('hint');
  const sun = el('sun'), tower = el('tower'), boat = el('boat'), photo = el('photo');
  const text = (en,cn) => document.documentElement.lang === 'zh-CN' ? cn : en;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let hintTimer, fishTimer;
  function say(en,cn,ms=2400) {
    clearTimeout(hintTimer);
    delete hint.dataset.music;
    hint.textContent = text(en,cn);
    hintTimer = setTimeout(() => hint.textContent = '', ms);
  }
  function toggle(button,active) {
    button.setAttribute('aria-pressed', String(active));
  }
  function labelControls() {
    for (const button of controls.querySelectorAll('button')) {
      const label = button.querySelector('span[lang="'+document.documentElement.lang+'"]');
      if (label) button.setAttribute('aria-label',label.textContent);
    }
    hint.textContent = '';
  }
  labelControls();
  el('lang').addEventListener('click',labelControls);
  controls.hidden = false;
  const sunset = lake.src;
  let night = false;
  sun.onclick = async () => {
    if (sun.disabled) return;
    sun.disabled = true;
    try {
      const next = new Image();
      next.src = night ? sunset : new URL('moon.png', sunset).href;
      await next.decode();
      lake.src = next.src;
      night = !night;
      toggle(sun, night);
      if (night) say('Seven stars above the ridge.', '山脊上方，北斗七星。');
      else say('The sun is back.', '又是黄昏。');
    } catch {
      say('The sky could not load.', '天空加载失败，请再试一次。');
    } finally {
      sun.disabled = false;
    }
  };

  boat.onclick = () => {
    const fish = el('leap');
    clearTimeout(fishTimer);
    fish.classList.remove('jump');
    void fish.offsetWidth;
    fish.classList.add('jump');
    say('A little plump fish!', '是小肥鱼！', 1900);
    fishTimer = setTimeout(() => fish.classList.remove('jump'), 1800);
  };

  // A short original reed melody. No network requests, audio files or autoplay.
  let playing;
  function stopMusic() {
    if (!playing) return;
    const {ctx, timer, master} = playing;
    playing = null;
    clearTimeout(timer);
    master.gain.setTargetAtTime(0,ctx.currentTime,0.012);
    setTimeout(() => ctx.close().catch(() => {}), 90);
    toggle(tower,false);
    if (hint.dataset.music) hint.textContent = '';
    delete hint.dataset.music;
  }
  tower.onclick = async () => {
    if (playing) return stopMusic();
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const master = ctx.createGain();
      master.gain.value = 0.085;
      master.connect(ctx.destination);
      const song = playing = {ctx, master};
      toggle(tower,true);
      await ctx.resume();
      if (playing !== song) return;
      const wave = ctx.createPeriodicWave(new Float32Array(7),
        new Float32Array([0,1,.38,.29,.11,.06,.025]));
      let t = ctx.currentTime + .04;
      const start = t;
      for (const [note,beats] of [[62,1],[66,1],[69,2],[71,1],[69,2],[66,1],[64,3],[0,1],
        [66,1],[69,1],[74,2],[73,1],[69,2],[64,1],[62,4]]) {
        const end = t + beats*.285;
        if (note) {
          const reed = ctx.createOscillator(), volume = ctx.createGain();
          reed.setPeriodicWave(wave);
          reed.frequency.value = 440*2**((note-69)/12);
          reed.detune.setValueAtTime(-15,t);
          reed.detune.linearRampToValueAtTime(0,t+.065);
          const vibrato = ctx.createOscillator(), depth = ctx.createGain();
          vibrato.frequency.value = 5.1;
          depth.gain.value = beats > 1 ? 7 : 2;
          vibrato.connect(depth).connect(reed.detune);
          volume.gain.setValueAtTime(0,t);
          volume.gain.linearRampToValueAtTime(.9,t+.047);
          volume.gain.linearRampToValueAtTime(.63,end-.09);
          volume.gain.linearRampToValueAtTime(0,end-.007);
          reed.connect(volume).connect(master);
          for (const voice of [reed,vibrato]) {voice.start(t);voice.stop(end)}
        }
        t = end;
      }
      const ms = (t-start)*1000+180;
      say('♪ Across the lake · tap again to stop','♪ 湖对岸 · 再点一次停止',ms);
      hint.dataset.music='yes';
      song.timer = setTimeout(stopMusic,ms);
    } catch {
      stopMusic();
      say('Audio unavailable in this browser.', '当前浏览器无法播放声音。');
    }
  };
  document.addEventListener('visibilitychange', () => {if (document.hidden) stopMusic()});
  window.addEventListener('pagehide',stopMusic);
  document.addEventListener('keydown',e => {if (e.key==='Escape') stopMusic()});

  // Three framing presets on the same landscape. Only local artwork is rendered.
  const frame = el('print'), save = el('save-photo');
  const lenses = [...photo.querySelectorAll('[data-mm]')];
  const crops = {70:[0,0,244,156],135:[64,22,128,82],200:[136,37,86,55]};
  function compose(mm) {
    const ctx = frame.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#fbf7e9';
    ctx.fillRect(0,0,frame.width,frame.height);
    ctx.drawImage(lake,...crops[mm],40,40,1220,780);
    ctx.fillStyle = '#203633';
    ctx.font = 'bold 34px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(night ? '02   MOONRISE' : '01   SUNSET',40,884);
    ctx.textAlign = 'right';
    ctx.fillText(mm+' mm   /   Yi Chen',1260,884);
    save.href = frame.toDataURL('image/png');
    save.download = 'yi-chen-'+(night?'moonrise':'sunset')+'-'+mm+'mm.png';
    for (const lens of lenses) toggle(lens,lens.dataset.mm===mm);
  }
  for (const lens of lenses) lens.onclick=()=>compose(lens.dataset.mm);
  el('camera').onclick = async () => {
    try {
      await lake.decode();
      compose('70');
      photo.showModal();
    } catch {say('Could not open the viewfinder.', '暂时无法打开取景框。')}
  };
  el('photo-close').onclick=()=>photo.close();
  photo.onclick=e=>{if(e.target===photo) photo.close()};

  const print = el('questions');
  if (!print) return;
  const keys = [];
  for (const label of document.querySelectorAll('.mosaic-key')) {
    const key = document.createElement('button');
    key.type = 'button';
    key.textContent = label.textContent;
    key.className = 'mosaic-key';
    key.setAttribute('aria-controls','questions');
    key.setAttribute('aria-expanded','false');
    key.onclick=()=>{
      print.hidden=!print.hidden;
      for (const b of keys) b.setAttribute('aria-expanded',String(!print.hidden));
      if (!print.hidden && print.getBoundingClientRect().bottom>window.innerHeight)
        print.scrollIntoView({block:'nearest',behavior:motion.matches?'instant':'smooth'});
    };
    keys.push(key);
    label.replaceWith(key);
  }
})();
