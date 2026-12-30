import * as T from 'three';
import {GLTFLoader} from './vendor/three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from './vendor/three/addons/libs/meshopt_decoder.module.js';
export function start(moving){
 const canvas=document.querySelector('#model'),status=document.querySelector('#loading');
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio,2));
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(35,1,.01,100);
 const pivot=new T.Group();
 scene.add(pivot,new T.HemisphereLight(0xfff5e7,0x97caff,2));
 for(const [x,y,z,c,p] of [[2,4,4,0xffedd0,2.8],[-3,2,-2,0x83eaff,4],[1,-1,-2,0xff5b9f,2]]){
  const light=new T.DirectionalLight(c,p);light.position.set(x,y,z);scene.add(light);
 }
 const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
 const cache=new Map();
 let serial=0,drag=false,visible=true,dirty=true;
 async function show(button){
  const id=button.dataset.id,token=++serial;
  status.textContent='…';
  try{
   if(!cache.has(id)){
    const {scene:object}=await loader.loadAsync('model/'+id+'.glb');
    const box=new T.Box3().setFromObject(object),center=box.getCenter(new T.Vector3());
    const group=new T.Group();object.position.sub(center);group.add(object);
    group.scale.setScalar(1/box.getBoundingSphere(new T.Sphere()).radius);
    cache.set(id,group);
   }
   if(token!==serial)return;
   pivot.clear();pivot.add(cache.get(id));pivot.rotation.set(.16,-.48,id==='lantern'?0:.68);
   dirty=true;status.textContent='';
   document.querySelectorAll('#objects button').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  }catch(e){if(token===serial)status.textContent='↻ Retry / 请重试'}
 }
 const controls=document.querySelectorAll('#objects button');
 controls.forEach(b=>b.onclick=()=>show(b));show(controls[0]);
 new ResizeObserver(()=>{
  const w=canvas.clientWidth,h=canvas.clientHeight;
  renderer.setSize(w,h,false);camera.aspect=w/h;
  camera.position.z=3.74/Math.min(camera.aspect,1);
  camera.updateProjectionMatrix();dirty=true;
 }).observe(canvas);
 new IntersectionObserver(([e])=>visible=e.isIntersecting).observe(canvas);
 document.addEventListener('motion',e=>moving=e.detail);
 canvas.onpointerdown=e=>{drag=true;canvas.setPointerCapture(e.pointerId)};
 canvas.onpointermove=e=>{if(drag){pivot.rotation.y+=e.movementX*.012;pivot.rotation.x+=e.movementY*.008;dirty=true}};
 canvas.onlostpointercapture=()=>drag=false;
 canvas.onkeydown=e=>{
  if(!e.key.startsWith('Arrow'))return;
  e.preventDefault();pivot.rotation.y+=e.key==='ArrowLeft'?-.25:e.key==='ArrowRight'?.25:0;
  pivot.rotation.x+=e.key==='ArrowUp'?-.25:e.key==='ArrowDown'?.25:0;dirty=true;
 };
 let last=0;
 renderer.setAnimationLoop(t=>{
  if(!visible||t-last<32)return;
  if(moving&&!drag){pivot.rotation.y+=.00033*Math.min(t-last,50);dirty=true}
  last=t;if(dirty){renderer.render(scene,camera);dirty=false}
 });
}
