/* vi: the text of lesson 4 (js/lessons.js) */
export default {
  "ls.4.lead": "Có hai cách nghĩ chính để đưa dữ liệu tới người nhận: “chuyển mạch kênh” giữ riêng cả một con đường, và “chuyển mạch gói” chia nhỏ dữ liệu để gửi.",
  "ls.4.h1": "Chuyển mạch kênh: giữ riêng con đường",
  "ls.4.p1": "Trong [[circuitsw:chuyển mạch kênh]], trước khi bắt đầu, một con đường (kênh) tới người nhận được nối và giữ riêng cho tới khi kết thúc. Điện thoại ngày xưa hoạt động như vậy. Kể cả khi không ai nói, người khác vẫn không dùng được con đường đó.",
  "ls.4.cap1": "Trái: chuyển mạch kênh giữ riêng con đường. Phải: trong chuyển mạch gói, nhiều cuộc truyền dùng chung một con đường.",
  "ls.4.h2": "Chuyển mạch gói: chia nhỏ để gửi",
  "ls.4.p2": "Trong [[packetsw:chuyển mạch gói]], dữ liệu được chia thành những khối nhỏ rồi gửi đi. Các khối này gọi là [[packet:gói tin]]. Mỗi gói tin có header ghi đích đến, nên gói tin của nhiều người có thể lần lượt đi qua cùng một đường truyền. Internet hoạt động như vậy.",
  "ls.4.cap2": "Dữ liệu được chia thành các gói tin nhỏ, mỗi gói có header (đích đến và số thứ tự).",
  "ls.4.h3": "Ưu điểm của chuyển mạch gói",
  "ls.4.p3": "Trong chuyển mạch gói, đường truyền được dùng liên tục không bỏ trống, nên nhiều người truyền dữ liệu hiệu quả. Ngoài ra, nếu một con đường giữa chừng bị hỏng, gói tin có thể đi đường khác. Bên nhận xếp lại gói tin theo số thứ tự để có lại dữ liệu ban đầu.",
  "ls.4.pt1": "[[circuitsw:Chuyển mạch kênh]] giữ riêng con đường trong lúc truyền.",
  "ls.4.pt2": "[[packetsw:Chuyển mạch gói]] chia dữ liệu thành [[packet:gói tin]] và dùng chung đường truyền.",
  "ls.4.pt3": "Internet dùng chuyển mạch gói: hiệu quả và tránh được đường bị hỏng."
};
