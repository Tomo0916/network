/* fr: the text of lesson 28 (js/lessons.js) */
export default {
  "ls.28.lead": "Pour atteindre un correspondant lointain, les données traversent plusieurs réseaux. Voyons comment les deux types d'adresse sont utilisés en chemin, et ce qu'est une route.",
  "ls.28.h1": "L'adresse IP reste, l'adresse MAC change",
  "ls.28.p1": "Quand un PC envoie un paquet à un serveur, les [[ipaddress:adresses IP]] source et destination restent les mêmes jusqu'au bout. Une [[mac:adresse MAC]], elle, ne sert que jusqu'à l'appareil voisin : elle est réécrite à chaque passage par un routeur. L'IP, c'est la destination finale ; la MAC, c'est le prochain pas.",
  "ls.28.cap1": "Les adresses IP restent les mêmes jusqu'au bout. Les adresses MAC changent à chaque tronçon.",
  "ls.28.h2": "Le saut : combien de routeurs traversés",
  "ls.28.p2": "Traverser un routeur s'appelle un [[hop:saut]]. Le nombre de routeurs jusqu'à la destination est le nombre de sauts. En général, moins il y a de sauts, plus le chemin est court.",
  "ls.28.cap2": "Le paquet traverse trois routeurs : cela fait 3 sauts.",
  "ls.28.h3": "Choisir le chemin, c'est le routage",
  "ls.28.p3": "Il n'y a pas toujours un seul chemin vers la destination. À chaque paquet reçu, le routeur regarde l'adresse IP de destination et décide à quel routeur le passer ensuite. C'est le [[routing:routage]]. Regardez dans l'animation ci-dessous un paquet passer de routeur en routeur.",
  "ls.28.pt1": "L'[[ipaddress:adresse IP]] reste la même ; l'[[mac:adresse MAC]] change à chaque tronçon.",
  "ls.28.pt2": "Traverser un routeur = un [[hop:saut]].",
  "ls.28.pt3": "Décider où envoyer le paquet ensuite, c'est le [[routing:routage]]."
};
