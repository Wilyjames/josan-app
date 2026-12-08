// ============================================================
//  R3.5.1 · L-B1-neu (28.10.2026) — LE LN PASSE TOUJOURS, LE LOHN CLOS
//  RESTE CLOS.
//
//  Inhaber-Entscheid 28.10 11:40Z (Wortlaut, PR #19, commentaire
//  6468028693) : « on doit toujours pouvoir envoyer les Leistungsnachweise à
//  tout moment … mais un Lohn fermé est fermé ».
//
//  REMPLACE la bank `r351-lb1-kein-ln-in-den-geschlossenen-monat.test.js`
//  (f79a0d50f), retirée le 28.10.2026 : elle exigeait le bouton « hochladen »
//  FERMÉ et `upLn` qui REFUSE dans un mois clos — c'est exactement ce que le
//  Inhaber-Entscheid 28.10 11:40Z annule. Ses clauses encore justes vivent
//  ici : même autorité (`abschlussRepository.istGeschlossen`), une ignorance
//  ne marque rien, une remise d'un mois clos reste visible avec son mot.
//
//  MESURÉ (retest 3.5, m01, KW 40, 01.10.26, octobre clos) :
//    · base 6553202c3 — le LN se dépose, puis `akzeptieren` refuse (« Der
//      Monat 2026-10 ist geschlossen. ») : le LN reste PENDU ;
//    · f79a0d50f — le dépôt est fermé au bouton, et `akzeptieren` refuse
//      toujours.
//  ATTENDU : déposé (Sakra, Mitarbeiter, LN-Management) ET accepté ; le
//  Lohnmonat clos ne change pas d'un octet ; le LN dit « Lohnmonat 10/2026
//  geschlossen — keine Lohnwirkung » (pas d'erreur, pas de « Danke! » muet).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { ABSCHLUSS_KEY } from "../../abschluss/repository.js";
import { BUERO_KEY } from "../../lohn/buero.js";
import { lnManagementRepository } from "../managementRepository.js";
import { lnRepository, LN_KEY } from "../repository.js";
import { lnLohnWirkungText, lnLohnMonatZu, ersterZuMonat } from "../lnMonatSperre.js";
import { quelle } from "../../../__tests__/_quelle.js";   // T36 MaPlan (train 36) : App.jsx + écrans sortis (src/__tests__/_quelle.js)

const APP = quelle();
import { lmvQuelle } from "./_ln-struktur-a.js";   // M9 (03.12) LN-STRUKTUR A : le source de l'écran = la vue + ses deux cartes (EintragKarte, BoxKarte), mêmes motifs
const LNM = lmvQuelle();

// KW 40/2026 : lundi 28.09 → dimanche 04.10 ; jour 3 = jeudi 01.10.2026.
const TAG = "28.09-04.10.26";
const KEY = `${TAG}|0|3`;
const PDF = { name: "LN-KW40.pdf", data: "data:application/pdf;base64,JVBERi0xLjQK" };

// Le Lohn d'octobre, clos, avec sa photo : c'est lui qui ne doit pas bouger.
const LOHN_KEYS = [ABSCHLUSS_KEY, BUERO_KEY, "state:lohnfreigabe", "state:lohnkonfig",
  "state:lohnklaerung", "state:lohnsonderfall", "state:lohnkonditionen"];
const lohnFoto = () => JSON.stringify(Object.keys(MEM)
  .filter((k) => LOHN_KEYS.includes(k) || /lohn|buero|abschluss/i.test(k)).sort()
  .map((k) => [k, MEM[k]]));

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur(null);
  MEM[ABSCHLUSS_KEY] = { "2026-10": { monat: "2026-10", status: "geschlossen",
    geschlossen_am: "2026-11-03T08:00:00.000Z", akteur: "Lohn",
    schnappschuss: { personen: [{ maId: "m01", brutto: "2412.50", stunden: 160 }] } } };
  MEM[BUERO_KEY] = [{ id: "b1", maId: "m01", datum: "2026-10-01", stunden: 8,
    geprueft: { von: "Lohnbüro", ts: "2026-10-31T10:00:00.000Z" } }];
  MEM["state:lohnfreigabe"] = { "2026-10": { m01: { frei: true } } };
  MEM["file:f-m01"] = PDF;
});

describe("R3.5.1 · L-B1-neu — le LN se dépose et s'accepte dans un mois clos, le Lohn ne bouge pas", () => {
  it("la phrase : « Lohnmonat MM/JJJJ geschlossen — keine Lohnwirkung »", () => {
    expect(lnLohnWirkungText("2026-10")).toBe("Lohnmonat 10/2026 geschlossen — keine Lohnwirkung");
    expect(lnLohnWirkungText("2026-1")).toBe("Lohnmonat 01/2026 geschlossen — keine Lohnwirkung");
    expect(lnLohnWirkungText("")).toBe("");
    expect(lnLohnWirkungText("kaputt")).toBe("");
  });

  it("même autorité que la clôture, et une ignorance ne marque rien", async () => {
    expect(await lnLohnMonatZu(["2026-09", "2026-10"])).toBe("2026-10");
    expect(await lnLohnMonatZu(["2026-09"])).toBe("");
    expect(await lnLohnMonatZu([null])).toBe("");
    expect(ersterZuMonat(["2026-10"], {})).toBe("");
    expect(ersterZuMonat(["2026-10"], { "2026-10": true })).toBe("2026-10");
  });

  it("Sakra : déposé → accepté, ni refus ni pendu ; Lohn d'octobre bytegleich", async () => {
    const vorher = lohnFoto();
    const ein = await lnRepository.einreichen({ key: KEY, fileId: "f-m01", fname: PDF.name,
      wer: "m01", quelle: "sakra", baustelle: "KL Nord" });
    expect(MEM[LN_KEY][KEY].st).toBe("hochgeladen");
    expect(ein.lohnMonatZu).toBe("2026-10");

    const r = await lnManagementRepository.akzeptieren({ key: KEY, rec: MEM[LN_KEY][KEY],
      akteur: "LN-Management", baustelle: "KL Nord", wer: "m01", monat: "2026-10" });
    expect(MEM[LN_KEY][KEY].st, "le LN n'est plus pendu").toBe("geprueft");
    expect(MEM[LN_KEY][KEY].fileId).toBe("f-m01");
    expect(r.lohnMonatZu).toBe("2026-10");

    expect(lohnFoto(), "un Lohn fermé est fermé").toBe(vorher);
    expect(MEM[ABSCHLUSS_KEY]["2026-10"].status).toBe("geschlossen");

    // Le Verlauf NOTE le mois clos (erlauben, aber verfolgen — règle EXT-05b).
    const v = await verlaufListe();
    const akz = v.find((e) => e.aktion === "ln_akzeptiert" && e.ref === KEY);
    expect(akz && akz.details && akz.details.nachAbschluss).toBe("2026-10");
    expect(akz.details.vermerk).toBe("Lohnmonat 10/2026 geschlossen — keine Lohnwirkung");
    const ein1 = v.find((e) => e.aktion === "ln_eingereicht" && e.ref === KEY);
    expect(ein1 && ein1.details && ein1.details.nachAbschluss).toBe("2026-10");
  });

  it("LN-Management : dépôt propre, Zeitraum, « erhalten », refus — tous passent, Lohn bytegleich", async () => {
    const vorher = lohnFoto();
    const up = await lnManagementRepository.lnHochladen({ key: KEY, fileId: "f-m01",
      fname: PDF.name, akteur: "LN-Management", baustelle: "KL Nord", monat: "2026-10" });
    expect(up.lohnMonatZu).toBe("2026-10");
    const box = await lnManagementRepository.boxAkzeptieren({ tag: TAG, bi: 0,
      von: "2026-10-01", bis: "2026-10-01", vonD: 3, bisD: 3, tage: [3],
      baustelle: "KL Nord", akteur: "LN-Management", monat: "2026-10" });
    expect(MEM[LN_KEY][`${TAG}|0|box`].bestaetigt).toBe(true);
    expect(box.lohnMonatZu).toBe("2026-10");
    const man = await lnManagementRepository.boxManuellZuordnen({ tag: TAG, bi: 1,
      von: "2026-10-01", bis: "2026-10-02", vonD: 3, bisD: 4, tage: [3, 4],
      baustelle: "KL Süd", akteur: "LN-Management", monat: "2026-10" });
    expect(man.lohnMonatZu).toBe("2026-10");
    const alle = await lnManagementRepository.zeitraumAlleZuordnen({ tag: TAG,
      von: "2026-10-01", bis: "2026-10-02", boxRecs: [{ key: `${TAG}|2|box`,
        rec: { typ: "manuell", bestaetigt: true, von: "2026-10-01", bis: "2026-10-02" } }],
      baustellen: ["KL West"], anzahlTage: 2, akteur: "LN-Management" });
    expect(alle.lohnMonatZu).toBe("2026-10");
    const erh = await lnManagementRepository.alsErhalten({ key: `${TAG}|3|3`, rec: null,
      akteur: "LN-Management", baustelle: "KL Ost", wer: "m02" });
    expect(MEM[LN_KEY][`${TAG}|3|3`].st).toBe("whatsapp");
    expect(erh.lohnMonatZu).toBe("2026-10");
    MEM[LN_KEY][`${TAG}|4|3`] = { st: "hochgeladen", fileId: "f-m01", wer: "m03" };
    const abl = await lnManagementRepository.ablehnen({ key: `${TAG}|4|3`,
      rec: MEM[LN_KEY][`${TAG}|4|3`], grundId: "unleserlich", note: "", akteur: "LN-Management",
      baustelle: "KL Ost", wer: "m03", datum: "2026-10-01" });
    expect(MEM[LN_KEY][`${TAG}|4|3`].st).toBe("abgelehnt");
    expect(abl.lohnMonatZu).toBe("2026-10");
    expect(lohnFoto(), "un Lohn fermé est fermé").toBe(vorher);
  });

  it("un mois ouvert ne porte aucune note", async () => {
    MEM[ABSCHLUSS_KEY] = {};
    const r = await lnManagementRepository.alsErhalten({ key: KEY, rec: null,
      akteur: "LN-Management", baustelle: "KL", wer: "m01" });
    expect(r.lohnMonatZu).toBe(null);
    const v = await verlaufListe();
    const e = v.find((x) => x.aktion === "ln_erhalten");
    expect(e.details.nachAbschluss).toBeUndefined();
  });
});

/** Le corps de `upLn` (de sa déclaration à `setLnForm(null);};`). */
function upLn() {
  const a = APP.indexOf("const upLn=async(ev)=>{");
  if (a < 0) return "";
  return APP.slice(a, APP.indexOf("setLnForm(null);};", a));
}
/** Le bouton « hochladen » de la carte du Mitarbeiter (« digital erfasst ✓ » est retiré : M3 08.12, ordre de la propriétaire). */
function maKnoepfe() {
  const i = APP.indexOf("setLnForm({block:e.block,baustelle:e.baustelle,anr,von:iso,bis:iso});");
  if (i < 0) return "";
  return APP.slice(APP.lastIndexOf("<button", i), APP.indexOf("{tt(\"hochladen\")}</button>", i));
}

// App.jsx ne se monte pas ici : la mesure lit la source, comme S158-4 et
// EXT-02b L4 pour les gestes voisins.
describe("R3.5.1 · L-B1-neu — la carte du Mitarbeiter dépose toujours, et le dit", () => {
  it("`upLn` ne refuse pas un mois clos : il demande, écrit, puis dit « keine Lohnwirkung »", () => {
    const k = upLn();
    expect(k).not.toBe("");
    const frage = k.indexOf("ersterGesperrterMonat(");
    expect(frage, "le mois est demandé (même autorité)").toBeGreaterThan(-1);
    expect(k.slice(frage, frage + 220)).toContain("abschlussRepository.istGeschlossen");
    // pas de sortie entre la question et l'écriture du fichier
    const zwischen = k.slice(frage, k.indexOf("saveFile("));
    expect(zwischen, "aucun refus entre la question et saveFile").not.toMatch(/if\(lnZuM\)|return toast/);
    expect(k).toMatch(/toast\(lnZuM\?`\$\{tt\("LN hochgeladen"\)\} · \$\{tt\(lnLohnWirkungText\(lnZuM\)\)\}`:tt\("LN hochgeladen — Danke!"\)\)/);
  });

  it("« hochladen » n'est jamais fermé par le mois clos ; « digital erfasst » n'existe plus (M3 08.12)", () => {
    const k = maKnoepfe();
    expect(k).not.toBe("");
    expect(k).not.toMatch(/lnZuGrund\?\{disabled:true/);
    expect(k).not.toContain("Monat abgeschlossen: keine Änderung mehr möglich.");
    expect(APP).not.toContain("{tt(\"digital erfasst ✓\")}</button>");
  });

  it("le LN d'un mois clos porte le mot, chez le Mitarbeiter et sur la tafel (lnb/lohn)", () => {
    expect(APP).toMatch(/const lnZuGrund=[^;]*lnMonatZu\[monthKey\(dd\)\]===true\?lnLohnWirkungText\(monthKey\(dd\)\)/);
    expect(APP).toContain('{lnZuGrund&&<span className="fns" data-anker="ma-ln-monat-zu"');
    expect(LNM).toContain('data-anker="lnb-box-monat-zu"');
    expect(LNM).toContain("lnLohnWirkungText(ersterZuMonat(");
    expect(APP).not.toContain("lnMonatSperrGrund");
    expect(LNM).not.toContain("lnMonatSperrGrund");
  });
});
