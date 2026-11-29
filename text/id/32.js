/* id: the text of lesson 32 (js/lessons.js) */
export default {
  "ls.32.lead": "Dalam routing dinamis, router saling bertukar informasi rute. Aturan untuk ini disebut [[rtproto:protokol routing]].",
  "ls.32.h1": "Saling memberi tahu rute",
  "ls.32.p1": "Router memberi tahu router sebelahnya tentang jaringan yang ia ketahui. Router yang menerima menambahkannya ke tabel routing-nya, lalu meneruskannya ke router yang lebih jauh. Dengan mengulanginya, setiap router tahu jalan ke jaringan yang jauh.",
  "ls.32.cap1": "R1 berkata “saya bisa ke 192.168.1.0/24”, dan R2 menambahkannya ke tabelnya.",
  "ls.32.h2": "Satuan AS",
  "ls.32.p2": "Internet adalah kumpulan banyak jaringan yang dikelola penyedia layanan dan organisasi besar. Sekelompok jaringan yang dikelola satu organisasi dengan satu kebijakan disebut [[as:AS (sistem otonom)]]. Setiap AS punya nomor.",
  "ls.32.cap2": "Di dalam AS dipakai IGP; antar AS dipakai EGP (BGP).",
  "ls.32.h3": "IGP dan EGP",
  "ls.32.p3": "Protokol routing dibagi dua menurut tempat pemakaiannya. Yang dipakai di dalam AS disebut IGP, misalnya RIP dan OSPF. Yang dipakai antar AS disebut EGP; Internet saat ini memakai BGP.",
  "ls.32.pt1": "Dengan [[rtproto:protokol routing]], router saling memberi tahu rute.",
  "ls.32.pt2": "Sekelompok jaringan yang dikelola satu organisasi adalah [[as:AS]].",
  "ls.32.pt3": "Di dalam AS: IGP (RIP, OSPF). Antar AS: EGP (BGP)."
};
