// ============================================================
//  AUD-D15-003 (04.11.2026) — « EINWEISUNG FEHLT » ET « KONTROLLE OFFEN »
//  ONT ENFIN UN PRODUCTEUR.
//   ① einweisungFehltZahl : jours à venir avec Einweisung due et pas faite ;
//     passés, faits ou sans obligation : non ; sans semaine : undefined ;
//   ② kontrolleOffenZahl : Kontrolle en Entwurf après sa période (version qui
//     fait foi) ; têtes non lues : undefined ;
//   ③ la file produit les deux entrées pour un profil qui les atteint ;
//   ④ App.jsx branche useQmQuellen dans menueWeltBau.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { einweisungFehltZahl, kontrolleOffenZahl } from "../lib/smart/qmQuellen.js";
import { KONTROLLE_VORLAGE_ID } from "../lib/kontrolle.js";
import { entscheidungen } from "../lib/entscheidungen.js";

const JETZT = "2026-11-04T10:00:00";
const tag = (o = {}) => ({ uhrzeit: "07:00-15:30", ...o });
const ein = (pflicht, status) => ({ z: { einweisung: { pflicht, ...(status ? { status } : {}) } } });
const WEEK = { tag: "02.11-08.11.26", monday: new Date(2026, 10, 2), blocks: [{ titles: [], pers: [], days: [
  tag(ein(true)), tag(), tag(ein(true)), tag(ein(true, "erfolgt")), tag(ein(false)), tag(ein(true, "geplant")), { ...ein(true) },
] }] };

describe("AUD-D15-003 — producteurs QM", () => {
  it("① Einweisung due et pas faite, à venir", () => {
    // lundi 02.11 passé ; mercredi 04.11 (aujourd'hui) oui ; jeudi erfolgt non ; vendredi sans obligation ; samedi geplant oui ; dimanche sans Schicht non
    expect(einweisungFehltZahl(WEEK, JETZT)).toBe(2);
    expect(einweisungFehltZahl(null, JETZT)).toBeUndefined();
  });
  it("② Kontrolle en Entwurf après sa période", () => {
    const k = (id, o) => ({ id, wurzel: o.wurzel || id, version: o.version || 1, vorlage: KONTROLLE_VORLAGE_ID, zustand: o.zustand || "Entwurf", zeitraum: o.zeitraum || null });
    const koepfe = [
      k("a", { zeitraum: { von: "2026-11-02", bis: "2026-11-03" } }),                       // passée, Entwurf → 1
      k("b", { zeitraum: { von: "2026-11-05", bis: "2026-11-06" } }),                       // à venir → non
      k("c", { zeitraum: { von: "2026-10-01", bis: "2026-10-02" }, zustand: "unterschrieben" }), // close → non
      k("d", { zeitraum: { von: "2026-10-20" }, zustand: "zu ergänzen" }),                     // passée, à compléter → 1
      { id: "x", vorlage: "AUTRE", zustand: "Entwurf", zeitraum: { bis: "2026-10-01" } },   // autre modèle → non
    ];
    expect(kontrolleOffenZahl(koepfe, JETZT)).toBe(2);
    expect(kontrolleOffenZahl(null, JETZT)).toBeUndefined();
  });
  it("③ la file produit les deux règles", () => {
    const regeln = entscheidungen({ jetzt: JETZT, einweisungFehlt: 2, kontrolleOffen: 1 }).map((e) => e.regel);
    expect(regeln).toContain("einweisung_fehlt");
    expect(regeln).toContain("kontrolle_offen");
  });
  it("④ App.jsx branche les deux sources dans le monde du menu", () => {
    const app = readFileSync(new URL("../legacy/App.jsx", import.meta.url), "utf8");
    expect(app).toContain('const qmMenue=useQmQuellen({week,aktivEinweisung:brauchtQuelle(drole,["einweisungFehlt"]),aktivKontrolle:brauchtQuelle(drole,["kontrolleOffen"])});');
    expect(app).toContain("...nkMenue,...qmMenue,");
    expect(app).toContain("koSchale.gelesen,koSchale.entscheidungen,qmMenue,minuteTick,c2Menue]);");   // C2 posé (m3/tb-app2) : c2Menue ferme la liste
  });
});
