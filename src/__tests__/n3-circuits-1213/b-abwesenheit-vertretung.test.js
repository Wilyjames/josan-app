// ============================================================
//  Z1 · LOT N3 (13.12.2026) — CIRCUIT (b) : Urlaub / Krank genehmigt → conflit avec la Schicht confirmée → Ersatz →
//  cloches. DONNÉES INVENTÉES. Chaque cloche : destinataire (profil de l'app ou MA), priorité, compte au badge (istOffen).
//  Correction prouvée : MOYEN « Zusage aufgehoben » et MOYEN 1er rappel AU (fix:glocke_prioritaet_zusage_au_1213).
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import * as F from "../../data/backendFlag.js";
import { emptyBlock, weekEinsaetze } from "../../lib/woche.js";
import { abwesenheitsKonflikte, abwesenheitNotif, abwesenheitMaNotif, abwesenheitFallText } from "../../modules/bestaetigung/absenz.js";
import { krankOhneAU, auMahnungen, antragStatusMeldung, AU_MAHN_STUFEN } from "../../modules/abwesenheit/logic.js";
import { ersatzListe } from "../../modules/einsatzsteuerung/ersatzListe.js";
import { bestaetigungNachErsatz } from "../../lib/ketten/abwesenheit.js";
import { istOffen } from "../../modules/notifications/logic.js";
import { istProfil } from "../../lib/roles.js";

afterEach(() => F._readFromFuerBank({}));
const TAG = "14.12-20.12.26";
const MONTAG = new Date(2026, 11, 14);
const mkPers = () => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });
function woche({ ersatz = false } = {}) {
  const b = emptyBlock();
  b.titles[2] = "Test Bahnhof Süd";
  b.days[2] = { ...b.days[2], uhrzeit: "06:00-14:00", kunde: "Test Kunde" };
  b.pers = [mkPers()];
  b.pers[0].perDay[2] = { funktion: "100 SI", gemeldet: "Test Anna", abgerechnet: ersatz ? "Test Carl" : "", auto: "" };
  return { tag: TAG, monday: MONTAG.toISOString(), blocks: [b] };
}
const MA = [{ id: "ma-anna", name: "Test Anna" }, { id: "ma-carl", name: "Test Carl" }];
const maId = (n) => (MA.find((m) => m.name === n) || {}).id || null;
const bestaetigt = (w) => new Map(weekEinsaetze(w).map((e) => [e.id, { st: "bestaetigt" }]));

describe("(b) ① Urlaub genehmigt → la Schicht confirmée entre en conflit", () => {
  it("le statut du MA se lit « genehmigt » ; le conflit nomme la personne, le jour, la Baustelle", () => {
    expect(antragStatusMeldung("genehmigt")).toEqual({ zeichen: "✅", label: "genehmigt" });
    const w = woche();
    const k = abwesenheitsKonflikte(w, bestaetigt(w), (name, id, tag) => (id === "ma-anna" && tag === "2026-12-16" ? "Urlaub" : null), maId);
    expect(k.map((x) => [x.name, x.maId, x.tagIso, x.baustelle, x.grund])).toEqual([["Test Anna", "ma-anna", "2026-12-16", "Test Bahnhof Süd", "Urlaub"]]);
    expect(abwesenheitFallText(k[0])).toContain("Ersatz prüfen");
    // une Schicht non confirmée ne bascule pas
    expect(abwesenheitsKonflikte(w, new Map(), () => "Urlaub", maId)).toEqual([]);
  });
});

describe("(b) ② les cloches du conflit", () => {
  const w = woche();
  const k = abwesenheitsKonflikte(w, bestaetigt(w), () => "Urlaub", maId)[0];
  it("Einsatzleitung : wichtig, compte ; le profil existe ; cible « unbest »", () => {
    const n = abwesenheitNotif(k);
    expect([n.an, n.prioritaet, n.ziel.view]).toEqual(["dispo:einsatzleiter", "wichtig", "unbest"]);
    expect(istProfil("einsatzleiter")).toBe(true);
    expect(istOffen(n)).toBe(true);
  });
  it("MA « Deine Zusage ist aufgehoben » : AUS → normal (info, ne compte pas) ; clé N3 → wichtig, compte", () => {
    const aus = abwesenheitMaNotif(k);
    expect([aus.an, aus.titel, aus.prioritaet]).toEqual(["ma:ma-anna", "Deine Zusage ist aufgehoben", "normal"]);
    expect(istOffen(aus)).toBe(false);
    F._readFromFuerBank({ "fix:glocke_prioritaet_zusage_au_1213": "an" });
    const an = abwesenheitMaNotif(k);
    expect(an.prioritaet).toBe("wichtig");
    expect(istOffen(an)).toBe(true);
    expect(istOffen({ ...an, gelesen_am: "2026-12-15T07:00:00Z" })).toBe(false);   // lue : le badge se vide
    expect({ ...an, prioritaet: "x" }).toMatchObject({ id: aus.id, text: aus.text, ziel: aus.ziel });   // seul le rang change
  });
});

describe("(b) ③ Ersatz : la Schicht est reprise par un remplaçant", () => {
  it("la liste des Ersatzleute nomme qui remplace qui ; la confirmation de l'absent n'est PAS reprise", () => {
    const l = ersatzListe(woche({ ersatz: true }));
    expect([l.anzahl, l.leute, l.fuer]).toEqual([1, 1, 1]);
    expect([l.zeilen[0].gemeldet, l.zeilen[0].abgerechnet, l.zeilen[0].baustelle]).toEqual(["Test Anna", "Test Carl", "Test Bahnhof Süd"]);
    const b = bestaetigungNachErsatz({ abwesender: "Test Anna", ersatz: "Test Carl", confStand: (n) => (n === "Test Anna" ? "bestaetigt" : null) });
    expect([b.uebernommen, b.standDesAbwesenden, b.stand]).toEqual([false, "bestaetigt", "nicht_bewertet"]);
    expect(ersatzListe(woche()).anzahl).toBe(0);
  });
});

describe("(b) ④ Krank genehmigt sans AU : rappels 3 / 7 / 14 jours, escalade Verwaltung + Lohn", () => {
  const krank = [{ id: "k1", typ: "krank", status: "genehmigt", name: "Test Anna", von: "2026-12-01", bis: "2026-12-05" }];
  it("J+3 : AUS normal (ne compte pas) ; clé N3 : wichtig (compte) — l'étage, le texte et la cible ne bougent pas", () => {
    const j3 = new Date("2026-12-04T09:00:00Z");
    const aus = auMahnungen(krank, MA, j3).meldungen;
    expect(aus.map((m) => [m.id, m.an, m.prioritaet])).toEqual([["au-fehlt:k1:3", "ma:ma-anna", "normal"]]);
    expect(istOffen(aus[0])).toBe(false);
    F._readFromFuerBank({ "fix:glocke_prioritaet_zusage_au_1213": "an" });
    const an = auMahnungen(krank, MA, j3).meldungen;
    expect(an.map((m) => [m.id, m.an, m.prioritaet])).toEqual([["au-fehlt:k1:3", "ma:ma-anna", "wichtig"]]);
    expect(istOffen(an[0])).toBe(true);
    expect([an[0].titel, an[0].text, an[0].ziel]).toEqual([aus[0].titel, aus[0].text, aus[0].ziel]);
    expect(AU_MAHN_STUFEN[0].prioritaet).toBe("normal");   // la table d'hier n'est pas modifiée
    expect(krankOhneAU(krank, j3)[0].stufe.prioritaet).toBe("wichtig");
  });
  it("J+7 wichtig ; J+14 kritisch au MA et wichtig à la Verwaltung et au Lohn ; AU reçue : plus rien", () => {
    expect(auMahnungen(krank, MA, new Date("2026-12-08T09:00:00Z")).meldungen.map((m) => m.prioritaet)).toEqual(["wichtig"]);
    const j14 = auMahnungen(krank, MA, new Date("2026-12-15T09:00:00Z")).meldungen;
    expect(j14.map((m) => [m.an, m.prioritaet])).toEqual([["ma:ma-anna", "kritisch"], ["dispo:verwaltung", "wichtig"], ["dispo:lohn", "wichtig"]]);
    for (const m of j14.filter((x) => x.an.startsWith("dispo:"))) expect(istProfil(m.an.slice(6))).toBe(true);
    expect(j14.every((m) => !/diagnos|befund/i.test(m.text))).toBe(true);
    expect(auMahnungen([{ ...krank[0], fileId: "au.pdf" }], MA, new Date("2026-12-15T09:00:00Z")).meldungen).toEqual([]);
  });
});
