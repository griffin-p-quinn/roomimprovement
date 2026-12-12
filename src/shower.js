import { heads, groups, defaults, simulate, ratedUse } from './shower-model.js';
import { createStage } from './shower-stage.js';

const $ = id => document.getElementById(id);
let selected = heads.find(head=>head.id===location.hash.slice(1)) || heads[0];
const settings = { ...defaults };
let category;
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
  if (!category || (head !== heads[0] && !groups[category].includes(head.id))) {
    showGroup(Object.keys(groups).find(key => groups[key].includes(head.id)) || 'Top picks');
  }
  selected=head;
  history.replaceState(null,'','#'+head.id);
  for(const button of $('heads').children)button.setAttribute('aria-pressed',button.id===head.id);
  $('mode').textContent=head.mode+' · Preview';
  const { gallons, reduction } = ratedUse(head);
  const difference = reduction ? ' · '+reduction+'% less than Symmons' : ' · Symmons baseline';
  const amazon = head.asin && 'https://www.amazon.com/dp/'+head.asin;
  $('product').innerHTML=`<small>${head.handheld ? 'Handheld' : 'Fixed'} · ${head.sku || 'Current'} · ${head.gpm} GPM</small>
    <h2>${head.name}</h2>${head.ratings ? '<b>'+head.ratings+'</b>' : ''}
    <p class="usage">${gallons} gal in 10 min at rated flow${difference}</p>
    <p>${head.copy}</p><p>${head.fit}</p>`;
  for(const [url,caption] of [[head.url,head.store+' ↗'],[amazon,'Amazon ↗'],[head.spec,head.id==='waterpik'?'Mist listing ↗':'Specifications ↗'],[head.tracker,'Price tracker ↗']]){
    if (!url) continue;
    const a=document.createElement('a');
    a.textContent=caption;a.href=url;a.target='_blank';a.rel='noopener';
    $('product').append(a);
  }
  paint();
}
function showGroup(key) {
  category=key;
  for(const button of $('groups').children) button.setAttribute('aria-pressed',button.textContent===key);
  const ids=['current',...groups[key]];
  $('heads').style.setProperty('--cards',ids.length);
  $('heads').replaceChildren(...ids.map(id=>{
    const head=heads.find(h=>h.id===id);
    const button=document.createElement('button');
    button.id=head.id;
    const price=key==='Amazon' && head.asin ? 'Check price' : head.price;
    button.innerHTML=`<div class="meta"><small>${head.tag}</small><span>${price}</span></div><strong>${head.name}</strong>`;
    button.onclick=()=>select(head);
    return button;
  }));
}
for(const key of Object.keys(groups)){
  const button=document.createElement('button');
  button.textContent=key;
  button.onclick=()=>{
    showGroup(key);
    select(groups[key].includes(selected.id) ? selected : heads.find(h=>h.id===groups[key][0]));
  };
  $('groups').append(button);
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
