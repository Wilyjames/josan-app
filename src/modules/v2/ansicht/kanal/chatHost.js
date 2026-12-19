// ============================================================
//  V2 · F16 — hôte du canal « chat → événement » pour src/hooks/useC2Quellen.js (hors de v2).
//  Règle de convergence (anschluss/__tests__/lot6-konvergenz-1218, ④) : hors de v2/, le modèle V2 n'est lu QUE par
//  anschluss/ ou par les écrans v2/ansicht. Ce fichier ne fait que relayer les deux portes de v2/kanal ; il n'ajoute rien.
//  Clé zwilling:chat_ereignis_1219 AUS : useChatEreignisse ne calcule ni n'émet rien ; einmalTorSetzen pose la porte, jamais appelée.
// ============================================================
export { useChatEreignisse } from "../../kanal/chatEreignis.js";
export { einmalTorSetzen } from "../../kanal/einmal.js";
