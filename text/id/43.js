/* id: the text of lesson 43 (js/lessons.js) */
export default {
  "ls.43.lead": "Tiga lapisan teratas model OSI mengerjakan tugas yang dekat dengan aplikasi. Model TCP/IP menggabungkan ketiganya menjadi lapisan aplikasi.",
  "ls.43.h1": "Tugas tiga lapisan",
  "ls.43.p1": "[[session:Lapisan sesi]] mengatur awal dan akhir komunikasi. [[presentation:Lapisan presentasi]] menyamakan bentuk data, seperti kode karakter, format gambar, dan enkripsi. [[application:Lapisan aplikasi]] menetapkan aturan layanan yang dipakai orang, seperti web dan email.",
  "ls.43.cap1": "Tugas tiga lapisan teratas, dengan contoh.",
  "ls.43.h2": "Menyamakan bentuk data",
  "ls.43.p2": "Karakter “あ” yang sama menjadi byte yang berbeda pada kode karakter yang berbeda. Jika pengirim dan penerima tidak memakai bentuk yang sama, teks menjadi kacau. Dan dengan enkripsi TLS, isinya tidak bisa dibaca meskipun terlihat di jalan. Menyamakan “bentuk” ini adalah tugas lapisan presentasi.",
  "ls.43.cap2": "“あ” dalam UTF-8 adalah E3 81 82. Setelah dienkripsi, menjadi byte tanpa makna yang terlihat.",
  "ls.43.h3": "Protokol lapisan aplikasi",
  "ls.43.p3": "Lapisan aplikasi punya banyak protokol sesuai tujuan: HTTP dan HTTPS untuk web, SMTP untuk mengirim email, POP3 dan IMAP untuk menerimanya, DNS untuk nama, DHCP untuk membagikan alamat. Semuanya dikirim memakai TCP atau UDP di lapisan bawahnya.",
  "ls.43.pt1": "[[session:Lapisan sesi]] mengatur awal dan akhir komunikasi.",
  "ls.43.pt2": "[[presentation:Lapisan presentasi]] menyamakan bentuk data: kode karakter, enkripsi.",
  "ls.43.pt3": "[[application:Lapisan aplikasi]] berisi aturan layanan, seperti HTTP dan SMTP."
};
