/* en: the text of lesson 33 (js/lessons.js) */
export default {
  "ls.33.lead": "[[rip:RIP]] is one of the simplest routing protocols. It chooses the way with the fewest hops to the destination as the best way.",
  "ls.33.h1": "Choosing by hop count",
  "ls.33.p1": "The number that shows how good a way is, is called the [[metric:metric]]. RIP uses the hop count as the metric. If there is a 2-hop way and a 3-hop way to the destination, it chooses the 2-hop way. It does not consider line speed, so it cannot see that a longer way may be faster.",
  "ls.33.cap1": "The way through R1 and R2 is 2 hops; the way through R3 to R5 is 3 hops. RIP chooses the 2-hop way.",
  "ls.33.h2": "Telling every 30 seconds",
  "ls.33.p2": "Every 30 seconds, a RIP router sends its routing table to the routers next to it. It adds 1 to the hop counts it receives and updates its own table. The hop count goes up to 15; 16 means “cannot be reached”.",
  "ls.33.cap2": "1 to 15 hops can be reached. 16 hops is treated as unreachable.",
  "ls.33.h3": "Where RIP fits",
  "ls.33.p3": "RIP is simple to set up, but because the hop count stops at 15 it cannot be used for large networks. It also takes time for a broken way to become known everywhere. So large networks use protocols such as OSPF, which also consider line speed.",
  "ls.33.pt1": "[[rip:RIP]] chooses a way with the hop count as the [[metric:metric]].",
  "ls.33.pt2": "Tables are sent every 30 seconds; 16 hops means unreachable.",
  "ls.33.pt3": "For small networks. Large networks use OSPF and others."
};
