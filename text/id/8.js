/* id: the text of lesson 8 (js/lessons.js) */
export default {
  "ls.8.lead": "Saat mengirim data, setiap lapisan menambahkan informasi yang diperlukan untuk tugasnya. Ini disebut [[encap:enkapsulasi]].",
  "ls.8.h1": "Menambahkan header lalu diteruskan ke bawah",
  "ls.8.p1": "Data yang dibuat aplikasi diteruskan dari lapisan atas ke lapisan bawah. Setiap lapisan memasang informasi yang diperlukan, seperti alamat dan nomor, di depan data sebagai [[header:header]]. Makin ke bawah, makin banyak header pada data.",
  "ls.8.cap1": "Lapisan transport, jaringan, dan data link menambahkan header satu per satu.",
  "ls.8.h2": "Dilepas saat diterima",
  "ls.8.p2": "Di sisi penerima, data diteruskan ke arah sebaliknya, dari lapisan bawah ke atas. Setiap lapisan membaca header miliknya, bekerja, melepas header itu, lalu meneruskan data ke atas. Akhirnya, aplikasi hanya menerima data aslinya.",
  "ls.8.h3": "Seperti amplop",
  "ls.8.p3": "Enkapsulasi mirip memasukkan surat ke amplop, lalu memasukkan amplop ke kotak yang lebih besar. Setiap wadah punya alamat yang dibaca oleh orang yang membawa wadah itu. Setiap pembawa hanya melihat alamat untuk bagian tugasnya.",
  "ls.8.pt1": "Saat mengirim, setiap lapisan menambahkan [[header:header]] dan meneruskan ke bawah ([[encap:enkapsulasi]]).",
  "ls.8.pt2": "Saat menerima, setiap lapisan membaca dan melepas header miliknya lalu meneruskan ke atas.",
  "ls.8.pt3": "Setiap lapisan hanya melihat header miliknya."
};
