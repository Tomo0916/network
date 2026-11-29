/* vi: the text of lesson 44 (js/lessons.js) */
export default {
  "ls.44.lead": "Chúng ta đã học mô hình OSI từ tầng dưới lên. Cuối cùng, hãy nhìn lại bảy tầng và nghĩ cách dùng những gì đã học để giải quyết sự cố.",
  "ls.44.h1": "Tóm tắt bảy tầng",
  "ls.44.p1": "Tầng 1 biến bit thành tín hiệu và truyền đi; tầng 2 đưa frame tới thiết bị bên cạnh. Tầng 3 đưa gói tin tới mạng đích, tầng 4 đưa segment một cách chắc chắn tới ứng dụng. Các tầng trên quyết định hình thức dữ liệu và dịch vụ mà ứng dụng dùng. Mỗi tầng có tên gọi dữ liệu và thiết bị riêng.",
  "ls.44.cap1": "Tên gọi dữ liệu, giao thức và thiết bị của từng tầng.",
  "ls.44.h2": "Kiểm tra từ tầng dưới",
  "ls.44.p2": "Khi không liên lạc được, kiểm tra từ tầng dưới lên sẽ dễ tìm nguyên nhân. Cáp đã cắm chưa (L1)? Đèn liên kết có sáng không (L2)? Địa chỉ IP và cổng mặc định có đúng không, ping có tới không (L3)? Cuối cùng là cài đặt của ứng dụng (L4–7). Vì nếu tầng dưới có vấn đề thì mọi tầng trên đều không chạy được.",
  "ls.44.cap2": "Kiểm tra từ L1 lên trên, từng tầng một.",
  "ls.44.h3": "Tiếp theo",
  "ls.44.p3": "Hiểu cơ chế của mạng, bạn sẽ thấy chiếc điện thoại và trang web dùng hằng ngày thật sự hoạt động thế nào. Hãy thử trên máy tính của mình với phần luyện lệnh trong lộ trình.",
  "ls.44.pt1": "Mỗi tầng có tên gọi dữ liệu riêng: bit, frame, gói tin, segment.",
  "ls.44.pt2": "Kiểm tra sự cố từ tầng dưới lên.",
  "ls.44.pt3": "Hãy thử những gì đã học trên máy của mình với phần luyện lệnh."
};
