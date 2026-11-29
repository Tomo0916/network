/* fr: the text of lesson 4 (js/lessons.js) */
export default {
  "ls.4.lead": "Il y a deux grandes idées pour livrer des données : la « commutation de circuits », qui garde tout un chemin pour soi, et la « commutation de paquets », qui envoie les données en petits morceaux.",
  "ls.4.h1": "Commutation de circuits : réserver le chemin",
  "ls.4.p1": "En [[circuitsw:commutation de circuits]], un chemin (circuit) vers le destinataire est établi avant la communication et gardé jusqu'à la fin. Les anciens téléphones fonctionnaient ainsi. Même quand personne ne parle, le chemin reste réservé : les autres ne peuvent pas l'utiliser.",
  "ls.4.cap1": "À gauche : la commutation de circuits réserve le chemin. À droite : en commutation de paquets, plusieurs communications partagent le même chemin.",
  "ls.4.h2": "Commutation de paquets : envoyer en petits morceaux",
  "ls.4.p2": "En [[packetsw:commutation de paquets]], les données sont découpées en petits morceaux avant l'envoi. Ces morceaux s'appellent des [[packet:paquets]]. Chaque paquet a un en-tête avec la destination, etc. : les paquets de nombreuses personnes peuvent donc passer l'un après l'autre sur la même ligne. Internet fonctionne ainsi.",
  "ls.4.cap2": "Les données sont découpées en petits paquets, chacun avec un en-tête (destination et numéro).",
  "ls.4.h3": "Les avantages de la commutation de paquets",
  "ls.4.p3": "En commutation de paquets, la ligne est utilisée sans temps mort, donc beaucoup de personnes communiquent efficacement. De plus, si un chemin tombe en panne, les paquets peuvent en prendre un autre. Le destinataire remet les paquets dans l'ordre de leurs numéros et retrouve les données d'origine.",
  "ls.4.pt1": "La [[circuitsw:commutation de circuits]] réserve un chemin pendant la communication.",
  "ls.4.pt2": "La [[packetsw:commutation de paquets]] découpe les données en [[packet:paquets]] et partage la ligne.",
  "ls.4.pt3": "Internet utilise la commutation de paquets : efficace, et elle évite les chemins en panne."
};
