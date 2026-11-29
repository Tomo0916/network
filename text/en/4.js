/* en: the text of lesson 4 (js/lessons.js) */
export default {
  "ls.4.lead": "There are two main ideas for delivering data: “circuit switching”, which keeps a whole path for itself, and “packet switching”, which sends data in small pieces.",
  "ls.4.h1": "Circuit switching: keeping the path",
  "ls.4.p1": "In [[circuitsw:circuit switching]], one path (circuit) to the partner is connected before communication starts, and it is kept until communication ends. Old telephones worked this way. Even when nobody is talking, the path cannot be used, so other people cannot use it.",
  "ls.4.cap1": "Left: circuit switching keeps the path. Right: in packet switching, many communications share the same path.",
  "ls.4.h2": "Packet switching: sending in small pieces",
  "ls.4.p2": "In [[packetsw:packet switching]], data is divided into small pieces before it is sent. These pieces are called [[packet:packets]]. Each packet has a header with the destination and more, so packets from many people can pass the same line one after another. The Internet works this way.",
  "ls.4.cap2": "Data is divided into small packets, and each one gets a header (destination and number).",
  "ls.4.h3": "Good points of packet switching",
  "ls.4.p3": "In packet switching, the line is used without empty time, so many people can communicate efficiently. Also, if one path on the way breaks, packets can take another path. The receiver puts the packets back in the order of their numbers and gets the original data.",
  "ls.4.pt1": "[[circuitsw:Circuit switching]] keeps a path during communication.",
  "ls.4.pt2": "[[packetsw:Packet switching]] divides data into [[packet:packets]] and shares the line.",
  "ls.4.pt3": "The Internet uses packet switching. It is efficient and can avoid broken paths."
};
