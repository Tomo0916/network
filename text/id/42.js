/* id: the text of lesson 42 (js/lessons.js) */
export default {
  "ls.42.lead": "Di rumah, banyak PC dan ponsel memakai Internet dengan satu alamat IP global. Yang memungkinkan ini adalah [[napt:NAPT]].",
  "ls.42.h1": "Menerjemahkan nomor port juga",
  "ls.42.p1": "NAPT menerjemahkan nomor port bersama alamat IP. Router membuat tabel yang menghubungkan “PC dalam yang mana, port berapa” dengan “port luar berapa”. Dari port tujuan paket yang kembali, router tahu harus dikirim ke PC mana.",
  "ls.42.cap1": "Tiga PC memakai satu alamat IP global, dibedakan dengan nomor port.",
  "ls.42.h2": "Dari luar ke dalam: port forwarding",
  "ls.42.p2": "Dengan NAPT, hanya jawaban atas komunikasi yang dimulai dari dalam yang bisa masuk. Agar pihak luar bisa tersambung ke server di dalam, kita atur di router “yang datang ke port ini dikirim ke PC ini”. Ini disebut [[portfwd:port forwarding]].",
  "ls.42.cap2": "Paket untuk port 80 di 203.0.113.5 dikirim ke server web 192.168.1.20 di dalam.",
  "ls.42.h3": "NAPT dan IP masquerade",
  "ls.42.p3": "NAPT juga disebut IP masquerade. Hampir semua router rumah punya fungsi ini, jadi kita memakainya setiap hari tanpa menyadarinya.",
  "ls.42.pt1": "[[napt:NAPT]] menerjemahkan alamat IP dan nomor port sekaligus.",
  "ls.42.pt2": "Banyak perangkat bisa berbagi satu alamat IP global.",
  "ls.42.pt3": "Untuk tersambung dari luar ke dalam, atur [[portfwd:port forwarding]]."
};
