/* vi: the text of lesson 35 (js/lessons.js) */
export default {
  "ls.35.lead": "Các lệnh dùng ICMP cho phép kiểm tra tình trạng mạng. Tiêu biểu là [[ping:ping]] và [[tracert:tracert]].",
  "ls.35.h1": "ping: có tới được không",
  "ls.35.p1": "ping gửi ICMP Echo Request tới đối tác và kiểm tra Echo Reply có quay về không. Nếu có trả lời thì gói tin tới được đối tác. time hiển thị là thời gian đi và về.",
  "ls.35.cap1": "Gửi Echo Request; nếu Echo Reply quay về thì tới được.",
  "ls.35.h2": "tracert: đi qua đâu",
  "ls.35.p2": "tracert gửi gói tin trong khi tăng TTL từng bước: 1, 2, 3… Gói tin TTL=1 bị bỏ ở router đầu tiên, và router đó gửi lại [[timeexceeded:Time Exceeded]]. Xếp các router đã trả lời theo thứ tự sẽ thấy đường tới đích.",
  "ls.35.cap2": "Khi tăng TTL từng bước, trả lời đến lần lượt từ R1, R2 rồi từ đích.",
  "ls.35.h3": "Dùng khi có sự cố",
  "ls.35.p3": "Khi không liên lạc được, hãy kiểm tra từ chỗ gần trước. ping có tới cổng mặc định không? Tiếp theo có tới máy chủ bên ngoài không? Nếu không tới, tracert cho biết gói tin đi tới router nào, giúp khoanh vùng chỗ có vấn đề. Lưu ý: có thiết bị không trả lời ICMP vì lý do bảo mật.",
  "ls.35.pt1": "[[ping:ping]] kiểm tra có tới được không bằng Echo Request và Echo Reply.",
  "ls.35.pt2": "[[tracert:tracert]] tăng dần TTL để tìm đường đi.",
  "ls.35.pt3": "Kiểm tra từ chỗ gần giúp khoanh vùng sự cố."
};
