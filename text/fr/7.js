/* fr: the text of lesson 7 (js/lessons.js) */
export default {
  "ls.7.lead": "La communication sur un réseau comporte beaucoup de tâches. Le [[osi:modèle OSI]] range ces tâches en 7 couches. C'est une carte pour apprendre les réseaux.",
  "ls.7.h1": "La communication en 7 couches",
  "ls.7.p1": "Le modèle OSI divise les tâches en 7 couches. Depuis le bas : couche physique, liaison de données, réseau, transport, session, présentation et application. Les couches basses sont proches des signaux électriques et des câbles ; les couches hautes sont proches des applications utilisées par les gens.",
  "ls.7.cap1": "Les 7 couches du modèle OSI, avec un exemple pour chacune.",
  "ls.7.h2": "Pourquoi les couches sont utiles",
  "ls.7.p2": "Avec des couches, on peut changer une couche et garder les autres telles quelles. Par exemple, si on passe d'un LAN filaire au Wi-Fi, le navigateur web marche sans changement. Et en cas de problème, se demander « quelle couche pose problème ? » aide à trouver la cause.",
  "ls.7.h3": "Couches hautes et couches basses",
  "ls.7.p3": "Chaque couche utilise le travail de la couche juste en dessous et travaille pour la couche juste au-dessus. À l'envoi, les données passent des couches hautes vers les couches basses ; à la réception, des couches basses vers les couches hautes.",
  "ls.7.cap3": "À l'envoi, les données descendent ; à la réception, elles remontent.",
  "ls.7.pt1": "Le [[osi:modèle OSI]] divise les tâches de communication en 7 couches.",
  "ls.7.pt2": "Avec des couches, on change facilement une partie et on trouve facilement les problèmes.",
  "ls.7.pt3": "À l'envoi, de haut en bas ; à la réception, de bas en haut."
};
