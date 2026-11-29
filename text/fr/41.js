/* fr: the text of lesson 41 (js/lessons.js) */
export default {
  "ls.41.lead": "Les PC de la maison ou de l'école ont des [[privateip:adresses IP privées]] inutilisables à l'extérieur. [[nat:NAT]] est le mécanisme qui les change en [[globalip:adresse IP publique]] pour sortir sur Internet.",
  "ls.41.h1": "Changer l'adresse pour sortir",
  "ls.41.p1": "Les adresses IP privées s'utilisent librement, mais seulement à l'intérieur d'une organisation. Sur Internet, il faut une adresse IP publique, unique au monde. Le routeur remplace l'adresse source des paquets sortants par l'adresse publique, et remet l'adresse privée comme destination des paquets qui reviennent.",
  "ls.41.cap1": "Le routeur traduit entre 192.168.1.10 et 203.0.113.5.",
  "ls.41.h2": "Les plages d'adresses privées",
  "ls.41.p2": "Trois plages sont réservées aux adresses IP privées : 10.0.0.0/8, 172.16.0.0/12 et 192.168.0.0/16. Les réseaux domestiques utilisent souvent des adresses commençant par 192.168.",
  "ls.41.cap2": "Les trois plages utilisables comme adresses IP privées.",
  "ls.41.h3": "Pourquoi NAT est nécessaire",
  "ls.41.p3": "IPv4 n'a qu'environ 4,3 milliards d'adresses, pas assez pour en donner une à chaque appareil du monde. Avec NAT, on utilise des adresses privées à l'intérieur et peu d'adresses publiques, seulement pour sortir. En plus, les appareils internes sont plus difficiles à voir directement depuis l'extérieur.",
  "ls.41.pt1": "[[nat:NAT]] traduit entre adresses IP privées et publiques.",
  "ls.41.pt2": "[[privateip:Adresses IP privées]] : 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16.",
  "ls.41.pt3": "NAT économise les adresses publiques, devenues rares."
};
