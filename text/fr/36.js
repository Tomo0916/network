/* fr: the text of lesson 36 (js/lessons.js) */
export default {
  "ls.36.lead": "La couche 3 (IP) livre les données jusqu'à l'ordinateur de destination. La couche 4 décide à quelle application de l'ordinateur remettre les données, et s'occupe de la fiabilité de la livraison. Ses principaux protocoles sont [[tcp:TCP]] et [[udp:UDP]].",
  "ls.36.h1": "Livrer jusqu'à l'application",
  "ls.36.p1": "Sur un même PC, beaucoup d'applications — navigateur, messagerie, jeu — communiquent en même temps. L'adresse IP seule ne dit pas à quelle application sont destinées les données. La couche 4 utilise donc un numéro par application, le [[port:numéro de port]], pour remettre les données à la bonne application.",
  "ls.36.cap1": "L'adresse IP amène au PC ; le numéro de port remet à l'application.",
  "ls.36.h2": "TCP et UDP",
  "ls.36.p2": "TCP établit d'abord une liaison avec le correspondant, vérifie que les données sont arrivées et les renvoie sinon. C'est fiable, mais demande plus de travail. UDP envoie tout de suite sans liaison, sans vérifier ni renvoyer. Moins fiable que TCP, il est léger et rapide.",
  "ls.36.cap2": "TCP privilégie la fiabilité ; UDP privilégie la vitesse.",
  "ls.36.h3": "Choisir l'un ou l'autre",
  "ls.36.p3": "Pour les données où un seul caractère manquant pose problème, comme les pages web et les e-mails, on utilise TCP. Pour les données où la vitesse compte et où une petite perte est acceptable, comme les requêtes DNS ou la vidéo et la voix, on utilise UDP.",
  "ls.36.pt1": "La couche 4 remet les données à l'application par [[port:numéro de port]].",
  "ls.36.pt2": "[[tcp:TCP]] livre de façon fiable ; [[udp:UDP]] livre léger et rapide.",
  "ls.36.pt3": "Données à garder complètes : TCP. Données où la vitesse compte : UDP."
};
