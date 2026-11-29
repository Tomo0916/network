/* id: the text of lesson 35 (js/lessons.js) */
export default {
  "ls.35.lead": "Perintah yang memakai ICMP bisa dipakai untuk memeriksa jaringan. Yang paling dikenal adalah [[ping:ping]] dan [[tracert:tracert]].",
  "ls.35.h1": "ping: sampaikah?",
  "ls.35.p1": "ping mengirim ICMP Echo Request ke lawan dan memeriksa apakah Echo Reply kembali. Jika ada jawaban, berarti paket sampai ke lawan. time yang ditampilkan adalah waktu pulang-pergi.",
  "ls.35.cap1": "Kirim Echo Request; jika Echo Reply kembali, berarti sampai.",
  "ls.35.h2": "tracert: lewat mana?",
  "ls.35.p2": "tracert mengirim paket sambil menaikkan TTL satu per satu: 1, 2, 3, dan seterusnya. Paket dengan TTL=1 dibuang di router pertama, yang mengirim balik [[timeexceeded:Time Exceeded]]. Dengan mengurutkan router yang menjawab, kita tahu jalan ke tujuan.",
  "ls.35.cap2": "Saat TTL naik satu per satu, jawaban datang dari R1, R2, lalu dari tujuan.",
  "ls.35.h3": "Dipakai saat ada masalah",
  "ls.35.p3": "Saat tidak bisa berkomunikasi, periksa dari yang terdekat dulu. Apakah ping sampai ke default gateway? Lalu ke server di luar? Jika tidak, tracert menunjukkan sampai router mana paket pergi, sehingga lokasi masalah bisa dipersempit. Ingat, ada perangkat yang tidak menjawab ICMP demi keamanan.",
  "ls.35.pt1": "[[ping:ping]] memeriksa apakah paket sampai, dengan Echo Request dan Echo Reply.",
  "ls.35.pt2": "[[tracert:tracert]] menaikkan TTL bertahap untuk mencari jalan.",
  "ls.35.pt3": "Memeriksa dari yang terdekat mempersempit lokasi masalah."
};
