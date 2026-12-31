/** Ti vi trong phòng: khung phim thật (thẻ video hoặc khung nhúng YouTube) được bẻ phối cảnh cho khớp mặt màn hình 3D, kèm chế độ toàn màn hình.
 * HT lệnh 31/12/2026: mọi phim phát ngay trong trang, xem trên ti vi, có lựa chọn toàn màn hình, không nhảy sang YouTube. */
const $=i=>document.getElementById(i),RONG=1280,CAO=720,XA='https://phong-truyen-thong-hqkv8.pages.dev/';
/** Hai phim YouTube chặn nhúng: đã tải về, chia hai phần, phát từ tệp của trang. */
const TEP={'mMHJgT0xOds':['yt-qua-trinh-1','yt-qua-trinh-2'],'uqA9Yw89k-E':['yt-lon-manh-1','yt-lon-manh-2']};
const h=$('tv'),than=$('tvt');let khung=null,phan=[],pi=0,cho=null,yt=false,dangPhat=false,khiDung=null,vua=null,giay=0;
/** Ma trận 3x3 đưa hình vuông đơn vị tới bốn điểm (trái dưới, phải dưới, phải trên, trái trên), điểm tính bằng pixel màn hình. */
function phoiCanh(p){const[c,d,b,a]=p,dx1=b[0]-d[0],dy1=b[1]-d[1],dx2=c[0]-d[0],dy2=c[1]-d[1],sx=a[0]-b[0]+d[0]-c[0],sy=a[1]-b[1]+d[1]-c[1],m=dx1*dy2-dx2*dy1,g=(sx*dy2-dx2*sy)/m,k=(dx1*sy-sx*dy1)/m;
 return[b[0]-a[0]+g*b[0],c[0]-a[0]+k*c[0],a[0],b[1]-a[1]+g*b[1],c[1]-a[1]+k*c[1],a[1],g,k]}
const lenh_=(f,a=[])=>khung?.contentWindow?.postMessage(JSON.stringify({event:'command',func:f,args:a}),'*'),lenh=f=>lenh_(f);
const ve=()=>{$('dkd').textContent=dangPhat?'Tạm dừng':'Phát';$('dkn').hidden=phan.length<2;$('dkn').textContent=pi?'Về phần 1':'Sang phần 2'};
/** window.NGOAI: danh sách mã phim YouTube đã chép sẵn vào phim-yt/ của bản chạy không cần mạng (góp ý 31/12/2026). */
const nguon=k=>window.NGOAI?.includes(k)?`phim-yt/${k}.mp4`:window.TEP?(window.TEP[`phim/${k}.mp4`]||XA+`phim/${k}.mp4`):`phim/${k}.mp4`;
addEventListener('message',e=>{if(!khung||!yt||e.source!=khung.contentWindow)return;let d;try{d=JSON.parse(e.data)}catch{return}if(d.info?.currentTime!=null)giay=d.info.currentTime;const s=d.event=='onStateChange'?d.info:d.info?.playerState;if(s==null)return;if(s===0)return Tivi.tat();if(s==1)h.classList.add('chay');const p=s==1||s==3;if(p!=dangPhat&&(s==1||s==2)){dangPhat=p;ve()}});
function vaoPhan(i,chay=true){pi=i;khung.src=nguon(phan[i]);if(chay)khung.play().catch(()=>{dangPhat=false;ve()});ve()}
export const Tivi={
 get mo(){return!!khung},get phat(){return dangPhat},get day(){return h.classList.contains('kin')},get khung(){return khung},
 /** Gọi ngay trong cú bấm: mở khoá tiếng cho iPhone. ma: mã YouTube, hoặc tên tệp trong phim/. xong: gọi khi tắt. */
 chuan(ma,ten,laYT,xong){this.tat();khiDung=xong;$('dkt').textContent=ten;phan=laYT?TEP[ma]||(window.NGOAI?.includes(ma)?[ma]:[]):[ma];pi=0;yt=!phan.length;dangPhat=false;
  if(yt){khung=document.createElement('iframe');khung.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';khung.allowFullscreen=true;khung.referrerPolicy='strict-origin-when-cross-origin';khung.title=ten;cho=location.protocol=='file:'?`${XA}phat.html?v=${ma}`:`https://www.youtube-nocookie.com/embed/${ma}?autoplay=1&rel=0&playsinline=1&hl=vi&iv_load_policy=3&enablejsapi=1&origin=${encodeURIComponent(location.origin)}`;
   khung.onload=()=>{if(khung?.src)for(const t of[0,600,1800])setTimeout(()=>khung?.contentWindow?.postMessage('{"event":"listening","id":1,"channel":"widget"}','*'),t)}}
  else{const v=khung=document.createElement('video');v.playsInline=true;v.controls=true;v.preload='auto';v.src=nguon(phan[0]);cho=v;v.play().then(()=>{if(cho==v){v.pause();v.currentTime=0}}).catch(()=>0);
   v.onplay=()=>{if(!cho){dangPhat=true;ve()}};v.onpause=()=>{dangPhat=false;ve()};v.onended=()=>{if(pi+1<phan.length)vaoPhan(pi+1);else this.tat()};v.onerror=()=>{if(khung==v&&v.getAttribute('src')){this.tat();this.loi?.()}}}
  than.replaceChildren(...(yt?[]:[khung]));return khung},
 /** Khách đã đứng trước màn hình: hiện khung phim và phát. goc: hàm trả bốn góc màn hình [x,y] pixel, hoặc null khi màn ở sau lưng. */
 hien(goc){if(!khung)return;vua=goc;if(yt){khung.src=cho;than.replaceChildren(khung);dangPhat=true}else{const v=khung;cho=null;v.play().catch(()=>{dangPhat=false;ve()})}h.hidden=false;$('dkp').hidden=false;ve();this.nhip()},
 /** Mỗi khung hình: ghim khung phim lên bốn góc màn hình. */
 nhip(){if(!vua||!khung||this.day)return;const p=vua();if(!p){h.style.opacity=0;h.style.pointerEvents='none';return}const[a,b,c,d,e,f,g,k]=phoiCanh(p),w=RONG,q=CAO;h.style.opacity=1;h.style.pointerEvents='';h.style.transform=`matrix3d(${[a/w,d/w,0,g/w,b/q,e/q,0,k/q,0,0,1,0,c,f,0,1].map(x=>x.toFixed(13)).join()})`},
 bat(){if(!khung)return;if(yt){lenh(dangPhat?'pauseVideo':'playVideo');dangPhat=!dangPhat;ve()}else khung.paused?khung.play():khung.pause()},
 /** Tua d giây (âm là lùi). */
 tua(d){if(!khung)return;if(yt){giay=Math.max(0,giay+d);lenh_('seekTo',[giay,true])}else khung.currentTime=Math.max(0,Math.min((khung.duration||1e9)-1,khung.currentTime+d))},
 /** Toàn màn hình: phủ kín trang, và xin trình duyệt mở toàn màn hình nếu máy cho (iPhone chỉ phủ kín trang). */
 toan(b=!this.day){if(!khung)return;h.classList.toggle('kin',b);document.body.classList.toggle('xemphim',b);if(b)h.requestFullscreen?.().catch(()=>0);else{if(document.fullscreenElement==h)document.exitFullscreen();this.nhip()}},
 tat(){if(!khung)return false;const k=khung;if(this.day)this.toan(false);khung=null;vua=cho=null;dangPhat=false;if(!yt){k.onerror=k.onended=null;k.pause();k.removeAttribute('src');k.load()}than.replaceChildren();h.hidden=true;h.classList.remove('chay');giay=0;$('dkp').hidden=true;const f=khiDung;khiDung=null;f?.();return true}};
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&Tivi.day)Tivi.toan(false)});
$('dkd').onclick=()=>Tivi.bat();$('dkh').onclick=()=>Tivi.tat();$('dkf').onclick=()=>Tivi.toan(true);$('tvn').onclick=()=>Tivi.toan(false);$('dkn').onclick=()=>vaoPhan(pi?0:1);
$('dkl').onclick=()=>Tivi.tua(-10);$('dkr').onclick=()=>Tivi.tua(10);
// Phim YouTube đã chạy thì khung không nhận chạm nữa (khỏi nhảy sang YouTube); chạm vào phim là tạm dừng hoặc phát tiếp
h.addEventListener('click',e=>{if(yt&&h.classList.contains('chay')&&e.target.tagName!='BUTTON')Tivi.bat()});
