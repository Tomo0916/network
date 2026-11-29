/* id: the text of lesson 40 (js/lessons.js) */
export default {
  "ls.40.lead": "[[udp:UDP]] adalah protokol yang mengirim data tanpa membuat koneksi. Karena sederhana, UDP mengirim dengan cepat dan ringan.",
  "ls.40.h1": "Langsung kirim, tanpa persiapan",
  "ls.40.p1": "UDP tidak melakukan jabat tangan seperti TCP. Saat ingin mengirim, langsung kirim. Tidak memeriksa apakah data sampai dan tidak mengirim ulang. Data yang hilang di jalan tetap hilang. Jika urutannya tertukar, tidak disusun ulang.",
  "ls.40.cap1": "UDP mengirim tanpa persiapan dan tidak mengirim ulang data yang hilang.",
  "ls.40.h2": "Header kecil",
  "ls.40.p2": "Header UDP hanya 8 byte, dengan empat bagian: port sumber, port tujuan, panjang, dan checksum. Header TCP 20 byte atau lebih, berisi nomor urut, nomor ACK, jendela, dan lainnya. Dengan header kecil, UDP lebih ringan diproses.",
  "ls.40.cap2": "Header UDP 8 byte. Header TCP 20 byte atau lebih.",
  "ls.40.h3": "Yang cocok untuk UDP",
  "ls.40.p3": "Pertanyaan DNS selesai dalam satu kali tukar pesan, jadi membuat koneksi hanya buang tenaga. Pada streaming video dan panggilan suara, data yang datang terlambat tidak berguna, jadi mengirim data berikutnya lebih penting daripada mengirim ulang. Komunikasi seperti ini memakai UDP.",
  "ls.40.pt1": "[[udp:UDP]] langsung mengirim tanpa koneksi.",
  "ls.40.pt2": "Tanpa pemeriksaan, tanpa kirim ulang. Header hanya 8 byte.",
  "ls.40.pt3": "Dipakai saat kecepatan penting: DNS, video, panggilan suara."
};
