/* vi: the text of lesson 37 (js/lessons.js) */
export default {
  "ls.37.lead": "Trước khi gửi dữ liệu, TCP chuẩn bị đường truyền với đối tác. Đường này gọi là [[connection:kết nối]]. Trên kết nối, dữ liệu được chia thành đơn vị nhỏ để gửi.",
  "ls.37.h1": "Bắt tay ba bước",
  "ls.37.p1": "Kết nối TCP được tạo bằng ba lần trao đổi. Đầu tiên bên gửi gửi “tôi muốn kết nối” (SYN). Đối tác trả lời “được, tôi cũng muốn kết nối” (SYN + ACK). Cuối cùng bên gửi trả lời “đã rõ” (ACK). Đây là [[handshake:bắt tay ba bước]].",
  "ls.37.cap1": "Với SYN, SYN + ACK và ACK, kết nối được tạo.",
  "ls.37.h2": "Segment",
  "ls.37.p2": "TCP chia dữ liệu nhận từ ứng dụng thành các phần có kích thước dễ gửi trên mạng. Mỗi phần có header TCP gọi là một [[segment:segment]]. Header có số thứ tự (sequence number), bên nhận xếp các phần theo số để có lại dữ liệu ban đầu.",
  "ls.37.cap2": "Dữ liệu 3000 byte được chia thành 3 segment, mỗi segment 1000 byte.",
  "ls.37.h3": "Kết thúc cũng có tín hiệu",
  "ls.37.p3": "Khi truyền thông kết thúc, hai bên gửi cho nhau tín hiệu gọi là FIN và đóng kết nối. Vì có tín hiệu cả lúc bắt đầu và kết thúc, truyền thông không bao giờ bắt đầu hay bị ngắt mà đối tác không biết.",
  "ls.37.pt1": "TCP tạo [[connection:kết nối]] trước khi gửi.",
  "ls.37.pt2": "Kết nối bằng [[handshake:bắt tay ba bước]]: SYN, SYN + ACK, ACK.",
  "ls.37.pt3": "Dữ liệu được gửi dưới dạng các [[segment:segment]] có đánh số."
};
