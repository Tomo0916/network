/* id: the text of lesson 41 (js/lessons.js) */
export default {
  "ls.41.lead": "PC di rumah dan sekolah memakai [[privateip:alamat IP privat]] yang tidak bisa dipakai di luar. Mekanisme yang mengubahnya menjadi [[globalip:alamat IP global]] saat keluar ke Internet adalah [[nat:NAT]].",
  "ls.41.h1": "Mengganti alamat untuk keluar",
  "ls.41.p1": "Alamat IP privat bisa dipakai bebas, tetapi hanya di dalam organisasi. Di Internet diperlukan alamat IP global yang unik di dunia. Router menulis ulang alamat sumber paket yang keluar menjadi alamat IP global, dan mengembalikan alamat tujuan paket yang kembali menjadi alamat IP privat semula.",
  "ls.41.cap1": "Router menerjemahkan antara 192.168.1.10 dan 203.0.113.5.",
  "ls.41.h2": "Rentang alamat IP privat",
  "ls.41.p2": "Ada tiga rentang yang disediakan untuk alamat IP privat: 10.0.0.0/8, 172.16.0.0/12, dan 192.168.0.0/16. Jaringan rumah sering memakai alamat yang diawali 192.168.",
  "ls.41.cap2": "Tiga rentang yang bisa dipakai sebagai alamat IP privat.",
  "ls.41.h3": "Mengapa NAT diperlukan",
  "ls.41.p3": "IPv4 hanya punya sekitar 4,3 miliar alamat, tidak cukup untuk setiap perangkat di dunia. Dengan NAT, di dalam dipakai alamat privat, dan hanya sedikit alamat global yang dipakai saat keluar. Selain itu, perangkat di dalam jadi lebih sulit dilihat langsung dari luar.",
  "ls.41.pt1": "[[nat:NAT]] menerjemahkan antara alamat IP privat dan global.",
  "ls.41.pt2": "[[privateip:Alamat IP privat]]: 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16.",
  "ls.41.pt3": "NAT menghemat alamat IP global yang terbatas."
};
