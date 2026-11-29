/* fr: the text of lesson 33 (js/lessons.js) */
export default {
  "ls.33.lead": "[[rip:RIP]] est l'un des protocoles de routage les plus simples. Il choisit comme meilleur chemin celui qui a le moins de sauts jusqu'à la destination.",
  "ls.33.h1": "Choisir par le nombre de sauts",
  "ls.33.p1": "Le nombre qui indique la qualité d'un chemin s'appelle la [[metric:métrique]]. RIP utilise le nombre de sauts comme métrique. S'il y a un chemin de 2 sauts et un de 3 sauts, il choisit celui de 2 sauts. Il ne tient pas compte du débit des liaisons : il ne voit donc pas qu'un chemin plus long peut être plus rapide.",
  "ls.33.cap1": "Le chemin par R1 et R2 fait 2 sauts ; celui par R3 à R5 en fait 3. RIP choisit celui de 2 sauts.",
  "ls.33.h2": "Annoncer toutes les 30 secondes",
  "ls.33.p2": "Toutes les 30 secondes, un routeur RIP envoie sa table de routage aux routeurs voisins. Il ajoute 1 aux nombres de sauts reçus et met à jour sa propre table. Le nombre de sauts va jusqu'à 15 ; 16 signifie « injoignable ».",
  "ls.33.cap2": "De 1 à 15 sauts : joignable. 16 sauts : considéré comme injoignable.",
  "ls.33.h3": "Où RIP convient",
  "ls.33.p3": "RIP est simple à configurer, mais comme le nombre de sauts s'arrête à 15, il ne convient pas aux grands réseaux. Il faut aussi du temps pour qu'une coupure soit connue partout. Les grands réseaux utilisent donc des protocoles comme OSPF, qui tiennent aussi compte du débit.",
  "ls.33.pt1": "[[rip:RIP]] choisit un chemin avec le nombre de sauts comme [[metric:métrique]].",
  "ls.33.pt2": "Les tables sont envoyées toutes les 30 secondes ; 16 sauts = injoignable.",
  "ls.33.pt3": "Pour les petits réseaux. Les grands utilisent OSPF et d'autres."
};
