import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { outlet, width, depth, point } from './shower-model.js';

const V = (x,y,z) => new T.Vector3(x,y,z);
const paint = (color, roughness=.65, metalness=0) => new T.MeshStandardMaterial({color,roughness,metalness});
const chrome = paint('#b4d6df',.23,.48);
const dark = paint('#152538');
const gold = paint('#f5b638');
const white = paint('#fffaf1');
const skin = paint('#f6b68a');
function add(parent, geom, mat, x=0,y=0,z=0) {
  const mesh = new T.Mesh(geom,mat);
  mesh.position.set(x,y,z);
  mesh.castShadow = mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
function group(parent,x=0,y=0,z=0) {
  const g = new T.Group();
  parent.add(g);
  g.position.set(x,y,z);
  return g;
}
function ball(parent,mat,x,y,z,w,h=w,d=w) {
  const mesh=add(parent,new T.SphereGeometry(1,24,16),mat,x,y,z);
  mesh.scale.set(w,h,d);
  return mesh;
}
function box(parent,mat,x,y,z,w,h,d,r=.005) {
  return add(parent,new RoundedBoxGeometry(w,h,d,3,r),mat,x,y,z);
}
function line(parent,mat,r,...path) {
  return add(parent,new T.TubeGeometry(new T.CatmullRomCurve3(path.map(p=>V(...p))),24,r,8,false),mat);
}
function makePippi(scene) {
  const body=group(scene);
  body.rotation.y=-1.08;
  const yellow=paint('#ffaf12',.35), trim=paint('#eb6915'), hair=paint('#ea9626'), pink=paint('#de6459');
  const head=group(body);
  // A waterproof jacket and an exaggerated, springy ponytail.
  box(body,yellow,0,-.42,0,.32,.55,.231,.09);
  box(body,dark,0,-.41,.115,.011,.48,.01);
  box(body,trim,0,-.205,.125,.023,.046,.018);
  ball(body,yellow,0,-.172,-.075,.198,.091,.111);
  ball(body,skin,0,-.104,0,.057,.085,.057);
  line(body,yellow,.034,[-.155,-.186,-.042],[-.116,-.145,.065],[0,-.162,.106],[.116,-.145,.065],[.155,-.186,-.042]);
  box(head,skin,0,0,0,.193,.221,.193,.084);
  ball(head,hair,0,.035,-.032,.114,.121,.107);
  const tail=group(head,0,.11,-.104);
  ball(tail,pink,0,0,0,.045,.039,.042);
  line(tail,gold,.048,[0,0,-.015],[0,.038,-.068],[0,.023,-.126],[.01,-.076,-.163]);
  ball(tail,gold,.01,-.076,-.163,.048);
  for(let i=0;i<7;i++) {
    const lock=ball(head,i%2?gold:paint('#ffc84d'),(i-3)*.028,.096-.005*(i-3)**2,.051,.032,.052,.051);
    lock.rotation.z=(3-i)*-.19-.36;
  }
  const eyes=[],arms=[];
  for(const s of [-1,1]){
    ball(head,skin,s*.093,-.003,0,.022,.03,.018);
    ball(head,pink,s*.103,-.025,.011,.008);
    ball(head,paint('#e88768'),s*.061,-.033,.089,.015,.008,.004);
    const eye=group(head,s*.041,.009,.094);
    eyes.push(eye);
    ball(eye,white,0,0,0,.023,.026,.007);
    ball(eye,dark,-.003,.001,.006,.013,.018,.005);
    ball(eye,white,0,.009,.011,.004);
    line(head,paint('#74442d'),.004,[s*.02,.046,.097],[s*.045,.052,.094],[s*.062,.043,.086]);
    const arm=group(body,s*.168,-.234,0);
    arms.push(arm);
    ball(arm,yellow,0,0,0,.064,.066,.071);
    line(arm,yellow,.058,[0,0,0],[s*.04,-.155,.01],[s*.03,-.248,.121]);
    ball(arm,trim,s*.03,-.25,.127,.057,.05,.057);
    ball(arm,skin,s*.03,-.277,.171,.048,.045,.054);
    ball(arm,skin,s*.008,-.252,.199,.024);
  }
  ball(head,skin,0,-.011,.098,.014,.012,.012);
  const mouth=ball(head,paint('#582a2b'),0,-.055,.092,.024,.012,.006);
  return { body, react(hits,time) {
    const flinch=hits ? .5+.5*Math.sin(time*10) : 0;
    head.rotation.x=hits ? -.18-.105*flinch : -.035;
    tail.rotation.x=.25+Math.sin(time*5)*.065+flinch*.44;
    mouth.scale.y=hits ? .019+.008*flinch : .005;
    eyes.forEach(eye=>eye.scale.y=hits ? .11 : 1);
    arms.forEach((arm,i)=>{
      arm.rotation.x=hits ? -.92-.20*flinch : -.15;
      arm.rotation.z=(i?1:-1)*(hits ? .41:.08);
    });
  }};
}

function showerHead(scene) {
  const pivot=group(scene);
  const rim=add(pivot,new T.CylinderGeometry(1,.84,.034,48),chrome,-.019);
  const disc=add(pivot,new T.CylinderGeometry(.93,.93,.005,48),white,-.002);
  rim.rotation.z=disc.rotation.z=-Math.PI/2;
  const handle=group(scene);
  line(handle,chrome,.017,[0,0,0],[-.028,-.075,0],[-.04,-.209,0]);
  const hose=line(scene,chrome,.009,[0,0,0],[.023,-.22,0],[.03,-.55,0],[.01,-.65,0],[0,-.7,0]);
  const arm=line(scene,chrome,.013,[-.018,-.065,0],[.051,-.065,0],[.099,.009,0],[.132,.015,0]);
  ball(arm,chrome,.132,.015,0,.021);
  ball(arm,chrome,.005,-.065,0,.022,.051,.051);
  const charcoal=paint('#242e35',.32,.22);
  return (model,controls)=>{
    const y=controls.mount/100;
    pivot.position.set(outlet,y,0);
    pivot.rotation.z=-controls.angle*Math.PI/180;
    arm.position.y=y;
    for(const m of [rim,disc]) m.scale.set(model.radius,1,model.radius);
    handle.visible=hose.visible=model.id!=='current';
    rim.material=handle.children[0].material=model.id==='waterpik'?charcoal:chrome;
    disc.material=model.id==='waterpik'?dark:white;
    handle.position.set(.132,y+.015,0);
    hose.position.copy(handle.position).add(V(-.04,-.209,0));
  };
}

export function createStage(container) {
  const renderer=new T.WebGLRenderer({antialias:true,alpha:false});
  container.append(renderer.domElement);
  renderer.setPixelRatio(Math.min(2,window.devicePixelRatio));
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  const scene=new T.Scene();
  scene.background=new T.Color('#285465');
  const camera=new T.OrthographicCamera(-1,1,1,-1,.01,10);
  const wall=paint('#366679',.38), grout=paint('#67919a');
  box(scene,grout,depth/2,1.2,-width/2-.02,2.6,2.8,.02);
  const tile=new RoundedBoxGeometry(.134,.134,.012,1,.004);
  for(let i=-6;i<13;i++)for(let j=3;j<19;j++){
    const m=add(scene,tile,wall,i*.137,j*.137,-width/2-.005);
    m.castShadow=false;
  }
  box(scene,paint('#c6dede'),-.025,1.1,0,.05,2.3,width);
  box(scene,paint('#6b99a3'),-.19,1.1,.40,.31,2.3,.05);
  const lamp=new T.DirectionalLight('#fff1d7',2.2);
  lamp.position.set(.36,2.6,1);
  lamp.target.position.set(.47,1.35,0);
  lamp.castShadow=true;
  Object.assign(lamp.shadow.camera,{left:-1,right:1,top:1,bottom:-1,near:.01,far:5});
  lamp.shadow.mapSize.set(1024,1024);
  lamp.shadow.normalBias=.003;
  const rim=new T.DirectionalLight('#92eaff',2.1);
  rim.position.set(.9,.9,-1);
  scene.add(new T.HemisphereLight('#ebf8ff','#ffcfac',1.6),lamp,lamp.target,rim);
  const pippi=makePippi(scene);
  const moveHead=showerHead(scene);
  const water=new T.InstancedMesh(new T.SphereGeometry(1,6,4),
    new T.MeshBasicMaterial({color:'#a0efff',transparent:true,opacity:.76,depthWrite:false}),2400);
  water.frustumCulled=false;
  scene.add(water);
  const dummy=new T.Object3D(), axis=V(0,1,0), dir=V(0,0,0);
  let settings, rays, head, hits, frame, seconds=0, last=0, playing=false;
  function draw() {
    if(!settings)return;
    pippi.react(hits,seconds);
    let count=0;
    const drop=(x,y,z,len,r)=>{
      dummy.position.set(x,y,z);
      dummy.quaternion.setFromUnitVectors(axis,dir.normalize());
      dummy.scale.set(r,len,r);
      dummy.updateMatrix();
      water.setMatrixAt(count++,dummy.matrix);
    };
    rays.forEach((ray,i)=>{
      const steps=head.id==='current'?9:11;
      for(let j=0;j<steps;j++){
        const t=((j+ray.phase+seconds*steps/ray.end)%steps)*ray.end/steps;
        const [x,y,z]=point(ray,t);
        dir.set(ray.vx,ray.vy-9.81*t,ray.vz);
        drop(x,y,z,Math.min(head.streak*.5,ray.end*head.speed/steps*.55),head.id==='current' ? .00165 : .00125);
      }
      if (ray.hit==='stall')return;
      const [x,y,z]=point(ray,ray.end);
      const a=i*2.4;
      const t=(seconds+ray.phase*.18)%.18;
      dir.set(-.54,.84*Math.cos(a)-9.81*t,Math.sin(a)*.95);
      drop(x-.54*t,y+.84*Math.cos(a)*t-4.905*t*t,z+.95*Math.sin(a)*t,.005,.0025);
    });
    water.count=count;
    water.instanceMatrix.needsUpdate=true;
    renderer.render(scene,camera);
  }
  function resize(){
    const w=container.clientWidth,h=container.clientHeight;
    if (!w||!h||!settings)return;
    renderer.setSize(w,h,false);
    const high=Math.max(settings.height/100,settings.mount/100+.07);
    const low=Math.min(settings.height/100-.42,settings.mount/100-.22);
    const cy=(high+low)/2;
    const half=Math.max((high-low)*.73,.54*h/w);
    Object.assign(camera,{left:-half*w/h,right:half*w/h,top:half,bottom:-half});
    camera.position.set(.095,cy+.05,2);
    camera.lookAt(.43,cy,0);
    camera.updateProjectionMatrix();
    draw();
  }
  new ResizeObserver(resize).observe(container);
  function tick(now) {
    if(!playing)return;
    if(now-last>=1000/45){
      seconds+=Math.min(.05,(now-last)/1000);
      last=now;
      draw();
    }
    frame=requestAnimationFrame(tick);
  }
  return {
    update(model,controls,streams){
      settings=controls;head=model;rays=streams;
      hits=rays.some(ray=>ray.hit==='face');
      moveHead(model,controls);
      pippi.body.position.set(outlet+controls.distance/100+.096,controls.height/100-.15,0);
      resize();
    },
    play(active){
      cancelAnimationFrame(frame);
      playing=active;
      if(playing)tick(performance.now());
    },
  };
}
