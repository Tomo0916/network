/* id: the text of lesson 34 (js/lessons.js) */
export default {
  "ls.34.lead": "IP tidak punya cara memberi tahu bahwa paket tidak sampai. Tugas ini dilakukan oleh [[icmp:ICMP]]. Saat komunikasi bermasalah, ICMP memberi tahu pengirim tentang kesalahan dan keadaan.",
  "ls.34.h1": "Protokol yang membantu IP",
  "ls.34.p1": "Pesan ICMP dibawa di dalam paket IP. Di awal pesan ada angka yang disebut tipe, yang menunjukkan apa yang diberitahukan. Misalnya, 8 adalah pertanyaan (Echo Request), 0 jawabannya (Echo Reply), 3 berarti tujuan tidak bisa dijangkau (Destination Unreachable), dan 11 berarti waktu habis (Time Exceeded).",
  "ls.34.cap1": "Pesan ICMP ada setelah header IP. Nomor tipe menunjukkan jenisnya.",
  "ls.34.h2": "TTL: umur paket",
  "ls.34.p2": "Header IP berisi angka yang disebut [[ttl:TTL]]. Setiap kali meneruskan paket, router mengurangi TTL dengan 1. Paket yang TTL-nya menjadi 0 dibuang, dan router mengirim ICMP Time Exceeded ke pengirim.",
  "ls.34.cap2": "Dikirim dengan TTL=3, TTL menjadi 0 di router ketiga dan paket dibuang.",
  "ls.34.h3": "Mengapa perlu umur",
  "ls.34.p3": "Jika tabel routing salah, paket bisa terus berputar di antara router. Dengan TTL, suatu saat pasti menjadi 0 dan paket dibuang, jadi jaringan tidak meluap.",
  "ls.34.pt1": "[[icmp:ICMP]] memberi tahu pengirim tentang kesalahan dan keadaan.",
  "ls.34.pt2": "Jenis pesan ditunjukkan nomor tipe (0, 3, 8, 11, …).",
  "ls.34.pt3": "[[ttl:TTL]] berkurang 1 di setiap router; pada 0 paket dibuang."
};
