/* vi: the text of lesson 38 (js/lessons.js) */
export default {
  "ls.38.lead": "TCP gửi dữ liệu trong khi kiểm tra là đã tới nơi. Câu trả lời xác nhận gọi là [[ack:ACK (báo nhận)]]. Cơ chế để gửi hiệu quả là [[window:điều khiển cửa sổ]].",
  "ls.38.h1": "Gửi liền nhiều segment không chờ ACK",
  "ls.38.p1": "Nếu mỗi lần gửi một segment lại chờ ACK thì phần lớn thời gian là chờ đợi. Vì vậy TCP định trước lượng dữ liệu được gửi liền mà không chờ ACK. Lượng này là kích thước cửa sổ. Cửa sổ càng lớn thì gửi được càng nhiều một lúc, nên càng nhanh.",
  "ls.38.cap1": "Trái: mỗi lần chờ ACK. Phải: với cửa sổ 4, gửi liền 4 segment rồi mới nhận ACK.",
  "ls.38.h2": "Không tới thì gửi lại",
  "ls.38.p2": "Segment nào sau thời gian quy định vẫn không có ACK thì được coi là bị mất trên đường và được gửi lại. Việc này gọi là truyền lại. Bên nhận dựa vào số thứ tự biết phần nào bị thiếu, và chờ đủ rồi mới ghép lại dữ liệu.",
  "ls.38.cap2": "seq 2 bị mất trên đường, không có ACK nên được gửi lại.",
  "ls.38.h3": "Theo khả năng bên nhận",
  "ls.38.p3": "Trong mỗi ACK, bên nhận báo kích thước cửa sổ “bây giờ tôi nhận được chừng này”. Khi bên nhận bận, cửa sổ nhỏ lại và bên gửi gửi ít đi. Nhờ vậy bên nhận không bị tràn.",
  "ls.38.pt1": "[[ack:ACK]] là câu trả lời “đã tới”.",
  "ls.38.pt2": "Với [[window:điều khiển cửa sổ]], gửi liền nhiều segment không chờ ACK.",
  "ls.38.pt3": "Không có ACK thì gửi lại."
};
