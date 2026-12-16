// Backrooms — Nivel 0 · v1.0 · index.html + style.css + main.js (todo en la raíz)
(()=>{
const BK=window.BK={},ITEMS={},PROPS={},LEVELS={};let LV=null;
const $=i=>document.getElementById(i)||(console.warn('Falta #'+i),{style:{},classList:{add(){},remove(){},toggle(){}},addEventListener(){},appendChild(){},setAttribute(){}}),S=4,H=2.6,CH=8,T=.3,m=(a,b)=>((a%b)+b)%b,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const isTouch=matchMedia('(pointer: coarse)').matches||'ontouchstart' in window;
if(isTouch)document.body.classList.add('touch');
const cfg={sens:1,fov:75,q:isTouch?.85:1,vol:.7,calm:false,keepInv:false,...JSON.parse(localStorage.getItem('bk_cfg')||'{}')};
const saveCfg=()=>localStorage.setItem('bk_cfg',JSON.stringify(cfg));
const hash=(a,b,c,d)=>{let h=Math.imul(a|0,374761393)^Math.imul(b|0,668265263)^Math.imul(c|0,2147483629)^Math.imul(d|0,1274126177);h=Math.imul(h^h>>>13,1274126177);h^=h>>>16;return(h>>>0)/4294967296};

// ---------- Renderer ----------
const canvas=$('game'),R=new THREE.WebGLRenderer({canvas,antialias:!isTouch,powerPreference:'high-performance'}),scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(cfg.fov,1,.05,70),FOG=0x6e6128;
scene.fog=new THREE.FogExp2(FOG,.07);R.setClearColor(FOG);const amb=new THREE.AmbientLight(0xcfc080,.4);scene.add(amb);
const resize=()=>{R.setPixelRatio(cfg.q);R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.fov=cfg.fov;cam.updateProjectionMatrix()};
addEventListener('resize',resize);resize();BK.aniso=Math.min(8,R.capabilities.getMaxAnisotropy());R.autoClear=false;R.info.autoReset=false;

// ---------- Texturas procedurales ----------
const tex=(s,f,rx,ry)=>{const c=document.createElement('canvas');c.width=c.height=s;f(c.getContext('2d'),s);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.NearestFilter;t.minFilter=THREE.NearestMipmapNearestFilter;t.anisotropy=4;t.repeat.set(rx,ry);return t};
const grain=(x,s,a)=>{for(let i=0;i<s*s*.35;i++){const v=Math.random()*a;x.fillStyle=Math.random()<.5?`rgba(0,0,0,${v})`:`rgba(255,240,150,${v*.6})`;x.fillRect(Math.random()*s|0,Math.random()*s|0,1,1)}};
const phong=t=>new THREE.MeshPhongMaterial({map:t,shininess:0,specular:0}); // iluminación por píxel
const pl=(t,y,r)=>{const p=new THREE.Mesh(new THREE.PlaneGeometry(160,160),phong(t));p.rotation.x=r;p.position.y=y;scene.add(p);return p};
const floor=pl(null,0,-Math.PI/2),ceil=pl(null,H,Math.PI/2);

// ---------- Mano en primera persona (escena aparte: nunca atraviesa paredes) ----------
const hand=new THREE.Scene(),handRoot=new THREE.Group(),hg=new THREE.Group(),hs={m:null,kind:'',raise:0,tilt:1.2};
handRoot.add(hg);hand.add(handRoot);hand.add(new THREE.AmbientLight(0xfff0d0,.8));{const l=new THREE.PointLight(0xfff2d8,.9,4);l.position.set(.3,.5,.4);handRoot.add(l)}
const setHand=(m,kind,tilt)=>{hg.clear();hs.m=m;hs.kind=kind||'';hs.raise=0;hs.tilt=tilt||1.2;if(m)hg.add(m)};
// ---------- Estado ----------
const C={x:0,z:0},dr={x:0,z:0,d:0,yaw:-Math.PI/2,last:''},DX=[1,0,-1,0],DZ=[0,1,0,-1];
let quitArm=false,slotCtx='load',pend=-1,delp=-1,evT={},G=null,mode='menu',started=false,pitch=0,sel=-1,dev=false;
const fresh=seed=>({v:2,level:'',flags:{},deaths:[],sl:100,slot:-1,seed,x:0,z:0,yaw:0,hp:100,th:100,hu:100,st:100,sa:100,inv:Array(12).fill(null),taken:[],vis:[],exit:null,t:0});
const load=()=>{try{const s=JSON.parse(localStorage.getItem('bk_save'));return s&&s.v===2?s:null}catch(e){return null}};
const save=()=>{}; // el progreso solo se guarda al dormir (saveSlot)
const rndSeed=()=>{const p=parseInt(new URLSearchParams(location.search).get('seed'));return isNaN(p)?(Math.random()*1e9|0):p};
let toastT=0;const toast=(t,ms=2600)=>{const e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove('on'),ms)};

// ---------- Mundo procedural por sectores ----------
const chunks=new Map(),epoch=new Map(),queue=[];let pcx=NaN,pcz=NaN,nb=[],dirty=true,exitObj=null;
const wallGeo=new THREE.BoxGeometry(S,H,T),pilGeo=new THREE.BoxGeometry(.8,H,.8),panGeo=new THREE.BoxGeometry(1.2,.05,.5),sqGeo=new THREE.BoxGeometry(.6,.05,.6),itemGeo=new THREE.BoxGeometry(.24,.24,.24),bloodGeo=new THREE.CircleGeometry(1,10),bloodMat=new THREE.MeshBasicMaterial({color:0x3a0707,polygonOffset:true,polygonOffsetFactor:-1});
const wallMat=phong(null),litMat=new THREE.MeshBasicMaterial({color:0xfffbd0}),redMat=new THREE.MeshBasicMaterial({color:0xff6a48}),deadMat=new THREE.MeshBasicMaterial({color:0x3a3820}),itemMats={};
// Cajas de pared con UV proporcional a su tamaño (el papel pintado no se deforma al cambiar la longitud)
const bx={},wbox=(w,d)=>{const k=w+'x'+d;if(bx[k])return bx[k];const g=new THREE.BoxGeometry(w,H,d),u=g.attributes.uv;for(let i=0;i<u.count;i++){if(i<8)u.setX(i,u.getX(i)*d/S);else if(i>=16&&i<24)u.setX(i,u.getX(i)*w/S)}return bx[k]=g};
const hit=(a,x,z,r)=>{for(const b of a)if(x>b.x-b.w/2-r&&x<b.x+b.w/2+r&&z>b.z-b.d/2-r&&z<b.z+b.d/2+r)return true;return false};
const blocked=(x,z,r=.3)=>hit(nb,x,z,r);
const proto=I=>I.proto||(I.proto=I.model(THREE));
function spawnItem(g,items,key,id,x,z,k){const I=ITEMS[id],mesh=proto(I).clone();mesh.rotation.order='YXZ';mesh.rotation.y=(x*7.3+z*3.1)%6.28;if(I.flat){mesh.rotation.x=-Math.PI/2;mesh.position.y=.004}mesh.position.x=x;mesh.position.z=z;g.add(mesh);items.push({key,id,mesh,x,z,k})}
function build(cx,cz){
 const k=cx+','+cz,ep=epoch.get(k)||0,hh=(x,z,n)=>hash(x,z,n,G.seed+ep*7919),g=new THREE.Group(),boxes=[],W=[],P=[],L=[],items=[],d=new THREE.Object3D();
 const gen=LV.generate(cx,cz,hh,api)||{},props=[];W.push(...(gen.walls||[]));P.push(...(gen.pillars||[]));L.push(...(gen.lights||[]));
 const ex=G.exit,exHere=ex&&Math.floor((ex.x/S+.5)/CH)===cx&&Math.floor((ex.z/S+.5)/CH)===cz;
 const inst=(geo,mat,arr,fn)=>{const mm=new THREE.InstancedMesh(geo,mat,Math.max(arr.length,1));arr.forEach((a,i)=>{d.rotation.y=0;fn(a);d.updateMatrix();mm.setMatrixAt(i,d.matrix)});mm.count=arr.length;mm.frustumCulled=false;g.add(mm)};
  const grp=(arr,key)=>{const o={};arr.forEach(a=>{const k=key(a);(o[k]=o[k]||[]).push(a)});return Object.entries(o)};
 // Paredes [x,z,vertical,longitud?] · pilares [x,z,tamaño?] · luces [x,z,apagada,cuadrada,roja]
 for(const[len,arr]of grp(W,w=>w[3]||S))inst(wbox(+len,T),wallMat,arr,([x,z,v])=>{d.position.set(x,H/2,z);d.rotation.y=v?Math.PI/2:0;boxes.push(v?{x,z,w:T,d:+len}:{x,z,w:+len,d:T})});
 for(const[sz,arr]of grp(P,p=>p[2]||.8))inst(wbox(+sz,+sz),wallMat,arr,([x,z])=>{d.position.set(x,H/2,z);boxes.push({x,z,w:+sz,d:+sz})});
 const lit=L.filter(l=>!l[2]),dead=L.filter(l=>l[2]);
 for(const[k,arr]of grp(lit,l=>(l[3]?1:0)+(l[4]?2:0)))inst(+k&1?sqGeo:panGeo,+k&2?redMat:litMat,arr,([x,z])=>d.position.set(x,H-.03,z));
 inst(panGeo,deadMat,dead,([x,z])=>d.position.set(x,H-.03,z));
 const lc=LV.loot;if(lc){const tb=Object.entries(lc.table);for(let i=0,n=lc.count[0]+(hh(cx,cz,10)*(lc.count[1]-lc.count[0]+1)|0);i<n;i++){const key=LV.id+':'+k+','+i;if(G.taken.includes(key))continue;
  const x=(cx*CH-.5+hh(cx*31+i,cz,12)*CH)*S,z=(cz*CH-.5+hh(cx*31+i,cz,14)*CH)*S;if(hit(boxes,x,z,.3))continue;
  let r=hh(cx*31+i,cz,13),id=tb[0][0];for(const[q,w]of tb){if((r-=w)<0){id=q;break}}
  spawnItem(g,items,key,id,x,z,hh(cx*31+i,cz,15)*6|0)}}
 (gen.props||[]).forEach((p,i)=>{const df=PROPS[p.id];if(!df||hit(boxes,p.x,p.z,.4))return;const mesh=df.build(api);mesh.position.x=p.x;mesh.position.z=p.z;g.add(mesh);props.push({id:p.id,key:LV.id+':'+k+',p'+i,x:p.x,z:p.z,mesh})});
(G.deaths||[]).forEach(dd=>{if(dd.level!==LV.id||Math.floor((dd.x/S+.5)/CH)!==cx||Math.floor((dd.z/S+.5)/CH)!==cz)return;const q=dd.id%9973;
  for(let i=0;i<5;i++){const b=new THREE.Mesh(bloodGeo,bloodMat),s=.25+hash(q,i,1,7)*.6;b.rotation.x=-Math.PI/2;b.scale.set(s,s,1);b.position.set(dd.x+(hash(q,i,2,7)-.5)*1.2,.02+i*.001,dd.z+(hash(q,i,3,7)-.5)*1.2);g.add(b)}
  dd.items.forEach(([id,k],i)=>{const key='x'+dd.id+':'+i;if(G.taken.includes(key))return;const a=i*2.4;let x=dd.x+Math.cos(a)*(.4+i*.02),z=dd.z+Math.sin(a)*(.4+i*.02);if(hit(boxes,x,z,.2)){x=dd.x;z=dd.z}spawnItem(g,items,key,id,x,z,k)})});
 if(exHere){const r=ex.r?1:0,s=new THREE.Mesh(new THREE.BoxGeometry(T+.08,H-.1,(ex.len||S)-.2),new THREE.MeshBasicMaterial({color:0xe8dc8a}));s.position.set(ex.x,H/2,ex.z);s.rotation.y=r?0:Math.PI/2;g.add(s);boxes.push(r?{x:ex.x,z:ex.z,w:T,d:ex.len||S}:{x:ex.x,z:ex.z,w:ex.len||S,d:T});exitObj={mesh:s,x:ex.x,z:ex.z}}
 scene.add(g);chunks.set(k,{g,boxes,L:lit,items,props});dirty=true;
}
function unload(k){const c=chunks.get(k);if(!c)return;scene.remove(c.g);c.g.traverse(o=>{if(o.isInstancedMesh)o.dispose();else if(exitObj&&o===exitObj.mesh){o.geometry.dispose();o.material.dispose();exitObj=null}});chunks.delete(k);dirty=true}
function ensure(force){
 const cx=Math.floor((C.x/S+.5)/CH),cz=Math.floor((C.z/S+.5)/CH);if(cx===pcx&&cz===pcz&&!force)return;pcx=cx;pcz=cz;
 for(const k of [...chunks.keys()]){const[a,b]=k.split(',').map(Number);if(Math.abs(a-cx)>2||Math.abs(b-cz)>2)unload(k)}
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const k=(cx+i)+','+(cz+j);if(!chunks.has(k)&&!queue.includes(k))queue.push(k)}
 if(!isMenu()&&!G.vis.includes(cx+','+cz))G.vis.push(cx+','+cz);dirty=true;
}
function buildQ(){const k=queue.shift();if(!k||chunks.has(k))return;const[a,b]=k.split(',').map(Number);if(Math.abs(a-pcx)<=1&&Math.abs(b-pcz)<=1)build(a,b)}
function gather(){nb=[];for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const c=chunks.get((pcx+i)+','+(pcz+j));if(c)for(const b of c.boxes)nb.push(b)}}
function resetWorld(){for(const k of [...chunks.keys()])unload(k);epoch.clear();queue.length=0;pcx=pcz=NaN;C.x=G.x;C.z=G.z;ensure(true);while(queue.length)buildQ();gather();dirty=false}
// Anomalía: la arquitectura lejana cambia (fuera de la vista, tras la niebla)
function rebuildFar(dist){for(const k of [...chunks.keys()]){const[a,b]=k.split(',').map(Number);if(Math.hypot((a+.5)*CH*S-G.x,(b+.5)*CH*S-G.z)>dist){epoch.set(k,(epoch.get(k)||0)+1);unload(k);queue.push(k)}}}

// ---------- Luces (pool de 4 luces dinámicas sobre los fluorescentes cercanos) ----------
const pool=Array.from({length:isTouch?4:6},()=>{const l=new THREE.PointLight(0xfff2b0,0,15,1.4);scene.add(l);return{l,tf:Math.random()*9,fe:0}});
function assignLights(){const a=[];for(const c of chunks.values())for(const p of c.L)a.push(p);a.sort((p,q)=>Math.hypot(p[0]-C.x,p[1]-C.z)-Math.hypot(q[0]-C.x,q[1]-C.z));pool.forEach((o,i)=>{const p=a[i];o.on=!!p;if(p){o.l.position.set(p[0],H-.4,p[1]);o.l.color.setHex(p[4]?0xff3b2a:(LV.lightColor||0xfff2b0))}})}
function flicker(t){pool.forEach((o,i)=>{let k=o.on?1:0;if(o.on&&!cfg.calm){if(t>o.tf&&t>o.fe){o.fe=t+.15+Math.random()*.6;o.tf=o.fe+(i===1?2+Math.random()*5:8+Math.random()*25)}if(t<o.fe)k=Math.random()<.45?.1:1}o.l.intensity=1.6*k})}

// ---------- Audio ----------
let au=null;
function startAudio(){if(au){au.c.resume();return}const c=new(window.AudioContext||window.webkitAudioContext)(),mst=c.createGain();mst.gain.value=cfg.vol;mst.connect(c.destination);
 const hum=c.createGain();hum.gain.value=.07;hum.connect(mst);const lp=c.createBiquadFilter();lp.frequency.value=600;lp.connect(hum);
 [60,120,180.5].forEach((f,i)=>{const o=c.createOscillator();o.type=i?'sawtooth':'sine';o.frequency.value=f;const g=c.createGain();g.gain.value=i?.25:1;o.connect(g);g.connect(lp);o.start()});
 const bz=c.createOscillator(),bg=c.createGain(),bf=c.createBiquadFilter();bz.type='sawtooth';bz.frequency.value=310;bg.gain.value=0;bf.type='bandpass';bf.frequency.value=900;bz.connect(bf);bf.connect(bg);bg.connect(mst);bz.start();
 const buf=c.createBuffer(1,c.sampleRate*.15,c.sampleRate),d=buf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,3);
 au={c,mst,bg,buf}}
function playStep(run){if(!au)return;const s=au.c.createBufferSource();s.buffer=au.buf;s.playbackRate.value=.8+Math.random()*.3;const f=au.c.createBiquadFilter();f.frequency.value=run?500:320;const g=au.c.createGain();g.gain.value=run?.45:.28;s.connect(f);f.connect(g);g.connect(au.mst);s.start()}
function oddSound(){if(!au)return;const{c,mst}=au,o=c.createOscillator(),g=c.createGain(),n=c.currentTime;o.type='triangle';o.frequency.setValueAtTime(70+Math.random()*90,n);o.frequency.linearRampToValueAtTime(40+Math.random()*50,n+3);g.gain.setValueAtTime(0,n);g.gain.linearRampToValueAtTime(.12,n+1.2);g.gain.linearRampToValueAtTime(0,n+3);o.connect(g);if(c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=Math.random()*2-1;g.connect(p);p.connect(mst)}else g.connect(mst);o.start();o.stop(n+3.1);G.sa=Math.max(0,G.sa-1.5)}

// ---------- Inventario ----------
function addItem(id,k){const I=ITEMS[id];let s=G.inv.find(q=>q&&q.id===id&&q.n<I.max&&id!=='note');if(s){s.n++;return true}const i=G.inv.indexOf(null);if(i<0)return false;G.inv[i]={id,n:1,k};return true}
function renderInv(){for(const[id,k]of[['vHp','hp'],['vTh','th'],['vHu','hu'],['vSt','st'],['vSa','sa'],['vSl','sl']])$(id).style.width=G[k]+'%'}
// ---- Bolsa y objeto en la mano: B saca la bolsa, eliges un objeto y te lo pones en la mano; clic para usarlo ----
let bagOpen=false,held=-1,bagSel=0,drink=0,applied=false,clearAfter=false,bagProto=null;
let thumbR=null;
function thumb(I){if(I.thumb!==undefined)return I.thumb;try{if(!thumbR){thumbR=new THREE.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});thumbR.setSize(96,96);thumbR.setClearColor(0,0)}
 const s=new THREE.Scene(),o=proto(I).clone();s.add(new THREE.AmbientLight(0xffffff,.75));const l=new THREE.DirectionalLight(0xfff0d8,.9);l.position.set(1,2,2.5);s.add(l);
 o.rotation.set(.25,-.6,0);s.add(o);o.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(o),c=b.getCenter(new THREE.Vector3()),z=b.getSize(new THREE.Vector3());o.position.sub(c);
 const k=new THREE.PerspectiveCamera(28,1,.01,10);k.position.set(0,0,Math.max(z.x,z.y,z.z)*2.7);thumbR.render(s,k);I.thumb=thumbR.domElement.toDataURL()}catch(e){I.thumb=''}return I.thumb}
function renderBag(){const s=$('bagSlots');s.innerHTML='';G.inv.forEach((it,i)=>{const d=document.createElement('div');d.className='bs'+(i===bagSel?' sel':'');d.innerHTML=it?`<img src="${thumb(ITEMS[it.id])}" alt="">`+(it.n>1?`<small>${it.n}</small>`:''):'';d.onclick=()=>{bagSel=i;equip(i)};s.appendChild(d)});
 const it=G.inv[bagSel];$('bagInfo').textContent=it?`${ITEMS[it.id].n} — ${ITEMS[it.id].d}`:'Vacío'}
function openBag(){if(mode!=='play'||drink>0)return;bagOpen=true;held=-1;bagSel=Math.max(0,G.inv.findIndex(Boolean));setHand((bagProto||(bagProto=BK.models.bag())).clone(),'bag');renderBag();$('bag').classList.add('on')}
function closeBag(){if(!bagOpen)return;bagOpen=false;$('bag').classList.remove('on');if(hs.kind==='bag')setHand(null)}
function equip(i){const s=G.inv[i];if(!s)return;closeBag();held=i;const d=ITEMS[s.id],o=proto(d).clone();o.scale.setScalar(d.hs||1.3);setHand(o,'item',d.tilt)}
function useHeld(){if(drink>0||held<0||!G.inv[held])return;drink=.001;applied=false;clearAfter=false}
function applyHeld(){const s=G.inv[held];if(!s)return;const d=ITEMS[s.id];let ok=true;if(d.use)ok=d.use(api,s)===true;else for(const q in d.e||{})G[q]=clamp(G[q]+d.e[q],0,100);if(ok&&--s.n<=0){G.inv[held]=null;held=-1;clearAfter=true}}
function dropHeld(){const s=G.inv[held];if(mode!=='play'||drink>0||!s)return;let x=G.x-Math.sin(G.yaw),z=G.z-Math.cos(G.yaw);if(blocked(x,z,.2)){x=G.x;z=G.z}const c=chunks.get(pcx+','+pcz);if(c)spawnItem(c.g,c.items,'d'+Date.now(),s.id,x,z,s.k);if(--s.n<=0){G.inv[held]=null;held=-1;setHand(null)}}
function resetHand(){bagOpen=false;held=-1;drink=0;$('bag').classList.remove('on');setHand(null)}
const toggleBag=()=>bagOpen?closeBag():openBag();
function updateHand(dt){if(drink>0){drink+=dt/1.4;if(drink>=.5&&!applied){applied=true;applyHeld()}if(drink>=1){drink=0;applied=false;if(clearAfter){setHand(null);clearAfter=false}}}
 if(isTouch)$('heldBtns').classList.toggle('on',held>=0&&!bagOpen&&mode==='play');
 handRoot.position.copy(cam.position);handRoot.quaternion.copy(cam.quaternion);if(!hs.m)return;
 hs.raise=Math.min(1,hs.raise+dt*3.5);const e=hs.raise*hs.raise*(3-2*hs.raise),bag=hs.kind==='bag',d=drink>0?Math.sin(Math.PI*Math.min(drink,1)):0;
 hg.position.set((bag?.27:.24)-d*.24+Math.sin(bob*.5)*.008,(bag?-.3:-.24)-(1-e)*.4+d*.14+Math.sin(bob)*.006,(bag?-.56:-.46)+d*.14);
 hg.rotation.set((bag?.55:.1)+d*hs.tilt,bag?.25:-.35+d*.35,bag?0:-.12);
 if(bag){const f=hs.m.getObjectByName('flap');if(f)f.rotation.x+=(-1.75-f.rotation.x)*Math.min(1,dt*8)}}

// ---------- Estados de la aplicación ----------
const joy={x:0,y:0};let touchRun=false;
function setMode(x){mode=x;if(x!=='play')closeBag();$('overlay').style.display=(x==='menu'||x==='pause')?'flex':'none';$('overlay').classList.toggle('pause',x==='pause');$('inv').style.display=x==='inv'?'flex':'none';$('end').style.display=(x==='dead'||x==='end')?'flex':'none';$('hud').style.display=(x==='play'||x==='inv')?'block':'none';$('touchUI').classList.toggle('on',x==='play');if(x!=='play'){joy.x=joy.y=0;touchRun=false;$('prompt').textContent='';$('eBtn').classList.remove('on')}$('bCont').hidden=x!=='pause';$('bQuit').hidden=x!=='pause';$('bNew').hidden=x==='pause';$('bMap').hidden=x==='pause';$('ovTitle').textContent=x==='pause'?'PAUSA':'BACKROOMS';quitArm=false;$('bQuit').textContent='Volver al menú principal';$('slotMenu').style.display=x==='slots'?'flex':'none';if(x==='menu'||x==='pause'){$('cfg').hidden=true;$('mainMenu').hidden=false}}
const lock=()=>{if(!isTouch)canvas.requestPointerLock()},fs=()=>{if(isTouch&&document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>{})};
function newGame(slot){resetHand();G=fresh(rndSeed());G.slot=slot;enterLevel(BK.first,true);started=true;pitch=0;exh=false;startAudio();lock();fs();const iv=LV.intro;
 if(!iv){setMode('play');save();return}
 setMode('intro');const t=$('introT'),i=$('intro');i.className='on';t.textContent=iv[0];
 setTimeout(()=>{i.className='on glitch';t.textContent=iv[1]||''},2200);
 setTimeout(()=>{i.className='';fall=1.2;setMode('play');save()},5200)}
function cont(){startAudio();lock();fs();setMode('play')}
function loadSlot(i,s){resetHand();G=s.G;G.slot=i;G.sl=G.sl??100;G.deaths=G.deaths||[];enterLevel(G.level,true);started=true;pitch=0;fall=0;exh=false;startAudio();lock();fs();setMode('play')}
function die(){resetHand();const d={id:Date.now(),level:LV.id,x:G.x,z:G.z,items:[]};
 if(!cfg.keepInv){G.inv.forEach(s=>{if(s)for(let i=0;i<s.n;i++)d.items.push([s.id,s.k])});G.inv=Array(12).fill(null);G.deaths.push(d)}
 G.x=G.z=0;G.hp=G.th=G.hu=G.st=100;G.sa=Math.max(G.sa,50);sel=-1;save();
 document.exitPointerLock&&document.exitPointerLock();$('endT').textContent='HAS MUERTO';$('endP').textContent=cfg.keepInv?'Conservas tu inventario.':'Tus objetos y tu sangre quedan donde caíste.';$('bResp').hidden=false;setMode('dead')}
function finish(){const to=LV.exit&&LV.exit.to;setMode('intro');$('flash').classList.add('on');
 if(to&&LEVELS[to])return setTimeout(()=>{enterLevel(to,false);$('flash').classList.remove('on');setMode('play');save()},1400);
 setTimeout(()=>{localStorage.removeItem('bk_save');started=false;document.exitPointerLock&&document.exitPointerLock();const e=(LV.exit&&LV.exit.endText)||['FIN','Continuará…'];$('endT').textContent=e[0];$('endP').textContent=e[1];setMode('end')},1400)}
$('bNew').onclick=()=>openSlots('load');$('bMap').onclick=()=>{location.href='mapa.html'};
$('bCont').onclick=cont;
$('bEnd').onclick=()=>{$('flash').classList.remove('on');$('bResp').hidden=true;started=false;resetHand();G=fresh(rndSeed());enterLevel(BK.first,true);setMode('menu')};
$('bQuit').onclick=()=>{if(!quitArm){quitArm=true;$('bQuit').textContent='¿Seguro? Se pierde lo no guardado';return}started=false;resetHand();G=fresh(rndSeed());enterLevel(BK.first,true);setMode('menu')};
$('bResp').onclick=()=>{$('bResp').hidden=true;resetWorld();pitch=0;fall=0;startAudio();lock();setMode('play')};
$('bSet').onclick=()=>{$('cfg').hidden=false;$('mainMenu').hidden=true};$('cBack').onclick=()=>{$('cfg').hidden=true;$('mainMenu').hidden=false};
$('cSens').value=cfg.sens;$('cFov').value=cfg.fov;$('cQ').value=String(cfg.q);$('cVol').value=cfg.vol;$('cCalm').checked=cfg.calm;
for(const[id,key,f]of[['cSens','sens',parseFloat],['cFov','fov',parseFloat],['cQ','q',parseFloat],['cVol','vol',parseFloat]])$(id).oninput=e=>{cfg[key]=f(e.target.value);saveCfg();resize();if(au)au.mst.gain.value=cfg.vol};
$('cCalm').onchange=e=>{cfg.calm=e.target.checked;saveCfg()};$('cKeep').checked=cfg.keepInv;$('cKeep').onchange=e=>{cfg.keepInv=e.target.checked;saveCfg()};
$('invClose').onclick=()=>toggleInv();$('bagBtn').addEventListener('touchstart',e=>{e.preventDefault();toggleBag()},{passive:false});$('hpBtn').addEventListener('touchstart',e=>{e.preventDefault();toggleInv()},{passive:false});$('useHeld').addEventListener('touchstart',e=>{e.preventDefault();useHeld()},{passive:false});$('dropHeld').addEventListener('touchstart',e=>{e.preventDefault();dropHeld()},{passive:false});
function toggleInv(){if(mode==='play'){setMode('inv');renderInv();document.exitPointerLock&&document.exitPointerLock()}else if(mode==='inv'){setMode('play');lock()}}
document.addEventListener('pointerlockchange',()=>{if(document.pointerLockElement!==canvas&&mode==='play'&&!isTouch)setMode('pause')});
$('pauseBtn').addEventListener('touchstart',e=>{e.preventDefault();setMode('pause')},{passive:false});

// ---------- Espacios de guardado (el progreso se guarda al dormir en el suelo) ----------
const SLOTS=10,slotKey=i=>'bk_slot_'+i,readSlot=i=>{try{return JSON.parse(localStorage.getItem(slotKey(i)))}catch(e){return null}};
const fmt=s=>{s|=0;const h=s/3600|0,mi=(s%3600)/60|0;return h?`${h} h ${mi} min`:`${mi} min`};
function saveSlot(i){G.slot=i;const lv=LEVELS[G.level];localStorage.setItem(slotKey(i),JSON.stringify({v:2,date:Date.now(),lvl:lv?lv.name+' · '+(lv.sub||''):G.level,G}))}
function openSlots(ctx){slotCtx=ctx;pend=delp=-1;renderSlots();setMode('slots')}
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
$('slotBack').onclick=()=>{if(slotCtx==='save'){setMode('inv');renderInv()}else setMode('menu')};
$('sleepBtn').onclick=()=>openSlots('save');

// ---------- Interacción ----------
let cur=null;
function target(){const fx=-Math.sin(G.yaw),fz=-Math.cos(G.yaw);let best=null,bd=2,c0=null;
 for(const c of chunks.values())for(const it of c.items){const dx=it.x-G.x,dz=it.z-G.z,d=Math.hypot(dx,dz);if(d<bd&&(d<.8||(dx*fx+dz*fz)/d>.55)){best={t:'item',it,c};bd=d}}
 for(const c of chunks.values())for(const p of c.props){const dx=p.x-G.x,dz=p.z-G.z,d=Math.hypot(dx,dz);if(d<bd&&(d<.8||(dx*fx+dz*fz)/d>.55)){best={t:'prop',p};bd=d}}
 if(!best&&exitObj){const dx=exitObj.x-G.x,dz=exitObj.z-G.z,d=Math.hypot(dx,dz);if(d<2.6&&(dx*fx+dz*fz)/d>.3)best={t:'exit'}}return best}
function interact(){if(mode!=='play'||!cur)return;if(cur.t==='exit')return finish();if(cur.t==='prop')return PROPS[cur.p.id].interact(api,cur.p);
 const{it,c}=cur;if(!addItem(it.id,it.k))return toast('Inventario lleno.');c.g.remove(it.mesh);c.items.splice(c.items.indexOf(it),1);G.taken.push(it.key);toast(ITEMS[it.id].n+' recogido.',1500);save()}
$('eBtn').addEventListener('touchstart',e=>{e.preventDefault();interact()},{passive:false});

// ---------- Controles ----------
const keys={};let exh=false,fall=0;
addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='Tab'){e.preventDefault();toggleInv()}if(mode==='play'){if(e.code==='KeyB')toggleBag();if(e.code==='KeyG')dropHeld();if(bagOpen){const q={Digit1:0,Digit2:1,Digit3:2,Digit4:3,Digit5:4,Digit6:5,Digit7:6,Digit8:7,Digit9:8,Digit0:9,Minus:10,Equal:11}[e.code];if(q!==undefined){bagSel=q;renderBag()}}}if(e.code==='KeyE'){if(bagOpen)equip(bagSel);else interact()}if(e.code==='F3'){e.preventDefault();dev=!dev;$('dev').style.display=dev?'block':'none'}});
addEventListener('keyup',e=>{keys[e.code]=false});
addEventListener('mousedown',e=>{if(mode!=='play'||e.button!==0||isTouch)return;if(document.pointerLockElement!==canvas){lock();return}if(bagOpen)equip(bagSel);else if(held>=0)useHeld()});
addEventListener('wheel',e=>{if(mode==='play'&&bagOpen){bagSel=m(bagSel+(e.deltaY>0?1:-1),12);renderBag()}},{passive:true});
document.addEventListener('mousemove',e=>{if(mode!=='play'||isTouch)return;G.yaw-=e.movementX*.0022*cfg.sens;pitch=clamp(pitch-e.movementY*.0022*cfg.sens,-1.45,1.45)});
let joyId=null,lookId=null,jx=0,jy=0,lx=0,ly=0;const jb=$('joyBase'),jk=$('joyKnob'),JR=50;
canvas.addEventListener('touchstart',e=>{e.preventDefault();if(mode!=='play')return;for(const t of e.changedTouches){if(t.clientX<innerWidth/2&&joyId===null){joyId=t.identifier;jx=t.clientX;jy=t.clientY;jb.style.left=jx+'px';jb.style.top=jy+'px';jk.style.transform='translate(0,0)';jb.classList.add('show')}else if(t.clientX>=innerWidth/2&&lookId===null){lookId=t.identifier;lx=t.clientX;ly=t.clientY}}},{passive:false});
canvas.addEventListener('touchmove',e=>{e.preventDefault();for(const t of e.changedTouches){if(t.identifier===joyId){let dx=t.clientX-jx,dy=t.clientY-jy;const d=Math.hypot(dx,dy);if(d>JR){dx=dx/d*JR;dy=dy/d*JR}jk.style.transform=`translate(${dx}px,${dy}px)`;joy.x=Math.abs(dx)/JR<.12?0:dx/JR;joy.y=Math.abs(dy)/JR<.12?0:dy/JR}else if(t.identifier===lookId&&mode==='play'){G.yaw-=(t.clientX-lx)*.0055*cfg.sens;pitch=clamp(pitch-(t.clientY-ly)*.0055*cfg.sens,-1.45,1.45);lx=t.clientX;ly=t.clientY}}},{passive:false});
const endT=e=>{for(const t of e.changedTouches){if(t.identifier===joyId){joyId=null;joy.x=joy.y=0;jb.classList.remove('show')}if(t.identifier===lookId)lookId=null}};
canvas.addEventListener('touchend',endT);canvas.addEventListener('touchcancel',endT);
const rb=$('runBtn');rb.addEventListener('touchstart',e=>{e.preventDefault();touchRun=true;rb.classList.add('on')},{passive:false});
['touchend','touchcancel'].forEach(n=>rb.addEventListener(n,()=>{touchRun=false;rb.classList.remove('on')}));

// ---------- Bucle principal ----------
let last=performance.now(),fps=60,step=0,bob=0,lt=0,warnT=0,warnH=0,warnS=0;
function isMenu(){return mode==='menu'||(mode==='slots'&&slotCtx==='load')}
// Menú: la cámara recorre los pasillos principales (la red de corredores siempre libres) sin fin
function drone(dt,t){const v=1.1;dr.x+=DX[dr.d]*v*dt;dr.z+=DZ[dr.d]*v*dt;
 const ix=Math.round(dr.x/16)*16,iz=Math.round(dr.z/16)*16,key=ix+','+iz;
 if(Math.hypot(dr.x-ix,dr.z-iz)<.2&&dr.last!==key){dr.last=key;dr.x=ix;dr.z=iz;const r=hash(ix,iz,9,G.seed);dr.d=(dr.d+(r<.35?0:r<.7?1:3))%4}
 const tg=Math.atan2(-DX[dr.d],-DZ[dr.d]),df=((tg-dr.yaw+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;dr.yaw+=df*Math.min(1,dt*1.2)}
function loop(now){requestAnimationFrame(loop);const dt=Math.min((now-last)/1000,.1),t=now/1000;last=now;fps+=(1/dt-fps)*.05;R.info.reset();
 if(isMenu()){drone(dt,t);ensure()}else{C.x=G.x;C.z=G.z}
 if(queue.length)buildQ();if(dirty&&!isNaN(pcx)){gather();dirty=false}
 if(mode==='play'){G.t+=dt;
  let fx=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+joy.x,fz=(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0)+joy.y;
  const len=Math.hypot(fx,fz);if(len>1){fx/=len;fz/=len}
  const mv=len>0,run=mv&&(keys.ShiftLeft||keys.ShiftRight||touchRun)&&!exh,sp=(run?4.2:2.4)*(G.th<15?.8:1);
  if(mv){const s=Math.sin(G.yaw),c=Math.cos(G.yaw),dx=(fx*c+fz*s)*sp*dt,dz=(-fx*s+fz*c)*sp*dt;if(!blocked(G.x+dx,G.z))G.x+=dx;if(!blocked(G.x,G.z+dz))G.z+=dz;step+=sp*dt*Math.min(len,1);bob+=sp*dt*2.6;if(step>(run?1.7:1.4)){step=0;playStep(run)}}
  G.st=clamp(G.st+(run?-18:mv?8:14)*dt,0,100);if(G.st<=0)exh=true;else if(G.st>25)exh=false;
  G.th=Math.max(0,G.th-.13*dt);G.hu=Math.max(0,G.hu-.06*dt);G.sa=Math.max(0,G.sa-.03*dt);G.sl=Math.max(0,G.sl-.05*dt);if(G.sl<15)G.sa=Math.max(0,G.sa-.05*dt);
  if(G.th<=0||G.hu<=0)G.hp-=.8*dt;else if(G.hp<100)G.hp=Math.min(100,G.hp+.08*dt);
  if(G.th<20&&t>warnT){warnT=t+60;toast('Tienes mucha sed.')}if(G.sl<20&&t>warnS){warnS=t+90;toast('Tienes mucho sueño. Abre el menú (Tab) para dormir.')}if(G.hu<20&&t>warnH){warnH=t+60;toast('Tienes hambre.')}
  if(G.hp<=0)die();
  ensure();LV.update&&LV.update(api,dt);
  (LV.events||[]).forEach((e,i)=>{const k=LV.id+i;if(evT[k]===undefined)evT[k]=e.every[0]+Math.random()*(e.every[1]-e.every[0]);if((evT[k]-=dt)<=0){delete evT[k];e.run(api)}});
  if(!G.exit&&LV.exit&&G.vis.length>=LV.exit.minVisited)G.exit=LV.exit.place(api);
  if(au&&G.exit){const d=Math.hypot(G.exit.x-G.x,G.exit.z-G.z),k=Math.pow(clamp(1-d/80,0,1),2);au.bg.gain.value=k*.1*(.7+.3*Math.sin(t*9))}
  cur=target();const p=$('prompt');p.textContent=cur?(cur.t==='exit'?'[E] Atravesar':cur.t==='prop'?'[E] '+PROPS[cur.p.id].prompt:`[E] Recoger ${ITEMS[cur.it.id].n}`):'';$('eBtn').classList.toggle('on',!!cur);
  if(Math.floor(G.t/10)!==Math.floor((G.t-dt)/10))save();
  if(fall>0)fall-=dt;
 }
 if(t-lt>.3){lt=t;assignLights()}flicker(t);
 if(exitObj)exitObj.mesh.material.color.setHex(Math.random()<.35?0x6a6430:0xf4ecaa);
 if(isMenu()){const sw=Math.sin(t*.25)*.6,px=-DZ[dr.d],pz=DX[dr.d];cam.position.set(dr.x+px*sw,1.6+Math.sin(t*.9)*.02,dr.z+pz*sw);cam.rotation.set(Math.sin(t*.21)*.04,dr.yaw+Math.sin(t*.3)*.22,0,'YXZ')}
 else{const w=Math.pow(1-G.sa/100,2);cam.position.set(G.x,1.6+(cfg.calm?0:Math.sin(bob)*.03)+Math.max(fall,0)*2,G.z);cam.rotation.set(pitch,G.yaw,Math.sin(t*.7)*w*.04,'YXZ');
  if(G.sa<50){cam.fov=cfg.fov+Math.sin(t*.5)*(50-G.sa)*.06;cam.updateProjectionMatrix()}$('vig').style.opacity=.7+w*.3}
 floor.position.x=ceil.position.x=Math.round(C.x/4)*4;floor.position.z=ceil.position.z=Math.round(C.z/4)*4;
 if(mode==='play'||mode==='inv'){$('bHp').style.width=G.hp+'%';$('bTh').style.width=G.th+'%';$('bHu').style.width=G.hu+'%';$('bSa').style.width=G.sa+'%';$('bSt').style.width=G.st+'%';$('stamL').style.opacity=G.st<99?1:0}
 if(dev)$('dev').textContent=`${G.level} seed ${G.seed}\nx ${G.x.toFixed(1)} z ${G.z.toFixed(1)}\nsector ${pcx},${pcz} (${chunks.size})\nexit ${G.exit?G.exit.x+','+G.exit.z:'-'}\nvis ${G.vis.length}\nfps ${fps.toFixed(0)}  calls ${R.info.render.calls}`;
 R.clear();R.render(scene,cam);if(mode==='play'||mode==='pause'){R.clearDepth();updateHand(mode==='play'?dt:0);R.render(hand,cam)}}

// ---------- Instalación como app ----------
const ib=$('install');let def=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();def=e;ib.hidden=false});
ib.onclick=async()=>{if(!def)return;def.prompt();await def.userChoice;def=null;ib.hidden=true};
if(/iphone|ipad|ipod/i.test(navigator.userAgent)&&!(matchMedia('(display-mode: standalone)').matches||navigator.standalone))$('iosHint').hidden=false;

// ---------- API pública para niveles, objetos y props ----------
const api={THREE,scene,S,H,CH,T,m,clamp,hash,tex,grain,phong,blocked,toast,oddSound,rebuildFar,
 get G(){return G},say:t=>toast(t,7000),
 sanity:d=>{G.sa=clamp(G.sa+d,0,100)},stat:(k,d)=>{G[k]=clamp(G[k]+d,0,100)},
 flag:(k,v)=>v===undefined?G.flags[k]:(G.flags[k]=v),
 farExit:(a,b)=>{const an=hash(G.seed,1,2,3)*6.2832,d=a+hash(G.seed,4,5,6)*(b-a);const ex=Math.round((G.x/S+Math.cos(an)*d)/4)*4;let ez=Math.round(G.z/S+Math.sin(an)*d);if(m(ez,4)===0)ez++;return{x:ex*S-S/2,z:ez*S,r:1}}};
function enterLevel(id,keep){if(!LEVELS[id])id=BK.first;if(LV&&LV.onLeave)LV.onLeave(api);LV=LEVELS[id];G.level=id;G.deaths=G.deaths||[];evT={};
 if(!keep){G.x=G.z=0;G.exit=null;G.vis=[]}
 const x=LV.cache||(LV.cache=LV.textures(api));[[wallMat,'wall'],[floor.material,'floor'],[ceil.material,'ceil']].forEach(([mt,k])=>{mt.map=x[k];mt.bumpMap=x[k+'Bump']||null;mt.bumpScale=x.bumpScale?x.bumpScale[k]:1;mt.needsUpdate=true});
 scene.fog.color.setHex(LV.fog.color);scene.fog.density=LV.fog.density;R.setClearColor(LV.fog.color);amb.color.setHex(LV.ambient.color);amb.intensity=LV.ambient.intensity;
 litMat.color.setHex(LV.panelColor||0xfffbd0);pool.forEach(o=>o.l.color.setHex(LV.lightColor||0xfff2b0));
 $('lvlT').textContent=LV.name.toUpperCase();$('lvlS').textContent=LV.sub||'';resetWorld();LV.onEnter&&LV.onEnter(api)}
BK.api=api;
BK.registerItem=o=>{ITEMS[o.id]={id:o.id,n:o.name,i:o.icon,c:o.color,d:o.desc,cat:o.cat,max:o.max||1,e:o.effects,use:o.use,model:o.model,flat:o.flat,tilt:o.handTilt,hs:o.handScale}};
BK.registerProp=o=>{PROPS[o.id]=o};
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
BK.dbg={newGame:s=>newGame(s),get G(){return G},get mode(){return mode},bag:()=>toggleBag(),eq:i=>equip(i),use:()=>useHeld(),drop:()=>dropHeld()};
BK.start=()=>{if(!BK.first||!LEVELS[BK.first]){document.body.insertAdjacentHTML('beforeend','<div style="position:fixed;inset:0;z-index:99;background:#000;color:#d9c86a;padding:2em;font:16px monospace">No se ha cargado ningún nivel. Sube <b>todos</b> los archivos juntos al repositorio (index.html, main.js, textures.js, models.js, items.js, level0.js, level1.js, style.css, sw.js...) y recarga con Ctrl+Shift+R.</div>');return}G=fresh(rndSeed());enterLevel(BK.first,true);setMode('menu');requestAnimationFrame(loop)};
})();
