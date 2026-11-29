/* fr: the text of lesson 39 (js/lessons.js) */
export default {
  "ls.39.lead": "Un [[port:numéro de port]] distingue les applications et services à l'intérieur d'un ordinateur. Il va de 0 à 65535.",
  "ls.39.h1": "Un numéro qui choisit le service",
  "ls.39.p1": "Un même serveur peut faire tourner en même temps le web, la messagerie, le DNS, etc. Le port de destination d'un segment qui arrive décide quel service le reçoit. Par exemple, 443 c'est HTTPS, et 25 c'est l'envoi d'e-mails (SMTP).",
  "ls.39.cap1": "Le port de destination est 443 : le segment va au service HTTPS.",
  "ls.39.h2": "Le découpage des numéros",
  "ls.39.p2": "Les numéros 0 à 1023 sont les [[wellknown:ports bien connus]], fixés pour les services courants. Les numéros 1024 à 49151 sont enregistrés pour des logiciels. Les numéros 49152 à 65535 sont utilisés librement par les PC à chaque connexion.",
  "ls.39.cap2": "Les numéros de port se divisent en trois plages.",
  "ls.39.h3": "Le port de l'émetteur",
  "ls.39.p3": "Quand un navigateur se connecte à un serveur web, le port de destination est 443, mais le port source est un numéro libre (par exemple 50123) choisi automatiquement. La réponse revient à ce numéro : le navigateur distingue ainsi ses onglets, quel que soit leur nombre.",
  "ls.39.pt1": "Un [[port:numéro de port]] distingue les services dans un ordinateur.",
  "ls.39.pt2": "0–1023 sont les [[wellknown:ports bien connus]] (HTTP 80, HTTPS 443…).",
  "ls.39.pt3": "Le port de l'émetteur est un numéro libre choisi automatiquement."
};
