/** Sen sống trong các bể ở đại sảnh: mỗi cụm là một tấm ảnh sen thật tách nền, luôn quay mặt về khách, thân uốn theo gió nhẹ.
 * HT lệnh 31/12/2026: "hoa sen trong chậu phải thật và có hiệu ứng đung đưa nhẹ một chút như trong game". */
import * as T from 'three';
/** Bể: [x0,y0,x1,y1, cao mặt nước, số cụm, chiều cao cụm]. Khớp be_sen trong ma/baotang.py. */
const BE=[[1.7,17.3,6.3,18.7,.75,17,.98],[-6.3,17.3,-1.7,18.7,.75,17,.98],[4.6,13.75,7.9,15,.35,11,.86],[-7.9,13.75,-4.6,15,.35,11,.86],[-8.75,-13,-6.05,-12.2,.33,8,.80]];
const TI=[1100/1063,1020/1100,826/1100];   // rộng / cao từng ảnh
/** Số ngẫu nhiên cố định theo hạt, để lần nào vào cũng thấy bể sen như nhau. */
const bam=n=>{const v=Math.sin(n*127.1+11.7)*43758.5453;return v-Math.floor(v)};
export class Sen{
 /** tai(tên): hàm nạp kết cấu, trả Promise<Texture>. */
 constructor(s,tai){this.u={g:{value:0},mat:{value:new T.Vector2}};this.bo=[];
  const L=[[],[],[]];let h=1;for(const[x0,y0,x1,y1,z,n,cao]of BE)for(let i=0;i<n;i++){const hang=i%3,k=(i-hang)/3,m=Math.ceil(n/3),r=()=>bam(h++);const x=x0+.42+(x1-x0-.84)*((k+.5+(hang-1)*.30+(r()-.5)*.35)/m),y=y1-.26-(y1-y0-.52)*(hang/2)+(r()-.5)*.1,j=hang==0?(r()<.6?2:1):hang==1?(r()<.55?0:1):(r()<.5?0:r()<.5?1:2);
   L[j].push({x:Math.min(x1-.35,Math.max(x0+.35,x)),y,z,c:cao*(1-.13*hang)*(.86+.26*r()),lat:r()<.5?-1:1,p:r()*6.28,sang:.86+.14*r()-(hang==0?.12:0)})}
  L.forEach((D,j)=>{D.sort((a,b)=>b.y-a.y);const goc=[],o=[],c=[],I=[],NX=6,NZ=9;D.forEach(d=>{const b=goc.length/3;for(let a=0;a<=NZ;a++)for(let e=0;e<=NX;e++){goc.push(d.x,d.y,d.z);o.push((e/NX-.5)*TI[j]*d.c,a/NZ*d.c-.07*d.c,d.lat>0?e/NX:1-e/NX,a/NZ);c.push(d.p,d.sang)}for(let a=0;a<NZ;a++)for(let e=0;e<NX;e++){const q=b+a*(NX+1)+e;I.push(q,q+1,q+NX+2,q,q+NX+2,q+NX+1)}});
   const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(goc,3));g.setAttribute('o',new T.Float32BufferAttribute(o,4));g.setAttribute('c',new T.Float32BufferAttribute(c,2));g.setIndex(I);const u={...this.u,h:{value:null}};
   const v=new T.Mesh(g,new T.ShaderMaterial({uniforms:u,side:T.DoubleSide,transparent:true,vertexShader:`attribute vec4 o;attribute vec2 c;uniform float g;uniform vec2 mat;varying vec2 t;varying vec3 l;
    void main(){vec3 p=position;vec2 d=normalize(mat-p.xy);vec2 r=vec2(-d.y,d.x);float h=max(o.w-.06,0.),k=h*h;
     // gió: một luồng lớn quét dọc bể, cộng nhịp riêng từng cụm, cộng rung rất khẽ ở mép lá
     float gio=.6+.4*sin(g*.31+p.x*.35),x=sin(g*.95+p.x*.8+c.x)*.62+sin(g*1.73+c.x*2.3)*.26;x+=sin(g*2.6+o.x*7.+c.x)*.10;
     float s=o.x+x*gio*k*.085,z=o.y-abs(x)*k*.010+sin(g*1.3+o.x*5.+c.x)*k*.008;p.xy+=r*s+d*sin(g*.8+c.x*1.7)*k*.03;p.z+=z;
     t=o.zw;l=vec3(c.y*mix(.50,1.,smoothstep(.04,.42,o.w)));gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader:`uniform sampler2D h;varying vec2 t;varying vec3 l;void main(){vec4 c=texture2D(h,t);if(c.a<.30)discard;gl_FragColor=vec4(c.rgb*l,smoothstep(.30,.75,c.a));}`}));
   v.frustumCulled=false;v.renderOrder=3;v.visible=false;s.add(v);this.bo.push(v);tai(`sen/sen${j+1}.webp`).then(h_=>{u.h.value=h_;v.visible=true})})}
 nhip(g,cam){this.u.g.value=g;this.u.mat.value.set(cam.position.x,cam.position.y)}}
