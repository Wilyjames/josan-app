// l-revue-d (relève) — FAUTE P040-01 (M1.r16a), banc du parcours 040 repris (a/parcours-040-1111 @4bd0d51302).
// (texte du parcours) ROUGE VOULU : après « Profil wechseln », les Favoriten et « Zuletzt geöffnet » montrent encore les écrans de l'AUTRE profil (refus au clic) — à verdir par la correction dans src/lib/navigation/merkliste.js (fonction neuve `merkSichtbar`) et src/legacy/App.jsx:5282, 5284, 5606
//
// PARCOURS 040 (11.11.2026, Disposition à double profil Einsatzleitung + Teamleiter).
// Mesuré au navigateur (build de prod local, monde de banc) : en Einsatzleitung,
// ☆ sur « Fahrzeugliste » ; « Profil wechseln » → Teamleiter. Le menu porte
// toujours le groupe FAVORITEN « ★ Fahrzeugliste », la loupe aussi (Favoriten et
// Zuletzt geöffnet) ; un tap → toast « Fahrzeugliste — Diese Ansicht ist für dein
// Profil nicht freigegeben (Teamleiter) » ET une ligne « Zugriff verweigert » au
// Verlauf (App.jsx:4714). Règle du 27.10 : « kein sichtbarer Menüpunkt ohne Recht ».
//
// Cause : les listes sont rangées PAR COMPTE (geraete-konto.js:234, `merkSpeicher`),
// pas par profil, et App.jsx les rend sans les passer par `allow`.
// Correction : une fonction pure dans merkliste.js, qui CACHE sans effacer (le
// favori revient quand on revient au profil qui l'a posé) :
//   export function merkSichtbar(stand, allow) {
//     const s = merkNormal(stand); const a = Array.isArray(allow) ? allow : [];
//     const darf = (x) => a.includes(String(x.pfad).split(/[/?#]/)[1]);
//     return { zuletzt: s.zuletzt.filter(darf), favoriten: s.favoriten.filter(darf) };
//   }
// puis App.jsx (fenêtre App.jsx seule, une ligne pour une) :
//   l.5282 `merk.favoriten.length>0` → `merkSichtbar(merk,allow).favoriten.length>0`
//   l.5284 `merk.favoriten.map(`    → `merkSichtbar(merk,allow).favoriten.map(`
//   l.5606 `favoriten={merk.favoriten} zuletzt={merk.zuletzt.filter(` →
//          `favoriten={merkSichtbar(merk,allow).favoriten} zuletzt={merkSichtbar(merk,allow).zuletzt.filter(`
// (`favoritHoch` travaille par chemin : le ▲ reste juste sur la liste filtrée.)
import { describe, it, expect } from "vitest";
import * as merkliste from "../../lib/navigation/merkliste.js";
import { ansichtenVon } from "../../lib/roles.js";

const STAND = {
  zuletzt: [{ pfad: "/unterkunft", titel: "Unterkunft" }, { pfad: "/fzliste", titel: "Fahrzeugliste" }, { pfad: "/lage", titel: "Lage" }],
  favoriten: [{ pfad: "/fzliste", titel: "Fahrzeugliste" }, { pfad: "/unterkunft", titel: "Unterkunft" }],
};

describe("P040-01 · Favoriten et récents suivent le profil choisi", () => {
  it("témoin : le Teamleiter n'a pas la Fahrzeugliste, l'Einsatzleitung l'a", () => {
    expect(ansichtenVon("teamleiter")).not.toContain("fzliste");
    expect(ansichtenVon("einsatzleiter")).toContain("fzliste");
  });
  it("merkliste offre une lecture filtrée par les vues du profil", () => {
    expect(typeof merkliste.merkSichtbar).toBe("function");
  });
  it("en Teamleiter : ni favori ni récent « Fahrzeugliste »", () => {
    const s = merkliste.merkSichtbar(STAND, ansichtenVon("teamleiter"));
    expect(s.favoriten.map((x) => x.pfad)).toEqual(["/unterkunft"]);
    expect(s.zuletzt.map((x) => x.pfad)).toEqual(["/unterkunft", "/lage"]);
  });
  it("retour en Einsatzleitung : le favori est toujours là (caché, jamais effacé)", () => {
    const s = merkliste.merkSichtbar(STAND, ansichtenVon("einsatzleiter"));
    expect(s.favoriten.map((x) => x.pfad)).toEqual(["/fzliste", "/unterkunft"]);
  });
  it("une adresse profonde se juge par son écran (/plan/kw46-2026/kasten-3 → plan)", () => {
    const s = merkliste.merkSichtbar({ zuletzt: [{ pfad: "/plan/kw46-2026/kasten-3", titel: "Wochenplan" }] }, ["plan"]);
    expect(s.zuletzt).toHaveLength(1);
    expect(merkliste.merkSichtbar({ zuletzt: [{ pfad: "/plan/kw46-2026/kasten-3", titel: "x" }] }, ["lage"]).zuletzt).toEqual([]);
  });
});
