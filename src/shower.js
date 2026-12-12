import { heads, defaults, simulate } from './shower-model.js';
import { createStage } from './shower-stage.js';

const $ = id => document.getElementById(id);
let selected = heads.find(head=>head.id===location.hash.slice(1)) || heads[0];
const settings = { ...defaults };
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let playing = !reduced.matches;
let stage;
try {
  stage = createStage($('canvas'));
} catch (error) {
  $('canvas').textContent = '3D requires WebGL. The comparison and spray calculations still work.';
  $('canvas').classList.add('unavailable');
  $('pause').disabled = true;
  console.warn(error);
}
const lines = ['“I ordered a rinse!”','“My eyebrows surrender.”','“Tim, it’s raining sideways!”'];
let joke=0;
function paint() {
  const rays = simulate(selected, settings);
  const hit = zone => rays.some(ray=>ray.hit===zone);
  const splash = hit('face');
  $('result').classList.toggle('splash',splash);
  $('result').textContent = splash ? 'Face splash' : hit('hair') ? 'Hair in spray' : hit('jacket') ? 'Jacket hit' : 'Misses upper body';
  $('quote').textContent = !stage ? '' : splash ? lines[joke] : hit('jacket') ? '“Much better.”' : '';
  for(const [key,value] of Object.entries(settings)){
    $(key).value = value;
    document.querySelector(`output[for="${key}"]`).textContent = key==='angle' ? value+'°' : value+' cm';
  }
  stage?.update(selected,settings,rays);
}
function select(head) {
  selected=head;
  history.replaceState(null,'','#'+head.id);
  for(const button of $('heads').children)button.setAttribute('aria-pressed',button.id===head.id);
  $('mode').textContent=head.mode+' · Preview';
  $('product').innerHTML=`<small>${head.sku ? head.sku+' · '+head.gpm+' GPM max' : 'Existing fixture · Flow unknown'}</small>
    <h2>${head.name}</h2><p>${head.copy}</p><p>${head.fit}</p>`;
  for(const [url,caption] of [[head.url,head.store+' ↗'],[head.spec,head.id==='waterpik'?'Mist listing ↗':'Specifications ↗']]){
    if (!url) continue;
    const a=document.createElement('a');
    a.textContent=caption;a.href=url;a.target='_blank';a.rel='noopener';
    $('product').append(a);
  }
  paint();
}
for(const head of heads){
  const button=document.createElement('button');
  button.id=head.id;
  button.innerHTML=`<div class="meta"><small>${head.tag}</small><span>${head.price}</span></div><strong>${head.name}</strong>`;
  button.onclick=()=>select(head);
  $('heads').append(button);
}
for(const key of Object.keys(defaults)){
  $(key).oninput=e=>{settings[key]=Number(e.target.value);paint()};
}
function play(active){
  playing=active;
  $('pause').textContent=active?'Pause':'Play';
  stage?.play(active && !document.hidden);
}
$('pause').onclick=()=>play(!playing);
$('reset').onclick=()=>{Object.assign(settings,defaults);paint()};
$('lower').onclick=()=>{
  // Seek a lower angle that clears the face in the illustration.
  do {
    settings.angle=Math.min(70,settings.angle+5);
  } while(settings.angle<70 && simulate(selected,settings).some(ray=>ray.hit==='face'));
  paint();
};
$('gag').onclick=()=>{
  joke=(joke+1)%lines.length;
  Object.assign(settings,defaults);
  select(heads[0]);
  play(true);
};
document.addEventListener('visibilitychange',()=>play(playing));
window.addEventListener('hashchange',()=>select(heads.find(item=>item.id===location.hash.slice(1))||heads[0]));
select(selected);
play(playing);
