/* en: the text of lesson 32 (js/lessons.js) */
export default {
  "ls.32.lead": "In dynamic routing, routers exchange route information. The rules for this are called a [[rtproto:routing protocol]].",
  "ls.32.h1": "Telling each other the routes",
  "ls.32.p1": "A router tells the router next to it about the networks it knows. The receiving router adds this to its own routing table and passes it on to the routers further away. As this repeats, every router learns the way to distant networks.",
  "ls.32.cap1": "R1 says “I can reach 192.168.1.0/24”, and R2 adds it to its table.",
  "ls.32.h2": "The AS",
  "ls.32.p2": "The Internet is a collection of many networks run by providers and large organizations. A group of networks run by one organization under one policy is called an [[as:AS (autonomous system)]]. Each AS has a number.",
  "ls.32.cap2": "Inside an AS, an IGP is used; between ASes, an EGP (BGP).",
  "ls.32.h3": "IGP and EGP",
  "ls.32.p3": "Routing protocols are of two kinds, by where they are used. Those used inside an AS are called IGPs, such as RIP and OSPF. Those used between ASes are called EGPs; today's Internet uses BGP.",
  "ls.32.pt1": "With a [[rtproto:routing protocol]], routers tell each other routes.",
  "ls.32.pt2": "A group of networks run by one organization is an [[as:AS]].",
  "ls.32.pt3": "Inside an AS: IGP (RIP, OSPF). Between ASes: EGP (BGP)."
};
