/* en: the text of lesson 44 (js/lessons.js) */
export default {
  "ls.44.lead": "We have studied the OSI reference model from the bottom layer up. Finally, let us look back at the seven layers and think about using what we learned to solve problems.",
  "ls.44.h1": "The seven layers in summary",
  "ls.44.p1": "Layer 1 turns bits into signals and carries them; layer 2 delivers frames to the next device. Layer 3 delivers packets to the destination network, and layer 4 hands segments reliably to the app. The layers above decide the form of the data and the services the apps use. Each layer has its own name for the data and its own devices.",
  "ls.44.cap1": "The name of the data, the protocols and the devices at each layer.",
  "ls.44.h2": "Check from the bottom layer",
  "ls.44.p2": "When communication fails, checking from the bottom layer up makes the cause easier to find. Is the cable plugged in (L1)? Is the link light on (L2)? Are the IP address and gateway right, and does ping reach (L3)? Finally, what about the app settings (L4–7)? If a lower layer has a problem, none of the layers above it can work.",
  "ls.44.cap2": "Check from L1 upwards, one layer at a time.",
  "ls.44.h3": "What comes next",
  "ls.44.p3": "Once you know how networks work, you can see how the phone and the web you use every day actually work. Try it out on your own PC with the command practice in the roadmap.",
  "ls.44.pt1": "Each layer has its own name for data: bit, frame, packet, segment.",
  "ls.44.pt2": "Check problems from the bottom layer up.",
  "ls.44.pt3": "Try what you learned on your own PC with the command practice."
};
