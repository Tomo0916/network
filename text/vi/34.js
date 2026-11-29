/* vi: the text of lesson 34 (js/lessons.js) */
export default {
  "ls.34.lead": "IP không có cách báo rằng gói tin không tới nơi. Việc đó do [[icmp:ICMP]] đảm nhận. Khi truyền thông gặp vấn đề, nó báo lỗi và tình trạng cho bên gửi.",
  "ls.34.h1": "Giao thức hỗ trợ IP",
  "ls.34.p1": "Thông điệp ICMP được chở bên trong gói tin IP. Đầu thông điệp có một con số gọi là “loại” (type), cho biết nó báo điều gì. Ví dụ, 8 là câu hỏi (Echo Request), 0 là câu trả lời (Echo Reply), 3 là không tới được đích (Destination Unreachable), 11 là hết thời gian (Time Exceeded).",
  "ls.34.cap1": "Thông điệp ICMP nằm sau header IP. Số loại cho biết loại thông điệp.",
  "ls.34.h2": "TTL: tuổi thọ của gói tin",
  "ls.34.p2": "Header IP chứa một con số gọi là [[ttl:TTL]]. Mỗi lần chuyển gói tin, router giảm TTL đi 1. Gói tin có TTL về 0 bị bỏ đi, và router gửi ICMP Time Exceeded cho bên gửi.",
  "ls.34.cap2": "Gửi với TTL=3 thì TTL về 0 ở router thứ ba, và gói tin bị bỏ đi.",
  "ls.34.h3": "Vì sao cần tuổi thọ",
  "ls.34.p3": "Khi bảng định tuyến sai, gói tin có thể cứ quay vòng mãi giữa các router. Có TTL thì đến lúc nào đó nó chắc chắn về 0 và bị bỏ đi, nên mạng không bị tràn.",
  "ls.34.pt1": "[[icmp:ICMP]] báo lỗi và tình trạng cho bên gửi.",
  "ls.34.pt2": "Loại thông điệp được thể hiện bằng số loại (0, 3, 8, 11…).",
  "ls.34.pt3": "[[ttl:TTL]] giảm 1 ở mỗi router; về 0 thì gói tin bị bỏ đi."
};
