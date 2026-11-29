/* en: the text of lesson 35 (js/lessons.js) */
export default {
  "ls.35.lead": "Commands that use ICMP let you examine a network. The best known are [[ping:ping]] and [[tracert:tracert]].",
  "ls.35.h1": "ping: does it reach?",
  "ls.35.p1": "ping sends an ICMP Echo Request to the partner and checks whether an Echo Reply comes back. If a reply comes, you know the packet reaches the partner. The time shown is how long the round trip took.",
  "ls.35.cap1": "Send an Echo Request; if an Echo Reply comes back, it reaches.",
  "ls.35.h2": "tracert: which way does it go?",
  "ls.35.p2": "tracert sends packets while raising the TTL one at a time: 1, 2, 3 and so on. The packet with TTL=1 is thrown away at the first router, which sends back a [[timeexceeded:Time Exceeded]]. Listing the routers that answered, in order, shows the way to the destination.",
  "ls.35.cap2": "As the TTL goes up by one, answers come from R1, R2 and then the destination.",
  "ls.35.h3": "Use them when there is trouble",
  "ls.35.p3": "When you cannot communicate, check from the nearest place first. Does ping reach the default gateway? Then, does it reach a server outside? If not, tracert shows how far the packets get, which narrows down where the problem is. Note that some devices do not answer ICMP, for security.",
  "ls.35.pt1": "[[ping:ping]] checks that packets reach, with Echo Request and Echo Reply.",
  "ls.35.pt2": "[[tracert:tracert]] raises the TTL step by step to find the way.",
  "ls.35.pt3": "Checking from the nearest place narrows down the problem."
};
