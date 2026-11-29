/* en: the text of lesson 29 (js/lessons.js) */
export default {
  "ls.29.lead": "A [[router:router]] is a device that connects one network to another. It works at layer 3 and forwards packets by looking at IP addresses.",
  "ls.29.h1": "It stops broadcasts",
  "ls.29.p1": "Devices connected through switches are all in one area that a broadcast reaches. This area is called a [[bcastdomain:broadcast domain]]. A router does not pass broadcasts to the other side, so a router between them divides the broadcast domain into two.",
  "ls.29.cap1": "The broadcast domain is divided at the router.",
  "ls.29.h2": "How it differs from a switch",
  "ls.29.p2": "A [[switch:switch]] looks at MAC addresses and delivers frames inside one network. A router looks at IP addresses and sends packets out to other networks. Each port (interface) of a router has an IP address of a different network.",
  "ls.29.cap2": "A switch works at layer 2, a router at layer 3.",
  "ls.29.h3": "The router at home",
  "ls.29.p3": "The Wi-Fi router at home is also a router: it connects the network in the house to the provider's network. Home products also put a switch, a wireless access point and a DHCP server into the same box.",
  "ls.29.pt1": "A [[router:router]] connects networks and forwards by IP address.",
  "ls.29.pt2": "A router divides the [[bcastdomain:broadcast domain]].",
  "ls.29.pt3": "A [[switch:switch]] is a layer 2 device, a router a layer 3 device."
};
