/** Bốn màn hình LED hai bên đại sảnh: trụ sở các đơn vị, 3 giây đổi một ảnh, chuyển mờ êm, mỗi màn một ảnh khác nhau.
 * HT lệnh 31/12/2026: "trang trụ sở của 2 bên là màn hình led hoặc ti vi, ảnh thay đổi khoảng 3 giây 1 lần". */
import * as T from 'three';
const NHIP=3,MO=.55;   // giây mỗi ảnh, giây chuyển mờ
export class ManLed{
 /** mang: các lưới khung tranh (xếp trái, phải); ds: [[tệp trong don-vi/, tên]]; anh: nạp ảnh; day: đưa kết cấu lên card không gây khựng; rong: bề rộng ảnh; phong: phông chữ. */
 constructor(mang,ds,anh,day,rong,aniso,phong){this.m=mang;this.ds=ds;this.t=[];this.buoc=-1;const cao=Math.round(rong*.5604);
  for(const o of mang){const c=o.material;o.material=new T.ShaderMaterial({uniforms:{a:{value:null},b:{value:null},k:{value:0}},side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'uniform sampler2D a,b;uniform float k;varying vec2 u;void main(){vec2 v=(u-vec2(.5))*vec2(1.022,1.038)+.5;vec2 e=min(v,1.-v);if(min(e.x,e.y)<0.){gl_FragColor=vec4(vec3(.035),1.);return;}vec3 x=mix(texture2D(a,v).rgb,texture2D(b,v).rgb,k);gl_FragColor=vec4(x*1.03+.008,1.);}'});o.visible=false;c.dispose()}
  this.xong=(async()=>{for(const[f,ten]of ds){const im=await anh('don-vi/'+f),c=document.createElement('canvas');c.width=rong;c.height=cao;const x=c.getContext('2d'),s=Math.max(rong/im.width,cao/im.height);x.drawImage(im,(rong-im.width*s)/2,(cao-im.height*s)/2,im.width*s,im.height*s);
    const g=x.createLinearGradient(0,cao*.74,0,cao);g.addColorStop(0,'rgba(12,4,2,0)');g.addColorStop(1,'rgba(12,4,2,.82)');x.fillStyle=g;x.fillRect(0,cao*.74,rong,cao*.26);x.fillStyle='#fff3d6';x.font=`600 ${Math.round(rong*.034)}px ${phong}`;x.textBaseline='alphabetic';x.fillText(ten,rong*.035,cao*.94);
    const t=new T.CanvasTexture(c);t.colorSpace=T.NoColorSpace;t.anisotropy=aniso;await day(t);this.t.push(t)}})()}
 /** Mỗi khung hình: g là số giây. Ảnh của màn thứ i lệch nhau để cùng lúc không màn nào trùng. */
 nhip(g){const n=this.t.length;if(n<this.ds.length)return;const b=Math.floor(g/NHIP),k=Math.max(0,(g%NHIP-NHIP+MO)/MO),l=Math.floor(n/this.m.length);
  if(b!=this.buoc){this.buoc=b;this.m.forEach((o,i)=>{const j=(b+i*l)%n,u=o.material.uniforms;u.a.value=this.t[j];u.b.value=this.t[(j+1)%n];o.visible=true;o.userData.anh='dv:'+this.ds[j][0];o.userData.ten2=this.ds[j][1]})}
  const e=k*k*(3-2*k);for(const o of this.m)o.material.uniforms.k.value=e}}
