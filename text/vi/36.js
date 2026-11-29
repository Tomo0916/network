/* vi: the text of lesson 36 (js/lessons.js) */
export default {
  "ls.36.lead": "Tầng 3 (IP) đưa dữ liệu tới máy tính đích. Tầng 4 quyết định đưa dữ liệu cho ứng dụng nào trong máy, và lo cho việc gửi có chắc chắn hay không. Các giao thức tiêu biểu là [[tcp:TCP]] và [[udp:UDP]].",
  "ls.36.h1": "Đưa tới ứng dụng trong máy tính",
  "ls.36.p1": "Trên một máy tính, nhiều ứng dụng như trình duyệt, email, trò chơi cùng truyền thông một lúc. Chỉ với địa chỉ IP thì không biết dữ liệu tới là của ứng dụng nào. Vì vậy tầng 4 dùng số riêng cho mỗi ứng dụng, gọi là [[port:số cổng (port)]], để đưa dữ liệu cho đúng ứng dụng.",
  "ls.36.cap1": "Địa chỉ IP đưa tới máy tính; số cổng đưa tới ứng dụng.",
  "ls.36.h2": "TCP và UDP",
  "ls.36.p2": "TCP tạo kết nối với đối tác trước rồi mới gửi, kiểm tra dữ liệu đã tới chưa, nếu chưa thì gửi lại. Chắc chắn nhưng tốn công. UDP gửi ngay mà không tạo kết nối, không kiểm tra cũng không gửi lại. Kém chắc chắn hơn TCP nhưng nhẹ và nhanh.",
  "ls.36.cap2": "TCP coi trọng sự chắc chắn, UDP coi trọng tốc độ.",
  "ls.36.h3": "Chọn dùng cái nào",
  "ls.36.p3": "Dữ liệu mà thiếu một chữ cũng không được, như trang web và email, thì dùng TCP. Dữ liệu cần nhanh và thiếu một chút cũng không sao, như truy vấn DNS hay video và giọng nói, thì dùng UDP.",
  "ls.36.pt1": "Tầng 4 đưa dữ liệu cho ứng dụng bằng [[port:số cổng]].",
  "ls.36.pt2": "[[tcp:TCP]] gửi chắc chắn, [[udp:UDP]] gửi nhẹ và nhanh.",
  "ls.36.pt3": "Dữ liệu không được thiếu: TCP. Dữ liệu cần nhanh: UDP."
};
