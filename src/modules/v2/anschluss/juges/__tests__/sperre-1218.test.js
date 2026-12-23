// V2-RACCORD LOT 4g — ordre de la Chefin (18.12) : « on ne propose pas SI ET SEULEMENT SI c'est gesperrt » selon les
// réglages de l'app. Banc par réglage : régime (nur_abgelaufen / auch_fehlend) × clé de couverture (AN/AUS) × case streng
// (plansperre.je_funktion) × Prüfung nach Änderung (AN/AUS) × AV-02 × plan.sperre_serveur (+ liste du serveur) × état de
// la pièce (absente, valable, périmée, non contrôlée, Bestand, Bestand rouvert) × titre au registre (valable, périmé, absent).
// Oracle = le verdict de l'app : `maPlanbar` (équivalence D01–D32 + empreinte de la source, banc dokumente-ohne-lohn) avec
// les réglages de `sd`, et, sous plan.sperre_serveur, `mitarbeiter.gesperrteFunktionen` (trg_60_planbar).
// Exigé : MA-05 écarté ⇔ gesperrt dans l'app ; sinon proposé (au plus avec une remarque), jamais « nicht möglich » par lui.
import { describe, it, expect, afterEach } from "vitest";
import { echteVerdikte } from "../../echt.js";
import { echtStand } from "../../__tests__/_echtWelt.js";
import { maPlanbarOhneLohn, RICHTER_OHNE_LOHN, serverGesperrt, sperrSchalterStand, pruefungDeckt } from "../index.js";
import { personenLesen } from "../../../personal/lesen/personenLesen.js";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { DOKUMENT_FAELLE } from "./_dokumente-faelle.js";

const TZ = process.env.TZ || "UTC";
afterEach(() => schalterLeserSetzen(null));

const DONNERSTAG = "2026-12-17";
const mittag = (iso) => { const [y, m, d] = iso.split("-").map(Number); return new Date(y, m - 1, d, 12); };
const TYP = { id: "t-sipo", name: "Prüfung SIPO", kategorie: "qualifikation", voraussetzungFuerFunktionen: ["100"], fehltSperrtFuerFunktionen: ["100"] };
const DOK = (x) => ({ id: "d5", mitarbeiterId: "e05", typId: "t-sipo", ablaufAm: "2027-06-30", pruefung: { status: "geprueft" }, createdAt: "2026-10-01T10:00:00Z", ...x });
const PIECE = {
  keine: [],
  gueltig: [DOK()],
  abgelaufen: [DOK({ ablaufAm: "2026-12-01" })],
  ungeprueft: [DOK({ pruefung: null, createdAt: "2026-09-01T10:00:00Z" })],
  bestand: [DOK({ pruefung: null, createdAt: "2026-07-01T10:00:00Z" })],
  bestandOffen: [DOK({ pruefung: null, createdAt: "2026-07-01T10:00:00Z", pruefungOffenSeit: "2026-12-01T10:00:00Z" })],
  bestandErneuert: [DOK({ pruefung: null, createdAt: "2026-07-01T10:00:00Z", erneuertOhnePruefungAm: "2026-11-01T10:00:00Z" })],
};
const TITEL = { gueltig: "2027-06-30", abgelaufen: "2026-12-01", fehlt: null };

const AUSGESCHLOSSEN = /MA-05 steht im Plan auf 100, ist aber nicht mehr zulässig/;
function west(fall) {
  const s = echtStand();
  s.qualis = fall.titel === "fehlt" ? s.qualis.filter((q) => q.maId !== "e05") : s.qualis.map((q) => (q.maId === "e05" ? { ...q, ablauf: TITEL[fall.titel] } : q));
  s.sd = { ...s.sd, dokumentRegel: fall.regel, mitarbeiter: s.sd.mitarbeiter.map((m) => (m.id === "e05" && fall.liste ? { ...m, gesperrteFunktionen: ["100"] } : m)) };
  s.dokumentTypen = [TYP];
  s.maDokumente = PIECE[fall.piece].map((d) => ({ ...d }));
  return { s, w: echteVerdikte(s, { heute: "2026-12-15" }).find((x) => x.baustelle === "West") };
}
const karte = (f) => ({
  ...(f.abdeckung ? { "hotfix:abdeckung_1214": "an" } : {}),
  ...(f.streng ? { "plansperre.je_funktion": "ein" } : {}),
  ...(f.nachAenderung ? { "verwaltung:pruefung_nach_aenderung": "an" } : {}),
  ...(f.av02 ? { "verwaltung:av02_bestandsschutz_erneuerung": "ein" } : {}),
  ...(f.server ? { "plan.sperre_serveur": "ein" } : {}),
});
const appGesperrt = (f, s) => {
  const ma = s.sd.mitarbeiter.find((m) => m.id === "e05");
  const u = maPlanbarOhneLohn(s.maDokumente, s.dokumentTypen, ["100"], mittag(DONNERSTAG), s.sd, { maId: "e05" });
  return !u.planbar || (f.server && serverGesperrt(ma, "100"));
};

const FAELLE = [];
for (const regel of ["nur_abgelaufen", "auch_fehlend"]) for (const abdeckung of [false, true]) for (const streng of [false, true])
  for (const nachAenderung of [false, true]) for (const av02 of [false, true]) for (const [server, liste] of [[false, false], [false, true], [true, false], [true, true]])
    for (const piece of Object.keys(PIECE)) for (const titel of Object.keys(TITEL))
      FAELLE.push({ regel, abdeckung, streng, nachAenderung, av02, server, liste, piece, titel });

describe("① par réglage : MA-05 écarté ⇔ gesperrt dans l'app", () => {
  it(`${FAELLE.length} combinaisons`, () => {
    const zaehler = { gesperrt: 0, vorgeschlagen: 0 };
    const fehler = [];
    for (const f of FAELLE) {
      schalterLeserSetzen(() => karte(f));
      const { s, w } = west(f);
      const soll = appGesperrt(f, s);
      const ist = AUSGESCHLOSSEN.test(w.gruende.join(" "));
      zaehler[soll ? "gesperrt" : "vorgeschlagen"]++;
      if (ist !== soll) fehler.push({ ...f, soll, ist });
      // non gesperrt : jamais « nicht möglich » (SAKRA MA-06 valable), au plus « zu bestätigen » avec la remarque
      if (!soll) {
        expect(w.zustand === "nicht_moeglich").toBe(false);
        const deckt = f.abdeckung && pruefungDeckt(s.maDokumente, s.dokumentTypen, "100", DONNERSTAG);   // la Prüfung vaut le titre (clé AN)
        if (f.titel === "abgelaufen" && !deckt) expect(w.gruende.join(" ")).toMatch(/Nachweis für 100 abgelaufen – laut App nicht gesperrt/);
        if (f.titel === "fehlt" && !f.abdeckung) expect(w.gruende.join(" ")).toMatch(/kein Nachweis für 100 erfasst – laut App nicht gesperrt/);
      }
    }
    expect(fehler.slice(0, 5)).toEqual([]);
    // les deux côtés sont réellement exercés
    expect(zaehler.gesperrt).toBeGreaterThan(200);
    expect(zaehler.vorgeschlagen).toBeGreaterThan(200);
  }, 60000);   // C2 22.12 : 2688 cas (≈ 6 s au repos) ; sous la charge d'une suite complète, > 20 s
  it("cas lisibles : titre périmé, aucun blocage dans l'app → proposé ; pièce périmée au dossier → écarté", () => {
    const basis = { regel: "nur_abgelaufen", abdeckung: true, streng: false, nachAenderung: false, av02: false, server: false, liste: false };
    schalterLeserSetzen(() => karte(basis));
    expect(AUSGESCHLOSSEN.test(west({ ...basis, piece: "keine", titel: "abgelaufen" }).w.gruende.join(" "))).toBe(false);
    expect(AUSGESCHLOSSEN.test(west({ ...basis, piece: "abgelaufen", titel: "gueltig" }).w.gruende.join(" "))).toBe(true);
    // régime auch_fehlend : la pièce absente ferme
    expect(AUSGESCHLOSSEN.test(west({ ...basis, regel: "auch_fehlend", piece: "keine", titel: "gueltig" }).w.gruende.join(" "))).toBe(true);
    // pièce non contrôlée : bloque (règle de l'app) ; Bestand d'avant le Stichtag : vaut contrôlée
    expect(AUSGESCHLOSSEN.test(west({ ...basis, piece: "ungeprueft", titel: "gueltig" }).w.gruende.join(" "))).toBe(true);
    expect(AUSGESCHLOSSEN.test(west({ ...basis, piece: "bestand", titel: "gueltig" }).w.gruende.join(" "))).toBe(false);
  });
  it("plan.sperre_serveur : la liste du serveur ferme seulement sous la clé", () => {
    const f = { regel: "nur_abgelaufen", abdeckung: true, streng: false, nachAenderung: false, av02: false, liste: true, piece: "gueltig", titel: "gueltig" };
    schalterLeserSetzen(() => karte({ ...f, server: false }));
    expect(AUSGESCHLOSSEN.test(west({ ...f, server: false }).w.gruende.join(" "))).toBe(false);
    schalterLeserSetzen(() => karte({ ...f, server: true }));
    expect(AUSGESCHLOSSEN.test(west({ ...f, server: true }).w.gruende.join(" "))).toBe(true);
  });
  it("la clé du calcul mémorisé suit les clés de la Plansperre", () => {
    schalterLeserSetzen(() => ({}));
    const a = sperrSchalterStand();
    schalterLeserSetzen(() => ({ "plan.sperre_serveur": "ein" }));
    expect(sperrSchalterStand()).not.toBe(a);
    const f = { regel: "nur_abgelaufen", abdeckung: false, streng: false, nachAenderung: false, av02: false, liste: true, piece: "gueltig", titel: "gueltig" };
    const { s } = west({ ...f, server: true });
    schalterLeserSetzen(() => ({}));
    const aus = echteVerdikte(s, { heute: "2026-12-15" }).find((x) => x.baustelle === "West");
    schalterLeserSetzen(() => ({ "plan.sperre_serveur": "ein" }));
    const an = echteVerdikte(s, { heute: "2026-12-15" }).find((x) => x.baustelle === "West");
    expect(AUSGESCHLOSSEN.test(aus.gruende.join(" "))).toBe(false);
    expect(AUSGESCHLOSSEN.test(an.gruende.join(" "))).toBe(true);
  });
});

describe("② Abdeckung « offen » n'exclut jamais", () => {
  it("clé AN, rien au registre ni au dossier, régime nur_abgelaufen → offen → proposé, à confirmer", () => {
    const f = { regel: "nur_abgelaufen", abdeckung: true, streng: false, nachAenderung: false, av02: false, server: false, liste: false, piece: "keine", titel: "fehlt" };
    schalterLeserSetzen(() => karte(f));
    const { w } = west(f);
    expect(AUSGESCHLOSSEN.test(w.gruende.join(" "))).toBe(false);
    expect(w.zustand).toBe("zu_bestaetigen");
  });
});

describe("②b « kein Nachweis erfasst » ou « noch nicht geprüft » (S2, 23.12, josan:zwilling_eins_1223)", () => {
  const typen = [{ id: "t1", name: "BÜP", voraussetzungFuerFunktionen: ["325 BÜP"] }];
  const lage = (docs, an) => { schalterLeserSetzen(() => ({ "hotfix:abdeckung_1214": "an", ...(an ? { "josan:zwilling_eins_1223": "an" } : {}) }));
    return personenLesen({ mitarbeiter: [{ id: "e01", name: "Person MA-01" }], sd: null, qualis: [{ maId: "e99", name: "BÜP" }], antraege: [], schulungen: [], maDokumente: docs, dokumentTypen: typen, verf: {}, tage: ["2026-12-23"], funktionen: ["325"],
      richter: RICHTER_OHNE_LOHN, nurAppSperre: true, abdeckungAn: true }).ressourcen[0].eigenschaften.funktionen["325"]; };
  it("rien au dossier : proposable, avec « fehlt » ; une pièce pas contrôlée : « offen » seul ; clé éteinte : hier", () => {
    const leer = lage([], true); expect([leer.offen.length, leer.fehlt.length, leer.gesperrt.length]).toEqual([1, 1, 0]);
    const da = lage([{ id: "d", mitarbeiterId: "e01", typId: "t1", ablaufAm: "2030-01-01" }], true); expect(da.fehlt).toEqual([]);
    const aus = lage([], false); expect([aus.offen.length, aus.fehlt.length]).toEqual([1, 0]);
  });
});

describe("③ contre-épreuve D01–D31 (D32 sans fonction) : gesperrt dans la lecture V2 ⇔ planbar = false dans l'app", () => {
  // D32 (« aucune fonction demandée ») ne se pose pas à la lecture V2, qui juge toujours UNE fonction d'un poste
  for (const f of DOKUMENT_FAELLE.filter((x) => x.fn != null)) it(`${f.id} · ${f.warum}`, () => {
    const soll = typeof f.erwartet === "object" ? f.erwartet[TZ] : f.erwartet;
    const fn = Array.isArray(f.fn) ? f.fn : [f.fn];
    const ma = { id: "e01", name: "Person MA-01" };
    const { ressourcen } = personenLesen({
      mitarbeiter: [ma], sd: f.einst || null, qualis: [], antraege: [], schulungen: [], maDokumente: f.docs.map((d) => ({ mitarbeiterId: "e01", ...d })),
      dokumentTypen: f.typen, verf: { e01: { [f.tag]: "ja" } }, tage: [f.tag], funktionen: fn, richter: RICHTER_OHNE_LOHN, nurAppSperre: true,
    });
    const fk = ressourcen[0].eigenschaften.funktionen;
    if (fn.length === 1) {
      const e = fk[fn[0]];
      expect(e.gesperrt.length > 0).toBe(!soll);
      // non gesperrt : proposé (valable ou à confirmer), jamais absent
      if (soll) expect(e.gueltig.length + e.offen.length).toBeGreaterThan(0);
    } else {
      const einzeln = fn.map((c) => maPlanbarOhneLohn(f.docs, f.typen, [c], mittag(f.tag), f.einst || null, { maId: "e01" }).planbar);
      fn.forEach((c, i) => expect(fk[c].gesperrt.length > 0).toBe(!einzeln[i]));
    }
  });
});
