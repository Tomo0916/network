/* fr: the text of lesson 8 (js/lessons.js) */
export default {
  "ls.8.lead": "À l'envoi, chaque couche ajoute aux données les informations dont elle a besoin pour son travail. C'est l'[[encap:encapsulation]].",
  "ls.8.h1": "Ajouter des en-têtes et passer plus bas",
  "ls.8.p1": "Les données créées par une application passent des couches hautes vers les couches basses. Chaque couche place devant les données les informations nécessaires, comme les adresses et les numéros, sous forme d'[[header:en-tête]]. Plus on descend, plus les données ont d'en-têtes.",
  "ls.8.cap1": "Les couches transport, réseau et liaison de données ajoutent leurs en-têtes l'une après l'autre.",
  "ls.8.h2": "Les retirer à la réception",
  "ls.8.p2": "À la réception, les données passent dans l'autre sens, des couches basses vers les hautes. Chaque couche lit son propre en-tête, fait son travail, retire l'en-tête et passe les données plus haut. À la fin, seules les données d'origine arrivent à l'application.",
  "ls.8.h3": "Comme des enveloppes",
  "ls.8.p3": "L'encapsulation ressemble à mettre une lettre dans une enveloppe, puis l'enveloppe dans une boîte plus grande. Chaque contenant porte l'adresse lue par la personne qui le transporte. Chaque transporteur ne regarde que l'adresse de sa partie du travail.",
  "ls.8.pt1": "À l'envoi, chaque couche ajoute un [[header:en-tête]] et passe plus bas ([[encap:encapsulation]]).",
  "ls.8.pt2": "À la réception, chaque couche lit et retire son en-tête et passe plus haut.",
  "ls.8.pt3": "Chaque couche ne regarde que son propre en-tête."
};
