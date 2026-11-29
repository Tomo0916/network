/* id: the text of lesson 4 (js/lessons.js) */
export default {
  "ls.4.lead": "Ada dua cara utama mengantar data: “circuit switching” yang memakai satu jalur sendirian, dan “packet switching” yang mengirim data dalam potongan kecil.",
  "ls.4.h1": "Circuit switching: memakai jalur sendirian",
  "ls.4.p1": "Dalam [[circuitsw:circuit switching]], sebelum komunikasi dimulai, satu jalur (sirkuit) ke penerima disambungkan dan dipakai sendiri sampai komunikasi selesai. Telepon zaman dulu bekerja seperti ini. Meskipun tidak ada yang bicara, jalur itu tidak bisa dipakai orang lain.",
  "ls.4.cap1": "Kiri: circuit switching memakai jalur sendirian. Kanan: dalam packet switching, banyak komunikasi berbagi jalur yang sama.",
  "ls.4.h2": "Packet switching: mengirim dalam potongan kecil",
  "ls.4.p2": "Dalam [[packetsw:packet switching]], data dipotong menjadi bagian kecil sebelum dikirim. Potongan ini disebut [[packet:paket]]. Setiap paket punya header berisi tujuan dan lainnya, jadi paket dari banyak orang bisa lewat bergantian di jalur yang sama. Internet bekerja seperti ini.",
  "ls.4.cap2": "Data dipotong menjadi paket-paket kecil, dan setiap paket diberi header (tujuan dan nomor).",
  "ls.4.h3": "Kelebihan packet switching",
  "ls.4.p3": "Dalam packet switching, jalur dipakai tanpa waktu kosong, jadi banyak orang bisa berkomunikasi secara efisien. Selain itu, jika satu jalur di tengah rusak, paket bisa lewat jalur lain. Penerima menyusun ulang paket menurut nomornya dan mendapatkan data aslinya.",
  "ls.4.pt1": "[[circuitsw:Circuit switching]] memakai satu jalur sendirian selama komunikasi.",
  "ls.4.pt2": "[[packetsw:Packet switching]] memotong data menjadi [[packet:paket]] dan berbagi jalur.",
  "ls.4.pt3": "Internet memakai packet switching: efisien dan bisa menghindari jalur yang rusak."
};
