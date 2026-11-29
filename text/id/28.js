/* id: the text of lesson 28 (js/lessons.js) */
export default {
  "ls.28.lead": "Untuk sampai ke penerima yang jauh, data melewati banyak jaringan. Di sini kita melihat bagaimana dua jenis alamat dipakai di perjalanan, dan konsep rute.",
  "ls.28.h1": "Alamat IP tetap, alamat MAC berubah",
  "ls.28.p1": "Saat PC mengirim paket ke server, [[ipaddress:alamat IP]] sumber dan tujuan tetap sama sampai akhir. Sebaliknya, [[mac:alamat MAC]] hanya alamat “sampai perangkat sebelah”, jadi ditulis ulang setiap kali paket melewati router. Anggap IP sebagai tujuan akhir, dan MAC sebagai langkah berikutnya.",
  "ls.28.cap1": "Alamat IP tetap sama sampai akhir. Alamat MAC berubah di setiap ruas.",
  "ls.28.h2": "Hop: berapa router yang dilewati",
  "ls.28.p2": "Melewati satu router disebut satu [[hop:hop]]. Jumlah router yang dilewati sampai tujuan adalah jumlah hop. Biasanya, makin sedikit hop, makin pendek jalannya.",
  "ls.28.cap2": "Paket melewati tiga router, jadi 3 hop.",
  "ls.28.h3": "Memilih jalan adalah routing",
  "ls.28.p3": "Jalan ke tujuan tidak selalu hanya satu. Setiap menerima paket, router melihat alamat IP tujuan dan memutuskan “berikutnya diteruskan ke router mana”. Ini disebut [[routing:routing]]. Lihat paket berpindah dari router ke router di animasi di bawah.",
  "ls.28.pt1": "[[ipaddress:Alamat IP]] tetap sama; [[mac:alamat MAC]] berubah di setiap ruas.",
  "ls.28.pt2": "Melewati satu router = satu [[hop:hop]].",
  "ls.28.pt3": "Menentukan ke mana paket dikirim berikutnya adalah [[routing:routing]]."
};
