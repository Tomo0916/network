/* vi: the text of lesson 32 (js/lessons.js) */
export default {
  "ls.32.lead": "Trong định tuyến động, các router trao đổi thông tin về tuyến đường. Quy ước cho việc này gọi là [[rtproto:giao thức định tuyến]].",
  "ls.32.h1": "Báo tuyến đường cho nhau",
  "ls.32.p1": "Router báo cho router bên cạnh những mạng mà nó biết. Router nhận được thêm thông tin đó vào bảng định tuyến của mình, rồi báo tiếp cho router xa hơn. Lặp lại như vậy, router nào cũng biết đường tới các mạng ở xa.",
  "ls.32.cap1": "R1 báo “tôi tới được 192.168.1.0/24”, R2 thêm vào bảng của mình.",
  "ls.32.h2": "Đơn vị AS",
  "ls.32.p2": "Internet là tập hợp của rất nhiều mạng do nhà cung cấp và các tổ chức lớn quản lý. Một nhóm mạng do một tổ chức quản lý theo một chính sách gọi là [[as:AS (hệ tự trị)]]. Mỗi AS có một số hiệu.",
  "ls.32.cap2": "Bên trong AS dùng IGP, giữa các AS dùng EGP (BGP).",
  "ls.32.h3": "IGP và EGP",
  "ls.32.p3": "Giao thức định tuyến chia làm hai loại theo nơi sử dụng. Loại dùng trong một AS gọi là IGP, như RIP và OSPF. Loại dùng giữa các AS gọi là EGP; Internet ngày nay dùng BGP.",
  "ls.32.pt1": "Với [[rtproto:giao thức định tuyến]], các router báo tuyến đường cho nhau.",
  "ls.32.pt2": "Nhóm mạng do một tổ chức quản lý là [[as:AS]].",
  "ls.32.pt3": "Trong AS: IGP (RIP, OSPF). Giữa các AS: EGP (BGP)."
};
