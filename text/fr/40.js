/* fr: the text of lesson 40 (js/lessons.js) */
export default {
  "ls.40.lead": "[[udp:UDP]] est un protocole qui envoie des données sans établir de connexion. Simple, il envoie vite et léger.",
  "ls.40.h1": "Envoyer tout de suite, sans préparation",
  "ls.40.p1": "UDP ne fait pas de poignée de main comme TCP. Il envoie dès qu'il le veut. Il ne vérifie pas que les données sont arrivées et ne renvoie rien. Une donnée perdue en route reste perdue. Si l'ordre est mélangé, il n'est pas rétabli.",
  "ls.40.cap1": "UDP envoie sans préparation et ne renvoie pas les données perdues.",
  "ls.40.h2": "Un petit en-tête",
  "ls.40.p2": "L'en-tête UDP ne fait que 8 octets, avec quatre champs : port source, port de destination, longueur et somme de contrôle. L'en-tête TCP fait 20 octets ou plus, avec numéros de séquence, d'ACK, fenêtre, etc. Grâce à son petit en-tête, UDP est plus léger à traiter.",
  "ls.40.cap2": "En-tête UDP : 8 octets. En-tête TCP : 20 octets ou plus.",
  "ls.40.h3": "Ce qui convient à UDP",
  "ls.40.p3": "Une requête DNS se règle en un seul échange : établir une connexion serait du travail perdu. En vidéo en direct ou en appel vocal, une donnée arrivée en retard ne sert à rien : envoyer la suivante compte plus que renvoyer. Ce type de communication utilise UDP.",
  "ls.40.pt1": "[[udp:UDP]] envoie tout de suite, sans connexion.",
  "ls.40.pt2": "Ni vérification, ni renvoi. L'en-tête ne fait que 8 octets.",
  "ls.40.pt3": "Pour ce qui demande de la vitesse : DNS, vidéo, appels vocaux."
};
