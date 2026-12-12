import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { buildRoom } from './roomstack-models.js';
import { scanPlace } from './apartment.js';
import { scenes } from './reveal-scenes.js';

const $ = id => document.getElementById(id);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const initial = location.hash.slice(1);
const mode = new URLSearchParams(location.search).get('view');
let photos = mode ? mode === 'render' : !['bedroom', 'bedroom2', 'living'].includes(initial);
let index = Math.max(0, scenes.findIndex(s => s.id === initial));
let renderer, overhead = false, evening = true, animation, timer;
const cache = new Map();
const material = color => new T.MeshStandardMaterial({color,roughness:.79});
function block(parent, size, pos, mat, radius = 0) {
  const mesh = new T.Mesh(radius ? new RoundedBoxGeometry(...size,3,radius) : new T.BoxGeometry(...size),
    typeof mat === 'string' ? material(mat) : mat);
  mesh.position.set(...pos);
  parent.add(mesh);
  return mesh;
}
function texture(draw){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=512;
  draw(canvas.getContext('2d'));
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  return map;
}
const fade=texture(ctx=>{
  const g=ctx.createRadialGradient(256,256,0,256,256,256);
  g.addColorStop(0,'white');g.addColorStop(.23,'#ffffff99');g.addColorStop(.57,'#ffffff30');g.addColorStop(1,'#ffffff00');
  ctx.fillStyle=g;ctx.fillRect(0,0,512,512);
});
const print=texture(c=>{
  c.fillStyle='#eee0bc';c.fillRect(0,0,512,512);
  c.fillStyle='#cd5526';c.beginPath();c.arc(321,170,104,0,Math.PI*2);c.fill();
  for(const [y,color] of [[280,'#c4925b'],[350,'#597161'],[419,'#153836']]){
    c.fillStyle=color;c.beginPath();c.moveTo(0,y);
    c.bezierCurveTo(180,y-180,285,y+133,512,y-62);c.lineTo(512,512);c.lineTo(0,512);c.fill();
  }
});
function art(wall,x,y,z,w,h,angle=0){
  const frame=new T.Group();wall.add(frame);frame.position.set(x,y,z);frame.rotation.y=angle;
  block(frame,[w,h,.026],[0,0,0],'#754327');
  block(frame,[w-.035,h-.035,.01],[0,0,.017],'#ffeed0');
  const paper=new T.Mesh(new T.PlaneGeometry(w-.108,h-.115),new T.MeshStandardMaterial({map:print}));
  paper.position.z=.024;frame.add(paper);
}
function shade(root,x,z,w,d,y=.009,opacity=.57) {
  const shadow=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({
    map:fade,transparent:true,color:'#271306',depthWrite:false,opacity,
  }));
  shadow.rotation.x=-Math.PI/2;shadow.position.set(x,y,z);root.add(shadow);
}
function light(root,pos,intensity,range,globe=false) {
  const lamp=new T.PointLight('#ffaf5b',intensity,range,1.75);
  lamp.position.set(...pos);root.add(lamp);
  if(!globe)return;
  const bulb=new T.Mesh(new T.SphereGeometry(.078,24,20),new T.MeshBasicMaterial({color:'#fff1bc'}));
  bulb.position.copy(lamp.position);root.add(bulb);
  const halo=new T.Sprite(new T.SpriteMaterial({map:fade,color:'#ffac51',opacity:.56,blending:T.AdditiveBlending,depthWrite:false}));
  halo.position.copy(lamp.position);halo.scale.setScalar(.84);root.add(halo);
}
function dressRoom(model,room,night,key){
  const {root,walls,furniture}=model;
  if(room==='bedroom'){
    // Concept finishes only. The planner remains the source of furniture footprints.
    for(const part of walls[1].children) if(part.userData.surface==='wall')part.material=material('#244740');
    art(walls[3],1.58,1.75,.025,.55,.71);
    const walnut=material('#955333');
    for(let i=0;i<31;i++){
      block(walls[1],[.02,1.13,.038],[3.449,.565,1.065+i*.056],walnut);
    }
    block(walls[1],[.04,.021,1.74],[3.44,1.145,1.91],'#bd9058');
    const blanket=material('#bc572f');
    block(root,[.58,.065,1.51],[1.91,.586,2.006],blanket,.03);
    block(root,[.58,.365,.029],[1.91,.426,2.75],blanket,.014);
    for(const x of [1.69,1.72,2.10,2.13]){
      block(root,[.012,.005,1.48],[x,.619,2.006],'#efc896');
      block(root,[.012,.345,.003],[x,.428,2.765],'#efc896');
    }
    for(const z of [1.63,2.34]){
      const pillow=block(root,[.26,.33,.49],[2.98,.735,z],'#e9cf9f',.105);
      pillow.rotation.z=-.27;
    }
    const rug=block(root,[2.10,.006,1.04],[2.07,.004,1.15],'#947250');
    for(let i=0;i<13;i++) block(rug,[.016,.002,1.01],[-.96+i*.16,.004,0],'#dac392');
    block(walls[1],[.17,.032,.04],[3.38,1.533,1.26],'#bb9859');
    if(night){
      light(walls[1],[3.275,1.526,1.26],1.3,2.1,true);
      light(root,[.32,.97,.35],.49,1.28);
      light(root,[2.13,.18,1.22],.42,1.25);
    }else{
      const bulb=new T.Mesh(new T.SphereGeometry(.078,24,20),material('#fff1dc'));
      bulb.position.set(3.275,1.526,1.26);
      walls[1].add(bulb);
    }
  } else if(room==='living'){
    if(night)for(const [x,y,z] of [[-.5,1.75,-.18],[-1.55,.61,-.18],[.91,-2.94,-.34],[1.76,-.94,-.04]]){
      light(root,scanPlace(x,y,z),1.8,2.72);
    }
  } else if(room==='bedroom2'){
    const [paint,throwColor,pillow,rug] = {
      'bedroom-2-tucked':['#819064','#79803c','#38492f','#b69b75'],
      'bedroom-2-desk-swap':['#284558','#ce812c','#172e49','#576678'],
      'bedroom-2-desk-cart':['#b26343','#a94d30','#512937','#9a5037'],
      'bedroom-2-window-desk':['#e9d6b5','#b56832','#c88029','#be9f72'],
      'bedroom-2-entry-desk':['#5d2938','#68182c','#bc8a97','#ab8780'],
      'bedroom-2-door-chest':['#e6ddcb','#417976','#40726c','#c5ad96'],
    }[key];
    const right = key === 'bedroom-2-entry-desk';
    walls[right ? 1 : 0].children.find(m=>m.userData.surface==='wall').material=material(paint);
    if (right) art(walls[1],2.42,1.5,.85,.82,.55,-Math.PI/2);
    else if (key === 'bedroom-2-door-chest') art(walls[2],1.36,1.5,3.10,.65,.52,Math.PI);
    else art(walls[0],.022,1.71,1.98,.56,.69,Math.PI/2);
    const bed=furniture.getObjectByName('Bed');
    const textiles=bed.children.filter(o=>o.userData.surface==='textile');
    textiles.at(-1).material=material(throwColor);
    for(const z of [-.27,.27]){
      const cushion=block(bed,[.17,.31,.45],[-.43,.68,z],pillow,.07);
      cushion.rotation.z=.25;
    }
    furniture.getObjectByName('Area rug').children[1].material=material(rug);
    if(night){
      light(root,furniture.getObjectByName('Dresser lamp').position.clone().add(new T.Vector3(-.13,.29,0)).toArray(),1.14,2.3);
      light(root,[.67,1.24,.31],.65,2.4);
    }
  } else if(room==='kitchen'){
    if(night)for(const z of [1.16,1.83,2.29])light(root,[.74,1.48,z],.68,1.12);
  } else if(room==='bath'&&night){
    light(root,scanPlace(1.4,.48,.52),1.45,2.3);
    light(root,scanPlace(2.01,.78,.06),.81,1.87);
  }
  if(night)furniture.traverse(m=>{
    if(m.material?.emissive?.getHex())m.material.emissiveIntensity=1.3;
  });
}
function stage(room,key,after){
  const night=after&&evening;
  const id=key+night;
  if(cache.has(id))return cache.get(id);
  const model=buildRoom(room,key);
  const {root,center,furniture}=model;
  const scene=new T.Scene();
  scene.add(root);
  if(after)dressRoom(model,room,night,key);
  const base=center.y;
  for(const item of furniture.children){
    const bounds=new T.Box3().setFromObject(item);
    if(bounds.isEmpty()||bounds.min.y>base+.18||bounds.max.y<base+.1)continue;
    const size=bounds.getSize(new T.Vector3()),p=bounds.getCenter(new T.Vector3());
    shade(root,p.x,p.z,size.x*1.47+.15,size.z*1.47+.15,base+.012);
  }
  const hemi=new T.HemisphereLight(night?'#b2c9f3':'#fff7e9',night?'#976349':'#b1a398',night ? .87 : 2.06);
  const keyLight=new T.DirectionalLight(night?'#ffd2a1':'#fff3d8',night?1.34:2.35);
  keyLight.position.copy(center).add(new T.Vector3(room==='bedroom'?-3:3,5.6,3.1));
  keyLight.target.position.copy(center);keyLight.castShadow=true;
  const r=room==='living'?4.7:2.9;
  Object.assign(keyLight.shadow.camera,{left:-r,right:r,bottom:-r,top:r,near:.1,far:16});
  keyLight.shadow.camera.updateProjectionMatrix();
  keyLight.shadow.mapSize.set(1536,1536);keyLight.shadow.normalBias=.009;
  const rim=new T.DirectionalLight('#b7deff',night?1.65:.82);
  rim.position.set(1,2,-4);
  scene.add(hemi,keyLight,keyLight.target,rim);
  root.traverse(o=>{
    if(o.isMesh&&!o.material.transparent){o.castShadow=true;o.receiveShadow=true;}
  });
  model.scene=scene;
  model.shadow=keyLight.shadow;
  cache.set(id,model);
  return model;
}
function render(){
  if(!renderer||photos)return;
  const {room,before,after,bearing}=scenes[index];
  const pair=[stage(room,before,false),stage(room,after,true)];
  const {clientWidth:w,clientHeight:h}=$('scene');
  if(!w||!h)return;
  const ratio=Math.min(devicePixelRatio+0.4,2,1800/Math.max(w,h));
  renderer.setSize(Math.round(w*ratio),Math.round(h*ratio),false);
  const cam=new T.OrthographicCamera(-1,1,1,-1,.1,50);
  const target=pair[0].center.clone();target.y=.78;
  const yaw=overhead?0:bearing,tilt=overhead?Math.PI/2-.001:.52;
  cam.position.copy(target).addScaledVector(new T.Vector3(Math.sin(yaw)*Math.cos(tilt),Math.sin(tilt),Math.cos(yaw)*Math.cos(tilt)),12);
  cam.lookAt(target);cam.updateMatrixWorld();
  const bounds=new T.Box3();
  for(const model of pair){
    if(room==='bath'){
      // Cut the entry door and projecting shower panels away with the front wall.
      model.furniture.getObjectByName('Bathroom door').visible=overhead;
      model.furniture.getObjectByName('Shower enclosure').visible=overhead;
    }
    model.walls.forEach((wall,i)=>wall.visible=!overhead&&(i===(yaw>0?0:1)||i===3));
    model.root.updateMatrixWorld(true);
    model.root.traverseVisible(o=>{
      if(!o.isMesh||o.material.transparent)return;
      if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();
      const view=new T.Matrix4().multiplyMatrices(cam.matrixWorldInverse,o.matrixWorld);
      bounds.union(o.geometry.boundingBox.clone().applyMatrix4(view));
    });
  }
  const middle=bounds.getCenter(new T.Vector3()),size=bounds.getSize(new T.Vector3());
  const span=Math.max(size.y,size.x*h/w)*.54;
  Object.assign(cam,{left:middle.x-span*w/h,right:middle.x+span*w/h,top:middle.y+span,bottom:middle.y-span});
  cam.updateProjectionMatrix();
  pair.forEach(({scene,shadow},i)=>{
    const canvas=$(i?'after':'before');
    canvas.width=renderer.domElement.width;canvas.height=renderer.domElement.height;
    renderer.render(scene,cam);
    canvas.getContext('2d').drawImage(renderer.domElement,0,0);
    // Only the snapshots stay on screen. Release the large GPU target on mobile.
    shadow.dispose();
    shadow.map=null;
  });
  $('status').hidden=true;
}
function slide(value){
  $('split').value=Math.round(value);
  $('scene').style.setProperty('--pct',value+'%');
  $('split').setAttribute('aria-valuetext',Math.round(value)+'% current, '+Math.round(100-value)+'% proposed');
}
function stop(){
  cancelAnimationFrame(animation);
  $('run').textContent='▶  Replay reveal';animation=0;
}
function replay(){
  if(animation){stop();return;}
  const start=performance.now();
  $('run').textContent='Ⅱ  Pause reveal';
  function tick(now){
    const t=Math.min(1,(now-start)/3200);
    const ease=x=>.5-.5*Math.cos(Math.PI*x);
    slide(t<.7?100*(1-ease(t/.7)):38*ease((t-.7)/.3));
    if(t<1)animation=requestAnimationFrame(tick);else stop();
  }
  animation=requestAnimationFrame(tick);
}
function choose(i, showPhoto = photos) {
  stop();
  index = i;
  photos = showPhoto;
  const item = scenes[index];
  document.title = item.title + ' · Roomstack';
  document.body.classList.toggle('photos', photos);
  $('render').setAttribute('aria-pressed', photos);
  $('compare').setAttribute('aria-pressed', !photos);
  $('number').textContent = item.label + '   /   Makeover';
  $('name').textContent = item.title;
  $('about').textContent = item.copy + (item.room === 'bath'
    ? (photos ? ' The styling image reverses the sink and toilet.' : ' Use Overhead to see the door and shower enclosure.')
    : '');
  $('cost').textContent = item.cost;
  $('plan').href = item.plan;
  $('book').hidden = item.room !== 'bedroom2';
  $('photo').alt = item.alt;
  $('photo').src = $('enlarge').href = item.image;
  history.replaceState(null, '', (photos ? '?view=render' : '?view=compare') + '#' + item.id);
  document.querySelectorAll('footer button').forEach((b,n)=>b.setAttribute('aria-pressed',i===n));
  if (photos) return;
  if (!renderer) {
    try {
      renderer = new T.WebGLRenderer({alpha:true,antialias:true});
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = T.PCFSoftShadowMap;
      renderer.toneMapping = T.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.16;
    } catch {
      $('status').textContent = 'WebGL is unavailable. You can still view the styled render or open the floor plan.';
      document.querySelectorAll('.tools button, .caption button, #split').forEach(b=>b.disabled=true);
      return;
    }
  }
  render();
  slide(38);
  if (!reduced.matches) replay();
}
scenes.forEach(({label,title,image}, i) => {
  const b = document.createElement('button');
  b.innerHTML = `<img alt="" src="${image}"><span><small>${label}</small>${title}</span>`;
  b.onclick = () => {
    choose(i);
    if (matchMedia('(max-width: 870px)').matches) $('number').scrollIntoView();
  };
  document.querySelector('footer').append(b);
});
$('render').onclick = () => choose(index,true);
$('compare').onclick = () => choose(index,false);
$('split').oninput=e=>{stop();slide(Number(e.target.value))};
$('split').onpointerdown=stop;
$('run').onclick=replay;
$('original').onclick=()=>{stop();slide(100)};
$('proposal').onclick=()=>{stop();slide(0)};
$('angle').onclick=()=>{stop();overhead=!overhead;$('angle').textContent=overhead?'Cutaway':'Overhead';render()};
$('light').onclick=()=>{stop();evening=!evening;$('light').setAttribute('aria-pressed',evening);render()};
$('save').onclick=()=>{
  stop();
  const out=document.createElement('canvas'),ctx=out.getContext('2d');
  const w=out.width=$('before').width,h=out.height=$('before').height;
  const x=Math.round(w*Number($('split').value)/100);
  ctx.fillStyle='#19372f';ctx.fillRect(0,0,w,h);
  ctx.drawImage($('after'),0,0);
  if(x>0)ctx.drawImage($('before'),0,0,x,h,0,0,x,h);
  if(x>0&&x<w){ctx.fillStyle='#f1d8a7';ctx.fillRect(x-1,0,2,h)}
  const link=document.createElement('a');
  link.download='roomstack-'+scenes[index].id+'.png';link.href=out.toDataURL();link.click();
};
choose(index);
window.addEventListener('hashchange', () => {
  const next = scenes.findIndex(scene => scene.id === location.hash.slice(1));
  if (next >= 0 && next !== index) choose(next);
});
window.addEventListener('resize',()=>{clearTimeout(timer);timer=setTimeout(render,120)});
