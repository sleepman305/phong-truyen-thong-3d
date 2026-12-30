/** Phòng truyền thống 3D: chiếu ảnh 360 độ (kết xuất Blender) lên khối phòng, sa bàn vệ tinh thời gian thực, bay xuống từng đơn vị.
 *  Trục thế giới: Z lên trên, +Y là vách khánh tiết, đơn vị mét. Trên sa bàn: đông = -Y, bắc = +X. © by SirV */
import * as T from 'three';
import {TRANH,LOI,DV} from './du-lieu.js';
const $=i=>document.getElementById(i),TL=u=>(window.TEP&&window.TEP[u])||u;   // bản một tệp: TEP chứa dữ liệu nhúng
const dt=matchMedia('(pointer:coarse)').matches,V=(...a)=>new T.Vector3(...a),kep=(x,a,b)=>Math.min(b,Math.max(a,x)),em=t=>t*t*(3-2*t),tron=(a,b,t)=>a+(b-a)*t,ngu=ms=>new Promise(r=>setTimeout(r,ms));
const cv=$('c'),R=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});R.setPixelRatio(Math.min(devicePixelRatio,2));R.outputColorSpace=T.LinearSRGBColorSpace;R.autoClear=false;
const cam=new T.PerspectiveCamera(68,1,.03,60);cam.up.set(0,0,1);const nap=new T.TextureLoader(),AN=R.capabilities.getMaxAnisotropy();
/** Nạp ảnh thành kết cấu; pano không dùng mipmap để tránh vệt nối. */
const kc=(u,p)=>new Promise((ok,loi)=>nap.load(TL(u),t=>{t.colorSpace=T.NoColorSpace;if(p){t.generateMipmaps=false;t.minFilter=T.LinearFilter;t.wrapS=T.RepeatWrapping}else t.anisotropy=AN;ok(t)},0,loi));
const js=async u=>(await fetch(TL(u))).json(),bin=async u=>(await fetch(TL(u))).arrayBuffer();
let dem=0,tong=16;const buoc=t=>{dem++;$('tl').style.width=kep(dem/tong*100,0,100)+'%';if(t)$('ct').textContent=t};
const GLSL=`uniform sampler2D p0,p1;uniform vec3 c0,c1;uniform float t;varying vec3 w;
vec2 huong(vec3 d){d=normalize(d);return vec2(.5+atan(d.x,d.y)/6.2831853,.5+asin(clamp(d.z,-1.,1.))/3.14159265);}
vec3 nen(){vec3 a=texture2D(p0,huong(w-c0)).rgb;if(t<=0.)return a;return mix(a,texture2D(p1,huong(w-c1)).rgb,t);}`;
const VS=`varying vec3 w;varying vec2 u;void main(){u=uv;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}`;
const den=new T.DataTexture(new Uint8Array([0,0,0,255]),1,1);den.needsUpdate=true;
/** Một căn phòng: khối chiếu + các mặt tranh nét cao + danh sách điểm đứng. */
class Phong{
 constructor(k){this.k=k;this.s=new T.Scene();this.u={p0:{value:den},p1:{value:den},c0:{value:V()},c1:{value:V()},t:{value:0}};this.pano={};this.mang={};this.o=0}
 async nap(){
  const[j,b]=await Promise.all([js(`phong/${this.k}.json`),bin(`phong/${this.k}.bin`)]);this.diem=j.diem;const h=new Uint32Array(b,0,2),g=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(new Float32Array(b,8,h[0]*3),3));g.setIndex(new T.BufferAttribute(new Uint32Array(b,8+h[0]*12,h[1]),1));
  this.s.add(new T.Mesh(g,new T.ShaderMaterial({uniforms:this.u,side:T.DoubleSide,vertexShader:VS,fragmentShader:GLSL+'void main(){gl_FragColor=vec4(nen(),1.);}'})));
  for(const m of j.mang){const q=new T.BufferGeometry(),c=m.goc,n=V().subVectors(V(...c[1]),V(...c[0])).cross(V(0,0,1)).normalize().multiplyScalar(.004);
   q.setAttribute('position',new T.Float32BufferAttribute(c.flatMap(v=>[v[0]+n.x,v[1]+n.y,v[2]]),3));q.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));q.setIndex([0,1,2,0,2,3]);
   const o=new T.Mesh(q,new T.ShaderMaterial({uniforms:{...this.u,a:{value:den},tu:{value:m.ten=='tivi'||m.ten=='man'?1:0}},side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,vertexShader:VS,
    fragmentShader:GLSL+`uniform sampler2D a;uniform float tu;varying vec2 u;void main(){vec3 b=nen(),x=texture2D(a,u).rgb;vec3 l=pow(x,vec3(2.2))*min(pow(b,vec3(2.2))/.60,vec3(1.25));gl_FragColor=vec4(mix(pow(l,vec3(1./2.2)),x*.97+b*.05,tu),1.);}`}));
   o.userData={ten:m.ten,anh:m.anh};this.mang[m.ten]=o;this.s.add(o)}
  this.kq=V(...this.diem[0].vt);return this}
 async lay(i){return this.pano[i]??=await kc(`pano${dt?'-dt':''}/${this.k}-${i}.jpg`,1)}
 async dat(i){const p=await this.lay(i);this.o=i;this.u.p0.value=p;this.u.c0.value.set(...this.diem[i].vt);this.u.t.value=0;cam.position.set(...this.diem[i].vt);nhinVe(V(...this.diem[i].nhin))}
}
let yaw=0,pit=0,vy=0,vp=0,fov=68,fovD=68;const vh=()=>innerWidth<innerHeight?82:64;
/** Góc nhìn: yaw 0 là hướng +Y, tăng theo chiều kim đồng hồ. */
const gocToi=(p,tu=cam.position)=>{const d=V().subVectors(p,tu);return[Math.atan2(d.x,d.y),Math.atan2(d.z,Math.hypot(d.x,d.y))]};
const nhinVe=p=>{[yaw,pit]=gocToi(p);vy=vp=0};const huongCam=()=>V(Math.sin(yaw)*Math.cos(pit),Math.cos(yaw)*Math.cos(pit),Math.sin(pit));
let P,chinh,dvi,che='phong',ban=false,luot=0,dvHT=null;
/** Đi từ điểm đang đứng sang điểm i: hoà hai ảnh 360 trong khi máy quay di chuyển thật trong khối phòng. */
async function di(i,nhin,ms){
 if(ban||che!='phong')return;if(i==P.o){if(nhin)await quayToi(nhin);return}ban=true;window.__cho=1;const p=await P.lay(i);window.__cho=0;const a=cam.position.clone(),b=V(...P.diem[i].vt),y0=yaw,q0=pit;let[y1,q1]=gocToi(nhin||V(...P.diem[i].nhin),b);y1=y0+((y1-y0+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;
 P.u.p1.value=p;P.u.c1.value.copy(b);const L=a.distanceTo(b),D=ms||kep(900+L*260,1100,2600);
 // vòng qua vách màn hình, sa bàn: đi theo điểm trung gian ở lối bên
 const qua=[];if(P.k=='phong'){const A=a.y<-3.4,B=b.y<-3.4,s=(a.x+b.x)<0?-1:1;if(A!=B){qua.push(V(s*3.6,A?-5.3:-2.2,1.65),V(s*3.6,A?-2.2:-5.3,1.65))}else if(!A&&Math.abs(a.x-b.x)>4&&Math.min(a.y,b.y)<1.4)qua.push(V(0,2.4,1.7))}
 const c=new T.CatmullRomCurve3([a,...qua,b],false,'centripetal');
 await chay(D*(qua.length?1.35:1),k=>{const e=em(k);c.getPointAt(e,cam.position);P.u.t.value=em(kep((k-.12)/.76,0,1));yaw=tron(y0,y1,e);pit=tron(q0,q1,e)});
 P.u.p0.value=p;P.u.c0.value.copy(b);P.u.t.value=0;cam.position.copy(b);P.o=i;ban=false;veMuc();if(P.k=='phong')napTruoc()}
const chay=(ms,f)=>new Promise(r=>{const t0=performance.now();const g=()=>{const k=Math.min(1,(performance.now()-t0)/ms);f(k);k<1?viec.push(g):r()};viec.push(g)});let viec=[];
async function quayToi(p,ms=900){let[a,b]=gocToi(p);const y0=yaw,q0=pit;a=y0+((a-y0+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;await chay(ms,k=>{yaw=tron(y0,a,em(k));pit=tron(q0,b,em(k))})}
const napTruoc=()=>{const c=V(...P.diem[P.o].vt);P.diem.map((d,i)=>[c.distanceTo(V(...d.vt)),i]).sort((a,b)=>a[0]-b[0]).forEach((x,n)=>{if(n>0&&n<4)P.lay(x[1]);else if(dt&&n>4&&P.pano[x[1]]){P.pano[x[1]].dispose();delete P.pano[x[1]]}})};
/* ---------- Địa hình ---------- */
const KM=37376;let LOP;   // chu vi Trái Đất tại vĩ tuyến 21,15 (km) theo phép chiếu Mercator
/** Đọc ảnh độ cao (R cao byte, G thấp byte, mét x 8) thành mảng mét. */
async function doCao(u){const im=await new Promise((r,l)=>{const i=new Image;i.onload=()=>r(i);i.onerror=l;i.src=TL(u)}),c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);const d=x.getImageData(0,0,im.width,im.height).data,h=new Float32Array(im.width*im.height);for(let i=0;i<h.length;i++)h[i]=(d[i*4]*256+d[i*4+1])/8;return{n:im.width,h}}
/** Nội suy độ cao tại (a,b) trong [0,1], b tính từ phía bắc. */
function layCao(D,a,b){const n=D.n,x=kep(a*n-.5,0,n-1.001),y=kep(b*n-.5,0,n-1.001),i=x|0,j=y|0,f=x-i,g=y-j,h=D.h,k=j*n+i;return(h[k]*(1-f)+h[k+1]*f)*(1-g)+(h[k+n]*(1-f)+h[k+n+1]*f)*g}
const NANG=V(-.55,.55,.62).normalize();let caoTinh,texTinh,texSB,texRanh,saban,ghim=[];
/** Sa bàn sống: địa hình thật phóng đứng, viền tỉnh phát sáng nhẹ, vòng nhấp nháy ở đơn vị. */
function dungSaBan(){
 const n=dt?320:520,g=new T.BufferGeometry(),W=3.6,cx=0,cy=-1.1,tl=W/(.0051*KM*1000)*6.5,p=[],u=[],no=[],id=[],H=(a,b)=>layCao(caoTinh,a,b),b0=.18,b1=.82; // b: chỉ dải bắc nam nằm trong khung bàn
 for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const a=i/n,b=b0+(b1-b0)*j/n,e=1/700;p.push(cx+(.5-b)*W,cy-(a-.5)*W,.797+H(a,b)*tl);u.push(a,1-b);const dE=(H(a+e,b)-H(a-e,b))*tl/(2*e*W),dN=(H(a,b-e)-H(a,b+e))*tl/(2*e*W),l=Math.hypot(dE,dN,1);no.push(-dN/l,dE/l,1/l)}
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const k=j*(n+1)+i;id.push(k,k+1,k+n+2,k,k+n+2,k+n+1)}
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setAttribute('normal',new T.Float32BufferAttribute(no,3));g.setIndex(id);
 const vt=Object.entries(DV).map(([k])=>{const l=LOP[k+'-1'],a=(l.x-LOP.tinh.x)/.0051+.5,b=(l.y-LOP.tinh.y)/.0051+.5;return{k,a,b,p:V(cx+(.5-b)*W,cy-(a-.5)*W,.797+H(a,b)*tl)}});
 saban=new T.Mesh(g,new T.ShaderMaterial({side:T.DoubleSide,uniforms:{m:{value:texSB},r:{value:texRanh},g:{value:0},cn:{value:-1},d:{value:vt.map(v=>new T.Vector2(v.a,1-v.b))}},vertexShader:`varying vec2 u;varying vec3 w,n;void main(){u=uv;n=normal;w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform sampler2D m,r;uniform float g,cn;uniform vec2 d[${vt.length}];varying vec2 u;varying vec3 w,n;void main(){if(abs(w.x)>1.13||w.y<-2.975||w.y>.775||(w.y>.40&&abs(w.x)>1.13-(w.y-.40)*.987))discard;
  vec3 c=texture2D(m,u).rgb,q=texture2D(r,u).rgb;vec3 N=normalize(n);float s=clamp(dot(N,vec3(${NANG.x},${NANG.y},${NANG.z}))*1.25+.10,.0,1.6);float nuoc=step(.999,N.z)*step(c.r+.06,c.b);
  float ng=(1.-q.r)*(1.-nuoc);c=mix(c,vec3(.60,.56,.49)*(.75+.5*c.g),ng*.62);c*=mix(mix(.42+.80*s,.72+.36*s,ng),1.04,nuoc);vec3 e=normalize(cameraPosition-w);c+=nuoc*vec3(.55,.62,.7)*pow(max(dot(reflect(-e,vec3(sin(u.x*900.+g)*.02,cos(u.y*800.-g)*.02,1.)),vec3(0.,.25,.97)),0.),60.)*.12;
  c+=vec3(1.,.80,.36)*(q.g*.55+q.b*(.12+.06*sin(g*1.6)));for(int i=0;i<${vt.length};i++){float l=distance(u,d[i])*190.6,f=fract(g*.45+float(i)*.13);c=mix(c,vec3(1.,.86,.45),smoothstep(.55,.0,abs(l-f*5.5))*(1.-f)*.9);}gl_FragColor=vec4(min(c,1.),1.);}`}));
 chinh.s.add(saban);
 for(const v of vt){const c=new T.Group,vang=new T.MeshBasicMaterial({color:0xe9bd62}),do_=new T.MeshBasicMaterial({color:0xd3141c,side:T.DoubleSide});const cot=new T.Mesh(new T.CylinderGeometry(.0028,.0028,.12,10),vang);cot.rotation.x=Math.PI/2;cot.position.z=.06;const la=new T.Mesh(new T.PlaneGeometry(.062,.04,10,1),do_);la.rotation.x=Math.PI/2;la.position.set(.034,0,.098);const de=new T.Mesh(new T.SphereGeometry(.0065,14,10),vang);de.position.z=.121;c.add(cot,la,de);c.position.copy(v.p);c.rotation.z=2.4;chinh.s.add(c);
  const h=document.createElement('button');h.className='nhan';h.textContent=DV[v.k].ngan;h.onclick=()=>bayToi(v.k);const i=document.createElement('i');i.className='day';$('nhans').prepend(i);$('nhans').append(h);v.i=i;ghim.push({...v,la,h})}
}
/* ---------- Bay từ vệ tinh ---------- */
let SB,sB,camB=new T.PerspectiveCamera(58,1,.01,9000);camB.up.set(0,0,1);
/** Dựng cảnh bay cho một đơn vị: ba tầng lưới lồng nhau, ảnh chọn lớp mịn nhất còn phủ, mép hoà dần. */
async function dungBay(k){
 const L=LOP[k+'-1'],c0=new T.Vector2(L.x,L.y),ten=['xa','vung','tinh',k+'-1',k+'-2',k+'-3'];
 const[tx,cao]=await Promise.all([Promise.all(ten.map(n=>n=='tinh'?texTinh:SB?.chung?.[n]||kc(`ve-tinh/${n}.jpg`))),doCao(`ve-tinh/${k}-cao.png`)]);
 if(SB)SB.bo();const chung={xa:tx[0],vung:tx[1]},s=new T.Scene,hop=ten.map(n=>{const l=LOP[n];return new T.Vector4((l.x-c0.x)*KM,-(l.y-c0.y)*KM,l.nua*KM,0)});
 const U={cam:{value:V()},cao:{value:1},g:{value:0}};tx.forEach((t,i)=>{U['l'+i]={value:t};U['h'+i]={value:hop[i]}});
 const FS=`uniform sampler2D l0,l1,l2,l3,l4,l5;uniform vec4 h0,h1,h2,h3,h4,h5;uniform vec3 cam;uniform float cao;varying vec3 w,n;varying vec2 k;varying float k3;uniform vec4 lo;
 vec4 lop(sampler2D s,vec4 h,float f){vec2 q=(k-h.xy)/h.z;float e=max(abs(q.x),abs(q.y));vec3 c=texture2D(s,q*.5+.5).rgb;return vec4(c,1.-smoothstep(1.-f,1.-.004,e));}
 vec3 sang(vec3 c,float a){return pow(min(c*a,1.),vec3(.86));}
 void main(){if(lo.z>0.&&max(abs(k.x-lo.x),abs(k.y-lo.y))<lo.z)discard;vec3 c=sang(lop(l0,h0,.1).rgb,1.5);vec4 a=lop(l1,h1,.25);c=mix(c,sang(a.rgb,1.55),a.a);a=lop(l2,h2,.2);c=mix(c,sang(a.rgb,1.6),a.a);
 a=lop(l3,h3,.35);a.a*=1.-smoothstep(9.,30.,cao);c=mix(c,a.rgb*1.06,a.a);a=lop(l4,h4,.4);a.a*=1.-smoothstep(5.,13.,cao);c=mix(c,a.rgb*1.06,a.a);a=lop(l5,h5,.4);a.a*=1.-smoothstep(2.5,6.,cao);c=mix(c,a.rgb*1.04,a.a);
 if(lo.z<=0.&&k3>-1.){vec3 b=sang(lop(l2,h2,.2).rgb,1.6);float y=dot(c,vec3(.3,.5,.2)),nuoc=(1.-smoothstep(.0008,.004,k3))*(1.-smoothstep(.36,.52,y))*step(c.r,c.g+.015);c=mix(c,b*.55+vec3(.02,.11,.13)+(c-b)*.18,nuoc*.72);}
 float s=clamp(dot(normalize(n),vec3(${NANG.x},${NANG.y},${NANG.z}))*1.15+.32,.25,1.35);c*=mix(1.,s,.75);float d=distance(w,cam);float m=1.-exp(-max(0.,d-cao*1.4)/(cao*5.+14.));c=mix(c,mix(vec3(.66,.79,.93),vec3(.33,.55,.88),smoothstep(5.,160.,cao)),clamp(m,0.,.88));gl_FragColor=vec4(c,1.);}`;
 const VSB=`uniform vec3 cam;varying vec3 w,n;varying vec2 k;varying float k3;void main(){k3=position.z;n=normal;k=position.xy;w=position;vec2 q=w.xy-cam.xy;w.z-=dot(q,q)/12742.;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
 const vtl=1.5,bo=[],tinh=(X,Y)=>{const h=hop[2];return layCao(caoTinh,(X-h.x)/h.z*.5+.5,.5-(Y-h.y)/h.z*.5)*vtl/1000},c2=hop[3].z,bien=(e)=>em(kep((1-e)/.12,0,1));
 const dv=(X,Y)=>{const a=X/c2,b=Y/c2,f=bien(Math.max(Math.abs(a),Math.abs(b)));return tron(tinh(X,Y),layCao(cao,a*.5+.5,.5-b*.5)*vtl/1000,f)},ti=(X,Y)=>{const h=hop[2];return tinh(X,Y)*bien(Math.max(Math.abs(X-h.x),Math.abs(Y-h.y))/h.z)};
 const luoi=(h,n,f,lo,hp)=>{const p=[],no=[],id=[],b=h.z*2/n;for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const X=h.x-h.z+i*b,Y=h.y-h.z+j*b,e=b;p.push(X,Y,f?f(X,Y):-.002);if(f){const a=(f(X+e,Y)-f(X-e,Y))/(2*e),q=(f(X,Y+e)-f(X,Y-e))/(2*e),l=Math.hypot(a,q,1);no.push(-a/l,-q/l,1/l)}else no.push(0,0,1)}
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const k=j*(n+1)+i;id.push(k,k+1,k+n+2,k,k+n+2,k+n+1)}const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(no,3));g.setIndex(id);const m=new T.ShaderMaterial({uniforms:{...U,lo:{value:lo||new T.Vector4()}},vertexShader:VSB,fragmentShader:FS});const o=new T.Mesh(g,m);o.frustumCulled=false;s.add(o);bo.push(g,m)};
 luoi(hop[0],160,null,hop[2]);luoi(hop[2],dt?300:440,ti,hop[3]);luoi(hop[3],dt?200:300,dv);
 // mây mỏng ở 7 km và bầu trời có khí quyển, sao
 const may=new T.Mesh(new T.PlaneGeometry(700,700,40,40),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:U,vertexShader:`uniform vec3 cam;varying vec3 w;void main(){w=position+vec3(0.,0.,7.);vec2 q=w.xy-cam.xy;w.z-=dot(q,q)/12742.;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
  fragmentShader:`uniform vec3 cam;uniform float g,cao;varying vec3 w;float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*1.7);}float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float F(vec2 p){float s=0.,a=.5;for(int i=0;i<6;i++){s+=a*N(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.;a*=.5;}return s;}void main(){vec2 p=w.xy*.045+g*.004;float f=F(p+F(p*.7)*1.6),a=smoothstep(.52,.80,f);float d=distance(w,cam);a*=smoothstep(1.2,7.,d)*(1.-smoothstep(230.,340.,length(w.xy)));gl_FragColor=vec4(vec3(.93+.07*f),a*.82);}`}));may.frustumCulled=false;s.add(may);bo.push(may.geometry,may.material);
 const troi=new T.Mesh(new T.SphereGeometry(1,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,depthTest:false,uniforms:U,vertexShader:`varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position.z=gl_Position.w*.9999;}`,
  fragmentShader:`uniform float cao;varying vec3 d;float h(vec3 p){return fract(sin(dot(p,vec3(12.99,78.23,37.7)))*43758.5);}void main(){vec3 v=normalize(d);float H=6371.+cao,b=-H*v.z,m=b>0.?length(vec3(0.,0.,H)+v*b)-6371.:cao;m=max(m,0.);float z=smoothstep(12.,120.,cao);
  vec3 thap=mix(vec3(.72,.83,.94),vec3(.20,.42,.78),smoothstep(0.,.6,v.z));vec3 q=vec3(.30,.56,1.)*exp(-m/38.)*1.1+vec3(.75,.88,1.)*exp(-m/9.)*.7;vec3 c=mix(thap,q,z);vec3 p=floor(v*260.);float s=step(.9975,h(p));c+=z*s*h(p+3.)*vec3(.9)*(1.-exp(-m/60.))*(1.-smoothstep(.1,.5,length(fract(v*260.)-.5)));gl_FragColor=vec4(min(c,1.),1.);}`}));troi.renderOrder=-1;troi.frustumCulled=false;s.add(troi);bo.push(troi.geometry,troi.material);
 SB={k,s,U,hop,chung,may,dat:dv(0,0),bo(){bo.forEach(b=>b.dispose());tx.slice(3).forEach(t=>t.dispose())}};return SB}
let boQua=null;const mau=(o,m)=>{$('mau').style.background=m||'#fff';$('mau').style.opacity=o};
const soKm=h=>h>=10?Math.round(h).toLocaleString('vi-VN')+' km':h>=1?h.toFixed(1).replace('.',',')+' km':Math.round(h*100)*10+' m';
/** Bấm đơn vị: máy quay lên trên sa bàn → đổi sang địa hình cùng góc nhìn → vọt lên 400 km → lượn xuống → ảnh thật trụ sở → phòng đơn vị. */
async function bayToi(k){
 if(ban||che!='phong')return;const v=ghim.find(x=>x.k==k),d=DV[k];if(P!=chinh)return;if(![2,3,4,7].includes(P.o))await di(3);else if(tuDan&&P.o!=3)await di(3);ban=true;luot++;document.body.classList.add('bay');$('bt').textContent=d.ten;$('bd').textContent='';$('loi').style.opacity=0;
 const dung=dungBay(k),nap2=chuanBi(k),a=cam.position.clone(),kM=.0051*KM/3.6,h0=.36,q0=quat(a,huongCam(),V(0,0,1)),dich=v.p.clone().add(V(-.004,0,h0)),q1=quat(dich,V(0,0,-1),V(1,0,0)),f0=cam.fov;che='bay-ban';
 await chay(2300,t=>{const e=em(t);cam.position.lerpVectors(a,dich,e);cam.position.z+=Math.sin(e*Math.PI)*.22;cam.quaternion.slerpQuaternions(q0,q1,em(kep(t*1.15,0,1)));cam.fov=tron(f0,58,e);cam.updateProjectionMatrix()});
 window.__cho=1;await dung;window.__cho=0;SB.U.g.value=0;$('bay').style.opacity=1;let huy=false;$('bo').style.display='block';boQua=()=>huy=true;
 // tư thế theo thời gian: độ cao nội suy theo lôga, nghiêng dần để thấy đường cong Trái Đất rồi hạ thấp
 const h1=h0*kM,h2=400,h3=.42,log=(a,b,t)=>Math.exp(tron(Math.log(a),Math.log(b),t)),tu=t=>{let h,ng,hg;if(t<.34){const e=em(t/.34);h=log(h1,h2,e);ng=tron(.0,58,em(kep(t/.34*1.1-.1,0,1)));hg=tron(0,-14,e)}else{const x=(t-.34)/.66,e=1-Math.pow(1-x,1.9)*(1-.0*x),z=x*x*(3-2*x)*.55+e*.45;h=log(h2,h3,z);ng=x<.6?tron(58,30,em(x/.6)):tron(30,60,em((x-.6)/.4));hg=tron(-14,38,em(x))}return[h,ng*Math.PI/180,hg*Math.PI/180]};
 const ve=t=>{const[h,n,g]=tu(t),r=h*Math.tan(n);camB.position.set(-Math.sin(g)*r,-Math.cos(g)*r,SB.dat+h);const huong=V(-camB.position.x,-camB.position.y,-h).normalize(),len=V(Math.sin(g),Math.cos(g),0);camB.quaternion.copy(quat(camB.position,huong,n<.02?len:V(Math.sin(g)*Math.cos(n),Math.cos(g)*Math.cos(n),Math.sin(n))));camB.near=h*.12;camB.far=h*60+4200;camB.updateProjectionMatrix();SB.U.cam.value.copy(camB.position);SB.U.cao.value=h;$('bd').textContent='Độ cao '+soKm(h);$('dich').style.opacity=h<45?1:0};
 window.__bay=t=>{window.__giu=t;ve(t)};window.__giu=null;ve(0);che='bay';mau(.85);chay(700,t=>mau(.85*(1-em(t))));
 await chay(12500,t=>{if(window.__giu==null)ve(huy?1:t);SB.U.g.value+=.016});
 // chuyển sang ảnh thật của trụ sở, rồi vào phòng
 const im=document.createElement('img');im.src=TL(`don-vi/${d.khoa||k}-man.jpg`);im.style.cssText='position:fixed;inset:0;width:100%;height:100%;object-fit:cover;z-index:5;opacity:0;transform-origin:50% 62%';document.body.append(im);await im.decode().catch(()=>0);$('bd').textContent=d.loai;$('dich').style.opacity=0;
 await chay(huy?500:3200,t=>{im.style.opacity=em(kep(t*3.2,0,1));im.style.transform=`scale(${1.02+.22*t*t})`});window.__cho=1;await nap2;window.__cho=0;await chay(500,t=>mau(em(t),'#fff3dc'));im.remove();
 P=dvi;dvHT=k;await P.dat(0);cam.fov=fov=vh();che='phong';$('bay').style.opacity=0;$('bo').style.display='none';document.body.classList.remove('bay');$('nve').hidden=false;ban=false;veMuc();await chay(900,t=>mau(1-em(t),'#fff3dc'));document.title=d.ten+' · by SirV'}
/** Hướng nhìn + trục lên thành quaternion máy quay. */
function quat(p,h,len){const m=new T.Matrix4().lookAt(V(0,0,0),h,len);return new T.Quaternion().setFromRotationMatrix(m)}
/* ---------- Phòng đơn vị ---------- */
const anhJS=u=>new Promise((r,l)=>{const i=new Image;i.onload=()=>r(i);i.onerror=l;i.src=TL(u)});
const veCanvas=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.NoColorSpace;t.anisotropy=AN;return t};
const goi=(x,s,w)=>{const o=[];let d='';for(const c of s.split(' ')){if(x.measureText(d+' '+c).width>w&&d){o.push(d);d=c}else d=d?d+' '+c:c}o.push(d);return o};
const GE='Cambria,"Times New Roman",serif',SA='"Segoe UI",system-ui,sans-serif';let logo;
async function chuanBi(k){
 const d=DV[k],q=d.khoa||k,[man,...a]=await Promise.all(['man',0,1,2,3,4,5].map(i=>anhJS(`don-vi/${q}-${i=='man'?i:'a'+i}.jpg`))),dat=(n,t)=>{const u=dvi.mang[n].material.uniforms.a;if(u.value!=den)u.value.dispose();u.value=t;dvi.mang[n].userData.cv=t.image};
 dat('man',veCanvas(1920,1076,(x,w,h)=>{x.drawImage(man,0,0,w,h);const g=x.createLinearGradient(0,h-300,0,h);g.addColorStop(0,'rgba(20,6,3,0)');g.addColorStop(1,'rgba(20,6,3,.88)');x.fillStyle=g;x.fillRect(0,h-300,w,300);x.textAlign='center';x.fillStyle='#f6d796';let c=78;do x.font=`600 ${c}px ${GE}`;while(x.measureText(d.ten).width>w-160&&--c);x.fillText(d.ten,w/2,h-92);x.fillStyle='#fff3dc';x.font=`400 36px ${SA}`;x.fillText(d.loai,w/2,h-38)}));
 dat('tt',veCanvas(1920,1040,(x,w,h)=>{x.fillStyle='#f7efe0';x.fillRect(0,0,w,h);x.fillStyle='#a3161a';x.fillRect(0,0,w,190);x.drawImage(logo,46,24,142,142);x.fillStyle='#fbe2ae';x.textBaseline='middle';let c=66;do x.font=`600 ${c}px ${GE}`;while(x.measureText(d.ten).width>w-290&&--c);x.fillText(d.ten,226,98);x.textBaseline='alphabetic';x.fillStyle='#3a1a12';x.font=`400 42px ${SA}`;let y=276;for(const l of goi(x,d.mota,w-130)){x.fillText(l,64,y);y+=58}y+=36;for(const[a,b]of d.o){x.strokeStyle='#d9c39a';x.lineWidth=2;x.beginPath();x.moveTo(64,y-14);x.lineTo(w-64,y-14);x.stroke();x.font=`400 36px ${SA}`;x.fillStyle='#8a5a3a';x.fillText(a,64,y+52);x.font=`600 44px ${SA}`;x.fillStyle='#5d0f10';const ls=goi(x,b,700);ls.forEach((l,i)=>x.fillText(l,620,y+54+i*54));y+=104+(ls.length-1)*54}
  // bản đồ vị trí nhỏ, chấm đỏ là đơn vị
  const I=texSB.image,S=I.width,a0=.03,a1=.93,b0=.17,b1=.76,mw=440,mh=mw*(b1-b0)/(a1-a0),mx=w-64-mw,my=h-60-mh,l=LOP[k+'-1'],px=mx+((l.x-LOP.tinh.x)/.0051+.5-a0)/(a1-a0)*mw,py=my+((l.y-LOP.tinh.y)/.0051+.5-b0)/(b1-b0)*mh;x.drawImage(I,a0*S,b0*S,(a1-a0)*S,(b1-b0)*S,mx,my,mw,mh);x.strokeStyle='#a3161a';x.lineWidth=5;x.strokeRect(mx,my,mw,mh);x.beginPath();x.arc(px,py,13,0,7);x.fillStyle='#e0141c';x.fill();x.strokeStyle='#fff';x.lineWidth=5;x.stroke()}));
 a.forEach((im,i)=>dat('a'+i,veCanvas(1136,800,(x,w,h)=>{x.drawImage(im,0,0,w,h);x.fillStyle='rgba(40,12,7,.86)';x.fillRect(0,h-82,w,82);x.fillStyle='#fbe2ae';x.textAlign='center';let c=38;do x.font=`600 ${c}px ${SA}`;while(x.measureText(d.anh[i]).width>w-60&&--c);x.fillText(d.anh[i],w/2,h-28)})));
 a.forEach((im,i)=>dvi.mang['a'+i].userData.ten2=d.anh[i]);dvi.mang.man.userData.ten2=dvi.mang.tt.userData.ten2=d.ten;await dungBan(k);await Promise.all([0,1,2].map(i=>dvi.lay(i)))}
let ban3d;
/** Địa hình tròn của đơn vị đặt trên bàn giữa phòng: bán kính 4,5 km quanh trụ sở. */
async function dungBan(k){const[t1,t2,c]=await Promise.all([kc(`ve-tinh/${k}-1.jpg`),kc(`ve-tinh/${k}-2.jpg`),doCao(`ve-tinh/${k}-cao.png`)]);if(ban3d){dvi.s.remove(ban3d);ban3d.material.uniforms.m.value.dispose();ban3d.material.uniforms.m2.value.dispose();ban3d.geometry.dispose()}
 const n=260,r=.84,tl=.23,p=[],u=[],no=[],id=[],km=9.718,s=r/(km*2*tl)/1000*1.8,H=(a,b)=>layCao(c,a,b);let nho=1e9;for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const X=(i/n*2-1),Y=(j/n*2-1),a=.5+X*tl,b=.5-Y*tl,h=H(a,b);nho=Math.min(nho,h);const e=.003,dx=(H(a+e,b)-H(a-e,b))/(4*e*km*1000)*1.8,dy=(H(a,b-e)-H(a,b+e))/(4*e*km*1000)*1.8,l=Math.hypot(dx,dy,1);p.push(X*r,Y*r,h*s);u.push(a,1-b);no.push(-dx/l,-dy/l,1/l)}
 for(let i=2;i<p.length;i+=3)p[i]=.808+p[i]-nho*s;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const k=j*(n+1)+i;id.push(k,k+1,k+n+2,k,k+n+2,k+n+1)}const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setAttribute('normal',new T.Float32BufferAttribute(no,3));g.setIndex(id);
 ban3d=new T.Mesh(g,new T.ShaderMaterial({side:T.DoubleSide,uniforms:{m:{value:t1},m2:{value:t2},g:{value:0}},vertexShader:`varying vec2 u,q;varying vec3 n;void main(){u=uv;n=normal;q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform sampler2D m,m2;uniform float g;varying vec2 u,q;varying vec3 n;void main(){float d=length(q);if(d>.838)discard;vec3 c=texture2D(m,u).rgb;vec2 k=(u-.5)*(.00026/.00006)+.5;float e=max(abs(k.x-.5),abs(k.y-.5))*2.;c=mix(c,texture2D(m2,k).rgb,1.-smoothstep(.7,.99,e));c*=.45+.75*clamp(dot(normalize(n),vec3(${NANG.x},${NANG.y},${NANG.z}))*1.2+.1,0.,1.4);float f=fract(g*.4);c=mix(c,vec3(1.,.82,.36),smoothstep(.006,0.,abs(d-f*.16))*(1.-f));c=mix(c,vec3(.93,.70,.32),smoothstep(.826,.832,d));gl_FragColor=vec4(min(c*1.12,1.),1.);}`}));ban3d.position.set(0,.55,0);dvi.s.add(ban3d)}
async function vePhong(){if(ban||P==chinh)return;ban=true;await chay(420,t=>mau(em(t),'#1a0805'));P=chinh;dvHT=null;await P.dat(3);$('nve').hidden=true;ban=false;veMuc();document.title='Phòng truyền thống Hải quan khu vực VIII · by SirV';await chay(600,t=>mau(1-em(t),'#1a0805'))}
/* ---------- Giao diện ---------- */
let tLoi;function veMuc(){const n=$('dm');n.innerHTML='';P.diem.forEach((d,i)=>{const b=document.createElement('button');b.textContent=d.ten;if(i==P.o)b.className='on';b.onclick=()=>{dungDan();di(i)};n.append(b)});const on=n.querySelector('.on');if(on)n.scrollTo({left:on.offsetLeft-innerWidth/2+on.offsetWidth/2,behavior:'smooth'});
 $('loi').textContent=P==chinh?LOI[P.o]:P.o==0?DV[dvHT].ten:P.o==1?'Ảnh tư liệu của đơn vị. Bấm vào ảnh để xem lớn.':'Thông tin và địa bàn quản lý của đơn vị.';$('loi').style.opacity=1;clearTimeout(tLoi);tLoi=setTimeout(()=>$('loi').style.opacity=0,6500)}
let tuDan=0;const dungDan=()=>{tuDan++;tuDan=0;$('ntd').setAttribute('aria-pressed','false')};let dan=0;
/** Tự dẫn một vòng: đi hết các điểm, ghé hai bên sa bàn; người xem chạm vào là dừng. */
async function tuDanDi(){const m=++dan;tuDan=1;$('ntd').setAttribute('aria-pressed','true');const con=()=>tuDan&&m==dan;if(P!=chinh)await vePhong();for(const i of[0,1,2,3,4,5,6,7,8]){if(!con())return;await di(i);if(!con())return;const y=yaw;await chay(5200,t=>{if(con())yaw=y+Math.sin(t*Math.PI*2)*.30})}if(con()){await di(3);dungDan();bayToi('truso')}}
$('ntd').onclick=()=>tuDan?dungDan():tuDanDi();$('nve').onclick=vePhong;$('bo').onclick=()=>boQua&&boQua();$('nng').onclick=()=>$('nguon').style.display='block';$('ndong').onclick=()=>$('nguon').style.display='none';$('ntm').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.();
// xem kỹ một mảng tranh: phóng, kéo bằng chuột hoặc hai ngón
const X={s:1,x:0,y:0};const xv=()=>$('xi').style.transform=`translate(${X.x}px,${X.y}px) scale(${X.s})`;
async function xemTo(o){const i=$('xi');i.src=o.userData.cv?o.userData.cv.toDataURL('image/jpeg',.9):TL('tranh/'+(dt?o.userData.anh:o.userData.anh.replace('.jpg','-to.jpg')));$('xt').textContent=o.userData.ten2||TRANH[o.userData.anh]||'';$('xem').style.display='block';await i.decode().catch(()=>0);const s=Math.min(innerWidth/i.naturalWidth,(innerHeight-60)/i.naturalHeight)*.96;Object.assign(X,{s,x:(innerWidth-i.naturalWidth*s)/2,y:(innerHeight-40-i.naturalHeight*s)/2});xv()}
const phong_=(f,x,y)=>{const n=kep(X.s*f,.05,6);X.x=x-(x-X.x)*n/X.s;X.y=y-(y-X.y)*n/X.s;X.s=n;xv()};$('xdong').onclick=()=>$('xem').style.display='none';$('xem').addEventListener('wheel',e=>{e.preventDefault();phong_(Math.exp(-e.deltaY*.0015),e.clientX,e.clientY)},{passive:false});
{const n=new Map;let kc0=0;const x=$('xem');x.addEventListener('pointerdown',e=>{if(e.target.id=='xdong')return;n.set(e.pointerId,e);x.setPointerCapture(e.pointerId)});x.addEventListener('pointermove',e=>{const o=n.get(e.pointerId);if(!o)return;if(n.size==1){X.x+=e.clientX-o.clientX;X.y+=e.clientY-o.clientY;xv()}n.set(e.pointerId,e);if(n.size==2){const[a,b]=[...n.values()],k=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);if(kc0)phong_(k/kc0,(a.clientX+b.clientX)/2,(a.clientY+b.clientY)/2);kc0=k}});for(const s of['pointerup','pointercancel'])x.addEventListener(s,e=>{n.delete(e.pointerId);kc0=0})}
const tia=new T.Raycaster,chuot=new T.Vector2;
/** Tìm thứ nằm dưới con trỏ: cờ đơn vị, mảng tranh, hoặc sàn để bước tới. */
function trung(e){chuot.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);tia.setFromCamera(chuot,cam);const kh=tia.intersectObject(P.s.children[0])[0]?.distance??1e9;if(P==chinh){const s=tia.intersectObject(saban)[0];if(s&&s.distance<kh+.08&&trongBan(s.point)){let g=null,m=.16;for(const v of ghim){const d=v.p.distanceTo(s.point);if(d<m){m=d;g=v}}return{loai:'ban',g}}}
 const q=tia.intersectObjects(Object.values(P.mang)).find(x=>x.distance<kh+.05);if(q)return{loai:'tranh',o:q.object,p:q.point};const s=tia.intersectObject(P.s.children[0])[0];return s?{loai:'di',p:s.point}:null}
const trongBan=p=>Math.abs(p.x)<1.13&&p.y>-2.975&&p.y<.775;
{const n=new Map;let di_=0,t0=0,kc0=0;cv.addEventListener('pointerdown',e=>{n.set(e.pointerId,e);cv.setPointerCapture(e.pointerId);di_=0;t0=performance.now();vy=vp=0;cv.classList.add('nam');if(tuDan)dungDan()});
 let tH=0;cv.addEventListener('pointermove',e=>{const o=n.get(e.pointerId);if(!o){if(!dt&&!ban&&che=='phong'&&performance.now()-tH>90){tH=performance.now();const q=trung(e);cv.classList.toggle('tro',!!q&&(q.loai=='tranh'&&q.o.userData.ten!='tivi'||!!q.g))}return}const dx=e.clientX-o.clientX,dy=e.clientY-o.clientY;n.set(e.pointerId,e);di_+=Math.abs(dx)+Math.abs(dy);if(ban||che!='phong')return;
  if(n.size==2){const[a,b]=[...n.values()],k=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);if(kc0)fovD=kep(fovD*kc0/k,24,88);kc0=k;return}const s=cam.fov*Math.PI/180/innerHeight;vy=-dx*s;vp=dy*s;yaw+=vy;pit=kep(pit+vp,-1.35,1.35)});
 for(const s of['pointerup','pointercancel'])cv.addEventListener(s,async e=>{const o=n.delete(e.pointerId);kc0=0;if(!n.size)cv.classList.remove('nam');if(!o||s!='pointerup'||di_>9||performance.now()-t0>500||ban||che!='phong')return;const q=trung(e);if(!q)return;if(q.loai=='ban'){if(q.g)bayToi(q.g.k);else if(P.o!=3)di(3);return}
  if(q.loai=='tranh'){if(q.o.userData.ten=='tivi')return di(3);const b=gan(q.p);if(b!=P.o&&cam.position.distanceTo(q.p)>4.6)return di(b,tam(q.o));return xemTo(q.o)}di(gan(q.p),V().copy(q.p).lerp(cam.position,.0).setZ(1.7))});
 cv.addEventListener('wheel',e=>{e.preventDefault();fovD=kep(fovD+e.deltaY*.03,24,88)},{passive:false})}
const tam=o=>{o.geometry.computeBoundingBox();return o.geometry.boundingBox.getCenter(V())},gan=p=>P.diem.map((d,i)=>[Math.hypot(d.vt[0]-p.x,d.vt[1]-p.y)+(P.k=='phong'&&(d.vt[1]<-3.4)!=(p.y<-3.6)?9:0),i]).sort((a,b)=>a[0]-b[0])[0][1];
addEventListener('keydown',e=>{if(e.key=='Escape'){$('xem').style.display='none';$('nguon').style.display='none';if(P==dvi&&!ban)vePhong()}if(che!='phong'||ban)return;if(e.key=='ArrowLeft')yaw-=.12;if(e.key=='ArrowRight')yaw+=.12;if(e.key=='ArrowUp')di((P.o+1)%P.diem.length);if(e.key=='ArrowDown')di((P.o+P.diem.length-1)%P.diem.length)});
const co=()=>{R.setSize(innerWidth,innerHeight,false);cam.aspect=camB.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();camB.updateProjectionMatrix()};addEventListener('resize',()=>{co();fovD=vh()});
/* ---------- Tivi trên vách: tự chiếu ảnh các đơn vị ---------- */
let tv,tvAnh=[],tvT=-9;async function napTivi(){tvAnh=await Promise.all(Object.entries(DV).map(async([k,d])=>[await anhJS(`don-vi/${d.khoa||k}-man.jpg`),d.ten]));const c=document.createElement('canvas');c.width=1280;c.height=726;tv={c,x:c.getContext('2d'),t:new T.CanvasTexture(c)};tv.t.colorSpace=T.NoColorSpace;tv.t.anisotropy=AN;chinh.mang.tivi.material.uniforms.a.value=tv.t}
function veTivi(g){if(!tv||g-tvT<.066)return;tvT=g;const n=tvAnh.length,i=Math.floor(g/6)%n,f=g%6,x=tv.x,v=(j,a,z)=>{const[im,t]=tvAnh[j];x.globalAlpha=a;const w=1280*z,h=726*z;x.drawImage(im,(1280-w)/2,(726-h)/2,w,h);x.fillStyle='rgba(20,6,3,.72)';x.fillRect(0,630,1280,96);x.fillStyle='#fbe2ae';x.font=`600 44px ${GE}`;x.textAlign='center';x.fillText(t,640,692)};v(i,1,1+.05*f/6);if(f>5.2)v((i+1)%n,(f-5.2)/.8,1);x.globalAlpha=1;tv.t.needsUpdate=true}
/* ---------- Vòng vẽ ---------- */
const q_=V();let tT=0,khung=0;function vong(ms){requestAnimationFrame(vong);const g=ms/1000,d=Math.min(.1,g-tT);tT=g;const v=viec;viec=[];v.forEach(f=>f());khung++;window.__khung=khung;
 if(che=='bay'){R.clear();SB.U.g.value+=d;R.render(SB.s,camB);return}
 if(che=='phong'){if(!ban){if(!cv.classList.contains('nam')){yaw+=vy;pit=kep(pit+vp,-1.35,1.35);vy*=.92;vp*=.92}}fov+=(fovD-fov)*.12;cam.fov=fov;cam.updateProjectionMatrix();cam.quaternion.copy(quat(null,huongCam(),V(0,0,1)))}
 if(P==chinh){saban.material.uniforms.g.value=g;veTivi(g);for(const v of ghim)v.la.rotation.y=Math.sin(g*2.4+v.a*9)*.22}else if(ban3d)ban3d.material.uniforms.g.value=g;
 R.clear();R.render(P.s,cam);cam.updateMatrixWorld();
 const hien=P==chinh&&che=='phong'&&[2,3,4,7].includes(P.o)&&P.u.t.value<.02;const day=[];for(const v of ghim){q_.copy(v.p).setZ(v.p.z+.135).project(cam);const ok=hien&&q_.z<1&&Math.abs(q_.x)<1.02&&Math.abs(q_.y)<1.02;v.h.style.display=v.i.style.display=ok?'':'none';if(ok)day.push({v,x:(q_.x+1)/2*innerWidth,y:(1-q_.y)/2*innerHeight,z:q_.z})}
 // nhãn không đè nhau: nhãn xa hơn bị đẩy lên trên
 day.sort((a,b)=>b.y-a.y);const da=[];for(const e of day){const w=e.v.w??=e.v.h.offsetWidth;let y=e.y-38;for(let l=0;l<9;l++){const c=da.find(o=>Math.abs(o.x-e.x)<(o.w+w)/2+5&&Math.abs(o.y-y)<33);if(!c)break;y=c.y-34}da.push({x:e.x,y,w});e.v.h.style.transform=`translate(${e.x-w/2}px,${y}px)`;e.v.i.style.transform=`translate(${e.x}px,${y+28}px)`;e.v.i.style.height=Math.max(6,e.y-y-26)+'px'}}
/* ---------- Khởi động ---------- */
(async()=>{co();fov=fovD=vh();$('lg').src=$('lg2').src=TL('logo.png');logo=await anhJS('logo.png');chinh=new Phong('phong');dvi=new Phong('donvi');P=chinh;LOP=await js('ve-tinh/lop.json');buoc();
 await Promise.all([chinh.nap().then(()=>buoc()),dvi.nap().then(()=>buoc()),kc('ve-tinh/tinh.jpg').then(t=>{texTinh=t;buoc()}),kc('ve-tinh/saban.jpg').then(t=>{texSB=t;buoc()}),kc('ve-tinh/ranh.png').then(t=>{texRanh=t;buoc('Đang dựng sa bàn')}),doCao('ve-tinh/cao.png').then(t=>{caoTinh=t;buoc()})]);dungSaBan();
 await Promise.all(Object.values(chinh.mang).filter(m=>m.userData.anh.endsWith('.jpg')).map(async m=>{m.material.uniforms.a.value=await kc(dt?'tranh/'+m.userData.anh:'tranh/'+m.userData.anh.replace('.jpg','-to.jpg'));buoc('Đang treo tranh')}));napTivi();
 await P.dat(3);requestAnimationFrame(vong);buoc();await ngu(300);$('cho').style.opacity=0;setTimeout(()=>$('cho').remove(),900);veMuc();napTruoc();window.__san=true;window.__app={di,bayToi,vePhong,xemTo,get P(){return P},get ban(){return ban},get che(){return che},xoay(d){yaw+=d},set yaw(v){yaw=v},set pit(v){pit=v}}})().catch(e=>{console.error(e);$('ct').textContent='Không mở được: '+e.message});
