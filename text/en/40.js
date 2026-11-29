/* en: the text of lesson 40 (js/lessons.js) */
export default {
  "ls.40.lead": "[[udp:UDP]] is a protocol that sends data without setting up a connection. Because it is simple, it sends fast and light.",
  "ls.40.h1": "Send at once, no preparation",
  "ls.40.p1": "UDP does not do a handshake like TCP. It sends as soon as it wants to. It does not check that data arrived, and does not resend. Data lost on the way stays lost. If the order gets mixed up, it is not put back in order.",
  "ls.40.cap1": "UDP sends without preparation and does not resend lost data.",
  "ls.40.h2": "A small header",
  "ls.40.p2": "The UDP header is just 8 bytes, with only four fields: source port, destination port, length and checksum. The TCP header is 20 bytes or more, with sequence numbers, ACK numbers, the window and more. With its small header, UDP is lighter to process.",
  "ls.40.cap2": "The UDP header is 8 bytes; the TCP header is 20 bytes or more.",
  "ls.40.h3": "What UDP suits",
  "ls.40.p3": "A DNS question ends in one exchange, so setting up a connection would be wasted work. In video streaming and voice calls, data that arrives late is useless, so sending the next data matters more than resending. Communication like this uses UDP.",
  "ls.40.pt1": "[[udp:UDP]] sends at once without a connection.",
  "ls.40.pt2": "No checking, no resending. The header is only 8 bytes.",
  "ls.40.pt3": "Used where speed matters: DNS, video, voice calls."
};
