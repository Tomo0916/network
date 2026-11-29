/* en: the text of lesson 28 (js/lessons.js) */
export default {
  "ls.28.lead": "On its way to a distant partner, data passes through many networks. Here we look at how the two kinds of address are used on the way, and at the idea of a route.",
  "ls.28.h1": "The IP address stays, the MAC address changes",
  "ls.28.p1": "When a PC sends a packet to a server, the source and destination [[ipaddress:IP addresses]] stay the same until the end. A [[mac:MAC address]], on the other hand, only reaches the next device, so it is rewritten each time the packet passes a router. Think of IP as the final destination and MAC as the next step.",
  "ls.28.cap1": "The IP addresses stay the same to the end. The MAC addresses change on each link.",
  "ls.28.h2": "Hops: how many routers are passed",
  "ls.28.p2": "Passing through one router is called one [[hop:hop]]. The number of routers on the way to the destination is the hop count. The fewer the hops, the shorter the way, as a rule.",
  "ls.28.cap2": "The packet passes three routers, so it is 3 hops.",
  "ls.28.h3": "Choosing the way is routing",
  "ls.28.p3": "There is not always just one way to the destination. Each time a router receives a packet, it looks at the destination IP address and decides which router to pass it to next. This is called [[routing:routing]]. Watch a packet travel from router to router in the animation below.",
  "ls.28.pt1": "The [[ipaddress:IP address]] stays the same; the [[mac:MAC address]] changes on each link.",
  "ls.28.pt2": "Passing one router is one [[hop:hop]].",
  "ls.28.pt3": "Deciding where to send a packet next is [[routing:routing]]."
};
