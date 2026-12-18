// MODELOS 3D de los objetos y de la bolsa. Para un objeto nuevo: crea aquí su función y úsala en items.js (model:BK.models.miObjeto)
BK.models=(()=>{
const T=THREE,tx=BK.tx,P=a=>a.map(p=>new T.Vector2(p[0],p[1])),ph=o=>new T.MeshPhongMaterial(o),lab=(w,h,f)=>tx.canvas(w,h,f);
const labelAlmond=(x,w,h)=>{x.fillStyle='#efe6cf';x.fillRect(0,0,w,h);x.fillStyle='#7a5a2e';x.fillRect(0,0,w,12);x.fillRect(0,h-12,w,12);
 for(const cx of[w*.25,w*.75]){x.save();x.translate(cx,46);x.rotate(-.5);const g=x.createLinearGradient(-18,0,18,0);g.addColorStop(0,'#c39a60');g.addColorStop(1,'#8d6232');x.fillStyle=g;x.beginPath();x.ellipse(0,0,15,25,0,0,6.3);x.fill();x.strokeStyle='rgba(60,35,10,.5)';x.lineWidth=1.5;x.beginPath();x.moveTo(0,-23);x.quadraticCurveTo(6,0,0,23);x.stroke();x.restore();
  x.fillStyle='#4b3a1c';x.textAlign='center';x.font='bold 18px Georgia,serif';x.fillText('ALMOND',cx,88);x.fillText('WATER',cx,108)}};
const labelCan=(x,w,h)=>{x.fillStyle='#b5402b';x.fillRect(0,0,w,h);x.fillStyle='#efe3c4';x.fillRect(0,0,w,16);x.fillRect(0,h-16,w,16);
 for(const cx of[w*.25,w*.75]){x.fillStyle='#f6ecd0';x.font='bold 20px Arial,sans-serif';x.textAlign='center';x.fillText('CONSERVAS',cx,50);x.fillStyle='#7a3d1c';for(let i=0;i<7;i++){x.beginPath();x.ellipse(cx-36+i*12,82+(i%2)*6,6,4,i,0,6.3);x.fill()}}};
const labelNote=(x,w,h)=>{x.fillStyle='#e9e1c6';x.fillRect(0,0,w,h);const r=tx.prng(9);x.strokeStyle='rgba(90,110,150,.35)';x.lineWidth=1;for(let y=40;y<h;y+=22){x.beginPath();x.moveTo(0,y);x.lineTo(w,y);x.stroke()}
 x.strokeStyle='rgba(150,60,60,.4)';x.beginPath();x.moveTo(34,0);x.lineTo(34,h);x.stroke();x.strokeStyle='rgba(30,25,20,.75)';x.lineWidth=1.6;
 for(let y=48;y<h-30;y+=22){let px=44;x.beginPath();x.moveTo(px,y);while(px<w-30-r()*70){px+=4+r()*5;x.lineTo(px,y-3+r()*6)}x.stroke()}
 tx.blob(x,w,h,r()*w,r()*h,50,'120,90,30',.25);tx.blob(x,w,h,r()*w,r()*h,35,'90,60,20',.2);
 const g=x.createLinearGradient(0,0,w,0);g.addColorStop(.48,'rgba(0,0,0,0)');g.addColorStop(.5,'rgba(0,0,0,.12)');g.addColorStop(.52,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,w,h)};
const leather=(x,w,h)=>{x.fillStyle='#6b4a2a';x.fillRect(0,0,w,h);const r=tx.prng(3);for(let i=0;i<5000;i++){x.fillStyle=`rgba(${r()<.5?'30,18,6':'150,110,60'},${.05+r()*.1})`;x.fillRect(r()*w,r()*h,1+r()*3,1+r()*2)}
 x.strokeStyle='rgba(215,180,120,.5)';x.setLineDash([6,5]);x.lineWidth=2;x.strokeRect(14,14,w-28,h-28);x.setLineDash([])};
const cross=(x,s)=>{x.fillStyle='#f4f4f0';x.fillRect(0,0,s,s);x.fillStyle='#c4271f';x.fillRect(s*.4,s*.16,s*.2,s*.68);x.fillRect(s*.16,s*.4,s*.68,s*.2)};
return{
 // Dispositivo de muñeca con pantalla LCD (userData.screen: canvas, contexto y textura que dibuja el motor)
 wrist:()=>{const g=new T.Group(),dark=ph({color:0x1c1f22,shininess:60,specular:0x667788});
  const arm=new T.Mesh(new T.BoxGeometry(.11,.1,.5),ph({color:0x3a3a34,shininess:6}));arm.position.set(0,-.02,.18);g.add(arm);
  const strap=new T.Mesh(new T.BoxGeometry(.125,.03,.2),ph({color:0x15110d}));strap.position.set(0,.04,.05);g.add(strap);
  const body=new T.Mesh(new T.BoxGeometry(.15,.035,.11),dark);body.position.set(0,.06,-.02);g.add(body);
  const c=document.createElement('canvas');c.width=256;c.height=160;const tex=new T.CanvasTexture(c);tex.encoding=T.sRGBEncoding;tex.anisotropy=4;
  const scr=new T.Mesh(new T.PlaneGeometry(.13,.085),new T.MeshBasicMaterial({map:tex,toneMapped:false}));scr.rotation.x=-Math.PI/2;scr.position.set(0,.0785,-.02);g.add(scr);
  const bz=new T.Mesh(new T.BoxGeometry(.145,.004,.014),ph({color:0x9aa0a4,shininess:90}));bz.position.set(0,.079,-.075);g.add(bz);
  g.userData.screen={c,x:c.getContext('2d'),tex};return g},
 // Puerta metálica con marco y cartel (se monta en una pared; el motor añade el trozo de pared)
 door:(label='SALIDA')=>{const g=new T.Group(),m=ph({color:0x5d6a60,shininess:80,specular:0x99b8a8}),f=ph({color:0x2b302d,shininess:30}),sg=ph({map:lab(128,64,(x,w,h)=>{x.fillStyle='#e9e6d6';x.fillRect(0,0,w,h);x.fillStyle='#1d3a22';x.font='bold 24px Arial,sans-serif';x.textAlign='center';x.fillText(label,w/2,42)}),side:T.DoubleSide});
  const panel=new T.Mesh(new T.BoxGeometry(.9,2.05,.36),m);panel.position.y=1.025;g.add(panel);
  [[0,2.1,1.1,.1],[-.5,1.05,.1,2.1],[.5,1.05,.1,2.1]].forEach(([x,y,w,h])=>{const q=new T.Mesh(new T.BoxGeometry(w,h,.4),f);q.position.set(x,y,0);g.add(q)});
  const hd=new T.Mesh(new T.BoxGeometry(.16,.03,.52),ph({color:0xc9c9c0,shininess:90}));hd.position.set(.3,1,0);g.add(hd);
  for(const z of[.183,-.183]){const s=new T.Mesh(new T.PlaneGeometry(.34,.14),sg);s.position.set(0,1.75,z);s.rotation.y=z>0?0:Math.PI;g.add(s)}return g},
 // Habitación normal del prólogo: el suelo son baldosas que luego ceden (userData.tiles)
 room:()=>{const g=new T.Group(),W=ph({color:0xeae5d8,shininess:5}),tiles=[],bx=(w,h,d,x,y,z,mt)=>{const q=new T.Mesh(new T.BoxGeometry(w,h,d),mt);q.position.set(x,y,z);g.add(q);return q};
  for(let i=0;i<5;i++)for(let j=0;j<4;j++){const k=.88+((i*7+j*3)%5)*.04,q=new T.Mesh(new T.BoxGeometry(.99,.08,.99),ph({color:new T.Color(0x9a6b3e).multiplyScalar(k),shininess:35}));q.position.set(-2+i,-.04,-1.5+j);g.add(q);tiles.push(q)}
  bx(5,.05,4,0,2.6,0,W);bx(5,2.6,.1,0,1.3,2,W);bx(.1,2.6,4,-2.5,1.3,0,W);bx(.1,2.6,4,2.5,1.3,0,W);
  bx(1.6,2.6,.1,-1.7,1.3,-2,W);bx(1.6,2.6,.1,1.7,1.3,-2,W);bx(1.8,.5,.1,0,2.35,-2,W);bx(1.8,1,.1,0,.5,-2,W);
  const gl=new T.Mesh(new T.PlaneGeometry(1.8,1.1),new T.MeshBasicMaterial({color:0xdcecff}));gl.position.set(0,1.55,-2.06);g.add(gl);
  const fr=ph({color:0xf4f2ea});bx(1.9,.06,.14,0,2.1,-2,fr);bx(1.9,.06,.14,0,1,-2,fr);bx(.06,1.1,.14,-.9,1.55,-2,fr);bx(.06,1.1,.14,.9,1.55,-2,fr);bx(.04,1.1,.14,0,1.55,-2,fr);
  bx(1.6,.3,2,1.55,.15,-.95,ph({color:0x6b4a2a,shininess:20}));bx(1.5,.2,1.9,1.55,.4,-.95,ph({color:0xf1efe8}));bx(1.5,.06,1.2,1.55,.52,-.55,ph({color:0x6f8296}));bx(.6,.12,.4,1.55,.55,-1.7,ph({color:0xffffff}));
  bx(.5,.5,.4,.45,.25,-1.8,ph({color:0x7a5230,shininess:25}));const lamp=new T.Mesh(new T.SphereGeometry(.09,12,10),new T.MeshBasicMaterial({color:0xffe2a8}));lamp.position.set(.45,.62,-1.8);g.add(lamp);
  bx(.6,2,1.2,-2.15,1,-.2,ph({color:0xd8d2c0,shininess:15}));g.userData.tiles=tiles;return g},
 // Botella de cristal con agua de almendras, etiqueta y tapón dorado
 almond:()=>{const g=new T.Group(),glass=ph({color:0xd8e4cf,transparent:true,opacity:.42,shininess:120,specular:0xffffff,side:T.DoubleSide,depthWrite:false});
  const body=new T.Mesh(new T.LatheGeometry(P([[0,0],[.028,0],[.034,.006],[.0345,.04],[.0345,.15],[.032,.17],[.022,.19],[.0155,.205],[.0145,.235],[.0165,.24],[0,.24]]),32),glass);
  const liq=new T.Mesh(new T.LatheGeometry(P([[0,.004],[.0285,.006],[.0315,.012],[.0315,.15],[.03,.162],[0,.162]]),32),ph({color:0xe9dcc0,shininess:30}));
  const lb=new T.Mesh(new T.CylinderGeometry(.0352,.0352,.075,32,1,true),ph({map:lab(384,128,labelAlmond),side:T.DoubleSide,shininess:10}));lb.position.y=.085;
  const cap=new T.Mesh(new T.CylinderGeometry(.0175,.0175,.017,24),ph({color:0xb8873a,shininess:80,specular:0xffe6a0}));cap.position.y=.2425;
  g.add(liq,body,lb,cap);return g},
 // Lata de conservas con etiqueta, bordes y anilla
 food:()=>{const g=new T.Group(),metal=ph({color:0xc3c7ca,shininess:90,specular:0xffffff});
  const can=new T.Mesh(new T.CylinderGeometry(.04,.04,.11,32),metal);can.position.y=.055;
  const lb=new T.Mesh(new T.CylinderGeometry(.0408,.0408,.08,32,1,true),ph({map:lab(384,128,labelCan),shininess:20}));lb.position.y=.055;
  const r1=new T.Mesh(new T.CylinderGeometry(.0416,.0416,.006,32),metal),r2=r1.clone();r1.position.y=.003;r2.position.y=.107;
  const ring=new T.Mesh(new T.TorusGeometry(.011,.0022,8,18),metal);ring.rotation.x=Math.PI/2;ring.position.set(.012,.112,0);
  g.add(can,lb,r1,r2,ring);return g},
 // Botiquín de plástico blanco con cruz roja, asa y cierres
 med:()=>{const g=new T.Group(),w=ph({color:0xf2f2ee,shininess:60}),gr=ph({color:0x8a8d90,shininess:50});
  const body=new T.Mesh(new T.BoxGeometry(.2,.12,.07),w);body.position.y=.06;
  const cr=new T.Mesh(new T.PlaneGeometry(.1,.1),ph({map:lab(128,128,cross),shininess:40}));cr.position.set(0,.06,.0356);
  const h=new T.Mesh(new T.TorusGeometry(.03,.005,8,18,Math.PI),gr);h.position.y=.12;
  const c1=new T.Mesh(new T.BoxGeometry(.018,.02,.008),gr),c2=c1.clone();c1.position.set(-.07,.112,.036);c2.position.set(.07,.112,.036);
  const seam=new T.Mesh(new T.BoxGeometry(.202,.004,.072),gr);seam.position.y=.105;
  g.add(body,cr,h,c1,c2,seam);return g},
 // Nota de papel arrugado (de pie; en el suelo se coloca tumbada)
 note:()=>{const g=new T.Group(),geo=new T.PlaneGeometry(.13,.18,8,10),p=geo.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,Math.sin(p.getX(i)*40)*.003+Math.cos(p.getY(i)*30)*.002);geo.computeVertexNormals();
  g.add(new T.Mesh(geo,ph({map:lab(256,360,labelNote),side:T.DoubleSide,shininess:5})));return g},
 // Bolsa de cuero con solapa articulada (la solapa se llama "flap" y se abre al sacarla)
 bag:()=>{const g=new T.Group(),L=ph({map:lab(256,256,leather),shininess:30,specular:0x443322}),gold=ph({color:0xc9a24a,shininess:90,specular:0xffeeaa});
  const body=new T.Mesh(new T.BoxGeometry(.36,.26,.13),L),inner=new T.Mesh(new T.BoxGeometry(.33,.002,.1),ph({color:0x120a04}));inner.position.y=.1305;
  const fl=new T.Group();fl.name='flap';fl.position.set(0,.13,-.065);
  const top=new T.Mesh(new T.BoxGeometry(.37,.012,.145),L);top.position.set(0,.006,.0725);
  const front=new T.Mesh(new T.BoxGeometry(.37,.11,.012),L);front.position.set(0,-.05,.145);
  const bk=new T.Mesh(new T.BoxGeometry(.04,.05,.008),gold);bk.position.set(0,-.07,.153);fl.add(top,front,bk);
  const pk=new T.Mesh(new T.BoxGeometry(.3,.1,.02),L);pk.position.set(0,-.07,.075);
  const strap=new T.Mesh(new T.TorusGeometry(.06,.008,8,20,Math.PI),L);strap.position.set(0,.13,-.03);strap.rotation.y=Math.PI/2;
  g.add(body,inner,fl,pk,strap);return g}};
})();
