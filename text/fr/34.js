/* fr: the text of lesson 34 (js/lessons.js) */
export default {
  "ls.34.lead": "IP n'a aucun moyen de signaler qu'un paquet n'est pas arrivé. Ce rôle est tenu par [[icmp:ICMP]]. Quand la communication se passe mal, il informe l'expéditeur des erreurs et de l'état.",
  "ls.34.h1": "Un protocole qui aide IP",
  "ls.34.p1": "Les messages ICMP sont transportés dans des paquets IP. Au début du message se trouve un numéro appelé type, qui indique ce qui est signalé. Par exemple, 8 est une question (Echo Request), 0 sa réponse (Echo Reply), 3 signifie destination injoignable (Destination Unreachable) et 11 temps écoulé (Time Exceeded).",
  "ls.34.cap1": "Le message ICMP vient après l'en-tête IP. Le numéro de type indique sa sorte.",
  "ls.34.h2": "Le TTL : la durée de vie d'un paquet",
  "ls.34.p2": "L'en-tête IP contient un nombre appelé [[ttl:TTL]]. À chaque transfert, le routeur diminue le TTL de 1. Un paquet dont le TTL atteint 0 est jeté, et le routeur envoie un ICMP Time Exceeded à l'expéditeur.",
  "ls.34.cap2": "Envoyé avec TTL=3, le paquet atteint TTL 0 au troisième routeur et il est jeté.",
  "ls.34.h3": "Pourquoi une durée de vie",
  "ls.34.p3": "Quand les tables de routage sont fausses, un paquet peut tourner sans fin entre les routeurs. Avec le TTL, il arrive toujours à 0 à un moment et il est jeté : le réseau ne déborde pas.",
  "ls.34.pt1": "[[icmp:ICMP]] informe l'expéditeur des erreurs et de l'état.",
  "ls.34.pt2": "La sorte de message est indiquée par le numéro de type (0, 3, 8, 11…).",
  "ls.34.pt3": "Le [[ttl:TTL]] baisse de 1 à chaque routeur ; à 0, le paquet est jeté."
};
