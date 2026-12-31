/** Đàn chim Lạc lượn trôn ốc và mặt trống đồng xoay rất chậm trên trần đại sảnh.
 * HT lệnh 31/12/2026: "đàn chim lạc kia quay nhẹ kiểu trôn ốc cho đẹp, trống đồng nóc nhà cũng hơi xoay 1 chút". */
import * as T from 'three';
const SO=96,VONG=95,TRONG=420;   // số chim; giây để một con lượn từ dưới lên trên; giây mặt trống quay hết một vòng
const bam=n=>{const v=Math.sin(n*91.7+4.1)*43758.5453;return v-Math.floor(v)};
export class ChimLac{
 /** s: cảnh đại sảnh; luoi: {p,i} từ chim.json; trong: kết cấu mặt trống nhìn từ dưới lên; H: cao trần. */
 constructor(s,luoi,trong,H=11){this.u={g:{value:0}};
  const g=new T.InstancedBufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(luoi.p,3));g.setIndex(luoi.i);const a=[],b=[];for(let i=0;i<SO;i++){const r=k=>bam(i*7+k);a.push((i+.5)/SO,i%2,(r(1)-.5)*.5,.40+.22*r(2));b.push((r(3)-.5)*.36,.12+.22*r(4),r(5)*6.283,(r(6)-.5)*.38)}
  g.setAttribute('a',new T.InstancedBufferAttribute(new Float32Array(a),4));g.setAttribute('b',new T.InstancedBufferAttribute(new Float32Array(b),4));g.instanceCount=SO;
  this.chim=new T.Mesh(g,new T.ShaderMaterial({uniforms:this.u,side:T.DoubleSide,vertexShader:`attribute vec4 a,b;uniform float g;varying vec3 w;varying float m;
   void main(){float t=fract(a.x+g/${VONG}.),v=6.2831853*(1.35*t+a.y*.5)+g*.018;float R=3.1+1.5*sin(t*7.+a.y*2.)+a.z;vec3 c=vec3(R*cos(v),R*sin(v),7.7+3.2*t+b.w);
    // hai đầu đường lượn chim nhỏ dần rồi mất, để vòng lặp không thấy chỗ nối
    float s=a.w*smoothstep(0.,.10,t)*(1.-smoothstep(.90,1.,t));vec3 p=position;float k=max(abs(p.y)-.05,0.);p.z+=k*(.30*sin(g*1.15+b.z)-.02);p.y*=1.-.06*sin(g*1.15+b.z);p*=s;
    float n=b.y,e=-.16+b.x*.3,h=v+1.5707963+b.x;p=vec3(p.x,p.y*cos(n)-p.z*sin(n),p.y*sin(n)+p.z*cos(n));p=vec3(p.x*cos(e)+p.z*sin(e),p.y,-p.x*sin(e)+p.z*cos(e));p=vec3(p.x*cos(h)-p.y*sin(h),p.x*sin(h)+p.y*cos(h),p.z);
    w=p+c;m=t;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
   fragmentShader:`varying vec3 w;varying float m;void main(){vec3 n=normalize(cross(dFdx(w),dFdy(w))),e=normalize(cameraPosition-w);if(dot(n,e)<0.)n=-n;vec3 r=reflect(-e,n);
    // vàng mờ: sáng từ giếng trời phía trên, ấm từ sàn gỗ phía dưới
    float tr=smoothstep(-.5,.9,n.z),ph=pow(max(r.z,0.),5.),ng=pow(max(dot(r,normalize(vec3(.4,-.7,.45))),0.),18.);vec3 c=mix(vec3(.46,.27,.075),vec3(.90,.66,.27),tr);c+=vec3(1.,.86,.55)*(ph*.38+ng*.45);gl_FragColor=vec4(min(c,1.),1.);}`}));
  this.chim.frustumCulled=false;s.add(this.chim);
  this.mat=new T.Mesh(new T.CircleGeometry(3.395,128),new T.ShaderMaterial({side:T.DoubleSide,uniforms:{a:{value:trong},...this.u},vertexShader:`varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`uniform sampler2D a;uniform float g;varying vec2 q;void main(){float v=g*${(6.2831853/TRONG).toFixed(6)};vec2 p=vec2(q.x*cos(v)-q.y*sin(v),q.x*sin(v)+q.y*cos(v));gl_FragColor=vec4(texture2D(a,vec2(.5+p.x/6.8,.5-p.y/6.8)).rgb,1.);}`}));
  this.mat.position.z=H+.42;s.add(this.mat)}
 nhip(g){this.u.g.value=g}
 set hien(v){this.chim.visible=this.mat.visible=v}}
