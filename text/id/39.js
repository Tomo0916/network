/* id: the text of lesson 39 (js/lessons.js) */
export default {
  "ls.39.lead": "[[port:Nomor port]] adalah nomor untuk membedakan aplikasi dan layanan di dalam komputer. Nilainya 0 sampai 65535.",
  "ls.39.h1": "Nomor untuk memilih layanan",
  "ls.39.p1": "Satu server bisa menjalankan web, email, DNS, dan layanan lain bersamaan. Nomor port tujuan dari segmen yang datang menentukan layanan mana yang menerimanya. Misalnya 443 adalah HTTPS dan 25 adalah pengiriman email (SMTP).",
  "ls.39.cap1": "Port tujuan 443, jadi diserahkan ke layanan HTTPS.",
  "ls.39.h2": "Pembagian nomor",
  "ls.39.p2": "Nomor 0 sampai 1023 adalah [[wellknown:well-known port]] yang ditetapkan untuk layanan umum. Nomor 1024 sampai 49151 didaftarkan untuk perangkat lunak. Nomor 49152 sampai 65535 dipakai bebas oleh PC untuk setiap komunikasi.",
  "ls.39.cap2": "Nomor port dibagi menjadi tiga rentang.",
  "ls.39.h3": "Nomor port pengirim",
  "ls.39.p3": "Saat browser tersambung ke server web, port tujuannya 443, tetapi port sumbernya adalah nomor kosong (misalnya 50123) yang dipilih otomatis. Jawaban kembali ke nomor itu, jadi berapa pun tab yang terbuka, browser bisa membedakannya.",
  "ls.39.pt1": "[[port:Nomor port]] membedakan layanan di dalam komputer.",
  "ls.39.pt2": "0–1023 adalah [[wellknown:well-known port]] (HTTP 80, HTTPS 443, …).",
  "ls.39.pt3": "Port pengirim adalah nomor kosong yang dipilih otomatis."
};
