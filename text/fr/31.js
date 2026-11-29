/* fr: the text of lesson 31 (js/lessons.js) */
export default {
  "ls.31.lead": "Un routeur garde un tableau qui indique, pour chaque destination, à qui passer le paquet ensuite. C'est la [[routingtable:table de routage]], et envoyer les paquets d'après elle, c'est le [[routing:routage]].",
  "ls.31.h1": "La table de routage",
  "ls.31.p1": "Chaque ligne d'une table de routage contient un réseau de destination, le routeur suivant (le prochain saut) et l'interface de sortie. Le routeur compare l'adresse IP de destination du paquet avec la table et suit la ligne qui correspond. Un paquet qui ne correspond à aucune autre ligne est envoyé par la ligne 0.0.0.0/0 (la route par défaut).",
  "ls.31.cap1": "Un exemple de table de routage. 0.0.0.0/0 signifie « tout le reste ».",
  "ls.31.h2": "Statique et dynamique",
  "ls.31.p2": "Il y a deux façons de faire une table de routage. En [[staticrt:routage statique]], un administrateur écrit chaque ligne à la main. En [[dynamicrt:routage dynamique]], les routeurs échangent des informations et construisent la table automatiquement.",
  "ls.31.cap2": "À gauche : l'administrateur écrit à la main. À droite : les routeurs s'informent entre eux.",
  "ls.31.h3": "Lequel utiliser",
  "ls.31.p3": "Le routage statique est simple à configurer et convient aux petits réseaux, mais si un chemin se coupe, il ne bascule pas tout seul. Le routage dynamique trouve automatiquement un autre chemin, il convient donc aux grands réseaux. Dans l'animation ci-dessous, voyez comment un routeur consulte sa table et passe le paquet.",
  "ls.31.pt1": "Une [[routingtable:table de routage]] contient destinations, prochains sauts et interfaces.",
  "ls.31.pt2": "Si aucune ligne ne correspond, le paquet part par 0.0.0.0/0 (route par défaut).",
  "ls.31.pt3": "La table s'écrit à la main ([[staticrt:statique]]) ou se construit seule ([[dynamicrt:dynamique]])."
};
