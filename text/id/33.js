/* id: the text of lesson 33 (js/lessons.js) */
export default {
  "ls.33.lead": "[[rip:RIP]] adalah salah satu protokol routing paling sederhana. RIP memilih jalan dengan hop paling sedikit ke tujuan sebagai jalan terbaik.",
  "ls.33.h1": "Memilih berdasarkan jumlah hop",
  "ls.33.p1": "Angka yang menunjukkan bagus tidaknya jalan disebut [[metric:metrik]]. RIP memakai jumlah hop sebagai metrik. Jika ada jalan 2 hop dan 3 hop ke tujuan, RIP memilih jalan 2 hop. RIP tidak memperhitungkan kecepatan jalur, jadi tidak tahu bahwa jalan memutar bisa lebih cepat.",
  "ls.33.cap1": "Jalan lewat R1 dan R2 adalah 2 hop; lewat R3 sampai R5 adalah 3 hop. RIP memilih jalan 2 hop.",
  "ls.33.h2": "Memberi tahu setiap 30 detik",
  "ls.33.p2": "Setiap 30 detik, router RIP mengirim tabel routing-nya ke router sebelah. Router menambahkan 1 ke jumlah hop yang diterima dan memperbarui tabelnya. Jumlah hop maksimum 15; 16 berarti “tidak bisa dijangkau”.",
  "ls.33.cap2": "1 sampai 15 hop bisa dijangkau. 16 hop dianggap tidak bisa dijangkau.",
  "ls.33.h3": "Di mana RIP cocok",
  "ls.33.p3": "RIP mudah diatur, tetapi karena jumlah hop hanya sampai 15, RIP tidak bisa dipakai untuk jaringan besar. Selain itu, butuh waktu sampai semua router tahu ada jalan yang putus. Karena itu jaringan besar memakai protokol seperti OSPF, yang juga memperhitungkan kecepatan jalur.",
  "ls.33.pt1": "[[rip:RIP]] memilih jalan dengan jumlah hop sebagai [[metric:metrik]].",
  "ls.33.pt2": "Tabel dikirim setiap 30 detik; 16 hop berarti tidak bisa dijangkau.",
  "ls.33.pt3": "Untuk jaringan kecil. Jaringan besar memakai OSPF dan lainnya."
};
