/** Sáu ma nơ canh mặc trang phục Hải quan trong tủ kính: tấm ảnh tách nền đứng trên bục, quay mặt về khách, có bóng dưới chân.
 * Cỡ người theo lệnh HT 31/12/2026: nam 180 cm, nữ 170 cm. */
import * as T from 'three';
const X=-38.77,Z=.418;   // tâm sáu bục và mặt bục, khớp tủ trang phục trong ma/baotang.py
export class MaNoCanh{
 /** ds: NOM (k, y, cao, chân, tỉ); tai(tên): hàm nạp kết cấu trả Promise<Texture>. */
 constructor(s,ds,tai){this.m=[];const bg=new T.PlaneGeometry(.62,.44),bm=new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;void main(){float d=length(u);gl_FragColor=vec4(0.,0.,0.,.55*pow(max(0.,1.-d),1.4));}'});
  for(const d of ds){const b=new T.Mesh(bg,bm);b.position.set(X,d.y,Z+.002);b.renderOrder=2;s.add(b);
   const h={value:null},g=new T.PlaneGeometry(d.cao*d.ti,d.cao);g.translate(0,d.cao/2,0);g.rotateX(Math.PI/2);
   const v=new T.Mesh(g,new T.ShaderMaterial({uniforms:{h},transparent:true,side:T.DoubleSide,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform sampler2D h;varying vec2 u;void main(){vec4 c=texture2D(h,u);if(c.a<.25)discard;gl_FragColor=vec4(c.rgb*mix(.80,1.,smoothstep(0.,.35,u.y)),smoothstep(.25,.8,c.a));}'}));
   v.position.set(X,d.y,Z-.008);v.renderOrder=3;v.visible=false;s.add(v);this.m.push(v);tai(`nom/${d.k}/dung.webp`).then(t=>{h.value=t;v.visible=true})}}
 /** Quay tấm về phía người xem, tối đa 50 độ so với hướng mặt tủ để không lộ là tấm phẳng. */
 nhip(cam){for(const v of this.m){const a=Math.atan2(cam.position.y-v.position.y,cam.position.x-X);v.rotation.z=Math.PI/2+Math.max(-.87,Math.min(.87,a))}}}
