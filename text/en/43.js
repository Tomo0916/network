/* en: the text of lesson 43 (js/lessons.js) */
export default {
  "ls.43.lead": "The top three layers of the OSI reference model do the work close to the apps. The TCP/IP model treats these three together as the application layer.",
  "ls.43.h1": "What the three layers do",
  "ls.43.p1": "The [[session:session layer]] manages the start and end of communication. The [[presentation:presentation layer]] makes the form of data match — character codes, image formats, encryption. The [[application:application layer]] sets the rules for services people use, such as the web and mail.",
  "ls.43.cap1": "What the top three layers do, with examples.",
  "ls.43.h2": "Matching the form of data",
  "ls.43.p2": "The same character “あ” becomes different bytes in different character codes. If the sender and receiver do not use the same form, the text becomes garbled. And with TLS encryption, the content cannot be read even if someone sees it on the way. Making these forms match is the job of the presentation layer.",
  "ls.43.cap2": "“あ” in UTF-8 is E3 81 82. Encrypted, it becomes bytes with no visible meaning.",
  "ls.43.h3": "Application layer protocols",
  "ls.43.p3": "The application layer has many protocols, one for each purpose: HTTP and HTTPS for the web, SMTP for sending mail, POP3 and IMAP for receiving it, DNS for names, DHCP for handing out addresses. All of them are sent using TCP or UDP in the layer below.",
  "ls.43.pt1": "The [[session:session layer]] manages the start and end of communication.",
  "ls.43.pt2": "The [[presentation:presentation layer]] matches the form of data: character codes, encryption.",
  "ls.43.pt3": "The [[application:application layer]] holds the rules of services, like HTTP and SMTP."
};
