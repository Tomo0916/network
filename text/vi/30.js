/* vi: the text of lesson 30 (js/lessons.js) */
export default {
  "ls.30.lead": "Khi gửi gói tin ra ngoài mạng của mình, máy tính trước hết đưa nó cho một router đã định. Router làm “lối ra bên ngoài” này gọi là [[gateway:cổng mặc định (default gateway)]].",
  "ls.30.h1": "Lối ra bên ngoài",
  "ls.30.p1": "Với đối tác trong cùng mạng, máy tính gửi trực tiếp qua switch. Với đối tác ở mạng khác, máy không gửi trực tiếp được. Vì vậy nó đưa gói tin cho cổng mặc định để lo phần còn lại. Trong cài đặt của máy tính, bên cạnh địa chỉ IP và [[subnetmask:mặt nạ mạng con]], có địa chỉ IP của cổng mặc định.",
  "ls.30.cap1": "Tới .20 trong cùng mạng: gửi trực tiếp. Tới 203.0.113.10 bên ngoài: qua cổng (.1).",
  "ls.30.h2": "Máy tính quyết định thế nào",
  "ls.30.p2": "Trước khi gửi, máy tính dùng địa chỉ IP đích và mặt nạ mạng con để kiểm tra đích có cùng mạng với mình không. Nếu có, nó tìm địa chỉ MAC của đích bằng [[arp:ARP]] và gửi trực tiếp. Nếu không, nó tìm địa chỉ MAC của cổng mặc định và gửi cho cổng.",
  "ls.30.cap2": "Nơi gửi tới thay đổi tùy đích có cùng mạng hay không.",
  "ls.30.h3": "Khi cài sai",
  "ls.30.p3": "Nếu không có cổng mặc định hoặc cài sai, máy vẫn liên lạc được trong mạng nhưng không vào được Internet. Khi “liên lạc được với máy bên cạnh mà không xem được web”, hãy kiểm tra cài đặt cổng.",
  "ls.30.pt1": "[[gateway:Cổng mặc định]] là router làm lối ra khỏi mạng.",
  "ls.30.pt2": "Cùng mạng thì gửi trực tiếp, khác mạng thì gửi cho cổng.",
  "ls.30.pt3": "Cổng sai thì không tới được mạng bên ngoài."
};
