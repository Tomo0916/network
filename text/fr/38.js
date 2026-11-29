/* fr: the text of lesson 38 (js/lessons.js) */
export default {
  "ls.38.lead": "TCP envoie les données en vérifiant qu'elles arrivent. La réponse qui le confirme s'appelle un [[ack:ACK (accusé de réception)]]. La façon d'envoyer efficacement est le [[window:contrôle par fenêtre]].",
  "ls.38.h1": "Envoyer plusieurs segments sans attendre chaque ACK",
  "ls.38.p1": "Si TCP attendait un ACK après chaque segment, il passerait son temps à attendre. TCP fixe donc la quantité qu'il peut envoyer d'affilée sans attendre d'ACK. Cette quantité est la taille de fenêtre. Plus la fenêtre est grande, plus on envoie d'un coup, et plus c'est rapide.",
  "ls.38.cap1": "À gauche : attendre un ACK à chaque fois. À droite : avec une fenêtre de 4, envoyer quatre segments puis recevoir l'ACK.",
  "ls.38.h2": "Renvoyer si ça n'arrive pas",
  "ls.38.p2": "Si aucun ACK ne revient pour un segment après un temps fixé, TCP le considère comme perdu et le renvoie. C'est la retransmission. Le récepteur voit grâce aux numéros de séquence ce qui manque, et attend d'avoir tout pour reconstituer les données.",
  "ls.38.cap2": "seq 2 est perdu en chemin ; aucun ACK ne vient, il est renvoyé.",
  "ls.38.h3": "S'adapter au récepteur",
  "ls.38.p3": "Dans chaque ACK, le récepteur indique la taille de fenêtre qu'il peut accepter maintenant. Quand il est occupé, la fenêtre se réduit et l'émetteur envoie moins. Ainsi le récepteur ne déborde pas.",
  "ls.38.pt1": "Un [[ack:ACK]] est la réponse « c'est arrivé ».",
  "ls.38.pt2": "Avec le [[window:contrôle par fenêtre]], on envoie plusieurs segments sans attendre chaque ACK.",
  "ls.38.pt3": "Sans ACK, le segment est renvoyé."
};
