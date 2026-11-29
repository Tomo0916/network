/* en: the text of lesson 41 (js/lessons.js) */
export default {
  "ls.41.lead": "PCs at home or school have [[privateip:private IP addresses]] that cannot be used outside. [[nat:NAT]] is the way they are changed into a [[globalip:global IP address]] when going out to the Internet.",
  "ls.41.h1": "Changing the address to go out",
  "ls.41.p1": "Private IP addresses can be used freely, but only inside an organization. On the Internet, a global IP address that is unique in the world is needed. The router rewrites the source address of outgoing packets to the global IP address, and changes the destination of returning packets back to the private IP address.",
  "ls.41.cap1": "The router translates between 192.168.1.10 and 203.0.113.5.",
  "ls.41.h2": "The private IP address ranges",
  "ls.41.p2": "Three ranges are set aside for private IP addresses: 10.0.0.0/8, 172.16.0.0/12 and 192.168.0.0/16. Home networks often use addresses that start with 192.168.",
  "ls.41.cap2": "The three ranges that can be used as private IP addresses.",
  "ls.41.h3": "Why NAT is needed",
  "ls.41.p3": "IPv4 has only about 4.3 billion addresses, not enough to give one to every device in the world. With NAT, private addresses are used inside, and a few global addresses are used only when going out. It also makes the devices inside harder to see directly from outside.",
  "ls.41.pt1": "[[nat:NAT]] translates between private and global IP addresses.",
  "ls.41.pt2": "[[privateip:Private IP addresses]]: 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16.",
  "ls.41.pt3": "NAT saves scarce global IP addresses."
};
