// ROUGE VOULU : dans le Kompass du Zahlen-Cockpit, « ⛔ Mitarbeiter nicht planbar » pour UNE personne ne dit ni qui ni combien — à verdir par la correction dans src/modules/koordination/components/GfCockpit.jsx (l.337)
// ============================================================
//  PARCOURS 066 (11.11.2026) — Geschäftsführung · Dokumente, Pflichten, Sperre.
//
//  JOUÉ AU NAVIGATEUR (compte chefin) : une personne gesperrt (Pflicht échue).
//  Kompass : « ⛔ Mitarbeiter nicht planbar — … · Verantwortlich Verwaltung ·
//  Frist: Keine Frist bekannt » — AUCUN nom, et pas de chiffre (la pastille
//  n'apparaît qu'au-dessus de 1, Kompass.jsx l.53). La GF ne sait pas qui.
//
//  CAUSE. GfCockpit.jsx l.337 donne à la file le seul COMPTE
//  (`maNichtPlanbar: npl.length`) alors qu'il tient la liste `npl` (l.258,
//  `nichtPlanbar` rend { id, name, gruende … }). La file lit aussi une LISTE
//  (`quelleLesen`, lib/entscheidungen.js l.137) et en tire `objekte`.
//  CORRECTION : l.337 → `maNichtPlanbar: npl.map((x) => ({ title: x.name, person: x.name, id: x.id })),`
//  (l.356 garde `npl.length` pour la ligne de chiffres). Ce banc rejoue le
//  monde que GfCockpit bâtit, avec la forme d'aujourd'hui (le compte) et la
//  forme proposée (la liste), à partir de la vraie `nichtPlanbar`.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { nichtPlanbar } from "../../modules/verwaltung/logic.js";
import { weltFuerKoordination } from "../../modules/koordination/sichten.js";
import { kompassFuerProfil } from "../../lib/kompass.js";

const JETZT = new Date("2026-11-11T09:00:00");
const MA = [{ id: "m-a", name: "A. Muster" }, { id: "m-b", name: "B. Beispiel" }];
const AUF = { id: "t-auf", name: "Aufenthaltstitel Muster", kategorie: "aufenthalt_arbeit", pflicht: true, warnungTage: [30, 7], voraussetzungFuerFunktionen: [] };
const g = { status: "geprueft", wer: "Verwaltung Muster", am: "2026-01-01T08:00:00Z" };
const DOK = [
  { id: "d-a", mitarbeiterId: "m-a", typId: "t-auf", ablaufAm: "2026-11-08", pruefung: g },
  { id: "d-b", mitarbeiterId: "m-b", typId: "t-auf", ablaufAm: "2028-01-01", pruefung: g },
];
const npl = nichtPlanbar(MA, DOK, [AUF], {}, JETZT, { mitarbeiter: MA });
const karte = (welt) => {
  const k = kompassFuerProfil("chefin", welt, { jetzt: JETZT });
  const liste = (k && (k.aufgaben || k.liste || k)) || [];
  return (Array.isArray(liste) ? liste : []).filter((a) => a.regel === "ma_nicht_planbar");
};
// Ce que la carte montre : les noms (Kompass.jsx l.43-46) et la pastille (l.53, seulement > 1).
const sichtbar = (a) => [a.baustelle, a.person, ...(a.objekte || []), a.anzahl > 1 ? String(a.anzahl) : null].filter(Boolean).join(" · ");

describe("Parcours 066 · Kompass GF : la carte « nicht planbar » nomme la personne", () => {
  it("témoin : une seule personne est gesperrt", () => {
    expect(npl.map((x) => x.name)).toEqual(["A. Muster"]);
  });

  it("avec la source que GfCockpit donne AUJOURD'HUI (l.337), la carte nomme « A. Muster »", () => {
    const k = karte(weltFuerKoordination({ jetzt: JETZT, maNichtPlanbar: npl.length }));
    expect(k.length).toBe(1);
    expect(sichtbar(k[0])).toContain("A. Muster");
  });

  it("garde-fou : la forme proposée (liste) nomme bien la personne", () => {
    const k = karte(weltFuerKoordination({ jetzt: JETZT, maNichtPlanbar: npl.map((x) => ({ title: x.name, person: x.name, id: x.id })) }));
    expect(k.length).toBeGreaterThan(0);
    expect(k.map(sichtbar).join(" | ")).toContain("A. Muster");
  });
});
