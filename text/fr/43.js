/* fr: the text of lesson 43 (js/lessons.js) */
export default {
  "ls.43.lead": "Les trois couches du haut du modèle OSI font le travail proche des applications. Le modèle TCP/IP les regroupe toutes les trois dans la couche application.",
  "ls.43.h1": "Le rôle des trois couches",
  "ls.43.p1": "La [[session:couche session]] gère le début et la fin de la communication. La [[presentation:couche présentation]] harmonise la forme des données : codage des caractères, formats d'image, chiffrement. La [[application:couche application]] fixe les règles des services utilisés par les gens, comme le web et la messagerie.",
  "ls.43.cap1": "Le rôle des trois couches du haut, avec des exemples.",
  "ls.43.h2": "Harmoniser la forme des données",
  "ls.43.p2": "Un même caractère “あ” donne des octets différents selon le codage. Si l'émetteur et le récepteur n'utilisent pas la même forme, le texte devient illisible. Et avec le chiffrement TLS, le contenu reste illisible même si quelqu'un le voit en chemin. Harmoniser ces formes, c'est le rôle de la couche présentation.",
  "ls.43.cap2": "“あ” en UTF-8 donne E3 81 82. Chiffré, il devient une suite d'octets sans sens apparent.",
  "ls.43.h3": "Les protocoles de la couche application",
  "ls.43.p3": "La couche application compte de nombreux protocoles, un par usage : HTTP et HTTPS pour le web, SMTP pour envoyer des e-mails, POP3 et IMAP pour les recevoir, DNS pour les noms, DHCP pour distribuer les adresses. Tous sont envoyés grâce à TCP ou UDP, dans la couche du dessous.",
  "ls.43.pt1": "La [[session:couche session]] gère le début et la fin de la communication.",
  "ls.43.pt2": "La [[presentation:couche présentation]] harmonise la forme des données : codage, chiffrement.",
  "ls.43.pt3": "La [[application:couche application]] contient les règles des services, comme HTTP et SMTP."
};
