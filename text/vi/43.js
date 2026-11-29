/* vi: the text of lesson 43 (js/lessons.js) */
export default {
  "ls.43.lead": "Ba tầng trên của mô hình OSI làm các việc gần với ứng dụng. Mô hình TCP/IP gộp ba tầng này thành tầng ứng dụng.",
  "ls.43.h1": "Việc của ba tầng",
  "ls.43.p1": "[[session:Tầng phiên]] quản lý việc bắt đầu và kết thúc truyền thông. [[presentation:Tầng trình diễn]] thống nhất cách biểu diễn dữ liệu như mã ký tự, định dạng ảnh, mã hóa. [[application:Tầng ứng dụng]] định quy ước cho các dịch vụ con người dùng, như web và email.",
  "ls.43.cap1": "Việc của ba tầng trên, kèm ví dụ.",
  "ls.43.h2": "Thống nhất cách biểu diễn dữ liệu",
  "ls.43.p2": "Cùng một ký tự “あ” nhưng mã ký tự khác thì thành các byte khác. Nếu bên gửi và bên nhận không cùng cách biểu diễn, chữ sẽ bị lỗi phông. Và khi mã hóa bằng TLS, dù bị nhìn thấy trên đường cũng không đọc được nội dung. Thống nhất các “hình thức” này là việc của tầng trình diễn.",
  "ls.43.cap2": "“あ” trong UTF-8 là E3 81 82. Khi mã hóa, nó thành các byte không nhìn ra ý nghĩa.",
  "ls.43.h3": "Các giao thức tầng ứng dụng",
  "ls.43.p3": "Tầng ứng dụng có nhiều giao thức theo từng mục đích: HTTP và HTTPS cho web, SMTP để gửi email, POP3 và IMAP để nhận, DNS cho tên miền, DHCP để cấp địa chỉ. Tất cả đều được gửi bằng TCP hoặc UDP ở tầng dưới.",
  "ls.43.pt1": "[[session:Tầng phiên]] quản lý bắt đầu và kết thúc truyền thông.",
  "ls.43.pt2": "[[presentation:Tầng trình diễn]] thống nhất hình thức dữ liệu: mã ký tự, mã hóa.",
  "ls.43.pt3": "[[application:Tầng ứng dụng]] là quy ước của dịch vụ, như HTTP và SMTP."
};
