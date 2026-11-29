/* fr: the text of lesson 32 (js/lessons.js) */
export default {
  "ls.32.lead": "En routage dynamique, les routeurs échangent des informations de routes. Les règles pour cela s'appellent un [[rtproto:protocole de routage]].",
  "ls.32.h1": "S'échanger les routes",
  "ls.32.p1": "Un routeur indique au routeur voisin les réseaux qu'il connaît. Le routeur qui reçoit l'ajoute à sa table de routage et le transmet aux routeurs plus loin. En répétant cela, chaque routeur apprend le chemin vers les réseaux lointains.",
  "ls.32.cap1": "R1 dit « je peux atteindre 192.168.1.0/24 », et R2 l'ajoute à sa table.",
  "ls.32.h2": "L'AS",
  "ls.32.p2": "Internet est un ensemble de nombreux réseaux gérés par des fournisseurs et de grandes organisations. Un groupe de réseaux géré par une organisation selon une même politique s'appelle un [[as:AS (système autonome)]]. Chaque AS a un numéro.",
  "ls.32.cap2": "À l'intérieur d'un AS : un IGP ; entre AS : un EGP (BGP).",
  "ls.32.h3": "IGP et EGP",
  "ls.32.p3": "Les protocoles de routage sont de deux sortes, selon l'endroit où on les utilise. Ceux utilisés à l'intérieur d'un AS sont les IGP, comme RIP et OSPF. Ceux utilisés entre AS sont les EGP ; l'Internet d'aujourd'hui utilise BGP.",
  "ls.32.pt1": "Avec un [[rtproto:protocole de routage]], les routeurs s'échangent les routes.",
  "ls.32.pt2": "Un groupe de réseaux géré par une organisation est un [[as:AS]].",
  "ls.32.pt3": "Dans un AS : IGP (RIP, OSPF). Entre AS : EGP (BGP)."
};
