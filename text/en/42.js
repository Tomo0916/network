/* en: the text of lesson 42 (js/lessons.js) */
export default {
  "ls.42.lead": "At home, many PCs and phones use the Internet through one global IP address. [[napt:NAPT]] is what makes this possible.",
  "ls.42.h1": "Translating port numbers too",
  "ls.42.p1": "NAPT translates the port number together with the IP address. The router makes a table that links “which inside PC, which port” with “which outside port”. From the destination port of a returning packet, it knows which PC to send it to.",
  "ls.42.cap1": "Three PCs share one global IP address, told apart by port number.",
  "ls.42.h2": "From outside in: port forwarding",
  "ls.42.p2": "With NAPT, only answers to communication started from inside can come in. To let the outside reach a server inside, you set on the router “what comes to this port goes to this PC”. This is called [[portfwd:port forwarding]].",
  "ls.42.cap2": "Packets for port 80 of 203.0.113.5 go to the web server 192.168.1.20 inside.",
  "ls.42.h3": "NAPT and IP masquerade",
  "ls.42.p3": "NAPT is also called IP masquerade. Almost every home router does this, so we use it every day without thinking about it.",
  "ls.42.pt1": "[[napt:NAPT]] translates IP addresses and port numbers together.",
  "ls.42.pt2": "Many devices can share one global IP address.",
  "ls.42.pt3": "To connect from outside in, set up [[portfwd:port forwarding]]."
};
