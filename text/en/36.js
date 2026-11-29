/* en: the text of lesson 36 (js/lessons.js) */
export default {
  "ls.36.lead": "Layer 3 (IP) delivers data to the destination computer. Layer 4 decides which app inside the computer gets the data, and takes care of how reliably it is delivered. The main protocols are [[tcp:TCP]] and [[udp:UDP]].",
  "ls.36.h1": "Delivering to the app inside the computer",
  "ls.36.p1": "On one PC, many apps — a browser, mail, a game — communicate at the same time. The IP address alone does not tell which app the arriving data is for. So layer 4 uses a number for each app, the [[port:port number]], to hand the data to the right app.",
  "ls.36.cap1": "The IP address brings it to the PC; the port number hands it to the app.",
  "ls.36.h2": "TCP and UDP",
  "ls.36.p2": "TCP first sets up a link with the partner, checks that data arrived, and sends it again if it did not. It is reliable but takes more work. UDP sends at once without a link, and neither checks nor resends. It is less reliable than TCP, but light and fast.",
  "ls.36.cap2": "TCP puts reliability first; UDP puts speed first.",
  "ls.36.h3": "Choosing between them",
  "ls.36.p3": "Data where even one missing character is a problem, such as web pages and mail, uses TCP. Data where speed matters and a small loss is fine, such as DNS questions and video or voice streams, uses UDP.",
  "ls.36.pt1": "Layer 4 hands data to the app by [[port:port number]].",
  "ls.36.pt2": "[[tcp:TCP]] delivers reliably; [[udp:UDP]] delivers light and fast.",
  "ls.36.pt3": "Data that must be complete: TCP. Data where speed matters: UDP."
};
