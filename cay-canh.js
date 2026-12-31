/** Cây, hoa trong phòng truyền thống từng đơn vị: tấm ảnh tách nền luôn quay mặt về khách, lá lay rất khẽ.
 * HT lệnh 31/12/2026: "cây hoa cảnh trong các phòng của các đơn vị đang xấu, vẽ lại bằng flow cho đẹp". */
import * as T from 'three';
/** [x, y, cao (m), tệp, lật]. Khớp bong_chau trong ma/donvi2.py. */
const CHO=[[-6.6,5.35,2.05,'hoa-khanh-tiet',1],[6.6,5.35,2.05,'hoa-khanh-tiet',-1],[-7.1,-5.7,2.45,'cay-bang',1],[7.1,-5.7,2.45,'cay-bang',-1]];
/** Rộng chia cao của từng ảnh. Ghi sẵn vì trang giải phóng ảnh gốc ngay khi lên card hình, đọc image.width lúc đó ra 0 và cây biến mất. */
const TL_={"hoa-khanh-tiet": 0.7485, "cay-bang": 0.5122, "cay-co": 0.7392};
export class CayCanh{
 /** tai(tên): hàm nạp kết cấu; sang: hệ số sáng theo ánh đèn phòng. */
 constructor(s,tai,sang=.96){this.u={g:{value:0},mat:{value:new T.Vector2}};this.m=[];CHO.forEach(([x,y,c,ten,lat],i)=>{const g=new T.PlaneGeometry(1,1,10,14);g.translate(0,.5,0);const v=new T.Mesh(g,new T.ShaderMaterial({transparent:true,side:T.DoubleSide,uniforms:{...this.u,h:{value:null},tl:{value:TL_[ten]}},
   vertexShader:`uniform float g,tl;uniform vec2 mat;varying vec2 t;void main(){vec2 o=vec2(${x.toFixed(3)},${y.toFixed(3)}),d=normalize(mat-o),r=vec2(-d.y,d.x);float h=max(position.y-.36,0.)/.64,k=h*h;
    float l=(sin(g*.9+${i}.*1.9)*.55+sin(g*1.7+position.x*6.+${i}.)*.22+sin(g*2.7+position.y*9.+position.x*8.)*.10)*k*.018;vec3 p=vec3(o+r*(position.x*tl*${c.toFixed(2)}+l),position.y*${c.toFixed(2)}+.004);t=vec2(${lat>0?'uv.x':'1.-uv.x'},uv.y);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
   fragmentShader:`uniform sampler2D h;varying vec2 t;void main(){vec4 c=texture2D(h,t);if(c.a<.28)discard;gl_FragColor=vec4(c.rgb*${sang.toFixed(2)},smoothstep(.28,.72,c.a));}`}));v.frustumCulled=false;v.renderOrder=3;v.visible=false;s.add(v);this.m.push(v);
   (this[ten]??=tai(`cay/${ten}.webp`)).then(k=>{v.material.uniforms.h.value=k;v.visible=true}).catch(()=>0)})}
 nhip(g,cam){this.u.g.value=g;this.u.mat.value.set(cam.position.x,cam.position.y);if(cam.position.distanceTo(this.c||(this.c=new T.Vector3))>.05){this.c.copy(cam.position);const d=v=>{const c=CHO[this.m.indexOf(v)];return-Math.hypot(c[0]-cam.position.x,c[1]-cam.position.y)};[...this.m].sort((a,b)=>d(a)-d(b)).forEach((v,i)=>v.renderOrder=3+i*.01)}}}
