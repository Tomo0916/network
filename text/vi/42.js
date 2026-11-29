/* vi: the text of lesson 42 (js/lessons.js) */
export default {
  "ls.42.lead": "Ở nhà, nhiều máy tính và điện thoại dùng Internet chỉ với một địa chỉ IP công cộng. Điều này có được là nhờ [[napt:NAPT]].",
  "ls.42.h1": "Đổi cả số cổng",
  "ls.42.p1": "NAPT đổi số cổng cùng với địa chỉ IP. Router lập bảng ghi “máy nào bên trong, cổng nào” tương ứng với “cổng nào bên ngoài”. Nhìn số cổng đích của gói tin quay về, nó biết phải trả cho máy nào.",
  "ls.42.cap1": "Ba máy tính dùng chung một địa chỉ IP công cộng, phân biệt bằng số cổng.",
  "ls.42.h2": "Từ ngoài vào trong: chuyển tiếp cổng",
  "ls.42.p2": "Với NAPT, chỉ có câu trả lời cho truyền thông bắt đầu từ bên trong mới vào được. Muốn bên ngoài kết nối tới máy chủ bên trong, ta cài trên router “tới cổng này thì gửi cho máy này”. Việc này gọi là [[portfwd:chuyển tiếp cổng (port forwarding)]].",
  "ls.42.cap2": "Gói tin tới cổng 80 của 203.0.113.5 được gửi tới máy chủ web 192.168.1.20 bên trong.",
  "ls.42.h3": "NAPT và IP masquerade",
  "ls.42.p3": "NAPT còn được gọi là IP masquerade. Hầu như router gia đình nào cũng có chức năng này, nên hằng ngày ta dùng nó mà không để ý.",
  "ls.42.pt1": "[[napt:NAPT]] đổi cùng lúc địa chỉ IP và số cổng.",
  "ls.42.pt2": "Nhiều thiết bị dùng chung một địa chỉ IP công cộng.",
  "ls.42.pt3": "Muốn kết nối từ ngoài vào trong thì cài [[portfwd:chuyển tiếp cổng]]."
};
