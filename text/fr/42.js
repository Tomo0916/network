/* fr: the text of lesson 42 (js/lessons.js) */
export default {
  "ls.42.lead": "À la maison, plusieurs PC et téléphones utilisent Internet avec une seule adresse IP publique. C'est [[napt:NAPT]] qui le permet.",
  "ls.42.h1": "Traduire aussi les numéros de port",
  "ls.42.p1": "NAPT traduit le numéro de port en même temps que l'adresse IP. Le routeur tient une table qui relie « quel PC interne, quel port » à « quel port externe ». Avec le port de destination d'un paquet qui revient, il sait à quel PC le renvoyer.",
  "ls.42.cap1": "Trois PC partagent une adresse publique, distingués par le numéro de port.",
  "ls.42.h2": "De l'extérieur vers l'intérieur : la redirection de port",
  "ls.42.p2": "Avec NAPT, seules les réponses aux communications lancées de l'intérieur peuvent entrer. Pour que l'extérieur atteigne un serveur interne, on règle sur le routeur « ce qui arrive sur ce port va à ce PC ». C'est la [[portfwd:redirection de port]].",
  "ls.42.cap2": "Les paquets pour le port 80 de 203.0.113.5 vont au serveur web interne 192.168.1.20.",
  "ls.42.h3": "NAPT et IP masquerade",
  "ls.42.p3": "NAPT s'appelle aussi IP masquerade. Presque toutes les box domestiques le font : nous l'utilisons tous les jours sans y penser.",
  "ls.42.pt1": "[[napt:NAPT]] traduit ensemble adresses IP et numéros de port.",
  "ls.42.pt2": "Plusieurs appareils partagent une seule adresse IP publique.",
  "ls.42.pt3": "Pour joindre l'intérieur depuis l'extérieur, on règle une [[portfwd:redirection de port]]."
};
