/* vi: the text of lesson 39 (js/lessons.js) */
export default {
  "ls.39.lead": "[[port:Số cổng]] là số dùng để phân biệt các ứng dụng và dịch vụ trong máy tính, từ 0 đến 65535.",
  "ls.39.h1": "Số để chọn dịch vụ",
  "ls.39.p1": "Một máy chủ có thể chạy cùng lúc web, email, DNS và các dịch vụ khác. Số cổng đích của segment tới quyết định nó được đưa cho dịch vụ nào. Ví dụ, 443 là HTTPS, 25 là gửi email (SMTP).",
  "ls.39.cap1": "Cổng đích là 443 nên được đưa cho dịch vụ HTTPS.",
  "ls.39.h2": "Cách chia các số",
  "ls.39.p2": "Số 0 đến 1023 là [[wellknown:cổng phổ biến (well-known port)]], định cho các dịch vụ thường dùng. Số 1024 đến 49151 được đăng ký cho phần mềm. Số 49152 đến 65535 được máy tính dùng tự do cho mỗi lần truyền thông.",
  "ls.39.cap2": "Số cổng được chia thành ba khoảng.",
  "ls.39.h3": "Số cổng của bên gửi",
  "ls.39.p3": "Khi trình duyệt kết nối tới máy chủ web, cổng đích là 443, nhưng cổng nguồn là một số còn trống (ví dụ 50123) được chọn tự động. Câu trả lời quay về số đó, nên dù mở bao nhiêu tab, trình duyệt vẫn phân biệt đúng.",
  "ls.39.pt1": "[[port:Số cổng]] phân biệt các dịch vụ trong máy tính.",
  "ls.39.pt2": "0–1023 là [[wellknown:cổng phổ biến]] (HTTP 80, HTTPS 443…).",
  "ls.39.pt3": "Cổng của bên gửi là số còn trống được chọn tự động."
};
