// Backrooms — Nivel 0 · v1.0 · index.html + style.css + main.js (todo en la raíz)
(()=>{
const BK=window.BK={},ITEMS={},PROPS={},LEVELS={},ENTS={},ents=[];let LV=null,H=2.6,vhsRT=null,vhsMat=null,vhsScene=null,vhsCam=null;
const $=i=>document.getElementById(i)||(console.warn('Falta #'+i),{style:{},classList:{add(){},remove(){},toggle(){}},addEventListener(){},appendChild(){},setAttribute(){}}),S=4,CH=8,T=.3,m=(a,b)=>((a%b)+b)%b,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const isTouch=matchMedia('(pointer: coarse)').matches||'ontouchstart' in window;
if(isTouch)document.body.classList.add('touch');BK.low=isTouch;
const cfg={sens:1,fov:75,q:isTouch?.85:1,vol:.7,calm:false,keepInv:false,retro:true,vhs:true,...JSON.parse(localStorage.getItem('bk_cfg')||'{}')};
const saveCfg=()=>localStorage.setItem('bk_cfg',JSON.stringify(cfg));
const hash=(a,b,c,d)=>{let h=Math.imul(a|0,374761393)^Math.imul(b|0,668265263)^Math.imul(c|0,2147483629)^Math.imul(d|0,1274126177);h=Math.imul(h^h>>>13,1274126177);h^=h>>>16;return(h>>>0)/4294967296};
// Cotas por sala/zona: cada zona (centro en múltiplos de zone) tiene una cota propia y entre
// zonas el suelo sube/baja en rampa suave (meseta en el centro de cada sala, rampa en el borde).
// Sin bloques: el suelo y el techo de cada chunk siguen esta cota y todo se apoya en ella.
const sstep=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
function zoneElev(i,j){const e=LV&&LV.elev;if(!e)return 0;if(!i&&!j)return 0;
 let v=0,w=0;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const k=(a||b)?.45:1;v+=hash(i+a,j+b,e.salt||77,G?G.seed:0)*k;w+=k}
 v=clamp((v/w-.5)*3.8,-1,1);return Math.round(v*e.amp/.3)*.3}
function elevAt(x,z){const e=LV&&LV.elev;if(!e||!G)return 0;const Z=e.zone||24;
 const tx=x/Z,tz=z/Z,i=Math.floor(tx),j=Math.floor(tz),fx=sstep((tx-i-.32)/.36),fz=sstep((tz-j-.32)/.36);
 const a=zoneElev(i,j),b=zoneElev(i+1,j),c=zoneElev(i,j+1),d=zoneElev(i+1,j+1);
 let y=a+(b-a)*fx+(c-a)*fz+(a-b-c+d)*fx*fz;
 const r=Math.hypot(x,z);if(r<Z)y*=sstep((r-Z*.35)/(Z*.65));return y}

// ---------- Renderer ----------
const canvas=$('game'),R=new THREE.WebGLRenderer({canvas,antialias:!isTouch,powerPreference:'high-performance'}),scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(cfg.fov,1,.05,62),FOG=0x6e6128;
scene.fog=new THREE.FogExp2(FOG,.07);R.setClearColor(FOG);R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=.82;const AMB_K=.62;const amb=new THREE.AmbientLight(0xcfc080,.32);const hemi=new THREE.HemisphereLight(0xfff0c0,0x4a3d1e,.16);scene.add(hemi);scene.add(amb);
const prat=()=>cfg.retro?(isTouch?.6:.5):cfg.q,resize=()=>{R.setPixelRatio(cfg.vhs?1:prat());R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.fov=cfg.fov;cam.updateProjectionMatrix();vhsSize()};
addEventListener('resize',resize);resize();BK.aniso=Math.min(8,R.capabilities.getMaxAnisotropy());R.autoClear=false;R.info.autoReset=false;
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();document.body.insertAdjacentHTML('beforeend','<div style="position:fixed;inset:0;z-index:99;background:#000;color:#d9c86a;padding:2em;font:16px monospace">El navegador ha perdido el contexto gráfico (suele pasar por falta de memoria). Recarga la página.</div>')});

// ---------- Texturas procedurales ----------
const tex=(s,f,rx,ry)=>{const c=document.createElement('canvas');c.width=c.height=s;f(c.getContext('2d'),s);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.NearestFilter;t.minFilter=THREE.NearestMipmapNearestFilter;t.anisotropy=4;t.repeat.set(rx,ry);return t};
const grain=(x,s,a)=>{for(let i=0;i<s*s*.35;i++){const v=Math.random()*a;x.fillStyle=Math.random()<.5?`rgba(0,0,0,${v})`:`rgba(255,240,150,${v*.6})`;x.fillRect(Math.random()*s|0,Math.random()*s|0,1,1)}};
const phong=t=>new THREE.MeshPhongMaterial({map:t,shininess:0,specular:0}); // iluminación por píxel
const pl=(t,y,r)=>{const p=new THREE.Mesh(new THREE.PlaneGeometry(160,160),phong(t));p.rotation.x=r;p.position.y=y;scene.add(p);return p};
const floor=pl(null,0,-Math.PI/2),ceil=pl(null,H,Math.PI/2);

// ---------- Mano en primera persona (escena aparte: nunca atraviesa paredes) ----------
const hand=new THREE.Scene(),handRoot=new THREE.Group(),hg=new THREE.Group(),hs={m:null,kind:'',raise:0,tilt:1.2},wg=new THREE.Group();let wristG=null,wristOn=false,wristK=0,wristT=0;handRoot.add(wg);wg.visible=false;
handRoot.add(hg);hand.add(handRoot);hand.add(new THREE.AmbientLight(0xffe8c0,.52));{const l=new THREE.PointLight(0xffe9c4,.6,4);l.position.set(.3,.5,.4);handRoot.add(l)}
const setHand=(m,kind,tilt)=>{hg.clear();hs.m=m;hs.kind=kind||'';hs.raise=0;hs.tilt=tilt||1.2;if(m)hg.add(m)};
// ---------- Estado ----------
const C={x:0,z:0},dr={x:0,z:0,d:0,yaw:-Math.PI/2,last:''},DX=[1,0,-1,0],DZ=[0,1,0,-1];
let slotFrom='inv',mapSel=null,cardT=0,cardPersist=false,intro=null,lowFx=false,tintK=-1,mdx=0,mdy=0,blackout=0,boK=1,nextBo=1e9,voidT=0,water=null,pt=0,hurtT=0,quitArm=false,slotCtx='load',pend=-1,delp=-1,evT={},G=null,mode='menu',started=false,pitch=0,sel=-1,dev=false;
const fresh=seed=>({v:2,level:'',flags:{},deaths:[],sl:100,slot:-1,exits:[],fx:{},cold:0,seed,x:0,z:0,yaw:0,hp:100,th:100,hu:100,st:100,sa:100,inv:Array(12).fill(null),taken:[],vis:[],exit:null,t:0});
const load=()=>{try{const s=JSON.parse(localStorage.getItem('bk_save'));return s&&s.v===2?s:null}catch(e){return null}};
const save=()=>{}; // el progreso solo se guarda al dormir (saveSlot)
const rndSeed=()=>{const p=parseInt(new URLSearchParams(location.search).get('seed'));return isNaN(p)?(Math.random()*1e9|0):p};
let toastT=0;const toast=(t,ms=2600)=>{const e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove('on'),ms)};

// ---------- Mundo procedural por sectores ----------
const chunks=new Map(),epoch=new Map(),queue=[];let pcx=NaN,pcz=NaN,nb=[],dirty=true,exitObj=null;
const wallGeo=new THREE.BoxGeometry(S,H,T),pilGeo=new THREE.BoxGeometry(.8,H,.8),panGeo=new THREE.BoxGeometry(1.2,.05,.5),sqGeo=new THREE.BoxGeometry(.6,.05,.6),itemGeo=new THREE.BoxGeometry(.24,.24,.24),bloodGeo=new THREE.CircleGeometry(1,10),bloodMat=new THREE.MeshBasicMaterial({color:0x3a0707,polygonOffset:true,polygonOffsetFactor:-1});
const wallMat=phong(null),litMat=new THREE.MeshBasicMaterial({color:0xe9dc9e}),redMat=new THREE.MeshBasicMaterial({color:0xd84f34}),deadMat=new THREE.MeshBasicMaterial({color:0x3a3820}),itemMats={};
// Cajas de pared con UV proporcional a su tamaño (el papel pintado no se deforma al cambiar la longitud)
const bx={},wbox=(w,d)=>{const k=w+'x'+d+'x'+H;if(bx[k])return bx[k];const g=new THREE.BoxGeometry(w,H+1.8,d),u=g.attributes.uv;for(let i=0;i<u.count;i++){if(i<8)u.setX(i,u.getX(i)*d/S);else if(i>=16&&i<24)u.setX(i,u.getX(i)*w/S);u.setY(i,u.getY(i)*(H+1.8)/H)}return bx[k]=g};
const sbx={},sbox=(w,h,d)=>{const k=w+'x'+h+'x'+d;if(sbx[k])return sbx[k];const g=new THREE.BoxGeometry(w,h,d),u=g.attributes.uv;for(let i=0;i<u.count;i++){if(i<8)u.setX(i,u.getX(i)*d/S);else if(i>=16&&i<24)u.setX(i,u.getX(i)*w/S);u.setY(i,u.getY(i)*h/H)}return sbx[k]=g};
const dbx={},dbox=(w,h,d)=>dbx[w+'x'+h+'x'+d]||(dbx[w+'x'+h+'x'+d]=new THREE.BoxGeometry(w,h,d));
const decM={steel:new THREE.MeshPhongMaterial({color:0x4a5258,shininess:30}),pipe:new THREE.MeshPhongMaterial({color:0x7a5a3c,shininess:40}),wood:new THREE.MeshPhongMaterial({color:0x5a3a22,shininess:25}),crate:new THREE.MeshPhongMaterial({color:0x5d5648,shininess:8}),line:new THREE.MeshPhongMaterial({color:0x9a8428,shininess:0}),barrel:new THREE.MeshPhongMaterial({color:0x44586a,shininess:35}),dark:new THREE.MeshPhongMaterial({color:0x2c2c30,shininess:10}),puddle:new THREE.MeshPhongMaterial({color:0x222a2e,shininess:120,specular:0x99aabb,transparent:true,opacity:.75,depthWrite:false}),carpet:new THREE.MeshPhongMaterial({color:0x8a7434,shininess:0}),sofa:new THREE.MeshPhongMaterial({color:0x7a3a44,shininess:4}),sofa2:new THREE.MeshPhongMaterial({color:0x3c4258,shininess:4}),chair:new THREE.MeshPhongMaterial({color:0x7a4a2c,shininess:14}),table:new THREE.MeshPhongMaterial({color:0x4a3826,shininess:22}),shelf:new THREE.MeshPhongMaterial({color:0x8a6a44,shininess:16}),plant:new THREE.MeshPhongMaterial({color:0x2e4a2a,shininess:6}),blue:new THREE.MeshPhongMaterial({color:0x3d5a78,shininess:3}),ice:new THREE.MeshPhongMaterial({color:0xd8ecf6,shininess:80,specular:0xaaccdd,transparent:true,opacity:.88}),rubble:new THREE.MeshPhongMaterial({color:0x4c463e,shininess:0}),hole:new THREE.MeshBasicMaterial({color:0x050403}),rim:new THREE.MeshPhongMaterial({color:0x6a5a30,shininess:5}),beam:new THREE.MeshPhongMaterial({color:0xb8a888,shininess:4}),glass:new THREE.MeshPhongMaterial({color:0xbfe0e2,transparent:true,opacity:.34,shininess:110,specular:0xddffff,depthWrite:false}),windowLit:new THREE.MeshBasicMaterial({color:0xf2e2b0}),curtain:new THREE.MeshPhongMaterial({color:0x8a5a4a,shininess:2}),ballR:new THREE.MeshPhongMaterial({color:0xd83a30,shininess:55}),ballB:new THREE.MeshPhongMaterial({color:0x2858c8,shininess:55}),ballY:new THREE.MeshPhongMaterial({color:0xe8b820,shininess:55}),ballG:new THREE.MeshPhongMaterial({color:0x28a848,shininess:55}),facade:new THREE.MeshPhongMaterial({color:0x9a8a72,shininess:3}),building:new THREE.MeshPhongMaterial({color:0x8d7f8c,shininess:8}),roof:new THREE.MeshPhongMaterial({color:0x4c4250,shininess:6}),skylight:new THREE.MeshBasicMaterial({color:0xd8f2f2}),rock:new THREE.MeshPhongMaterial({color:0x9a7448,shininess:0}),metal:new THREE.MeshPhongMaterial({color:0x596168,shininess:65,specular:0xaabbcc})},dm=k=>decM[k]||decM.steel;
let doorProto=null;
const hit=(a,x,z,r)=>{for(const b of a)if(x>b.x-b.w/2-r&&x<b.x+b.w/2+r&&z>b.z-b.d/2-r&&z<b.z+b.d/2+r)return true;return false};
const blocked=(x,z,r=.3)=>hit(nb,x,z,r);
const proto=I=>I.proto||(I.proto=I.model(THREE));
function spawnItem(g,items,key,id,x,z,k){const I=ITEMS[id],mesh=proto(I).clone();mesh.rotation.order='YXZ';mesh.rotation.y=(x*7.3+z*3.1)%6.28;mesh.position.y=elevAt(x,z)+(I.flat?.015:0);if(I.flat)mesh.rotation.x=-Math.PI/2;mesh.position.x=x;mesh.position.z=z;g.add(mesh);items.push({key,id,mesh,x,z,k})}
function build(cx,cz){
 const k=cx+','+cz,ep=epoch.get(k)||0,hh=(x,z,n)=>hash(x,z,n,G.seed+ep*7919),g=new THREE.Group(),boxes=[],W=[],P=[],L=[],items=[],d=new THREE.Object3D();
 const gen=LV.generate(cx,cz,hh,api)||{},props=[];
 if(!LV.void){const ox=(cx*CH-.5)*S,oz=(cz*CH-.5)*S,seg=LV.elev?16:1;
  const surf=(mat,up)=>{const geo=new THREE.PlaneGeometry(CH*S,CH*S,seg,seg);geo.rotateX(up?Math.PI/2:-Math.PI/2);
   const pos=geo.attributes.position,uv=geo.attributes.uv;
   for(let i=0;i<pos.count;i++){const wx=ox+CH*S/2+pos.getX(i),wz=oz+CH*S/2+pos.getZ(i);
    pos.setY(i,elevAt(wx,wz)+(up?H:0));uv.setXY(i,wx/160,wz/160)}
   geo.computeVertexNormals();const mm=new THREE.Mesh(geo,mat);mm.position.set(ox+CH*S/2,0,oz+CH*S/2);mm.userData.own=1;g.add(mm)};
  surf(floor.material,false);surf(ceil.material,true)}W.push(...(gen.walls||[]));P.push(...(gen.pillars||[]));L.push(...(gen.lights||[]));
 const exs=[],plats=gen.platforms||[];
 const inst=(geo,mat,arr,fn)=>{const mm=new THREE.InstancedMesh(geo,mat,Math.max(arr.length,1));arr.forEach((a,i)=>{d.rotation.y=0;d.scale.set(1,1,1);fn(a);d.updateMatrix();mm.setMatrixAt(i,d.matrix)});mm.count=arr.length;mm.frustumCulled=false;g.add(mm)};
  const grp=(arr,key)=>{const o={};arr.forEach(a=>{const k=key(a);(o[k]=o[k]||[]).push(a)});return Object.entries(o)};
 // Paredes [x,z,vertical,longitud?] · pilares [x,z,tamaño?] · luces [x,z,apagada,cuadrada,roja]
 for(const[len,arr]of grp(W,w=>w[3]||S))inst(wbox(+len,T),wallMat,arr,([x,z,v])=>{d.position.set(x,elevAt(x,z)+H/2-.45,z);d.rotation.y=v?Math.PI/2:0;boxes.push(v?{x,z,w:T,d:+len}:{x,z,w:+len,d:T})});
 for(const[sz,arr]of grp(P,p=>p[2]||.8))inst(wbox(+sz,+sz),wallMat,arr,([x,z])=>{d.position.set(x,elevAt(x,z)+H/2-.45,z);boxes.push({x,z,w:+sz,d:+sz})});
 const lit=L.filter(l=>!l[2]),dead=L.filter(l=>l[2]);
 for(const[k,arr]of grp(lit,l=>l[4]?2:0))inst(panGeo,+k&2?redMat:litMat,arr,([x,z])=>{d.position.set(x,elevAt(x,z)+(LV.lampY||H-.03),z);d.scale.set(LV.panelLen||1,1,1)});
 inst(panGeo,deadMat,dead,([x,z])=>{d.position.set(x,elevAt(x,z)+(LV.lampY||H-.03),z);d.scale.set(LV.panelLen||1,1,1)});
 for(const[k,arr]of grp(gen.solids||[],s=>s.slice(2).join(','))){const s=arr[0],sw=s[2],sd=s[3],sh=s[4]||H;inst(sbox(sw,sh,sd),s[5]?dm(s[5]):wallMat,arr,([x,z])=>{d.position.set(x,elevAt(x,z)+sh/2,z);boxes.push({x,z,w:sw,d:sd})})}
 for(const[k,arr]of grp(gen.decor||[],q=>q.slice(3).join(',')))inst(dbox(arr[0][3],arr[0][4],arr[0][5]),dm(arr[0][6]),arr,([x,y,z])=>d.position.set(x,y+elevAt(x,z),z));
 const lc=LV.loot;if(lc){const tb=Object.entries(lc.table);for(let i=0,n=lc.count[0]+(hh(cx,cz,10)*(lc.count[1]-lc.count[0]+1)|0);i<n;i++){const key=LV.id+':'+k+','+i;if(G.taken.includes(key))continue;
  const x=(cx*CH-.5+hh(cx*31+i,cz,12)*CH)*S,z=(cz*CH-.5+hh(cx*31+i,cz,14)*CH)*S;if(hit(boxes,x,z,.3))continue;
  let r=hh(cx*31+i,cz,13),id=tb[0][0];for(const[q,w]of tb){if((r-=w)<0){id=q;break}}
  spawnItem(g,items,key,id,x,z,hh(cx*31+i,cz,15)*6|0)}}
 (gen.props||[]).forEach((p,i)=>{const df=PROPS[p.id];if(!df||(!p.force&&hit(boxes,p.x,p.z,.4)))return;const mesh=df.build(api,p);mesh.position.x=p.x;mesh.position.z=p.z;mesh.position.y=elevAt(p.x,p.z);mesh.rotation.y=p.ry||0;g.add(mesh);props.push({id:p.id,key:LV.id+':'+k+',p'+i,x:p.x,z:p.z,mesh})});
(G.deaths||[]).forEach(dd=>{if(dd.level!==LV.id||Math.floor((dd.x/S+.5)/CH)!==cx||Math.floor((dd.z/S+.5)/CH)!==cz)return;const q=dd.id%9973;
  for(let i=0;i<5;i++){const b=new THREE.Mesh(bloodGeo,bloodMat),s=.25+hash(q,i,1,7)*.6;b.rotation.x=-Math.PI/2;b.scale.set(s,s,1);b.position.set(dd.x+(hash(q,i,2,7)-.5)*1.2,elevAt(dd.x,dd.z)+.02+i*.001,dd.z+(hash(q,i,3,7)-.5)*1.2);g.add(b)}
  dd.items.forEach(([id,k],i)=>{const key='x'+dd.id+':'+i;if(G.taken.includes(key))return;const a=i*2.4;let x=dd.x+Math.cos(a)*(.4+i*.02),z=dd.z+Math.sin(a)*(.4+i*.02);if(hit(boxes,x,z,.2)){x=dd.x;z=dd.z}spawnItem(g,items,key,id,x,z,k)})});
for(const e of G.exits||[]){if(e.kind==='zone'||Math.floor((e.x/S+.5)/CH)!==cx||Math.floor((e.z/S+.5)/CH)!==cz)continue;
  const r=e.r?1:0,ln=e.len||S;let mesh;
  if(e.kind==='hole'){mesh=new THREE.Group();const dk=new THREE.Mesh(new THREE.BoxGeometry(2.3,.08,2.3),dm('hole'));dk.position.y=.02;mesh.add(dk);
   for(const[rx,rz,rw,rd]of[[0,-1.25,2.7,.25],[0,1.25,2.7,.25],[-1.25,0,.25,2.7],[1.25,0,.25,2.7]]){const rim=new THREE.Mesh(new THREE.BoxGeometry(rw,.14,rd),dm('rim'));rim.position.set(rx,.07,rz);mesh.add(rim)}
   mesh.position.set(e.x,elevAt(e.x,e.z),e.z);g.add(mesh);exs.push({e,mesh});continue}
  if(e.kind==='door'){mesh=new THREE.Group();const fl=new THREE.Mesh(wbox(ln,T+.04),wallMat);fl.position.y=H/2;mesh.add(fl,(doorProto||(doorProto=BK.models.door())).clone());mesh.position.set(e.x,elevAt(e.x,e.z),e.z);mesh.rotation.y=r?Math.PI/2:0}
  else if(e.kind==='white'||e.kind==='glass'||e.kind==='red'||e.kind==='festive'||e.kind==='woodglass'){mesh=new THREE.Group();const fl=new THREE.Mesh(wbox(ln,T+.04),wallMat);fl.position.y=H/2;mesh.add(fl);
   const slab=new THREE.Mesh(new THREE.BoxGeometry(1.15,2.15,.09),e.kind==='white'?new THREE.MeshPhongMaterial({map:BK.tx.surf(0xf2efe4,.12),shininess:25}):e.kind==='red'?new THREE.MeshPhongMaterial({map:BK.tx.surf(0xa8232a,.18),shininess:30}):(e.kind==='festive'||e.kind==='woodglass')?new THREE.MeshPhongMaterial({map:BK.tx.surf(0x5d3a22,.24),shininess:28}):new THREE.MeshPhongMaterial({map:BK.tx.surf(0xbfe0e8,.1),transparent:true,opacity:.45,shininess:90,specular:0xccffff}));
   slab.userData.slab=true;slab.position.set(0,1.08,.12);mesh.add(slab);
   if(e.kind==='woodglass'){const gl=new THREE.Mesh(new THREE.BoxGeometry(.62,1.05,.04),new THREE.MeshPhongMaterial({map:BK.tx.surf(0xd8e8d8,.08),transparent:true,opacity:.55,shininess:100,specular:0xffffff,emissive:0x665522}));gl.position.set(0,1.48,.18);mesh.add(gl);
    const fr=new THREE.Mesh(new THREE.BoxGeometry(.74,1.17,.03),new THREE.MeshPhongMaterial({map:BK.tx.surf(0x3d2816,.2)}));fr.position.set(0,1.48,.155);mesh.add(fr)}
   if(e.kind==='festive'){const cols=[0xff4030,0xffc020,0x30d060,0x3080ff,0xff50c0,0x30e0d0];let ci=0;
    const bulb=(x,y)=>{const b=new THREE.Mesh(new THREE.SphereGeometry(.055,8,6),new THREE.MeshBasicMaterial({color:cols[ci++%cols.length]}));b.position.set(x,y,.24);mesh.add(b)};
    for(let i=0;i<9;i++)bulb(-.72+i*.18,2.34);for(let i=0;i<12;i++){bulb(-.72,.18+i*.19);bulb(.72,.18+i*.19)}}
   mesh.position.set(e.x,elevAt(e.x,e.z),e.z);mesh.rotation.y=r?Math.PI/2:0}
  else{mesh=new THREE.Mesh(new THREE.BoxGeometry(T+.08,H-.1,ln-.2),new THREE.MeshBasicMaterial({map:BK.tx.surf(0xe8dc8a,.3)}));mesh.userData.slab=true;mesh.position.set(e.x,elevAt(e.x,e.z)+H/2,e.z);mesh.rotation.y=r?0:Math.PI/2}
  g.add(mesh);boxes.push(r?{x:e.x,z:e.z,w:T,d:ln}:{x:e.x,z:e.z,w:ln,d:T});exs.push({e,mesh})}
 for(const[px,pz,pw,pd,ph]of plats){const mm=new THREE.Mesh(sbox(pw,ph,pd),floor.material);mm.position.set(px,elevAt(px,pz)+ph/2,pz);g.add(mm)}
 scene.add(g);chunks.set(k,{g,boxes,L:lit,items,props,exs,plats});dirty=true;
}
function unload(k){const c=chunks.get(k);if(!c)return;scene.remove(c.g);c.g.traverse(o=>{if(o.isInstancedMesh)o.dispose();else if(o.userData&&o.userData.own){o.geometry.dispose()}else if(o.userData&&o.userData.slab){o.geometry.dispose();o.material.dispose()}});chunks.delete(k);dirty=true}
// Streaming infinito: se carga un anillo de radio 2 (160x160 m) priorizando lo que hay delante
// del jugador y se descarga lo que queda a radio >3, sin pantallas de carga.
let nbPlat=[],groundY=0;
function ensure(force){
 const cx=Math.floor((C.x/S+.5)/CH),cz=Math.floor((C.z/S+.5)/CH);if(cx===pcx&&cz===pcz&&!force)return;pcx=cx;pcz=cz;
 for(const k of [...chunks.keys()]){const[a,b]=k.split(',').map(Number);if(Math.abs(a-cx)>3||Math.abs(b-cz)>3)unload(k)}
 for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){const k=(cx+i)+','+(cz+j);if(!chunks.has(k)&&!queue.includes(k))queue.push(k)}
 const fx=-Math.sin(G?G.yaw:0),fz=-Math.cos(G?G.yaw:0);
 queue.sort((p,q)=>{const pr=k=>{const[a,b]=k.split(',').map(Number),dx=a-cx,dz=b-cz;return Math.hypot(dx,dz)-(dx*fx+dz*fz)*.6};return pr(p)-pr(q)});
 if(!isMenu()&&!G.vis.includes(cx+','+cz))G.vis.push(cx+','+cz);dirty=true;
}
function buildQ(){const k=queue.shift();if(!k||chunks.has(k))return false;const[a,b]=k.split(',').map(Number);if(Math.abs(a-pcx)<=2&&Math.abs(b-pcz)<=2){build(a,b);return true}return false}
function gather(){nb=[];nbPlat=[];for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const c=chunks.get((pcx+i)+','+(pcz+j));if(c){for(const b of c.boxes)nb.push(b);for(const q of c.plats||[])nbPlat.push(q)}}}
const groundAt=(x,z)=>{let y=elevAt(x,z);for(const[px,pz,pw,pd,ph]of nbPlat)if(Math.abs(x-px)<pw/2&&Math.abs(z-pz)<pd/2)y=Math.max(y,elevAt(px,pz)+ph);return y};
function resetWorld(){for(const k of [...chunks.keys()])unload(k);epoch.clear();queue.length=0;pcx=pcz=NaN;C.x=G.x;C.z=G.z;groundY=0;ensure(true);
 // Solo el anillo interior se construye ya; el resto entra por streaming en los siguientes frames
 for(let n=0;n<40&&queue.length;n++){const k=queue[0],[a,b]=k.split(',').map(Number);if(Math.abs(a-pcx)>1||Math.abs(b-pcz)>1)break;buildQ()}
 gather();dirty=false}
// Anomalía: la arquitectura lejana cambia (fuera de la vista, tras la niebla)
function rebuildFar(dist){for(const k of [...chunks.keys()]){const[a,b]=k.split(',').map(Number);if(Math.hypot((a+.5)*CH*S-G.x,(b+.5)*CH*S-G.z)>dist){epoch.set(k,(epoch.get(k)||0)+1);unload(k);queue.push(k)}}}

// ---------- Luces (pool de 4 luces dinámicas sobre los fluorescentes cercanos) ----------
const pool=Array.from({length:isTouch?4:6},()=>{const l=new THREE.PointLight(0xffe9a3,0,12.5,1.75);scene.add(l);return{l,tf:Math.random()*9,fe:0,k:1,ph:Math.random()*6.28}});
function assignLights(){const a=[];for(const c of chunks.values())for(const p of c.L)a.push(p);a.sort((p,q)=>Math.hypot(p[0]-C.x,p[1]-C.z)-Math.hypot(q[0]-C.x,q[1]-C.z));pool.forEach((o,i)=>{const p=a[i];o.on=!!p;if(p){o.l.position.set(p[0],elevAt(p[0],p[1])+(LV.lampY||H-.03)-.4,p[1]);o.k=.8+hash(Math.round(p[0]*2),Math.round(p[1]*2),31,7)*.3;o.l.color.setHex(p[4]?0xff3b2a:(LV.lightColor||0xffe9a3));if(!p[4])o.l.color.lerp(new THREE.Color(0xfff6d8),hash(Math.round(p[0]*2),Math.round(p[1]*2),37,7)*.45)}})}
// ---------- Linterna (F / botón táctil): cono cálido con caída suave, sin quemar ----------
let torchOn=false,torchK=0;
const torch=new THREE.SpotLight(0xffe6b8,0,22,.46,.55,1.6);
torch.position.set(.18,-.12,0);torch.target.position.set(.05,-.06,-6);
cam.add(torch);cam.add(torch.target);scene.add(cam);
function toggleTorch(){if(mode!=='play')return;torchOn=!torchOn;$('torchBtn').classList.toggle('on',torchOn)}
function flicker(t){torchK+=((torchOn&&mode==='play'?1:0)-torchK)*.18;torch.intensity=1.25*torchK*(cfg.calm?1:.985+.015*Math.sin(t*31));pool.forEach((o,i)=>{let k=o.on?1:0;if(o.on&&!cfg.calm){k*= .97+.03*Math.sin(t*47+o.ph);if(t>o.tf&&t>o.fe){o.fe=t+.12+Math.random()*.45;o.tf=o.fe+(i===1?3.5+Math.random()*6:12+Math.random()*30)}if(t<o.fe)k*=Math.random()<.4?.28:.82}o.l.intensity=1.02*k*(o.k||1)*boK})}

// ---------- Audio ----------
let au=null;
function startAudio(){if(au){au.c.resume();return}const c=new(window.AudioContext||window.webkitAudioContext)(),mst=c.createGain();mst.gain.value=cfg.vol;mst.connect(c.destination);
 const hum=c.createGain();hum.gain.value=.07;hum.connect(mst);const lp=c.createBiquadFilter();lp.frequency.value=600;lp.connect(hum);
 [60,120,180.5].forEach((f,i)=>{const o=c.createOscillator();o.type=i?'sawtooth':'sine';o.frequency.value=f;const g=c.createGain();g.gain.value=i?.25:1;o.connect(g);g.connect(lp);o.start()});
 const bz=c.createOscillator(),bg=c.createGain(),bf=c.createBiquadFilter();bz.type='sawtooth';bz.frequency.value=310;bg.gain.value=0;bf.type='bandpass';bf.frequency.value=900;bz.connect(bf);bf.connect(bg);bg.connect(mst);bz.start();
 const buf=c.createBuffer(1,c.sampleRate*.15,c.sampleRate),d=buf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,3);
 au={c,mst,bg,buf}}
function playStep(run){if(!au)return;const s=au.c.createBufferSource();s.buffer=au.buf;s.playbackRate.value=.8+Math.random()*.3;const f=au.c.createBiquadFilter();f.frequency.value=LV&&LV.water?1100:(run?500:320);const g=au.c.createGain();g.gain.value=run?.45:.28;s.connect(f);f.connect(g);g.connect(au.mst);s.start()}
function oddSound(){if(!au)return;const{c,mst}=au,o=c.createOscillator(),g=c.createGain(),n=c.currentTime;o.type='triangle';o.frequency.setValueAtTime(70+Math.random()*90,n);o.frequency.linearRampToValueAtTime(40+Math.random()*50,n+3);g.gain.setValueAtTime(0,n);g.gain.linearRampToValueAtTime(.12,n+1.2);g.gain.linearRampToValueAtTime(0,n+3);o.connect(g);if(c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=Math.random()*2-1;g.connect(p);p.connect(mst)}else g.connect(mst);o.start();o.stop(n+3.1);G.sa=Math.max(0,G.sa-1.5)}

// ---------- Inventario ----------
function addItem(id,k){const I=ITEMS[id];let s=G.inv.find(q=>q&&q.id===id&&q.n<I.max&&id!=='note');if(s){s.n++;return true}const i=G.inv.indexOf(null);if(i<0)return false;G.inv[i]={id,n:1,k};return true}
function renderInv(){for(const[id,k]of[['vHp','hp'],['vTh','th'],['vHu','hu'],['vSt','st'],['vSa','sa'],['vSl','sl']])$(id).style.width=G[k]+'%'}
// ---- Bolsa y objeto en la mano: B saca la bolsa, eliges un objeto y te lo pones en la mano; clic para usarlo ----
let bagOpen=false,held=-1,bagSel=0,drink=0,applied=false,clearAfter=false,bagProto=null;
let thumbR=null;
function thumb(I){if(I.thumb!==undefined)return I.thumb;try{if(!thumbR){thumbR=new THREE.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});thumbR.setSize(96,96);thumbR.outputEncoding=THREE.sRGBEncoding;thumbR.setClearColor(0,0)}
 const s=new THREE.Scene(),o=proto(I).clone();s.add(new THREE.AmbientLight(0xffffff,.75));const l=new THREE.DirectionalLight(0xfff0d8,.9);l.position.set(1,2,2.5);s.add(l);
 o.rotation.set(.25,-.6,0);s.add(o);o.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(o),c=b.getCenter(new THREE.Vector3()),z=b.getSize(new THREE.Vector3());o.position.sub(c);
 const k=new THREE.PerspectiveCamera(28,1,.01,10);k.position.set(0,0,Math.max(z.x,z.y,z.z)*2.7);thumbR.render(s,k);I.thumb=thumbR.domElement.toDataURL()}catch(e){I.thumb=''}return I.thumb}
function renderBag(){const s=$('bagSlots');s.innerHTML='';G.inv.forEach((it,i)=>{const d=document.createElement('div');d.className='bs'+(i===bagSel?' sel':'');d.innerHTML=it?`<img src="${thumb(ITEMS[it.id])}" alt="">`+(it.n>1?`<small>${it.n}</small>`:''):'';d.onclick=()=>{bagSel=i;equip(i)};s.appendChild(d)});
 const it=G.inv[bagSel];$('bagInfo').innerHTML=it?`<b>${ITEMS[it.id].n}</b> <i>${ITEMS[it.id].cat||''}</i><br>${ITEMS[it.id].d}`:'<i>Hueco vacío</i>'}
function openBag(){if(mode!=='play'||drink>0)return;bagOpen=true;held=-1;bagSel=Math.max(0,G.inv.findIndex(Boolean));setHand((bagProto||(bagProto=BK.models.bag())).clone(),'bag');renderBag();$('bag').classList.add('on')}
function closeBag(){if(!bagOpen)return;bagOpen=false;$('bag').classList.remove('on');if(hs.kind==='bag')setHand(null)}
function equip(i){const s=G.inv[i];if(!s)return;closeBag();held=i;const d=ITEMS[s.id],o=proto(d).clone();o.scale.setScalar(d.hs||1.3);setHand(o,'item',d.tilt)}
function useHeld(){if(drink>0||held<0||!G.inv[held])return;drink=.001;applied=false;clearAfter=false}
function applyHeld(){const s=G.inv[held];if(!s)return;const d=ITEMS[s.id];let ok=true;if(d.use)ok=d.use(api,s)===true;else for(const q in d.e||{})G[q]=clamp(G[q]+d.e[q],0,100);if(ok&&--s.n<=0){G.inv[held]=null;held=-1;clearAfter=true}}
function dropHeld(){const s=G.inv[held];if(mode!=='play'||drink>0||!s)return;let x=G.x-Math.sin(G.yaw),z=G.z-Math.cos(G.yaw);if(blocked(x,z,.2)){x=G.x;z=G.z}const c=chunks.get(pcx+','+pcz);if(c)spawnItem(c.g,c.items,'d'+Date.now(),s.id,x,z,s.k);if(--s.n<=0){G.inv[held]=null;held=-1;setHand(null)}}
function drawWrist(){if(!wristG)return;const s=wristG.userData.screen,x=s.x,W=256,Hh=160;x.fillStyle='#0a0e08';x.fillRect(0,0,W,Hh);x.textBaseline='top';x.textAlign='left';x.fillStyle='#e8c060';x.font='bold 11px monospace';x.fillText((LV.name+(LV.sub?' · '+LV.sub:'')).toUpperCase().slice(0,30),8,6);
 const mi=Math.floor(G.t/60);x.textAlign='right';x.font='10px monospace';x.fillText(Math.floor(mi/60)+':'+String(mi%60).padStart(2,'0'),248,7);x.textAlign='left';x.fillStyle='rgba(232,192,96,.25)';x.fillRect(8,22,240,1);
 [['VIDA',G.hp,'#c85a48'],['SED',G.th,'#58b0e0'],['HAMBRE',G.hu,'#e8c060'],['ENERGIA',G.st,'#9ad07a'],['MENTE',G.sa,'#a898e8'],['SUEÑO',G.sl,'#7090e0']].forEach((r,i)=>{const y=30+i*16;x.fillStyle='#b89a50';x.font='9px monospace';x.fillText(r[0],8,y+2);x.fillStyle='rgba(255,255,255,.1)';x.fillRect(62,y,104,9);x.fillStyle=r[2];x.fillRect(62,y,Math.max(1,r[1]*1.04),9)});
 x.save();x.translate(212,66);x.strokeStyle='rgba(232,192,96,.5)';x.lineWidth=1.5;x.beginPath();x.arc(0,0,28,0,6.283);x.stroke();
 const gt=G.flags.guide,e=gt&&G.exits.find(q=>q.to===gt);
 if(e){const fx=-Math.sin(G.yaw),fz=-Math.cos(G.yaw),dx=e.x-G.x,dz=e.z-G.z,d=Math.atan2(dz,dx)-Math.atan2(fz,fx);x.rotate(d);x.fillStyle='#ffd870';x.beginPath();x.moveTo(0,-22);x.lineTo(9,6);x.lineTo(0,1);x.lineTo(-9,6);x.closePath();x.fill();x.rotate(-d);x.fillStyle='#e8c060';x.font='9px monospace';x.textAlign='center';x.fillText(Math.round(Math.hypot(dx,dz))+' m',0,34)}
 else{x.fillStyle='#8a7a48';x.font='9px monospace';x.textAlign='center';x.fillText(gt?'sin localizar':'sin guia',0,-4)}
 x.restore();x.textAlign='left';const fxs=[];if(G.fx.moho>0)fxs.push('INFECCION FUNGICA '+Math.ceil(G.fx.moho)+'s');if(G.cold>40)fxs.push(G.cold>=100?'HIPOTERMIA':'FRIO '+Math.round(G.cold)+'%');
 x.font='9px monospace';if(fxs.length){x.fillStyle='#e8a070';fxs.forEach((f,i)=>x.fillText(f,8,128+i*12))}else{x.fillStyle='#6f8a58';x.fillText('ESTADO: SIN ALTERACIONES',8,128)}s.tex.needsUpdate=true}
function resetHand(){wristOn=false;wristK=0;bagOpen=false;held=-1;drink=0;$('bag').classList.remove('on');setHand(null)}
const toggleBag=()=>bagOpen?closeBag():openBag();
function updateHand(dt){if(drink>0){drink+=dt/1.4;if(drink>=.5&&!applied){applied=true;applyHeld()}if(drink>=1){drink=0;applied=false;if(clearAfter){setHand(null);clearAfter=false}}}
 if(isTouch)$('heldBtns').classList.toggle('on',held>=0&&!bagOpen&&mode==='play');
 if(wristOn||wristK>0){wristK=clamp(wristK+(wristOn?dt:-dt)*4,0,1);if(wristK>0&&!wristG){wristG=BK.models.wrist();wg.add(wristG)}wg.visible=wristK>0;const we=wristK*wristK*(3-2*wristK);wg.position.set(-.2,-.2-(1-we)*.4,-.38);wg.rotation.set(.9,.55,.12);if(wristK>0&&(wristT-=dt)<=0){wristT=.25;drawWrist()}}
 handRoot.position.copy(cam.position);handRoot.quaternion.copy(cam.quaternion);if(!hs.m)return;
 hs.raise=Math.min(1,hs.raise+dt*3.5);const e=hs.raise*hs.raise*(3-2*hs.raise),bag=hs.kind==='bag',d=drink>0?Math.sin(Math.PI*Math.min(drink,1)):0;
 hg.position.set((bag?.27:.24)-d*.24+Math.sin(bob*.5)*.008,(bag?-.3:-.24)-(1-e)*.4+d*.14+Math.sin(bob)*.006,(bag?-.56:-.46)+d*.14);
 hg.rotation.set((bag?.55:.1)+d*hs.tilt,bag?.25:-.35+d*.35,bag?0:-.12);
 if(bag){const f=hs.m.getObjectByName('flap');if(f)f.rotation.x+=(-1.75-f.rotation.x)*Math.min(1,dt*8)}}

// ---------- Estados de la aplicación ----------
const joy={x:0,y:0};let touchRun=false;
function setMode(x){mode=x;mdx=mdy=0;if(x!=='play')closeBag();if(x!=='intro')$('skipHint').style.display='none';$('overlay').style.display=(x==='menu'||x==='pause')?'flex':'none';$('overlay').classList.toggle('pause',x==='pause');$('inv').style.display=x==='inv'?'flex':'none';$('end').style.display=(x==='dead'||x==='end')?'flex':'none';$('hud').style.display='none';$('touchUI').classList.toggle('on',x==='play');if(x!=='play'){joy.x=joy.y=0;touchRun=false;$('prompt').textContent='';$('eBtn').classList.remove('on')}$('bCont').hidden=$('bInfo').hidden=$('bLvMap').hidden=$('bSleep').hidden=x!=='pause';$('lvlMap').style.display=x==='map'?'flex':'none';if(x!=='play'&&x!=='pause')wristOn=false;if(x!=='play'&&!(x==='pause'&&cardPersist))hideCard();$('bQuit').hidden=x!=='pause';$('bNew').hidden=x==='pause';$('bMap').hidden=x==='pause';$('ovTitle').textContent=x==='pause'?'PAUSA':'BACKROOMS';quitArm=false;$('bQuit').textContent='Volver al menú principal';$('slotMenu').style.display=x==='slots'?'flex':'none';if(x==='menu'||x==='pause'){$('cfg').hidden=true;$('mainMenu').hidden=false}}
const lock=()=>{if(!isTouch)canvas.requestPointerLock()},fs=()=>{if(isTouch&&document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>{})};
function newGame(slot){resetHand();G=fresh(rndSeed());G.slot=slot;enterLevel(BK.first,true);started=true;pitch=0;exh=false;startAudio();lock();fs();if(!LV.intro){setMode('play');showCard(false);return}startIntro(()=>{setMode('play');showCard(false)})}
function cont(){startAudio();lock();fs();setMode('play')}
function loadSlot(i,s){resetHand();G=s.G;G.slot=i;G.sl=G.sl??100;G.deaths=G.deaths||[];enterLevel(G.level,true);started=true;pitch=0;fall=0;exh=false;startAudio();lock();fs();setMode('play');showCard(false)}
function die(){resetHand();const d={id:Date.now(),level:LV.id,x:G.x,z:G.z,items:[]};
 if(!cfg.keepInv){G.inv.forEach(s=>{if(s)for(let i=0;i<s.n;i++)d.items.push([s.id,s.k])});G.inv=Array(12).fill(null);G.deaths.push(d)}
 G.x=G.z=0;G.fx={};G.cold=0;ents.forEach(q=>scene.remove(q.mesh));ents.length=0;G.hp=G.th=G.hu=G.st=100;G.sa=Math.max(G.sa,50);sel=-1;save();
 document.exitPointerLock&&document.exitPointerLock();$('endT').textContent='HAS MUERTO';$('endP').textContent=cfg.keepInv?'Conservas tu inventario.':'Tus objetos y tu sangre quedan donde caíste.';$('bResp').hidden=false;setMode('dead')}
function finish(e){const to=e&&e.to;
 // Zona: transición continua sin pantalla de carga ni flash. Se conserva posición y orientación;
 // el nivel nuevo se genera delante por streaming y el anterior se descarga al reconstruir.
 if(to&&LEVELS[to]&&e.kind==='zone'){enterLevel(to,'seamless');canvas.classList.add('glitch');setTimeout(()=>canvas.classList.remove('glitch'),450);setMode('play');showCard(false);return}
 setMode('intro');intro=null;$('flash').classList.add('on');
 const wait=e&&e.kind==='hole'?750:450;
 if(to&&LEVELS[to])return setTimeout(()=>{enterLevel(to,false);$('flash').classList.remove('on');setMode('play');showCard(false)},wait);
 setTimeout(()=>{started=false;document.exitPointerLock&&document.exitPointerLock();const en=(e&&e.endText)||['DESTINO',((e&&e.label)||'')+' · continuará…'];$('endT').textContent=en[0];$('endP').textContent=en[1];setMode('end')},wait)}
$('bNew').onclick=()=>openSlots('load');$('bMap').onclick=()=>{location.href='mapa.html'};
$('bCont').onclick=cont;
$('bEnd').onclick=()=>{$('flash').classList.remove('on');$('bResp').hidden=true;started=false;resetHand();G=fresh(rndSeed());enterLevel(BK.first,true);setMode('menu')};
$('bQuit').onclick=()=>{if(!quitArm){quitArm=true;$('bQuit').textContent='¿Seguro? Se pierde lo no guardado';return}started=false;resetHand();G=fresh(rndSeed());enterLevel(BK.first,true);setMode('menu')};
$('bResp').onclick=()=>{$('bResp').hidden=true;resetWorld();pitch=0;fall=0;startAudio();lock();setMode('play')};
$('bSet').onclick=()=>{$('cfg').hidden=false;$('mainMenu').hidden=true};$('cBack').onclick=()=>{$('cfg').hidden=true;$('mainMenu').hidden=false};
$('cSens').value=cfg.sens;$('cFov').value=cfg.fov;$('cQ').value=String(cfg.q);$('cVol').value=cfg.vol;$('cCalm').checked=cfg.calm;
for(const[id,key,f]of[['cSens','sens',parseFloat],['cFov','fov',parseFloat],['cQ','q',parseFloat],['cVol','vol',parseFloat]])$(id).oninput=e=>{cfg[key]=f(e.target.value);saveCfg();resize();if(au)au.mst.gain.value=cfg.vol};
$('cCalm').onchange=e=>{cfg.calm=e.target.checked;saveCfg()};$('cKeep').checked=cfg.keepInv;$('cKeep').onchange=e=>{cfg.keepInv=e.target.checked;saveCfg()};$('cVhs').checked=cfg.vhs;$('cVhs').onchange=e=>{cfg.vhs=e.target.checked;saveCfg();applyRetro()};$('cRetro').checked=cfg.retro;$('cRetro').onchange=e=>{cfg.retro=e.target.checked;saveCfg();applyRetro()};
$('invClose').onclick=()=>toggleInv();$('bagBtn').addEventListener('touchstart',e=>{e.preventDefault();toggleBag()},{passive:false});$('hpBtn').addEventListener('touchstart',e=>{e.preventDefault();wristOn=!wristOn},{passive:false});$('useHeld').addEventListener('touchstart',e=>{e.preventDefault();useHeld()},{passive:false});$('dropHeld').addEventListener('touchstart',e=>{e.preventDefault();dropHeld()},{passive:false});
function toggleInv(){if(mode==='play'){setMode('inv');renderInv();document.exitPointerLock&&document.exitPointerLock()}else if(mode==='inv'){setMode('play');lock()}}
document.addEventListener('pointerlockchange',()=>{if(document.pointerLockElement!==canvas&&mode==='play'&&!isTouch)setMode('pause')});
$('torchBtn').addEventListener('touchstart',e=>{e.preventDefault();toggleTorch()},{passive:false});$('pauseBtn').addEventListener('touchstart',e=>{e.preventDefault();setMode('pause')},{passive:false});

// ---------- Espacios de guardado (el progreso se guarda al dormir en el suelo) ----------
const SLOTS=10,slotKey=i=>'bk_slot_'+i,readSlot=i=>{try{return JSON.parse(localStorage.getItem(slotKey(i)))}catch(e){return null}};
const fmt=s=>{s|=0;const h=s/3600|0,mi=(s%3600)/60|0;return h?`${h} h ${mi} min`:`${mi} min`};
function saveSlot(i){G.slot=i;const lv=LEVELS[G.level];localStorage.setItem(slotKey(i),JSON.stringify({v:2,date:Date.now(),lvl:lv?lv.name+' · '+(lv.sub||''):G.level,G}))}
function openSlots(ctx){slotFrom=mode==='pause'?'pause':'inv';slotCtx=ctx;pend=delp=-1;renderSlots();setMode('slots')}
function renderSlots(){const c=$('slotList');c.innerHTML='';const sv=slotCtx==='save';
 $('slotTitle').textContent=sv?'DORMIR · ELEGIR ESPACIO':'ELEGIR PARTIDA';
 $('slotNote').textContent=sv?'Dormirás en el suelo. Se guardan tu inventario, nivel y progreso. Elige un espacio vacío o reemplaza uno.':started?'Aviso: el progreso no guardado de la partida actual se perderá.':'El progreso solo se guarda al dormir (Tab, Dormir ahora).';
 for(let i=0;i<SLOTS;i++){const s=readSlot(i),d=document.createElement('div');d.className='srow'+(sv&&G.slot===i?' cur':'')+(pend===i?' pend':'');
  d.innerHTML=`<b>${i+1}</b><span>`+(s?`${s.lvl}<br><small>${fmt(s.G.t)} jugados · ${new Date(s.date).toLocaleDateString()} · ${s.G.inv.filter(Boolean).length}/12 objetos</small>`:'<i>Vacío</i>')+(pend===i?'<br><em>¿Reemplazar? Pulsa de nuevo</em>':'')+(delp===i?'<br><em>¿Borrar? Pulsa Borrar de nuevo</em>':'')+'</span>';
  if(s&&!sv){const x=document.createElement('button');x.textContent='Borrar';x.onclick=e=>{e.stopPropagation();if(delp===i){localStorage.removeItem(slotKey(i));delp=-1}else delp=i;renderSlots()};d.appendChild(x)}
  d.onclick=()=>slotPick(i);c.appendChild(d)}}
function slotPick(i){const s=readSlot(i);
 if(slotCtx==='save'){if(s&&pend!==i){pend=i;renderSlots();return}return doSleep(i)}
 if(s)loadSlot(i,s);else newGame(i)}
function doSleep(i){lock();G.sl=100;G.st=100;G.sa=clamp(G.sa+15,0,100);G.hu=Math.max(5,G.hu-15);G.th=Math.max(5,G.th-15);saveSlot(i);
 setMode('intro');const e=$('intro');e.className='on';$('introT').textContent='Te tumbas en el suelo y duermes…';
 setTimeout(()=>{$('introT').textContent='Partida guardada · Espacio '+(i+1)},2800);
 setTimeout(()=>{e.className='';setMode('play')},4400)}
$('slotBack').onclick=()=>{if(slotCtx==='save'){setMode(slotFrom);if(slotFrom==='inv')renderInv()}else setMode('menu')};
$('sleepBtn').onclick=()=>openSlots('save');

// ---------- Interacción ----------
let cur=null;
function target(){const fx=-Math.sin(G.yaw),fz=-Math.cos(G.yaw);let best=null,bd=2,c0=null;
 for(const c of chunks.values())for(const it of c.items){const dx=it.x-G.x,dz=it.z-G.z,d=Math.hypot(dx,dz);if(d<bd&&(d<.8||(dx*fx+dz*fz)/d>.55)){best={t:'item',it,c};bd=d}}
 for(const c of chunks.values())for(const p of c.props){const dx=p.x-G.x,dz=p.z-G.z,d=Math.hypot(dx,dz);if(d<bd&&(d<.8||(dx*fx+dz*fz)/d>.55)){best={t:'prop',p};bd=d}}
 if(!best)for(const c of chunks.values())for(const q of c.exs){const e=q.e,dx=e.x-G.x,dz=e.z-G.z,d=Math.hypot(dx,dz);if(d<2.8&&(dx*fx+dz*fz)/d>.25)best={t:'exit',e}}
 return best}
function interact(){if(mode!=='play'||!cur)return;if(cur.t==='exit')return finish(cur.e);if(cur.t==='prop')return PROPS[cur.p.id].interact(api,cur.p);
 const{it,c}=cur;if(!addItem(it.id,it.k))return toast('Inventario lleno.');c.g.remove(it.mesh);c.items.splice(c.items.indexOf(it),1);G.taken.push(it.key);toast(ITEMS[it.id].n+' recogido.',1500);save()}
$('eBtn').addEventListener('touchstart',e=>{e.preventDefault();interact()},{passive:false});

// ---------- Controles ----------
const keys={};let exh=false,fall=0;
addEventListener('keydown',e=>{if(mode==='intro'&&intro){skipIntro();return}keys[e.code]=true;if(e.code==='Tab'){e.preventDefault();toggleInv()}if(mode==='play'){if(e.code==='KeyB')toggleBag();if(e.code==='KeyF'&&!e.repeat)toggleTorch();if(e.code==='KeyV')wristOn=!wristOn;if(e.code==='KeyI')showCard(false);if(e.code==='KeyG')dropHeld();if(bagOpen){const q={Digit1:0,Digit2:1,Digit3:2,Digit4:3,Digit5:4,Digit6:5,Digit7:6,Digit8:7,Digit9:8,Digit0:9,Minus:10,Equal:11}[e.code];if(q!==undefined){bagSel=q;renderBag()}}}if(e.code==='KeyE'){if(bagOpen)equip(bagSel);else interact()}if(e.code==='F3'){e.preventDefault();dev=!dev;$('dev').style.display=dev?'block':'none'}});
addEventListener('keyup',e=>{keys[e.code]=false});
addEventListener('mousedown',e=>{if(mode==='intro'&&intro){skipIntro();return}if(mode!=='play'||e.button!==0||isTouch)return;if(document.pointerLockElement!==canvas){lock();return}if(bagOpen)equip(bagSel);else if(held>=0)useHeld()});
addEventListener('wheel',e=>{if(mode==='play'&&bagOpen){bagSel=m(bagSel+(e.deltaY>0?1:-1),12);renderBag()}},{passive:true});
document.addEventListener('mousemove',e=>{if(mode!=='play'||isTouch)return;const ax=e.movementX,ay=e.movementY;if(Math.abs(ax)>400||Math.abs(ay)>400)return;mdx+=ax;mdy+=ay});
let joyId=null,lookId=null,jx=0,jy=0,lx=0,ly=0;const jb=$('joyBase'),jk=$('joyKnob'),JR=50;
canvas.addEventListener('touchstart',e=>{e.preventDefault();if(mode==='intro'&&intro){skipIntro();return}if(mode!=='play')return;for(const t of e.changedTouches){if(t.clientX<innerWidth/2&&joyId===null){joyId=t.identifier;jx=t.clientX;jy=t.clientY;jb.style.left=jx+'px';jb.style.top=jy+'px';jk.style.transform='translate(0,0)';jb.classList.add('show')}else if(t.clientX>=innerWidth/2&&lookId===null){lookId=t.identifier;lx=t.clientX;ly=t.clientY}}},{passive:false});
canvas.addEventListener('touchmove',e=>{e.preventDefault();for(const t of e.changedTouches){if(t.identifier===joyId){let dx=t.clientX-jx,dy=t.clientY-jy;const d=Math.hypot(dx,dy);if(d>JR){dx=dx/d*JR;dy=dy/d*JR}jk.style.transform=`translate(${dx}px,${dy}px)`;joy.x=Math.abs(dx)/JR<.12?0:dx/JR;joy.y=Math.abs(dy)/JR<.12?0:dy/JR}else if(t.identifier===lookId&&mode==='play'){G.yaw-=(t.clientX-lx)*.0055*cfg.sens;pitch=clamp(pitch-(t.clientY-ly)*.0055*cfg.sens,-1.45,1.45);lx=t.clientX;ly=t.clientY}}},{passive:false});
const endT=e=>{for(const t of e.changedTouches){if(t.identifier===joyId){joyId=null;joy.x=joy.y=0;jb.classList.remove('show')}if(t.identifier===lookId)lookId=null}};
canvas.addEventListener('touchend',endT);canvas.addEventListener('touchcancel',endT);
const rb=$('runBtn');rb.addEventListener('touchstart',e=>{e.preventDefault();touchRun=true;rb.classList.add('on')},{passive:false});
['touchend','touchcancel'].forEach(n=>rb.addEventListener(n,()=>{touchRun=false;rb.classList.remove('on')}));

// ---------- Bucle principal ----------
let last=performance.now(),fps=60,step=0,bob=0,lt=0,warnT=0,warnH=0,warnS=0;
const dc={},setS=(id,p,v)=>{const k=id+p;if(dc[k]===v)return;dc[k]=v;$(id).style[p]=v},setT=(id,v)=>{const k=id+'t';if(dc[k]===v)return;dc[k]=v;$(id).textContent=v},setC=(id,c,on)=>{const k=id+c;if(dc[k]===on)return;dc[k]=on;$(id).classList.toggle(c,on)};
// ---------- Infecciones, daño, entidades, apagones y vacío ----------
function infect(id,sec){if(!(G.fx[id]>0))toast('Las esporas se te pegan a la piel y los pulmones.',3500);G.fx[id]=Math.max(G.fx[id]||0,sec)}
function cure(){if(G.fx.moho>0)toast('Te limpias las esporas. La infección remite.',3000);G.fx={}}
function damage(n,src){G.hp-=n;hurtT=.3;if(Math.random()<.35)toast(src+' te ataca.',1200)}
function entKill(i){scene.remove(ents[i].mesh);ents.splice(i,1)}
function entSpawn(c){const df=ENTS[c.id];if(!df||ents.filter(q=>q.def===df).length>=(c.max||1)+(blackout>0?1:0))return;
 for(let i=0;i<14;i++){const base=df.front?Math.atan2(-Math.cos(G.yaw),-Math.sin(G.yaw))+(Math.random()-.5)*1.7:Math.random()*6.283,d=df.spawn?df.spawn[0]+Math.random()*(df.spawn[1]-df.spawn[0]):24+Math.random()*10,x=G.x+Math.cos(base)*d,z=G.z+Math.sin(base)*d;
  if(blocked(x,z,.6))continue;const mesh=df.build(api);mesh.position.set(x,0,z);scene.add(mesh);ents.push({def:df,mesh,x,z,t:0,seen:false,hit:0,wa:Math.random()*6.28});return}}
function entUpdate(dt){const fx=-Math.sin(G.yaw),fz=-Math.cos(G.yaw);
 for(let i=ents.length-1;i>=0;i--){const e=ents[i],d=e.def,dx=G.x-e.x,dz=G.z-e.z,dist=Math.hypot(dx,dz)||.01,look=(-dx*fx-dz*fz)/dist;e.t+=dt;let sp=0,ux=dx/dist,uz=dz/dist;
  if(d.ai==='stalker'){if(dist<10||e.t>(d.life||14)||(e.seen&&look<0)){entKill(i);continue}if(!e.seen&&look>.7){e.seen=true;api.sanity(-6)}}
  else if(d.ai==='weep'){if(look<.25||dist>40)sp=d.speed;if(e.t>(d.life||90)&&dist>25){entKill(i);continue}}
  else if(d.ai==='chase'){if(dist<(d.sight||28)){sp=d.speed*(d.unseenBoost&&look<0?d.unseenBoost:1);if(d.shy&&look>.85&&dist<18)sp=-d.speed*.6}else if(dist>65){entKill(i);continue}else sp=d.speed*.3;if(e.t>(d.life||120)&&dist>30){entKill(i);continue}}
  else if(d.ai==='wander'){e.wa+=Math.sin(e.t*.4+i)*dt;ux=Math.cos(e.wa);uz=Math.sin(e.wa);sp=d.speed;if(dist<6){ux=-dx/dist;uz=-dz/dist;sp=d.speed*1.6}if(dist>70){entKill(i);continue}}
  if(sp){const mx=ux*sp*dt,mz=uz*sp*dt,nx=e.x+mx,nz=e.z+mz;if(!blocked(nx,nz,.4)){e.x=nx;e.z=nz}else if(!blocked(nx,e.z,.4))e.x=nx;else if(!blocked(e.x,nz,.4))e.z=nz;else{e.wa+=dt*3;const px=e.x+Math.cos(e.wa)*Math.abs(sp)*dt,pz=e.z+Math.sin(e.wa)*Math.abs(sp)*dt;if(!blocked(px,pz,.4)){e.x=px;e.z=pz}}}
  e.mesh.position.set(e.x,elevAt(e.x,e.z)+(d.y||0)+(d.bob?Math.sin(e.t*2)*d.bob:0),e.z);e.mesh.rotation.y=Math.atan2(dx,dz);
  if(d.dmg&&dist<(d.reach||1.1)){e.hit-=dt;if(e.hit<=0){e.hit=d.rate||1;damage(d.dmg,d.name);api.sanity(-(d.fear||4))}}}}
function entLoop(dt){for(const c of LV.ents||[]){if(c.dark&&blackout<=0)continue;if(c._t===undefined)c._t=c.every[0]+Math.random()*(c.every[1]-c.every[0]);c._t-=dt*(blackout>0?3:1);if(c._t<=0){c._t=undefined;entSpawn(c)}}entUpdate(dt)}
let boWarn=false;
function blackoutLoop(dt){const b=LV.blackout;if(b){if(blackout>0){blackout-=dt;if(blackout<=0){toast('Vuelve la luz.',2500);boWarn=false}}
 else{nextBo-=dt;if(nextBo<3&&!boWarn){boWarn=true;toast('Las luces parpadean…',2500)}
  if(nextBo<=0){blackout=b.dur[0]+Math.random()*(b.dur[1]-b.dur[0]);nextBo=b.every[0]+Math.random()*(b.every[1]-b.every[0]);toast('Apagón. Usa la linterna (F).',3500);if(au)oddSound()}}}
 const warn=b&&blackout<=0&&nextBo<3&&nextBo>0;
 const tg=blackout>0?0:warn?(Math.random()<.45?.08:1):1;
 boK+=(tg-boK)*Math.min(1,dt*(warn?22:3.2));
 amb.intensity=LV.ambient.intensity*AMB_K*(.035+.965*boK);
 litMat.color.setHex(LV.panelColor||0xe9dc9e).multiplyScalar(.015+.865*boK);
 hemi.intensity=.16*(.03+.97*boK)}
function voidLoop(dt){if(!LV.void)return;voidT+=dt;if(voidT>LV.void.after&&mode==='play')finish({to:LV.void.to,label:'?'})}
function applyEnv(){tintK=-1;scene.fog.color.setHex(LV.fog.color).convertSRGBToLinear();scene.fog.density=LV.fog.density;R.setClearColor(new THREE.Color(LV.fog.color).multiplyScalar(.5));amb.color.setHex(LV.ambient.color).convertSRGBToLinear();amb.intensity=LV.ambient.intensity*AMB_K;hemi.color.copy(amb.color);hemi.groundColor.setHex(LV.fog.color).multiplyScalar(.42);hemi.intensity=.16}
function tintEnv(e,d){const k=Math.round((e&&e.tint?clamp((95-d)/85,0,1):0)*50)/50;if(k===tintK)return;tintK=k;const cf=new THREE.Color(LV.fog.color),ca=new THREE.Color(LV.ambient.color);if(k>0){cf.lerp(new THREE.Color(e.tint.fog),k);ca.lerp(new THREE.Color(e.tint.amb||e.tint.fog),k)}R.setClearColor(cf.clone().multiplyScalar(.5));scene.fog.color.copy(cf).convertSRGBToLinear();amb.color.copy(ca).convertSRGBToLinear();hemi.color.copy(amb.color);hemi.groundColor.copy(cf).multiplyScalar(.42);scene.fog.density=LV.fog.density+((e&&e.tint&&e.tint.density)||LV.fog.density-LV.fog.density)*k}
function applyRetro(){document.body.classList.toggle('retro',cfg.retro);document.body.classList.toggle('vhs',cfg.vhs);resize();const x=LV&&LV.cache;if(!x)return;for(const k of['wall','floor','ceil']){for(const tx of[x[k],x[k+'Bump']]){if(tx){tx.magFilter=cfg.retro?THREE.NearestFilter:THREE.LinearFilter;tx.minFilter=cfg.retro?THREE.NearestMipmapNearestFilter:THREE.LinearMipmapLinearFilter;tx.anisotropy=BK.aniso||4;tx.needsUpdate=true}}}}
function setWater(){const w=LV.water;if(!w){if(water)water.visible=false;return}
 if(!water){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,128,128);for(let i=0;i<60;i++){x.strokeStyle=`rgba(0,0,0,${.04+Math.random()*.06})`;x.lineWidth=1+Math.random()*2;x.beginPath();const y=Math.random()*128;x.moveTo(0,y);x.bezierCurveTo(40,y+8,80,y-8,128,y);x.stroke()}
  const tx=new THREE.CanvasTexture(c);tx.wrapS=tx.wrapT=THREE.RepeatWrapping;tx.repeat.set(40,40);water=new THREE.Mesh(new THREE.PlaneGeometry(160,160),new THREE.MeshPhongMaterial({map:tx,transparent:true,shininess:90,specular:0xaaaaaa,depthWrite:false}));water.rotation.x=-Math.PI/2;scene.add(water)}
 water.visible=true;water.position.y=w.y+elevAt(C.x,C.z);water.material.color.setHex(w.color);water.material.opacity=w.opacity}
// ---------- Introducción: habitación normal, el suelo cede, caes desde arriba y aterrizas ----------
const RX=3000,RZ=3000,deb=[];let roomG=null;
function flashCut(){const f=$('flash');f.style.transition='none';f.classList.add('on');requestAnimationFrame(()=>requestAnimationFrame(()=>{f.style.transition='opacity .9s';f.classList.remove('on')}))}
function sfx(kind){if(!au)return;const{c,mst}=au,n=c.currentTime;
 const tone=(ty,f0,f1,d,g)=>{const o=c.createOscillator(),q=c.createGain();o.type=ty;o.frequency.setValueAtTime(f0,n);o.frequency.exponentialRampToValueAtTime(Math.max(1,f1),n+d);q.gain.setValueAtTime(g,n);q.gain.exponentialRampToValueAtTime(.0001,n+d);o.connect(q);q.connect(mst);o.start(n);o.stop(n+d+.05)};
 const noise=(d,g,f)=>{const s=c.createBufferSource(),b=c.createBuffer(1,c.sampleRate*d|0,c.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*(1-i/a.length);s.buffer=b;const l=c.createBiquadFilter();l.type='lowpass';l.frequency.value=f;const q=c.createGain();q.gain.value=g;s.connect(l);l.connect(q);q.connect(mst);s.start(n)};
 if(kind==='glitch'){for(let i=0;i<5;i++)setTimeout(()=>tone('square',200+Math.random()*1800,60,.12,.05),i*130);noise(.8,.15,6000)}
 else if(kind==='fall'){noise(1.6,.22,900);tone('sawtooth',90,300,1.4,.05)}
 else if(kind==='crash'){noise(.7,.5,2500);tone('triangle',160,40,.5,.25)}
 else if(kind==='thud'){tone('sine',110,28,.45,.7);noise(.35,.4,500)}}
function startIntro(done){if(!roomG){roomG=BK.models.room();roomG.position.set(RX,0,RZ)}scene.add(roomG);
 roomG.userData.tiles.forEach(q=>{q.position.y=-.04;q.rotation.set(0,0,0);q.userData.v=0;q.userData.w=(Math.random()-.5)*3});
 intro={t:0,ph:0,done,vy:0,y:1.6,land:0};scene.fog.color.setHex(0xdfe6ec).convertSRGBToLinear();scene.fog.density=.012;R.setClearColor(0xdfe6ec);amb.color.setHex(0xffffff);amb.intensity=.9;
 const iv=$('intro');iv.className='on fade';setTimeout(()=>{iv.className=''},1500);setMode('intro');$('skipHint').style.display='block'}
function skipIntro(){const I=intro;if(!I||I.ph>=2)return;if(I.ph===0){scene.remove(roomG);canvas.classList.remove('glitch')}applyEnv();flashCut();I.ph=2;I.y=1.6;I.land=.35;I.vy=8}
function endIntro(){const I=intro;intro=null;canvas.classList.remove('glitch');cam.fov=cfg.fov;cam.updateProjectionMatrix();pitch=0;G.yaw=0;while(deb.length)scene.remove(deb.pop().m);I.done()}
function introUpdate(dt,t){const I=intro,tt=I.t+=dt;
 deb.forEach(q=>{q.vy-=9.8*dt;q.m.position.x+=q.vx*dt;q.m.position.y+=q.vy*dt;q.m.position.z+=q.vz*dt;q.m.rotation.x+=q.wx*dt;q.m.rotation.z+=q.wz*dt;if(q.m.position.y<.05){q.m.position.y=.05;q.vx=q.vz=q.wx=q.wz=q.vy=0}});
 if(I.ph===0){cam.position.set(RX+.2,I.y+Math.sin(tt*1.3)*.012,RZ+1.2-Math.min(tt,3)*.05);cam.rotation.set(-.03+Math.sin(tt*.5)*.01,Math.sin(tt*.3)*.05,0,'YXZ');
  if(tt>1.4&&!I.g){I.g=1;canvas.classList.add('glitch');sfx('glitch')}
  roomG.userData.tiles.forEach(q=>{const d=Math.hypot(q.position.x-.2,q.position.z-1.2);if(tt>3+d*.16){q.userData.v+=14*dt;q.position.y-=q.userData.v*dt;q.rotation.x+=q.userData.w*dt;q.rotation.z+=q.userData.w*.6*dt}else if(tt>2.4)q.position.y=-.04+Math.sin(tt*70+q.position.x*5)*.004});
  if(tt>3.35){I.vy+=13*dt;I.y-=I.vy*dt;cam.position.y=I.y;cam.rotation.x=-.03-Math.min((tt-3.35)*.5,.7);if(!I.f){I.f=1;sfx('fall')}}
  if(I.y<-1.6){scene.remove(roomG);canvas.classList.remove('glitch');applyEnv();flashCut();I.ph=1;I.y=12;I.vy=0}}
 if(I.ph===1){I.vy+=9.8*dt;I.y-=I.vy*dt;const p=clamp((12-I.y)/10.4,0,1);cam.position.set(G.x,I.y,G.z);cam.rotation.set(-1.25+.9*p,0,Math.sin(tt*2)*.05*(1-p),'YXZ');cam.fov=cfg.fov+I.vy*1.8;cam.updateProjectionMatrix();
  if(I.y<H&&!I.cross){I.cross=1;sfx('crash');for(let i=0;i<16;i++){const m=new THREE.Mesh(dbox(.35,.03,.35),ceil.material);m.position.set(G.x+(Math.random()-.5)*2.4,H,G.z+(Math.random()-.5)*2.4);scene.add(m);deb.push({m,vx:(Math.random()-.5)*2.5,vy:-1-Math.random()*3,vz:(Math.random()-.5)*2.5,wx:(Math.random()-.5)*8,wz:(Math.random()-.5)*8})}}
  if(I.y<=1.6){I.y=1.6;I.ph=2;I.land=0;sfx('thud')}}
 if(I.ph===2){I.land+=dt;const L=I.land,k=Math.exp(-L*5),sh=.02*Math.exp(-L*4),e=clamp(L/1.1,0,1);
  cam.position.set(G.x+(Math.random()-.5)*sh,1.6-.55*k*Math.cos(L*13),G.z+(Math.random()-.5)*sh);cam.rotation.set(-.35*(1-e*e*(3-2*e))-.2*k*Math.sin(L*9),0,0,'YXZ');cam.fov=cfg.fov+Math.max(0,I.vy*1.8)*Math.exp(-L*6);cam.updateProjectionMatrix();
  if(L>1.3)endIntro()}}
function vhsSize(){if(!cfg.vhs)return;const k=prat(),w=Math.max(160,Math.round(innerWidth*k)),h=Math.max(90,Math.round(innerHeight*k));
 if(!vhsRT){vhsRT=new THREE.WebGLRenderTarget(w,h,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat});vhsRT.texture.encoding=THREE.sRGBEncoding;
  let fs=`precision highp float;
uniform sampler2D tDiffuse;uniform vec2 res;uniform float time;uniform float amt;varying vec2 vUv;
float rnd(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec2 uv=vUv,px=1./res;
 float wob=sin(uv.y*120.+time*3.)*.0007+sin(uv.y*17.-time*1.7)*.0009;
 float band=smoothstep(.05,0.,abs(uv.y-(1.-fract(time*.07))));float head=smoothstep(.04,0.,uv.y);
 uv.x+=(wob+band*.010*sin(uv.y*400.+time*40.)+head*.012*(rnd(vec2(time,uv.y))-.5))*amt;
 vec3 c=vec3(0.);float ws=0.;
 for(int i=-2;i<=2;i++){float w=3.-abs(float(i));vec2 o=vec2(float(i)*px.x,0.);c+=vec3(texture2D(tDiffuse,uv+o+vec2(px.x*1.6,0.)).r,texture2D(tDiffuse,uv+o).g,texture2D(tDiffuse,uv+o-vec2(px.x*1.6,0.)).b)*w;ws+=w;}
 c/=ws;float sl=.5+.5*sin(uv.y*res.y*6.28318);c*=1.-.10*amt*(1.-sl);
 c+=(rnd(uv*res+fract(time))-.5)*.055*amt;
 float trk=smoothstep(.012,0.,abs(uv.y-fract(time*.13)))*step(.86,fract(time*.13));c=mix(c,vec3(rnd(uv*res+time)),trk*.55*amt);
 c*=1.-.05*amt*step(.5,fract(uv.y*res.y*.5));
 float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,.88);c=c*vec3(1.04,1.0,.93);c=mix(c,c*c*(3.-2.*c),.18);
 vec2 q=vUv-.5;c*=1.-dot(q,q)*.62*amt;gl_FragColor=vec4(c,1.);}`;
  if(isTouch)fs=fs.replace('i=-2;i<=2','i=-1;i<=1').replace('3.-abs','2.-abs');
  vhsMat=new THREE.ShaderMaterial({uniforms:{tDiffuse:{value:vhsRT.texture},res:{value:new THREE.Vector2(w,h)},time:{value:0},amt:{value:1}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:fs,depthTest:false,depthWrite:false});
  vhsScene=new THREE.Scene();vhsCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);vhsScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),vhsMat))}
 else{vhsRT.setSize(w,h);vhsMat.uniforms.res.value.set(w,h)}}
function hideCard(){cardPersist=false;$('lvlCard').classList.remove('on')}
function showCard(persist){const I=LV.info||{},ex=(LV.exits||[]).filter(e=>LEVELS[e.to]).map(e=>e.label).join(' · ');
 $('lvlCard').innerHTML=`<small>${I.cls||''}</small><b>${LV.name}${LV.sub?' · '+LV.sub:''}</b>${I.desc?'<p>'+I.desc+'</p>':''}${I.goal?'<p><u>QUÉ HACER</u> '+I.goal+'</p>':''}${I.danger?'<p><u>PELIGROS</u> '+I.danger+'</p>':''}${ex?'<p><u>SALIDAS</u> '+ex+'</p>':''}`;
 $('lvlCard').classList.add('on');cardPersist=!!persist;clearTimeout(cardT);if(!persist)cardT=setTimeout(()=>{if(!cardPersist)$('lvlCard').classList.remove('on')},12000)}
// ---------- Mapa de niveles, viaje rápido, invocar salida y flecha guía ----------
const MAPPOS={level0_1:[72,58],level0_2:[72,122],level0_3:[72,186],level0_4:[72,250],level0_5:[72,314],level0_6:[72,378],level0_7:[72,442],level0_8:[72,506],level0_11:[168,538],level0:[330,282],level1:[560,58],manila:[735,58],level37:[560,122],level44:[735,122],level46:[560,186],level113:[735,186],level188:[560,250],level232:[735,250],level262:[560,314],level313:[735,314],level421:[560,378],level_m1:[735,378],level38:[560,442],level13:[735,442],level27:[735,506],level2:[560,506],the_hub:[895,282],level427:[895,442],void:[895,506]};
function openMap(){mapSel=null;mapPanel();setMode('map')}
function drawMap(t){const x=$('mapCv').getContext('2d');x.clearRect(0,0,1000,600);x.fillStyle='rgba(8,7,2,.94)';x.fillRect(0,0,1000,600);
 for(const id in LEVELS){const a=MAPPOS[id];if(!a)continue;for(const e of LEVELS[id].exits||[]){const b=MAPPOS[e.to];if(!b)continue;const on=!!LEVELS[e.to];x.strokeStyle=on?'rgba(232,192,96,.5)':'rgba(120,120,110,.3)';x.lineWidth=on?1.6:1;x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.stroke();
   const mx2=(a[0]+b[0])/2,my2=(a[1]+b[1])/2,an=Math.atan2(b[1]-a[1],b[0]-a[0]);x.fillStyle='rgba(232,192,96,.75)';x.beginPath();x.moveTo(mx2+Math.cos(an)*7,my2+Math.sin(an)*7);x.lineTo(mx2+Math.cos(an+2.6)*6,my2+Math.sin(an+2.6)*6);x.lineTo(mx2+Math.cos(an-2.6)*6,my2+Math.sin(an-2.6)*6);x.fill()}}
 x.fillStyle='#a89868';x.font='11px monospace';x.textAlign='left';x.fillText('Subniveles 0.1–0.8 a la izquierda · Nivel 0 en el centro · conexiones a la derecha · flecha = sentido',14,586);
 for(const id in MAPPOS){const p=MAPPOS[id],L=LEVELS[id],cur=id===G.level,con=!!(LV.exits||[]).find(e=>e.to===id);x.beginPath();x.arc(p[0],p[1],cur?26:20,0,6.283);x.fillStyle=cur?'#3a2f10':'#14120a';x.fill();x.lineWidth=con||cur?2.4:1.2;x.strokeStyle=L?(cur?'#ffd870':con?'#e8c060':'#8a7a48'):'#555';x.stroke();
  x.fillStyle=L?'#e8d9a0':'#777';x.font='12px monospace';x.textAlign='center';x.fillText(L?L.name.replace('Level ','Nv '):id,p[0],p[1]+40);if(L&&L.sub){x.font='10px monospace';x.fillStyle='#a89868';x.fillText(L.sub,p[0],p[1]+53)}
  if(id===mapSel){x.beginPath();x.arc(p[0],p[1],33,0,6.283);x.strokeStyle='#fff';x.lineWidth=1.5;x.stroke()}
  if(cur){const k=1+.18*Math.sin(t*3);x.beginPath();x.arc(p[0],p[1],30*k,0,6.283);x.strokeStyle='rgba(255,216,112,.55)';x.lineWidth=2;x.stroke();x.fillStyle='#ffd870';x.font='bold 12px monospace';x.fillText('ESTÁS AQUÍ',p[0],p[1]-40)}}}
function mapPanel(){const id=mapSel,L=LEVELS[id],ex=(LV.exits||[]).find(e=>e.to===id),here=id===G.level;
 const KIND={zone:'zona (andando, sin carga)',door:'puerta',white:'puerta blanca',red:'puerta roja',glass:'puertas de cristal',wall:'pared que parpadea',hole:'hueco en el suelo',festive:'puerta con luces de colores',woodglass:'puerta de madera con cristal'};
 const outs=L?(L.exits||[]).map(e=>`${e.label} — ${KIND[e.kind]||e.kind}`).join('<br>'):'';
 $('mapInfo').innerHTML=id?(L?`<b>${L.name}${L.sub?' · '+L.sub:''}</b><br>${(L.info&&L.info.desc)||''}<br><small>${here?'Es el nivel en el que estás.':ex?'Conectado con este nivel: puedes viajar, invocar su salida o seguir la flecha.':'No hay conexión directa desde este nivel.'}${outs?'<br><u>SALIDAS</u><br>'+outs:''}</small>`:`<b>${id}</b><br>Nivel aún no disponible.`):'Toca un nivel para ver su información. Las líneas son las conexiones del mapa.';
 $('mapTp').hidden=$('mapSummon').hidden=$('mapGuide').hidden=!(L&&ex&&!here);$('mapGuide').textContent=G.flags.guide===id?'Quitar la flecha guía':'Guiarme con la flecha'}
function ensurePlaced(to){const i=(LV.exits||[]).findIndex(e=>e.to===to);if(i<0||G.exits.some(q=>q.i===i))return;const df=LV.exits[i];G.exits.push({...df.place(api),i,to,kind:df.kind||'wall',label:df.label,tint:df.tint})}
function summonExit(to){const i=(LV.exits||[]).findIndex(e=>e.to===to);if(i<0)return false;const fx=-Math.sin(G.yaw),fz=-Math.cos(G.yaw);let ex=null;
 for(let d=4.2;d>=2.4;d-=.6){const x=G.x+fx*d,z=G.z+fz*d;if(!blocked(x,z,.9)){ex={x,z,r:Math.abs(fx)>Math.abs(fz)?1:0,len:2.4};break}}if(!ex)return false;
 const df=LV.exits[i];G.exits=G.exits.filter(q=>q.i!==i);G.exits.push({...ex,i,to,kind:'door',label:df.label,tint:df.tint});
 const k=Math.floor((ex.x/S+.5)/CH)+','+Math.floor((ex.z/S+.5)/CH);unload(k);queue.push(k);ensure(true);while(queue.length)buildQ();gather();return true}
$('bInfo').onclick=()=>showCard(true);$('bLvMap').onclick=openMap;$('bSleep').onclick=()=>openSlots('save');$('mapBack').onclick=()=>setMode('pause');
$('mapCv').addEventListener('click',e=>{const r=e.target.getBoundingClientRect(),mx=(e.clientX-r.left)*1000/r.width,my=(e.clientY-r.top)*600/r.height;let best=null,bd=42;for(const id in MAPPOS){const d=Math.hypot(MAPPOS[id][0]-mx,MAPPOS[id][1]-my);if(d<bd){bd=d;best=id}}mapSel=best;mapPanel()});
$('mapTp').onclick=()=>{if(!mapSel)return;G.flags.assist=1;finish({to:mapSel,label:LEVELS[mapSel].name})};
$('mapSummon').onclick=()=>{if(summonExit(mapSel)){G.flags.assist=1;setMode('pause');toast('Una puerta se abre delante de ti.',3000)}else toast('No hay sitio libre delante de ti. Colócate en un espacio abierto.',3000)};
$('mapGuide').onclick=()=>{G.flags.guide=G.flags.guide===mapSel?null:mapSel;if(G.flags.guide)ensurePlaced(mapSel);mapPanel()};
function isMenu(){return mode==='menu'||(mode==='slots'&&slotCtx==='load')}
// Menú: la cámara recorre los pasillos principales (la red de corredores siempre libres) sin fin
function drone(dt,t){const v=1.1;dr.x+=DX[dr.d]*v*dt;dr.z+=DZ[dr.d]*v*dt;
 const La=LV.lat||16,ix=Math.round(dr.x/La)*La,iz=Math.round(dr.z/La)*La,key=ix+','+iz;
 if(Math.hypot(dr.x-ix,dr.z-iz)<.2&&dr.last!==key){dr.last=key;dr.x=ix;dr.z=iz;const r=hash(ix,iz,9,G.seed);dr.d=(dr.d+(r<.35?0:r<.7?1:3))%4}
 const tg=Math.atan2(-DX[dr.d],-DZ[dr.d]),df=((tg-dr.yaw+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;dr.yaw+=df*Math.min(1,dt*1.2)}
function loop(now){requestAnimationFrame(loop);const dt=Math.min((now-last)/1000,.1),t=now/1000;last=now;fps+=(1/dt-fps)*.05;R.info.reset();
 if(t-pt>2){pt=t;if(mode==='play'&&!cfg.retro&&fps<38&&cfg.q>.55){cfg.q=Math.max(.55,Math.round((cfg.q-.1)*100)/100);resize();if(cfg.q<.8&&!lowFx){lowFx=true;[wallMat,floor.material,ceil.material].forEach(mt=>{mt.bumpMap=null;mt.needsUpdate=true});applyRetro();pool.forEach((o,i)=>{if(i>=3)o.l.visible=false})}}}
 if(hurtT>0)hurtT-=dt;setC('hurt','on',hurtT>0);
 if(mode==='map')drawMap(t);if(isMenu()){drone(dt,t);ensure()}else{C.x=G.x;C.z=G.z}
 for(let n=0;n<2&&queue.length;n++)buildQ();if(dirty&&!isNaN(pcx)){gather();dirty=false}
 if(mode==='play'){G.t+=dt;if(mdx||mdy){G.yaw-=mdx*.0022*cfg.sens;pitch=clamp(pitch-mdy*.0022*cfg.sens,-1.45,1.45);mdx=mdy=0}
  let fx=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+joy.x,fz=(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0)+joy.y;
  const len=Math.hypot(fx,fz);if(len>1){fx/=len;fz/=len}
  const mv=!LV.void&&len>0,run=mv&&(keys.ShiftLeft||keys.ShiftRight||touchRun)&&!exh,sp=(run?4.2:2.4)*(G.th<15?.8:1)*(LV.water?.85:1)*(G.cold>40?.85:1);
  if(mv){const s=Math.sin(G.yaw),c=Math.cos(G.yaw),dx=(fx*c+fz*s)*sp*dt,dz=(-fx*s+fz*c)*sp*dt;const stepOk=(x,z)=>!blocked(x,z)&&groundAt(x,z)-groundY<=.55;if(stepOk(G.x+dx,G.z))G.x+=dx;if(stepOk(G.x,G.z+dz))G.z+=dz;step+=sp*dt*Math.min(len,1);bob+=sp*dt*2.6;if(step>(run?1.7:1.4)){step=0;playStep(run)}}
  G.st=clamp(G.st+(run?-18:mv?8:14)*dt,0,100);if(G.st<=0)exh=true;else if(G.st>25)exh=false;
  G.th=Math.max(0,G.th-.13*(LV.hot?2.2:1)*dt);G.hu=Math.max(0,G.hu-.06*dt);G.sa=Math.max(0,G.sa-.03*dt);G.sl=Math.max(0,G.sl-.05*dt);if(G.sl<15)G.sa=Math.max(0,G.sa-.05*dt);
  if(G.th<=0||G.hu<=0)G.hp-=.8*dt;else if(G.hp<100)G.hp=Math.min(100,G.hp+.08*dt);
  if(G.th<20&&t>warnT){warnT=t+60;toast('Tienes mucha sed.')}if(G.sl<20&&t>warnS){warnS=t+90;toast('Tienes mucho sueño. Abre el menú (Tab) para dormir.')}if(G.hu<20&&t>warnH){warnH=t+60;toast('Tienes hambre.')}
  if(LV.cold){const lp=pool[0]&&pool[0].on?Math.hypot(pool[0].l.position.x-G.x,pool[0].l.position.z-G.z):99;G.cold=clamp(G.cold+(lp<7?-2.5:.8)*dt,0,100);if(G.cold>=100)G.hp-=dt}else if(G.cold>0)G.cold=Math.max(0,G.cold-3*dt);
  if(G.fx.moho>0){G.fx.moho-=dt;G.hp-=.35*dt;G.sa=Math.max(0,G.sa-.12*dt);if(Math.random()<dt*.12)toast('Toses. Las esporas se te han metido en los pulmones.',2500)}
  {const fxs=[];if(G.fx.moho>0)fxs.push('Infección fúngica '+Math.ceil(G.fx.moho)+' s');if(G.cold>40)fxs.push(G.cold>=100?'Hipotermia grave':'Frío '+Math.round(G.cold)+'%');setT('fx',fxs.join('  ·  '))}
  for(const c of chunks.values())for(const p of c.props){const df=PROPS[p.id];if(df.near){const dx=p.x-G.x,dz=p.z-G.z;if(dx*dx+dz*dz<9)df.near(api,p,Math.hypot(dx,dz))}}
  if(G.hp<=0)die();
  ensure();LV.update&&LV.update(api,dt);entLoop(dt);blackoutLoop(dt);voidLoop(dt);
  (LV.events||[]).forEach((e,i)=>{const k=LV.id+i;if(evT[k]===undefined)evT[k]=e.every[0]+Math.random()*(e.every[1]-e.every[0]);if((evT[k]-=dt)<=0){delete evT[k];e.run(api)}});
  (LV.exits||[]).forEach((df,i)=>{if(G.exits.some(q=>q.i===i)||G.vis.length<(df.minVisited||0)||(!df.final&&!LEVELS[df.to]))return;G.exits.push({...df.place(api),i,to:df.to,kind:df.kind||'wall',label:df.label,final:df.final,endText:df.endText,tint:df.tint})});
  let nearD=1e9,tz=null,tzd=1e9;for(const e of G.exits){const d=Math.hypot(e.x-G.x,e.z-G.z);if(e.kind==='zone'){if(d<tzd){tzd=d;tz=e}if(d<3.2){finish(e);break}}else if(d<nearD)nearD=d}
  if(au){const k=Math.pow(clamp(1-nearD/80,0,1),2);au.bg.gain.value=k*.1*(.7+.3*Math.sin(t*9))}
  tintEnv(tz,tzd);
  cur=target();setT('prompt',cur?(cur.t==='exit'?(cur.e.kind==='hole'?'[E] Bajar por el hueco':(cur.e.kind==='door'||cur.e.kind==='white'||cur.e.kind==='glass'||cur.e.kind==='red'||cur.e.kind==='festive'||cur.e.kind==='woodglass')?'[E] Abrir la puerta':'[E] Atravesar'):cur.t==='prop'?'[E] '+PROPS[cur.p.id].prompt:`[E] Recoger ${ITEMS[cur.it.id].n}`):'');setC('eBtn','on',!!cur);
  if(Math.floor(G.t/10)!==Math.floor((G.t-dt)/10))save();
  if(fall>0)fall-=dt;
 }
 if(t-lt>.3){lt=t;assignLights()}flicker(t);
 for(const c of chunks.values())for(const q of c.exs)if(q.e.kind==='wall')q.mesh.material.color.setHex(Math.random()<.35?0x6a6430:0xf4ecaa);
 if(isMenu()){const sw=Math.sin(t*.25)*.6,px=-DZ[dr.d],pz=DX[dr.d];cam.position.set(dr.x+px*sw,elevAt(dr.x,dr.z)+1.6+Math.sin(t*.9)*.02,dr.z+pz*sw);cam.rotation.set(Math.sin(t*.21)*.04,dr.yaw+Math.sin(t*.3)*.22,0,'YXZ')}
 else if(mode==='intro'&&intro){introUpdate(dt,t)}
 else{const w=Math.pow(1-G.sa/100,2);groundY+=(groundAt(G.x,G.z)-groundY)*Math.min(1,dt*14);cam.position.set(G.x,(LV.void?1.6+Math.sin(t*.7)*.25:1.6+groundY+(cfg.calm?0:Math.sin(bob)*.03))+Math.max(fall,0)*2,G.z);cam.rotation.set(pitch,G.yaw,Math.sin(t*.7)*w*.04,'YXZ');
  if(G.sa<50){cam.fov=cfg.fov+Math.sin(t*.5)*(50-G.sa)*.06;cam.updateProjectionMatrix()}setS('vig','opacity',(.7+w*.3).toFixed(2))}
 floor.position.x=ceil.position.x=Math.round(C.x/4)*4;floor.position.z=ceil.position.z=Math.round(C.z/4)*4;if(water&&water.visible){water.position.x=floor.position.x;water.position.z=floor.position.z;water.position.y=(LV.water?LV.water.y:.07)+elevAt(C.x,C.z);water.material.map.offset.x+=dt*.012}
 
 if(dev)$('dev').textContent=`${G.level} seed ${G.seed}\nx ${G.x.toFixed(1)} z ${G.z.toFixed(1)}\nsector ${pcx},${pcz} (${chunks.size})\nexits ${G.exits.map(e=>e.kind[0]+Math.round(e.x)+','+Math.round(e.z)).join(' ')}\nvis ${G.vis.length}\nfps ${fps.toFixed(0)}  calls ${R.info.render.calls}`;
 const hm=mode==='play'||mode==='pause';
 if(cfg.vhs&&vhsRT){R.setRenderTarget(vhsRT);R.clear();R.render(scene,cam);if(hm){R.clearDepth();updateHand(mode==='play'?dt:0);R.render(hand,cam)}R.setRenderTarget(null);vhsMat.uniforms.time.value=t%500;vhsMat.uniforms.amt.value=cfg.calm?.35:1;R.render(vhsScene,vhsCam)}
 else{R.setRenderTarget(null);R.clear();R.render(scene,cam);if(hm){R.clearDepth();updateHand(mode==='play'?dt:0);R.render(hand,cam)}}}

// ---------- Instalación como app ----------
const ib=$('install');let def=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();def=e;ib.hidden=false});
ib.onclick=async()=>{if(!def)return;def.prompt();await def.userChoice;def=null;ib.hidden=true};
if(/iphone|ipad|ipod/i.test(navigator.userAgent)&&!(matchMedia('(display-mode: standalone)').matches||navigator.standalone))$('iosHint').hidden=false;

// ---------- API pública para niveles, objetos y props ----------
const api={THREE,scene,S,CH,T,m,infect,cure,damage,elevAt,get H(){return H},clamp,hash,tex,grain,phong,blocked,toast,oddSound,rebuildFar,
 get G(){return G},say:t=>toast(t,7000),
 sanity:d=>{G.sa=clamp(G.sa+d,0,100)},stat:(k,d)=>{G[k]=clamp(G[k]+d,0,100)},
 flag:(k,v)=>v===undefined?G.flags[k]:(G.flags[k]=v),
 zoneAt:(dmin,dmax,salt)=>{const L=LV.lat||16,an=hash(G.seed,salt,7,8)*6.2832,d=dmin+hash(G.seed,salt,9,10)*(dmax-dmin);return{x:Math.round((G.x+Math.cos(an)*d)/L)*L,z:Math.round((G.z+Math.sin(an)*d)/L)*L}},
 farExit:(a,b)=>{const an=hash(G.seed,1,2,3)*6.2832,d=a+hash(G.seed,4,5,6)*(b-a);const ex=Math.round((G.x/S+Math.cos(an)*d)/4)*4;let ez=Math.round(G.z/S+Math.sin(an)*d);if(m(ez,4)===0)ez++;return{x:ex*S-S/2,z:ez*S,r:1}}};
function enterLevel(id,keep){if(!LEVELS[id])id=BK.first;if(LV&&LV.onLeave)LV.onLeave(api);LV=LEVELS[id];G.level=id;G.deaths=G.deaths||[];evT={};
 if(keep==='seamless'){G.exits=[];G.vis=[]}else if(!keep){G.x=LV.spawn?LV.spawn[0]:0;G.z=LV.spawn?LV.spawn[1]:0;G.exits=[];G.vis=[];G.cold=0;G.fx={}}G.exits=G.exits||[];G.fx=G.fx||{};G.cold=G.cold||0;delete G.exit;if(!LV.exits&&LV.exit)LV.exits=[{kind:'wall',...LV.exit}];H=LV.h||2.6;ceil.position.y=H;floor.visible=ceil.visible=false;blackout=0;boK=1;boWarn=false;nextBo=LV.blackout?(LV.blackout.first?LV.blackout.first[0]+Math.random()*(LV.blackout.first[1]-LV.blackout.first[0]):LV.blackout.every[0]):1e9;groundY=elevAt(G.x,G.z);voidT=0;for(const c of LV.ents||[])c._t=undefined;ents.forEach(q=>scene.remove(q.mesh));ents.length=0;
 const x=LV.cache||(LV.cache=LV.textures(api));[[wallMat,'wall'],[floor.material,'floor'],[ceil.material,'ceil']].forEach(([mt,k])=>{mt.map=x[k];mt.bumpMap=lowFx?null:(x[k+'Bump']||null);mt.bumpScale=x.bumpScale?x.bumpScale[k]:1;mt.needsUpdate=true});
 applyEnv();
 litMat.color.setHex(LV.panelColor||0xe9dc9e).multiplyScalar(.88);pool.forEach(o=>o.l.color.setHex(LV.lightColor||0xffe9a3));{const mt=LV.matTint||{};wallMat.color.setHex(mt.wall||0xf2ead2);floor.material.color.setHex(mt.floor||0xd8cba6);ceil.material.color.setHex(mt.ceil||0xe6dcbc)}
 $('lvlT').textContent=LV.name.toUpperCase();$('lvlS').textContent=LV.sub||'';resetWorld();
 if(keep==='seamless'&&blocked(G.x,G.z,.35)){outer:for(let r=1;r<=12;r+=.8)for(let a=0;a<12;a++){const x=G.x+Math.cos(a/12*6.283)*r,z=G.z+Math.sin(a/12*6.283)*r;if(!blocked(x,z,.35)){G.x=x;G.z=z;C.x=x;C.z=z;ensure(true);break outer}}}
 setWater();canvas.classList.toggle('mono',!!LV.mono);LV.onEnter&&LV.onEnter(api)}
BK.api=api;
BK.registerItem=o=>{ITEMS[o.id]={id:o.id,n:o.name,i:o.icon,c:o.color,d:o.desc,cat:o.cat,max:o.max||1,e:o.effects,use:o.use,model:o.model,flat:o.flat,tilt:o.handTilt,hs:o.handScale}};
BK.registerProp=o=>{PROPS[o.id]=o};BK.registerEntity=o=>{ENTS[o.id]=o};
BK.registerLevel=o=>{LEVELS[o.id]=o;if(!BK.first)BK.first=o.id};
// Generador de laberinto reutilizable (conectividad garantizada)
BK.gen={maze:o=>(cx,cz,hh,{S,CH,m})=>{const W=[],P=[],L=[],PR=[];
 for(let x=cx*CH;x<cx*CH+CH;x++)for(let z=cz*CH;z<cz*CH+CH;z++){const px=x*S,pz=z*S,mx=m(x,4),mz=m(z,4);
  if(mx===0&&mz!==0&&hh(x,z,0)<o.wallV)W.push([px-S/2,pz,1]);
  if(mx!==0&&hh(x,z,1)<o.wallH)W.push([px,pz-S/2,0]);
  if(mx&&mz&&hh(x,z,2)<o.pillar)P.push([px+(hh(x,z,5)-.5)*2,pz+(hh(x,z,6)-.5)*2]);
  if(hh(x,z,3)<o.light)L.push([px,pz,hh(x,z,4)<o.dead]);
  (o.props||[]).forEach((q,i)=>{if(hh(x,z,20+i)<q.p)PR.push({id:q.id,x:px+.9,z:pz+.9})})}
 return{walls:W,pillars:P,lights:L,props:PR}}};
BK.dbg={get intro(){return intro},map:id=>{mapSel=id;mapPanel()},openMap,summon:id=>summonExit(id),card:()=>showCard(true),wrist:()=>{wristOn=!wristOn},go:id=>{enterLevel(id,false);setMode('play')},get ents(){return ents},newGame:s=>newGame(s),get G(){return G},get mode(){return mode},bag:()=>toggleBag(),eq:i=>equip(i),use:()=>useHeld(),drop:()=>dropHeld()};
// Nada sin textura: decor, paneles, sangre y losas de salida reciben superficie procedural
function textureAll(){const pt=BK.tx.panelTex();[litMat,redMat,deadMat].forEach(m=>{m.map=pt;m.needsUpdate=true});
 for(const k in decM){const m=decM[k];if(k==='hole'||k==='puddle')continue;m.map=BK.tx.surf(m.color.getHex());m.color.setHex(0xffffff);m.needsUpdate=true}
 bloodMat.map=BK.tx.surf(0x4a0a0a,.4);bloodMat.color.setHex(0xffffff);bloodMat.needsUpdate=true}
BK.start=()=>{textureAll();if(!BK.first||!LEVELS[BK.first]){document.body.insertAdjacentHTML('beforeend','<div style="position:fixed;inset:0;z-index:99;background:#000;color:#d9c86a;padding:2em;font:16px monospace">No se ha cargado ningún nivel. Sube <b>todos</b> los archivos juntos al repositorio (index.html, main.js, textures.js, models.js, items.js, level0.js, level1.js, style.css, sw.js...) y recarga con Ctrl+Shift+R.</div>');return}G=fresh(rndSeed());enterLevel(BK.first,true);setMode('menu');requestAnimationFrame(loop)};
})();
