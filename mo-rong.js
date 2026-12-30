/** Các lớp mở trên nền phòng 3D: xem album (vuốt, phóng), lật tập khuông nhạc, đài phát bài hát, xem phim YouTube, xoay hình nộm 360 độ. © by SirV */
import {BAIHAT,KHUONG,YT} from './noi-dung.js';
const $=i=>document.getElementById(i),E=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e},kep=(x,a,b)=>Math.min(b,Math.max(a,x));
/** Bản một tệp hoặc mở bằng file: thì những tệp nặng lấy từ trang GitHub. */
export const XA=location.protocol=='file:'||window.TEP?'https://sleepman305.github.io/phong-truyen-thong-3d/':'';
const url=u=>(window.TEP&&window.TEP[u])||XA+u;
/* ---------- Album ảnh ---------- */
/** Mở album: ds = [{to, nho, chu, rong, cao}], i = ảnh mở đầu; sach = lật như trang sách. */
export const Album=(()=>{
 let ds=[],i=0,sach=false,xong=null,phu=null,luot=0;const h=$('al'),kh=$('alk'),day=$('ald');const X={s:1,x:0,y:0,v:1};let anh=null;
 const dat=(e=anh)=>{if(e)e.style.transform=`translate(${X.x}px,${X.y}px) scale(${X.s})`};
 const vua=d=>{const w=kh.clientWidth,c=kh.clientHeight,s=Math.min(w/d.rong,c/d.cao,sach?9:Math.max(1,Math.min(2.2,w/d.rong)));return{s,v:s,x:(w-d.rong*s)/2,y:(c-d.cao*s)/2}};
 const nap=d=>{const e=new Image;e.src=url(d.to);return e};
 function ve(huong=0){const d=ds[i],m=++luot,cu=anh,e=E('img');e.alt=d.chu;e.draggable=false;e.width=d.rong;e.height=d.cao;e.style.backgroundImage=`url("${url(d.nho)}")`;e.src=url(d.to);Object.assign(X,vua(d));anh=e;kh.append(e);dat(e);
  const giam=matchMedia('(prefers-reduced-motion:reduce)').matches;
  if(cu){if(huong&&!giam){const t0=cu.style.transform,t1=e.style.transform,opt={duration:sach?760:360,easing:sach?'cubic-bezier(.45,.05,.3,1)':'cubic-bezier(.2,.75,.25,1)',fill:'both'};
    if(sach){const di=huong>0?cu:e,k=di==cu?t0:t1,gap=k+' rotateY(-112deg)';di.style.zIndex=2;if(huong>0){cu.animate([{transform:k,filter:'brightness(1)'},{transform:gap,filter:'brightness(.45)',offset:.92},{transform:gap,opacity:0}],opt).onfinish=()=>cu.remove()}else{e.animate([{transform:gap,filter:'brightness(.45)'},{transform:k,filter:'brightness(1)'}],opt).onfinish=()=>{cu.remove();e.style.zIndex='';e.getAnimations().forEach(a=>a.cancel())}}}
    else{const w=kh.clientWidth*huong;cu.animate([{transform:t0,opacity:1},{transform:`translateX(${-w*.35}px) `+t0,opacity:0}],opt).onfinish=()=>cu.remove();e.animate([{transform:`translateX(${w*.35}px) `+t1,opacity:0},{transform:t1,opacity:1}],opt).onfinish=()=>e.getAnimations().forEach(a=>a.cancel())}
   }else cu.remove()}
  $('alc').textContent=d.chu;$('als').textContent=`${i+1} / ${ds.length}`;$('alt').disabled=i==0;$('alp').disabled=i==ds.length-1;day.querySelector('.on')?.classList.remove('on');const o=day.children[i];if(o){o.classList.add('on');day.scrollTo({left:o.offsetLeft-day.clientWidth/2+o.offsetWidth/2,behavior:huong?'smooth':'auto'})}
  const p=$('alphu');p.innerHTML='';phu&&phu(p,i);e.decode().catch(()=>0).then(()=>{if(m==luot){if(ds[i+1])nap(ds[i+1]);if(ds[i-1])nap(ds[i-1])}})}
 const toi=n=>{const k=kep(n,0,ds.length-1);if(k==i)return;const g=k>i?1:-1;i=k;ve(g)};
 function mo(ten,L,n=0,o={}){ds=L;i=kep(n,0,L.length-1);sach=!!o.sach;phu=o.phu||null;xong=o.dong||null;anh=null;kh.innerHTML='';day.innerHTML='';kh.classList.toggle('sach',sach);$('alten').textContent=ten;for(const[k,d]of L.entries()){const b=E('button'),a=E('img');a.loading='lazy';a.alt='';a.src=url(d.nho);b.setAttribute('aria-label',`Ảnh ${k+1}`);b.append(a);b.onclick=()=>toi(k);day.append(b)}h.classList.add('mo');requestAnimationFrame(()=>ve())}
 function dong(){if(!h.classList.contains('mo'))return false;h.classList.remove('mo');luot++;const f=xong;xong=null;f&&f(i);return true}
 const phong=(f,x,y)=>{const n=kep(X.s*f,X.v,Math.max(X.v*6,2));if(n==X.v){Object.assign(X,vua(ds[i]))}else{X.x=x-(x-X.x)*n/X.s;X.y=y-(y-X.y)*n/X.s;X.s=n}dat()};
 // vuốt ngang để sang ảnh, hai ngón hoặc lăn chuột để phóng, đang phóng thì kéo để xem
 const n=new Map;let kc=0,x0=0,y0=0,t0=0,nhieu=false,cham=0;kh.addEventListener('pointerdown',e=>{n.set(e.pointerId,e);kh.setPointerCapture(e.pointerId);if(n.size==1){x0=e.clientX;y0=e.clientY;t0=performance.now();nhieu=false}else nhieu=true});
 kh.addEventListener('pointermove',e=>{const o=n.get(e.pointerId);if(!o)return;n.set(e.pointerId,e);const r=kh.getBoundingClientRect();if(n.size==2){const[a,b]=[...n.values()],k=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);if(kc)phong(k/kc,(a.clientX+b.clientX)/2-r.left,(a.clientY+b.clientY)/2-r.top);kc=k}else if(X.s>X.v*1.01){X.x+=e.clientX-o.clientX;X.y+=e.clientY-o.clientY;dat()}else if(!nhieu&&anh)anh.style.translate=`${(e.clientX-x0)*.6}px 0`});
 for(const s of['pointerup','pointercancel'])kh.addEventListener(s,e=>{if(!n.delete(e.pointerId))return;kc=0;if(anh)anh.style.translate='';if(n.size||s!='pointerup')return;const d=e.clientX-x0,g=performance.now();if(!nhieu&&X.s<=X.v*1.01&&Math.abs(d)>Math.min(70,innerWidth*.14)&&Math.abs(d)>Math.abs(e.clientY-y0))return toi(i+(d<0?1:-1));if(Math.abs(d)<8&&Math.abs(e.clientY-y0)<8){if(g-cham<330){const r=kh.getBoundingClientRect();phong(X.s>X.v*1.01?.001:2.6,e.clientX-r.left,e.clientY-r.top);cham=0}else cham=g}});
 kh.addEventListener('wheel',e=>{e.preventDefault();const r=kh.getBoundingClientRect();phong(Math.exp(-e.deltaY*.0016),e.clientX-r.left,e.clientY-r.top)},{passive:false});
 $('alt').onclick=()=>toi(i-1);$('alp').onclick=()=>toi(i+1);$('aldong').onclick=dong;addEventListener('resize',()=>{if(h.classList.contains('mo')&&ds[i]){Object.assign(X,vua(ds[i]));dat()}});
 return{mo,dong,toi,get mo_(){return h.classList.contains('mo')},phim(k){if(k=='ArrowLeft')toi(i-1);else if(k=='ArrowRight')toi(i+1)},get i(){return i},get n(){return ds.length}}})();
/* ---------- Đài phát bài hát ---------- */
/** Bộ phát 11 bài hát. bao(d) được gọi mỗi khi đổi bài, dừng hoặc phát để mặt đài trong phòng vẽ lại. */
export const Dai=(()=>{const a=new Audio;a.preload='none';let i=-1;const nghe=new Set,bao=()=>nghe.forEach(f=>f());
 for(const s of['play','pause','ended','loadedmetadata'])a.addEventListener(s,bao);a.addEventListener('ended',()=>phat((i+1)%BAIHAT.length));
 function phat(n){if(n!=i){i=n;a.src=url(`bai-hat/${BAIHAT[n][0]}.m4a`)}hong=false;a.play().catch(e=>{if(e.name!='AbortError'){hong=e.name!='NotAllowedError';bao()}});bao()}let hong=false;
 a.addEventListener('error',()=>{if(i>=0){hong=true;bao()}});
 return{phat,bat(n){n==i&&!a.paused?a.pause():phat(n)},dung(){a.pause()},ke(d){phat(((i<0?0:i+d)+BAIHAT.length)%BAIHAT.length)},tua(k){if(a.duration)a.currentTime=k*a.duration},them(f){nghe.add(f)},get i(){return i},get phat_(){return i>=0&&!a.paused},get k(){return a.duration?a.currentTime/a.duration:0},get t(){return a.currentTime},get dai(){return a.duration||0},get hong(){return hong},get am(){return a}}})();
const phut=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
/** Danh sách bài trên bảng bên. */
export function bangDai(moBang,moSach){moBang('Đài phát bài hát Hải quan',n=>{
 const o=E('div','dai-dk'),t=E('b'),s=E('span'),th=E('input'),g=E('span','gio'),nut=E('div','dai-nut'),truoc=E('button','','Bài trước'),pl=E('button','chinh'),sau=E('button','','Bài sau');th.type='range';th.min=0;th.max=1000;th.value=0;th.setAttribute('aria-label','Tua bài hát');nut.append(truoc,pl,sau);o.append(t,s,th,g,nut);n.append(o);
 const ds=E('ol','dai-ds'),B=[];BAIHAT.forEach((b,i)=>{const l=E('li'),p=E('button','bh');p.append(E('i','',String(i+1)),E('b','',b[1]));if(b[2])p.append(E('span','',b[2]));p.onclick=()=>Dai.bat(i);l.append(p);if(b[4]){const k=E('button','kn','Xem bản nhạc');k.onclick=()=>moSach(b[4]);l.append(k)}ds.append(l);B.push(l)});n.append(ds,E('p','nho','Bản thu do đơn vị cung cấp. Bài chưa ghi tác giả là vì tư liệu hiện có chưa nêu.'));
 let keo=false;th.oninput=()=>{keo=true};th.onchange=()=>{keo=false;Dai.tua(th.value/1000)};truoc.onclick=()=>Dai.ke(-1);sau.onclick=()=>Dai.ke(1);pl.onclick=()=>Dai.bat(Math.max(0,Dai.i));
 const ve=()=>{if(!o.isConnected)return;const b=BAIHAT[Dai.i];t.textContent=b?b[1]:'Chọn một bài để nghe';s.textContent=Dai.hong?'Chưa tải được bài hát. Kiểm tra kết nối mạng rồi thử lại.':b?[b[2],b[3]&&'Thể hiện: '+b[3]].filter(Boolean).join('. '):'11 bài hát về Hải quan Việt Nam, Hải quan Quảng Ninh';pl.textContent=Dai.phat_?'Tạm dừng':'Phát';B.forEach((l,i)=>l.classList.toggle('on',i==Dai.i))};
 const nhip=()=>{if(!o.isConnected)return;if(!keo)th.value=Dai.k*1000;g.textContent=Dai.dai?`${phut(Dai.t)} / ${phut(Dai.dai)}`:'';setTimeout(nhip,250)};Dai.them(ve);ve();nhip()})}
/** Các trang của tập ca khúc theo thứ tự lật. KT = kích thước từng trang. */
const KT={'bia-0':[1037,1453],'bia-1':[1031,1582],'tu-hao-0':[1438,2047],'khuc-ca-0':[2048,904],'tieng-hat-0':[1130,1452],'van-gia-0':[1673,2048],'bac-ho-0':[1452,2048],'bac-ho-1':[1459,2048],'hai-quan-vn-0':[1469,2047],'tham-lang-bac-0':[1137,1442],'tuoi-tre-0':[1471,2048],'chuyen-tinh-0':[2048,1460],'con-tau-0':[1453,2047],'anh-hoi-em-0':[1484,2048],'dep-lam-0':[1473,2048]};
export const TRANG=KHUONG.flatMap(([k,ten,tg,so])=>Array.from({length:so},(_,j)=>({k,to:`khuong/${k}-${j}.webp`,nho:`khuong/${k}-${j}-n.webp`,chu:`${ten}. ${tg}${so>1&&k!='bia'?`, trang ${j+1}`:''}`,rong:KT[`${k}-${j}`][0],cao:KT[`${k}-${j}`][1]})));
export function moSach(k,dong){Album.mo('Tập ca khúc Hải quan Quảng Ninh',TRANG,Math.max(0,TRANG.findIndex(t=>t.k==(k||'bia'))),{sach:true,dong,phu(p,i){const b=BAIHAT.findIndex(x=>x[4]&&x[4]==TRANG[i].k);if(b<0)return;const n=E('button'),ve=()=>{if(n.isConnected||!n.parentNode)n.textContent=Dai.i==b&&Dai.phat_?'Tạm dừng':'Nghe bài này'};n.onclick=()=>Dai.bat(b);Dai.them(ve);ve();p.append(n)}})}
/* ---------- Phim trên YouTube ---------- */
/** Mở phim ngay trong trang. Mở từ tệp trên máy thì YouTube không cho nhúng, phải mở trang YouTube. */
/** Phim YouTube không cho nhúng (kiểm 31/12/2026): mở thẳng trang YouTube. */
const NGOAI=new Set(['mMHJgT0xOds','uqA9Yw89k-E']);
export function xemYT(id,ten,truoc){truoc&&truoc();if(location.protocol=='file:'||NGOAI.has(id)){window.open('https://www.youtube.com/watch?v='+id,'_blank','noopener');return}Dai.dung();$('ytten').textContent=ten;const f=E('iframe');f.src=`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1&playsinline=1&hl=vi`;f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';f.title=ten;$('ytk').replaceChildren(f);$('ytng').href='https://www.youtube.com/watch?v='+id;$('yt').classList.add('mo')}
export const dongYT=()=>{if(!$('yt').classList.contains('mo'))return false;$('yt').classList.remove('mo');$('ytk').replaceChildren();return true};$('ytdong').onclick=dongYT;$('yt').addEventListener('click',e=>{if(e.target.id=='yt')dongYT()});
export const dsYT=(n,muc,truoc)=>{for(const m of muc){const y=YT[m];if(!y)continue;n.append(E('h3','',y[0]));const g=E('div','yt-ds');for(const[id,ten,s]of y[1]){const b=E('button'),k=E('div'),a=E('img');a.loading='lazy';a.alt='';a.src=`https://i.ytimg.com/vi/${id}/mqdefault.jpg`;a.onerror=()=>a.remove();k.append(a,E('i','',phut(s)));b.append(k,E('span','',ten));b.onclick=()=>xemYT(id,ten,truoc);g.append(b)}n.append(g)}};
/* ---------- Hình nộm xoay 360 độ ---------- */
/** Xoay bằng chuỗi ảnh kết xuất Blender: 120 góc, cách 3 độ. Lúc xoay vẽ ảnh vừa (hoà hai góc liền nhau cho êm), dừng lại thì hiện ảnh nét. */
export const Nom=(()=>{const N=120,h=$('nom'),cv=$('nomc'),x=cv.getContext('2d');let L=[],ii=0,A=[],net=null,netG=-1,g=0,v=0,z=1,py=0,chay=0,tay=false,truoc=0,yen=0,tuXoay=0,dem=0;
 const ds=[];for(let b=40;b>=1;b=b==40?20:b==20?8:b==8?4:b==4?2:b==2?1:0){for(let i=0;i<N;i+=b)if(!ds.includes(i))ds.push(i);if(b==1)break}   // nạp thưa trước, dày sau
 async function nap(k,m){A=Array(N).fill(null);dem=0;const q=ds.slice(),lam=async()=>{while(q.length&&m==chay){const i=q.shift();try{const r=await fetch(url(`nom/${k}/${String(i).padStart(3,'0')}.webp`));if(!r.ok)throw 0;const b=await createImageBitmap(await r.blob());if(m==chay){A[i]=b;dem++;$('nomp').style.width=dem/N*100+'%';if(dem==N)$('nomp').parentNode.style.opacity=0}else b.close()}catch{}}};await Promise.all(Array.from({length:8},lam))}
 /** Góc có sẵn gần nhất về hai phía của góc cần vẽ. */
 const gan=(i,d)=>{for(let n=0;n<N;n++){const j=((i+d*n)%N+N)%N;if(A[j])return[j,n]}return null};
 function ve(){const W=cv.width,H=cv.height;x.clearRect(0,0,W,H);const p=((g/360*N)%N+N)%N,i=Math.floor(p),f=p-i,a=gan(i,-1),b=gan(i+1,1);if(!a)return;const im=A[a[0]],s=H*.93/im.height*z,w=im.width*s,c=im.height*s,X=(W-w)/2,Y=H*.035+(H*.93-c)*(.5)+py*H;
  // bóng đổ dưới chân
  const cy=Y+c*.965,r=c*.17,G=x.createRadialGradient(W/2,0,0,W/2,0,r);G.addColorStop(0,'rgba(30,16,8,.50)');G.addColorStop(.45,'rgba(30,16,8,.22)');G.addColorStop(1,'rgba(30,16,8,0)');x.save();x.translate(0,cy);x.scale(1,.17);x.fillStyle=G;x.fillRect(W/2-r,-r,2*r,2*r);x.restore();
  if(net&&netG==i&&f<.02){x.drawImage(net,X,Y,w,c);return}
  x.drawImage(im,X,Y,w,c);if(b&&b[0]!=a[0]&&a[1]+b[1]<2&&f>.02){x.globalAlpha=f;x.drawImage(A[b[0]],X,Y,w,c);x.globalAlpha=1}}
 function nhip(t){if(!h.classList.contains('mo'))return;requestAnimationFrame(nhip);const d=Math.min(.05,(t-truoc)/1000);truoc=t;if(!tay){if(tuXoay)v+=(16-v)*Math.min(1,d*2);else v*=Math.exp(-d*2.6);g+=v*d;if(!tuXoay&&Math.abs(v)<5){const dich=Math.round(g/3)*3;g+=(dich-g)*Math.min(1,d*7);if(Math.abs(dich-g)<.02){g=dich;v=0;yen+=d}}else yen=0}else yen=0;
  if(yen>.12&&net==null&&netG==-1){const i=((Math.round(g/3)%N)+N)%N,k=L[ii].k,m=chay;netG=i;fetch(url(`nom/${k}/to/${String(i).padStart(3,'0')}.webp`)).then(r=>r.ok?r.blob():Promise.reject()).then(b=>createImageBitmap(b)).then(b=>{if(m==chay&&netG==i)net=b;else b.close()}).catch(()=>0)}
  if(yen==0&&netG!=-1){net&&net.close();net=null;netG=-1}ve()}
 const co=()=>{const r=cv.getBoundingClientRect(),k=Math.min(2.5,devicePixelRatio||1);cv.width=Math.round(r.width*k);cv.height=Math.round(r.height*k)};
 function chon(i){ii=(i+L.length)%L.length;const m=++chay,d=L[ii];net&&net.close();net=null;netG=-1;A.forEach(b=>b&&b.close());z=1;py=0;g=-24;v=30;tuXoay=1;$('nomt').textContent=d.ten;$('nomm').textContent=d.mota;$('nomp').style.width=0;$('nomp').parentNode.style.opacity=1;h.querySelectorAll('.nomds button').forEach((b,j)=>b.setAttribute('aria-pressed',j==ii));nap(d.k,m)}
 function mo(ds_,k){L=ds_;const n=h.querySelector('.nomds');n.innerHTML='';L.forEach((d,i)=>{const b=E('button','',d.ten.replace('Trang phục ','').replace(/^./,c=>c.toUpperCase()));b.onclick=()=>chon(i);n.append(b)});h.classList.add('mo');co();chon(Math.max(0,L.findIndex(d=>d.k==k)));truoc=performance.now();requestAnimationFrame(nhip)}
 function dong(){if(!h.classList.contains('mo'))return false;h.classList.remove('mo');chay++;A.forEach(b=>b&&b.close());A=[];return true}
 const n=new Map;let kc=0,tr=0;cv.addEventListener('pointerdown',e=>{n.set(e.pointerId,e);cv.setPointerCapture(e.pointerId);tay=true;tuXoay=0;v=0;tr=performance.now()});
 cv.addEventListener('pointermove',e=>{const o=n.get(e.pointerId);if(!o)return;n.set(e.pointerId,e);const t=performance.now();if(n.size==2){const[a,b]=[...n.values()],k=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);if(kc)z=kep(z*k/kc,1,3.2);kc=k;return}const d=(e.clientX-o.clientX)*.42;g+=d;v=v*.6+d/Math.max(.004,(t-tr)/1000)*.4;tr=t;if(z>1.02)py=kep(py+(e.clientY-o.clientY)/cv.clientHeight,-(z-1)*.5,(z-1)*.5)});
 for(const s of['pointerup','pointercancel'])cv.addEventListener(s,e=>{n.delete(e.pointerId);kc=0;if(!n.size){tay=false;if(performance.now()-tr>90)v=0;v=kep(v,-420,420)}});
 cv.addEventListener('wheel',e=>{e.preventDefault();tuXoay=0;z=kep(z*Math.exp(-e.deltaY*.0014),1,3.2);py=kep(py,-(z-1)*.5,(z-1)*.5);yen=0;net=null;netG=-1},{passive:false});
 $('nomd').onclick=dong;$('nomx').onclick=()=>{tuXoay=!tuXoay};addEventListener('resize',()=>h.classList.contains('mo')&&co());
 return{mo,dong,get mo_(){return h.classList.contains('mo')},phim(k){tuXoay=0;v=k=='ArrowLeft'?-70:70},get du(){return dem},get goc(){return g},get net(){return!!net}}})();
