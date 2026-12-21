// A night on the lake. The article remains fully readable without this script.
(() => {
  'use strict';
  const icons = [...document.querySelectorAll('.stage > svg.ico, #program-outcome-title h2 > svg.star')];
  if (icons.length !== 5 || !window.HTMLDialogElement?.prototype.showModal) return;

  const t = (en, zh) => document.documentElement.lang.startsWith('zh') ? zh : en;
  const asset = new URL('.', document.currentScript.src);
  const image = name => new URL(name + '.png', asset).href;
  const key = 'yi-nightwatch-v1';
  let stars = 0, sound = true, audio, stop;
  try { stars = Number(localStorage.getItem(key)) & 15; } catch {}
  const done = i => Boolean(stars & (1 << i));
  const titles = () => [
    t('The missing frame','消失的那一帧'), t('Echo on the lake','湖面回声'),
    t('The night watch','谁在守塔'), t('Lights on the way home','回家的灯'),
    stars === 15 ? t('The lakeside study','湖畔书房') : t('Night log','夜航手记')
  ];

  const modal = document.createElement('dialog');
  modal.id = 'nightwatch';
  modal.setAttribute('aria-labelledby','watch-title');
  modal.innerHTML = `<div class="nw-bar"><span></span><button type="button" autofocus>×</button></div>
    <div class="nw-body"><h2 id="watch-title" tabindex="-1"></h2><div class="nw-game"></div>
    <p class="nw-status" role="status"></p><div class="nw-next"></div></div>`;
  document.body.append(modal);
  const find = sel => modal.querySelector(sel);
  const content = find('.nw-game'), status = find('.nw-status'), next = find('.nw-next');
  const close = find('.nw-bar button');
  close.onclick = () => modal.close();
  modal.addEventListener('click', e => {
    const b = modal.getBoundingClientRect();
    if (e.target === modal && (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom)) modal.close();
  });

  const keys = icons.map((icon,i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'watch-key';
    btn.setAttribute('aria-haspopup','dialog');
    btn.onclick = () => open(i);
    icon.replaceWith(btn);
    btn.append(icon);
    return btn;
  });
  function labels(){
    keys.forEach((btn,i) => {
      const lit = i === 4 ? stars === 15 : done(i);
      btn.classList.toggle('lit',lit);
      btn.title = t('Night voyage · ','小肥鱼夜航 · ') + titles()[i] + (lit ? ' ★' : '');
      btn.setAttribute('aria-label',btn.title);
    });
    close.setAttribute('aria-label',t('Close','关闭'));
    find('.nw-bar span').textContent = t('Night voyage','小肥鱼夜航') + '   ' + [0,1,2,3].map(i=>done(i)?'★':'☆').join(' ');
  }
  document.getElementById('lang').addEventListener('click', labels);
  labels();

  function action(parent,label,run){
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    b.onclick = run;
    parent.append(b);
    return b;
  }
  function open(i, replay = false){
    stop = i;
    next.replaceChildren();
    status.textContent = '';
    find('h2').textContent = replay ? t('Night log','夜航手记') : (i < 4 ? '0' + (i+1) + '  ' : '') + titles()[i];
    [film, echo, tower, circuit, stars === 15 && !replay ? study : log][i]();
    if (!modal.open) modal.showModal();
    else find('h2').focus({preventScroll:true});
    modal.scrollTop = 0;
  }
  function win(message){
    if (next.childElementCount) return;
    stars |= 1 << stop;
    try { localStorage.setItem(key,String(stars)); } catch {}
    labels();
    status.textContent = '★ ' + message;
    const dest = [1,2,3].map(n=>(stop+n)%4).find(i=>!done(i)) ?? 4;
    action(next, dest === 4 ? t('Enter the study →','推开书房的门 →') : t('Next stop →','下一站 →'), () => open(dest));
  }

  function quiz(scene,alt,prompt,choices,answer,again,yes){
    content.innerHTML = `<img src="${image(scene)}" alt="${alt}" class="nw-${scene}"><p>${prompt}</p><div class="nw-choices"></div>`;
    choices.forEach((label,i) => {
      const button = action(find('.nw-choices'),label,() => {
        if (next.childElementCount) return;
        if (i === answer){
          button.classList.add('nw-hit');
          win(yes);
        } else status.textContent = again;
      });
    });
  }
  function film(){
    quiz('film', t('Three frames. A boat, a fish in mid-air, then two birds.','三张底片。小船、跃出水面的小鱼、两只飞鸟。'),
      t('Which frame caught Little Fish in mid-jump?','哪一帧拍到了小肥鱼跃出水面的瞬间？'),
      ['1292','1293','1294'], 1, t('Look just above the golden ripples.','再看看金色波纹的上方。'),
      t('One frame later and all you see is ripples.','快门再晚一点，就只剩水花了。'));
  }
  function tower(){
    quiz('tower',t('A lit tower across the lake. No one is visible.','湖对岸的塔亮着灯，看不到人影。'),
      t('“The light is on. The keeper is awake.” What can this photograph confirm?','小肥鱼写道「塔里亮着灯，守塔人还醒着。」照片能证实什么？'),
      [t('Both claims','两件事都能'),t('Only that the keeper is awake','只能证实守塔人还醒着'),t('Only that the light is on','只能证实灯亮着')],
      2, t('What if the light runs on a timer?','如果灯是定时亮起的呢？'),
      t('Light in the window. The rest is a good story.','灯光留在底片上，守塔人留在故事里。'));
  }

  // Only a deliberate key press plays a note. The score works in silence too.
  function play(n){
    if (!sound) return;
    try {
      audio ??= new AudioContext();
      if (audio.state === 'suspended') audio.resume().catch(()=>{});
      const osc = audio.createOscillator(), gain = audio.createGain(), now = audio.currentTime;
      osc.frequency.value = [0,392,493.88,587.33][n];
      gain.gain.setValueAtTime(0,now);
      gain.gain.linearRampToValueAtTime(.08,now+.015);
      gain.gain.exponentialRampToValueAtTime(.0001,now+.38);
      osc.connect(gain).connect(audio.destination);
      osc.start(now);
      osc.stop(now+.4);
    } catch {}
  }
  function echo(){
    const tune = [1,3,2,1,2];
    let step = 0;
    content.innerHTML = `<div class="nw-score">${tune.map(n=>`<span style="--note:${n}">${n}</span>`).join('')}</div>
      <p>${t('Play the five notes from left to right.','从左到右，照着谱子弹出五个音。')}</p><div class="nw-keys"></div>`;
    const notes = [...content.querySelectorAll('.nw-score span')];
    for (const n of [1,2,3]) action(find('.nw-keys'),String(n),()=>{
      play(n);
      if (step === tune.length) return;
      if (n !== tune[step]){
        status.textContent = t('Try the next unlit note.','再试试下一个没亮的音。');
        return;
      }
      status.textContent = '';
      notes[step++].classList.add('nw-hit');
      if (step === tune.length) win(t('The lake sings it back.','湖那边传来了回声。'));
    });
    const caption = () => sound ? t('Mute notes','静音') : t('Enable notes','开启琴声');
    const mute = action(content,caption(),()=>{ sound = !sound; mute.textContent = caption(); });
    mute.className = 'nw-quiet';
  }

  function circuit(){
    const turns = [1,3,1,3], goal = [0,0,0,1];
    const dirs = [t('left and down','左下'),t('left and up','左上'),t('right and up','右上'),t('right and down','右下')];
    content.innerHTML = `<p>${t('Turn the four tracks to connect the boat to the house.','点击旋转四块轨道，帮小船连通回家的路。')}</p>
      <div class="nw-map">
        <span><svg viewBox="0 0 16 16" shape-rendering="crispEdges" role="img" aria-label="${t('Boat','小船')}">
          <path fill="currentColor" d="M7 1h1v10H7zM6 3v6H2V7h1V6h1V5h1V3zM9 3v6h4V7h-1V6h-1V5h-1V3zM0 10h15v1h-1v1h-1v1H2v-1H1v-1H0z"/>
          <path fill="#7fc8c0" d="M1 14h5v1H1zm7 0h6v1H8z"/></svg></span>
        <span><svg viewBox="0 0 16 16" shape-rendering="crispEdges" role="img" aria-label="${t('Home','家')}">
          <path fill="#dd7651" d="M0 8V6h2V5h2V3h2V2h4v1h2V1h2v5h2v2z"/>
          <path fill="#eed2a2" d="M2 8h12v7H2z"/><path fill="#18324a" d="M4 10h3v5H4z"/>
          <path class="nw-window" d="M9 10h3v3H9z"/></svg></span>
      </div>`;
    const map = find('.nw-map');
    turns.forEach((_,i)=>{
      const elbow = i%2 === 1;
      const tile = action(map,'',()=>{
        if (next.childElementCount) return;
        turns[i] = (turns[i]+1) % (elbow ? 4 : 2);
        draw();
        if (turns.every((v,k)=>v === goal[k])){
          map.classList.add('nw-solved');
          win(t('A warm window across the water.','回家的路通了，窗户也亮了。'));
        }
      });
      tile.innerHTML = `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M0 24H24${elbow?'V48':'H48'}" fill="none" stroke="currentColor" stroke-width="6"/></svg>`;
      function draw(){
        tile.firstChild.style.transform = 'rotate('+(90*turns[i])+'deg)';
        const dir = elbow ? dirs[turns[i]] : turns[i] ? t('vertical','竖直') : t('horizontal','水平');
        tile.setAttribute('aria-label',t('Turn track ','旋转轨道 ')+(i+1)+' · '+dir);
      }
      draw();
    });
  }

  function log(){
    content.innerHTML = `<p>${t('Four little pictures along the research trail are hiding stars. Bring them back here.','研究路线的四幅小图里各藏了一颗星。集齐后再回到这里。')}</p><div class="nw-log"></div>`;
    keys.slice(0,4).forEach((btn,i) => {
      const entry = action(find('.nw-log'),(done(i)?'★ ':'☆ ')+titles()[i],()=>open(i));
      entry.prepend(btn.firstChild.cloneNode(true));
    });
  }
  function study(){
    let warm = true;
    content.innerHTML = `<div class="nw-room"><img src="${image('study')}" width="320" height="180"
      alt="${t('A moonlit lake beyond a desk with headphones, a tube amp, a camera and a harmonica.','窗外湖上升起月亮，桌上放着耳机、胆放、相机和口琴。')}"></div><div class="nw-tools"></div>`;
    const room = find('.nw-room'), art = find('.nw-room img'), tools = find('.nw-tools');
    const fish = action(room,'',()=>{ status.textContent = t('Little Fish is listening to the lake. Do not disturb.','小肥鱼正在听湖水，暂不接收审稿邀请。'); });
    fish.setAttribute('aria-label',t('Little Fish','小肥鱼'));
    const label = () => warm ? t('Lights off','关灯') : t('Lights on','开灯');
    const lamp = action(tools,label(),()=>{
      warm = !warm;
      art.src = image(warm?'study':'study-blue');
      lamp.textContent = label();
    });
    action(tools,t('Save wallpaper','保存壁纸'),()=>{
      if (!art.naturalWidth) return;
      const canvas = document.createElement('canvas');
      canvas.width = 1920; canvas.height = 1080;
      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(art,0,0,1920,1080);
      const link = document.createElement('a');
      link.download = warm ? 'lake-study.png' : 'lake-midnight.png';
      link.href = canvas.toDataURL();
      link.click();
    });
    action(tools,t('Replay','再玩一次'),()=>open(4,true));
  }
})();
