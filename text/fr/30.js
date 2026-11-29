/* fr: the text of lesson 30 (js/lessons.js) */
export default {
  "ls.30.lead": "Pour envoyer un paquet hors de son réseau, un PC le remet d'abord à un routeur choisi. Ce routeur, la sortie vers l'extérieur, s'appelle la [[gateway:passerelle par défaut]].",
  "ls.30.h1": "La sortie vers l'extérieur",
  "ls.30.p1": "Le PC livre directement, par le switch, aux correspondants du même réseau. Il ne peut pas livrer directement à ceux d'autres réseaux. Il remet donc le paquet à la passerelle par défaut, qui s'occupe de la suite. À côté de l'adresse IP et du [[subnetmask:masque de sous-réseau]], la configuration du PC contient l'adresse IP de la passerelle par défaut.",
  "ls.30.cap1": "Vers .20 dans le même réseau : directement. Vers 203.0.113.10 à l'extérieur : par la passerelle (.1).",
  "ls.30.h2": "Comment le PC décide",
  "ls.30.p2": "Avant d'envoyer, le PC utilise l'adresse IP de destination et le masque de sous-réseau pour vérifier si la destination est dans son réseau. Si oui, il trouve l'adresse MAC de la destination avec [[arp:ARP]] et envoie directement. Sinon, il trouve l'adresse MAC de la passerelle et envoie à la passerelle.",
  "ls.30.cap2": "L'envoi dépend de si la destination est dans le même réseau.",
  "ls.30.h3": "Quand elle est fausse",
  "ls.30.p3": "Si la passerelle par défaut manque ou est fausse, le PC peut communiquer dans son réseau mais n'atteint pas Internet. Quand vous joignez le PC voisin mais n'ouvrez aucune page web, vérifiez le réglage de la passerelle.",
  "ls.30.pt1": "La [[gateway:passerelle par défaut]] est le routeur de sortie du réseau.",
  "ls.30.pt2": "Même réseau : directement. Autre réseau : vers la passerelle.",
  "ls.30.pt3": "Avec une mauvaise passerelle, les réseaux extérieurs sont injoignables."
};
