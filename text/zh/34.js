/* zh: the text of lesson 34 (js/lessons.js) */
export default {
  "ls.34.lead": "IP没有通知“没送到”的机制。承担这个任务的是[[icmp:ICMP]]。通信出问题时，它把错误和状态告诉发送方。",
  "ls.34.h1": "帮助IP的协议",
  "ls.34.p1": "ICMP消息装在IP数据包里传送。消息开头有一个叫“类型”的编号，表示要通知什么。例如，8是询问（Echo Request），0是回答（Echo Reply），3是无法到达目的地（Destination Unreachable），11是超时（Time Exceeded）。",
  "ls.34.cap1": "ICMP消息放在IP首部后面，用类型编号区分种类。",
  "ls.34.h2": "TTL：数据包的寿命",
  "ls.34.p2": "IP首部里有一个叫[[ttl:TTL]]的数。路由器每转发一次数据包，就把TTL减1。TTL变成0的数据包会被丢弃，路由器向发送方发送ICMP的Time Exceeded。",
  "ls.34.cap2": "以TTL=3发送时，在第三台路由器处TTL变为0，被丢弃。",
  "ls.34.h3": "为什么需要寿命",
  "ls.34.p3": "路由表出错时，数据包可能会在路由器之间不停地绕圈。有了TTL，数据包总有一天会变成0而被丢弃，网络就不会被挤满。",
  "ls.34.pt1": "[[icmp:ICMP]]是把错误和状态告诉发送方的协议。",
  "ls.34.pt2": "消息的种类用类型编号（0、3、8、11等）表示。",
  "ls.34.pt3": "[[ttl:TTL]]每经过一台路由器减1，变为0时被丢弃。"
};
