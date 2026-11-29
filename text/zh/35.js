/* zh: the text of lesson 35 (js/lessons.js) */
export default {
  "ls.35.lead": "使用ICMP的命令可以检查网络的状态。最有代表性的是[[ping:ping]]和[[tracert:tracert]]。",
  "ls.35.h1": "ping：能不能到达对方",
  "ls.35.p1": "ping向对方发送ICMP的Echo Request，确认是否有Echo Reply返回。有回答，就说明能到达对方。显示的 time 是往返一次所用的时间。",
  "ls.35.cap1": "发送Echo Request，如果Echo Reply返回，就说明能到达。",
  "ls.35.h2": "tracert：经过了哪里",
  "ls.35.p2": "tracert一边把TTL按1、2、3……逐个增加，一边发送数据包。TTL=1的数据包在第一台路由器处被丢弃，那台路由器返回[[timeexceeded:Time Exceeded]]。把回答的路由器按顺序排列，就能知道到达目的地的路。",
  "ls.35.cap2": "TTL逐个增加后，依次从R1、R2和目的地收到回答。",
  "ls.35.h3": "出问题时使用",
  "ls.35.p3": "无法通信时，先从近处开始确认。ping能不能到默认网关？接着能不能到外部的服务器？不能到达时，用tracert看数据包到了哪台路由器，就能缩小问题所在的范围。不过，也有设备为了安全不回答ICMP。",
  "ls.35.pt1": "[[ping:ping]]用Echo Request和Echo Reply确认能否到达。",
  "ls.35.pt2": "[[tracert:tracert]]一边增加TTL一边发送，查出路径。",
  "ls.35.pt3": "从近处依次确认，就能缩小问题的位置。"
};
