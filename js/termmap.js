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
