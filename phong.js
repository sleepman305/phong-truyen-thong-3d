/** Phòng truyền thống 3D: chiếu ảnh 360 độ (kết xuất Blender) lên khối phòng, sa bàn vệ tinh thời gian thực, bay xuống từng đơn vị.
 *  Trục thế giới: Z lên trên, +Y là vách khánh tiết, đơn vị mét. Trên sa bàn: đông = -Y, bắc = +X. */
import * as T from 'three';
import {TRANH,LOI,LOIDV,NHIN,DV,KHU,LOI_DI,MOC,TENGOI,PHIM,LD} from './du-lieu.js';
import {TREO,NOM,PHONG,YT,BAIHAT} from './noi-dung.js';
import {KHO} from './kho.js';
import {ALBUM_DV} from './album-dv.js';
import {XA,Album,Dai,bangDai,moSach,TRANG,dsYT,Nom} from './mo-rong.js';
import {Tivi} from './tivi.js';
import {DauSang} from './dau-sang.js';
import {Sen} from './sen.js';
import {ManLed} from './man-led.js';
import {MaNoCanh} from './ma-no-canh.js';
const $=i=>document.getElementById(i),TL=u=>(window.TEP&&window.TEP[u])||(window.TEP?XA+u:u);   // bản một tệp: TEP chứa dữ liệu nhúng, thiếu thì lấy từ trang GitHub
const dt=matchMedia('(pointer:coarse)').matches,V=(...a)=>new T.Vector3(...a),kep=(x,a,b)=>Math.min(b,Math.max(a,x)),em=t=>t*t*(3-2*t),tron=(a,b,t)=>a+(b-a)*t,ngu=ms=>new Promise(r=>setTimeout(r,ms));
const cv=$('c'),R=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});R.setPixelRatio(Math.min(devicePixelRatio,dt?2.5:2));R.outputColorSpace=T.LinearSRGBColorSpace;R.autoClear=false;R.debug.checkShaderErrors=false;
const cam=new T.PerspectiveCamera(68,1,.06,160);cam.up.set(0,0,1);const AN=R.capabilities.getMaxAnisotropy();
/** Nạp ảnh thành kết cấu; pano không dùng mipmap để tránh vệt nối. */
/** Điện thoại ít bộ nhớ đồ họa: thu tranh ở xa còn 1100 điểm (tới gần thì netTranh thay bằng bản to), ảnh vệ tinh toàn tỉnh còn 2048. */
const thu=(u,t)=>{const m=!dt?0:u.startsWith('tranh/')?1100:u=='ve-tinh/tinh.jpg'?2048:0,i=t.image,k=m/Math.max(i.width,i.height);if(!m||k>=1)return;const c=document.createElement('canvas');c.width=Math.round(i.width*k);c.height=Math.round(i.height*k);const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(i,0,0,c.width,c.height);t.image=c};
/** Hàng chờ đưa kết cấu lên card hình: mỗi khung một tấm, xong mới treo, để lúc đang đi không khựng. */
const hang=[];let coVong=false;const len=t=>coVong?new Promise(r=>hang.push([t,r])):(R.initTexture(t),Promise.resolve(t));
/** Trình duyệt giải mã ảnh ở luồng phụ và lật sẵn được không (máy cũ thì dùng cách nạp thường). */
const latDuoc=(async()=>{try{const c=document.createElement('canvas');c.width=1;c.height=2;const x=c.getContext('2d',{willReadFrequently:true});x.fillStyle='#f00';x.fillRect(0,0,1,1);x.fillStyle='#00f';x.fillRect(0,1,1,1);const b=await createImageBitmap(await new Promise(r=>c.toBlob(r)),{imageOrientation:'flipY'});x.drawImage(b,0,0);return x.getImageData(0,0,1,1).data[2]>200}catch{return false}})();
/** Nạp ảnh từ địa chỉ đầy đủ; u là tên trong web/ để biết cỡ cần thu. Trả về khi kết cấu đã nằm trên card hình. */
async function kcTu(dc,u,p){let t;
 if(u!='ve-tinh/saban.jpg'&&await latDuoc){const r=await fetch(dc);if(!r.ok)throw Error(r.status+' '+u);const b=await createImageBitmap(await r.blob(),{imageOrientation:'flipY',premultiplyAlpha:'none',colorSpaceConversion:'none'});t=new T.Texture(b);t.flipY=false;thu(u,t);if(t.image!=b)b.close();else t.onUpdate=()=>{t.onUpdate=null;b.close()};t.needsUpdate=true}
 else{t=await new Promise((ok,l)=>{const n=new T.TextureLoader;if(window.TEP)n.setCrossOrigin('anonymous');n.load(dc,ok,0,l)});thu(u,t)}
 t.colorSpace=T.NoColorSpace;if(p){t.generateMipmaps=false;t.minFilter=T.LinearFilter;t.wrapS=T.RepeatWrapping}else t.anisotropy=AN;return len(t)}
const kc=(u,p)=>kcTu(TL(u),u,p);
const js=async u=>(await fetch(TL(u))).json(),bin=async u=>{const b=await(await fetch(TL(u))).arrayBuffer(),h=new Uint8Array(b,0,2);return h[0]==31&&h[1]==139?new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():b};   // bản một tệp nén khối bằng gzip
let dem=0,tong=15;const buoc=t=>{dem++;$('cho').style.setProperty('--p',kep(dem/tong,0,1));$('phan').textContent=Math.round(kep(dem/tong,0,1)*100)+'%';if(t)$('ct').textContent=t};
/* ---------- Ảnh siêu nét: 6 mặt 4096 chia 96 ô, chỉ nạp ô trong tầm nhìn ---------- */
const NMAX=dt?22:42,NT={n:{value:null},o:{value:new Float32Array(96).fill(-1)},m:{value:new Float32Array(NMAX)},o1:{value:new Float32Array(96).fill(-1)}};
const GLSL=`uniform sampler2D p0,p1;uniform vec3 c0,c1;uniform float t;varying vec3 w;uniform highp sampler2DArray nn;uniform float no[96];uniform float n1[96];uniform float nm[${NMAX}];
/** Phủ ô nét lên màu nền thô theo hướng nhìn d; ô chưa nạp thì giữ nền thô. */
vec3 matNet(vec3 d,vec3 a,bool toi){d=normalize(d);vec3 k=abs(d);float m=max(k.x,max(k.y,k.z)),f;vec2 q;if(k.y>=m){if(d.y>0.){f=0.;q=vec2(d.x,d.z);}else{f=2.;q=vec2(-d.x,d.z);}}else if(k.x>=m){if(d.x>0.){f=1.;q=vec2(-d.y,d.z);}else{f=3.;q=vec2(d.y,d.z);}}else if(d.z>0.){f=4.;q=vec2(d.x,-d.y);}else{f=5.;q=d.xy;}
 vec2 v=vec2(q.x/m+1.,1.-q.y/m)*2.;v=clamp(v,vec2(0.),vec2(3.9999));vec2 o=floor(v);int ix=int(f*16.+o.y*4.+o.x+.5);float s=toi?n1[ix]:no[ix];if(s<0.)return a;
 float l=log2(max(length(dFdx(d)),length(dFdy(d)))*2048./m)-.35;return mix(a,textureLod(nn,vec3(v-o,s),clamp(l,0.,2.)).rgb,nm[int(s+.5)]);}
vec2 huong(vec3 d){d=normalize(d);return vec2(.5+atan(d.x,d.y)/6.2831853,.5+asin(clamp(d.z,-1.,1.))/3.14159265);}
vec3 nen(){vec3 a=matNet(w-c0,texture2D(p0,huong(w-c0)).rgb,false);if(t<=0.)return a;return mix(a,matNet(w-c1,texture2D(p1,huong(w-c1)).rgb,true),t);}`;
const VS=`varying vec3 w;varying vec2 u;void main(){u=uv;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}`;
const den=new T.DataTexture(new Uint8Array([0,0,0,255]),1,1);den.needsUpdate=true;
/** Một căn phòng: khối chiếu + các mặt tranh nét cao + danh sách điểm đứng. */
class Phong{
 constructor(k){this.k=k;this.s=new T.Scene();this.u={p0:{value:den},p1:{value:den},c0:{value:V()},c1:{value:V()},t:{value:0},nn:NT.n,no:NT.o,n1:NT.o1,nm:NT.m};this.pano={};this.mang={};this.o=0}
 async nap(){
  const[j,b]=await Promise.all([js(`phong/${this.k}.json`),bin(`phong/${this.k}.bin`)]);this.diem=j.diem;const h=new Uint32Array(b,0,2),g=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(new Float32Array(b,8,h[0]*3),3));g.setIndex(new T.BufferAttribute(new Uint32Array(b,8+h[0]*12,h[1]),1));
  this.s.add(new T.Mesh(g,new T.ShaderMaterial({uniforms:this.u,side:T.DoubleSide,vertexShader:VS,fragmentShader:GLSL+'void main(){gl_FragColor=vec4(nen(),1.);}'})));
  for(const m of j.mang){const q=new T.BufferGeometry(),c=m.goc,n=V().subVectors(V(...c[1]),V(...c[0])).cross(V(0,0,1)).normalize().multiplyScalar(.004);
   q.setAttribute('position',new T.Float32BufferAttribute(c.flatMap(v=>[v[0]+n.x,v[1]+n.y,v[2]]),3));q.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));q.setIndex([0,1,2,0,2,3]);
   const o=new T.Mesh(q,new T.ShaderMaterial({uniforms:{...this.u,a:{value:den},tu:{value:['tivi','man','dai'].includes(m.ten)?1:0}},side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,vertexShader:VS,
    fragmentShader:GLSL+`uniform sampler2D a;uniform float tu;varying vec2 u;void main(){vec3 b=nen(),x=texture2D(a,u).rgb;vec3 l=pow(x,vec3(2.2))*min(pow(b,vec3(2.2))/.60,vec3(1.25));gl_FragColor=vec4(mix(pow(l,vec3(1./2.2)),x*.97+b*.05,tu),1.);}`}));
   o.userData={ten:m.ten,anh:m.anh};this.mang[m.ten]=o;this.s.add(o)}
  this.kq=V(...this.diem[0].vt);return this}
 async lay(i){return this.pano[i]??=await kc(`pano/${this.k}-${i}.jpg`,1)}
 async dat(i){const p=await this.lay(i);this.o=i;this.u.p0.value=p;this.u.c0.value.set(...this.diem[i].vt);this.u.t.value=0;cam.position.set(...this.diem[i].vt);nhinVe(V(...this.diem[i].nhin))}
}
let yaw=0,pit=0,vy=0,vp=0,fov=68,fovD=68;const vh=()=>innerWidth<innerHeight?82:64;
/** Góc nhìn: yaw 0 là hướng +Y, tăng theo chiều kim đồng hồ. */
const gocToi=(p,tu=cam.position)=>{const d=V().subVectors(p,tu);return[Math.atan2(d.x,d.y),Math.atan2(d.z,Math.hypot(d.x,d.y))]};
const nhinVe=p=>{[yaw,pit]=gocToi(p);vy=vp=0};const huongCam=()=>V(Math.sin(yaw)*Math.cos(pit),Math.cos(yaw)*Math.cos(pit),Math.sin(pit));
let P,chinh,dvi,che='phong',ban=false,luot=0,dvHT=null;
/** Đi từ điểm đang đứng sang điểm i theo lối đi thật: qua từng điểm trung gian, hoà hai ảnh 360 trong khi máy quay di chuyển. */
const duong=(a,b)=>{if(P!=chinh)return[b];const q=[[a]],da=new Set([a]);while(q.length){const d=q.shift(),c=d[d.length-1];if(c==b)return d.slice(1);for(const[x,y]of LOI_DI){const n=x==c?y:y==c?x:-1;if(n>=0&&!da.has(n)){da.add(n);q.push([...d,n])}}}return[b]};
async function di(i,nhin){
 if(ban||che!='phong')return;if(i==P.o){if(nhin)await quayToi(nhin);return}ban=true;ngungNoi();
 try{await luot_(duong(P.o,i),nhin||V(...P.diem[i].nhin))}catch(e){console.error(e);window.__cho=0;Net.thoi();ban=false;veMuc();phuDe('Chưa tải được hình khu này. Kiểm tra kết nối mạng rồi thử lại.');setTimeout(()=>phuDe(''),5000);return}
 ban=false;veMuc();noi();if(P==chinh)napTruoc()}
const gocGan=(a,b)=>a+((b-a+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI,em5=t=>t*t*t*(t*(t*6-15)+10);
/** Lướt một mạch qua các điểm D: vị trí theo đường cong Catmull-Rom, mắt nhìn theo hướng đi rồi ngả dần về đích p. Ô nét của điểm đích nạp ngay trong lúc đi. */
async function luot_(D,p){
 const kt=n=>V(...P.diem[n].vt),dich=D[D.length-1],A=cam.position.clone(),b=kt(dich);window.__cho=1;Net.truoc(dich,p.clone().sub(b).normalize());const anh=await Promise.all(D.map(n=>P.lay(n)));window.__cho=0;
 const N=[A,...D.map(kt)],C=N.length>2?new T.CatmullRomCurve3(N,false,'centripetal'):new T.LineCurve3(A,b),L=C.getLength();
 // vị trí (theo độ dài) của từng điểm trung gian trên đường cong
 const moc=[0];{let l=0,c=N[0];for(let n=1;n<N.length;n++){l+=c.distanceTo(N[n]);moc.push(l);c=N[n]}for(let n=1;n<moc.length;n++)moc[n]/=l||1}
 const y0=yaw,q0=pit;let[y1,q1]=gocToi(p,b);const xa=L>7,T_=Math.min(9500,1500+L*(xa?210:230)+Math.min(1400,Math.abs(gocGan(y0,y1)-y0)*420));let yl=yaw,pl=pit,tr=performance.now(),n0=0;const f0=fovD;
 P.u.p1.value=anh[0];P.u.c1.value.copy(N[1]);P.u.t.value=0;Net.sang(D.length==1);
 await chay(T_,k=>{const e=em5(k)*.75+em(k)*.25,g=performance.now(),d=Math.min(.1,(g-tr)/1000);tr=g;C.getPointAt(Math.min(1,e),cam.position);
  let n=n0;while(n<D.length-1&&e>=moc[n+1])n++;if(n!=n0){for(;n0<n;)n0++;P.u.p0.value=anh[n-1];P.u.c0.value.copy(N[n]);P.u.p1.value=anh[n];P.u.c1.value.copy(N[n+1]);Net.roi();Net.sang(n==D.length-1)}
  P.u.t.value=em(kep(((e-moc[n])/(moc[n+1]-moc[n])-.12)/.76,0,1));
  if(xa&&D.length>1){const q=C.getPointAt(Math.min(1,e+2.6/L)),tx=q.x-cam.position.x,ty=q.y-cam.position.y,w=em(kep((e-.55)/.4,0,1));let h=Math.hypot(tx,ty)>.3?Math.atan2(tx,ty):y1;h=gocGan(yl,h);const v=gocGan(h,y1);h=tron(h,v,w);const a=1-Math.exp(-d*3.4*kep(k*5,.12,1));yl+=(h-yl)*a;pl+=(tron(0,q1,w)-pl)*a;const c=em(kep((k-.72)/.28,0,1));yaw=tron(yl,gocGan(yl,y1),c);pit=tron(pl,q1,c)}
  else{yaw=tron(y0,gocGan(y0,y1),em5(k));pit=tron(q0,q1,em5(k))}
  fov=fovD=f0+(xa?5:2)*Math.sin(Math.PI*em(k))});
 fov=fovD=f0;yaw=((y1+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;pit=q1;P.u.p0.value=anh[anh.length-1];P.u.c0.value.copy(b);P.u.t.value=0;cam.position.copy(b);P.o=dich;Net.nhan()}
const chay=(ms,f)=>new Promise(r=>{const t0=performance.now();const g=()=>{const k=Math.min(1,(performance.now()-t0)/ms);f(k);k<1?viec.push(g):r()};viec.push(g)});let viec=[];
async function quayToi(p,ms=900){let[a,b]=gocToi(p);const y0=yaw,q0=pit;a=y0+((a-y0+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;await chay(ms,k=>{yaw=tron(y0,a,em(k));pit=tron(q0,b,em(k))})}
/** Bộ nạp ô nét: mảng kết cấu 1024 x 1024 x NMAX lớp, có 3 mức thu nhỏ; ô xa tầm nhìn nhất nhường chỗ. */
const Net=(()=>{const gl=R.getContext(),tx=gl.createTexture(),A=gl.TEXTURE_2D_ARRAY,lop=Array(NMAX).fill(null),cho=new Map,xong=[];let key='',keyT='',hienT=false,lanTruoc=0;
 const bam=()=>R.state.bindTexture(A,tx);R.state.activeTexture(gl.TEXTURE0);bam();gl.texStorage3D(A,3,gl.RGBA8,1024,1024,NMAX);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(A,a,b);
 const t=new T.DataArrayTexture(null,1024,1024,NMAX),pr=R.properties.get(t);pr.__webglTexture=tx;pr.__webglInit=true;NT.n.value=t;
 // hướng tâm từng ô, khớp thứ tự mặt trong ma/dong_mat.py
 const H=[(a,b)=>V(a,1,b),(a,b)=>V(1,-a,b),(a,b)=>V(-a,-1,b),(a,b)=>V(-1,a,b),(a,b)=>V(a,-b,1),(a,b)=>V(a,b,-1)],tamO=[];for(let f=0;f<6;f++)for(let y=0;y<4;y++)for(let x=0;x<4;x++)tamO.push(H[f]((x+.5)/2-1,1-(y+.5)/2).normalize());
 const cv1=[512,256].map(n=>{const c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d',{alpha:false});x.imageSmoothingQuality='high';return x});
 const goc=location.protocol=='file:'||window.TEP?'https://phong-truyen-thong-hqkv8.pages.dev/':'';
 const xoa=()=>{lop.fill(null);keyT='';NT.o.value.fill(-1);NT.o1.value.fill(-1);NT.m.value.fill(0);for(const c of cho.values())c.abort();cho.clear();xong.length=0};
 /** Các ô nằm trong khung nhìn, gần tâm trước. */
 const canO=(h,du=.30)=>{const v=cam.fov*Math.PI/360,ng=Math.atan(Math.hypot(Math.tan(v),Math.tan(v)*cam.aspect))+du;return tamO.map((c,i)=>[Math.acos(kep(c.dot(h),-1,1)),i]).filter(x=>x[0]<ng).sort((a,b)=>a[0]-b[0]).slice(0,NMAX).map(x=>x[1])};
 /** Ô của điểm sắp tới mang số từ 100 trở lên. */
 async function tai(k,I){const i=I%100,c=new AbortController;cho.set(I,c);const u=`net/${k}/${i>>4}-${(i>>2)&3}${i&3}.webp`;try{const r=await fetch(goc+u,{signal:c.signal});if(!r.ok)throw 0;const b=await createImageBitmap(await r.blob(),{premultiplyAlpha:'none',colorSpaceConversion:'none'}),m=await Promise.all([512,256].map(n=>createImageBitmap(b,{resizeWidth:n,resizeHeight:n,resizeQuality:'high'}))).catch(()=>null);if(k==(I>99?keyT:key))xong.push([I,b,m]);else if(k==key)xong.push([i,b,m]);else b.close()}catch(e){if(!c.signal.aborted)loi.add(u)}finally{for(const[a,x]of cho)if(x==c)cho.delete(a)}}
 const loi=new Set;
 const bang=I=>I>99?NT.o1.value:NT.o.value;
 // three.js nhớ sẵn các cờ nạp ảnh này: mượn xong phải trả đúng giá trị cũ, không thì ảnh nạp sau bị lộn ngược
 const PS=[gl.UNPACK_FLIP_Y_WEBGL,gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,gl.UNPACK_ALIGNMENT,gl.UNPACK_COLORSPACE_CONVERSION_WEBGL];
 return{xoa,
 /** Tải trước các ô sẽ thấy khi tới điểm i, nhìn hướng h. */truoc(i,h){this.thoi();keyT=`${P.k}-${i}`;const L=canO(h,.05).slice(0,NMAX>>1);const chay_=async()=>{while(L.length&&keyT){await tai(keyT,100+L.shift())}};for(let n=0;n<(dt?4:6);n++)chay_()},
 /** Bỏ các ô tải trước (chuyến đi hỏng). */thoi(){if(!keyT)return;keyT='';for(let j=0;j<NMAX;j++)if(lop[j]>99)lop[j]=null;NT.o1.value.fill(-1);for(let j=xong.length;j--;)if(xong[j][0]>99){xong[j][1].close();xong.splice(j,1)}},
 /** Cho hiện ô nét của điểm đích khi ảnh sắp tới chính là điểm đích. */sang(c){hienT=c;NT.o1.value.fill(-1);if(c)lop.forEach((o,j)=>{if(o>99)NT.o1.value[o-100]=j})},
 /** Đã rời điểm xuất phát: ô cũ hết khớp. */roi(){NT.o.value.fill(-1);for(let j=0;j<NMAX;j++)if(lop[j]!=null&&lop[j]<100)lop[j]=null},
 /** Tới nơi: ô tải trước thành ô của điểm đang đứng. */nhan(){key=keyT;keyT='';hienT=false;NT.o.value.fill(-1);NT.o1.value.fill(-1);for(let j=0;j<NMAX;j++)if(lop[j]!=null){if(lop[j]>99){lop[j]-=100;NT.o.value[lop[j]]=j}else lop[j]=null}for(const x of xong)if(x[0]>99)x[0]-=100;else x[0]=-1;for(let j=xong.length;j--;)if(xong[j][0]<0){xong[j][1].close();xong.splice(j,1)}for(const[a,c]of[...cho]){cho.delete(a);if(a>99)cho.set(a-100,c);else c.abort()}},
 /** Chuyển sang điểm mới: bỏ các ô của điểm cũ. */doi(){const k=`${P.k}-${P.o}`;if(k!=key){key=k;xoa()}},
 /** Gọi mỗi khung hình: đưa tối đa một ô lên card hình, và mỗi 0,1 giây xét lại ô cần nạp. */
 nhip(d,g){for(let i=0;i<NMAX;i++)if(lop[i]!=null&&NT.m.value[i]<1)NT.m.value[i]=Math.min(1,NT.m.value[i]+d*3.5);
  if(xong.length){const[i,b,nho]=xong.shift();let s=lop.indexOf(null);if(s<0){const h=huongCam();let m=-1;lop.forEach((o,j)=>{if(o>99&&i>99)return;const a=o>99?9:Math.acos(kep(tamO[o].dot(h),-1,1));if(a>m){m=a;s=j}});if(s<0)s=0;bang(lop[s])[lop[s]%100]=-1}
   lop[s]=i;NT.m.value[s]=0;R.state.activeTexture(gl.TEXTURE0);bam();const luu=PS.map(k=>gl.getParameter(k));PS.forEach((k,n)=>gl.pixelStorei(k,n==2?4:n==3?0:false));gl.texSubImage3D(A,0,0,0,s,1024,1024,1,gl.RGBA,gl.UNSIGNED_BYTE,b);if(nho)nho.forEach((m,j)=>{gl.texSubImage3D(A,j+1,0,0,s,m.width,m.height,1,gl.RGBA,gl.UNSIGNED_BYTE,m);m.close()});else cv1.forEach((x,j)=>{const n=x.canvas.width;x.drawImage(j?cv1[0].canvas:b,0,0,n,n);gl.texSubImage3D(A,j+1,0,0,s,n,n,1,gl.RGBA,gl.UNSIGNED_BYTE,x.canvas)});PS.forEach((k,n)=>gl.pixelStorei(k,luu[n]));b.close();if(i<100)NT.o.value[i]=s;else if(hienT)NT.o1.value[i-100]=s}
  if(ban||che!='phong'||g-lanTruoc<.1)return;lanTruoc=g;this.doi();for(const i of canO(huongCam())){if(cho.size>=(dt?5:8))break;if(NT.o.value[i]>=0||cho.has(i)||xong.some(x=>x[0]==i)||loi.has(`net/${key}/${i>>4}-${(i>>2)&3}${i&3}.webp`))continue;tai(key,i)}},
 get du(){return canO(huongCam(),0).every(i=>NT.o.value[i]>=0)},get so(){return lop.filter(x=>x!=null).length}}})();
/** Điện thoại: tranh gần chỗ đứng đổi sang ảnh lớn, đi xa thì trả lại ảnh nhỏ để nhẹ máy. */
const toTranh=new Map;async function netTranh(){if(!dt&&!window.TEP||P!=chinh)return;const g=location.protocol=='file:'||window.TEP?'https://phong-truyen-thong-hqkv8.pages.dev/':'',gan_=Object.values(chinh.mang).filter(m=>m.userData.anh.endsWith('.jpg')&&!m.userData.anh.startsWith('dv:')).map(m=>[tam(m).distanceTo(cam.position),m]).filter(x=>x[0]<9).sort((a,b)=>a[0]-b[0]).slice(0,dt?4:7).map(x=>x[1]);
 for(const[m,c]of toTranh)if(!gan_.includes(m)){m.material.uniforms.a.value.dispose();m.material.uniforms.a.value=c;toTranh.delete(m)}
 const o=P.o;for(const m of gan_){if(toTranh.has(m)||m.material.uniforms.a.value==den)continue;try{const n_='tranh/'+m.userData.anh.replace('.jpg','-to.jpg'),t=await kcTu(g+n_,'to/'+n_);if(P.o!=o||toTranh.has(m)){t.dispose();return}toTranh.set(m,m.material.uniforms.a.value);m.material.uniforms.a.value=t}catch{}}}
const napTruoc=()=>{netTranh();if([1,2,3].includes(P.o))napPhimBay();const c=V(...P.diem[P.o].vt);P.diem.map((d,i)=>[c.distanceTo(V(...d.vt)),i]).sort((a,b)=>a[0]-b[0]).forEach((x,n)=>{if(n>0&&n<4)P.lay(x[1]).catch(()=>0);else if(n>5&&P.pano[x[1]]){P.pano[x[1]].dispose();delete P.pano[x[1]]}})};
/* ---------- Địa hình ---------- */
const KM=37376;const WB=8;let LOP;   // chu vi Trái Đất tại vĩ tuyến 21,15 (km) theo phép chiếu Mercator
/** Đọc ảnh độ cao (R cao byte, G thấp byte, mét x 8) thành mảng mét. */
async function doCao(u){const im=await new Promise((r,l)=>{const i=new Image;i.onload=()=>r(i);i.onerror=l;if(window.TEP)i.crossOrigin="anonymous";i.src=TL(u)}),c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);const d=x.getImageData(0,0,im.width,im.height).data,h=new Float32Array(im.width*im.height);for(let i=0;i<h.length;i++)h[i]=(d[i*4]*256+d[i*4+1])/8;return{n:im.width,h}}
/** Nội suy độ cao tại (a,b) trong [0,1], b tính từ phía bắc. */
function layCao(D,a,b){const n=D.n,x=kep(a*n-.5,0,n-1.001),y=kep(b*n-.5,0,n-1.001),i=x|0,j=y|0,f=x-i,g=y-j,h=D.h,k=j*n+i;return(h[k]*(1-f)+h[k+1]*f)*(1-g)+(h[k+n]*(1-f)+h[k+n+1]*f)*g}
const NANG=V(-.55,.55,.62).normalize();let caoTinh,texTinh,texSB,texRanh,saban,ghim=[];
/** Sa bàn sống: địa hình thật phóng đứng, viền tỉnh phát sáng nhẹ, vòng nhấp nháy ở đơn vị. */
function dungSaBan(){
 const n=dt?360:640,g=new T.BufferGeometry(),W=WB,tl=W/(.0051*KM*1000)*6.5,p=[],u=[],no=[],id=[],H=(a,b)=>layCao(caoTinh,a,b),b0=.185,b1=.815; // b: chỉ dải bắc nam nằm trong khung bàn
 for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const a=i/n,b=b0+(b1-b0)*j/n,e=1/700;p.push((a-.5)*W,(.5-b)*W,.64+H(a,b)*tl);u.push(a,1-b);const dE=(H(a+e,b)-H(a-e,b))*tl/(2*e*W),dN=(H(a,b-e)-H(a,b+e))*tl/(2*e*W),l=Math.hypot(dE,dN,1);no.push(-dE/l,-dN/l,1/l)}
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const k=j*(n+1)+i;id.push(k,k+1,k+n+2,k,k+n+2,k+n+1)}
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setAttribute('normal',new T.Float32BufferAttribute(no,3));g.setIndex(id);
 const vt=Object.entries(DV).map(([k])=>{const l=LOP[k+'-1'],a=(l.x-LOP.tinh.x)/.0051+.5,b=(l.y-LOP.tinh.y)/.0051+.5;return{k,a,b,p:V((a-.5)*W,(.5-b)*W,.64+H(a,b)*tl)}});
 saban=new T.Mesh(g,new T.ShaderMaterial({side:T.DoubleSide,uniforms:{m:{value:texSB},r:{value:texRanh},g:{value:0},cn:{value:-1},d:{value:vt.map(v=>new T.Vector2(v.a,1-v.b))}},vertexShader:`varying vec2 u;varying vec3 w,n;void main(){u=uv;n=normal;w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform sampler2D m,r;uniform float g,cn;uniform vec2 d[${vt.length}];varying vec2 u;varying vec3 w,n;void main(){if(abs(w.x)>3.985||abs(w.y)>2.485||abs(w.x)+abs(w.y)>5.98)discard;
  vec3 c=texture2D(m,u).rgb,q=texture2D(r,u).rgb;vec3 N=normalize(n);float s=clamp(dot(N,vec3(${NANG.x},${NANG.y},${NANG.z}))*1.25+.10,.0,1.6);float nuoc=step(.999,N.z)*step(c.r+.06,c.b);
  float ng=(1.-q.r)*(1.-nuoc);c=mix(c,vec3(.60,.56,.49)*(.75+.5*c.g),ng*.62);c*=mix(mix(.42+.80*s,.72+.36*s,ng),1.04,nuoc);vec3 e=normalize(cameraPosition-w);c+=nuoc*vec3(.55,.62,.7)*pow(max(dot(reflect(-e,vec3(sin(u.x*900.+g)*.02,cos(u.y*800.-g)*.02,1.)),vec3(0.,.25,.97)),0.),60.)*.12;
  c+=vec3(1.,.80,.36)*(q.g*.55+q.b*(.12+.06*sin(g*1.6)));for(int i=0;i<${vt.length};i++){float l=distance(u,d[i])*190.6,f=fract(g*.45+float(i)*.13);c=mix(c,vec3(1.,.86,.45),smoothstep(.55,.0,abs(l-f*5.5))*(1.-f)*.9);}gl_FragColor=vec4(min(c,1.),1.);}`}));
 chinh.s.add(saban);
 for(const v of vt){const c=new T.Group,la=new T.Mesh(hinhLogo,vlLogo),cot=new T.Mesh(new T.CylinderGeometry(.0022,.0022,caoLogo(v.k)-LOGO_R,8),new T.MeshBasicMaterial({color:0xf2d08a})),vong_=new T.Mesh(new T.RingGeometry(.045,.056,48),new T.MeshBasicMaterial({color:0xffd97a,transparent:true,opacity:.9,side:T.DoubleSide,depthWrite:false}));cot.rotation.x=Math.PI/2;cot.position.z=(caoLogo(v.k)-LOGO_R)/2;vong_.position.z=.012;la.position.z=caoLogo(v.k);la.scale.setScalar(LOGO_R);c.add(la,cot,vong_);c.position.copy(v.p);chinh.s.add(c);
  const h=document.createElement('button');h.className='nhan';h.textContent=DV[v.k].ngan;h.onclick=()=>bayToi(v.k);const i=document.createElement('i');i.className='day';$('nhans').prepend(i);$('nhans').append(h);v.i=i;ghim.push({...v,la,h})}
}
/* ---------- Logo Hải quan 3D (đúng nét vẽ gốc, web/logo3d.json) ---------- */
const LOGO_R=.145;/** Độ cao tâm logo trên sa bàn; đơn vị đứng sát nhau (Hòn Gai cạnh trụ sở) thì nâng cao hơn cho khỏi che nhau. */const caoLogo=k=>k=='hongai'?.70:.35;let hinhLogo,vlLogo;
/** Gộp mọi mảnh của huy hiệu thành một khối hai mặt; màu và độ kim loại ghi ở từng đỉnh. */
function dungLogo(J){
 const p=[],n=[],c=[],mau_={vang:[1,.74,.20,1],do:[.90,.035,.055,0],xanh:[.075,.17,.58,0]},K=[['vien_do',-.05,.055,'do',.012],['nen_xanh',.0,.062,'xanh',0],['vien_khien',.05,.085,'do',.004],['khien',.05,.105,'do',.012],['chu_tren',.055,.10,'vang',.004],['chu_duoi',.055,.10,'vang',.004],['la',.055,.10,'vang',.006],['sao',.09,.145,'vang',.010],['bieu_tuong',.09,.140,'vang',.006]];
 for(const[k,z0,z1,m,v]of K)for(const L of J[k]){const h=new T.Shape(L[0].map(q=>new T.Vector2(...q)));for(let i=1;i<L.length;i++)h.holes.push(new T.Path(L[i].map(q=>new T.Vector2(...q))));const g=new T.ExtrudeGeometry(h,{depth:z1-z0-2*v,bevelEnabled:v>0,bevelThickness:v,bevelSize:v*.8,bevelOffset:-v*.8,bevelSegments:1,curveSegments:1});g.translate(0,0,z0+v);g.computeVertexNormals();const a=g.attributes.position.array,b=g.attributes.normal.array;for(let i=0;i<a.length;i+=3){p.push(a[i],-a[i+2],a[i+1]);n.push(b[i],-b[i+2],b[i+1]);c.push(...mau_[m])}g.dispose()}
 // mặt sau: xoay nửa vòng quanh trục đứng
 for(let i=0,l=p.length;i<l;i+=3){p.push(-p[i],-p[i+1],p[i+2]);n.push(-n[i],-n[i+1],n[i+2])}const c2=c.concat(c);
 hinhLogo=new T.BufferGeometry;hinhLogo.setAttribute('position',new T.Float32BufferAttribute(p,3));hinhLogo.setAttribute('normal',new T.Float32BufferAttribute(n,3));hinhLogo.setAttribute('mau',new T.Float32BufferAttribute(c2,4));
 vlLogo=new T.ShaderMaterial({vertexShader:`attribute vec4 mau;varying vec4 m;varying vec3 n,w;void main(){m=mau;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;n=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*q;}`,
 fragmentShader:`varying vec4 m;varying vec3 n,w;/** Trời đèn trong phòng: giếng trời ở trên, dải sáng ngang, sàn sẫm. */vec3 moi(vec3 r){float z=r.z;vec3 c=mix(vec3(.30,.24,.18),vec3(.78,.76,.72),smoothstep(-.35,.35,z));c+=vec3(1.1)*smoothstep(.62,.80,z);c+=vec3(.7,.6,.45)*smoothstep(.10,.0,abs(z-.22));return c;}
 void main(){vec3 N=normalize(n),e=normalize(cameraPosition-w),r=reflect(-e,N);float f=pow(1.-max(dot(N,e),0.),4.),d=.42+.42*max(dot(N,normalize(vec3(-.3,-.5,.8))),0.)+.28*max(dot(N,normalize(vec3(.6,-.7,.2))),0.);vec3 k=pow(m.rgb,vec3(1.));vec3 g=mix(k*d*1.15+moi(r)*(.05+.35*f),k*moi(r)*1.08+k*.16,m.a);float s=pow(max(dot(r,normalize(vec3(-.35,-.55,.75))),0.),46.);gl_FragColor=vec4(min(g+s*mix(.55,.9,m.a),1.),1.);}`})}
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
 SB={k,s,U,hop,chung,may,dat:dv(0,0),bo(){bo.forEach(b=>b.dispose());tx.slice(3).forEach(t=>t.dispose())}};await R.compileAsync(s,camB);return SB}
let boQua=null;const mau=(o,m)=>{$('mau').style.background=m||'#fff';$('mau').style.opacity=o};
const soKm=h=>h>=10?Math.round(h).toLocaleString('vi-VN')+' km':h>=1?h.toFixed(1).replace('.',',')+' km':Math.round(h*100)*10+' m';
/** Chụp khung đang vẽ phủ lên trên rồi cho tan dần: chuyển cảnh không chớp, không hẫng. */
const giu=$('giu'),gx=giu.getContext('2d');function chup(){giu.width=cv.width;giu.height=cv.height;if(che=='bay'){R.clear();R.render(SB.s,camB)}else{R.clear();R.render(P.s,cam)}gx.drawImage(cv,0,0);giu.style.opacity=1;giu.style.transform=''}
const tan=(ms,z=0)=>chay(ms,t=>{giu.style.opacity=1-em(t);giu.style.transform=z?`scale(${1+z*t})`:''});
/** Lời chào lớn khi vào đơn vị. */
let hChao;function chaoMung(ten){const c=$('chao');$('chten').textContent=ten;c.classList.remove('hien');void c.offsetWidth;c.classList.add('hien');clearTimeout(hChao);hChao=setTimeout(()=>c.classList.remove('hien'),4600)}
/** Phim bay về trụ sở (dựng từ ảnh vệ tinh + flycam thật): nạp sẵn khi khách tới gần sa bàn. */
let phimBay=null;function napPhimBay(){if(phimBay)return phimBay;const v=phimBay=document.createElement('video');v.muted=v.playsInline=true;v.preload='auto';v.className='bay-phim';v.src=XA+'phim/bay-truso.mp4';v.onerror=()=>{v.hong=1};document.body.append(v);return v}
/** Bấm logo đơn vị: lao thẳng từ trên sa bàn xuống mặt đất, một mạch không bay ngược ra xa; tới nơi thì hiện ảnh thật rồi vào phòng. */
async function bayToi(k){
 if(ban||che!='phong')return;const v=ghim.find(x=>x.k==k),d=DV[k];if(P!=chinh)return;dongBang();if(![1,2,3].includes(P.o))await di(2);if(ban)return;ngungNoi();ban=true;luot++;document.body.classList.add('bay');$('bt').textContent=d.ten;$('bd').textContent='';$('loi').style.opacity=0;
 const pb=k=='truso'?napPhimBay():null,dungPhim=()=>pb&&!pb.hong&&pb.readyState>=3,dung=dungBay(k),nap2=chuanBi(k);nap2.catch(()=>0);let xongDung=false;dung.then(()=>xongDung=true);
 const a=cam.position.clone(),kM=.0051*KM/WB,h0=.42,q0=quat(a,huongCam(),V(0,0,1)),dich=v.p.clone().add(V(0,-.003,h0)),q1=quat(dich,V(0,0,-1),V(0,1,0)),f0=cam.fov,cao_=V(0,0,Math.max(0,3.4-a.z)*.9+.4);che='bay-ban';nhac.nho(.6);
 // đoạn 1: nhấc nhẹ rồi lao xuống, nhanh dần
 const g1=a.clone().lerp(dich,.45).add(cao_),C=new T.QuadraticBezierCurve3(a,g1,dich);
 await chay(2100,t=>{const e=t<.5?1.35*t*t:.3375+(t-.5)*1.35+(t-.5)*(t-.5)*-.05;const s=kep(e/1.0,0,1);C.getPoint(s,cam.position);cam.quaternion.slerpQuaternions(q0,q1,em(kep(t*1.2,0,1)));cam.fov=tron(f0,58,em(t));cam.updateProjectionMatrix()});
 if(!dungPhim()&&!xongDung){window.__cho=1;$('bd').textContent='Đang mở ảnh vệ tinh';$('bay').style.opacity=1;await(pb&&!pb.hong?Promise.race([dung,new Promise(r=>pb.addEventListener('canplay',r,{once:true}))]):dung);window.__cho=0}
 $('bay').style.opacity=1;let huy=false;$('bo').style.display='block';boQua=()=>huy=true;chup();
 if(dungPhim()){
  // trụ sở: phim bay thật
  $('bd').textContent=d.loai;pb.currentTime=0;pb.playbackRate=1.2;pb.style.opacity=1;let het=false;pb.onended=()=>het=true;try{await pb.play()}catch{het=true}che='phim';tan(700,.35);
  while(!het&&!huy&&!pb.hong&&!(pb.duration&&pb.currentTime>pb.duration-.75))await ngu(60)
 }else{
  await dung;const h1=h0*kM,h3=.36,ve=t=>{const e=1-Math.pow(1-t,2.15),h=Math.exp(tron(Math.log(h1),Math.log(h3),e)),n=62*em(kep((t-.12)/.8,0,1))*Math.PI/180,g=46*em(t)*Math.PI/180,r=h*Math.tan(n);camB.position.set(-Math.sin(g)*r,-Math.cos(g)*r,SB.dat+h);const huong=V(-camB.position.x,-camB.position.y,-h).normalize();camB.quaternion.copy(quat(camB.position,huong,n<.02?V(Math.sin(g),Math.cos(g),0):V(Math.sin(g)*Math.cos(n),Math.cos(g)*Math.cos(n),Math.sin(n))));camB.near=h*.12;camB.far=h*60+4200;camB.updateProjectionMatrix();SB.U.cam.value.copy(camB.position);SB.U.cao.value=h;$('bd').textContent='Độ cao '+soKm(h);$('dich').style.opacity=h<9?1:0};
  SB.U.g.value=0;window.__bay=t=>{window.__giu=t;ve(t)};window.__giu=null;ve(0);che='bay';tan(650);let het=false;chay(7600,t=>{if(window.__giu==null&&!huy)ve(t);if(t>=1)het=true});while(!het&&!huy)await ngu(40);
  // ảnh thật của đơn vị nở ra từ đúng điểm vừa đáp xuống
  const im=document.createElement('img');im.src=TL(`don-vi/${d.khoa||k}-man.jpg`);im.className='anh-toi';document.body.append(im);await im.decode().catch(()=>0);$('dich').style.opacity=0;$('bd').textContent=d.loai;
  await chay(huy?300:2600,t=>{im.style.opacity=em(kep(t*2.6,0,1));im.style.transform=`scale(${1.16-.10*em(t)})`});im.id='anhtoi'}
 window.__cho=1;await nap2.catch(()=>0);window.__cho=0;$('bay').style.opacity=0;$('bo').style.display='none';
 // vào phòng: cảnh cũ phóng lên và tan ra, phòng hiện dần, lời chào nổi
 P=dvi;dvHT=k;await P.dat(0);const y=cam.position.y;cam.fov=fov=fovD=vh();che='phong';const cu=pb&&pb.style.opacity=='1'?pb:$('anhtoi');chaoMung(d.ten);
 await chay(1500,t=>{const e=em(t);cam.position.y=y-1.5*(1-em5(t));if(cu){cu.style.opacity=1-e;cu.style.transform=`scale(${1.06+.22*e})`}});cam.position.y=y;if(cu==pb&&pb){pb.pause();pb.style.transform=''}else cu?.remove();
 document.body.classList.remove('bay');$('nve').hidden=false;ban=false;veMuc();nhac.nho(1);setTimeout(()=>{if(P==dvi&&!ban)noi()},3600);document.title=d.ten}
/** Hướng nhìn + trục lên thành quaternion máy quay. */
function quat(p,h,len){const m=new T.Matrix4().lookAt(V(0,0,0),h,len);return new T.Quaternion().setFromRotationMatrix(m)}
/* ---------- Phòng đơn vị ---------- */
const anhJS=u=>new Promise((r,l)=>{const i=new Image;i.onload=()=>r(i);i.onerror=l;if(window.TEP)i.crossOrigin="anonymous";i.src=TL(u)});
const veCanvas=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.NoColorSpace;t.anisotropy=AN;return t};
const goi=(x,s,w)=>{const o=[];let d='';for(const c of s.split(' ')){if(x.measureText(d+' '+c).width>w&&d){o.push(d);d=c}else d=d?d+' '+c:c}o.push(d);return o};
const GE='Cambria,"Times New Roman",serif',SA='"Segoe UI",system-ui,sans-serif';let logo;
/** Chữ vừa một dòng: hạ cỡ dần, quá nhỏ thì ngắt hai dòng. */
function chuDuoi(x,t,w,y,co){let c=co;do x.font=`600 ${c}px ${SA}`;while(x.measureText(t).width>w&&--c>co*.68);const L=x.measureText(t).width>w?goi(x,t,w):[t];if(L.length>2){L.length=2;L[1]=L[1].replace(/[\s,;.]+\S*$/,'')+'…'}L.forEach((l,i)=>x.fillText(l,w/2+x._le,y+(i-(L.length-1)/2)*c*1.22))}
/** Vẽ ảnh vào khung W x W/1,42 kèm dải chú thích. Ảnh lệch tỉ lệ nhiều thì đặt trên nền giấy, không cắt mất người. */
const tranhAnh=(im,chu,W,day=.125)=>veCanvas(W,Math.round(W/1.42),(x,w,h)=>{const d=Math.round(h*day),H=h-d,ti=im.width/im.height,tk=w/H;x.imageSmoothingQuality='high';
 if(Math.min(ti,tk)/Math.max(ti,tk)>.86){const s=Math.max(w/im.width,H/im.height),a=im.width*s,b=im.height*s;x.drawImage(im,(w-a)/2,(H-b)*.4,a,b)}else{x.fillStyle='#ece2cf';x.fillRect(0,0,w,H);const s=Math.min(w*.95/im.width,H*.95/im.height),a=im.width*s,b=im.height*s,X=(w-a)/2,Y=(H-b)/2;x.shadowColor='rgba(60,30,10,.45)';x.shadowBlur=w*.012;x.shadowOffsetY=w*.004;x.drawImage(im,X,Y,a,b);x.shadowColor='transparent';x.strokeStyle='#fffaf0';x.lineWidth=w*.004;x.strokeRect(X,Y,a,b)}
 x.fillStyle='#33100b';x.fillRect(0,H,w,d);x.fillStyle='#c99a45';x.fillRect(0,H,w,Math.max(2,h*.004));x.fillStyle='#fbe2ae';x.textAlign='center';x.textBaseline='middle';x._le=w*.03;chuDuoi(x,chu,w*.94,H+d*.53,h*.043)});
const treoCho=new Set,choTreo=()=>Promise.all([...treoCho]);
const datTranh=(p,n,t)=>{const m=p.mang[n],lan=m.userData.lan=(m.userData.lan||0)+1;m.userData.cv=t.image;const q=len(t).then(()=>{if(m.userData.lan!=lan)return t.dispose();const u=m.material.uniforms.a;if(u.value!=den)u.value.dispose();u.value=t}).finally(()=>treoCho.delete(q));treoCho.add(q);return q};
async function chuanBi(k){
 const d=DV[k],q=d.khoa||k,al=ALBUM_DV[q],SO=[0,1,2,3,4,5,6,7],[man,...a]=await Promise.all(['man',...SO].map(i=>anhJS(`don-vi/${q}-${i=='man'?i:'a'+i}.jpg`))),dat=(n,t)=>datTranh(dvi,n,t),MW=!dt&&man.width>2000?2560:1920;
 dat('man',veCanvas(MW,Math.round(MW*1076/1920),(x,w,h)=>{x.imageSmoothingQuality='high';x.drawImage(man,0,0,w,h);x.scale(w/1920,w/1920);w=1920;h=1076;const g=x.createLinearGradient(0,h-300,0,h);g.addColorStop(0,'rgba(20,6,3,0)');g.addColorStop(1,'rgba(20,6,3,.88)');x.fillStyle=g;x.fillRect(0,h-300,w,300);x.textAlign='center';x.fillStyle='#f6d796';let c=78;do x.font=`600 ${c}px ${GE}`;while(x.measureText(d.ten).width>w-160&&--c);x.fillText(d.ten,w/2,h-92);x.fillStyle='#fff3dc';x.font=`400 36px ${SA}`;x.fillText(d.loai,w/2,h-38)}));
 dat('tt',veCanvas(1920,1040,(x,w,h)=>{x.fillStyle='#f7efe0';x.fillRect(0,0,w,h);x.fillStyle='#a3161a';x.fillRect(0,0,w,190);x.drawImage(logo,46,24,142,142);x.fillStyle='#fbe2ae';x.textBaseline='middle';let c=66;do x.font=`600 ${c}px ${GE}`;while(x.measureText(d.ten).width>w-290&&--c);x.fillText(d.ten,226,98);x.textBaseline='alphabetic';x.fillStyle='#3a1a12';x.font=`400 42px ${SA}`;let y=276;for(const l of goi(x,d.mota,w-130)){x.fillText(l,64,y);y+=58}y+=36;for(const[a,b]of d.o){x.strokeStyle='#d9c39a';x.lineWidth=2;x.beginPath();x.moveTo(64,y-14);x.lineTo(w-64,y-14);x.stroke();x.font=`400 36px ${SA}`;x.fillStyle='#8a5a3a';x.fillText(a,64,y+52);x.font=`600 44px ${SA}`;x.fillStyle='#5d0f10';const ls=goi(x,b,700);ls.forEach((l,i)=>x.fillText(l,620,y+54+i*54));y+=104+(ls.length-1)*54}
  // bản đồ vị trí nhỏ, chấm đỏ là đơn vị
  const I=texSB.image,S=I.width,a0=.03,a1=.93,b0=.17,b1=.76,mw=440,mh=mw*(b1-b0)/(a1-a0),mx=w-64-mw,my=h-60-mh,l=LOP[k+'-1'],px=mx+((l.x-LOP.tinh.x)/.0051+.5-a0)/(a1-a0)*mw,py=my+((l.y-LOP.tinh.y)/.0051+.5-b0)/(b1-b0)*mh;x.drawImage(I,a0*S,b0*S,(a1-a0)*S,(b1-b0)*S,mx,my,mw,mh);x.strokeStyle='#a3161a';x.lineWidth=5;x.strokeRect(mx,my,mw,mh);x.beginPath();x.arc(px,py,13,0,7);x.fillStyle='#e0141c';x.fill();x.strokeStyle='#fff';x.lineWidth=5;x.stroke()}));
 for(const[i,im]of a.entries()){dat('a'+i,tranhAnh(im,al[i][0],dt?1136:1704,.10));dvi.mang['a'+i].userData.ten2=al[i][0];await ngu(24)}dvi.mang.man.userData.ten2=dvi.mang.tt.userData.ten2=d.ten;await dungBan(k);await Promise.all([0,1,2].map(i=>dvi.lay(i)));await choTreo();dungDau(dvi);await R.compileAsync(dvi.s,cam)}
let ban3d;
/** Địa hình tròn của đơn vị đặt trên bàn giữa phòng: bán kính 4,5 km quanh trụ sở. */
async function dungBan(k){const[t1,t2,c]=await Promise.all([kc(`ve-tinh/${k}-1.jpg`),kc(`ve-tinh/${k}-2.jpg`),doCao(`ve-tinh/${k}-cao.png`)]);if(ban3d){dvi.s.remove(ban3d);ban3d.material.uniforms.m.value.dispose();ban3d.material.uniforms.m2.value.dispose();ban3d.geometry.dispose()}
 const n=260,r=1.26,tl=.23,p=[],u=[],no=[],id=[],km=9.718,s=r/(km*2*tl)/1000*1.8,H=(a,b)=>layCao(c,a,b);let nho=1e9;for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const X=(i/n*2-1),Y=(j/n*2-1),a=.5+X*tl,b=.5-Y*tl,h=H(a,b);nho=Math.min(nho,h);const e=.003,dx=(H(a+e,b)-H(a-e,b))/(4*e*km*1000)*1.8,dy=(H(a,b-e)-H(a,b+e))/(4*e*km*1000)*1.8,l=Math.hypot(dx,dy,1);p.push(X*r,Y*r,h*s);u.push(a,1-b);no.push(-dx/l,-dy/l,1/l)}
 for(let i=2;i<p.length;i+=3)p[i]=.808+p[i]-nho*s;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const k=j*(n+1)+i;id.push(k,k+1,k+n+2,k,k+n+2,k+n+1)}const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setAttribute('normal',new T.Float32BufferAttribute(no,3));g.setIndex(id);
 ban3d=new T.Mesh(g,new T.ShaderMaterial({side:T.DoubleSide,uniforms:{m:{value:t1},m2:{value:t2},g:{value:0}},vertexShader:`varying vec2 u,q;varying vec3 n;void main(){u=uv;n=normal;q=position.xy/1.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform sampler2D m,m2;uniform float g;varying vec2 u,q;varying vec3 n;void main(){float d=length(q);if(d>.838)discard;vec3 c=texture2D(m,u).rgb;vec2 k=(u-.5)*(.00026/.00006)+.5;float e=max(abs(k.x-.5),abs(k.y-.5))*2.;c=mix(c,texture2D(m2,k).rgb,1.-smoothstep(.7,.99,e));c*=.45+.75*clamp(dot(normalize(n),vec3(${NANG.x},${NANG.y},${NANG.z}))*1.2+.1,0.,1.4);float f=fract(g*.4);c=mix(c,vec3(1.,.82,.36),smoothstep(.006,0.,abs(d-f*.16))*(1.-f));c=mix(c,vec3(.93,.70,.32),smoothstep(.826,.832,d));gl_FragColor=vec4(min(c*1.12,1.),1.);}`}));ban3d.position.set(0,.3,0);dvi.s.add(ban3d)}
async function vePhong(){if(ban||P==chinh)return;ban=true;ngungNoi();Dai.dung();dongBang();$('chao').classList.remove('hien');const cu=P,ve=P==dvi?2:veDiem;await chinh.lay(ve);chup();P=chinh;dvHT=null;await P.dat(ve);boPhu(cu);const z=cam.position.z,n_=ve==2?.7:.12;const a=tan(1100,.18);await chay(1300,t=>{cam.position.z=z+n_*(1-em5(t))});await a;cam.position.z=z;$('nve').hidden=true;ban=false;veMuc();document.title='Phòng truyền thống Hải quan khu vực VIII'}
/* ---------- Thư viện ảnh, phòng nhạc ---------- */
const PHU={};let veDiem=1;
/** Rời phòng trên điện thoại thì trả bộ nhớ tranh và ảnh 360 của phòng đó. */
function boPhu(p){if(!dt||p==dvi||p==chinh)return;for(const m of Object.values(p.mang)){const v=m.material.uniforms.a.value;if(v!=den)v.dispose();m.geometry.dispose();m.material.dispose()}for(const t of Object.values(p.pano))t.dispose();for(const k in PHU)if(PHU[k]==p)delete PHU[k]}
const anhKho=(m,n)=>{const v=KHO[m].anh,i=v.findIndex(a=>a[0]==n);return[v[i],i]};
/** Treo ảnh tư liệu cho thư viện, theo khoảng cách tới chỗ đứng. */
async function treoThuVien(p,i){const c=V(...p.diem[i].vt),L=Object.entries(TREO).flatMap(([m,a])=>a.map((n,j)=>({m,n,o:p.mang[`${m}-${j}`]}))).filter(x=>x.o).sort((a,b)=>tam(a.o).distanceTo(c)-tam(b.o).distanceTo(c));
 const lam=async x=>{const[a]=anhKho(x.m,x.n),lon=x.o.userData.ten.endsWith('-0');const im=await anhJS(`kho/${a[0]}.webp`);datTranh(p,x.o.userData.ten,tranhAnh(im,a[1],dt?(lon?1200:720):lon?2200:1420));x.o.userData.kho=x};
 kc('tranh/nd-ngang.jpg').then(t=>{p.mang['nd-ngang'].material.uniforms.a.value=t}).catch(()=>0);
 datTranh(p,'man',veCanvas(1920,1080,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#5d0f10');g.addColorStop(1,'#22090a');x.fillStyle=g;x.fillRect(0,0,w,h);x.drawImage(logo,w/2-130,120,260,260);x.textAlign='center';x.fillStyle='#f6d796';x.font=`600 120px ${GE}`;x.fillText('Phim tư liệu',w/2,560);x.fillStyle='#fff3dc';x.font=`400 46px ${SA}`;x.fillText('Chạm vào màn hình để chọn phim',w/2,660);const n=Object.entries(YT).filter(([k])=>!DV[k]&&k!='ks').map(([,v])=>v[0]);x.font=`400 36px ${SA}`;x.fillStyle='#e2c48c';n.forEach((t,i)=>x.fillText(t,w*(i%2?.72:.28),790+(i>>1)*70))}));
 await Promise.all(L.slice(0,10).map(x=>lam(x).catch(()=>0)));(async()=>{for(let n=10;n<L.length;n+=3)await Promise.all(L.slice(n,n+3).map(x=>lam(x).catch(()=>0)))})()}
/** Mặt số đài: dải sóng, kim chỉ và tên bài đang phát. */
let daiCv,daiT,daiK=.1;const veDai=()=>{if(!daiCv)return;const x=daiCv.getContext('2d'),w=daiCv.width,h=daiCv.height,b=Dai.i<0?null:BAIHAT[Dai.i],sang=Dai.phat_;const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,sang?'#ffe2a0':'#d9b777');g.addColorStop(.5,sang?'#ffc862':'#c0964f');g.addColorStop(1,sang?'#e39a35':'#93692e');x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle='#3a1608';x.textAlign='center';x.textBaseline='middle';for(let i=0;i<=60;i++){const X=w*(.04+.92*i/60),c=i%5==0;x.fillRect(X-1.5,h*.30,c?4:2,c?h*.17:h*.09);if(i%10==0){x.font=`600 ${h*.18}px ${SA}`;x.fillText(String(88+i/3|0),X,h*.16)}}let c=h*.32;const t=b?b[1]:'Chạm để chọn bài hát';do x.font=`600 ${c}px ${GE}`;while(x.measureText(t).width>w*.9&&--c);x.fillText(t,w/2,h*.74);x.fillStyle='#c4141a';x.fillRect(w*(.04+.92*daiK)-3,h*.04,6,h*.50);daiT.needsUpdate=true};
const kimDai=()=>{const a=daiK,b=Dai.i<0?.1:(Dai.i+.7)/(BAIHAT.length+.4);if(Math.abs(a-b)<.002)return veDai();chay(900,t=>{daiK=tron(a,b,em(t));veDai()})};Dai.them(kimDai);
/** Hai trang tập ca khúc đang mở trên bàn, theo trang vừa xem. */
async function veSach(p,i){i=kep(i-i%2,0,TRANG.length-2);const W=dt?700:1160,H=Math.round(W/.70);for(const[n,j]of[['alb-t',i],['alb-p',i+1]]){const im=await anhJS(TRANG[j].to);datTranh(p,n,veCanvas(W,H,(x,w,h)=>{x.fillStyle='#f4ecdc';x.fillRect(0,0,w,h);const s=Math.min(w*.95/im.width,h*.95/im.height),a=im.width*s,b=im.height*s;x.imageSmoothingQuality='high';x.drawImage(im,(w-a)/2,(h-b)/2,a,b);const t=n=='alb-t',g=x.createLinearGradient(t?w:0,0,t?w*.86:w*.14,0);g.addColorStop(0,'rgba(60,30,10,.42)');g.addColorStop(1,'rgba(60,30,10,0)');x.fillStyle=g;x.fillRect(0,0,w,h)}))}}
const CHUVN='Hội diễn nghệ thuật quần chúng Cục Hải quan tỉnh Quảng Ninh lần thứ III, năm 2016';
async function treoNhac(p){daiCv=document.createElement('canvas');daiCv.width=1620;daiCv.height=240;daiT=new T.CanvasTexture(daiCv);daiT.colorSpace=T.NoColorSpace;daiT.anisotropy=AN;p.mang.dai.material.uniforms.a.value=daiT;veDai();
 const[b,...n]=await Promise.all([anhJS('khuong/bia-0.webp'),...[0,1,2,3].map(i=>anhJS(`khuong/n${i}.jpg`)),veSach(p,0)]);n.slice(0,4).forEach((im,i)=>datTranh(p,'n'+i,tranhAnh(im,CHUVN,dt?1000:1704,.10)));
 datTranh(p,'bia',veCanvas(dt?1200:2000,dt?795:1326,(x,w,h)=>{const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,'#7d1417');g.addColorStop(1,'#43090c');x.fillStyle=g;x.fillRect(0,0,w,h);x.strokeStyle='#d8ab58';x.lineWidth=w*.003;x.strokeRect(w*.02,w*.02,w*.96,h-w*.04);const H=h*.80,W=H*b.width/b.height;x.shadowColor='rgba(0,0,0,.55)';x.shadowBlur=w*.02;x.shadowOffsetY=w*.006;x.drawImage(b,w*.065,h*.10,W,H);x.shadowColor='transparent';const X=w*.065+W+w*.05,R=w*.94-X;x.textAlign='left';x.fillStyle='#f6d796';let c=w*.062;const dong=['Tiếng hát','Hải quan','Quảng Ninh'];x.font=`600 ${c}px ${GE}`;dong.forEach((t,i)=>x.fillText(t,X,h*.25+i*c*1.16));x.fillStyle='#ed1c24';x.fillRect(X,h*.545,R*.35,h*.008);x.fillStyle='#fff200';x.fillRect(X,h*.553,R*.35,h*.006);x.fillStyle='#fff1d6';x.font=`400 ${w*.0235}px ${SA}`;['Chạm vào đài để nghe 11 bài hát','Chạm vào tập ca khúc để xem bản nhạc'].forEach((t,i)=>x.fillText(t,X,h*(.65+i*.075),R))}))}
/** Vào thư viện hoặc phòng nhạc: cảnh cũ phóng lên rồi tan, phòng mới hiện dần, lời chào nổi. */
async function vaoPhong(k,i=0){
 if(ban||che!='phong')return;if(P==PHU[k]&&P)return di(i);dungDan();if(P!=chinh){await vePhong();if(ban)return}ban=true;dongBang();ngungNoi();window.__cho=1;phuDe('Đang mở '+PHONG[k].ten.toLowerCase());let p;
 try{p=PHU[k]??await new Phong(k).nap();await p.lay(i);if(!PHU[k]){await(k=='thuvien'?treoThuVien(p,i):treoNhac(p));await choTreo();dungDau(p);await R.compileAsync(p.s,cam);PHU[k]=p}}catch(e){console.error(e);window.__cho=0;ban=false;phuDe('Chưa mở được phòng này. Kiểm tra kết nối mạng rồi thử lại.');setTimeout(()=>phuDe(''),5000);return}
 window.__cho=0;phuDe('');veDiem=P.o;chup();P=p;dvHT=null;await P.dat(i);fov=fovD=vh();const c=cam.position.clone(),h=huongCam().setZ(0).normalize();chaoMung(PHONG[k].ten);const a=tan(1300,.20);await chay(1600,t=>{cam.position.copy(c).addScaledVector(h,-.7*(1-em5(t)))});await a;cam.position.copy(c);
 $('nve').hidden=false;ban=false;veMuc();document.title=PHONG[k].ten;setTimeout(()=>{if(P==p&&!ban)noi()},2600)}
/* ---------- Album, phim, việc làm được tại chỗ ---------- */
const moKho=(m,n=0)=>Album.mo(KHO[m].ten,KHO[m].anh.map(a=>({to:`kho/${a[0]}.webp`,nho:`kho/${a[0]}-n.webp`,chu:a[1],rong:a[2],cao:a[3]})),n);
const moDV=(k,n=0)=>{const q=DV[k].khoa||k;Album.mo(DV[k].ten,ALBUM_DV[q].map((a,i)=>({to:`don-vi/al/${q}-${i}.webp`,nho:`don-vi/al/${q}-${i}-n.webp`,chu:a[0],rong:a[1],cao:a[2]})),n)};
const moSachBan=k=>moSach(k,i=>{const p=PHU.phongnhac;if(p)veSach(p,i).catch(()=>0)});
const bangYT=(ten,muc)=>moBang(ten,n=>{dsYT(n,muc,(id,t)=>chieu(id,t,true));n.append(E_('p','nho','Phim phát ngay trên màn hình trong phòng, cần có mạng. Muốn xem lớn thì bấm Toàn màn hình.'))});
const bangKho=()=>moBang('Thư viện ảnh tư liệu',n=>{for(const[m,v]of Object.entries(KHO)){const b=E_('button','kho'),a=E_('img');a.src=TL(`kho/${TREO[m]?.[0]||v.anh[0][0]}-n.webp`);a.alt='';a.loading='lazy';const t=E_('div');t.append(E_('b','',v.ten),E_('span','',v.anh.length+' ảnh'));b.append(a,t);b.onclick=()=>moKho(m);n.append(b)}n.append(E_('p','nho','Ảnh và chú thích do đơn vị cung cấp.'))});
/** Nút việc ở mép phải: chỉ hiện những gì xem được ở đúng chỗ đang đứng. */
function veViec(){const n=$('hd'),L=[],o=P.o,k=dvHT&&(DV[dvHT].khoa||dvHT);n.innerHTML='';
 if(P==chinh){if(o==1||o==0)L.push(['Vào thư viện ảnh',()=>vaoPhong('thuvien')],['Vào phòng nhạc',()=>vaoPhong('phongnhac')]);if([4,6,7,8].includes(o))L.push(['Xoay xem trang phục',()=>moNom()]);if([4,5,6,8,9].includes(o))L.push(['Ảnh hình thành, phát triển',()=>moKho('I')]);if(o==9)L.push(['Ảnh Đảng, Nhà nước quan tâm',()=>moKho('V')]);if(o==3)L.push(['Tấm gương điển hình',()=>moKho('VII')]);if(o>=16)L.push(['Phim chống buôn lậu',()=>bangYT('Phim chống buôn lậu',['buonlau'])]);if([10,13].includes(o))L.push(['Ảnh hoạt động nghiệp vụ',()=>moKho('III')]);if(o==15)L.push(['Chọn phim',bangPhim])}
 else if(P==dvi){L.push([`Album ảnh (${ALBUM_DV[k].length})`,()=>moDV(dvHT)]);if(YT[k])L.push(['Phim về đơn vị',()=>bangYT(DV[dvHT].ten,[k])])}
 else if(P.k=='thuvien')L.push(['Chọn tập ảnh',bangKho],['Phim tư liệu',bangPhim]);else L.push(['Mở đài',moDai],['Xem tập khuông nhạc',()=>moSachBan('bia')]);
 for(const[t,f]of L){const b=E_('button','',t);b.onclick=()=>{dungDan();f()};n.append(b)}}
const moDai=()=>bangDai(moBang,moSachBan),moNom=k=>{ngungNoi();Nom.mo(NOM,k||'ngan-nam')};
/* ---------- Giao diện ---------- */
let tLoi;function veMuc(){const n=$('dm');n.innerHTML='';const L=P==chinh?KHU:P.diem.map((d,i)=>[d.ten,i]),gan_=P==chinh?[0,1,2,3,5,5,5,7,5,5,11,11,11,13,11,15,16,16,16,16][P.o]:P.o;L.forEach(([ten,i])=>{const b=document.createElement('button');b.textContent=ten;if(i==gan_)b.className='on';b.onclick=()=>{dungDan();typeof i=='string'?vaoPhong(i):di(i)};n.append(b)});veViec();const on=n.querySelector('.on');if(on)n.scrollTo({left:on.offsetLeft-innerWidth/2+on.offsetWidth/2,behavior:'smooth'});veSoDo()}
/* ---------- Thuyết minh: giọng đọc + phụ đề ---------- */
let doc=true,am=new Audio,ds_=0;am.preload='auto';
const phuDe=t=>{$('loi').textContent=t;$('loi').style.opacity=t?1:0};
/** Phụ đề chạy theo câu; có giọng thì theo giờ của tệp tiếng, không thì tự ước theo độ dài câu. */
function noi(){if(Tivi.mo)return;ngungNoi();const m=++ds_,l=P==chinh?LOI[P.o]:P!=dvi?PHONG[P.k].loi[P.o]:P.o==0?LOIDV[dvHT]:P.o==1?'Ảnh tư liệu của đơn vị. Chạm vào ảnh để mở cả tập.':'Thông tin và địa bàn quản lý của đơn vị.',tep=P==chinh?P.o:P!=dvi?`${P.k}-${P.o}`:P.o==0?'dv-'+dvHT:null;if(!l)return;
 const c=l.match(/[^.]+\.?/g).map(x=>x.trim()).filter(Boolean),dai=c.map(x=>x.length+8),tg=dai.reduce((a,b)=>a+b,0);const chayPD=T_=>{const t0=performance.now();const g=()=>{if(m!=ds_)return;const k=(performance.now()-t0)/T_;if(k>=1.12)return phuDe('');let s=0,i=0;for(;i<c.length-1;i++){s+=dai[i]/tg;if(k<s)break}if($('loi').textContent!=c[i]||$('loi').style.opacity!='1'){phuDe(c[i]);theoCau(i)}setTimeout(g,120)};g()};
 if(doc&&tep!=null&&!Dai.phat_){am.src=TL(`tieng/${tep}.mp3`);am.onloadedmetadata=()=>{if(m==ds_)chayPD(am.duration*1000)};am.onerror=()=>{if(m==ds_)chayPD(tg*70)};am.play().catch(()=>{if(m==ds_&&!am.duration)chayPD(tg*70)})}else chayPD(tg*62)}
function ngungNoi(){tatPhim();ds_++;am.pause();phuDe('')}
$('ntm2').onclick=()=>{doc=!doc;$('ntm2').setAttribute('aria-pressed',doc);$('ntm2').textContent=doc?'Thuyết minh: bật':'Thuyết minh: tắt';doc?noi():am.pause()};
/* ---------- Nhạc nền tuỳ chọn ---------- */
const BAN=[['ngay-hoi','Ngày hội','Trống cơm, Lý cây đa, Lý cây bông'],['nang-xuan','Nắng xuân','Sáo trúc, đàn tranh'],['mua-xuan','Mùa xuân','Vivaldi, dàn dây']];
/** Bộ phát nhạc: tự nhỏ lại khi có giọng thuyết minh hoặc phim. Dùng nút âm lượng riêng vì iPhone không cho đổi âm lượng thẳng trên thẻ audio. */
const nhac=(()=>{const a=new Audio;a.loop=true;a.preload='none';a.crossOrigin='anonymous';let cx=null,gn=null,ten=null,to=.5,he=1,nay=0;try{const l=JSON.parse(localStorage.getItem('nhac')||'{}');to=l.to??.5;ten=l.ten===null||BAN.some(b=>b[0]==l.ten)?l.ten:BAN[0][0]}catch{ten=BAN[0][0]}
 const luu=()=>{try{localStorage.setItem('nhac',JSON.stringify({ten,to}))}catch{}},noi_=()=>{if(cx)return;try{cx=new(window.AudioContext||webkitAudioContext);gn=cx.createGain();gn.gain.value=0;cx.createMediaElementSource(a).connect(gn).connect(cx.destination)}catch{gn=null}};
 setInterval(()=>{const co_=!am.paused&&!am.ended||Tivi.phat,d=ten&&!Dai.phat_?to*.55*he*(co_?.28:1):0;nay+=(d-nay)*.09;if(gn)gn.gain.value=nay;else a.volume=kep(nay,0,1);if(!ten&&nay<.004&&!a.paused)a.pause()},50);
 const phat=()=>{if(!ten)return;noi_();cx?.resume?.();const u=XA+'nhac/'+ten+'.m4a';if(!a.src.endsWith('nhac/'+ten+'.m4a')){a.src=u;nay=0}a.play().catch(()=>0);ve()};
 const ve=()=>{$('nnhac').setAttribute('aria-pressed',!!ten);$('nnhac').textContent=ten?'Nhạc: bật':'Nhạc: tắt';document.querySelectorAll('#hnhac [data-b]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.b==(ten||'')))};
 const chon=t=>{ten=t||null;luu();ten?phat():0;ve()};
 return{phat,chon,ve,nho(x){he=x},set to(v){to=v;luu()},get to(){return to},get dang(){return{ten,phat:!a.paused,nay}}}})();
{const h=$('hnhac');for(const[k,t_,m]of[...BAN,['','Tắt nhạc','']]){const b=document.createElement('button');b.dataset.b=k;const x=document.createElement('b');x.textContent=t_;b.append(x);if(m){const y=document.createElement('span');y.textContent=m;b.append(y)}b.onclick=()=>nhac.chon(k);$('dsnhac').append(b)}$('toto').value=nhac.to*100;$('toto').oninput=e=>nhac.to=e.target.value/100;$('nnhac').onclick=e=>{e.stopPropagation();h.hidden=!h.hidden};addEventListener('pointerdown',e=>{if(!h.hidden&&!h.contains(e.target)&&e.target!=$('nnhac'))h.hidden=true});nhac.ve()}
/* ---------- Bảng bên: dòng thời gian, lãnh đạo, phim ---------- */
const bang=$('bang'),E_=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
function dongBang(){bang.classList.remove('mo')}
function moBang(ten,ve){$('bten').textContent=ten;const n=$('bnoi');n.innerHTML='';ve(n);n.scrollTop=0;bang.classList.add('mo')}
const tranhNhin=t=>chinh.mang[t]?tam(chinh.mang[t]):null;
async function veChinh(){if(P!=chinh)await vePhong()}
const bangMoc=()=>moBang('Dòng thời gian',n=>{const g=E_('ol','tengoi');for(const[nam,ten]of TENGOI){const l=E_('li');l.append(E_('b','',nam),E_('span','',ten));g.append(l)}n.append(E_('h3','','Tên gọi qua các thời kỳ'),g,E_('h3','','Các mốc chính'));
 const o=E_('ol','moc');for(const[nam,viec,d,t,doi]of MOC){const l=E_('li',doi?'doi':''),b=E_('button'),v=E_('span');if(doi)v.append(E_('em','',doi));v.append(viec);b.append(E_('b','',nam),v);b.onclick=async()=>{dungDan();if(innerWidth<760)dongBang();await veChinh();await di(d,t&&tranhNhin(t));n.querySelectorAll('.on').forEach(x=>x.classList.remove('on'));l.classList.add('on')};l.append(b);o.append(l)}n.append(o)});
const bangLD=()=>moBang('Lãnh đạo qua các thời kỳ',n=>{for(const[d,k]of[['Người đứng đầu đơn vị','ld'],['Phó Cục trưởng','pc']]){n.append(E_('h3','',d));const g=E_('div','ld');for(const[i,x]of Object.entries(LD).filter(x=>x[0].startsWith(k))){const b=E_('button'),a=E_('img');a.src=TL(`tranh/${i}-the.jpg`);a.alt='';a.loading='lazy';b.append(a,E_('b','',x.ten),E_('span','',x.nk.replace('Từ tháng ','').replace(' đến tháng ',' - ')));b.onclick=()=>tieuSu(i);g.append(b)}n.append(g)}});
const bangPhim=()=>moBang('Phim tư liệu',n=>{for(const[k,t,d]of PHIM){const b=E_('button','phim');b.append(E_('b','',t),E_('span','',d));b.onclick=()=>chieu(k,t);n.append(b)}n.append(E_('p','nho','Phim phát ngay trên màn hình trong phòng. Muốn xem lớn thì bấm Toàn màn hình.'));dsYT(n,['lichsu','nam','buonlau','dang','doanthe','doanhnghiep'],(id,t)=>chieu(id,t,true))});
/** Thẻ tiểu sử: ảnh lớn, nhiệm kỳ, quá trình công tác. Chỉ hiện điều có trong tư liệu. */
function tieuSu(i){const x=LD[i],ds=Object.keys(LD),v=ds.indexOf(i);$('tsa').src=TL(`tranh/${i}-the.jpg`);$('tsa').alt='Chân dung '+x.ten;$('tsc').textContent=x.cv;$('tst').textContent=x.ten;$('tsn').textContent=x.nk;const q=$('tsq');q.innerHTML='';if(x.ghi)q.append(E_('p','',x.ghi));if(x.q.length){q.append(E_('h3','','Quá trình công tác'));const o=E_('dl');for(const[a,b,c]of x.q){const h=E_('div',c?'chinh':'');h.append(E_('dt','',a),E_('dd','',b));o.append(h)}q.append(o)}else q.append(E_('p','','Tư liệu hiện có mới ghi nhiệm kỳ, phần quá trình công tác đang được bổ sung.'));q.append(E_('p','nho','Nguồn: '+x.n));$('tstr').onclick=()=>tieuSu(ds[(v+ds.length-1)%ds.length]);$('tss').onclick=()=>tieuSu(ds[(v+1)%ds.length]);$('ts').classList.add('mo');$('tsq').scrollTop=0}
$('tsd').onclick=()=>$('ts').classList.remove('mo');$('ts').onclick=e=>{if(e.target.id=='ts')$('ts').classList.remove('mo')};$('bdong').onclick=dongBang;
$('nmoc').onclick=bangMoc;$('nld').onclick=bangLD;$('nphim').onclick=bangPhim;
/* ---------- Chiếu phim trên màn hình lớn ---------- */
/** Màn hình của phòng đang đứng: phòng đơn vị và thư viện có màn riêng, còn lại dùng ti vi lớn ở gian chiếu phim. */
const manHinh=()=>P==chinh?chinh.mang.tivi:P.mang.man||null;
/** Bốn góc màn hình trên trang, tính bằng điểm ảnh; null nếu có góc ở sau lưng. */
function gocMan(o){const a=o.geometry.attributes.position,r=[];for(let i=0;i<4;i++){q_.fromBufferAttribute(a,i).applyMatrix4(cam.matrixWorldInverse);if(q_.z>-.1)return null;q_.applyMatrix4(cam.projectionMatrix);r.push([(q_.x+1)/2*innerWidth,(1-q_.y)/2*innerHeight])}return r}
Tivi.loi=()=>{phuDe('Chưa tải được phim. Kiểm tra kết nối mạng rồi thử lại.');setTimeout(()=>phuDe(''),5000)};
/** Phát phim trên màn hình trong phòng. k: tên tệp trong phim/ hoặc mã YouTube. Khung phim tạo ngay trong cú bấm để iPhone cho phát tiếng, tới nơi mới hiện. */
let luotPhim=0;async function chieu(k,t,laYT=false){if(ban)return;dungDan();dongBang();Dai.dung();ngungNoi();const m=++luotPhim,kh=Tivi.chuan(k,t,laYT,()=>nhac.nho(1));nhac.nho(0);diXem=true;
 try{if(!manHinh())await veChinh();const o=manHinh(),c=tam(o),b=P==chinh?15:P==dvi?0:ganTranh(c);if(P.o!=b)await di(b,c);else await quayToi(c);if(m!=luotPhim||Tivi.khung!=kh)return;ngungNoi();
  const G=o.geometry.boundingBox,r=Math.max(G.max.x-G.min.x,G.max.y-G.min.y),z=G.max.z-G.min.z,d=c.distanceTo(cam.position),tl=innerWidth/innerHeight;fovD=kep(2*Math.atan(Math.max(z/2/.66,r/2/tl/.90)/d)*180/Math.PI,16,dt?88:70);Tivi.hien(()=>gocMan(o))}finally{if(m==luotPhim)diXem=false}}
let diXem=false;const tatPhim=()=>{if(diXem)return;luotPhim++;if(Tivi.tat())fovD=vh()};
/* ---------- Sơ đồ nhỏ ---------- */
const NS='http://www.w3.org/2000/svg',S_=(t,a,c)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);c&&c.append(e);return e};let mui;
function dungSoDo(){const s=$('sodo');for(const[x,y,w,h,i]of[[-9,11.5,18,11.5,0],[-27.4,12.2,18,10.4,16],[-13,-13,26,24.5,1],[-9,-19.5,18,6.5,3],[-39.8,-7,26.8,14,4],[13,-7,26.8,14,10]]){const r=S_('rect',{x,y,width:w,height:h,rx:.6},s);r.onclick=()=>{dungDan();di(i)}}S_('rect',{x:-4.4,y:-2.9,width:8.8,height:5.8,rx:.5,class:'sb'},s);chinh.diem.forEach((d,i)=>{const c=S_('circle',{cx:d.vt[0],cy:-d.vt[1],r:1.15,class:'d'},s);S_('title',{},c).textContent=d.ten;c.onclick=()=>{dungDan();di(i)}});mui=S_('path',{d:'M0-3.1 L2 2 L0 .9 L-2 2Z',class:'m'},s)}
const veSoDo=()=>{$('sodo').style.display=P==chinh?'':'none'};
let tuDan=0;const dungDan=()=>{tuDan++;tuDan=0;$('ntd').setAttribute('aria-pressed','false')};let dan=0;
/** Tự dẫn một vòng: đi hết các điểm, ghé hai bên sa bàn; người xem chạm vào là dừng. */
/** Chờ đọc hết lời ở điểm đang đứng (có tiếng thì theo tiếng, tắt tiếng thì theo độ dài chữ). Màn hình đứng im trong lúc chờ. */
const xongLoi=con=>new Promise(r=>{const t0=performance.now(),l=LOI[P.o]||'';const g=()=>{const t=performance.now()-t0;if(!con()||(doc&&am.duration?am.ended&&t>1500||t>am.duration*1000+6000:t>Math.max(6000,l.length*68)))return setTimeout(r,con()?900:0);setTimeout(g,150)};g()});
/** Tự dẫn: lời nhắc tới đâu thì quay êm tới đó một lần rồi đứng im (HT lệnh 31/12/2026: không lắc qua lắc lại). i: số thứ tự câu. */
function theoCau(i){const n=tuDan&&P==chinh&&NHIN[P.o]?.[i];if(!n)return;const m=dan,y0=yaw,q0=pit,[a,b]=gocToi(V(...n)),y1=gocGan(y0,a);if(Math.abs(y1-y0)+Math.abs(b-q0)<.02)return;chay(1100+Math.min(1500,Math.abs(y1-y0)*900),k=>{if(!tuDan||m!=dan||ban)return;yaw=y0+(y1-y0)*em5(k);pit=q0+(b-q0)*em5(k)})}
async function tuDanDi(){const m=++dan;tuDan=1;$('ntd').setAttribute('aria-pressed','true');const con=()=>tuDan&&m==dan;if(P!=chinh)await vePhong();for(const i of[0,16,17,18,19,1,3,4,5,6,7,8,9,10,11,12,14,13]){if(!con())return;await di(i);if(!con())return;await xongLoi(con)}if(con()){await di(2);dungDan();bayToi('truso')}}
$('ntd').onclick=()=>tuDan?dungDan():tuDanDi();$('nve').onclick=vePhong;$('bo').onclick=()=>boQua&&boQua();$('nng').onclick=()=>$('nguon').style.display='block';$('ndong').onclick=()=>$('nguon').style.display='none';$('ntm').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.();
// xem kỹ một mảng tranh: phóng, kéo bằng chuột hoặc hai ngón
const X={s:1,x:0,y:0};const xv=()=>$('xi').style.transform=`translate(${X.x}px,${X.y}px) scale(${X.s})`;
async function xemTo(o){const nn=o.userData.anh,ma=/^(ld|pc)\d+/.exec(nn);if(ma)return tieuSu(ma[0]);const i=$('xi');i.src=nn.startsWith('dv:')?TL('don-vi/'+nn.slice(3)):o.userData.cv?o.userData.cv.toDataURL('image/jpeg',.9):TL('tranh/'+(dt?o.userData.anh:o.userData.anh.replace('.jpg','-to.jpg')));$('xt').textContent=o.userData.ten2||TRANH[o.userData.anh]||'';$('xem').style.display='block';await i.decode().catch(()=>0);const s=Math.min(innerWidth/i.naturalWidth,(innerHeight-60)/i.naturalHeight)*.96;Object.assign(X,{s,x:(innerWidth-i.naturalWidth*s)/2,y:(innerHeight-40-i.naturalHeight*s)/2});xv()}
/** Bấm vào tranh khi đã đứng gần: ảnh thuộc album thì mở cả tập ở đúng ảnh đó. */
function xemKy(o){const n=o.userData.ten;if(P==chinh){if(n=='h-ks')return bangMoc();return xemTo(o)}
 if(P==dvi){if(/^a\d$/.test(n))return moDV(dvHT,+n[1]);if(n=='man'&&YT[DV[dvHT].khoa||dvHT])return bangYT(DV[dvHT].ten,[DV[dvHT].khoa||dvHT]);if(n=='nd-ngang')return vePhong();return xemTo(o)}
 if(n=='nd-ngang')return vePhong();if(n=='man')return bangPhim();if(o.userData.kho){const x=o.userData.kho;return moKho(x.m,anhKho(x.m,x.n)[1])}if(n=='dai')return moDai();if(n=='bia')return moSachBan('bia');if(n.startsWith('alb'))return moSachBan('tu-hao');if(/^n\d$/.test(n))return Album.mo('Hội diễn nghệ thuật quần chúng',[0,1,2,3].map(i=>({to:`khuong/n${i}.jpg`,nho:`khuong/n${i}.jpg`,chu:CHUVN,rong:1704,cao:1200})),+n[1])}
const phong_=(f,x,y)=>{const n=kep(X.s*f,.05,6);X.x=x-(x-X.x)*n/X.s;X.y=y-(y-X.y)*n/X.s;X.s=n;xv()};$('xdong').onclick=()=>$('xem').style.display='none';$('xem').addEventListener('wheel',e=>{e.preventDefault();phong_(Math.exp(-e.deltaY*.0015),e.clientX,e.clientY)},{passive:false});
{const n=new Map;let kc0=0;const x=$('xem');x.addEventListener('pointerdown',e=>{if(e.target.id=='xdong')return;n.set(e.pointerId,e);x.setPointerCapture(e.pointerId)});x.addEventListener('pointermove',e=>{const o=n.get(e.pointerId);if(!o)return;if(n.size==1){X.x+=e.clientX-o.clientX;X.y+=e.clientY-o.clientY;xv()}n.set(e.pointerId,e);if(n.size==2){const[a,b]=[...n.values()],k=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);if(kc0)phong_(k/kc0,(a.clientX+b.clientX)/2,(a.clientY+b.clientY)/2);kc0=k}});for(const s of['pointerup','pointercancel'])x.addEventListener(s,e=>{n.delete(e.pointerId);kc0=0})}
const tia=new T.Raycaster,chuot=new T.Vector2;let tro_=null,dauTro=null,sen=null,nguoi=null,led=null;const cau=new T.Sphere,hopN=new T.Box3;
/** Danh sách dấu sáng của phòng: đặt ở góc trên bên phải từng bức, trên đầu hình nộm, trên đài. */
const TENDAU={tivi:'Chọn phim',man:'Chọn phim',dai:'Mở đài',bia:'Xem tập ca khúc','h-ks':'Xem dòng thời gian','nd-ngang':'Về đại sảnh'};
function dungDau(p){const L=[];for(const o of Object.values(p.mang)){const n=o.userData.ten,a=o.geometry.attributes.position,q=i=>V().fromBufferAttribute(a,i);if(n.startsWith('alb')&&n!='alb-p'||p==dvi&&n=='man'&&!YT[DV[dvHT]?.khoa||dvHT])continue;
  const A=q(3),B=q(2),C=q(1),ng=V().subVectors(B,A),w=ng.length(),h=B.distanceTo(C),ph=V().crossVectors(ng,V().subVectors(B,C)).normalize().multiplyScalar(-1);ng.normalize();const e=Math.min(.24,w*.16,h*.2),tr=V().subVectors(p.kq,B);if(ph.dot(tr)<0)ph.negate();
  const loai=n=='tivi'||n=='man'?'phim':n=='dai'?'nhac':n=='nd-ngang'?'cua':'xem',P_=n=='tivi'||n=='man'?q(0).add(B).multiplyScalar(.5):B.clone().addScaledVector(ng,-e).add(V(0,0,n=='dai'?.42:-e));if(n=='dai')P_.addScaledVector(ng,-w/2+e);
  const ma=/^(ld|pc)\d+/.exec(o.userData.anh||'');L.push({p:P_.addScaledVector(ph,.07),loai,o,ten:TENDAU[n]||(ma?'Xem quá trình công tác':'Xem ảnh lớn')})}
 if(p==chinh)for(const d of NOM)L.push({p:V(-38.70,d.y,d.cao+.56),loai:'xoay',nom:d.k,ten:'Xoay xem trang phục'});if(p.dau){p.s.remove(p.dau.v);p.dau.v.geometry.dispose();p.dau.v.material.dispose()}p.dau=new DauSang(L,R.getPixelRatio());p.s.add(p.dau.v)}
const biChe=(p,s)=>{q2_.subVectors(p,cam.position).normalize();tia.set(cam.position,q2_);return(tia.intersectObject(P.s.children[0])[0]?.distance??1e9)<s-.12},q2_=V();
/** Tìm thứ nằm dưới con trỏ: cờ đơn vị, mảng tranh, hoặc sàn để bước tới. */
function trung(e){const ds=P.dau?.duoi(e.clientX,e.clientY,cam,biChe);if(ds)return ds.nom?{loai:'nom',k:ds.nom,dau:ds}:ds.o.userData.ten=='dai'?{loai:'dai',dau:ds}:{loai:'tranh',o:ds.o,p:ds.p,dau:ds};chuot.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);tia.setFromCamera(chuot,cam);const kh=tia.intersectObject(P.s.children[0])[0]?.distance??1e9;if(P==chinh){let g0=null,m0=1e9;for(const v of ghim){cau.center.copy(v.p).setZ(v.p.z+caoLogo(v.k));cau.radius=LOGO_R*1.15;const h=tia.ray.intersectSphere(cau,q_);if(h){const l=h.distanceTo(cam.position);if(l<m0&&l<kh+.3){m0=l;g0=v}}}if(g0)return{loai:'ban',g:g0};const s=tia.intersectObject(saban)[0];if(s&&s.distance<kh+.08&&trongBan(s.point)){let g=null,m=.42;for(const v of ghim){const d=v.p.distanceTo(s.point);if(d<m){m=d;g=v}}return{loai:'ban',g}}}
 if(P==chinh&&P.o>3&&P.o<10)for(const d of NOM){hopN.min.set(-39.12,d.y-.34,.42);hopN.max.set(-38.42,d.y+.34,2.28);const h=tia.ray.intersectBox(hopN,q_);if(h&&h.distanceTo(cam.position)<14)return{loai:'nom',k:d.k}}
 if(P==PHU.phongnhac){hopN.min.set(-1.16,3.2,.78);hopN.max.set(-.32,3.75,1.32);if(tia.ray.intersectBox(hopN,q_))return{loai:'dai'}}
 const q=tia.intersectObjects(Object.values(P.mang)).find(x=>x.distance<kh+.05);if(q)return{loai:'tranh',o:q.object,p:q.point};const s=tia.intersectObject(P.s.children[0])[0];return s?{loai:'di',p:s.point}:null}
const trongBan=p=>Math.abs(p.x)<3.98&&Math.abs(p.y)<2.48;
{const n=new Map;let di_=0,t0=0,kc0=0;cv.addEventListener('pointerdown',e=>{n.set(e.pointerId,e);cv.setPointerCapture(e.pointerId);di_=0;t0=performance.now();vy=vp=0;cv.classList.add('nam');if(tuDan)dungDan()});
 let tH=0;cv.addEventListener('pointermove',e=>{const o=n.get(e.pointerId);if(!o){if(!dt&&!ban&&che=='phong'&&performance.now()-tH>90){tH=performance.now();const q=trung(e);tro_=q&&q.g||null;dauTro=q?.dau||P.dau?.L.find(l=>q&&(q.o&&l.o==q.o||q.loai=='nom'&&l.nom==q.k||q.loai=='dai'&&l.loai=='nhac'))||null;cv.classList.toggle('tro',!!q&&(q.loai!='di'&&q.loai!='ban'||!!q.g))}return}const dx=e.clientX-o.clientX,dy=e.clientY-o.clientY;n.set(e.pointerId,e);di_+=Math.abs(dx)+Math.abs(dy);if(ban||che!='phong')return;
  if(n.size==2){const[a,b]=[...n.values()],k=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);if(kc0)fovD=kep(fovD*kc0/k,16,88);kc0=k;return}const s=cam.fov*Math.PI/180/innerHeight;vy=-dx*s;vp=dy*s;yaw+=vy;pit=kep(pit+vp,-1.35,1.35)});
 for(const s of['pointerup','pointercancel'])cv.addEventListener(s,async e=>{const o=n.delete(e.pointerId);kc0=0;if(!n.size)cv.classList.remove('nam');if(!o||s!='pointerup'||di_>9||performance.now()-t0>500||ban||che!='phong')return;const q=trung(e);if(!q)return;if(q.loai=='ban'){if(q.g)bayToi(q.g.k);else if(P.o!=2)di(2);return}
  if(q.loai=='nom')return moNom(q.k);if(q.loai=='dai')return moDai();
  if(q.loai=='tranh'){if(q.o.userData.ten=='tivi'&&P==chinh){if(P.o<14)return di(15);return bangPhim()}const c_=tam(q.o),b=ganTranh(c_);if(b!=P.o&&cam.position.distanceTo(q.p)>(P==chinh?9.5:20))return di(b,c_);return xemKy(q.o)}di(gan(q.p),V().copy(q.p).lerp(cam.position,.0).setZ(1.7))});
 cv.addEventListener('wheel',e=>{e.preventDefault();fovD=kep(fovD+e.deltaY*.03,16,88)},{passive:false})}
const tam=o=>{o.geometry.computeBoundingBox();return o.geometry.boundingBox.getCenter(V())},vung=(x,y)=>y<-11.4?(x<-9.2?4:0):Math.abs(x)<13.4?1:x<0?2:3,gan=p=>P.diem.map((d,i)=>[Math.hypot(d.vt[0]-p.x,d.vt[1]-p.y)+(P==chinh&&(vung(...d.vt)!=vung(p.x,p.y)||i==2)?99:0),i]).sort((a,b)=>a[0]-b[0])[0][1];
/** Điểm đứng đẹp nhất để ngắm một bức tranh: cùng khu, đứng đối diện, cách khoảng 6 m. */
const ganTranh=c=>P.diem.map((d,i)=>[Math.abs(Math.hypot(d.vt[0]-c.x,d.vt[1]-c.y)-6.5)+(P==chinh&&(vung(...d.vt)!=vung(c.x,c.y)&&!(Math.abs(c.x)>8&&Math.abs(c.x)<13.5&&vung(...d.vt)==1)||i==2)?99:0),i]).sort((a,b)=>a[0]-b[0])[0][1];
addEventListener('keydown',e=>{if(e.key=='Escape'){if(Tivi.day)return Tivi.toan(false);if(Tivi.mo)return Tivi.tat();if(Album.dong()||Nom.dong())return;if($('ts').classList.contains('mo'))return $('ts').classList.remove('mo');if(bang.classList.contains('mo'))return dongBang();$('xem').style.display='none';$('nguon').style.display='none';if(P!=chinh&&!ban)vePhong()}if(Album.mo_)return Album.phim(e.key);if(Nom.mo_)return Nom.phim(e.key);if(che!='phong'||ban||/^(INPUT|IFRAME)$/.test(document.activeElement?.tagName))return;if(e.key=='ArrowLeft')yaw-=.12;if(e.key=='ArrowRight')yaw+=.12;if(e.key=='ArrowUp'||e.key=='ArrowDown'){e.preventDefault();const h=e.key=='ArrowUp'?1:-1,ke=P==chinh?LOI_DI.flatMap(([a,b])=>a==P.o?[b]:b==P.o?[a]:[]):P.diem.map((_,i)=>i).filter(i=>i!=P.o);let t=-1,m=.35;for(const i of ke){const d=P.diem[i].vt,x=d[0]-cam.position.x,y=d[1]-cam.position.y,c=h*(x*Math.sin(yaw)+y*Math.cos(yaw))/Math.hypot(x,y);if(c>m){m=c;t=i}}if(t>=0){dungDan();if(h>0)di(t,V(...P.diem[t].vt).add(V(Math.sin(yaw)*6,Math.cos(yaw)*6,.1)));else di(t)}}});
const co=()=>{R.setSize(innerWidth,innerHeight,false);cam.aspect=camB.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();camB.updateProjectionMatrix()};addEventListener('resize',()=>{co();fovD=vh()});
/** Bảng "Tên gọi qua các thời kỳ" treo ở cuối gian lịch sử. */
const veTenGoi=()=>veCanvas(dt?1500:2720,dt?843:1528,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#7d1417');g.addColorStop(1,'#4a0b0e');x.fillStyle=g;x.fillRect(0,0,w,h);x.scale(w/2720,w/2720);w=2720;h=1528;x.textAlign='center';x.fillStyle='#f6d796';x.font=`600 128px ${GE}`;x.fillText('Tên gọi qua các thời kỳ',w/2,196);x.fillStyle='#ed1c24';x.fillRect(w/2-210,246,300,11);x.fillStyle='#fff200';x.fillRect(w/2+90,246,120,11);
 const n=TENGOI.length,y0=372,b=(h-y0-70)/n;x.strokeStyle='#d8ab58';x.lineWidth=6;x.beginPath();x.moveTo(650,y0+b/2);x.lineTo(650,y0+b*(n-.5));x.stroke();TENGOI.forEach(([nam,ten],i)=>{const y=y0+b*(i+.5),c=i==n-1;x.beginPath();x.arc(650,y,c?27:18,0,7);x.fillStyle=c?'#fff200':'#f6d796';x.fill();x.lineWidth=7;x.strokeStyle='#7d1417';x.stroke();x.textBaseline='middle';x.textAlign='right';x.fillStyle='#ffe3a6';x.font=`600 ${c?92:78}px ${GE}`;x.fillText(nam,570,y);x.textAlign='left';x.fillStyle=c?'#fff7dd':'#fff1d6';let s_=c?84:68;do x.font=`${c?700:500} ${s_}px ${SA}`;while(x.measureText(ten).width>w-840&&--s_);x.fillText(ten,740,y)})});
/* ---------- Tivi trên vách: tự chiếu ảnh các đơn vị ---------- */
let tv,tvAnh=[],tvT=-9;async function napTivi(){tvAnh=await Promise.all(Object.entries(DV).map(async([k,d])=>[await anhJS(`don-vi/${d.khoa||k}-man.jpg`),d.ten]));const c=document.createElement('canvas');c.width=1280;c.height=720;tv={c,x:c.getContext('2d'),t:new T.CanvasTexture(c)};tv.t.colorSpace=T.NoColorSpace;tv.t.anisotropy=AN;chinh.mang.tivi.material.uniforms.a.value=tv.t}
function veTivi(g){if(!tv||g-tvT<.066)return;tvT=g;const n=tvAnh.length,i=Math.floor(g/6)%n,f=g%6,x=tv.x,v=(j,a,z)=>{const[im,t]=tvAnh[j];x.globalAlpha=a;const w=1280*z,h=726*z;x.drawImage(im,(1280-w)/2,(726-h)/2,w,h);x.fillStyle='rgba(20,6,3,.72)';x.fillRect(0,630,1280,96);x.fillStyle='#fbe2ae';x.font=`600 44px ${GE}`;x.textAlign='center';x.fillText(t,640,692)};v(i,1,1+.05*f/6);if(f>5.2)v((i+1)%n,(f-5.2)/.8,1);x.globalAlpha=1;tv.t.needsUpdate=true}
/** Tên việc hiện cạnh dấu sáng khi trỏ chuột vào. */
function veTenDau(){const n=$('tendau'),l=!ban&&!Tivi.mo&&che=='phong'?dauTro:null;if(!l||!P.dau.L.includes(l)){n.classList.remove('hien');return}q_.copy(l.p).project(cam);if(q_.z>1)return n.classList.remove('hien');if(n.textContent!=l.ten)n.textContent=l.ten;n.style.transform=`translate(${Math.round((q_.x+1)/2*innerWidth)}px,${Math.round((1-q_.y)/2*innerHeight)}px) translate(-50%,24px)`;n.classList.add('hien')}
/* ---------- Vòng vẽ ---------- */
const q_=V();let tT=0,khung=0;function vong(ms){requestAnimationFrame(vong);const g=ms/1000,d=Math.min(.1,g-tT);tT=g;coVong=true;if(hang.length&&khung%2){const[t,r]=hang.shift();R.initTexture(t);r(t)}const v=viec;viec=[];v.forEach(f=>f());khung++;window.__khung=khung;
 if(che=='phim')return;if(che=='bay'){R.clear();SB.U.g.value+=d;R.render(SB.s,camB);return}
 if(che=='phong'){if(!ban){if(!cv.classList.contains('nam')){yaw+=vy;pit=kep(pit+vp,-1.35,1.35);vy*=.92;vp*=.92}}fov+=(fovD-fov)*.12;cam.fov=fov;cam.updateProjectionMatrix();cam.quaternion.copy(quat(null,huongCam(),V(0,0,1)))}
 if(P==chinh){saban.material.uniforms.g.value=g;if(!Tivi.mo)veTivi(g);mui&&mui.setAttribute('transform',`translate(${cam.position.x} ${-cam.position.y}) rotate(${yaw*57.2958})`);const xa_=[1,2,3].includes(P.o)||ban;for(const v of ghim){const x=cam.position.x-v.p.x,y=cam.position.y-v.p.y;v.la.visible=xa_||Math.hypot(x,y)<30;v.la.rotation.z=g*.85+v.a*8;v.la.position.z=caoLogo(v.k)+Math.sin(g*1.3+v.a*20)*.012;const to=v==tro_?1.22:1;v.la.scale.setScalar(v.la.scale.x+(LOGO_R*to-v.la.scale.x)*.14)}}else if(ban3d)ban3d.material.uniforms.g.value=g;
 if(P==chinh){sen?.nhip(g,cam);led?.nhip(g);nguoi?.nhip(cam)}if(P.dau){P.dau.nhip(g,d,che=='phong'&&!ban&&!Tivi.mo);P.dau.chi(dauTro)}
 Net.nhip(d,g);R.clear();R.render(P.s,cam);cam.updateMatrixWorld();cam.matrixWorldInverse.copy(cam.matrixWorld).invert();Tivi.nhip();veTenDau();
 const hien=P==chinh&&che=='phong'&&[1,2,3].includes(P.o)&&P.u.t.value<.02;const day=[];for(const v of ghim){q_.copy(v.p).setZ(v.p.z+caoLogo(v.k)+LOGO_R+.05).project(cam);const ok=hien&&q_.z<1&&Math.abs(q_.x)<1.02&&Math.abs(q_.y)<1.02;v.h.style.display=v.i.style.display=ok?'':'none';if(ok)day.push({v,x:(q_.x+1)/2*innerWidth,y:(1-q_.y)/2*innerHeight,z:q_.z})}
 // nhãn không đè nhau: nhãn xa hơn bị đẩy lên trên
 day.sort((a,b)=>b.y-a.y);const da=[];for(const e of day){const w=e.v.w??=e.v.h.offsetWidth;let y=e.y-38;for(let l=0;l<9;l++){const c=da.find(o=>Math.abs(o.x-e.x)<(o.w+w)/2+5&&Math.abs(o.y-y)<33);if(!c)break;y=c.y-34}da.push({x:e.x,y,w});e.v.h.style.transform=`translate(${e.x-w/2}px,${y}px)`;e.v.i.style.transform=`translate(${e.x}px,${y+28}px)`;e.v.i.style.height=Math.max(6,e.y-y-26)+'px'}}
/* ---------- Khởi động ---------- */
(async()=>{co();fov=fovD=vh();$('lg').src=$('lg2').src=TL('logo.png');if(window.TEP){$('ct1').style.backgroundImage=`url(${TL('cong-t.jpg')})`;$('ct2').style.backgroundImage=`url(${TL('cong-p.jpg')})`}logo=await anhJS('logo.png');chinh=new Phong('baotang');dvi=new Phong('donvi2');P=chinh;LOP=await js('ve-tinh/lop.json');dungLogo(await js('logo3d.json'));buoc();
 await Promise.all([chinh.nap().then(()=>buoc()),dvi.nap().then(()=>buoc()),kc('ve-tinh/tinh.jpg').then(t=>{texTinh=t;buoc()}),kc('ve-tinh/saban.jpg').then(t=>{texSB=t;buoc()}),kc('ve-tinh/ranh.png').then(t=>{texRanh=t;buoc('Đang dựng sa bàn')}),doCao('ve-tinh/cao.png').then(t=>{caoTinh=t;buoc()})]);dungSaBan();
 chinh.mang['h-ks'].userData.anh='';chinh.mang['h-ks'].userData.ten2='Tên gọi qua các thời kỳ';const treo=async m=>{const n=m.userData.anh;m.material.uniforms.a.value=await kc(n.startsWith('dv:')?'don-vi/'+n.slice(3):'tranh/'+(dt||window.TEP&&!TEP['tranh/'+n.replace('.jpg','-to.jpg')]?n:n.replace('.jpg','-to.jpg')))},LED=['h-11','h11','h-10','h10'].map(n=>chinh.mang[n]),tr=Object.values(chinh.mang).filter(m=>m.userData.anh.endsWith('.jpg')&&!LED.includes(m)).sort((a,b)=>tam(a).distanceTo(V(0,-9,2))-tam(b).distanceTo(V(0,-9,2)));
 await Promise.all(tr.slice(0,7).map(m=>treo(m).then(()=>buoc('Đang treo tranh'))));napTivi();led=new ManLed(LED,Object.entries(DV).map(([k,d])=>[`${d.khoa||k}-man.jpg`,d.ten]),anhJS,len,dt?1024:1600,AN,GE);(async()=>{await led.xong;for(let i=7;i<tr.length;i+=4)await Promise.all(tr.slice(i,i+4).map(m=>treo(m).catch(()=>0)));window.__du=true})();dungSoDo();dungDau(chinh);sen=new Sen(chinh.s,u=>kc(u));nguoi=new MaNoCanh(chinh.s,NOM,u=>kc(u));datTranh(chinh,'h-ks',veTenGoi());
 kc('tranh/nd-ngang.jpg').then(t=>{dvi.mang['nd-ngang'].material.uniforms.a.value=t}).catch(()=>0);
 await P.dat(0);ban=true;const z0=cam.position.y;requestAnimationFrame(vong);buoc();
 // chờ ô nét đầu tiên lên đủ rồi mới mở cổng (tối đa 6 giây), để cửa mở ra là nét ngay
 ban=false;for(let i=0;i<60&&!Net.du;i++)await ngu(100);ban=true;$('cho').style.setProperty('--p',1);$('phan').textContent='100%';$('ct').textContent='Kính mời quý khách';await ngu(700);
 const c=$('cho');c.classList.add('mo');chay(3300,t=>{cam.position.y=z0-2.0*(1-em5(t))}).then(()=>{cam.position.y=z0;ban=false;veMuc();napTruoc();noi();window.__san=true});setTimeout(()=>c.remove(),3300);
 const cham=()=>{nhac.phat();if(doc&&am.paused&&!am.currentTime&&P==chinh&&!ban)noi()};for(const s of['pointerup','keydown'])addEventListener(s,cham,{once:true});window.__app={V,nhac,vaoPhong,Album,Dai,Nom,moKho,moDV,moSachBan,moDai,moNom,bangKho,bangYT,xemKy,get phu(){return PHU},get soLogo(){return hinhLogo.attributes.position.count/3},cam,get goc(){return yaw},chaoMung,get net(){return Net},set fov(v){fovD=v},Tivi,get dau(){return P.dau},tieuSu,bangMoc,bangLD,bangPhim,chieu,di,bayToi,vePhong,xemTo,get P(){return P},get ban(){return ban},get che(){return che},xoay(d){yaw+=d},set yaw(v){yaw=v},set pit(v){pit=v}}})().catch(e=>{console.error(e);$('ct').textContent='Không mở được: '+e.message});
