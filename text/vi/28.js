/* vi: the text of lesson 28 (js/lessons.js) */
export default {
  "ls.28.lead": "Để đến được người nhận ở xa, dữ liệu đi qua nhiều mạng. Ở đây ta xem hai loại địa chỉ được dùng thế nào trên đường đi, và khái niệm tuyến đường.",
  "ls.28.h1": "Địa chỉ IP giữ nguyên, địa chỉ MAC thay đổi",
  "ls.28.p1": "Khi máy tính gửi gói tin tới máy chủ, [[ipaddress:địa chỉ IP]] nguồn và đích giữ nguyên tới cuối. Còn [[mac:địa chỉ MAC]] chỉ là địa chỉ “tới thiết bị bên cạnh”, nên mỗi lần đi qua router lại được viết lại. Hãy nghĩ IP là đích cuối cùng, MAC là bước tiếp theo.",
  "ls.28.cap1": "Địa chỉ IP giữ nguyên tới cuối. Địa chỉ MAC đổi ở mỗi đoạn.",
  "ls.28.h2": "Hop: đi qua bao nhiêu router",
  "ls.28.p2": "Gói tin đi qua một router gọi là một [[hop:hop]]. Số router đi qua tới đích chính là số hop. Thông thường, số hop càng ít thì đường càng ngắn.",
  "ls.28.cap2": "Đi qua ba router nên là 3 hop.",
  "ls.28.h3": "Chọn đường là định tuyến",
  "ls.28.p3": "Đường tới đích không phải lúc nào cũng chỉ có một. Mỗi khi nhận gói tin, router nhìn địa chỉ IP đích và quyết định “tiếp theo chuyển cho router nào”. Việc này gọi là [[routing:định tuyến]]. Hãy xem gói tin đi từ router này sang router khác trong hoạt hình bên dưới.",
  "ls.28.pt1": "[[ipaddress:Địa chỉ IP]] giữ nguyên tới cuối, [[mac:địa chỉ MAC]] đổi ở mỗi đoạn.",
  "ls.28.pt2": "Đi qua một router là một [[hop:hop]].",
  "ls.28.pt3": "Quyết định gói tin đi đâu tiếp theo là [[routing:định tuyến]]."
};
