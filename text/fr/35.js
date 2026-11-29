/* fr: the text of lesson 35 (js/lessons.js) */
export default {
  "ls.35.lead": "Des commandes qui utilisent ICMP permettent d'examiner un réseau. Les plus connues sont [[ping:ping]] et [[tracert:tracert]].",
  "ls.35.h1": "ping : est-ce que ça arrive ?",
  "ls.35.p1": "ping envoie un ICMP Echo Request au correspondant et vérifie qu'un Echo Reply revient. Si une réponse arrive, le paquet atteint bien le correspondant. Le temps affiché est la durée de l'aller-retour.",
  "ls.35.cap1": "On envoie un Echo Request ; si un Echo Reply revient, ça arrive.",
  "ls.35.h2": "tracert : par où ça passe ?",
  "ls.35.p2": "tracert envoie des paquets en augmentant le TTL un par un : 1, 2, 3, etc. Le paquet avec TTL=1 est jeté au premier routeur, qui renvoie un [[timeexceeded:Time Exceeded]]. En listant dans l'ordre les routeurs qui ont répondu, on obtient le chemin vers la destination.",
  "ls.35.cap2": "En augmentant le TTL de 1, les réponses viennent de R1, de R2, puis de la destination.",
  "ls.35.h3": "À utiliser en cas de problème",
  "ls.35.p3": "Quand on ne peut pas communiquer, on vérifie d'abord le plus proche. ping atteint-il la passerelle par défaut ? Puis un serveur extérieur ? Sinon, tracert montre jusqu'où vont les paquets, ce qui permet de localiser le problème. Attention : certains appareils ne répondent pas à ICMP, par sécurité.",
  "ls.35.pt1": "[[ping:ping]] vérifie que ça arrive, avec Echo Request et Echo Reply.",
  "ls.35.pt2": "[[tracert:tracert]] augmente le TTL pas à pas pour trouver le chemin.",
  "ls.35.pt3": "Vérifier du plus proche au plus loin permet de localiser le problème."
};
