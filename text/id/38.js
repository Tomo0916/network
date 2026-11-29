/* id: the text of lesson 38 (js/lessons.js) */
export default {
  "ls.38.lead": "TCP mengirim data sambil memeriksa bahwa data sampai. Jawaban yang memastikannya disebut [[ack:ACK (tanda terima)]]. Cara mengirim dengan efisien adalah [[window:kontrol jendela]].",
  "ls.38.h1": "Mengirim beberapa tanpa menunggu setiap ACK",
  "ls.38.p1": "Jika TCP menunggu ACK setiap kali mengirim satu segmen, sebagian besar waktu habis untuk menunggu. Jadi TCP menentukan berapa banyak yang boleh dikirim berturut-turut tanpa menunggu ACK. Jumlah ini disebut ukuran jendela. Makin besar jendela, makin banyak yang bisa dikirim sekaligus, jadi makin cepat.",
  "ls.38.cap1": "Kiri: menunggu ACK setiap kali. Kanan: dengan jendela 4, kirim empat berturut-turut lalu terima ACK.",
  "ls.38.h2": "Kirim ulang jika tidak sampai",
  "ls.38.p2": "Jika ACK untuk suatu segmen tidak datang setelah waktu tertentu, TCP menganggapnya hilang di jalan dan mengirimnya lagi. Ini disebut pengiriman ulang. Penerima tahu bagian yang kurang dari nomor urut, dan menunggu sampai lengkap untuk menyusun data.",
  "ls.38.cap2": "seq 2 hilang di jalan; ACK tidak datang, jadi dikirim ulang.",
  "ls.38.h3": "Menyesuaikan dengan penerima",
  "ls.38.p3": "Di setiap ACK, penerima memberi tahu ukuran jendela yang bisa ia terima sekarang. Saat penerima sibuk, jendela mengecil dan pengirim mengurangi kiriman. Dengan begitu penerima tidak kebanjiran.",
  "ls.38.pt1": "[[ack:ACK]] adalah jawaban “sudah sampai”.",
  "ls.38.pt2": "Dengan [[window:kontrol jendela]], beberapa segmen dikirim tanpa menunggu setiap ACK.",
  "ls.38.pt3": "Jika ACK tidak datang, segmen dikirim ulang."
};
