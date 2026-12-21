// C2-PS-EING · 21.12.2026 — captures du paquet 1 (clé planspiel:eingestellt_1221). Banc : carte-390.mjs --vues=vues-ps-eingestellt-1221.mjs
// --sortie=docs/captures/ps-eingestellt-1221/<390|1280> [--breite=1280]. « avant » = clé AUS ; « après » = clé AN. Scène : DONNÉES INVENTÉES
// (Gesamt-Ziel 88 % réglé par la Leitung dans la scène ; aucun niveau d'autopilot lu).
const reiter = (k) => async (p) => { await p.click(`button[data-frage="${k}"]`); await p.waitForTimeout(900); };
const zu = (re) => async (p) => {
  await reiter("stellen")(p);
  await p.evaluate((r) => { const x = [...document.querySelectorAll(".pl-seite:not([hidden]) *")].find((e) => e.children.length === 0 && new RegExp(r).test(e.textContent || ""));
    if (x) x.scrollIntoView({ block: "start" }); }, re);
  await p.waitForTimeout(600);
};
const AN = "an=planspiel:eingestellt_1221";
const TXT = ".pl-seite:not([hidden])";
export const VUES = [
  { id: "avant-einstellen", query: "p=chefin&alle=1", titel: "AVANT · Planspiel › Einstellen (clé AUS : « kein eigenes Ziel »)", tun: zu("Ziel"), text: TXT },
  { id: "apres-einstellen", query: `p=chefin&alle=1&${AN}`, titel: "APRÈS · Planspiel › Einstellen : chaque Ziel a une valeur (Manuell / Automatisch / Standard)", tun: zu("Ziel"), text: TXT },
  { id: "apres-einstellen-tl", query: `p=teamleiter&alle=1&${AN}`, titel: "APRÈS · profil hors Leitung : voit, ne règle pas", tun: zu("Ziel"), text: TXT },
];
