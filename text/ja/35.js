/* ja: the text of lesson 35 (js/lessons.js) */
export default {
  "ls.35.lead": "ICMPを使ったコマンドで、ネットワークのようすを調べることができます。代表的なのが[[ping:ping]]と[[tracert:tracert]]です。",
  "ls.35.h1": "ping：相手まで届くか",
  "ls.35.p1": "pingは、相手にICMPのEcho Requestを送り、Echo Replyが返ってくるかを確かめます。返事が来れば、相手まで届いていることがわかります。表示される time は、行って帰ってくるまでの時間です。",
  "ls.35.cap1": "Echo Requestを送り、Echo Replyが返ってくれば届いている。",
  "ls.35.h2": "tracert：どこを通っているか",
  "ls.35.p2": "tracertは、TTLを1、2、3…と1つずつ増やしながらパケットを送ります。TTL=1のパケットは1つめのルーターで捨てられ、そのルーターから[[timeexceeded:Time Exceeded]]が返ってきます。返事をくれたルーターを順に並べると、宛先までの道がわかります。",
  "ls.35.cap2": "TTLを1つずつ増やすと、R1、R2、宛先の順に返事が来る。",
  "ls.35.h3": "トラブルのときに使う",
  "ls.35.p3": "通信できないときは、まず近いところから確かめます。デフォルトゲートウェイにpingが届くか、次に外のサーバーに届くか。届かないときは、tracertでどのルーターまで届いているかを見ると、問題のある場所をしぼりこめます。ただし、セキュリティのためにICMPに返事をしない機器もあります。",
  "ls.35.pt1": "[[ping:ping]]はEcho RequestとEcho Replyで、届くかを確かめる。",
  "ls.35.pt2": "[[tracert:tracert]]はTTLを増やしながら送り、道すじを調べる。",
  "ls.35.pt3": "近いところから順に確かめると、問題の場所をしぼりこめる。"
};
