/* en: the text of lesson 37 (js/lessons.js) */
export default {
  "ls.37.lead": "Before sending data, TCP prepares a path with the partner. This path is called a [[connection:connection]]. Over the connection, data is sent in small units.",
  "ls.37.h1": "The three-way handshake",
  "ls.37.p1": "A TCP connection is made in three messages. First the sender sends “I want to connect” (SYN). The partner answers “OK, I want to connect too” (SYN + ACK). Finally the sender answers “Got it” (ACK). This is the [[handshake:three-way handshake]].",
  "ls.37.cap1": "With SYN, SYN + ACK and ACK, the connection is made.",
  "ls.37.h2": "Segments",
  "ls.37.p2": "TCP cuts the data it gets from the app into pieces that are easy to send over the network. Each piece with a TCP header is called a [[segment:segment]]. The header holds a sequence number, and the receiver puts the pieces in number order to get back the original data.",
  "ls.37.cap2": "3000 bytes of data cut into three segments of 1000 bytes.",
  "ls.37.h3": "A signal at the end too",
  "ls.37.p3": "When communication ends, both sides send a signal called FIN and close the connection. Because there is a signal at the start and at the end, communication never starts or stops without the partner knowing.",
  "ls.37.pt1": "TCP makes a [[connection:connection]] before sending.",
  "ls.37.pt2": "It connects with the [[handshake:three-way handshake]]: SYN, SYN + ACK, ACK.",
  "ls.37.pt3": "Data is sent in numbered [[segment:segments]]."
};
