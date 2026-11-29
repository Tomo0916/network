/* id: the text of lesson 31 (js/lessons.js) */
export default {
  "ls.31.lead": "Router menyimpan tabel yang mencatat, untuk setiap tujuan, “berikutnya diserahkan ke mana”. Tabel ini disebut [[routingtable:tabel routing]], dan mengirim paket menurut tabel ini disebut [[routing:routing]].",
  "ls.31.h1": "Tabel routing",
  "ls.31.p1": "Setiap baris tabel routing berisi jaringan tujuan, router berikutnya (next hop), dan antarmuka keluar. Router mencocokkan alamat IP tujuan paket dengan tabel dan mengikuti baris yang cocok. Paket yang tidak cocok dengan baris lain dikirim lewat baris 0.0.0.0/0 (rute default).",
  "ls.31.cap1": "Contoh tabel routing. 0.0.0.0/0 berarti “semua yang lain”.",
  "ls.31.h2": "Statis dan dinamis",
  "ls.31.p2": "Ada dua cara membuat tabel routing. Administrator menulis setiap baris dengan tangan: [[staticrt:routing statis]]. Router bertukar informasi dan membuat tabel otomatis: [[dynamicrt:routing dinamis]].",
  "ls.31.cap2": "Kiri: administrator menulis dengan tangan. Kanan: router saling memberi tahu.",
  "ls.31.h3": "Mana yang dipakai",
  "ls.31.p3": "Routing statis mudah diatur dan cocok untuk jaringan kecil, tetapi jika jalan putus, tidak berpindah sendiri. Routing dinamis otomatis mencari jalan lain saat jalan putus, jadi cocok untuk jaringan besar. Di animasi di bawah, lihat bagaimana router melihat tabel dan meneruskan paket.",
  "ls.31.pt1": "[[routingtable:Tabel routing]] berisi tujuan, next hop, dan antarmuka.",
  "ls.31.pt2": "Jika tidak ada baris yang cocok, paket dikirim lewat 0.0.0.0/0 (rute default).",
  "ls.31.pt3": "Ada yang ditulis tangan ([[staticrt:statis]]) dan yang dibuat otomatis ([[dynamicrt:dinamis]])."
};
