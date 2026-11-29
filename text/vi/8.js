/* vi: the text of lesson 8 (js/lessons.js) */
export default {
  "ls.8.lead": "Khi gửi dữ liệu, mỗi tầng thêm vào dữ liệu thông tin cần cho công việc của mình. Việc này gọi là [[encap:đóng gói]].",
  "ls.8.h1": "Thêm header rồi chuyển xuống",
  "ls.8.p1": "Dữ liệu do ứng dụng tạo ra được chuyển từ tầng trên xuống tầng dưới. Mỗi tầng đặt thông tin cần thiết như địa chỉ, số thứ tự vào trước dữ liệu dưới dạng [[header:header]]. Càng xuống thấp, dữ liệu càng có nhiều header.",
  "ls.8.cap1": "Tầng giao vận, tầng mạng và tầng liên kết dữ liệu lần lượt thêm header.",
  "ls.8.h2": "Bỏ dần khi nhận",
  "ls.8.p2": "Ở bên nhận, dữ liệu đi theo chiều ngược lại, từ tầng dưới lên tầng trên. Mỗi tầng đọc header của mình, làm việc, bỏ header đó rồi chuyển lên trên. Cuối cùng, ứng dụng chỉ nhận được dữ liệu ban đầu.",
  "ls.8.h3": "Giống như phong bì",
  "ls.8.p3": "Đóng gói giống như cho lá thư vào phong bì, rồi cho phong bì vào một chiếc hộp lớn hơn. Mỗi vật chứa đều ghi địa chỉ cho người vận chuyển vật đó đọc. Mỗi người vận chuyển chỉ nhìn địa chỉ thuộc phần việc của mình.",
  "ls.8.pt1": "Khi gửi, mỗi tầng thêm [[header:header]] rồi chuyển xuống ([[encap:đóng gói]]).",
  "ls.8.pt2": "Khi nhận, mỗi tầng đọc và bỏ header của mình rồi chuyển lên.",
  "ls.8.pt3": "Mỗi tầng chỉ nhìn header của tầng mình."
};
