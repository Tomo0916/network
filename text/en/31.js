/* en: the text of lesson 31 (js/lessons.js) */
export default {
  "ls.31.lead": "A router keeps a table that says, for each destination, where to pass a packet next. This table is the [[routingtable:routing table]], and sending packets by it is [[routing:routing]].",
  "ls.31.h1": "The routing table",
  "ls.31.p1": "Each line of a routing table holds a destination network, the router to pass to next (the next hop) and the interface to send from. The router compares a packet's destination IP address with the table and follows the line that matches. A packet that matches no other line is sent by the 0.0.0.0/0 line (the default route).",
  "ls.31.cap1": "An example routing table. 0.0.0.0/0 means “everything else”.",
  "ls.31.h2": "Static and dynamic",
  "ls.31.p2": "There are two ways to make a routing table. In [[staticrt:static routing]], an administrator writes each line by hand. In [[dynamicrt:dynamic routing]], routers exchange information and build the table automatically.",
  "ls.31.cap2": "Left: the administrator writes by hand. Right: routers tell each other.",
  "ls.31.h3": "Which to use",
  "ls.31.p3": "Static routing is simple to set up and suits small networks, but if a way breaks it does not switch by itself. Dynamic routing finds another way automatically when one breaks, so it suits large networks. In the animation below, see how a router looks at its table and passes the packet on.",
  "ls.31.pt1": "A [[routingtable:routing table]] holds destinations, next hops and interfaces.",
  "ls.31.pt2": "If no line matches, the packet goes by 0.0.0.0/0 (the default route).",
  "ls.31.pt3": "Tables are written by hand ([[staticrt:static]]) or built automatically ([[dynamicrt:dynamic]])."
};
