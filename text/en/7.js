/* en: the text of lesson 7 (js/lessons.js) */
export default {
  "ls.7.lead": "Communication on a network has many jobs. The [[osi:OSI reference model]] organizes these jobs into 7 layers. It is a map for learning about networks.",
  "ls.7.h1": "Communication in 7 layers",
  "ls.7.p1": "The OSI reference model divides the jobs of communication into 7 layers. From the bottom: the physical layer, data link layer, network layer, transport layer, session layer, presentation layer and application layer. Lower layers are close to electrical signals and cables; higher layers are close to the apps people use.",
  "ls.7.cap1": "The 7 layers of the OSI reference model, with an example for each layer.",
  "ls.7.h2": "Why layers are useful",
  "ls.7.p2": "When the jobs are divided into layers, you can change one layer and still use the other layers as they are. For example, when you change a wired LAN to a wireless LAN, the web browser works without any change. And when there is a problem, asking “which layer is the problem in?” makes it easier to find the cause.",
  "ls.7.h3": "Upper and lower layers",
  "ls.7.p3": "Each layer uses the work of the layer just below it, and works for the layer just above it. When data is sent, it is passed from upper layers to lower layers; when it is received, it is passed from lower layers to upper layers.",
  "ls.7.cap3": "On the sending side, data goes from top to bottom; on the receiving side, from bottom to top.",
  "ls.7.pt1": "The [[osi:OSI reference model]] divides the jobs of communication into 7 layers.",
  "ls.7.pt2": "With layers, parts are easy to change and problems are easy to find.",
  "ls.7.pt3": "When sending, data goes from top to bottom; when receiving, from bottom to top."
};
