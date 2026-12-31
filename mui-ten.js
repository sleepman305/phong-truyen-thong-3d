/** Mũi tên hologram ở các chỗ rẽ: bấm để sang khu khác.
 * HT lệnh 31/12/2026: "ở các điểm có chỗ rẽ vào các phòng hoặc các khu vực cũng có mũi tên hologram bấm vào để chuyển khu vực". */
const CT=[-13.2,0,1.75],CD=[13.2,0,1.75],CN=[0,-11.4,1.85],CB=[-9.1,-17.4,1.7];
/** Đại sảnh và hai cánh: điểm đứng → [điểm tới, tên hiện, x, y, z]. */
export const RE={
0:[[1,'Đại sảnh',...CN],[16,'Chống buôn lậu',...CB]],
1:[[0,'Sảnh đón',...CN],[4,'Lịch sử',...CT],[10,'Lãnh đạo, bộ máy',...CD],[3,'Khánh tiết',4.6,8.6,1.35]],
2:[[1,'Đại sảnh',0,-9.6,1.5],[4,'Lịch sử',...CT],[10,'Lãnh đạo, bộ máy',...CD],[3,'Khánh tiết',4.6,8.6,1.35]],
3:[[1,'Đại sảnh',-5.6,-3.6,1.35],[4,'Lịch sử',...CT],[10,'Lãnh đạo, bộ máy',...CD]],
4:[[1,'Đại sảnh',...CT],[5,'Từ năm 1945',-21,-3,1.3],[9,'Từ năm 2005',-21,3,1.3],[7,'Trang phục',-33.5,0,1.5]],
5:[[1,'Đại sảnh',...CT],[6,'Từ năm 1955',-28.4,-1.6,1.35]],
6:[[5,'Từ năm 1945',-24.6,-1.6,1.35],[7,'Trang phục',-35.2,-.6,1.35]],
7:[[1,'Đại sảnh',...CT],[6,'Từ năm 1955',-30.6,-2.2,1.35],[8,'Từ năm 1976',-30.6,2.2,1.35]],
8:[[7,'Trang phục',-35.2,.6,1.35],[9,'Từ năm 2005',-25.2,1.6,1.35]],
9:[[1,'Đại sảnh',...CT],[8,'Từ năm 1976',-28.2,1.6,1.35]],
10:[[1,'Đại sảnh',...CD],[11,'Chân dung lãnh đạo',20,3.2,1.35],[13,'Bộ máy',20.6,-3.2,1.35],[15,'Chiếu phim',30,0,1.45]],
11:[[1,'Đại sảnh',...CD],[12,'Lãnh đạo, phần 2',27,2,1.35],[13,'Bộ máy',20.6,-3.4,1.35]],
12:[[11,'Lãnh đạo, phần 1',25.4,2,1.35],[15,'Chiếu phim',36,0,1.4],[14,'Phó Cục trưởng',31,-3.2,1.35]],
13:[[1,'Đại sảnh',...CD],[14,'Phó Cục trưởng',26,-2,1.35],[11,'Chân dung lãnh đạo',20,3.4,1.35]],
14:[[13,'Bộ máy',25.4,-2,1.35],[15,'Chiếu phim',36,0,1.4],[12,'Lãnh đạo, phần 2',32,3.2,1.35]],
15:[[1,'Đại sảnh',...CD],[12,'Chân dung lãnh đạo',24.6,2.4,1.35],[14,'Phó Cục trưởng',24.6,-2.4,1.35]],
16:[[0,'Sảnh đón',...CB],[17,'Ma túy, hàng cấm',-16.6,-14.9,1.3],[18,'Pháo, hàng lậu',-16.6,-19.9,1.3],[19,'Cổ vật',-22,-17.4,1.4]],
17:[[0,'Sảnh đón',...CB],[19,'Cổ vật',-22,-17.4,1.4],[18,'Pháo, hàng lậu',-17.4,-20.2,1.3]],
18:[[0,'Sảnh đón',...CB],[19,'Cổ vật',-22,-17.4,1.4],[17,'Ma túy, hàng cấm',-17.4,-14.6,1.3]],
19:[[0,'Sảnh đón',...CB],[17,'Ma túy, hàng cấm',-18.6,-15.2,1.3],[18,'Pháo, hàng lậu',-18.6,-19.6,1.3]],
20:[[1,'Xuống đại sảnh',0,-6.6,2.2],[4,'Lịch sử',...CT],[10,'Lãnh đạo, bộ máy',...CD],[3,'Khánh tiết',4.6,8.6,1.35]],
21:[[3,'Khánh tiết',0,7.6,2.2],[4,'Lịch sử',...CT],[10,'Lãnh đạo, bộ máy',...CD],[1,'Đại sảnh',-5.6,-5.6,1.35]]};
const SVG='<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="29"/><path d="M18 35 32 21 46 35"/><path class="b" d="M18 47 32 33 46 47"/></svg>';
export class MuiTen{
 /** hop: khung chứa; di(đích): việc khi bấm; che(p,khoảng cách): true nếu bị tường, tủ che. */
 constructor(hop,di,che){this.hop=hop;this.di=di;this.che=che;this.L=[];this.key='';this.t=0}
 /** Đổi danh sách mũi tên khi sang điểm đứng khác. ds: [[đích, tên, Vector3]]. */
 dat(key,ds){if(key==this.key)return;this.key=key;this.hop.replaceChildren();this.L=ds.map(([i,ten,p])=>{const b=document.createElement('button');b.className='re';b.innerHTML=SVG;const s=document.createElement('span');s.textContent=ten;b.append(s);b.onclick=()=>this.di(i);b.style.visibility='hidden';this.hop.append(b);return{b,p,che:true}});this.t=0}
 /** Mỗi khung hình: ghim nút theo điểm trong phòng; 0,2 giây xét che khuất một lần. */
 nhip(g,cam,hien,q){this.hop.classList.toggle('hien',hien);if(!hien)return;const xet=g-this.t>.2;if(xet)this.t=g;for(const l of this.L){const d=l.p.distanceTo(cam.position);q.copy(l.p).project(cam);const x=(q.x+1)/2*innerWidth,y=(1-q.y)/2*innerHeight,trong=q.z<1&&x>30&&x<innerWidth-30&&y>70&&y<innerHeight-120;if(trong&&xet)l.che=this.che(l.p,d);const ok=trong&&!l.che;l.b.style.visibility=ok?'visible':'hidden';if(ok){const s=Math.max(.72,Math.min(1.08,8.5/d));l.b.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-32px) scale(${s.toFixed(3)})`}}}}
