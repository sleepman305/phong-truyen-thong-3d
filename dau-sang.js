/** Dấu sáng chỉ chỗ bấm được: vòng ánh sáng nhỏ lơ lửng trước hiện vật, ẩn hiện theo nhịp thở, mỗi loại một biểu tượng.
 * HT lệnh 31/12/2026: "kiểu hologram lơ lửng ẩn hiện và có hiệu ứng glowing nhẹ nhàng, tinh tế và … không bị quá to". */
import * as T from 'three';
const LOAI=['xem','phim','xoay','nhac','cua'];
/** Vẽ năm biểu tượng trắng lên một dải ảnh 5 x 96. */
function bieuTuong(){const n=96,c=document.createElement('canvas');c.width=n*5;c.height=n;const x=c.getContext('2d');x.strokeStyle=x.fillStyle='#fff';x.lineWidth=9;x.lineCap=x.lineJoin='round';const o=i=>{x.setTransform(1,0,0,1,i*n+n/2,n/2);x.beginPath()};
 o(0);x.moveTo(-23,0);x.lineTo(23,0);x.moveTo(0,-23);x.lineTo(0,23);x.stroke();
 o(1);x.moveTo(-13,-22);x.lineTo(24,0);x.lineTo(-13,22);x.closePath();x.fill();
 o(2);x.arc(0,0,22,-.4,Math.PI*1.35);x.stroke();x.beginPath();x.moveTo(20,-26);x.lineTo(25,-7);x.lineTo(5,-9);x.closePath();x.fill();
 o(3);x.moveTo(-8,20);x.lineTo(-8,-24);x.lineTo(20,-28);x.lineTo(20,13);x.stroke();x.beginPath();x.arc(-16,20,9,0,7);x.arc(12,13,9,0,7);x.fill();
 o(4);x.moveTo(-22,0);x.lineTo(20,0);x.moveTo(3,-18);x.lineTo(21,0);x.lineTo(3,18);x.stroke();const t=new T.CanvasTexture(c);t.colorSpace=T.NoColorSpace;return t}
let bt=null;
export class DauSang{
 /** L: [{p:Vector3, loai, ten, o}] */
 constructor(L,dpr){this.L=L;const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(L.flatMap(d=>d.p.toArray()),3));g.setAttribute('k',new T.Float32BufferAttribute(L.flatMap((d,i)=>[LOAI.indexOf(d.loai),(i*.618)%1]),2));this.tro=new T.Float32BufferAttribute(new Float32Array(L.length),1);g.setAttribute('tro',this.tro);
  this.u={g:{value:0},hien:{value:0},px:{value:dpr},cao:{value:innerHeight},bt:{value:bt??=bieuTuong()}};
  this.v=new T.Points(g,new T.ShaderMaterial({uniforms:this.u,transparent:true,depthWrite:false,vertexShader:`attribute vec2 k;attribute float tro;uniform float g,px,cao,hien;varying vec2 q;varying float a,r;
   void main(){vec3 p=position;p.z+=.022*sin(g*1.15+k.y*6.283);vec4 e=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*e;float d=-e.z,s=clamp(.17*cao*projectionMatrix[1][1]*.5/d,17.,30.)*(1.+.22*tro);gl_PointSize=s*2.1*px;q=k;r=tro;
   float n=.5+.5*sin(g*1.25+k.y*6.283);a=hien*mix(mix(.34,1.,n*n*(3.-2.*n)),1.,tro)*(1.-smoothstep(13.,18.,d))*smoothstep(.5,1.1,d);}`,
  fragmentShader:`uniform float g;uniform sampler2D bt;varying vec2 q;varying float a,r;
   void main(){vec2 p=(gl_PointCoord*2.-1.)*2.1;float d=length(p),e=fwidth(d)*1.1;if(a<.01||d>2.1)discard;float o=atan(p.y,p.x);
   float vong=1.-smoothstep(.045,.045+e,abs(d-.80));float cung=(1.-smoothstep(.035,.035+e,abs(d-1.03)))*smoothstep(.1,.5,sin(o*3.-g*1.1-q.y*6.));
   float nen=1.-smoothstep(.74,.80,d);float quang=exp(-pow(max(d-.72,0.)*2.3,1.35))*.50*smoothstep(2.1,1.5,d);
   vec2 t=p*vec2(1.)/1.02*.5+.5;float bi=0.;if(t.x>0.&&t.x<1.&&t.y>0.&&t.y<1.)bi=texture2D(bt,vec2((q.x+t.x)/5.,1.-t.y)).a;
   float quet=.90+.10*sin(p.y*20.-g*3.);vec3 xanh=vec3(.10,.55,.98),sang=vec3(.55,.93,1.);
   vec3 c=mix(xanh,vec3(.03,.24,.50),nen);c=mix(c,sang,max(vong,cung));c=mix(c,vec3(1.),bi);float A=max(max(max(vong,cung*.85),bi),max(nen*.52*quet,quang*(1.+.5*r)));gl_FragColor=vec4(c,A*a);}`}));
  this.v.frustumCulled=false;this.v.renderOrder=9}
 nhip(g,d,hien){this.u.g.value=g;this.u.cao.value=innerHeight;const h=this.u.hien;h.value+=((hien?1:0)-h.value)*Math.min(1,d*(hien?2.2:6));this.v.visible=h.value>.01}
 /** Dấu nằm dưới con trỏ (bán kính 20 điểm ảnh), không bị vật khác che. che(p): true nếu bị che. */
 duoi(x,y,cam,che){if(this.u.hien.value<.5)return null;const q=new T.Vector3;let n=null,m=20;for(const l of this.L){const s=l.p.distanceTo(cam.position);if(s>16)continue;q.copy(l.p).project(cam);if(q.z>1)continue;const k=Math.hypot((q.x+1)/2*innerWidth-x,(1-q.y)/2*innerHeight-y);if(k<m&&!che(l.p,s)){m=k;n=l}}return n}
 chi(l){for(let i=0;i<this.L.length;i++){const v=this.L[i]==l?1:0,c=this.tro.getX(i);if(Math.abs(v-c)>.01){this.tro.setX(i,c+(v-c)*.2);this.tro.needsUpdate=true}}}}
