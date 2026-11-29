/* vi: the text of lesson 41 (js/lessons.js) */
export default {
  "ls.41.lead": "Máy tính ở nhà và ở trường có [[privateip:địa chỉ IP riêng]] không dùng được ở bên ngoài. Cơ chế đổi nó thành [[globalip:địa chỉ IP công cộng]] khi ra Internet là [[nat:NAT]].",
  "ls.41.h1": "Đổi địa chỉ để ra ngoài",
  "ls.41.p1": "Địa chỉ IP riêng được dùng tự do nhưng chỉ trong một tổ chức. Trên Internet cần địa chỉ IP công cộng, là duy nhất trên thế giới. Router viết lại địa chỉ nguồn của gói tin đi ra thành địa chỉ IP công cộng, và đổi địa chỉ đích của gói tin quay về thành địa chỉ IP riêng ban đầu.",
  "ls.41.cap1": "Router chuyển đổi giữa 192.168.1.10 và 203.0.113.5.",
  "ls.41.h2": "Các khoảng địa chỉ IP riêng",
  "ls.41.p2": "Có ba khoảng được dành cho địa chỉ IP riêng: 10.0.0.0/8, 172.16.0.0/12 và 192.168.0.0/16. Mạng gia đình thường dùng địa chỉ bắt đầu bằng 192.168.",
  "ls.41.cap2": "Ba khoảng dùng được làm địa chỉ IP riêng.",
  "ls.41.h3": "Vì sao cần NAT",
  "ls.41.p3": "IPv4 chỉ có khoảng 4,3 tỷ địa chỉ, không đủ chia cho mọi thiết bị trên thế giới. Với NAT, bên trong dùng địa chỉ riêng, chỉ khi ra ngoài mới dùng ít địa chỉ công cộng. Ngoài ra, nó còn làm cho bên ngoài khó nhìn thấy trực tiếp các thiết bị bên trong.",
  "ls.41.pt1": "[[nat:NAT]] chuyển đổi giữa địa chỉ IP riêng và công cộng.",
  "ls.41.pt2": "[[privateip:Địa chỉ IP riêng]]: 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16.",
  "ls.41.pt3": "NAT giúp tiết kiệm địa chỉ IP công cộng đang thiếu."
};
