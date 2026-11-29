/* fr: the text of lesson 37 (js/lessons.js) */
export default {
  "ls.37.lead": "Avant d'envoyer des données, TCP prépare un chemin avec le correspondant. Ce chemin s'appelle une [[connection:connexion]]. Sur la connexion, les données sont envoyées en petites unités.",
  "ls.37.h1": "La poignée de main en trois temps",
  "ls.37.p1": "Une connexion TCP se fait en trois messages. D'abord l'émetteur envoie « je veux me connecter » (SYN). Le correspondant répond « d'accord, moi aussi » (SYN + ACK). Enfin l'émetteur répond « bien reçu » (ACK). C'est la [[handshake:poignée de main en trois temps]].",
  "ls.37.cap1": "Avec SYN, SYN + ACK et ACK, la connexion est établie.",
  "ls.37.h2": "Les segments",
  "ls.37.p2": "TCP découpe les données reçues de l'application en morceaux faciles à envoyer sur le réseau. Chaque morceau muni d'un en-tête TCP s'appelle un [[segment:segment]]. L'en-tête contient un numéro de séquence, et le récepteur remet les morceaux dans l'ordre des numéros pour retrouver les données.",
  "ls.37.cap2": "3000 octets de données découpés en trois segments de 1000 octets.",
  "ls.37.h3": "Un signal à la fin aussi",
  "ls.37.p3": "Quand la communication se termine, les deux côtés envoient un signal appelé FIN et ferment la connexion. Comme il y a un signal au début et à la fin, la communication ne commence ni ne s'arrête jamais à l'insu du correspondant.",
  "ls.37.pt1": "TCP établit une [[connection:connexion]] avant d'envoyer.",
  "ls.37.pt2": "Il se connecte par la [[handshake:poignée de main en trois temps]] : SYN, SYN + ACK, ACK.",
  "ls.37.pt3": "Les données partent en [[segment:segments]] numérotés."
};
