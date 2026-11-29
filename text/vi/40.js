/* vi: the text of lesson 40 (js/lessons.js) */
export default {
  "ls.40.lead": "[[udp:UDP]] là giao thức gửi dữ liệu mà không tạo kết nối. Vì đơn giản nên gửi nhanh và nhẹ.",
  "ls.40.h1": "Gửi ngay, không chuẩn bị",
  "ls.40.p1": "UDP không bắt tay như TCP. Muốn gửi là gửi ngay. Nó không kiểm tra dữ liệu đã tới chưa và không gửi lại. Dữ liệu mất trên đường thì mất luôn. Thứ tự bị đảo cũng không xếp lại.",
  "ls.40.cap1": "UDP gửi không cần chuẩn bị và không gửi lại dữ liệu bị mất.",
  "ls.40.h2": "Header nhỏ",
  "ls.40.p2": "Header UDP chỉ có 8 byte, gồm bốn mục: cổng nguồn, cổng đích, độ dài và checksum. Header TCP từ 20 byte trở lên, có số thứ tự, số ACK, cửa sổ… Nhờ header nhỏ, UDP xử lý nhẹ hơn.",
  "ls.40.cap2": "Header UDP 8 byte. Header TCP từ 20 byte trở lên.",
  "ls.40.h3": "Những gì hợp với UDP",
  "ls.40.p3": "Truy vấn DNS kết thúc trong một lần trao đổi, nên tạo kết nối là phí công. Trong phát video và gọi thoại, dữ liệu tới muộn không dùng được, nên gửi dữ liệu tiếp theo quan trọng hơn gửi lại. Những kiểu truyền thông này dùng UDP.",
  "ls.40.pt1": "[[udp:UDP]] gửi ngay mà không tạo kết nối.",
  "ls.40.pt2": "Không kiểm tra, không gửi lại. Header chỉ 8 byte.",
  "ls.40.pt3": "Dùng khi cần nhanh: DNS, video, gọi thoại."
};
