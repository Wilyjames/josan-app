// C2-PS-EING 1b-2 · 21.12.2026 — tiroir Einstellen : chaque lieu (rôles compris) montre ses réglages et leur origine, plus
// « nicht gelesen » partout. Banc : carte-390.mjs --vues=vues-ps-eingestellt-1b2-1221.mjs --sortie=docs/captures/ps-eingestellt-1221/1b2-390.
// « avant » = clé AUS ; « après » = clé AN. Scène : DONNÉES INVENTÉES.
const zu = (re) => async (p) => {
  await p.click('button[data-frage="stellen"]'); await p.waitForTimeout(900);
  await p.evaluate((r) => { const x = [...document.querySelectorAll(".pl-seite:not([hidden]) *")].find((e) => e.children.length === 0 && new RegExp(r).test(e.textContent || "")); if (x) x.scrollIntoView({ block: "start" }); }, re);
  await p.waitForTimeout(600);
};
const AN = "an=planspiel:eingestellt_1221";
const TXT = ".pl-seite:not([hidden])";
export const VUES = [
  { id: "avant-orte", query: "p=chefin&alle=1", titel: "AVANT · Einstellen › nach Ort (clé AUS)", tun: zu("nach Ort"), text: TXT },
  { id: "apres-orte", query: `p=chefin&alle=1&${AN}`, titel: "APRÈS · Einstellen › nach Ort : nombre et origine de chaque lieu", tun: zu("nach Ort"), text: TXT },
  { id: "apres-orte-tl", query: `p=teamleiter&alle=1&${AN}`, titel: "APRÈS · profil hors Leitung", tun: zu("nach Ort"), text: TXT },
];
