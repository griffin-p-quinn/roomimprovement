import { heads, groups, defaults, simulate, ratedUse } from './shower-model.js';
import { showerOffer } from './price-listings.js';
import { getPriceHistory, renderPriceHistoryChart } from './price-history.js';
import { usd } from './living-refresh.js';
import { createStage } from './shower-stage.js';

const $ = id => document.getElementById(id);
function fromHash() {
  const id = location.hash.slice(1);
  const head = heads.find(h => h.asin && id === h.id + '-amazon');
  if (head) showGroup('Amazon');
  else if (category === 'Amazon' && heads.some(h => h.asin && h.id === id)) showGroup('Top picks');
  return head || heads.find(h => h.id === id) || heads[0];
}
let selected = heads[0];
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
  const offer = showerOffer(head, category === 'Amazon');
  $('comparison-link').href = 'index.html#room=bath&tab=shower&item=' + offer.id;
  history.replaceState(null,'','#'+offer.id);
  const series = getPriceHistory(offer.id, offer.url);
  $('shower-chart').hidden = !series;
  if (series) {
    $('shower-source').textContent = offer.store + (offer.id === 'hansgrohe' ? ' · List price' : '') + ' · Price history';
    $('shower-history-link').href = 'prices.html?layout=shower&item=' + offer.id;
    renderPriceHistoryChart($('shower-history'), series);
  }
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
    const offer = showerOffer(head, key === 'Amazon');
    const h = getPriceHistory(offer.id, offer.url);
    const price = h?.latest ? usd(h.currentCents) + (offer.id === 'hansgrohe' ? ' list' : '') + (h.ok ? '' : '*') : head.price;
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
window.addEventListener('hashchange',()=>select(fromHash()));
select(fromHash());
play(playing);
