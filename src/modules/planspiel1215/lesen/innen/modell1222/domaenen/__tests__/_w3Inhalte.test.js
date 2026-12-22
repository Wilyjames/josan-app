// C2-PS-INNEN-W3 — « COMPLÉTER, NE PAS CHANGER » : chaque contenu du modèle d'aujourd'hui (les VRAIS lecteurs, le vrai catalogue, données
// inventées) est retrouvé, une seule fois, dans une pièce du nouveau. Le compte « avant N, retrouvés N » se lit dans la sortie du banc.
import { describe, it, expect } from "vitest";
import { ein, vertrag, KW, HEUTE, MA, BAU, SCHICHTEN } from "./_w3Pruefen.js";
import { inhalteVerteilen, altInhalte } from "../_w3.js";
import { lesenInnenAntraege } from "../../../antraege.js";
import { lesenInnenFinanzen } from "../../../finanzen.js";
import { lesenInnenKommunikation } from "../../../kommunikation.js";
import { lesenInnenVerwaltung } from "../../../verwaltung.js";
import { lesenInnenQm } from "../../../qm.js";
import { lesenInnenSignale } from "../../../signale.js";
import { PROFIL_INNEN } from "../../../profil/index.js";
import { profilBild1221, PROFIL_DOMAENEN } from "../../../../../../../lib/fixPlanspielInnenBild1221.js";
import { SIGNALE as PLAN } from "../../../../../../signale1216/signalPlan.js";
import * as antraege from "../antraege.js";
import * as finanzen from "../finanzen.js";
import * as kommunikation from "../kommunikation.js";
import * as verwaltung from "../verwaltung.js";
import * as qm from "../qm.js";
import * as signale from "../signale.js";
import * as chefin from "../chefin.js";
import * as statistiker from "../statistiker.js";
import * as projektmanager from "../projektmanager.js";
import * as administrator from "../administrator.js";

const rechte = ["antr", "abwesenheiten", "finanzen", "rentab", "msgs", "dokumente", "stamm", "qmcockpit", "auditmappe", "schulungen", "lage", "cockpit", "entscheidungen"];
const Q = { karte: {}, schalter: {}, mitarbeiter: MA, baustellen: BAU, schichten: SCHICHTEN, signale: [], ansichtenVon: () => ["plan", "ln", "finanzen", "unbekannt"],
  antraege: [{ id: "a1", typ: "tausch", status: "pruefung", mitarbeiterId: "m1", zielMitarbeiterId: "m2", createdAt: "2026-12-21T08:00:00Z", updatedAt: "2026-12-21T08:00:00Z" }, { id: "a2", typ: "urlaub", status: "genehmigt", mitarbeiterId: "m2", createdAt: "2026-12-21T08:00:00Z" }],
  rechnreg: { stand: "", rows: [{ nr: "R1", datum: "2026-12-21", faellig: "2026-12-30", offen: 5, brutto: 5 }, { nr: "R2", datum: "2026-01-02", offen: 0, brutto: 5 }] },
  verwaltung: { typen: [{ id: "t1", name: "Führerschein", pflicht: true }], dokumente: [{ id: "d1", mitarbeiterId: "m1", typId: "t1", ablaufAm: "2026-12-23", status: "geprueft" }, { id: "d0", mitarbeiterId: "m1", typId: "t1", ablaufAm: "2024-12-23", status: "geprueft" }] },
  nichtkonformitaeten: [{ id: "1", status: "erfasst", erfasstAm: "2026-12-21", ziel: { art: "baustelle", id: "b1" }, massnahmen: [] }], auditmappen: [{ id: "x", status: "in Vorbereitung" }], schulungen: [{ id: "s", mitarbeiterId: "m1", datum: "2026-01-01", ablaufAm: "2028-01-01" }], unfaelle: [{ id: "u", datum: "2026-12-21", status: "offen" }], einweisungen: [],
  nachrichten: [{ faden: "a|b", art: "nachricht", ts: "2026-12-21T08:00:00Z", dringend: false }], faeden: [{ id: "a|b", art: "direkt" }],
  meldungen: [{ id: "g1", typ: "tausch_offen", an: "dispo:einsatzleiter", created_at: "2026-12-21T08:00:00Z", ziel: { maId: "m1" } }, { id: "g2", typ: "tausch_offen", an: "dispo:einsatzleiter", created_at: "2026-12-21T09:00:00Z", ziel: { maId: "m1" } }, { id: "g3", typ: "fz_panne", an: "dispo:fuhrpark", created_at: "2026-12-21T09:00:00Z" }],
  dossiers: { ketten: [] } };
const opt = { profil: "chefin", heute: HEUTE, rechte, namen: true, kw: KW };
const NEU = { abweichungen: [{ id: "1", titel: null, baustelle: "Probebaustelle Nord", status: "erfasst", fehlt: ["bewertung"], massnahmen: [], erfasstAm: "2026-12-21" }] };
const DOMAENEN = { antraege: [lesenInnenAntraege, antraege], finanzen: [lesenInnenFinanzen, finanzen], kommunikation: [lesenInnenKommunikation, kommunikation], verwaltung: [lesenInnenVerwaltung, verwaltung], qm: [lesenInnenQm, qm], signale: [lesenInnenSignale, signale] };
const altDom = (d) => DOMAENEN[d][0](Q, opt);
const altProfil = (p) => ({ ...PROFIL_INNEN[p](Q, { ...opt, rechte: null, ziel: p }), bild1221: profilBild1221(PROFIL_DOMAENEN[p].map((d) => ({ domaene: d, r: DOMAENEN[d] ? { art: "innen", modell: altDom(d) } : null }))) });
const FAELLE = { ...Object.fromEntries(Object.keys(DOMAENEN).map((d) => [d, [altDom, DOMAENEN[d][1]]])), chefin: [altProfil, chefin], statistiker: [altProfil, statistiker], projektmanager: [altProfil, projektmanager], master: [altProfil, administrator] };
const laenge = (v) => (Array.isArray(v) ? v.length : 0);
/** Le compte brut, sans passer par altInhalte (sinon une perte dans l'aide ne se verrait pas). */
function rohZahl(a) {
  const oben = laenge(a.signale) + laenge(a.gesten);
  if (Array.isArray(a.objekte)) return a.objekte.length + laenge(a.ablaeufe) + oben;
  return oben + laenge(a.objekte.arbeit) + laenge(a.objekte.austausch) + laenge(a.objekte.schirme) + ["eigen", "beteiligt", "laufend", "kommend", "erledigt"].reduce((s, g) => s + laenge(a.ablaeufe[g]), 0) + a.bild1221.objekte.length;
}

describe("aucun contenu d'aujourd'hui n'est perdu", () => {
  for (const [d, [altVon, neu]] of Object.entries(FAELLE)) it(d, () => {
    const alt = altVon(d), m = vertrag(neu.modell(ein({ ...Q, ...NEU, alt })));
    const N = rohZahl(alt), stufen = m.achse.stufen.map((s) => s.id), ids = m.inhalte.map((x) => x.id);
    expect(alt.verweigert).not.toBe(true);
    expect(altInhalte(alt).length, "contenus lus").toBe(N);
    const v = inhalteVerteilen(alt, m.objekte, neu.INHALT_ORT);
    expect(v.alsObjekt + v.inhalte.length).toBe(N);
    expect(new Set(ids).size).toBe(ids.length);
    for (const x of m.inhalte) { expect(stufen, x.id).toContain(x.stufe); expect(x.name).toBeTruthy(); }
    expect(N).toBeGreaterThan(0);
    process.stdout.write(`INHALTE ${d}: vorher ${N}, wiedergefunden ${v.alsObjekt + v.inhalte.length} · je Raum ${stufen.map((s) => m.inhalte.filter((x) => x.stufe === s).length).join("/")}\n`);
  });
  it("Signale : les 117 signaux d'aujourd'hui sont tous dans une pièce", () => {
    const m = signale.modell(ein({ ...Q, alt: altDom("signale") })), t = m.inhalte.filter((x) => x.id.startsWith("signaltyp:"));
    expect(PLAN).toHaveLength(117);
    expect(t.map((x) => x.id).sort()).toEqual(PLAN.map((s) => `signaltyp:${s.typ}`).sort());
  });
  it("les objets d'aujourd'hui repris comme objets ne reviennent pas en double", () => {
    const m = signale.modell(ein({ ...Q, alt: altDom("signale") }));
    expect(m.inhalte.filter((x) => x.id.startsWith("meldung:"))).toEqual([]);   // g1 et g2 : un seul objet, « 2 Meldungen dazu »
    expect(antraege.modell(ein({ ...Q, alt: altDom("antraege") })).inhalte.some((x) => x.id === "antrag:a1")).toBe(false);
  });
});
