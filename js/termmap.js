/* =========================================================
 * termmap.js — the data of the 用語マップ (#/map, js/map.js)
 *
 * TABLE   where each term sits in the "periodic table": a row (the layer) and a column (its role).
 *         Rows follow the OSI layers (top = near the apps); columns: dev 機器・媒体 · addr アドレス・番号 ·
 *         unit データのまとまり · rule プロトコル・ルール · how しくみ・できごと.
 *         The place is where the term is used, which is not always the chapter that teaches it
 *         (DNS and DHCP are taught with IP, but they are application-layer protocols).
 * LINKS   typed links between terms, read as a sentence: [a, rel, b] → "a … b" (map.rel.<rel>, e.g. "{a}は{b}を調べる").
 * JOURNEY "opening a web page" step by step, the terms each step uses (map.j.<n>.t / map.j.<n>.d) and its animation.
 * ========================================================= */
export const MAP_ROWS = ['L57', 'L4', 'L3', 'L2', 'L1', 'base'];
export const MAP_COLS = ['dev', 'addr', 'unit', 'rule', 'how'];

export const TABLE = {
  L57: { addr: ['domain'], rule: ['dns', 'dhcp'], how: ['application', 'presentation', 'session'] },
  L4: { addr: ['port', 'wellknown'], unit: ['segment'], rule: ['tcp', 'udp'], how: ['connection', 'handshake', 'ack', 'window'] },
  L3: {
    dev: ['router', 'gateway'],
    addr: ['ipaddress', 'netpart', 'hostpart', 'subnetmask', 'prefix', 'netaddr', 'bcastaddr', 'loopback', 'privateip', 'globalip', 'ipclass'],
    unit: ['packet'],
    rule: ['ip', 'arp', 'icmp', 'rtproto', 'rip', 'nat', 'napt'],
    how: ['internetwork', 'routing', 'routingtable', 'staticrt', 'dynamicrt', 'hop', 'metric', 'ttl', 'as', 'bcastdomain', 'subnetting', 'cidr', 'arptable', 'portfwd', 'ping', 'tracert', 'timeexceeded']
  },
  L2: {
    dev: ['switch'],
    addr: ['mac'],
    unit: ['framing', 'preamble', 'fcs'],
    rule: ['ethernet', 'csmacd'],
    how: ['mactable', 'macfilter', 'flooding', 'unicast', 'broadcast', 'multicast', 'halfduplex', 'fullduplex', 'buffering', 'async']
  },
  L1: { dev: ['hub', 'repeater', 'nic', 'interface', 'dce', 'media'], unit: ['bit', 'bps'], how: ['attenuation', 'noise', 'collision', 'colldomain'] },
  base: { unit: ['header'], rule: ['protocol', 'osi', 'tcpip'], how: ['network', 'lan', 'wan', 'circuitsw', 'packetsw', 'multiaccess', 'p2p', 'encap'] }
};
/** where a term sits: { row, col } */
export const PLACE = Object.fromEntries(Object.entries(TABLE).flatMap(([row, cols]) => Object.entries(cols).flatMap(([col, ids]) => ids.map(id => [id, { row, col }]))));

/* relations: uses · finds · splits · inside · partOf · vs · converts · carries · decides · kindOf · fixes · causes · keeps · gives · checks · connects · sends */
export const LINKS = [
  // basics and the model
  ['network', 'uses', 'protocol'], ['lan', 'vs', 'wan'], ['circuitsw', 'vs', 'packetsw'], ['packetsw', 'sends', 'packet'],
  ['multiaccess', 'vs', 'p2p'], ['osi', 'vs', 'tcpip'], ['encap', 'uses', 'header'], ['wan', 'uses', 'dce'], ['lan', 'uses', 'ethernet'],
  ['application', 'uses', 'presentation'], ['presentation', 'uses', 'session'], ['session', 'uses', 'connection'],
  // layer 1
  ['nic', 'kindOf', 'interface'], ['nic', 'converts', 'bit'], ['media', 'carries', 'bit'], ['bps', 'checks', 'bit'],
  ['repeater', 'fixes', 'attenuation'], ['noise', 'causes', 'collision'], ['hub', 'causes', 'collision'], ['hub', 'kindOf', 'repeater'],
  ['colldomain', 'partOf', 'collision'], ['hub', 'vs', 'switch'], ['switch', 'splits', 'colldomain'], ['attenuation', 'vs', 'noise'],
  // layer 2
  ['ethernet', 'uses', 'mac'], ['ethernet', 'uses', 'csmacd'], ['csmacd', 'fixes', 'collision'], ['framing', 'uses', 'preamble'],
  ['framing', 'uses', 'fcs'], ['fcs', 'checks', 'framing'], ['preamble', 'uses', 'async'], ['nic', 'keeps', 'mac'],
  ['switch', 'uses', 'mactable'], ['mactable', 'keeps', 'mac'], ['switch', 'sends', 'unicast'], ['flooding', 'sends', 'broadcast'],
  ['switch', 'uses', 'flooding'], ['macfilter', 'uses', 'mac'], ['unicast', 'vs', 'broadcast'], ['broadcast', 'vs', 'multicast'],
  ['halfduplex', 'vs', 'fullduplex'], ['halfduplex', 'uses', 'csmacd'], ['fullduplex', 'uses', 'buffering'], ['switch', 'uses', 'buffering'],
  // layer 3: addresses
  ['ip', 'uses', 'ipaddress'], ['ip', 'sends', 'packet'], ['packet', 'inside', 'framing'], ['netpart', 'partOf', 'ipaddress'],
  ['hostpart', 'partOf', 'ipaddress'], ['subnetmask', 'decides', 'netpart'], ['prefix', 'decides', 'netpart'], ['prefix', 'vs', 'subnetmask'],
  ['netaddr', 'vs', 'bcastaddr'], ['bcastaddr', 'sends', 'broadcast'], ['ipclass', 'decides', 'netpart'], ['cidr', 'vs', 'ipclass'],
  ['cidr', 'uses', 'prefix'], ['subnetting', 'splits', 'netpart'], ['subnetting', 'uses', 'subnetmask'], ['loopback', 'kindOf', 'ipaddress'],
  ['privateip', 'vs', 'globalip'], ['ipaddress', 'vs', 'mac'],
  // layer 3: finding the way
  ['arp', 'finds', 'mac'], ['arp', 'uses', 'broadcast'], ['arptable', 'keeps', 'mac'], ['arp', 'uses', 'arptable'], ['arp', 'finds', 'gateway'],
  ['router', 'connects', 'internetwork'], ['router', 'splits', 'bcastdomain'], ['router', 'uses', 'routingtable'], ['router', 'vs', 'switch'],
  ['gateway', 'kindOf', 'router'], ['routing', 'uses', 'routingtable'], ['routingtable', 'vs', 'mactable'], ['staticrt', 'vs', 'dynamicrt'],
  ['dynamicrt', 'uses', 'rtproto'], ['rip', 'kindOf', 'rtproto'], ['rip', 'uses', 'metric'], ['metric', 'uses', 'hop'], ['ttl', 'checks', 'hop'],
  ['as', 'partOf', 'internetwork'], ['rtproto', 'gives', 'routingtable'], ['bcastdomain', 'vs', 'colldomain'],
  ['icmp', 'uses', 'ip'], ['ping', 'uses', 'icmp'], ['tracert', 'uses', 'ttl'], ['tracert', 'uses', 'timeexceeded'], ['timeexceeded', 'kindOf', 'icmp'],
  ['ttl', 'causes', 'timeexceeded'],
  // NAT, DHCP, DNS
  ['nat', 'converts', 'privateip'], ['nat', 'converts', 'globalip'], ['napt', 'kindOf', 'nat'], ['napt', 'uses', 'port'], ['portfwd', 'uses', 'napt'],
  ['dhcp', 'gives', 'ipaddress'], ['dhcp', 'gives', 'gateway'], ['dhcp', 'uses', 'broadcast'], ['dns', 'finds', 'ipaddress'], ['dns', 'uses', 'domain'],
  ['domain', 'vs', 'ipaddress'],
  // layer 4
  ['tcp', 'vs', 'udp'], ['tcp', 'uses', 'connection'], ['connection', 'uses', 'handshake'], ['handshake', 'uses', 'ack'], ['tcp', 'sends', 'segment'],
  ['segment', 'inside', 'packet'], ['tcp', 'uses', 'window'], ['window', 'uses', 'ack'], ['tcp', 'uses', 'port'], ['udp', 'uses', 'port'],
  ['wellknown', 'kindOf', 'port'], ['dns', 'uses', 'udp'], ['ack', 'vs', 'fcs']
];
export const RELS = ['uses', 'finds', 'splits', 'inside', 'partOf', 'vs', 'converts', 'carries', 'decides', 'kindOf', 'fixes', 'causes', 'keeps', 'gives', 'checks', 'connects', 'sends'];
/** the links of one term, both ways */
export const linksOf = id => LINKS.filter(([a, , b]) => a === id || b === id);

/* opening a web page, step by step: the terms of each step and its animation */
export const JOURNEY = [
  { terms: ['dhcp', 'ipaddress', 'subnetmask', 'gateway'] },
  { terms: ['domain', 'dns', 'udp', 'ipaddress'] },
  { terms: ['subnetmask', 'netpart', 'gateway'], demo: 'subnet' },
  { terms: ['arp', 'broadcast', 'mac', 'arptable'], demo: 'arp' },
  { terms: ['tcp', 'handshake', 'port', 'wellknown'] },
  { terms: ['encap', 'segment', 'packet', 'framing', 'bit'], demo: 'frame' },
  { terms: ['switch', 'mactable', 'mac', 'fullduplex'], demo: 'hubswitch' },
  { terms: ['router', 'napt', 'privateip', 'globalip'] },
  { terms: ['routing', 'routingtable', 'hop', 'ttl'], demo: 'route' },
  { terms: ['port', 'tcp', 'ack', 'application'] }
];

/* ---------- key facts of each term (the map's links panel and the term popup) ----------
 * FACTS[id] = [[label, value], …]   label: map.f.<label>
 * value: a string (numbers, addresses, names that are the same in every language)
 *      · { u: unit, n } a number with its unit (map.u.<unit>)        · { k } a text (map.v.<k>)
 *      · { ids: [...] } terms in order (shown as terms, joined by →)  · { frame: id } the Ethernet frame, that part lit
 *      · [ … ] several values joined by " · " */
const B = n => ({ u: 'byte', n }), b = n => ({ u: 'bit', n });
export const FACTS = {
  bit: [['eq', '8 bit = 1 byte'], ['ex', '0 / 1']],
  bps: [['eq', ['1 Mbps = 1,000,000 bit/s', '1 Gbps = 1,000,000,000 bit/s', '1 Byte/s = 8 bit/s']]],
  media: [['types', { k: 'media' }]],
  attenuation: [['cable', { u: 'm', n: 100 }]],
  repeater: [['cable', { u: 'm', n: 100 }]],
  hub: [['layer', 'L1']],
  switch: [['layer', 'L2'], ['table', { k: 'mactable' }]],
  router: [['layer', 'L3'], ['table', { ids: ['routingtable'] }]],
  mac: [['size', [b(48), B(6)]], ['parts', { k: 'macparts' }], ['ex', '00:1A:2B:3C:4D:5E']],
  mactable: [['table', { k: 'mactable' }]],
  broadcast: [['ex', ['MAC FF:FF:FF:FF:FF:FF', 'IP 192.168.1.255 (/24)']]],
  unicast: [['ex', '00:1A:2B:3C:4D:5E']],
  multicast: [['ex', 'MAC 01:00:5E:…'], ['range', 'IP 224.0.0.0 – 239.255.255.255']],
  ethernet: [['frame', { frame: '' }], ['data', B('46–1500')], ['typeval', ['0x0800 = IPv4', '0x0806 = ARP', '0x86DD = IPv6']]],
  framing: [['parts', { k: 'hdt' }], ['frame', { frame: '' }]],
  preamble: [['size', B(8)], ['ex', '1010 1010 …'], ['frame', { frame: 'preamble' }]],
  fcs: [['size', B(4)], ['where', { k: 'trailer' }], ['frame', { frame: 'fcs' }]],
  header: [['where', { k: 'front' }]],
  csmacd: [['order', { k: 'csmacd' }]],
  ip: [['addr', ['IPv4 32 bit', 'IPv6 128 bit']], ['parts', [{ k: 'srcip' }, { k: 'dstip' }, { ids: ['ttl'] }]], ['proto', ['ICMP 1', 'TCP 6', 'UDP 17']]],
  ipaddress: [['size', b(32)], ['ex', '192.168.1.10'], ['range', '0–255 × 4'], ['count', '2^32 ≈ 4,300,000,000']],
  netpart: [['ex', '192.168.1.10 /24 → 192.168.1']],
  hostpart: [['ex', '192.168.1.10 /24 → 10'], ['count', { k: 'hostcount' }]],
  subnetmask: [['ex', ['255.255.255.0 = /24', '255.255.255.192 = /26']], ['size', ['/24 = 11111111.11111111.11111111.00000000']]],
  prefix: [['ex', ['/24 → 254', '/26 → 62', '/30 → 2']]],
  netaddr: [['ex', '192.168.1.0/24']],
  bcastaddr: [['ex', '192.168.1.255 (/24)']],
  loopback: [['ex', '127.0.0.1'], ['range', '127.0.0.0/8']],
  privateip: [['range', ['10.0.0.0/8', '172.16.0.0/12', '192.168.0.0/16']]],
  globalip: [['ex', '203.0.113.5']],
  ipclass: [['range', ['A /8 (1–126)', 'B /16 (128–191)', 'C /24 (192–223)']]],
  cidr: [['ex', '192.168.0.0/24 … 192.168.3.0/24 → 192.168.0.0/22']],
  subnetting: [['ex', '172.16.0.0/16 → 172.16.1.0/24, 172.16.2.0/24 …']],
  gateway: [['ex', '192.168.1.1']],
  routingtable: [['parts', [{ k: 'dstnet' }, { k: 'nexthop' }, { ids: ['interface'] }]], ['ex', '0.0.0.0/0']],
  routing: [['table', { ids: ['routingtable'] }]],
  hop: [['ex', { k: 'hop' }]],
  ttl: [['size', b(8)], ['range', '0–255'], ['start', ['Windows 128', 'Linux 64']], ['each', '−1'], ['ex', { k: 'ttl0' }]],
  icmp: [['types', ['0 Echo Reply', '3 Destination Unreachable', '8 Echo Request', '11 Time Exceeded']]],
  timeexceeded: [['types', 'ICMP 11']],
  ping: [['ex', 'ping 192.168.1.1'], ['types', 'ICMP 8 → 0']],
  tracert: [['ex', ['Windows: tracert', 'Mac / Linux: traceroute']]],
  rip: [['limit', { u: 'hop', n: 15 }], ['every', { u: 'sec', n: 30 }], ['ex', { k: 'unreach16' }]],
  rtproto: [['types', ['IGP: RIP, OSPF', 'EGP: BGP']]],
  arp: [['order', { k: 'arp' }]],
  dhcp: [['order', 'DISCOVER → OFFER → REQUEST → ACK'], ['ports', 'UDP 67 / 68']],
  dns: [['ports', 'UDP 53 (TCP 53)'], ['ex', 'www.example.com → 203.0.113.10']],
  domain: [['ex', 'www.example.co.jp']],
  port: [['size', b(16)], ['range', '0–65535'], ['ports', ['HTTP 80', 'HTTPS 443', 'SMTP 25', 'DNS 53']]],
  wellknown: [['range', '0–1023'], ['ports', ['FTP 20/21', 'SSH 22', 'Telnet 23', 'SMTP 25', 'DNS 53', 'DHCP 67/68', 'HTTP 80', 'POP3 110', 'IMAP 143', 'HTTPS 443']]],
  tcp: [['hsize', B('20–60')], ['parts', [{ k: 'srcport' }, { k: 'dstport' }, { k: 'seq' }, { k: 'acknum' }, { k: 'winsize' }]], ['order', 'SYN → SYN+ACK → ACK']],
  udp: [['hsize', B(8)], ['parts', [{ k: 'srcport' }, { k: 'dstport' }, { k: 'len' }, { k: 'checksum' }]]],
  handshake: [['order', 'SYN → SYN+ACK → ACK']],
  connection: [['order', ['SYN → SYN+ACK → ACK', 'FIN']]],
  encap: [['order', { ids: ['segment', 'packet', 'framing', 'bit'] }]],
  osi: [['parts', { k: 'osi' }]],
  tcpip: [['parts', { k: 'tcpip' }]],
  napt: [['ex', '192.168.1.10:50123 → 203.0.113.5:40001']],
  nat: [['ex', '192.168.1.10 → 203.0.113.5']],
  as: [['types', ['IGP', 'EGP']]],
  segment: [['layer', 'L4'], ['data', '~1460 byte (MSS)']],
  packet: [['layer', 'L3'], ['hsize', B('20–60')]],
  arptable: [['table', { k: 'arptable' }], ['ex', '192.168.1.1 → 00:1A:2B:3C:4D:5E']],
  bcastdomain: [['where', { k: 'bdsplit' }]],
  colldomain: [['where', { k: 'cdsplit' }]],
  metric: [['ex', ['RIP = hop', 'OSPF = cost']]],
  application: [['layer', 'L7'], ['ex', 'HTTP, DNS, SMTP']],
  presentation: [['layer', 'L6']],
  session: [['layer', 'L5']],
  ack: [['order', 'SYN → SYN+ACK → ACK']],
  nic: [['parts', { ids: ['mac'] }]],
  halfduplex: [['ex', { ids: ['hub'] }]],
  fullduplex: [['ex', { ids: ['switch'] }]],
  dynamicrt: [['how', { k: 'auto' }], ['ex', 'RIP, OSPF, BGP']],
  window: [['parts', { k: 'winsize' }]],
  flooding: [['where', { k: 'flood' }]],
  circuitsw: [['ex', { k: 'phone' }]],
  packetsw: [['ex', { k: 'internet' }]],
  lan: [['ex', { k: 'lanex' }]],
  wan: [['ex', { k: 'wanex' }]],
  dce: [['ex', 'Modem, DSU']],
  staticrt: [['how', { k: 'manual' }]],
  portfwd: [['ex', '203.0.113.5:8080 → 192.168.1.10:80']]
};
/* the Ethernet frame, front to back (sizes in bytes) */
export const FRAME = [['preamble', 8], ['dstmac', 6], ['srcmac', 6], ['type', 2], ['data', '46–1500'], ['fcs', 4]];
