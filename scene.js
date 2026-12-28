{
const T=window.THREE, $=i=>document.getElementById(i), calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const PI=Math.PI, ease=t=>t*t*(3-2*t), range=n=>[...Array(n).keys()], clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
let seed=7; const R=(a,b)=>{seed=seed*16807%2147483647;return a+(b-a)*seed/2147483647};
const COL=['#e8324f','#ffc53d','#2fae8d','#fff0da','#ff8126','#4f86ee'];
// Единица длины: 10 см. Стол лежит на высоте y=0, торт стоит в центре, гость сидит со стороны +z.

function start(){
let gl;
try{gl=new T.WebGLRenderer({antialias:true})}catch(e){throw Error('nogl')}
gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;gl.shadowMap.autoUpdate=false;
gl.toneMapping=T.ACESFilmicToneMapping;gl.toneMappingExposure=.8;
const cv=gl.domElement;cv.setAttribute('role','img');cv.setAttribute('aria-label','Уютная новогодняя комната: ёлка, камин, окно со снегом и праздничный стол с тортом');
document.body.prepend(cv);
const world=new T.Scene();world.background=new T.Color('#1c0810');
const cam=new T.PerspectiveCamera(48,1,.1,80);

// ---------- помощники ----------
const mat=(c,rough=.7,o={})=>new T.MeshStandardMaterial({color:c,roughness:rough,...o});
const add=(p,g,m,x=0,y=0,z=0,cast=true)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=cast;o.receiveShadow=true;p.add(o);return o};
const group=(p,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g};
const cyl=(a,b,h,n=48,open=false)=>new T.CylinderGeometry(a,b,h,n,1,open);
const box=(w,h,d,r=.04)=>{const s=new T.Shape(),a=w/2-r,b=h/2-r;s.moveTo(-a,-b);s.lineTo(a,-b);s.lineTo(a,b);s.lineTo(-a,b);s.closePath();
  const g=new T.ExtrudeGeometry(s,{depth:Math.max(d-2*r,.001),bevelSize:r,bevelThickness:r,bevelSegments:3});g.translate(0,0,-(d-2*r)/2);return g};
const lathe=(pts,n=56)=>new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),n);
const tube=(pts,r,seg=40,closed=false)=>new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)),closed),seg,r,10,closed);
const tex=(w,h,draw,rx=1,ry=1)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;return t};
const inst=(p,g,m,list,cast=true)=>{const o=new T.InstancedMesh(g,m,list.length),d=new T.Object3D(),c=new T.Color();
  list.forEach((e,i)=>{d.position.set(...e.p);d.rotation.set(...(e.r||[0,0,0]));if(e.look)d.lookAt(...e.look);d.scale.set(...(e.s||[1,1,1]));d.updateMatrix();o.setMatrixAt(i,d.matrix);if(e.c)o.setColorAt(i,c.set(e.c))});
  o.castShadow=cast;o.receiveShadow=true;p.add(o);return o};
const glowT=tex(128,128,(x)=>{const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.2,'rgba(255,255,255,.45)');g.addColorStop(.5,'rgba(255,255,255,.1)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)});
const glow=(p,x,y,z,s,c,o=.6)=>{const g=new T.Sprite(new T.SpriteMaterial({map:glowT,color:c,opacity:o,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));g.position.set(x,y,z);g.scale.setScalar(s);p.add(g);return g};
// огоньки: лампочки и сияние, которое мерцает
const twinkles=[];
const lights=(p,pts,size,r)=>{
  inst(p,new T.SphereGeometry(r,10,8),new T.MeshBasicMaterial({toneMapped:false}),pts.map(q=>({p:q.p,c:q.c,s:[1,1.35,1]})),false);
  const g=new T.BufferGeometry(),base=pts.flatMap(q=>new T.Color(q.c).toArray());
  g.setAttribute('position',new T.Float32BufferAttribute(pts.flatMap(q=>q.p),3));g.setAttribute('color',new T.Float32BufferAttribute(base,3));
  p.add(new T.Points(g,new T.PointsMaterial({size,map:glowT,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending})));
  twinkles.push({a:g.attributes.color,base,ph:pts.map(()=>R(0,6))});
};

const gold=mat('#e0a040',.24,{metalness:1}), cream=mat('#fff3e2',.5), white=mat('#fbeedd',.6), berry=mat('#c01f3c',.38);

// мягкие отражения на золоте и стекле
{const s=new T.Scene();s.background=new T.Color('#40131f');
 [['#ffd9a0',9,[0,6,0],[5,.2,5]],['#ff8a3c',12,[7,0,-3],[.2,3,3]],['#8fb0ff',3,[0,2,-7],[4,4,.2]],['#ffe9c8',5,[-7,3,4],[.2,3,3]]].forEach(([c,k,p,z])=>{const m=new T.Mesh(new T.BoxGeometry(...z),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k)}));m.position.set(...p);s.add(m)});
 const pm=new T.PMREMGenerator(gl);const env=pm.fromScene(s,.03).texture;world.environment=env;}

// ---------- свет ----------
const hemi=new T.HemisphereLight('#ffd9b8','#3a1826',.5);world.add(hemi);
const skyL=new T.PointLight('#ffd0e0',0,30,1.6);skyL.position.set(0,4.5,-6.5);world.add(skyL);
const lamp=new T.SpotLight('#ffd0a0',430,40,.95,.7,2);lamp.position.set(-3.5,10.2,5.5);lamp.target.position.set(.3,0,-.5);lamp.castShadow=true;
lamp.shadow.mapSize.set(2048,2048);lamp.shadow.bias=-.0004;lamp.shadow.normalBias=.03;lamp.shadow.radius=6;lamp.shadow.camera.near=2;lamp.shadow.camera.far=30;world.add(lamp,lamp.target);
const wash=new T.PointLight('#ffa565',42,24,1.8);wash.position.set(-1,5.5,-4);world.add(wash);

// ---------- комната ----------
const wood=(base,dark,planks)=>(x,w,h)=>{x.fillStyle=base;x.fillRect(0,0,w,h);const pw=w/planks;
  range(planks).forEach(i=>{x.fillStyle=`rgba(${i%2?'255,190,120':'50,15,5'},${R(.02,.13)})`;x.fillRect(i*pw,0,pw,h);
    range(46).forEach(()=>{const X=i*pw+R(0,pw),a=R(2,9);x.strokeStyle=`rgba(60,20,8,${R(.04,.2)})`;x.lineWidth=R(.5,2.4);x.beginPath();x.moveTo(X,0);x.bezierCurveTo(X+a,h*.3,X-a,h*.6,X,h);x.stroke()});
    x.fillStyle=dark;x.fillRect(i*pw,0,3,h)})};
{
  const wall=mat('#fff',.92,{map:tex(256,256,(x)=>{x.fillStyle='#5c2536';x.fillRect(0,0,256,256);x.fillStyle='#672b3d';x.fillRect(0,0,128,256);
    x.strokeStyle='rgba(240,190,130,.28)';x.lineWidth=2;[64,192].forEach((X,k)=>{const y=k?192:64;range(4).forEach(i=>{x.save();x.translate(X,y);x.rotate(i*PI/4);x.beginPath();x.moveTo(-15,0);x.lineTo(15,0);x.stroke();x.restore()})})},.5,.5)});
  const s=new T.Shape();s.moveTo(-15,-5);s.lineTo(15,-5);s.lineTo(15,11);s.lineTo(-15,11);const h=new T.Path();h.moveTo(-3,.4);h.lineTo(-3,6.6);h.lineTo(3,6.6);h.lineTo(3,.4);s.holes.push(h);
  add(world,new T.ShapeGeometry(s),wall,0,0,-9,false);
  const side=new T.PlaneGeometry(30,16);side.attributes.uv.array.forEach((v,i,a)=>a[i]=v*(i%2?16:30));
  add(world,side,wall,-15,3,6,false).rotation.y=PI/2;add(world,side,wall,15,3,6,false).rotation.y=-PI/2;
  add(world,new T.PlaneGeometry(30,30),mat('#6e3a2c',.95),0,11,6,false).rotation.x=PI/2;
  add(world,new T.PlaneGeometry(30,30),mat('#fff',.6,{map:tex(1024,1024,wood('#7a4326','#2d1108',8),2,2)}),0,-5,6,false).rotation.x=-PI/2;
  add(world,box(30,.5,.3),white,0,-4.75,-8.85,false);add(world,box(30,.35,.4,.08),white,0,10.8,-8.8,false);
}
// окно
const flakes=[],sash=[];
{
  const view=tex(1024,1024,(x)=>{const g=x.createLinearGradient(0,0,0,700);g.addColorStop(0,'#101c46');g.addColorStop(1,'#6079b8');x.fillStyle=g;x.fillRect(0,0,1024,1024);
    x.fillStyle='#fff';range(90).forEach(()=>{x.globalAlpha=R(.3,1);x.beginPath();x.arc(R(0,1024),R(0,480),R(.8,2.4),0,7);x.fill()});x.globalAlpha=1;
    let m=x.createRadialGradient(720,190,30,720,190,190);m.addColorStop(0,'rgba(255,240,200,.75)');m.addColorStop(1,'rgba(255,240,200,0)');x.fillStyle=m;x.fillRect(480,0,480,440);x.fillStyle='#fff4d2';x.beginPath();x.arc(720,190,50,0,7);x.fill();
    const hill=(c,y,a,k)=>{x.fillStyle=c;x.beginPath();x.moveTo(0,1024);for(let i=0;i<=1024;i+=16)x.lineTo(i,y+Math.sin(i/k)*a+Math.sin(i/k*2.3)*a*.3);x.lineTo(1024,1024);x.fill()};
    const fir=(X,Y,s,c)=>{x.fillStyle=c;range(4).forEach(i=>{x.beginPath();x.moveTo(X,Y-s*(1.9-i*.36));x.lineTo(X-s*(.24+i*.12),Y-s*(1.2-i*.36));x.lineTo(X+s*(.24+i*.12),Y-s*(1.2-i*.36));x.fill()})};
    hill('#8a9fd4',560,40,170);range(16).forEach(i=>fir(i*68+R(-20,20),600,R(40,75),'#3c4f8c'));hill('#b6c5ea',640,26,120);
    [[300,650,.95],[735,655,1.05]].forEach(([X,Y,s])=>{x.save();x.translate(X,Y);x.scale(s,s);x.fillStyle='#39294a';x.fillRect(-62,-80,124,90);x.fillStyle='#f4f7ff';x.beginPath();x.moveTo(-84,-72);x.lineTo(0,-142);x.lineTo(84,-72);x.lineTo(70,-66);x.lineTo(-70,-66);x.fill();
      x.fillStyle='#39294a';x.fillRect(30,-146,18,40);x.shadowColor='#ffb347';x.shadowBlur=34;x.fillStyle='#ffd27a';x.fillRect(-42,-52,30,34);x.fillRect(12,-52,30,34);x.restore()});
    hill('#e6edff',730,24,150);[[60,800,110],[960,810,130],[430,790,90]].forEach(a=>fir(...a,'#1f4a4c'))});
  const v=add(world,new T.PlaneGeometry(14,14),new T.MeshBasicMaterial({map:view,color:'#c9d2ee'}),0,3.1,-13.5,false);v.receiveShadow=false;
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(range(420).flatMap(()=>[R(-5,5),R(-1,8),R(-13,-9.6)]),3));
  world.add(new T.Points(g,new T.PointsMaterial({size:.2,map:glowT,color:'#fff',transparent:true,opacity:.95,depthWrite:false})));flakes.push(g.attributes.position);
  const w=group(world,0,3.5,-8.9);
  [[-3.1,0,.34,6.7],[3.1,0,.34,6.7]].forEach(([x,y,a,b])=>add(w,box(a,b,.34),white,x,y,0));
  [[3.2,.34],[-3.1,.34]].forEach(([y,b])=>add(w,box(6.5,b,.32),white,0,y,0));
  add(w,box(7.1,.2,.9,.06),white,0,-3.2,.3);
  const pane=new T.MeshStandardMaterial({color:'#9fb8ff',transparent:true,opacity:.07,roughness:.05,depthWrite:false});
  [-1,1].forEach(k=>{const h=group(w,k*2.93,0,0);add(h,box(.12,5.9,.16),white,-k*2.86,.05,0);add(h,box(2.9,.13,.16),white,-k*1.46,1,0);[2.95,-2.88].forEach(y=>add(h,box(2.9,.1,.16),white,-k*1.46,y,0));
    const g=new T.Mesh(new T.PlaneGeometry(2.9,5.9),pane);g.position.set(-k*1.46,.05,0);h.add(g);sash.push([h,k])});
  // шторы со складками, собранные подхватом
  [-1,1].forEach(k=>{const p=new T.PlaneGeometry(1,1,70,40),a=p.attributes.position;
    for(let i=0;i<a.count;i++){const u=a.getX(i)+.5,t=.5-a.getY(i),pinch=Math.exp(-(((t-.62)/.2)**2)),wd=2.5-1.55*pinch-.5*t;a.setXYZ(i,k*(4.55-u*wd),7.4-t*8.6,-8.3+Math.sin(u*34)*.15*(1-.45*pinch)+pinch*.15)}
    p.computeVertexNormals();add(world,p,mat('#c4452f',.85,{side:T.DoubleSide}));
    const tie=add(world,new T.TorusGeometry(.5,.07,10,40),gold,k*4.02,2.07,-8.15);tie.rotation.x=PI/2;tie.scale.set(1,.5,1)});
  add(world,cyl(.09,.09,10.4,16),gold,0,7.45,-8.3).rotation.z=PI/2;[-5.3,5.3].forEach(x=>add(world,new T.SphereGeometry(.2,20,16),gold,x,7.45,-8.3));
  // еловая гирлянда на подоконнике и свечи
  const sill=range(130).map(()=>({p:[R(-2.9,2.9),.62+R(-.06,.1),-8.45+R(-.12,.12)],r:[R(-1,1),R(0,6),R(-1.6,1.6)],s:[1,R(.4,.7),1],c:['#2b7a4d','#1f6540','#3b8f5c'][R(0,3)|0]}));inst(world,new T.ConeGeometry(.07,.8,5),mat('#fff',.85),sill);
  lights(world,range(12).map(i=>({p:[-2.75+i*.5,.78+R(-.05,.06),-8.25],c:'#ffc868'})),.7,.045);
}

// ---------- камин ----------
const fire=group(world,7.6,-5,-8.2), fireU={t:{value:0}};
const fireL=new T.PointLight('#ff7a2a',150,22,1.8);
{
  const brick=mat('#fff',.95,{map:tex(512,512,(x)=>{x.fillStyle='#c9a78c';x.fillRect(0,0,512,512);range(8).forEach(r=>range(5).forEach(c=>{x.fillStyle=['#e9d2ba','#e1c4a8','#f0dcc6','#d9b89b'][R(0,4)|0];x.fillRect(c*128-(r%2)*64+4,r*64+4,120,56)}))},.42,.42)});
  const s=new T.Shape();s.moveTo(-3,0);s.lineTo(3,0);s.lineTo(3,7.7);s.lineTo(-3,7.7);const h=new T.Path();h.moveTo(-1.9,.4);h.lineTo(-1.9,5.3);h.quadraticCurveTo(-1.9,6.5,0,6.5);h.quadraticCurveTo(1.9,6.5,1.9,5.3);h.lineTo(1.9,.4);s.holes.push(h);
  add(fire,new T.ExtrudeGeometry(s,{depth:1.5,bevelEnabled:false,curveSegments:24}),brick,0,0,-.75);
  add(fire,new T.PlaneGeometry(4,7),mat('#3a1510',1),0,3.4,-.74,false);
  add(fire,box(7,.42,2.2,.1),white,0,7.85,.1);add(fire,box(6.5,.2,1.9,.06),white,0,7.55,.05);
  const log=mat('#5b2f1a',.95);[[-.5,.2,.35],[.5,.25,-.3],[0,.65,.1]].forEach(([x,y,r],i)=>{const l=add(fire,cyl(.24,.27,2.9,14),log,x,y+3.6,.1+i*.05);l.rotation.set(0,r,PI/2)});
  add(fire,box(3.6,3.3,1.2),mat('#2b1210',1),0,1.75,0);// решётка поднимает дрова выше стола
  const fm=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:fireU,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec2 v;uniform float t;float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    void main(){vec2 p=v;float q=n(vec2(p.x*5.,p.y*3.-t*2.2))*.6+n(vec2(p.x*11.,p.y*7.-t*3.8))*.4;
    p.x+=(q-.5)*.3*p.y;float w=abs(p.x-.5)*2.;float f=(1.-w*w*1.2)*(1.3-p.y)-p.y*.3-(1.-q)*.6;f=smoothstep(0.,.55,f);
    vec3 c=mix(vec3(1.,.16,.02),vec3(1.,.62,.12),smoothstep(.15,.6,f));c=mix(c,vec3(1.,.95,.6),smoothstep(.6,1.,f));gl_FragColor=vec4(c*f*1.5,f);}`});
  [[0,.2,3.7,3.9],[.25,.45,2.8,2.9]].forEach(([x,z,w,h])=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),fm);m.position.set(x,3.35+h/2,z);fire.add(m)});
  glow(fire,0,4.2,.7,8,'#ff7426',.42);fireL.position.set(0,4.4,2.2);fire.add(fireL);
  // носки
  ['#c01f3c','#1f7a62','#c01f3c','#1f7a62'].forEach((c,i)=>{const s=new T.Shape();s.moveTo(-.26,0);s.lineTo(.26,0);s.lineTo(.28,-.9);s.quadraticCurveTo(.34,-1.1,.62,-1.18);s.quadraticCurveTo(.86,-1.38,.6,-1.56);s.quadraticCurveTo(.1,-1.66,-.18,-1.36);s.quadraticCurveTo(-.3,-1.15,-.26,-.9);
    const g=group(fire,-2.45+i*1.55,7.42,1.02);g.rotation.z=R(-.07,.07);add(g,new T.ExtrudeGeometry(s,{depth:.14,bevelSize:.06,bevelThickness:.07,bevelSegments:4,curveSegments:12}),mat(c,.95));const cuff=add(g,box(.72,.34,.36,.12),mat('#fff6ea',1),0,-.06,.07);cuff.name='cuff'});
  // часы: без пяти двенадцать
  const c=group(fire,0,9.35,.1);const rim=add(c,new T.TorusGeometry(1.08,.15,18,64),gold);rim.position.z=.1;
  const face=tex(512,512,(x)=>{x.fillStyle='#fff6e4';x.fillRect(0,0,512,512);x.translate(256,256);x.fillStyle='#4a1626';x.font='44px Lobster,serif';x.textAlign='center';x.textBaseline='middle';range(12).forEach(i=>{const a=(i+1)*PI/6;x.fillText(i+1,Math.sin(a)*192,-Math.cos(a)*192)});
    [[-5*PI/30,170,10],[-PI/72,118,15]].forEach(([a,l,w])=>{x.save();x.rotate(a);x.beginPath();x.roundRect(-w/2,-l,w,l+22,w/2);x.fill();x.restore()});x.beginPath();x.fillStyle='#c01f3c';x.arc(0,0,16,0,7);x.fill()});
  add(c,new T.CircleGeometry(1.08,56),mat('#fff',.5,{map:face}),0,0,.08);add(c,box(1.3,.3,.7,.08),gold,0,-1.2,0);
  // свечи на полке
  [[-2.8,1],[-2.1,1.6],[2.1,1.6],[2.8,1]].forEach(([x,h])=>{add(fire,cyl(.22,.22,h,24),cream,x,8.06+h/2,.3);flame(fire,x,8.06+h,.3,1.25)});
  inst(fire,new T.ConeGeometry(.08,.9,5),mat('#fff',.85),range(150).map(()=>{const x=R(-3.3,3.3);return {p:[x,8.1+R(0,.16),.85+R(-.12,.12)],r:[R(-1,1),R(0,6),R(-1.6,1.6)],s:[1,R(.4,.75),1],c:['#2b7a4d','#1f6540','#3b8f5c'][R(0,3)|0]}}));
  inst(fire,new T.SphereGeometry(.09,14,10),mat('#d8233f',.3),range(22).map(()=>({p:[R(-3.3,3.3),8.2,.98+R(-.05,.08)]})));
}
// язычок пламени
function flame(p,x,y,z,s=1){
  const g=group(p,x,y,z),o=add(g,flameG,flameM,0,.17*s,0,false);o.receiveShadow=false;o.scale.setScalar(s);g.userData={o,s,ph:R(0,9)};
  add(g,cyl(.012*s,.012*s,.1*s,6),mat('#2b1210',1),0,.03*s,0,false);glow(g,0,.2*s,.05,1.9*s,'#ff9d3c',.5);allFlames.push(g);return g}

// ---------- ёлка ----------
const tree=group(world,-7.4,-5,-5.4);
{
  const H=10.6,br=[],rad=y=>3.5*Math.pow(1-(y-1.4)/(H-1.2),.86);
  range(24).forEach(k=>{const y=1.5+k*.38,r=rad(y),n=Math.round(22+r*42);
    range(n).forEach(i=>{const a=i/n*2*PI+R(-.09,.09)+k,q=r*R(.6,1.02),l=clamp(r*.42,.5,1.25)*R(.8,1.15);
      br.push({p:[Math.sin(a)*q*.86,y+R(-.14,.14)-q*.1,Math.cos(a)*q*.86],dir:[Math.sin(a),-.32+R(-.16,.12),Math.cos(a)],s:l,c:new T.Color().setHSL(.4+R(-.025,.02),R(.42,.55),R(.1,.22)*(.62+.5*q/r))})})});
  const m=new T.InstancedMesh(new T.ConeGeometry(.1,1,5),mat('#fff',.85),br.length),d=new T.Object3D(),up=new T.Vector3(0,1,0),v=new T.Vector3();
  br.forEach((b,i)=>{d.position.set(...b.p);d.quaternion.setFromUnitVectors(up,v.set(...b.dir).normalize());d.scale.set(1.25,b.s,1.25);d.updateMatrix();m.setMatrixAt(i,d.matrix);m.setColorAt(i,b.c)});m.castShadow=m.receiveShadow=true;tree.add(m);
  add(tree,cyl(.3,.4,3,14),mat('#5b2f1a',.95),0,.8,0);add(tree,new T.ConeGeometry(2.3,8,20),mat('#0e3325',1),0,5.3,0);
  const spot=(y,a,k=1)=>{const r=rad(y)*k;return [Math.sin(a)*r,y-r*.12,Math.cos(a)*r]};
  const balls=range(62).map(i=>{const y=1.7+7.2*Math.pow(i/62,1.25);return {p:spot(y,i*2.4,1.04),s:Array(3).fill(R(.75,1.15)),c:['#d8233f','#f0b03c','#2f9d9a','#f6e3cf'][i%4]}});
  inst(tree,new T.SphereGeometry(.25,24,18),mat('#fff',.2,{metalness:.55}),balls);inst(tree,cyl(.06,.06,.1,10),gold,balls.map(b=>({p:[b.p[0],b.p[1]+.26*b.s[0],b.p[2]]})));
  const N=190;lights(tree,range(N).map(i=>{const t=i/N;return {p:spot(1.6+8.4*t,t*2*PI*8,1.03),c:['#ffcf73','#ffcf73','#ff7f6b','#ffe6b0'][i%4]}}),.75,.055);
  const s=new T.Shape();range(10).forEach(i=>{const r=i%2?.28:.68,a=i*PI/5;s[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r)});s.closePath();
  const st=add(tree,new T.ExtrudeGeometry(s,{depth:.06,bevelSize:.05,bevelThickness:.13,bevelSegments:2}),mat('#ffc53d',.25,{metalness:.7,emissive:'#ff9a1c',emissiveIntensity:.7}),0,H+.25,0);st.name='star';glow(tree,0,H+.25,.35,4,'#ffc04d',.55);
}
// гирлянды под потолком
{const wire=mat('#241016',.9),pts=[];
 [[-15,-7.5],[-7.5,0],[0,7.5],[7.5,15]].forEach(([a,b])=>{const c=range(15).map(i=>{const u=i/14;return [a+(b-a)*u,7.1-4*u*(1-u),-7.4]});add(world,tube(c,.025),wire,0,0,0,false);
  range(11).forEach(i=>{const u=(i+.5)/11;pts.push({p:[a+(b-a)*u,7.1-4*u*(1-u)-.17,-7.4],c:COL[pts.length%6]})})});lights(world,pts,1.7,.12)}

// ---------- стол ----------
add(world,box(19,.45,14.5,.12),mat('#fff',.42,{map:tex(2048,1024,wood('#9c5a31','#43190a',12),.075,.075)}),0,-.23,2,true);
{
  const run=tex(512,1536,(x,w,h)=>{x.fillStyle='#b01c33';x.fillRect(0,0,w,h);
    x.globalAlpha=.09;for(let i=0;i<h;i+=4){x.fillStyle=i%8?'#000':'#fff';x.fillRect(0,i,w,2)}for(let i=0;i<w;i+=4){x.fillStyle=i%8?'#000':'#fff';x.fillRect(i,0,2,h)}x.globalAlpha=1;
    x.fillStyle='#f6dcae';[22,w-30].forEach(X=>x.fillRect(X,0,8,h));for(let y=0;y<h;y+=32)[52,w-52].forEach(X=>{x.beginPath();x.moveTo(X,y);x.lineTo(X+13,y+16);x.lineTo(X,y+32);x.lineTo(X-13,y+16);x.fill()});
    x.strokeStyle='#f3cfa0';x.lineWidth=4;x.lineCap='round';x.globalAlpha=.75;
    range(7).forEach(r=>range(2).forEach(c=>{x.save();x.translate(160+c*192,110+r*220+c*110);range(6).forEach(()=>{x.rotate(PI/3);x.beginPath();x.moveTo(0,0);x.lineTo(0,-46);x.moveTo(-13,-40);x.lineTo(0,-27);x.lineTo(13,-40);x.stroke()});x.restore()}))});
  add(world,box(5.4,14.6,.04,.015),mat('#b9a8a8',.95,{map:run}),0,.02,2,false).rotation.x=-PI/2;run.repeat.set(1/5.4,1/14.6);run.offset.set(.5,.5);
}

// ---------- торт ----------
const cake=group(world),candles=[];
{
  add(cake,lathe([[0,0],[1.15,0],[1.15,.06],[.5,.14],[.26,.3],[.3,.5],[.8,.56],[2.15,.6],[2.22,.66],[2.15,.68],[0,.66]]),gold);
  const side=tex(4096,512,(x,w,h)=>{x.fillStyle='#fff3e2';x.fillRect(0,0,w,h);x.fillStyle='#b8152f';x.font='180px Lobster,"Marck Script",cursive';x.textAlign='center';x.textBaseline='middle';
    x.shadowColor='rgba(120,40,30,.35)';x.shadowOffsetY=6;x.shadowBlur=8;x.fillText('С Новым годом!',w/2,h*.52);x.shadowColor='transparent';
    range(9).forEach(i=>{const X=w/2+(i<4.5?-1:1)*(720+165*(i%5));x.save();x.translate(X,h*(.35+.3*(i%2)));x.strokeStyle='#e0a040';x.lineWidth=7;x.lineCap='round';range(6).forEach(()=>{x.rotate(PI/3);x.beginPath();x.moveTo(0,0);x.lineTo(0,-40);x.moveTo(-10,-34);x.lineTo(0,-24);x.lineTo(10,-34);x.stroke()});x.restore()})});
  const low=new T.CylinderGeometry(1.7,1.7,1.2,128,1,true,-PI,2*PI);add(cake,low,mat('#fff',.5,{map:side}),0,1.27,0);
  add(cake,lathe([[1.7,0],[1.6,.05],[0,.06]],96),cream,0,1.85,0);
  add(cake,cyl(1.08,1.08,.95,96),mat('#c42440',.42),0,2.34,0);
  // глазурь с подтёками
  add(cake,lathe([[1.07,-.1],[1.14,-.06],[1.14,.04],[1.05,.1],[0,.1]],96),cream,0,2.82,0);
  const dr=range(24).map(i=>{const a=i/24*2*PI,l=[.24,.46,.3,.58,.36,.5,.22,.42][i%8];return [Math.sin(a)*1.05,l,Math.cos(a)*1.05]});
  inst(cake,cyl(.1,.115,1,16,true),cream,dr.map(([x,l,z])=>({p:[x,2.86-l/2,z],s:[1,l,1]})));inst(cake,new T.SphereGeometry(.12,18,14),cream,dr.map(([x,l,z])=>({p:[x,2.86-l,z]})));
  // кремовые розочки
  const sw=new T.LatheGeometry([[0,-.04],[.1,-.04],[.15,0],[.13,.08],[.09,.17],[.03,.25],[0,.3]].map(p=>new T.Vector2(...p)),30),sp=sw.attributes.position;
  for(let i=0;i<sp.count;i++){const x=sp.getX(i),y=sp.getY(i),z=sp.getZ(i),k=1+.16*Math.sin(Math.atan2(z,x)*6+y*16);sp.setX(i,x*k);sp.setZ(i,z*k)}sw.computeVertexNormals();
  const ring=(n,r,y,s)=>range(n).map(i=>({p:[Math.sin(i/n*2*PI)*r,y,Math.cos(i/n*2*PI)*r],s:[s,s,s],r:[0,i,0]}));
  inst(cake,sw,cream,ring(36,1.55,1.91,1));inst(cake,sw,cream,ring(16,.92,2.93,.8));
  inst(cake,new T.SphereGeometry(.115,18,14),berry,ring(52,1.76,.76,1));
  // вишни
  const ch=range(12).map(i=>{const a=(i+.5)/12*2*PI;return [Math.sin(a)*1.28,2.02,Math.cos(a)*1.28]});
  inst(cake,new T.SphereGeometry(.17,24,18),mat('#b80f2c',.14),ch.map(p=>({p})));ch.forEach(p=>add(cake,tube([[p[0],2.16,p[2]],[p[0]*1.03,2.32,p[2]*1.03],[p[0]*1.12,2.44,p[2]*1.1]],.014,8),mat('#4d7a34',.7)));
  // свечи-цифры 2027
  const two=[[-.13,.42,0],[-.09,.53,0],[.02,.57,0],[.12,.5,0],[.11,.38,0],[0,.22,0],[-.14,.05,0],[-.05,.04,0],[.15,.05,0]],zero=[[0,.57,0],[.13,.46,0],[.15,.3,0],[.13,.14,0],[0,.03,0],[-.13,.14,0],[-.15,.3,0],[-.13,.46,0]],seven=[[-.14,.55,0],[0,.55,0],[.145,.55,0],[.09,.38,0],[.01,.2,0],[-.03,.03,0]];
  const wax=mat('#f2b33d',.3,{metalness:.35,emissive:'#7a3a00',emissiveIntensity:.25});
  [two,zero,two,seven].forEach((d,i)=>{const x=-.63+i*.42,g=group(cake,x,3.03,.12);g.scale.setScalar(1.12);add(g,tube(d,.047,60,d===zero),wax);d!==zero&&[d[0],d[d.length-1]].forEach(e=>add(g,new T.SphereGeometry(.047,12,10),wax,...e));
    add(g,cyl(.02,.02,.24,8),cream,0,-.08,0);candles.push(flame(cake,x,3.03+.69,.12,.85))});
}
const cakeL=new T.PointLight('#ffb35c',9,9,1.8);cakeL.position.set(0,4,.9);cake.add(cakeL);

// ---------- конверт ----------
const env=group(world),flap=new T.Group(),sheet=new T.Group();
{
  const W=2.4,H=1.6,paper=mat('#f7e3c4',.85,{side:T.DoubleSide}),inner=mat('#c01f3c',.9,{side:T.DoubleSide}),lean=group(env,0,.03,0);lean.rotation.x=-.8;
  const tri=(pts,z,m,d=.012)=>{const s=new T.Shape(pts.map(p=>new T.Vector2(...p)));return [new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}),m,0,0,z]};
  add(lean,box(W,H,.02,.008),paper,0,H/2,0);add(lean,new T.PlaneGeometry(W-.06,H-.06),inner,0,H/2,.012,false);
  const wr=tex(512,340,(x)=>{x.fillStyle='#fffaf0';x.fillRect(0,0,512,340);x.fillStyle='#b8152f';x.font='54px Lobster,cursive';x.textAlign='center';x.fillText('С Новым годом!',256,80);x.strokeStyle='#d8a0a0';x.lineWidth=4;[130,170,210,250].forEach((y,i)=>{x.beginPath();x.moveTo(60,y);x.lineTo(i>2?300:452,y);x.stroke()})});
  add(sheet,new T.PlaneGeometry(W-.2,H-.16),mat('#fff',.9,{map:wr,side:T.DoubleSide}));sheet.position.set(0,H/2,.022);lean.add(sheet);
  add(lean,...tri([[-W/2,H],[0,H*.42],[W/2,H],[W/2,0],[-W/2,0]],.032,paper));
  const line=mat('#cfa77c',.9);[[-1],[1]].forEach(([k])=>add(lean,tube([[k*W/2,0,.05],[k*.06,H*.47,.05]],.009,2),line,0,0,0,false));
  flap.position.set(0,H,.05);lean.add(flap);
  const f=new T.Shape();f.moveTo(-W/2,0);f.lineTo(W/2,0);f.lineTo(.14,-H*.6);f.quadraticCurveTo(0,-H*.68,-.14,-H*.6);f.closePath();add(flap,new T.ExtrudeGeometry(f,{depth:.014,bevelEnabled:false}),mat('#fff0d8',.85,{side:T.DoubleSide}),0,0,0,false);
  const seal=group(flap,0,-H*.58,.05);const sg=cyl(.24,.27,.07,36);add(seal,sg,mat('#b3132d',.3)).rotation.x=PI/2;const r=add(seal,new T.TorusGeometry(.18,.022,10,36),mat('#d83a50',.3),0,0,.035);r.name='ring';
  range(3).forEach(i=>{add(seal,box(.27,.03,.03,.01),mat('#f0808c',.35),0,0,.045).rotation.z=i*PI/3});
  // подарок, на который опирается конверт
  gift(env,0,-1.5,1.9,.85,1.1,'#1f7a62','#f3c04e');
}
function gift(p,x,z,w,h,d,c,rb,ry=0){const g=group(p,x,0,z);g.rotation.y=ry;const m=mat(c,.45),r=mat(rb,.3,{metalness:.35});
  add(g,box(w,h*.82,d),m,0,h*.41,0);add(g,box(w*1.05,h*.22,d*1.05),m,0,h*.88,0);
  add(g,box(w*.13,h*1.0,d*1.065,.01),r,0,h*.5,0);add(g,box(w*1.065,h*1.0,w*.13,.01),r,0,h*.5,0);
  [-1,1].forEach(k=>{const b=add(g,new T.TorusGeometry(.2,.055,10,30),r,k*.2,h+.14,0);b.scale.set(1.15,.72,2);b.rotation.z=k*.45;const t=add(g,box(.42,.03,.13,.01),r,k*.24,h+.03,.16);t.rotation.y=-k*.7});add(g,new T.SphereGeometry(.1,16,12),r,0,h+.09,0);return g}

// ---------- кружка, бокалы, мандарины, хлопушка, подарки ----------
const mug=group(world),steam=[];
{
  const band=tex(1024,256,(x,w,h)=>{x.fillStyle='#fbeedd';x.fillRect(0,0,w,h);x.fillStyle='#b8152f';x.fillRect(0,64,w,128);x.strokeStyle='#fff3e2';x.lineWidth=9;x.beginPath();for(let i=0;i<=32;i++)x.lineTo(i*32,i%2?108:148);x.stroke();x.fillStyle='#fff3e2';range(16).forEach(i=>{x.beginPath();x.arc(i*64+32,86,7,0,7);x.arc(i*64,170,7,0,7);x.fill()})});
  add(mug,cyl(.62,.55,1.15,56,true),mat('#fff',.35,{map:band,side:T.DoubleSide}),0,.62,0);add(mug,cyl(.55,.5,.08,48),white,0,.05,0);const rim=add(mug,new T.TorusGeometry(.62,.035,12,56),white,0,1.2,0);rim.rotation.x=PI/2;
  add(mug,tube([[.56,.98,0],[.98,1,0],[1.08,.62,0],[.92,.3,0],[.54,.28,0]],.085,36),mat('#fbeedd',.35));add(mug,new T.CircleGeometry(.6,40),mat('#5a2b16',.35),0,1.08,0).rotation.x=-PI/2;
  [[-.2,.1],[.2,.18],[.02,-.22],[-.3,-.25],[.33,-.15]].forEach(([x,z],i)=>{const m=add(mug,new T.CapsuleGeometry(.1,.07,6,16),mat(i%2?'#ffd9dc':'#fff',.8),x,1.13,z);m.rotation.set(R(-.6,.6),0,R(-.6,.6))});
  range(calm?0:7).forEach(i=>{const s=glow(mug,0,1.4,0,1,'#ffe9d6',.1);s.userData.o=i/7;steam.push(s)});
}
const glass=group(world);
[[-.42,0],[.42,.25]].forEach(([x,z])=>{const g=group(glass,x,0,z),m=new T.MeshPhysicalMaterial({color:'#fff',roughness:.04,transparent:true,opacity:.24,envMapIntensity:3,side:T.DoubleSide,depthWrite:false});
  add(g,lathe([[0,.03],[.36,.03],[.36,.05],[.05,.09],[.04,.9],[.09,1],[.24,1.25],[.28,1.7],[.25,2.25]],40),m,0,0,0,false);
  add(g,lathe([[0,1.03],[.08,1.03],[.215,1.25],[.255,1.7],[.248,1.92],[0,1.92]],36),new T.MeshStandardMaterial({color:'#ffc44d',roughness:.15,transparent:true,opacity:.72,emissive:'#d07a10',emissiveIntensity:.25}));
  inst(g,new T.SphereGeometry(.014,6,5),new T.MeshBasicMaterial({color:'#fff6d0'}),range(26).map(()=>{const a=R(0,6),r=R(0,.19);return {p:[Math.sin(a)*r,R(1.2,1.92),Math.cos(a)*r]}}),false)});
const mand=group(world);
{
  const m=mat('#f5820f',.5,{bumpScale:1.2});const b=tex(256,256,(x)=>{x.fillStyle='#fff';x.fillRect(0,0,256,256);range(900).forEach(()=>{x.fillStyle='rgba(0,0,0,.35)';x.beginPath();x.arc(R(0,256),R(0,256),1.6,0,7);x.fill()})},3,2);m.bumpMap=b;
  [[-.5,.42,.2],[.46,.42,.28],[0,.42,-.55],[0,1.06,0]].forEach(p=>{const s=add(mand,new T.SphereGeometry(.48,36,26),m,...p);s.scale.y=.88});
  const lf=new T.SphereGeometry(.24,18,10);[[.17,1.56,0,.5],[-.15,1.54,.08,2.7]].forEach(([x,y,z,r])=>{const l=add(mand,lf,mat('#2f8a48',.5),x,y,z);l.scale.set(1,.1,.48);l.rotation.set(.1,r,.35)});add(mand,cyl(.025,.03,.16,8),mat('#4d5a26',.8),0,1.52,0);
}
const pop=group(world);
{
  const body=group(pop,0,.42,0);body.rotation.set(-.35,0,.95);// раструб смотрит вверх и к торту
  const st=tex(256,256,(x)=>{x.fillStyle='#1f7a62';x.fillRect(0,0,256,256);x.strokeStyle='#ffd36b';x.lineWidth=30;for(let i=-3;i<6;i++){x.beginPath();x.moveTo(0,i*64);x.lineTo(256,i*64+64);x.stroke()}});
  add(body,cyl(.42,.05,1.5,44,true),mat('#fff',.35,{map:st,side:T.DoubleSide}));const r=add(body,new T.TorusGeometry(.42,.04,12,44),gold,0,.75,0);r.rotation.x=PI/2;add(body,new T.SphereGeometry(.07,12,10),gold,0,-.78,0);
  range(6).forEach(i=>{const a=i*1.05;add(body,tube(range(26).map(j=>{const t=j/25;return [Math.sin(a)*(.12+t*.4)+Math.sin(t*17+i)*.07,.5+t*(.75+.1*(i%3)),Math.cos(a)*(.12+t*.4)+Math.cos(t*17+i)*.07]}),.022,70),mat(COL[i],.5))});
}
const gifts=group(world);gift(gifts,0,0,1.7,1.6,1.5,'#c01f3c','#f6e3c4',.3);gift(gifts,1.45,.95,1.05,.8,1.05,'#f6e3c4','#c01f3c',-.35);
const pine=group(world);
{const n=[];range(5).forEach(b=>{const a=-.9+b*.45;range(26).forEach(i=>{const t=i/26*1.9;[-1,1].forEach(k=>n.push({p:[Math.cos(a)*t,.1+.05*Math.sin(t*2),Math.sin(a)*t],r:[0,-a,-PI/2+k*.0],k,a,t}))})});
 const m=new T.InstancedMesh(new T.ConeGeometry(.03,.42,4),mat('#fff',.8),n.length),d=new T.Object3D(),u=new T.Vector3(0,1,0),v=new T.Vector3(),c=new T.Color();n.forEach((e,i)=>{const b=e.a+e.k*.75;v.set(Math.cos(b),R(-.1,.35),Math.sin(b)).normalize();d.position.set(...e.p).addScaledVector(v,.17);d.quaternion.setFromUnitVectors(u,v);d.updateMatrix();m.setMatrixAt(i,d.matrix);m.setColorAt(i,c.set(['#2b7a4d','#1f6540','#3b8f5c'][i%3]))});m.castShadow=m.receiveShadow=true;pine.add(m);
 [[.2,.16,.25],[.5,.16,-.05],[.15,.16,-.2]].forEach(p=>add(pine,new T.SphereGeometry(.15,18,14),mat('#d8233f',.25),...p))}

// ---------- фото в рамках ----------
const frames=[];
range(3).forEach(i=>{
  const p=(window.PHOTOS||[])[i],g=group(world);frames.push(g);g.visible=!!p;if(!p)return;
  const big=i===0,a=p.w/p.h,h=big?2.9:a>1?1.35:1.85,w=h*a,b=big?.2:.14,lean=group(g,0,.02,0);lean.rotation.x=-.2;
  const t=new T.TextureLoader().load(p.src,()=>{dirty=true});t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;
  const H=h+b*2+.16,fr=big?gold:i===1?white:mat('#7a4326',.5);
  add(lean,box(w+b*2+.16,H,.1,.03),fr,0,H/2,-.02);add(lean,new T.PlaneGeometry(w+.16,h+.16),mat('#fffaf0',.9),0,H/2,.035,false);
  add(lean,new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({color:'#8c8480',map:t,emissive:'#a5a5a5',emissiveMap:t,roughness:.55,envMapIntensity:.4}),0,H/2,.04,false);
  const leg=add(g,box(.3,H*.8,.04,.01),fr,0,H*.38,-H*.36);leg.rotation.x=.24;
});

// ---------- радио ----------
const radio=group(world),dialM=new T.MeshStandardMaterial({color:'#ffe2a8',emissive:'#ffa530',emissiveIntensity:1.1});let needle;
{
  const red=mat('#2a7f78',.35),b=add(radio,box(2.5,1.5,.95,.16),red,0,.85,0);b.name='box';
  const cloth=tex(256,256,x=>{x.fillStyle='#e7cfa4';x.fillRect(0,0,256,256);x.fillStyle='#8a6236';for(let i=0;i<256;i+=16)for(let j=0;j<256;j+=16){x.beginPath();x.arc(i+8+(j/16%2)*8,j+8,3.4,0,7);x.fill()}});
  add(radio,new T.CircleGeometry(.52,44),mat('#fff',.95,{map:cloth}),-.55,.86,.482,false);add(radio,new T.TorusGeometry(.54,.05,12,48),gold,-.55,.86,.48);
  add(radio,box(.95,.44,.05,.02),gold,.62,1.14,.47);add(radio,new T.PlaneGeometry(.85,.34),dialM,.62,1.14,.502,false);
  range(9).forEach(i=>add(radio,new T.PlaneGeometry(.012,i%2?.08:.14),mat('#5a2b16'),.26+i*.09,1.2,.506,false));needle=add(radio,new T.PlaneGeometry(.022,.3),mat('#c01f3c',.5),.5,1.14,.508,false);
  [.36,.88].forEach(x=>{const k=add(radio,cyl(.15,.17,.14,28),gold,x,.58,.53);k.rotation.x=PI/2});
  [-.9,.9].forEach(x=>add(radio,cyl(.09,.07,.12,16),gold,x,.05,.1));
  add(radio,tube([[-.8,1.6,0],[-.75,1.95,0],[0,2.02,0],[.75,1.95,0],[.8,1.6,0]],.05,30),mat('#7a4326',.6));const an=add(radio,cyl(.018,.022,2,8),gold,1.02,2.45,-.25);an.rotation.z=-.35;add(radio,new T.SphereGeometry(.05,12,10),gold,1.36,3.38,-.25);
  glow(radio,.62,1.14,.62,1.5,'#ffb04a',.28);
}

// ---------- салют ----------
const FW=3200,fw=new T.BufferGeometry(),fp=[],fpos=new Float32Array(FW*3).fill(-99),fcol=new Float32Array(FW*3);
fw.setAttribute('position',new T.BufferAttribute(fpos,3));fw.setAttribute('color',new T.BufferAttribute(fcol,3));
const fpts=new T.Points(fw,new T.PointsMaterial({size:.42,map:glowT,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));fpts.frustumCulled=false;fpts.visible=false;world.add(fpts);
const FZ=-12.6,FY=4.1;
const words=(lines,w)=>{const c=document.createElement('canvas'),W=440,H=lines.length*150;c.width=W;c.height=H;const x=c.getContext('2d',{willReadFrequently:true});x.font='128px Lobster,"Marck Script",cursive';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';lines.forEach((l,i)=>x.fillText(l,W/2,78+i*145,W-16));
  const d=x.getImageData(0,0,W,H).data,o=[],st=lines.length>1?5:4.5;for(let j=0;j<H;j+=st)for(let i=0;i<W;i+=st)if(d[((j|0)*W+(i|0))*4+3]>130)o.push([(i-W/2)/W*w,(H/2-j)/W*w]);return o};
const heart=(n,s)=>range(n).map(i=>{const a=i/n*2*PI;return [16*Math.sin(a)**3*s,(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))*s]});
const T_KIKI=words(['Кики'],7.6),T_LOVE=words(['Я тебя','люблю'],5);
let flash=0;
const shot=(t,x,y,cols,o={})=>{ // ракета, затем взрыв; o.to задаёт фигуру, в которую складываются искры
  fp.push({k:0,t:t-.8,x,y,c:new T.Color('#ffe0a0')});
  const n=o.to?o.to.length:o.n||150;range(n).forEach(i=>{const a=Math.random()*2*PI,z=Math.random()*2-1,q=Math.sqrt(1-z*z),v=(o.v||4.6)*(.75+Math.random()*.35);
    fp.push({k:1,t,x,y,vx:Math.cos(a)*q*v,vy:Math.sin(a)*q*v,to:o.to&&o.to[i],hold:o.hold||0,l:1.5+Math.random()*.9,ph:Math.random()*6,c:new T.Color(cols[Math.random()*cols.length|0])})});
  cues.push([t-.8,()=>snd.rocket()],[t,()=>{snd.boom(o.to?1:.55);flash=o.to?1:.6;skyL.color.set(cols[0])}])};
let cues=[],show=-1,END=16.6;
const GOLD=['#ffd36b','#ffb52e','#fff0c0'],PINK=['#ff5f86','#ff8fae','#ffd0dc'],MIX=['#5fd8ff','#a6f0ff','#ffffff'],GREEN=['#5fffa8','#d8ffb0','#ffffff'];
function wish(){show=0;fp.length=0;cues=[];fpts.visible=true;
  shot(3,0,FY,GOLD,{to:T_KIKI,hold:2.6,v:5.2});
  shot(6.5,-2.2,5.2,MIX);shot(6.9,2.1,4.6,GREEN);
  shot(7.9,0,FY,PINK,{to:T_LOVE,hold:3.4,v:5.4});
  shot(12.4,-2,4.4,GOLD);shot(12.7,2.2,5,MIX);shot(13.1,0,FY,['#ff3d63','#ff6d8c'],{to:heart(170,.13),hold:1.3,v:5});shot(13.5,-2.4,5.4,GREEN,{n:110});shot(13.9,2.4,3.6,PINK,{n:110});
  cues.push([2.8,()=>$('say').classList.add('mum')],[3.7,()=>say('Кики')],[8.6,()=>say('Я тебя люблю')]);}
function stepShow(dt){
  show+=dt;cues=cues.filter(([t,f])=>t>show||(f(),false));
  for(let i=0;i<FW;i++){const p=fp[i],j=i*3;let b=0;if(p){const a=show-p.t;
    if(p.k===0){if(a>0&&a<.8){const u=a/.8;fpos[j]=p.x+Math.sin(a*30)*.03;fpos[j+1]=-1+(p.y+1)*(1-(1-u)**2);b=1.6}}
    else if(a>0){const e=(1-Math.exp(-2.4*a))/2.4;let x=p.x+p.vx*e,y=p.y+p.vy*e-.55*a*a*.5;
      if(p.to){const k=ease(clamp((a-.25)/.75,0,1)),h=a-1-p.hold;x+=(p.to[0]-x)*k;y+=(FY+p.to[1]-y)*k;if(h>0){y-=h*h*.8;x+=Math.sin(p.ph)*h*.5}b=h>0?Math.max(0,1-h/1.3):.75+.35*Math.sin(show*9+p.ph)}
      else b=a<p.l?(1-(a/p.l)**2)*(a>p.l*.6?.6+.4*Math.sin(show*40+p.ph):1):0;
      fpos[j]=x;fpos[j+1]=y}
    fpos[j+2]=FZ;fcol[j]=p.c.r*b;fcol[j+1]=p.c.g*b;fcol[j+2]=p.c.b*b}
    if(b<=0)fpos[j+1]=-99}
  fw.attributes.position.needsUpdate=fw.attributes.color.needsUpdate=true;
  if(show>END){show=-1;fpts.visible=false;$('say').classList.remove('mum');rain(80)}}

// ---------- конфетти ----------
const MAX=900,conf=new T.InstancedMesh(new T.PlaneGeometry(.13,.085),new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.45}),MAX);conf.frustumCulled=false;conf.receiveShadow=true;world.add(conf);
const cp=[],dum=new T.Object3D(),cc=new T.Color();let next=0,moving=0;
const ground=(x,z)=>{const r=Math.hypot(x,z);return r<1.1?2.94:r<1.7?1.93:r<2.2?.7:Math.abs(x)<9.4&&z>-5.2&&z<9.2?(Math.abs(x)<2.7?.05:.012):-4.98};
const put=i=>{const p=cp[i];dum.position.set(p.x,p.y,p.z);dum.rotation.set(p.a,p.b,p.c);dum.scale.setScalar(p.s);dum.updateMatrix();conf.setMatrixAt(i,dum.matrix)};
const piece=(x,y,z,vx,vy,vz)=>{const i=next++%MAX;cp[i]={x,y,z,vx,vy,vz,a:Math.random()*6,b:Math.random()*6,c:Math.random()*6,w:Math.random()*8+3,s:.75+Math.random()*.6,ph:Math.random()*6,live:1};conf.setColorAt(i,cc.set(COL[Math.random()*6|0]));conf.instanceColor.needsUpdate=true;put(i)};
range(MAX).forEach(i=>{cp[i]={x:0,y:-50,z:0,a:0,b:0,c:0,s:0};conf.setColorAt(i,cc.set('#fff'));put(i)});
range(260).forEach(()=>{let x,z;do{x=R(-7,7);z=R(-4.5,7)}while(Math.hypot(x,z)<2.25);const i=next++;cp[i]={x,y:ground(x,z)+.012,z,a:-PI/2+R(-.12,.12),b:R(-.1,.1),c:R(0,6),s:R(.75,1.3)};conf.setColorAt(i,cc.set(COL[i%6]));put(i)});
const still=next;
const burst=(o,n,dx,dy,dz,sp,lift=0)=>{if(calm)return;const p=o.getWorldPosition(new T.Vector3());range(n).forEach(()=>{if(next%MAX<still)next+=still-next%MAX;const v=5+Math.random()*9;piece(p.x,p.y+lift,p.z,(dx+(Math.random()-.5)*sp)*v,(dy+(Math.random()-.3)*sp*.6)*v,(dz+(Math.random()-.5)*sp)*v)})};
const rain=n=>{if(calm)return;range(n).forEach(()=>{if(next%MAX<still)next+=still-next%MAX;piece((Math.random()-.5)*15,5+Math.random()*7,-5+Math.random()*11,0,-1,0)})};
function stepConf(dt,t){let any=false;for(let i=still;i<MAX;i++){const p=cp[i];if(!p.live)continue;any=true;const k=Math.exp(-2.1*dt);p.vx*=k;p.vz*=k;p.vy=p.vy*k-4.6*dt*(p.vy>0?1.6:1);
  p.x+=(p.vx+Math.sin(t*2.4+p.ph)*.5)*dt;p.z+=(p.vz+Math.cos(t*2+p.ph)*.4)*dt;p.y+=p.vy*dt;p.a+=p.w*dt;p.b+=p.w*.6*dt;
  const g=ground(p.x,p.z)+.014;if(p.y<g&&p.vy<0){p.y=g;p.live=0;p.a=-PI/2+(Math.random()-.5)*.2;p.b=0}put(i)}
  if(any||moving){conf.instanceMatrix.needsUpdate=true}moving=any}

// ---------- раскладка под экран ----------
const LAY={
  wide:{tree:[-7.4,-5.4],fire:[7.6,-8.2],env:[1.5,3.75,-.14],mug:[-2.6,2.9,-.5],pop:[4.2,2.7,.25],glass:[3.4,-.9,0],mand:[-4.7,3.2,0],gifts:[-8,-3.2,.2],pine:[-6.6,2.6,-.4],f0:[-3.55,-1.1,.26],f1:[-6.75,-.6,.5],f2:[-5.3,-.8,.4],radio:[5.7,.2,-.35]},
  tall:{tree:[-5.1,-5.6],fire:[6.3,-8.2],env:[-.1,5.7,-.06],mug:[-2.5,4,-.7],pop:[2.15,5.5,.25],glass:[1.9,-3.3,0],mand:[-4.4,2.4,0],gifts:[-4.6,-3.4,0],pine:[4.6,1.9,.2],f0:[-3.05,.6,.22],f1:[3,1.5,-.25],f2:[3.1,-.7,-.2],radio:[2.3,3.7,-.35]}};
const G={tree,fire,env,mug,pop,glass,mand,gifts,pine,radio,f0:frames[0],f1:frames[1],f2:frames[2]};
let base={r:10,y:3.7,ty:1},dirty=true;
function layout(){const w=innerWidth,h=innerHeight,a=w/h,tall=a<.95;
  for(const k in LAY.wide){const [x,z,r=0]=LAY[tall?'tall':'wide'][k];G[k].position.x=x;G[k].position.z=z;G[k].rotation.y=r}
  cam.aspect=a;cam.fov=tall?clamp(2*Math.atan(Math.tan(18.5*PI/180)/a)*180/PI,48,74):48;cam.updateProjectionMatrix();
  radio.scale.setScalar(tall?.8:1);frames.forEach((f,i)=>f.scale.setScalar(tall?[.72,.72,.85][i]:i?.8:1));base=tall?{r:12.2,y:5.4,ty:1.15}:{r:10,y:3.75,ty:1.05};gl.setSize(w,h,false);dirty=true}
let ratio=Math.min(devicePixelRatio||1,2);gl.setPixelRatio(ratio);

// ---------- управление ----------
const ui={yaw:0,pitch:0,zoom:1,Y:0,P:0,Z:1,hx:0,hy:0,open:0,O:0,lit:1,L:1,in:calm?1:0};
const ray=new T.Raycaster(),m2=new T.Vector2(),hits=[[env,'env'],[cake,'cake'],[pop,'pop'],[radio,'radio'],...frames.map((f,i)=>[f,'f'+i])];
const pick=e=>{m2.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);ray.setFromCamera(m2,cam);let best=null,d=1e9;for(const [o,n] of hits){if(!o.visible)continue;const h=ray.intersectObject(o,true).find(q=>!q.object.isSprite);if(h&&h.distance<d){d=h.distance;best=n}}return best};
const ptr=new Map();let moved=0,pinch=0;
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);ptr.set(e.pointerId,[e.clientX,e.clientY]);if(ptr.size===1)moved=0;else moved=99;pinch=0});
cv.addEventListener('pointermove',e=>{const p=ptr.get(e.pointerId);
  if(show>=0){cv.classList.remove('hot')}
  if(!p){ui.hx=e.clientX/innerWidth-.5;ui.hy=e.clientY/innerHeight-.5;cv.classList.toggle('hot',!!pick(e));return}
  const dx=e.clientX-p[0],dy=e.clientY-p[1];ptr.set(e.pointerId,[e.clientX,e.clientY]);
  if(ptr.size===2){const [a,b]=[...ptr.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)ui.zoom=clamp(ui.zoom*pinch/d,.55,1.12);pinch=d;return}
  moved+=Math.hypot(dx,dy);if(moved>6){const k=3.2/Math.max(innerWidth,700);ui.yaw=clamp(ui.yaw-dx*k,-.75,.75);ui.pitch=clamp(ui.pitch+dy*k*.7,-.2,.42)}});
const up=e=>{const had=ptr.delete(e.pointerId);pinch=0;if(had&&e.type==='pointerup'&&moved<=6&&!ptr.size){if(show>=0){if(show>2.5&&show<14)show=END-.6;return}const n=pick(e);n&&ACT[n]()}};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
cv.addEventListener('wheel',e=>{e.preventDefault();ui.zoom=clamp(ui.zoom*Math.exp(e.deltaY*.0009),.55,1.12)},{passive:false});
addEventListener('keydown',e=>{if($('letter').open||$('photo').open||e.target.matches('input'))return;const k={ArrowLeft:[-.12,0],ArrowRight:[.12,0],ArrowUp:[0,.08],ArrowDown:[0,-.08]}[e.key];if(k){ui.yaw=clamp(ui.yaw+k[0],-.75,.75);ui.pitch=clamp(ui.pitch+k[1],-.2,.42)}});

let sayT;const say=t=>{$('say').textContent=t;$('say').classList.add('on');clearTimeout(sayT);sayT=setTimeout(()=>$('say').classList.remove('on'),3200)};
const dlg=$('letter');
const ACT={
  env(){if(ui.open||show>=0)return;ui.open=1;snd.paper();$('say').classList.remove('on');burst(env,110,0,1,.1,1,.8);setTimeout(()=>dlg.showModal(),calm?0:1700)},
  cake(){if(show>=0||ui.open)return;ui.lit=ui.lit?0:1;if(ui.lit){snd.match();say('Свечи снова горят. Загадывай ещё!')}else{snd.blow();say('Желание загадано. Смотри в окно!');setTimeout(()=>$('say').classList.remove('on'),1900);wish()}},
  radio(){$('radio').hidden=false;$('rClose').focus({preventScroll:true})},f0(){photo(0)},f1(){photo(1)},f2(){photo(2)},
  pop(){if(show>=0)return;snd.pop();burst(pop,190,-.5,1.05,-.25,.75,1)}};
$('tEnv').onclick=ACT.env;$('tCake').onclick=ACT.cake;$('tPop').onclick=ACT.pop;$('tRadio').onclick=ACT.radio;$('tPhoto').onclick=ACT.f0;
// просмотр фото
const PH=window.PHOTOS||[],pd=$('photo');let pi=0;
function photo(i){if(show>=0||!PH.length)return;pi=(i+PH.length)%PH.length;$('pImg').src=PH[pi].src;$('pImg').alt='Фото: '+PH[pi].caption;$('pCap').textContent=PH[pi].caption;if(!pd.open)pd.showModal()}
$('pPrev').onclick=()=>photo(pi-1);$('pNext').onclick=()=>photo(pi+1);$('pClose').onclick=()=>pd.close();pd.addEventListener('click',e=>{if(e.target===pd)pd.close()});pd.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')photo(pi-1);if(e.key==='ArrowRight')photo(pi+1)});
$('close').onclick=()=>{snd.paper();dlg.close()};
dlg.addEventListener('click',e=>{const b=dlg.getBoundingClientRect();if(e.target===dlg&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))dlg.close()});
dlg.addEventListener('close',()=>{ui.open=0;$('tEnv').textContent='перечитать';rain(110)});

// ---------- кадр ----------
const v3=new T.Vector3(),look=new T.Vector3();
const tag=(el,o,dy,dz)=>{v3.set(0,dy,dz);o.localToWorld(v3);v3.project(cam);el.style.transform=`translate(${(v3.x+1)/2*innerWidth}px,${(1-v3.y)/2*innerHeight}px) translate(-50%,-50%)`};
let last=0,slow=0,fcount=0,wasGo=false;
function frame(now){
  const raw=(now-last)/1000||0,dt=Math.min(raw,.05),t=now/1000,k=1-Math.exp(-6*dt);last=now;
  // слабому устройству снижаем чёткость, чтобы картинка шла плавно
  if(document.visibilityState==='visible'&&++fcount>20&&raw<.5){slow=slow*.95+raw*.05;if(slow>.036&&ratio>1){ratio=Math.max(1,ratio-.35);gl.setPixelRatio(ratio);slow=0;fcount=0}}
  ui.in=Math.min(1,ui.in+dt/2.6);ui.Y+=(ui.yaw-ui.Y)*k;ui.P+=(ui.pitch-ui.P)*k;ui.Z+=(ui.zoom-ui.Z)*k;
  const O0=ui.O;ui.O=calm?ui.open:clamp(ui.O+(ui.open?dt/1.6:-dt/.8),0,1);if(ui.O!==O0)dirty=true;
  ui.L+=(ui.lit-ui.L)*(1-Math.exp(-10*dt));
  const o=ease(ui.O),I=1-ease(ui.in),r=(base.r+I*3.5)*ui.Z*(1-.14*o),yaw=ui.Y+(calm?0:ui.hx*.09)+I*.3,p=Math.atan2(base.y-base.ty,base.r)+ui.P+(calm?0:ui.hy*.04);
  look.set(env.position.x*.45*o,base.ty*(1-.25*o)+(1-ui.Z)*1.3,0);cam.position.set(look.x+Math.sin(yaw)*Math.cos(p)*r,Math.max(.8,look.y+Math.sin(p)*r),Math.cos(yaw)*Math.cos(p)*r);
  const go=show<0?0:ease(clamp((show-.7)/1.9,0,1))*(1-ease(clamp((show-14.6)/1.9,0,1)));
  if(go>0){v3.set(0,5+Math.sin(go*PI)*.5,-2.2+(cam.aspect<.95?1:0));if(cam.aspect<.95)v3.y=5.6;cam.position.lerp(v3,calm?1:go);look.lerp(v3.set(0,4,-13),go)}
  if((go>0)!==wasGo||go>0&&go<1)dirty=true;wasGo=go>0;sash.forEach(([h,k])=>h.rotation.y=-k*1.95*ease(clamp(go*1.25-.25,0,1)));cake.visible=true;
  const dim=1-.8*go;lamp.intensity=430*dim;wash.intensity=42*dim;hemi.intensity=.5*dim;gl.toneMappingExposure=.8-.3*go;flash*=Math.exp(-2.6*dt);skyL.intensity=150*flash;
  document.body.classList.toggle('show',show>=0);cam.lookAt(look);
  const f=ease(clamp(ui.O/.45,0,1)),s=ease(clamp((ui.O-.4)/.6,0,1));flap.rotation.x=-PI*1.03*f;flap.position.z=.05-.06*f;sheet.position.y=.8+1.25*s;
  if(show>=0)stepShow(dt);
  needle.position.x=.62+.3*Math.sin(t*.21);
  if(!calm){
    fireU.t.value=t;fireL.intensity=150*(1+.13*Math.sin(t*11)+.09*Math.sin(t*17.3+1)+.05*Math.sin(t*29));
    allFlames.forEach(g=>{const u=g.userData,q=candles.includes(g)?ui.L:1;u.o.scale.set(u.s*q,u.s*q*(1+.1*Math.sin(t*9+u.ph)+.06*Math.sin(t*21+u.ph)),u.s*q);u.o.rotation.z=.09*Math.sin(t*5+u.ph)});
    twinkles.forEach(w=>{for(let i=0;i<w.ph.length;i++){const b=.45+.55*Math.sin(t*1.9+w.ph[i])**2;for(let j=0;j<3;j++)w.a.array[i*3+j]=w.base[i*3+j]*b}w.a.needsUpdate=true});
    flakes.forEach(a=>{for(let i=0;i<a.count;i++){let y=a.getY(i)-dt*(.5+(i%7)*.09);if(y<-1)y=8;a.setY(i,y);a.setX(i,a.getX(i)+Math.sin(t+i)*dt*.12)}a.needsUpdate=true});
    steam.forEach(q=>{const u=(t*.22+q.userData.o)%1;q.position.set(Math.sin(u*5+q.userData.o*9)*.14,1.25+u*1.7,0);q.scale.setScalar(.5+u*1.1);q.material.opacity=.15*Math.sin(u*PI)});
    stepConf(dt,t);
  }
  candles.forEach(g=>g.visible=ui.L>.03);cakeL.intensity=9*ui.L;
  if(dirty){gl.shadowMap.needsUpdate=true;dirty=false}
  gl.render(world,cam);
  tag($('tEnv'),env,0,.42);tag($('tCake'),cake,.2,2.3);tag($('tPop'),pop,-.1,.8);tag($('tRadio'),radio,-.1,.8);tag($('tPhoto'),frames[0],-.1,.5);
  requestAnimationFrame(frame);
}
addEventListener('resize',layout);layout();
gl.compile(world,cam);
gl.shadowMap.needsUpdate=true;gl.render(world,cam);
// комната готова и ждёт, пока гостья нажмёт «да»
window.gate.then(()=>requestAnimationFrame(n=>{last=n;requestAnimationFrame(frame);$('veil').classList.add('off');$('veil').inert=true;for(const i of ['tEnv','tCake','tPop','tRadio','tPhoto'])$(i).inert=false;$('mute').hidden=false;setTimeout(()=>rain(240),calm?0:500);setTimeout(()=>say('Нажимай на всё: торт, фото, радио, хлопушку'),3200)}));
}

// форма пламени нужна до сборки сцены
const allFlames=[];let flameG,flameM;
const fail=()=>window.gate.then(()=>{$('veil').textContent='Этот браузер не смог показать 3D. Открытка ждёт в обычном Chrome или Safari.';$('tEnv').remove();setTimeout(()=>{$('veil').style.opacity=.0;$('veil').style.pointerEvents='none';$('letter').showModal();$('close').remove()},2500)});
if(!T)fail();else{
  flameG=new T.LatheGeometry([[0,-.16],[.045,-.13],[.07,-.07],[.065,0],[.04,.09],[.016,.17],[0,.22]].map(p=>new T.Vector2(...p)),14);flameM=new T.MeshBasicMaterial({color:new T.Color('#ffd98a').multiplyScalar(1.6),toneMapped:false});
  // надпись на торте рисуется шрифтом, поэтому сначала ждём его (но не дольше 3 секунд)
  Promise.race([Promise.all([document.fonts.load('40px Lobster','Новым'),document.fonts.load('40px "Marck Script"','Новым')]),new Promise(r=>setTimeout(r,3000))]).catch(()=>{}).then(()=>{try{start()}catch(e){console.error(e);fail()}});
}
}
