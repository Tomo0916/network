/* The learning roadmap: 7 stages along "the packet's journey" (from your PC to a server and back).
   Each stage: the textbook lessons, commands to try on Windows (with a sample output),
   and things to check off. The texts are in text/<lang>/road.js (keys rd.*).

   A sample output line that starts with "1|", "2|" … is marked; the number matches a reading note
   (rd.c.<cmd>.r1, r2 …). The outputs are what a Japanese Windows shows; the numbers are examples
   (203.0.113.x / 198.51.100.x are addresses kept for examples). */

export const JOURNEY = ['pc', 'lan', 'router', 'net', 'server'];   // the parts of the journey (rd.j.*)

export const STAGES = [
  { id: 's0', from: 1, to: 10, parts: ['pc', 'lan', 'router', 'net', 'server'], cmds: ['hostname', 'ipconfig'], checks: 3 },
  { id: 's1', from: 11, to: 18, parts: ['pc', 'lan'], cmds: ['getmac'], checks: 3 },
  { id: 's2', from: 19, to: 27, parts: ['pc', 'lan'], cmds: ['ipall', 'arp', 'nslookup'], checks: 3 },
  { id: 's3', from: 28, to: 35, parts: ['router', 'net'], cmds: ['ping', 'tracert'], checks: 3 },
  { id: 's4', from: 36, to: 43, parts: ['pc', 'server'], cmds: ['netstat'], checks: 3 },
  { id: 's5', from: 44, to: 44, parts: ['pc', 'lan', 'router', 'net', 'server'], flow: true, checks: 3 },
  { id: 's6', ext: true, parts: [], checks: 3 }
];

export const CMDS = {
  hostname: { cmd: 'hostname', out: ['1|PC-ROOM3-12'] },
  ipconfig: { cmd: 'ipconfig', out: [
    'Windows IP 構成', '', 'イーサネット アダプター イーサネット:', '',
    '   接続固有の DNS サフィックス . . . . .:',
    '1|   IPv4 アドレス . . . . . . . . . . . .: 192.168.1.10',
    '2|   サブネット マスク . . . . . . . . . .: 255.255.255.0',
    '3|   デフォルト ゲートウェイ . . . . . . .: 192.168.1.1'] },
  getmac: { cmd: 'getmac /v', out: [
    '接続名          ネットワーク アダプター 物理アドレス        トランスポート名',
    '=============== =============== =================== ==========================',
    '1|イーサネット    Intel(R) Ether  00-1A-2B-3C-4D-5E   \\Device\\Tcpip_{8F1C…}',
    '2|Wi-Fi           Intel(R) Wi-Fi  00-1A-2B-9F-01-7C   メディアは接続されていません'] },
  ipall: { cmd: 'ipconfig /all', out: [
    'イーサネット アダプター イーサネット:', '',
    '   物理アドレス. . . . . . . . . . . . .: 00-1A-2B-3C-4D-5E',
    '1|   DHCP 有効 . . . . . . . . . . . . . .: はい',
    '   IPv4 アドレス . . . . . . . . . . . .: 192.168.1.10(優先)',
    '   サブネット マスク . . . . . . . . . .: 255.255.255.0',
    '2|   リース取得. . . . . . . . . . . . . .: 2026年12月2日 9:00:12',
    '2|   リースの有効期限. . . . . . . . . . .: 2026年12月3日 9:00:12',
    '   デフォルト ゲートウェイ . . . . . . .: 192.168.1.1',
    '   DHCP サーバー . . . . . . . . . . . .: 192.168.1.1',
    '3|   DNS サーバー. . . . . . . . . . . . .: 192.168.1.1'] },
  arp: { cmd: 'arp -a', out: [
    'インターフェイス: 192.168.1.10 --- 0x5',
    '  インターネット アドレス 物理アドレス          種類',
    '1|  192.168.1.1           00-11-22-33-44-01     動的',
    '  192.168.1.20          00-1a-2b-3c-4d-60     動的',
    '2|  192.168.1.255         ff-ff-ff-ff-ff-ff     静的'] },
  nslookup: { cmd: 'nslookup www.example.com', out: [
    '1|サーバー:  UnKnown', '1|Address:  192.168.1.1', '',
    '権限のない回答:', '名前:    www.example.com', '2|Address:  203.0.113.10'] },
  ping: { cmd: 'ping 192.168.1.1', out: [
    '192.168.1.1 に ping を送信しています 32 バイトのデータ:',
    '1|192.168.1.1 からの応答: バイト数 =32 時間 =2ms TTL=64',
    '192.168.1.1 からの応答: バイト数 =32 時間 =1ms TTL=64',
    '192.168.1.1 からの応答: バイト数 =32 時間 =1ms TTL=64',
    '192.168.1.1 からの応答: バイト数 =32 時間 =1ms TTL=64', '',
    '192.168.1.1 の ping 統計:',
    '2|    パケット数: 送信 = 4、受信 = 4、損失 = 0 (0% の損失)、'] },
  tracert: { cmd: 'tracert www.example.com', out: [
    'www.example.com [203.0.113.10] へのルートをトレースしています',
    '経由するホップ数は最大 30 です:', '',
    '1|  1     1 ms     1 ms     1 ms  192.168.1.1',
    '  2     5 ms     4 ms     5 ms  10.0.0.1',
    '  3    12 ms    11 ms    12 ms  198.51.100.1',
    '2|  4     *        *        *     要求がタイムアウトしました。',
    '3|  5    15 ms    14 ms    15 ms  203.0.113.10', '',
    'トレースを完了しました。'] },
  netstat: { cmd: 'netstat -an', out: [
    'アクティブな接続', '',
    '  プロトコル  ローカル アドレス      外部アドレス           状態',
    '1|  TCP         0.0.0.0:135            0.0.0.0:0              LISTENING',
    '2|  TCP         192.168.1.10:51234     203.0.113.10:443       ESTABLISHED',
    '  TCP         192.168.1.10:51240     198.51.100.7:80        TIME_WAIT',
    '3|  UDP         0.0.0.0:5353           *:*'] }
};
/* the order to look when "it does not connect" (stage s5): command, and the layer it checks */
export const FLOW = [
  { cmd: 'ipconfig', layer: 'L3' },
  { cmd: 'ping 127.0.0.1', layer: 'L3' },
  { cmd: 'ping 192.168.1.1', layer: 'L1–L3' },
  { cmd: 'ping 203.0.113.10', layer: 'L3' },
  { cmd: 'nslookup www.example.com', layer: 'L7' },
  { cmd: 'https://www.example.com', layer: 'L4–L7' }
];
/* where to go next (stage s6): free first, then certificates (checked 2026-11) */
export const LINKS = [
  { id: 'netacad', url: 'https://www.netacad.com/', kind: 'free' },
  { id: 'pt', url: 'https://www.cisco.com/web/learning/netacad/course_catalog/PacketTracer.html', kind: 'free' },
  { id: 'wireshark', url: 'https://www.wireshark.org/', kind: 'free' },
  { id: 'ipa', url: 'https://www.ipa.go.jp/shiken/', kind: 'cert' },
  { id: 'ccst', url: 'https://www.cisco.com/site/us/en/learn/training-certifications/exams/ccst-networking.html', kind: 'cert' },
  { id: 'ccna', url: 'https://www.cisco.com/site/us/en/learn/training-certifications/exams/ccna.html', kind: 'cert' },
  { id: 'nw', url: 'https://www.ipa.go.jp/shiken/', kind: 'cert' }
];
