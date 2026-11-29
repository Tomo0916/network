/* vi: the text of lesson 29 (js/lessons.js) */
export default {
  "ls.29.lead": "[[router:Router]] là thiết bị nối mạng này với mạng khác. Nó làm việc ở tầng 3 và chuyển gói tin dựa vào địa chỉ IP.",
  "ls.29.h1": "Chặn broadcast",
  "ls.29.p1": "Các thiết bị nối qua switch đều ở trong cùng một phạm vi mà broadcast tới được. Phạm vi này gọi là [[bcastdomain:miền broadcast]]. Router không cho broadcast đi sang phía bên kia, nên khi có router ở giữa, miền broadcast bị chia ra.",
  "ls.29.cap1": "Miền broadcast được chia ra ở router.",
  "ls.29.h2": "Khác với switch",
  "ls.29.p2": "[[switch:Switch]] nhìn địa chỉ MAC và chuyển frame trong một mạng. Router nhìn địa chỉ IP và gửi gói tin sang mạng khác. Mỗi cổng (giao diện) của router có địa chỉ IP thuộc một mạng khác nhau.",
  "ls.29.cap2": "Switch làm việc ở tầng 2, router ở tầng 3.",
  "ls.29.h3": "Router ở nhà",
  "ls.29.p3": "Router Wi-Fi ở nhà cũng là router: nó nối mạng trong nhà với mạng của nhà cung cấp. Thiết bị gia đình còn gộp cả switch, điểm truy cập không dây và máy chủ DHCP vào một hộp.",
  "ls.29.pt1": "[[router:Router]] nối các mạng và chuyển gói theo địa chỉ IP.",
  "ls.29.pt2": "Router chia [[bcastdomain:miền broadcast]].",
  "ls.29.pt3": "[[switch:Switch]] là thiết bị tầng 2, router là thiết bị tầng 3."
};
