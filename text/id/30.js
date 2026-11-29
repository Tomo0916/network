/* id: the text of lesson 30 (js/lessons.js) */
export default {
  "ls.30.lead": "Untuk mengirim paket ke luar jaringannya, PC terlebih dahulu menyerahkannya ke satu router yang ditentukan. Router yang menjadi “pintu keluar” ini disebut [[gateway:default gateway]].",
  "ls.30.h1": "Pintu keluar",
  "ls.30.p1": "Ke lawan bicara di jaringan yang sama, PC mengirim langsung lewat switch. Ke jaringan lain, PC tidak bisa mengirim langsung. Jadi paket diserahkan ke default gateway, yang mengurus sisanya. Di pengaturan PC, selain alamat IP dan [[subnetmask:subnet mask]], ada alamat IP default gateway.",
  "ls.30.cap1": "Ke .20 di jaringan yang sama: langsung. Ke 203.0.113.10 di luar: lewat gateway (.1).",
  "ls.30.h2": "Bagaimana PC memutuskan",
  "ls.30.p2": "Sebelum mengirim, PC memakai alamat IP tujuan dan subnet mask untuk memeriksa apakah tujuan ada di jaringannya sendiri. Jika ya, PC mencari alamat MAC tujuan dengan [[arp:ARP]] dan mengirim langsung. Jika tidak, PC mencari alamat MAC default gateway dan mengirim ke gateway.",
  "ls.30.cap2": "Ke mana dikirim bergantung pada apakah tujuan ada di jaringan yang sama.",
  "ls.30.h3": "Jika salah",
  "ls.30.p3": "Jika default gateway tidak ada atau salah, PC masih bisa berkomunikasi di dalam jaringannya, tetapi tidak bisa ke Internet. Saat “bisa ke PC sebelah tetapi web tidak terbuka”, periksa pengaturan gateway.",
  "ls.30.pt1": "[[gateway:Default gateway]] adalah router pintu keluar dari jaringan.",
  "ls.30.pt2": "Jaringan sama: kirim langsung. Jaringan lain: kirim ke gateway.",
  "ls.30.pt3": "Jika gateway salah, jaringan luar tidak bisa dijangkau."
};
