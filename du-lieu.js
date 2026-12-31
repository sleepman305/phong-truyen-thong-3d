/** Nội dung phòng và đơn vị. Số liệu lấy từ dự án "Bản đồ số HQKV8"; mục nào ở đó còn ghi "cần xác nhận" thì không đưa vào đây. */
export const TRANH={
 'nd-truso.jpg':'Trụ sở Hải quan khu vực VIII','nd-xanh.jpg':'Hải quan khu vực VIII: Chuyên nghiệp - Minh bạch - Hiệu quả','nd-ngang.jpg':'Hải quan khu vực VIII',
 'V.jpg':'Hải quan Quảng Ninh','V1.jpg':'Thời phong kiến và thời Pháp, Nhật','V2.jpg':'Sau Cách mạng Tháng Tám và tiếp quản năm 1955',
 'V4.jpg':'Sự thành lập Hải quan Quảng Ninh','V5.jpg':'Giai đoạn 1976 - 1985 và thời kỳ đổi mới','V6.jpg':'Giai đoạn 1994 - 2005 và 2006 - 2022',
 'V7.jpg':'Thành tích nổi bật và sự quan tâm của các cấp lãnh đạo','V8b.jpg':'Hoạt động văn hóa, xã hội, thể dục thể thao','V9.jpg':'Quan hệ quốc tế và định hướng phát triển','V10.jpg':'Tổ chức bộ máy','so-do.jpg':'Sơ đồ tham quan','nentp.jpg':'Trang phục Hải quan thời kỳ đầu (ảnh dựng lại theo hiện vật)',
 'hv-hc-1sao.jpg':'Huân chương Lao động hạng Ba','hv-hc-2sao.jpg':'Huân chương Lao động hạng Nhì','hv-hc-3sao.jpg':'Huân chương Lao động hạng Nhất','hv-hc-doclap.jpg':'Huân chương Độc lập','hv-hc-ahld.jpg':'Danh hiệu Anh hùng Lao động thời kỳ đổi mới',
 'hv-co-cp.jpg':'Cờ thi đua của Chính phủ, năm 2018','hv-co-btc.jpg':'Cờ thi đua của Bộ Tài chính, năm 2010','hv-co-ubnd.jpg':'Cờ thi đua của Ủy ban nhân dân tỉnh Quảng Ninh, năm 2019','hv-bk2.jpg':'Bằng khen của Thủ tướng Chính phủ','hv-bk3.jpg':'Bằng khen của Chủ tịch Ủy ban nhân dân tỉnh Quảng Ninh','hv-bk4.jpg':'Bằng khen của Chủ tịch Ủy ban nhân dân tỉnh Quảng Ninh',
 'tv-matuy.jpg':'Ma túy tổng hợp bị thu giữ','tv-phao.jpg':'Pháo bị thu giữ, niêm phong tại kho','tv-tete.jpg':'Tê tê bị giấu trong thùng xe','tv-bien.jpg':'Chó nghiệp vụ kiểm tra hàng hóa trên biển','tv-sung.jpg':'Súng đồ chơi bị thu giữ','tv-thuocla.jpg':'Thuốc lá nhập lậu tại Móng Cái','tv-dienthoai.jpg':'Điện thoại, linh kiện nhập lậu','tv-tieuhuy.jpg':'Tiêu hủy ba kích nhập lậu','tv-covat1.jpg':'Bộ ấm chén gốm sứ bị thu giữ','tv-covat2.jpg':'Bình, lọ hoa lam bị thu giữ',
 'nh-matuy.jpg':'Ma túy (mô hình minh họa)','nh-phao.jpg':'Pháo nổ (mô hình minh họa)','nh-thuocla.jpg':'Thuốc lá ngoại (mô hình minh họa)','nh-dienthoai.jpg':'Điện thoại, vàng (mô hình minh họa)','nh-mypham.jpg':'Mỹ phẩm (mô hình minh họa)','nh-kien.jpg':'Kiện hàng nhập lậu (mô hình minh họa)',
 'dv:hongai-man.jpg':'Hải quan cửa khẩu cảng Hòn Gai','dv:campha-man.jpg':'Hải quan cửa khẩu cảng Cẩm Phả','dv:truso-man.jpg':'Trụ sở Hải quan khu vực VIII','dv:mongcai-man.jpg':'Hải quan cửa khẩu quốc tế Móng Cái','dv:ks-man.jpg':'Đội Kiểm soát Hải quan'};
/** Nút khu vực ở chân màn hình: [tên, điểm đứng]. */
export const KHU=[['Sảnh đón',0],['Đại sảnh',1],['Sa bàn',2],['Khánh tiết',3],['Chống buôn lậu',16],['Lịch sử',5],['Trang phục',7],['Chân dung lãnh đạo',11],['Bộ máy',13],['Chiếu phim',15],['Thư viện ảnh','thuvien'],['Phòng nhạc','phongnhac']];
/** Lối đi nối các điểm đứng (hai chiều). */
export const LOI_DI=[[0,1],[0,16],[16,17],[16,18],[16,19],[17,18],[17,19],[18,19],[1,2],[1,4],[1,10],[2,3],[3,4],[3,10],[4,5],[4,9],[5,6],[5,9],[6,7],[6,8],[7,8],[8,9],[10,11],[10,13],[10,15],[11,12],[11,13],[12,14],[12,15],[13,14],[14,15]];
/** Lời thuyết minh từng điểm (giọng đọc: tieng/<số>.mp3), viết lại 31/12/2026: HT chê bản cũ sến, cần lời gần gũi, rõ ý, không hoa mỹ. Căn cứ: tranh tường Phòng truyền thống 2022; phụ lục Công văn số 6591/HQKV8-TCCB ngày 14/12/2026; Nghị định số 02/2021/NĐ-CP (trang phục). */
export const LOI=[
"Xin chào quý khách. Đây là Phòng truyền thống điện tử Hải quan khu vực VIII, nơi lưu giữ tư liệu, hình ảnh về quá trình xây dựng và phát triển của đơn vị. Mời quý khách đi thẳng vào đại sảnh, hoặc chọn khu muốn xem ở hàng nút phía dưới.",
"Giữa đại sảnh là sa bàn địa bàn quản lý của đơn vị. Bên trái là khu lịch sử, từ năm 1945 đến nay. Bên phải là khu giới thiệu tổ chức bộ máy và các thế hệ lãnh đạo. Chỗ nào có vòng sáng nhỏ, quý khách chạm vào để xem kỹ hơn.",
"Sa bàn được dựng từ ảnh vệ tinh và độ cao thật của địa hình. Mỗi huy hiệu đang xoay là một đơn vị thuộc Hải quan khu vực VIII. Quý khách chạm vào huy hiệu để bay xuống nơi đơn vị làm việc, rồi vào thăm phòng truyền thống của đơn vị đó.",
"Đây là khu khánh tiết, chính giữa là tượng Chủ tịch Hồ Chí Minh. Hai bên trưng bày huân chương, cờ thi đua và bằng khen của đơn vị qua các thời kỳ. Quý khách chạm vào từng khung để đọc rõ nội dung.",
"Khu lịch sử bắt đầu từ năm 1945, ở bức tường bên trái. Quý khách xem hết tường bên trái rồi vòng sang bên phải là đi đúng trình tự thời gian. Cuối phòng là tủ trưng bày trang phục Hải quan.",
"Theo Nghị định 192-TC ngày 5 tháng 2 năm 1946, khu vực Quảng Ninh ngày nay có 4 Chánh thu sở và 5 Phụ thu sở. Đến ngày 15 tháng 12 năm 1954, Chi sở Hải quan Hải Ninh được thành lập. Đây là tổ chức hải quan đầu tiên trên địa bàn Quảng Ninh.",
"Ngày 27 tháng 5 năm 1955, Chi sở Hải quan Hồng Quảng được tạm thời thành lập. Lúc này trên địa bàn có hai tổ chức hải quan, một ở Hải Ninh, một ở Hồng Quảng. Ngày 8 tháng 2 năm 1964, hai đơn vị hợp nhất thành Chi cục Hải quan Quảng Ninh.",
"Đây là trang phục Hải quan theo Nghị định số 02 năm 2021 của Chính phủ. Bên trái là trang phục mùa hè màu xanh đen, có áo ngắn tay, áo dài tay, tiếp đến là trang phục mùa đông. Bên phải là lễ phục màu ghi hồng và trang phục chống buôn lậu. Quý khách chạm vào từng bộ để xoay và xem rõ các chi tiết.",
"Phần này giới thiệu đơn vị từ năm 1976 đến năm 2005. Năm 1985, đơn vị mang tên Hải quan Quảng Ninh. Năm 1994, đơn vị đổi tên thành Cục Hải quan tỉnh Quảng Ninh, và tên gọi này được dùng trong hơn 30 năm.",
"Năm 2005, đơn vị được phong tặng danh hiệu Anh hùng Lao động thời kỳ đổi mới. Năm 2025, đơn vị được tổ chức lại thành Chi cục Hải quan khu vực VIII. Từ ngày 1 tháng 1 năm 2027, đơn vị mang tên Hải quan khu vực VIII. Các lần đổi tên được ghi đầy đủ trong bảng Tên gọi qua các thời kỳ.",
"Khu này giới thiệu con người và tổ chức của đơn vị. Bên trái là chân dung các đồng chí lãnh đạo, bên phải là tổ chức bộ máy và hoạt động đối ngoại. Màn hình cuối phòng chiếu phim tư liệu.",
"Đây là chân dung các đồng chí đứng đầu đơn vị, tính từ năm 1964. Dưới mỗi ảnh có ghi thời gian giữ chức vụ. Quý khách chạm vào ảnh để đọc quá trình công tác của từng đồng chí.",
"Tiếp theo là các đồng chí đứng đầu đơn vị trong thời kỳ đổi mới và hội nhập. Quý khách chạm vào ảnh để xem từng chặng công tác.",
"Phần này giới thiệu tổ chức bộ máy của đơn vị qua các giai đoạn. Bên cạnh là hình ảnh đơn vị đón tiếp, làm việc với hải quan các nước.",
"Đây là các đồng chí Phó Cục trưởng qua các thời kỳ. Quý khách chạm vào ảnh để xem thời gian giữ chức vụ và quá trình công tác.",
"Màn hình này chiếu phim về lịch sử và hoạt động của đơn vị. Quý khách chạm vào màn hình để chọn phim. Phim phát ngay tại đây, muốn xem lớn hơn thì bấm nút Toàn màn hình.",
"Gian này trưng bày về công tác chống buôn lậu. Trên tường là ảnh chụp tang vật thật đã bị thu giữ. Trong tủ là mô hình dựng lại để quý khách dễ hình dung.",
"Ở đây có ma túy, thuốc lá ngoại, điện thoại và đồ chơi nguy hiểm. Nhiều món nhỏ gọn, dễ cất giấu, nên việc phát hiện đòi hỏi công chức hải quan phải theo dõi và kiểm tra rất kỹ. Quý khách chạm vào ảnh để xem rõ từng loại.",
"Bên này là pháo nổ, mỹ phẩm và động vật hoang dã. Sau khi thu giữ, tang vật được niêm phong, bảo quản và xử lý theo quy định. Có loại phải tiêu hủy.",
"Đây là ảnh những cổ vật gốm sứ hoa lam đã bị thu giữ. Trong tủ là mô hình để quý khách xem kỹ kiểu dáng và hoa văn."
];
/** Chỗ nhìn khi tự dẫn: [điểm đứng]: mỗi câu trong LOI ứng với một chỗ nhìn [x,y,z]; null là giữ nguyên. */
export const NHIN={
1:[[0,2,1.6],[-14,1.5,3.2],[14,1.5,3.2],[0,2,1.6]],
3:[[0,19,4.4],[-8.2,16.6,2.9],[8.2,16.6,2.9]],
4:[[-24,-6,2.4],[-30,0,1.9],[-39,0,2.2]],
5:[[-20.9,-7,2.7],[-20.9,-7,2.7],[-24.6,-7,2.9]],
6:[[-28.3,-7,2.7],[-31.4,-7,2.9],[-34.5,-7,2.7]],
7:[[-39.8,0,2.0],[-38.4,-3,1.75],[-38.4,2.6,1.75],[-39.8,0,2.0]],
8:[[-34.9,7,2.9],[-34.9,7,2.9],[-31.4,7,2.7]],
9:[[-24,7,2.7],[-20.3,7,2.9],[-20.3,7,2.9],[-16.6,7,2.7]],
10:[[30,0,1.9],[24,5.5,2.4],[39,0,2.9]],
13:[[17.2,-7,2.9],[22.2,-7,2.9]]};
/** Lời giới thiệu từng đơn vị (tieng/dv-<mã>.mp3). */
export const LOIDV={
"truso": "Trụ sở Hải quan khu vực VIII đặt tại số 296 đường Cái Lân, phường Tuần Châu. Đây là nơi làm việc của lãnh đạo và các đơn vị tham mưu. Ảnh tư liệu và thông tin về đơn vị ở hai bên tường.",
"hongai": "Hải quan cửa khẩu cảng Hòn Gai quản lý vùng nước cảng rộng khoảng 120,5 km², khu bến chính là Cái Lân. Đơn vị làm thủ tục cho cả tàu chở hàng và tàu du lịch.",
"campha": "Hải quan cửa khẩu cảng Cẩm Phả phụ trách cả đường biển và đường hàng không. Vùng nước cảng rộng khoảng 335,3 km², gồm các bến Cửa Ông, Hòn Nét và Con Ong. Đơn vị cũng làm việc tại Cảng hàng không quốc tế Vân Đồn.",
"hoanhmo": "Hải quan cửa khẩu Hoành Mô có địa bàn 50,33 ha dọc biên giới. Đối diện bên kia là cửa khẩu Động Trung của Trung Quốc.",
"bacphongsinh": "Hải quan cửa khẩu Bắc Phong Sinh có địa bàn 45 ha dọc biên giới. Đối diện bên kia là cửa khẩu Lý Hỏa của Trung Quốc.",
"mongcai": "Hải quan cửa khẩu quốc tế Móng Cái làm việc tại cầu Bắc Luân 1 và cầu Bắc Luân 2. Bên kia cầu là Đông Hưng, Trung Quốc. Hằng ngày, hàng hóa xuất khẩu, nhập khẩu và người qua lại đều làm thủ tục ở đây.",
"vangia": "Hải quan cửa khẩu cảng Vạn Gia có vùng nước rộng nhất trong ba cảng biển của đơn vị, khoảng 429,1 km². Địa bàn trải quanh đảo Vĩnh Thực và Hải Hà.",
"ks-bien": "Đội Kiểm soát Hải quan làm nhiệm vụ tuần tra, kiểm soát chống buôn lậu, cả trên bộ và trên biển. Đơn vị có tàu, xuồng để tuần tra trên vùng biển được giao."
};
/** Chuỗi tên gọi của đơn vị. Nguồn: phụ lục CV 6591/HQKV8-TCCB ngày 14/12/2026; ảnh tư liệu lịch sử của đơn vị; Quyết định số 3456/QĐ-BTC ngày 26/11/2026. */
export const TENGOI=[['1954','Chi sở Hải quan Hải Ninh'],['1955','Chi sở Hải quan Hồng Quảng'],['1964','Chi cục Hải quan Quảng Ninh'],['1985','Hải quan Quảng Ninh'],['1994','Cục Hải quan tỉnh Quảng Ninh'],['2025','Chi cục Hải quan khu vực VIII'],['2027','Hải quan khu vực VIII']];
/** Dòng thời gian: [năm, việc, điểm đứng, tên bức tranh để nhìn vào, nhãn nếu là mốc đổi tên]. Nguồn: như TENGOI và chú thích kho ảnh của đơn vị. */
export const MOC=[
['1945','Ngày 10/9/1945, Sắc lệnh số 27-SL đặt ra Sở Thuế quan và Thuế gián thu, mở đầu lịch sử Hải quan Việt Nam.',5,'v2'],
['1946','Nghị định số 192-TC ngày 05/02/1946 về hệ thống các cơ quan Thuế quan và Thuế gián thu. Khu vực Quảng Ninh ngày nay có 4 Chánh thu sở và 5 Phụ thu sở.',5,'v2'],
['1954','Ngày 15/12/1954, Nghị định số 140-BCT/KB/NĐ thành lập Chi sở Hải quan Hải Ninh, tổ chức hải quan đầu tiên trên địa bàn Quảng Ninh.',5,'v2','Tên gọi đầu tiên'],
['1955','Ngày 27/5/1955, Quyết nghị số 11-TW-HC tạm thời thành lập Chi sở Hải quan Hồng Quảng.',6,'v2','Thêm tên gọi'],
['1959','Ngày 18/12/1959, Bộ Ngoại thương chính thức thành lập Chi sở Hải quan Hồng Quảng.',6,'v4'],
['1960','Ngày 12/11/1960, giải thể Chi sở Hải quan Hải Ninh, thành lập Phòng Hải quan Hải Ninh trực thuộc Cục Hải quan Trung ương.',6,'v4'],
['1964','Ngày 08/02/1964, thành lập Chi cục Hải quan Quảng Ninh trên cơ sở hợp nhất Chi cục Hải quan Hồng Quảng và Phòng Hải quan Hải Ninh.',6,'v4','Tên mới: Chi cục Hải quan Quảng Ninh'],
['1985','Tháng 5/1985, đơn vị đổi tên, trực thuộc Tổng cục Hải quan. Cùng năm, Đảng bộ được thành lập, đơn vị được tặng Huân chương Lao động hạng Ba.',8,'v5','Đổi tên: Hải quan Quảng Ninh'],
['1994','Thực hiện Nghị định số 16/CP ngày 17/3/1994, Hải quan tỉnh Quảng Ninh đổi tên thành Cục Hải quan tỉnh Quảng Ninh.',8,'v6','Đổi tên: Cục Hải quan tỉnh Quảng Ninh'],
['2000','Ngày 09/10/2000, đón nhận Huân chương Độc lập hạng Ba.',8,'v6'],
['2005','Được Nhà nước phong tặng danh hiệu Anh hùng Lao động thời kỳ đổi mới; biên soạn sách "Lịch sử Hải quan Quảng Ninh".',9,'v6'],
['2006','Ngày 21/6/2006, thành lập Chi cục Kiểm tra sau thông quan.',9,'v6'],
['2007','Ngày 19/6/2007, thành lập Đội Kiểm soát phòng, chống ma túy.',9,'v6'],
['2009','Ngày 20/9/2009, khánh thành trụ sở Hải quan cửa khẩu Móng Cái. Ngày 25/12/2009, Đội Kiểm soát phòng, chống ma túy được tặng Huân chương Chiến công hạng Ba.',9,'v7'],
['2019','Thông quan cầu Bắc Luân II. Ngày 27/5/2019, sân bay Vân Đồn đón chuyến bay quốc tế đầu tiên, địa bàn có đủ ba tuyến: đường bộ, đường biển, đường hàng không.',9,'v7'],
['2025','Tháng 3/2025, sắp xếp tổ chức bộ máy, Cục Hải quan tỉnh Quảng Ninh được tổ chức lại thành Chi cục Hải quan khu vực VIII.',9,'v7','Từ Cục thành Chi cục Hải quan khu vực VIII'],
['2027','Từ ngày 01/01/2027, theo Quyết định số 3456/QĐ-BTC ngày 26/11/2026, Chi cục Hải quan khu vực VIII đổi tên thành Hải quan khu vực VIII.',7,'h-ks','Tên hiện nay: Hải quan khu vực VIII']];
/** Phim chiếu trên màn hình lớn. */
export const PHIM=[['gioi-thieu','Giới thiệu Hải quan Quảng Ninh','Khoảng 9 phút'],['lich-su','Lịch sử Hải quan Quảng Ninh','Khoảng 23 phút']];
/** Lãnh đạo: q = quá trình công tác. Nguồn chính: phim "Chân dung lãnh đạo qua các thời kỳ" của đơn vị (2022); phần sau năm 2022 theo quyết định, văn bản và tin công khai. */
const N22='Tư liệu "Chân dung lãnh đạo qua các thời kỳ" của đơn vị, năm 2022.';
export const LD={
ld0:{ten:'Nguyễn Tuấn Phiên',cv:'Chi cục trưởng',nk:'Từ tháng 09/1964 đến tháng 08/1968',q:[],ghi:'Chi cục trưởng đầu tiên trong danh sách chân dung, sau khi Chi cục Hải quan Quảng Ninh được thành lập ngày 08/02/1964.',n:N22},
ld1:{ten:'Đặng Đình Toản',cv:'Chi cục trưởng',nk:'Từ tháng 08/1968 đến tháng 03/1975',q:[],n:N22},
ld2:{ten:'Phạm Quýnh',cv:'Chi cục trưởng',nk:'Từ tháng 03/1975 đến tháng 02/1982',q:[],n:N22},
ld3:{ten:'Phạm Văn Duyên',cv:'Cục trưởng',nk:'Từ tháng 02/1982 đến tháng 11/1995',q:[],ghi:'Trong nhiệm kỳ, năm 1994, Hải quan tỉnh Quảng Ninh đổi tên thành Cục Hải quan tỉnh Quảng Ninh.',n:N22},
ld4:{ten:'Nguyễn Ngọc Túc',cv:'Cục trưởng',nk:'Từ tháng 11/1995 đến tháng 06/1998',q:[],n:N22},
ld5:{ten:'Ngô Xuân Thành',cv:'Cục trưởng',nk:'Từ tháng 10/1998 đến tháng 01/2004',q:[],n:N22},
ld6:{ten:'Nguyễn Quang Hưng',cv:'Cục trưởng',nk:'Từ tháng 02/2004 đến tháng 10/2009',ghi:'Trong nhiệm kỳ, năm 2005, đơn vị được phong tặng danh hiệu Anh hùng Lao động thời kỳ đổi mới.',q:[['03/1993 - 02/1994','Phó trưởng phòng, Vụ Tổ chức cán bộ'],['03/1994 - 07/1995','Trưởng phòng, Vụ Tổ chức cán bộ'],['08/1995 - 01/1998','Phó Vụ trưởng Vụ Tổ chức cán bộ'],['02/1998 - 11/1998','Phó Cục trưởng Cục Hải quan Long An'],['12/1998 - 01/2004','Phó Vụ trưởng Vụ Tổ chức cán bộ'],['02/2004 - 10/2009','Cục trưởng Cục Hải quan tỉnh Quảng Ninh',1],['11/2009 - 07/2014','Vụ trưởng Vụ Tổ chức cán bộ'],['08/2014','Nghỉ hưu theo chế độ']],n:N22},
ld7:{ten:'Nguyễn Ngọc Trìu',cv:'Cục trưởng',nk:'Từ tháng 11/2009 đến tháng 06/2017',q:[['12/1985 - 04/1988','Công chức Hải quan cửa khẩu cảng Hòn Gai'],['05/1988 - 12/1990','Phó Chi cục trưởng Hải quan cửa khẩu cảng Cẩm Phả'],['01/1991 - 12/1991','Phó trưởng phòng Phòng Tổ chức hành chính'],['01/1992 - 09/1995','Trưởng phòng Giám sát quản lý về hải quan'],['10/1995 - 07/2000','Phó Cục trưởng kiêm Chi cục trưởng Hải quan cửa khẩu Móng Cái'],['08/2000 - 10/2009','Phó Cục trưởng'],['11/2009 - 06/2017','Cục trưởng',1],['07/2017','Nghỉ hưu theo chế độ']],n:N22},
ld8:{ten:'Bùi Văn Khắng',cv:'Cục trưởng',nk:'Từ tháng 07/2017 đến tháng 01/2019',q:[['01/2007 - 03/2007','Chi cục trưởng Chi cục Hải quan cảng Cái Lân'],['04/2007 - 05/2007','Trưởng phòng, Ban Cải cách, hiện đại hóa hải quan'],['06/2007 - 10/2007','Đội trưởng Đội Kiểm soát phòng, chống ma túy'],['11/2007 - 04/2009','Trưởng phòng Tham mưu xử lý vi phạm và thu thập, xử lý thông tin nghiệp vụ hải quan'],['05/2009 - 12/2012','Chi cục trưởng Chi cục Hải quan cửa khẩu Móng Cái'],['01/2013 - 06/2017','Phó Cục trưởng'],['07/2017 - 01/2019','Cục trưởng',1],['02/2019 - 01/2024','Phó Chủ tịch Ủy ban nhân dân tỉnh Quảng Ninh'],['Từ 01/2024','Thứ trưởng Bộ Tài chính'],['Từ 09/2025','Phó Bí thư Tỉnh ủy, Chủ tịch Ủy ban nhân dân tỉnh Quảng Ninh']],n:N22+' Từ năm 2024: Quyết định số 119/QĐ-TTg ngày 29/01/2024 và tin công khai tháng 9/2025.'},
ld9:{ten:'Nguyễn Văn Nghiên',cv:'Cục trưởng, Chi cục trưởng',nk:'Từ tháng 03/2019 đến tháng 07/2025',q:[['03/1995 - 07/1997','Phó Chánh Thanh tra Cục Hải quan tỉnh'],['08/1997 - 03/2003','Phó Chi cục trưởng Chi cục Hải quan cửa khẩu Móng Cái'],['04/2003 - 04/2004','Phó Chánh Văn phòng'],['05/2004 - 07/2006','Trưởng phòng Thanh tra'],['08/2006 - 12/2009','Trưởng phòng Kiểm tra - Thanh tra'],['01/2010 - 02/2019','Phó Cục trưởng'],['03/2019 - 03/2025','Cục trưởng Cục Hải quan tỉnh Quảng Ninh',1],['03/2025 - 07/2025','Chi cục trưởng Chi cục Hải quan khu vực VIII',1],['08/2025','Nghỉ hưu theo chế độ']],n:N22+' Năm 2025: Quyết định số 31/QĐ-CHQ ngày 05/3/2025, Công văn số 15581/CHQ-TCCB ngày 22/7/2025.'},
ld10:{ten:'Phạm Quốc Hưng',cv:'Chi cục trưởng',nk:'Từ tháng 08/2025',q:[['Năm 2023','Phó Cục trưởng Cục Hải quan tỉnh Quảng Ninh'],['Từ 03/2025','Phó Chi cục trưởng Chi cục Hải quan khu vực VIII'],['Từ 01/08/2025','Chi cục trưởng Chi cục Hải quan khu vực VIII',1],['2025 - 2030','Bí thư Đảng ủy Chi cục Hải quan khu vực VIII']],n:'Thông báo số 1765/TB-HQKV8 ngày 01/8/2025 và tin công khai năm 2023, 2025.'},
pc0:{ten:'Lê Công Toàn',cv:'Phó Cục trưởng',nk:'Từ tháng 11/1991 đến tháng 10/2009',q:[['11/1976 - 12/1982','Phòng Nghiệp vụ tổng hợp'],['01/1983 - 08/1983','Đội Kiểm soát'],['09/1983 - 09/1988','Phòng Nghiệp vụ tổng hợp'],['10/1988 - 10/1991','Chi cục trưởng Chi cục Hải quan cửa khẩu cảng Hòn Gai'],['11/1991 - 10/2009','Phó Cục trưởng',1]],n:N22},
pc1:{ten:'Phạm Trung Vịnh',cv:'Phó Cục trưởng',nk:'Từ tháng 10/1995 đến tháng 09/2019',q:[['12/1987 - 05/1991','Phòng Tổ chức hành chính'],['06/1991 - 05/1994','Phó trưởng phòng Tổ chức hành chính'],['06/1994 - 09/1995','Trưởng phòng Tổ chức cán bộ và đào tạo'],['10/1995 - 09/2019','Phó Cục trưởng Cục Hải quan tỉnh Quảng Ninh',1]],n:N22},
pc2:{ten:'Nguyễn Văn Hường',cv:'Phó Cục trưởng',nk:'Từ tháng 01/2010',q:[['01/1992 - 05/1994','Phó Chánh Thanh tra'],['06/1994 - 07/2000','Chánh Thanh tra'],['08/2000 - 05/2004','Trưởng phòng Tổ chức cán bộ và Thanh tra'],['06/2004 - 03/2007','Trưởng phòng Tổ chức cán bộ'],['04/2007 - 12/2009','Chi cục trưởng Chi cục Hải quan cảng Cái Lân'],['Từ 01/2010','Phó Cục trưởng',1]],n:N22},
pc3:{ten:'Đào Đức Hải',cv:'Phó Cục trưởng',nk:'Từ tháng 07/2015 đến tháng 09/2017',q:[['12/1996 - 08/2006','Vụ Hợp tác quốc tế, Tổng cục Hải quan'],['08/2006 - 06/2015','Phó Vụ trưởng Vụ Hợp tác quốc tế, Tổng cục Hải quan'],['07/2015 - 09/2017','Phó Cục trưởng Cục Hải quan tỉnh Quảng Ninh',1],['Từ 10/2017','Vụ trưởng Vụ Hợp tác quốc tế, Tổng cục Hải quan']],n:N22},
pc4:{ten:'Trần Quang Trung',cv:'Phó Cục trưởng',nk:'Từ tháng 03/2019 đến tháng 10/2024',q:[['07/2006 - 05/2007','Phó Chi cục trưởng Chi cục Hải quan cảng Cái Lân'],['06/2007 - 02/2010','Phó Chi cục trưởng Chi cục Hải quan cửa khẩu Móng Cái'],['03/2010 - 05/2010','Trưởng phòng Kiểm tra - Thanh tra'],['06/2010 - 12/2012','Trưởng phòng Thanh tra'],['01/2013 - 12/2015','Trưởng phòng Tổ chức cán bộ'],['01/2016 - 11/2018','Chi cục trưởng Chi cục Hải quan cửa khẩu Móng Cái'],['12/2018 - 02/2019','Trưởng phòng Tổ chức cán bộ và Thanh tra'],['03/2019 - 10/2024','Phó Cục trưởng',1],['Từ 14/10/2024','Vụ trưởng Vụ Tổ chức cán bộ, Tổng cục Hải quan']],n:N22+' Năm 2024: Quyết định số 2279/QĐ-TCHQ ngày 03/10/2024.'},
pc5:{ten:'Trịnh Văn Nhuận',cv:'Phó Cục trưởng',nk:'Từ tháng 12/2020',q:[['07/2006 - 10/2009','Phó Chi cục trưởng Chi cục Kiểm tra sau thông quan'],['11/2009 - 05/2013','Trưởng phòng Tài vụ - Quản trị'],['06/2013 - 03/2017','Chi cục trưởng Chi cục Hải quan cửa khẩu cảng Vạn Gia'],['03/2017 - 12/2017','Chi cục trưởng Chi cục Hải quan cửa khẩu cảng Hòn Gai'],['01/2018 - 04/2019','Trưởng phòng Tài vụ - Quản trị'],['05/2019 - 11/2020','Trưởng phòng Tổ chức cán bộ - Thanh tra'],['Từ 12/2020','Phó Cục trưởng',1]],n:N22}};
export const DV={
 truso:{ten:'Trụ sở Hải quan khu vực VIII',ngan:'Trụ sở',loai:'Trụ sở Hải quan khu vực',o:[['Địa chỉ','Số 296 đường Cái Lân, phường Tuần Châu, thành phố Quảng Ninh'],['Tọa độ','20,95563 độ Bắc; 106,97997 độ Đông']],mota:'Nơi làm việc của lãnh đạo Hải quan khu vực VIII và các đơn vị tham mưu.'},
 hongai:{ten:'Hải quan cửa khẩu cảng Hòn Gai',ngan:'Hòn Gai',loai:'Cảng biển',o:[['Mã đơn vị','20CF'],['Vùng nước cảng biển','Khoảng 120,5 km²'],['Khu bến chính','Cái Lân'],['Điểm giới hạn','HG1 đến HG30']],mota:'Vùng nước cảng gồm khu bến, luồng hàng hải, vũng neo đậu, khu chuyển tải và khu tránh bão.'},
 campha:{ten:'Hải quan cửa khẩu cảng Cẩm Phả',ngan:'Cẩm Phả',loai:'Cảng biển và cảng hàng không',o:[['Mã đơn vị','20CG'],['Vùng nước cảng biển','Khoảng 335,3 km²'],['Khu bến chính','Cửa Ông; Hòn Nét - Con Ong'],['Kiêm quản','Cảng hàng không quốc tế Vân Đồn']],mota:'Quản lý vùng nước cảng Cẩm Phả, các điểm neo chuyển tải nước sâu và địa bàn Cảng hàng không quốc tế Vân Đồn.'},
 hoanhmo:{ten:'Hải quan cửa khẩu Hoành Mô',ngan:'Hoành Mô',loai:'Cửa khẩu đường bộ',o:[['Mã đơn vị','20BC'],['Diện tích địa bàn','50,33 ha'],['Cặp cửa khẩu','Hoành Mô - Động Trung (Trung Quốc)'],['Mốc giới','H1 đến H11']],mota:'Địa bàn một khối dọc đường biên giới, tính từ trung điểm đường dẫn cầu Hoành Mô.'},
 bacphongsinh:{ten:'Hải quan cửa khẩu Bắc Phong Sinh',ngan:'Bắc Phong Sinh',loai:'Lối thông quan đường bộ',o:[['Mã đơn vị','20BD'],['Diện tích địa bàn','45 ha'],['Cặp bên kia biên giới','Bắc Phong Sinh - Lý Hỏa (Trung Quốc)'],['Mốc giới','B, B1 đến B21']],mota:'Dải địa bàn hẹp dọc biên giới, tính từ trung điểm đường dẫn cầu Bắc Phong Sinh.'},
 mongcai:{ten:'Hải quan cửa khẩu quốc tế Móng Cái',ngan:'Móng Cái',loai:'Cửa khẩu quốc tế đường bộ',o:[['Mã đơn vị','20BB'],['Diện tích địa bàn','130,97 ha'],['Cặp cửa khẩu','Móng Cái - Đông Hưng (Trung Quốc)'],['Cầu biên giới','Bắc Luân I và Bắc Luân II']],mota:'Hai khối địa bàn: khu cầu Bắc Luân I và khu cầu Bắc Luân II trải sâu khoảng 1,6 km vào nội địa.'},
 vangia:{ten:'Hải quan cửa khẩu cảng Vạn Gia',ngan:'Vạn Gia',loai:'Cảng biển',o:[['Mã đơn vị','20CE'],['Vùng nước cảng biển','Khoảng 429,1 km²'],['Khu vực','Vạn Gia - Hải Hà, quanh đảo Vĩnh Thực'],['Điểm giới hạn','VH1 đến VH24']],mota:'Vùng nước rộng nhất trong ba cảng biển, bao quanh đảo Vĩnh Thực và khu vực Hải Hà.'},
 'ks-bien':{ten:'Đội Kiểm soát Hải quan',ngan:'Đội Kiểm soát',loai:'Kiểm soát, chống buôn lậu',o:[['Bộ phận đường biển','20,95871 độ Bắc; 107,06771 độ Đông'],['Bộ phận đường bộ','21,53212 độ Bắc; 107,96818 độ Đông']],mota:'Tuần tra, kiểm soát trên biển và trên bộ thuộc địa bàn quản lý.',khoa:'ks'}};
