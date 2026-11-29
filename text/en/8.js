/* en: the text of lesson 8 (js/lessons.js) */
export default {
  "ls.8.lead": "When data is sent, each layer adds the information it needs for its own job. This is called [[encap:encapsulation]].",
  "ls.8.h1": "Adding headers and passing down",
  "ls.8.p1": "Data made by an app is passed from upper layers to lower layers. Each layer puts the information it needs, such as addresses and numbers, in front of the data as a [[header:header]]. So the lower the layer, the more headers the data has.",
  "ls.8.cap1": "The transport layer, the network layer and the data link layer add their headers one after another.",
  "ls.8.h2": "Taking them off when received",
  "ls.8.p2": "On the receiving side, data is passed the other way, from lower layers to upper layers. Each layer reads its own header, does its job, takes the header off and passes the data up. In the end, only the original data reaches the app.",
  "ls.8.h3": "Like envelopes",
  "ls.8.p3": "Encapsulation is like putting a letter in an envelope, and then putting the envelope in a bigger box. Each container has an address for the person who carries that container. Each carrier only looks at the address for their part of the job.",
  "ls.8.pt1": "When sending, each layer adds a [[header:header]] and passes the data down ([[encap:encapsulation]]).",
  "ls.8.pt2": "When receiving, each layer reads and removes its own header and passes the data up.",
  "ls.8.pt3": "Each layer only looks at its own header."
};
