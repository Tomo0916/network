/* en: the text of lesson 34 (js/lessons.js) */
export default {
  "ls.34.lead": "IP has no way of telling that something did not arrive. This job is done by [[icmp:ICMP]]. When communication goes wrong, it tells the sender about errors and conditions.",
  "ls.34.h1": "A protocol that helps IP",
  "ls.34.p1": "ICMP messages are carried inside IP packets. At the start of a message is a number called the type, which shows what is being reported. For example, 8 is a question (Echo Request), 0 its answer (Echo Reply), 3 means the destination cannot be reached (Destination Unreachable) and 11 means time is up (Time Exceeded).",
  "ls.34.cap1": "The ICMP message comes after the IP header. The type number shows its kind.",
  "ls.34.h2": "TTL: the life of a packet",
  "ls.34.p2": "The IP header holds a number called the [[ttl:TTL]]. Each time a router forwards a packet, it lowers the TTL by 1. A packet whose TTL reaches 0 is thrown away, and the router sends an ICMP Time Exceeded to the sender.",
  "ls.34.cap2": "Sent with TTL=3, the packet's TTL reaches 0 at the third router, and it is thrown away.",
  "ls.34.h3": "Why a life is needed",
  "ls.34.p3": "When routing tables are wrong, a packet can keep going round and round between routers. With a TTL, it always reaches 0 at some point and is thrown away, so the network does not overflow.",
  "ls.34.pt1": "[[icmp:ICMP]] tells the sender about errors and conditions.",
  "ls.34.pt2": "The kind of message is shown by its type number (0, 3, 8, 11, …).",
  "ls.34.pt3": "The [[ttl:TTL]] goes down by 1 at each router; at 0 the packet is thrown away."
};
