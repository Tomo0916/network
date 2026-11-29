/* id: the text of lesson 37 (js/lessons.js) */
export default {
  "ls.37.lead": "Sebelum mengirim data, TCP menyiapkan jalur dengan lawan. Jalur ini disebut [[connection:koneksi]]. Di atas koneksi, data dikirim dalam satuan kecil.",
  "ls.37.h1": "Jabat tangan tiga langkah",
  "ls.37.p1": "Koneksi TCP dibuat dengan tiga pesan. Pertama pengirim mengirim “saya ingin tersambung” (SYN). Lawan menjawab “baik, saya juga” (SYN + ACK). Terakhir pengirim menjawab “mengerti” (ACK). Ini disebut [[handshake:jabat tangan tiga langkah]].",
  "ls.37.cap1": "Dengan SYN, SYN + ACK, dan ACK, koneksi terbentuk.",
  "ls.37.h2": "Segmen",
  "ls.37.p2": "TCP memotong data dari aplikasi menjadi bagian yang mudah dikirim di jaringan. Setiap bagian dengan header TCP disebut [[segment:segmen]]. Header berisi nomor urut, dan penerima menyusun bagian-bagian menurut nomornya untuk mendapatkan data aslinya.",
  "ls.37.cap2": "Data 3000 byte dipotong menjadi tiga segmen masing-masing 1000 byte.",
  "ls.37.h3": "Ada tanda di akhir juga",
  "ls.37.p3": "Saat komunikasi selesai, kedua pihak saling mengirim tanda bernama FIN dan menutup koneksi. Karena ada tanda di awal dan di akhir, komunikasi tidak pernah mulai atau putus tanpa diketahui lawan.",
  "ls.37.pt1": "TCP membuat [[connection:koneksi]] sebelum mengirim.",
  "ls.37.pt2": "Tersambung dengan [[handshake:jabat tangan tiga langkah]]: SYN, SYN + ACK, ACK.",
  "ls.37.pt3": "Data dikirim dalam [[segment:segmen]] bernomor."
};
