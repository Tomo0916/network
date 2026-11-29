/* en: the text of lesson 30 (js/lessons.js) */
export default {
  "ls.30.lead": "To send a packet outside its own network, a PC first hands it to one chosen router. This router, the exit to the outside, is called the [[gateway:default gateway]].",
  "ls.30.h1": "The exit to the outside",
  "ls.30.p1": "A PC delivers to partners in the same network directly, through the switch. It cannot deliver directly to partners in other networks. So it hands the packet to the default gateway, which takes care of the rest. Next to the IP address and the [[subnetmask:subnet mask]], a PC's settings hold the IP address of the default gateway.",
  "ls.30.cap1": "To .20 in the same network: directly. To 203.0.113.10 outside: through the gateway (.1).",
  "ls.30.h2": "How the PC decides",
  "ls.30.p2": "Before sending, the PC uses the destination IP address and the subnet mask to check whether the destination is in its own network. If it is, the PC finds the destination's MAC address with [[arp:ARP]] and sends directly. If not, it finds the default gateway's MAC address and sends to the gateway.",
  "ls.30.cap2": "Where the PC sends depends on whether the destination is in the same network.",
  "ls.30.h3": "When it is wrong",
  "ls.30.p3": "If the default gateway is missing or wrong, the PC can still talk inside its network but cannot reach the Internet. When you can reach the PC next to you but cannot open web pages, check the gateway setting.",
  "ls.30.pt1": "The [[gateway:default gateway]] is the router that is the exit from the network.",
  "ls.30.pt2": "Same network: send directly. Other network: send to the gateway.",
  "ls.30.pt3": "With a wrong gateway, outside networks cannot be reached."
};
