// S2-HANDELN (23.12.2026) — UNE SEULE RÈGLE POUR PROPOSER UNE PERSONNE (Chef, 18.12. ; « partout », DECISIONS-1223) :
// proposée ⇔ l'app, avec ses réglages d'aujourd'hui, ne la dit pas gesperrt. Un Nachweis qui manque se DIT, il ne refuse pas.
// Oracle : la porte de l'app (`darfEingeplantWerden`, donc maPlanbar) et, sous plan.sperre_serveur, mitarbeiter.gesperrte_funktionen.
// Jugés : le Planungsassistent (brouillon, Ersatz, échange), « Frei geworden », et Josan (« Wer kann … übernehmen? »).
import { describe, it, expect, afterEach, beforeAll, afterAll } from "vitest";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { v2WerkzeugeSetzen, _werkzeugeLeeren } from "../../../v2/anschluss/werkzeugTor.js";
import { serverGesperrt } from "../../../v2/anschluss/juges/index.js";
import { fahrzeugNutzungssperre, fuehrerscheinStatus } from "../../../fuhrpark/logic.js";
import { sitzplaetze } from "../../../fahrgemeinschaft/logic.js";
import { darfEingeplantWerden, planungsKontext } from "../../../einsatzsteuerung/logic.js";
import { KARTE } from "../../../planspiel1215/host/plan1222/simkern/__tests__/_woche.js";
import { amStueck } from "../../../../lib/planung/inRuhe.js";
import { wochenVorschlag, zuBestaetigen } from "../../../../lib/planung/wochenVorschlag.js";
import { freiGeworden } from "../../../../lib/planung/wochenLots.js";
import { frageStellen } from "../../../../lib/assistent/faktenraum.js";
import { tauschLauf, tauschGeht, tauschGrundText } from "../saetze.js";
import { richterBauen } from "../richter.js";
import { planWelt } from "./_welt.js";

const KLE = "josan:zwilling_eins_1223", WER = "Adel Muster", TAG = "2026-12-22";
beforeAll(() => v2WerkzeugeSetzen({ fahrzeugNutzungssperre, fuehrerscheinStatus, sitzplaetze }));
afterEach(() => { schalterLeserSetzen(null); _readFromFuerBank({}); });
afterAll(() => _werkzeugeLeeren());

const TYP = { id: "t-sipo", name: "Prüfung SIPO", kategorie: "qualifikation", voraussetzungFuerFunktionen: ["100"], fehltSperrtFuerFunktionen: ["100"] };
const DOK = (x) => ({ id: "d1", mitarbeiterId: "ma1", typId: "t-sipo", ablaufAm: "2027-06-30", pruefung: { status: "geprueft" }, createdAt: "2026-10-01T10:00:00Z", ...x });
const PIECE = { keine: [], gueltig: [DOK()], abgelaufen: [DOK({ ablaufAm: "2026-12-01" })], ungeprueft: [DOK({ pruefung: null, createdAt: "2026-09-01T10:00:00Z" })], bestand: [DOK({ pruefung: null, createdAt: "2026-07-01T10:00:00Z" })] };
const TITEL = { gueltig: "2027-06-30", abgelaufen: "2026-12-01", fehlt: null };
const karte = (f) => ({ ...KARTE, [KLE]: f.aus ? "aus" : "an", ...(f.abdeckung ? { "hotfix:abdeckung_1214": "an" } : {}), ...(f.streng ? { "plansperre.je_funktion": "ein" } : {}),
  ...(f.nachAenderung ? { "verwaltung:pruefung_nach_aenderung": "an" } : {}), ...(f.server ? { "plan.sperre_serveur": "ein" } : {}) });

/** La semaine du banc, le dossier de ma1 selon le cas ; `melden` : ce que la personne a déclaré. */
function west(f, { melden = "plus" } = {}) {
  const k = karte(f); _readFromFuerBank(k); schalterLeserSetzen(() => k);
  const w = planWelt(), s = w.stand;
  const sd = { ...w.sd, dokumentRegel: f.regel, mitarbeiter: w.sd.mitarbeiter.map((m) => (m.id === "ma1" && f.liste ? { ...m, gesperrteFunktionen: ["100"] } : m)) };
  const qualis = s.qualis.filter((q) => !(q.maId === "ma1" && /SIPO/.test(q.name)) || TITEL[f.titel]).map((q) => (q.maId === "ma1" && /SIPO/.test(q.name) ? { ...q, ablauf: TITEL[f.titel] } : q));
  // les autres ont leur pièce : seul le dossier de ma1 varie
  const maDokumente = [...PIECE[f.piece], ...sd.mitarbeiter.filter((m) => m.id !== "ma1").map((m) => DOK({ id: `d-${m.id}`, mitarbeiterId: m.id }))], dokumentTypen = [TYP];
  Object.assign(s, { sd, qualis, maDokumente, dokumentTypen });
  const tuerKontext = planungsKontext({ stammdaten: sd, antraege: s.antraege, verfuegbarkeit: s.verf, qualis, maDokumente, dokumentTypen });
  const ctxFuer = () => ({ stammdaten: sd, sd, qualis, monatsMinuten: {}, wochenMinuten: {}, arbzg: {}, verfuegbar: (n) => (n === WER ? melden : ""), tuerKontext });
  return { ...w, sd, stand: s, ctxFuer, tuerKontext, richter: richterBauen({ stand: s, matrix: w.matrix }) };
}
const gesperrt = (f, w) => { const ma = w.sd.mitarbeiter[0];
  return darfEingeplantWerden(ma, { datum: new Date(`${TAG}T12:00:00`), funktion: "100 SI", name: ma.name }, w.tuerKontext).erlaubt === false || (!!f.server && serverGesperrt(ma, "100")); };

const FAELLE = [];
for (const regel of ["nur_abgelaufen", "auch_fehlend"]) for (const abdeckung of [false, true]) for (const streng of [false, true]) for (const nachAenderung of [false, true])
  for (const [server, liste] of [[false, false], [true, false], [true, true]]) for (const piece of Object.keys(PIECE)) for (const titel of Object.keys(TITEL)) FAELLE.push({ regel, abdeckung, streng, nachAenderung, server, liste, piece, titel });
const NENNT = /Nachweis/i;

describe("proposée ⇔ pas gesperrt par l'app, réglage par réglage", () => {
  it(`Planungsassistent : ${FAELLE.length} combinaisons ; le titre qui manque est dit`, () => {
    const fehler = [], zahl = { ja: 0, nein: 0 }, stumm = [];
    for (const f of FAELLE) {
      const w = west(f), nein = gesperrt(f, w);
      const z = wochenVorschlag({ week: w.week, ctxFuer: w.ctxFuer, richter: w.richter, tage: [1], kaesten: [0], ausgeschlossen: w.namen.filter((n) => n !== WER) }).zeilen.find((x) => x.funktion === "100 SI");
      zahl[nein ? "nein" : "ja"] += 1;
      if ((z.vorschlag === WER) === nein) fehler.push({ ...f, gesperrt: nein, z: z.vorschlag, warum: z.uebergangen });
      if (z.vorschlag && f.titel !== "gueltig" && f.piece !== "gueltig" && !NENNT.test(zuBestaetigen(z.fakten).join())) stumm.push({ ...f, sagt: zuBestaetigen(z.fakten) });
    }
    expect(fehler.slice(0, 6), `${fehler.length} écarts`).toEqual([]); expect(stumm.slice(0, 6), `${stumm.length} muets`).toEqual([]);
    expect(zahl.ja).toBeGreaterThan(50); expect(zahl.nein).toBeGreaterThan(50);
  }, 240000);

  const AUSWAHL = FAELLE.filter((_, i) => i % 5 === 0);
  it(`échange de deux personnes : ${AUSWAHL.length} combinaisons, le refus dit sa cause`, () => {
    const fehler = [];
    for (const f of AUSWAHL) {
      const w = west(f); w.week.blocks[0].pers[1].perDay[1] = { funktion: "150 SA", gemeldet: WER, maId: "ma1", abgerechnet: "" }; w.week.blocks[0].pers[0].perDay[1] = { funktion: "100 SI", gemeldet: "Stefan Beispiel", maId: "ma2", abgerechnet: "" };
      const r = amStueck(tauschLauf({ week: w.week, a: WER, b: "Stefan Beispiel", d: 1, ctxFuer: w.ctxFuer, stammdaten: w.sd, richter: richterBauen({ stand: w.stand, matrix: w.matrix }) })), nein = gesperrt(f, w);
      const x = r.seiten.find((y) => y.kommt === WER);
      if (tauschGeht(r) === nein) fehler.push({ ...f, gesperrt: nein, warum: r.seiten.map(tauschGrundText) }); else if (nein && !/SIPO|100/.test(tauschGrundText(x))) fehler.push({ ...f, stumm: tauschGrundText(x) });
    }
    expect(fehler.slice(0, 5), `${fehler.length} écarts`).toEqual([]);
  }, 120000);
  it(`Josan « Wer kann … » et sa phrase : ${AUSWAHL.length} combinaisons`, () => {
    const fehler = [];
    for (const f of AUSWAHL.filter((x) => !x.server)) {   // la liste du serveur : le Planungsassistent et la ville la lisent ; ici, la porte seule
      for (const melden of ["plus", ""]) {
        const w = west(f, { melden }), nein = gesperrt(f, w); w.week.blocks.splice(1);   // les autres restent libres ce jour-là
        if (!melden) w.sd.mitarbeiter = w.sd.mitarbeiter.slice(0, 1);   // « plus » : les autres ont leur titre, mais n'ont rien déclaré
        const a = frageStellen("Wer kann am 22.12.2026 von 8 bis 16 Uhr die SI machen?", { drole: "einsatzleiter", person: { name: "E L" } }, { data: { weeks: [w.week], stammdaten: w.sd }, ctxFuer: w.ctxFuer, verfuegbarGelesen: true }).antwort;
        const da = melden === "plus" ? a.vorschlag === WER : a.gesten.some((g) => g.id === "fragen" && g.person === WER);
        if (da === nein) fehler.push({ ...f, melden, gesperrt: nein, a: a.vorschlag, l: a.personen.map((x) => [x.name, x.situation]) });
      }
    }
    expect(fehler.slice(0, 5), `${fehler.length} écarts`).toEqual([]);
  }, 120000);
  it("« Frei geworden » : offert sans titre, sauf gesperrt ; clé éteinte, la liste d'hier", () => {
    const poste = (regel, jeNachRegler) => { const w = west({ regel, piece: "keine", titel: "fehlt" }), b = structuredClone(w.week.blocks[0]); b.titles[1] = "Storno Ort"; b.days[1] = { uhrzeit: "08:00-16:00", status: "Storniert" }; b.pers = [{ perDay: b.pers[0].perDay.map((z, d) => (d === 1 ? { funktion: "100 SI", gemeldet: WER, maId: "ma1", abgerechnet: "" } : {})) }];
      w.week.blocks.push(b); return freiGeworden({ week: w.week, ctxFuer: w.ctxFuer, jeNachRegler }).personen.find((x) => x.name === WER).vorschlaege.map((v) => v.funktion); };
    expect(poste("nur_abgelaufen", true)).toContain("100 SI"); expect(poste("nur_abgelaufen", false)).not.toContain("100 SI"); expect(poste("auch_fehlend", true)).not.toContain("100 SI");
  });
  it("clé éteinte : Josan et le brouillon d'hier, sans rien de plus", () => {
    const f = { regel: "nur_abgelaufen", piece: "keine", titel: "fehlt", aus: true }, w = west(f);
    const z = wochenVorschlag({ week: w.week, ctxFuer: w.ctxFuer, tage: [1], kaesten: [0], ausgeschlossen: w.namen.filter((n) => n !== WER) }).zeilen.find((x) => x.funktion === "100 SI");
    expect(z.vorschlag).toBeNull(); expect(z.uebergangen).toEqual([{ name: WER, grund: "nachweis" }]); expect(Object.keys(z)).not.toContain("gesperrtePersonen");
  });
  it("une collègue malade dans l'équipe ne rend pas les autres « nicht möglich »", () => {
    const w = west({ regel: "nur_abgelaufen", piece: "gueltig", titel: "gueltig" }), krank = [{ id: "a1", typ: "krank", mitarbeiterId: "ma2", von: "2026-12-21", bis: "2026-12-25", status: "genehmigt" }];
    w.week.blocks[0].pers[1].perDay[1] = { funktion: "150 SA", gemeldet: "Stefan Beispiel", maId: "ma2", abgerechnet: "" }; w.stand.antraege = krank;
    const z = wochenVorschlag({ week: w.week, ctxFuer: w.ctxFuer, richter: richterBauen({ stand: w.stand, matrix: w.matrix }), tage: [1], kaesten: [0], ausgeschlossen: w.namen.filter((n) => n !== WER) }).zeilen[0];
    expect(z.vorschlag, JSON.stringify(z.uebergangen)).toBe(WER);
  });
});
