const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const header=$('header'),motion=$('#motion'),caption=$('#caption');
let cn=(localStorage.language||navigator.language).startsWith('zh');
let moving=localStorage.motion?localStorage.motion==='on':!matchMedia('(prefers-reduced-motion: reduce)').matches;
let custom=false,ratio=9/16;
const clock=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Shanghai',hour:'2-digit',minute:'2-digit'});
function updateClock(){$('time').textContent=clock.format(new Date())+' UTC+8'}
updateClock();setInterval(updateClock,10000);
function language(){
 document.documentElement.lang=cn?'zh-Hans':'en';
 document.title=cn?'梁洛铭 · 互动作品集':'Luoming Liang — Creative Developer';
 all('[data-cn]').forEach(el=>{el.dataset.en??=el.textContent;el.textContent=cn?el.dataset.cn:el.dataset.en});
 $('#lang').textContent=cn?'EN':'中文';
 all('.play').forEach(a=>a.href=cn?'/KEXIN/':'/KEXIN/?lang=en');
 if(!custom)caption.value=cn?'今夜，一尾锦鲤游过钱塘江的天际线。':'Tonight a silver koi swims above Hangzhou.';
 setMotion();fit();
}
$('#lang').onclick=()=>{cn=!cn;localStorage.language=cn?'zh':'en';language()};
function setMotion(){
 motion.textContent=moving?(cn?'Ⅱ 暂停动态':'Ⅱ PAUSE MOTION'):(cn?'▷ 开启动态':'▷ PLAY MOTION');
 document.dispatchEvent(new CustomEvent('motion',{detail:moving}));
}
motion.onclick=()=>{moving=!moving;localStorage.motion=moving?'on':'off';setMotion();if(!moving)ctx.clearRect(0,0,w,h)};
function select(group,b){all(group+' button').forEach(el=>el.setAttribute('aria-pressed',String(el===b)))}
all('#ratios button').forEach((b,i)=>b.onclick=()=>{ratio=[9/16,1,16/9][i];select('#ratios',b);fit()});
function fit(){
 const f=$('#frame'),sub=$('#sub'),width=Math.min($('.preview').clientWidth,336*ratio);
 f.style.width=width+'px';f.style.height=width/ratio+'px';
 sub.textContent=caption.value.trim();
 let size=Math.floor(Math.min(30,width*.11,width/ratio*.16));
 do{sub.style.fontSize=size+'px';size--}while(size>9&&sub.offsetHeight>f.clientHeight*.64);
}
caption.oninput=()=>{custom=true;fit()};
new ResizeObserver(fit).observe($('.preview'));
const canvas=$('#sky'),ctx=canvas.getContext('2d');
let w,h,visible=true,trail=[],last=0;
const rain=Array.from({length:130},()=>[Math.random(),Math.random(),.4+Math.random()]);
new ResizeObserver(()=>{
 w=canvas.width=header.clientWidth;h=canvas.height=header.clientHeight;
}).observe(header);
new IntersectionObserver(([e])=>visible=e.isIntersecting).observe(header);
header.onpointermove=e=>{
 if(!moving||e.pointerType==='touch')return;
 const box=header.getBoundingClientRect();
 trail.push([e.clientX-box.left,e.clientY-box.top,1,Math.random()*2-1]);
 if(trail.length>38)trail.shift();
};
function draw(t){
 requestAnimationFrame(draw);
 if(!visible||!moving||t-last<31)return;
 last=t;ctx.clearRect(0,0,w,h);
 for(const [x,y,v] of rain){
  let yy=(y*h+t*.23*v)%h,xx=(x*w-yy*.27+w)%w;
  ctx.strokeStyle='rgba(162,223,255,'+(.115*v)+')';ctx.beginPath();ctx.moveTo(xx,yy);ctx.lineTo(xx-3*v,yy+11*v);ctx.stroke();
 }
 ctx.globalCompositeOperation='lighter';
 // Glints run along the scales and split into two streams at the tail.
 if(w>700 && w/h>1.3){
  for(let j=0;j<54;j++){
   const r=(j*.38197+t*.00018)%1;
   const offset=Math.sin(j*18.31);
   const x=w*(.476+.535*r), y=h*(.333-.034*Math.sin(r*4)+offset*(.012+.058*Math.sin(r*4)**2+.13*Math.max(0,r-.52)));
   ctx.fillStyle='rgba('+(r<.62?'63,223,255,':'255,63,128,')+(.5*Math.sin(Math.PI*r)**2)+')';
   ctx.fillRect(x,y,1+3*r,1.5);
  }
 }
 for(let k=0;k<30;k++){
  const x=w*(.5+.47*k/30),y=h*(.69+.13*Math.sin(71*k));
  ctx.fillStyle='rgba(66,173,255,'+(.18+.15*Math.sin(t*.002+k))+')';ctx.fillRect(x,y,1.7,2.8);
 }
 trail=trail.filter(a=>a[2]>0);
 trail.forEach(a=>{
  ctx.fillStyle=(a[3]<0?'rgba(45,209,255,':'rgba(255,75,139,')+a[2]+')';
  ctx.beginPath();ctx.arc(a[0],a[1],1.8*a[2],0,7);ctx.fill();
  a[2]-=.045;a[1]-=.8;a[0]+=a[3];
 });
 ctx.globalCompositeOperation='source-over';
}
language();requestAnimationFrame(draw);
const watch=new IntersectionObserver(([e])=>{
 if(!e.isIntersecting)return;
 watch.disconnect();
 import('./objects.js').then(m=>m.start(moving)).catch(()=>{
  $('#loading').textContent=cn?'请开启 WebGL 2 查看模型':'Enable WebGL 2 to see this model';
 });
},{rootMargin:'360px'});
watch.observe($('#stage'));
