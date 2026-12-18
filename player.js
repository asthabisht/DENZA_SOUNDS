const app = document.querySelector('#app');
const {terrains,title,credit} = experience;
let audio, current = 0, animationFrame;
const icon = id => '<svg aria-hidden="true" class="icon"><use href="#'+id+'"/></svg>';
const header = '<img class="logo" src="assets/logo.png" alt="Denza"><h1>'+title+'</h1><div class="credit caps">'+credit+'</div>';
const back = '<button class="back" id="back">‹ Back</button>';
const time = n => Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0');
function render(){
  cancelAnimationFrame(animationFrame);
  if(audio){audio.onloadedmetadata=audio.ontimeupdate=audio.onerror=audio.onpause=audio.onplay=null;audio.pause();audio=null}
  const route=location.hash.slice(1);
  current=terrains.findIndex(t=>t.icon && t.name.toLowerCase()===decodeURIComponent(route).toLowerCase());
  if(current>=0){player();return}
  const choosing=route==='choose';
  app.className=choosing?'chooser':'welcome';
  app.innerHTML=(choosing?back:'')+header+'<div class="rule"></div>'+(choosing?'<h2>Choose your sound</h2><div class="cards"></div>':'<button id="choose"><span class="circle">'+icon('phones')+'</span>Choose your sound</button>');
  if(!choosing){app.querySelector('#choose').onclick=()=>location.hash='choose';return}
  app.querySelector('#back').onclick=()=>location.hash='';
  for(const terrain of terrains){
    const card=document.createElement('button');card.className='card';
    card.innerHTML='<img alt="" src="'+terrain.card+'">'+icon(terrain.icon)+terrain.name;
    card.onclick=()=>location.hash=terrain.name.toLowerCase();app.querySelector('.cards').append(card);
  }
}
function player(){
  const t=terrains[current];app.className='player';
  app.innerHTML=back+header+'<h2>'+icon(t.icon)+t.name+'</h2><p class="line caps">'+t.line+'</p><img class="hero" src="'+t.art+'" alt="Denza Z9 GT — '+t.name+'"><div class="seek"><span class="time">0:00</span><div class="meter"><div class="bars" aria-hidden="true"></div><input aria-label="Playback position" type="range" value="0" step=".1" disabled></div><span class="time">–:––</span></div><div class="transport"><button id="prev" aria-label="Previous terrain">◀│</button><button class="play" aria-label="Play" disabled>▶</button><button id="next" aria-label="Next terrain">│▶</button><button id="mute" aria-label="Mute" disabled>Mute</button></div><p class="status" role="status"></p>';
  const q=s=>app.querySelector(s),seek=q('[type=range]'),play=q('.play'),mute=q('#mute'),status=q('.status');
  q('#back').onclick=()=>location.hash='choose';
  function move(delta){location.hash=terrains[(current+delta+terrains.length)%terrains.length].name.toLowerCase()}
  q('#next').onclick=()=>move(1);q('#prev').onclick=()=>move(-1);
  audio=new Audio();audio.preload='metadata';
  const spectrum = spectra[t.track];
  const samples = spectrum ? atob(spectrum.frames) : '';
  const bars = Array.from({length: spectrum?.bands || 30}, () =>
    q('.bars').appendChild(document.createElement('i')));
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  function drawMeter(){
    cancelAnimationFrame(animationFrame);
    const frame = Math.floor(audio.currentTime * 20);
    const progress = audio.currentTime / (audio.duration || 1);
    bars.forEach((bar, i) => {
      const level = samples.charCodeAt(frame * bars.length + i) || 0;
      bar.style.height = (reducedMotion.matches ? 45 : 8 + level / 255 * 92) + '%';
      bar.classList.toggle('elapsed', i / bars.length < progress);
    });
    if (!audio.paused && !reducedMotion.matches) animationFrame = requestAnimationFrame(drawMeter);
  }
  drawMeter();
  audio.onloadedmetadata=()=>{seek.disabled=play.disabled=mute.disabled=false;seek.max=audio.duration;q('.time:last-child').textContent=time(audio.duration);status.textContent=''};
  audio.onerror=()=>{status.textContent='This track could not be played.'};
  audio.ontimeupdate=()=>{if(audio.paused || reducedMotion.matches) drawMeter();seek.value=audio.currentTime;q('.time').textContent=time(audio.currentTime)};
  audio.onpause=audio.onplay=()=>{drawMeter();play.textContent=audio.paused?'▶':'Ⅱ';play.ariaLabel=audio.paused?'Play':'Pause'};
  play.onclick=()=>audio.paused?audio.play().catch(()=>status.textContent='Playback unavailable.'):audio.pause();
  mute.onclick=()=>{audio.muted=!audio.muted;mute.textContent=mute.ariaLabel=audio.muted?'Unmute':'Mute'};
  seek.oninput=()=>audio.currentTime=Number(seek.value);
  audio.src=t.track;
}
window.addEventListener('hashchange',render);render();
