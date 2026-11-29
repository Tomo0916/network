/* en: the text of lesson 39 (js/lessons.js) */
export default {
  "ls.39.lead": "A [[port:port number]] tells apart the apps and services inside a computer. It goes from 0 to 65535.",
  "ls.39.h1": "A number that chooses the service",
  "ls.39.p1": "One server may run web, mail, DNS and other services at the same time. The destination port number of an arriving segment decides which service gets it. For example, 443 is HTTPS and 25 is sending mail (SMTP).",
  "ls.39.cap1": "The destination port is 443, so it goes to the HTTPS service.",
  "ls.39.h2": "How the numbers are divided",
  "ls.39.p2": "Numbers 0 to 1023 are [[wellknown:well-known ports]], set for common services. Numbers 1024 to 49151 are registered for software. Numbers 49152 to 65535 are used freely by PCs for each connection.",
  "ls.39.cap2": "Port numbers are divided into three ranges.",
  "ls.39.h3": "The sender's port number",
  "ls.39.p3": "When a browser connects to a web server, the destination port is 443, but the source port is a free number (for example 50123) chosen automatically. The answer comes back to that number, so the browser can tell its tabs apart however many are open.",
  "ls.39.pt1": "A [[port:port number]] tells apart the services inside a computer.",
  "ls.39.pt2": "0–1023 are [[wellknown:well-known ports]] (HTTP 80, HTTPS 443, …).",
  "ls.39.pt3": "The sender's port number is a free number chosen automatically."
};
