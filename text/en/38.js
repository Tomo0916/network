/* en: the text of lesson 38 (js/lessons.js) */
export default {
  "ls.38.lead": "TCP sends data while checking that it arrives. The answer that confirms it is called an [[ack:ACK (acknowledgement)]]. The way to send efficiently is [[window:window control]].",
  "ls.38.h1": "Sending several without waiting for each ACK",
  "ls.38.p1": "If TCP waited for an ACK after every segment, most of the time would be spent waiting. So TCP sets how much it may send in a row without waiting for an ACK. This amount is the window size. The bigger the window, the more can be sent at once, so the faster it goes.",
  "ls.38.cap1": "Left: wait for an ACK each time. Right: with a window of 4, send four in a row, then get the ACK.",
  "ls.38.h2": "Send again if it does not arrive",
  "ls.38.p2": "If no ACK comes back for a segment after a set time, TCP assumes it was lost and sends it again. This is called retransmission. The receiver sees from the sequence numbers which part is missing, and waits until everything is there to rebuild the data.",
  "ls.38.cap2": "seq 2 is lost on the way; no ACK comes, so it is sent again.",
  "ls.38.h3": "Matching the receiver",
  "ls.38.p3": "In each ACK, the receiver tells the window size it can take now. When the receiver is busy, the window gets smaller and the sender sends less. In this way the receiver does not overflow.",
  "ls.38.pt1": "An [[ack:ACK]] is the answer “it arrived”.",
  "ls.38.pt2": "With [[window:window control]], several segments are sent without waiting for each ACK.",
  "ls.38.pt3": "If no ACK comes, the segment is sent again."
};
