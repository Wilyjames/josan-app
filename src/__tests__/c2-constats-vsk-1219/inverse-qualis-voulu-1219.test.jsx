// ============================================================
//  C2 I148l (compte 2, 19.12.2026) · CONSTAT VSK (1) — « Ziel suchen · echter Plan » (ansicht/inverse/InverseEcht.jsx) dit
//  « Reserve = … (Qualifikationsregister nicht gelesen) » alors que les Qualifikationen sont relayées (appStand `qualis`).
//  VERDICT : VOULU, et VRAI. Le calcul de l'écran ne lit pas le registre : reelWelt.js `zielEcht` / `strategieReal` appellent
//  ziel/lesen/realZustand.js avec { wochen, stammdaten, verf } seulement, et realZustand.js (DÉCISION T-B, l.6-8) restreint
//  chaque personne aux fonctions qu'elle a TENUES au plan lu, « sans registre des qualifications » (les juges de la maison
//  chargent la paie). La phrase est l'hypothèse visible que demande le concept :
//   · concept 8.1 (docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md l.587) : « Une valeur manquante devient une hypothèse
//     visible ou une question ciblée. » ;
//   · concept 6.2 (même fichier l.394) : « Inconnue | … | Tiret, motif, responsable et prochaine vérification ».
//  Mesuré sur la tête 7f29601cca, echte_daten + sans_kopie AN, toutes les clés concept:v2_* AN, monde réel inventé relayé :
//   ① qualis relayées (6) / vides / absentes → le MÊME HTML (chefin, master, einsatzleiter ; Ziel suchen et Strategie GF) :
//      le registre n'entre pas dans le calcul, la phrase « nicht gelesen » dit vrai ;
//   ② la phrase est là, une fois ; ③ le texte du code et du concept qui le fondent ; ④ PAIE : 0 fichier de paie lu.
//  Si le registre doit un jour entrer dans la réserve (anschluss/juges qualifikationAm, sans paie), c'est un lot de calcul,
//  pas un mot : la phrase changera avec lui.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createElement as h } from "react";
import { karte, alsProfil, melden, rendern, aufraeumen, GELESEN, istPaie, c2Schluessel } from "./_scene.jsx";
import { echtStand } from "../../modules/v2/anschluss/__tests__/_echtWelt.js";
import { InverseEcht } from "../../modules/v2/ansicht/inverse/InverseEcht.jsx";
import { GRUNDLAGE, zielEcht } from "../../modules/v2/ansicht/inverse/reelWelt.js";

const WURZEL = process.cwd();
const lies = (rel) => { if (istPaie(rel)) throw new Error(`paie : ${rel}`); return fs.readFileSync(path.join(WURZEL, rel), "utf8"); };
const HEUTE = "2026-12-14";
const M = Math.floor(Date.parse("2026-12-14T08:00:00Z") / 60000);
const VARIANTEN = { relayees: (s) => s, vides: (s) => ({ ...s, qualis: [] }), absentes: (s) => { const { qualis, ...r } = s; return r; } };
const bild = (profil, variante, gf) => {
  alsProfil(profil); karte({ echt: true }); melden(VARIANTEN[variante](echtStand()), M);
  return rendern(h(InverseEcht, { gf, heute: HEUTE, rolle: profil }));   // stand : le relais de l'app (useAppStand)
};
afterEach(() => { aufraeumen(); });

describe("① les Qualifikationen relayées ne changent rien : le registre n'est pas lu par ce calcul", () => {
  it("le monde relaie bien des Qualifikationen", () => { expect(echtStand().qualis.length).toBeGreaterThan(0); });
  const FAELLE = ["chefin", "master", "einsatzleiter"].flatMap((p) => [false, true].map((gf) => [p, gf ? "Strategie GF" : "Ziel suchen", gf]));
  it.each(FAELLE)("%s · %s : relayées = vides = absentes, à l'octet", (p, _, gf) => {
    const a = bild(p, "relayees", gf);
    expect(a).toMatch(/Ziel suchen · echter Plan/); expect(a).toMatch(/Angespannteste Nacht: 14\.12\.2026/);   // calculé sur le plan relayé, pas « nicht gelesen »
    expect(bild(p, "vides", gf)).toBe(a);
    expect(bild(p, "absentes", gf)).toBe(a);
  });
  it("le modèle pur aussi : zielEcht rend la même chose avec ou sans registre", () => {
    karte({ echt: true });
    const s = echtStand();
    expect(JSON.stringify(zielEcht({ ...s, qualis: [] }, { heute: HEUTE, rolle: "chefin" }))).toBe(JSON.stringify(zielEcht(s, { heute: HEUTE, rolle: "chefin" })));
  });
});

describe("② la phrase est l'hypothèse visible de l'écran", () => {
  it("« (Qualifikationsregister nicht gelesen) » une fois, dans la phrase GRUNDLAGE", () => {
    const a = bild("chefin", "relayees", false);
    expect(GRUNDLAGE).toMatch(/\(Qualifikationsregister nicht gelesen\)\.$/);
    expect(a.split("Qualifikationsregister nicht gelesen").length - 1).toBe(1);
    expect(a).toContain(GRUNDLAGE);
  });
});

describe("③ ce qui le fonde : le code et le concept", () => {
  it("reelWelt.js : realZustand reçoit le plan, les Stammdaten et la Verfügbarkeit, jamais le registre", () => {
    const q = lies("src/modules/v2/ansicht/inverse/reelWelt.js");
    const appels = [...q.matchAll(/realZustand\(\{[^}]*\}/g)].map((m) => m[0]);
    expect(appels.length).toBe(2);
    for (const a of appels) { expect(a).toMatch(/wochen: stand\.weeks/); expect(a).not.toMatch(/quali/i); }
    expect(q).not.toMatch(/\bqualis\b/);
  });
  it("realZustand.js : DÉCISION T-B, sans registre des qualifications", () => {
    const q = lies("src/modules/v2/ziel/lesen/realZustand.js").split("\n").slice(0, 16).join("\n");
    expect(q).toMatch(/Sans registre des qualifications/); expect(q).toMatch(/DÉCISION T-B/);
    expect(q).not.toMatch(/qualis/);
  });
  it("concept 8.1 (l.587) et 6.2 (l.394) : une valeur manquante devient une hypothèse visible", () => {
    const c = lies("docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md").split("\n");
    expect(c[586]).toMatch(/^Une valeur manquante devient une hypothèse visible ou une question ciblée\./);
    expect(c[393]).toMatch(/^\| Inconnue \| .* \| Tiret, motif, responsable et prochaine vérification \|$/);
    expect(c.slice(569, 587).join("\n")).toMatch(/^### 8\.1 Partir du résultat recherché/);
  });
});

describe("④ PAIE : aucun fichier de paie lu par la scène", () => {
  it("noms testés AVANT la lecture", () => {
    c2Schluessel();
    expect(GELESEN.length).toBeGreaterThan(100);
    expect(GELESEN.filter(istPaie)).toEqual([]);
  });
});
