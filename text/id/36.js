/* id: the text of lesson 36 (js/lessons.js) */
export default {
  "ls.36.lead": "Lapisan 3 (IP) mengantar data sampai ke komputer tujuan. Lapisan 4 menentukan aplikasi mana di dalam komputer yang menerima data, dan mengurus keandalan pengirimannya. Protokol utamanya adalah [[tcp:TCP]] dan [[udp:UDP]].",
  "ls.36.h1": "Mengantar sampai ke aplikasi",
  "ls.36.p1": "Di satu PC, banyak aplikasi — browser, email, game — berkomunikasi bersamaan. Alamat IP saja tidak menunjukkan data itu untuk aplikasi mana. Karena itu lapisan 4 memakai nomor untuk setiap aplikasi, yaitu [[port:nomor port]], untuk menyerahkan data ke aplikasi yang benar.",
  "ls.36.cap1": "Alamat IP membawa ke PC; nomor port menyerahkan ke aplikasi.",
  "ls.36.h2": "TCP dan UDP",
  "ls.36.p2": "TCP membuat sambungan dengan lawan dulu, memeriksa apakah data sampai, dan mengirim ulang jika tidak. Andal, tetapi lebih repot. UDP langsung mengirim tanpa sambungan, tidak memeriksa dan tidak mengirim ulang. Kurang andal dibanding TCP, tetapi ringan dan cepat.",
  "ls.36.cap2": "TCP mengutamakan keandalan; UDP mengutamakan kecepatan.",
  "ls.36.h3": "Memilih yang mana",
  "ls.36.p3": "Data yang tidak boleh kurang satu huruf pun, seperti halaman web dan email, memakai TCP. Data yang butuh cepat dan tidak masalah jika sedikit hilang, seperti pertanyaan DNS atau video dan suara, memakai UDP.",
  "ls.36.pt1": "Lapisan 4 menyerahkan data ke aplikasi dengan [[port:nomor port]].",
  "ls.36.pt2": "[[tcp:TCP]] mengantar dengan andal; [[udp:UDP]] ringan dan cepat.",
  "ls.36.pt3": "Data yang harus lengkap: TCP. Data yang butuh cepat: UDP."
};
