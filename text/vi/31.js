/* vi: the text of lesson 31 (js/lessons.js) */
export default {
  "ls.31.lead": "Router có một bảng ghi, cho mỗi đích, “tiếp theo chuyển cho ai”. Bảng này gọi là [[routingtable:bảng định tuyến]], và việc gửi gói tin theo bảng gọi là [[routing:định tuyến]].",
  "ls.31.h1": "Bảng định tuyến",
  "ls.31.p1": "Mỗi dòng của bảng định tuyến ghi mạng đích, router tiếp theo (next hop) và giao diện gửi ra. Router so địa chỉ IP đích của gói tin với bảng và gửi theo dòng khớp. Gói tin không khớp dòng nào khác được gửi theo dòng 0.0.0.0/0 (tuyến mặc định).",
  "ls.31.cap1": "Ví dụ bảng định tuyến. 0.0.0.0/0 nghĩa là “tất cả còn lại”.",
  "ls.31.h2": "Tĩnh và động",
  "ls.31.p2": "Có hai cách tạo bảng định tuyến. Quản trị viên viết tay từng dòng là [[staticrt:định tuyến tĩnh]]. Các router trao đổi thông tin và tự động tạo bảng là [[dynamicrt:định tuyến động]].",
  "ls.31.cap2": "Trái: quản trị viên viết tay. Phải: các router báo cho nhau.",
  "ls.31.h3": "Dùng cách nào",
  "ls.31.p3": "Định tuyến tĩnh dễ cài và hợp với mạng nhỏ, nhưng khi đường bị đứt nó không tự chuyển. Định tuyến động tự tìm đường khác khi đường bị đứt, nên hợp với mạng lớn. Trong hoạt hình bên dưới, hãy xem router tra bảng và chuyển gói tin.",
  "ls.31.pt1": "[[routingtable:Bảng định tuyến]] ghi đích, next hop và giao diện.",
  "ls.31.pt2": "Nếu không có dòng khớp, gửi theo 0.0.0.0/0 (tuyến mặc định).",
  "ls.31.pt3": "Có loại viết tay ([[staticrt:tĩnh]]) và loại tự tạo ([[dynamicrt:động]])."
};
