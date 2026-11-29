/* vi: the text of lesson 33 (js/lessons.js) */
export default {
  "ls.33.lead": "[[rip:RIP]] là một trong những giao thức định tuyến đơn giản nhất. Nó chọn đường có ít hop nhất tới đích làm đường tốt nhất.",
  "ls.33.h1": "Chọn đường theo số hop",
  "ls.33.p1": "Con số thể hiện đường tốt hay không gọi là [[metric:metric]]. RIP dùng số hop làm metric. Nếu có đường 2 hop và đường 3 hop tới đích, nó chọn đường 2 hop. Nó không xét tốc độ đường truyền, nên không biết rằng đường vòng có thể nhanh hơn.",
  "ls.33.cap1": "Đường qua R1 và R2 là 2 hop, đường qua R3 đến R5 là 3 hop. RIP chọn đường 2 hop.",
  "ls.33.h2": "Báo mỗi 30 giây",
  "ls.33.p2": "Cứ 30 giây, router RIP gửi bảng định tuyến của mình cho router bên cạnh. Nó cộng 1 vào số hop nhận được và cập nhật bảng của mình. Số hop tối đa là 15; 16 nghĩa là “không tới được”.",
  "ls.33.cap2": "Từ 1 đến 15 hop là tới được. 16 hop coi như không tới được.",
  "ls.33.h3": "RIP hợp với đâu",
  "ls.33.p3": "RIP dễ cài, nhưng vì số hop chỉ tới 15 nên không dùng được cho mạng lớn. Ngoài ra, phải mất thời gian để mọi router biết một đường đã bị đứt. Vì vậy mạng lớn dùng các giao thức như OSPF, có xét cả tốc độ đường truyền.",
  "ls.33.pt1": "[[rip:RIP]] chọn đường với số hop làm [[metric:metric]].",
  "ls.33.pt2": "Gửi bảng cho nhau mỗi 30 giây; 16 hop nghĩa là không tới được.",
  "ls.33.pt3": "Dành cho mạng nhỏ. Mạng lớn dùng OSPF và các giao thức khác."
};
