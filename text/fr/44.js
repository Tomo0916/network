/* fr: the text of lesson 44 (js/lessons.js) */
export default {
  "ls.44.lead": "Nous avons étudié le modèle OSI de la couche du bas vers le haut. Pour finir, revoyons les sept couches et voyons comment utiliser ce que nous avons appris pour résoudre des problèmes.",
  "ls.44.h1": "Les sept couches en résumé",
  "ls.44.p1": "La couche 1 transforme les bits en signaux et les transporte ; la couche 2 livre les trames jusqu'à l'appareil voisin. La couche 3 livre les paquets jusqu'au réseau de destination, et la couche 4 remet les segments de façon fiable à l'application. Les couches du dessus fixent la forme des données et les services. Chaque couche a son nom pour les données et ses appareils.",
  "ls.44.cap1": "Le nom des données, les protocoles et les appareils de chaque couche.",
  "ls.44.h2": "Vérifier depuis la couche du bas",
  "ls.44.p2": "Quand la communication échoue, vérifier de la couche du bas vers le haut aide à trouver la cause. Le câble est-il branché (L1) ? Le voyant de liaison est-il allumé (L2) ? L'adresse IP et la passerelle sont-elles justes, ping passe-t-il (L3) ? Enfin, les réglages de l'application (L4–7) ? Si une couche basse a un problème, aucune couche au-dessus ne peut fonctionner.",
  "ls.44.cap2": "Vérifier depuis L1 vers le haut, une couche à la fois.",
  "ls.44.h3": "Et ensuite",
  "ls.44.p3": "Quand on sait comment fonctionnent les réseaux, on voit comment marchent vraiment le téléphone et le web de tous les jours. Essayez sur votre propre PC avec les exercices de commandes de la feuille de route.",
  "ls.44.pt1": "Chaque couche a son nom pour les données : bit, trame, paquet, segment.",
  "ls.44.pt2": "On vérifie les problèmes depuis la couche du bas.",
  "ls.44.pt3": "Essayez ce que vous avez appris sur votre PC avec les exercices de commandes."
};
