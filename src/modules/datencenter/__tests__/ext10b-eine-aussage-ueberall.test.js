// ============================================================
//  EXT-10b · 28.10.2026 — « PLANBAR / GESPERRT / FRIST » : UNE SEULE
//  AFFIRMATION, QUEL QUE SOIT L'ÉCRAN.
//
//  Écran-test S6 (R3.4) : « Dokumente & Befähigungen » disait un homme
//  planbar pendant que le cockpit ou le plan le fermait, ou l'inverse. On
//  mesure ici, sur le monde VT2609, chaque lecteur contre la porte du plan
//  (`darfEingeplantWerden` → `maPlanbar`), pour chaque Mitarbeiter et chaque
//  fonction du catalogue, à une même date :
//   · la matrice (ligne EXT-10, `angefragteSperren`) ;
//   · le radar « Wer ist nicht planbar », la pastille de la matrice, le
//     cockpit GF et le Teamleiter (`nichtPlanbar`, fonctions INSCRITES) ;
//   · le dossier du Mitarbeiter (`funktionsLage`) ;
//   · la couverture du cockpit (« Pflicht vor Einsatz », `personenDeckungsLage`).
//
//  CE QUE LA MESURE A TROUVÉ, ET CE QUI EST CORRIGÉ (deckungLage.js) :
//   ② une cellule à DEUX fonctions : la porte exige les pièces des deux
//     (décision de le propriétaire, 17.09), la couverture ne lisait que la première ;
//   ③ une cellule SANS fonction : la porte juge les fonctions inscrites, la
//     couverture ne jugeait que les Pflicht.
//  Rouges sans `einsatzFunktionen`.
//
//  ⑤ UNE PIÈCE PRÉSENTE MAIS NON CONTRÔLÉE (28.10.2026, ordre Koordinator
//  « ein Grund, ein Fall », PR #21 03:49Z ; Verweisziel par ENTSCHEID 2 du
//  LEITSTAND, PR #20 04:50Z). La porte la refuse. La couverture n'ouvre pas
//  de cas « Pflicht vor Einsatz » pour elle (pas de doublon), MAIS le
//  dossier disait « gedeckt » : la personne doit y paraître NON
//  einsatzbereit, « Prüfung offen », avec renvoi vers le cas qui la nomme
//  (`ma_nicht_planbar` — et non `kontrolle_offen`, qui est la règle des
//  Baustellenkontrollen, sans producteur). Rouge sans `pruefungOffen`.
//  Jusqu'au 28.10 (a6742c9a), ① et ③ exceptaient ce cas et ⑤ fixait le
//  silence de la couverture ; ils le mesurent désormais (« nicht
//  einsatzbereit » = un cas bloquant OU une pièce en attente de contrôle).
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { weltBauen, DATENSATZ, AKTEURE, stammdatenLesenNorm } from "../../../__tests__/vt2609/welt/welt.js";
import { verwaltungRepository } from "../../verwaltung/repository.js";
import { FUNKTIONS_KATALOG } from "../../../lib/funktionen.js";
import { darfEingeplantWerden, SPERRE } from "../../einsatzsteuerung/logic.js";
import { nichtPlanbar, funktionsLage, funktionenVon } from "../../verwaltung/logic.js";
import { angefragteSperren } from "../../verwaltung/angefragteSperren.js";
import { personenDeckungsLage, pflichtVorEinsatzAusLage, radarAusLage, PRUEFUNG_OFFEN_REGEL } from "../deckungLage.js";
import { dossiersAus } from "../blicke.js";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import DatencenterDossiers from "../components/DatencenterDossiers.jsx";

const UEBUNG = "SIM5 Übung";            // exigé pour 100 SI, personne ne l'a (sous auch_fehlend : fehlt)
const HIB = "Prüfungsschein HIB X";     // exigé pour 375 HIB : m02 périmé, m09 non contrôlé
const JETZT = new Date(2026, 10, 20);
const D = new Date(2026, 11, 10);       // jeudi de la semaine du 07.12 ; m06 et m12 ont un Pflicht échu
const D_ISO = "2026-12-10";
let vw, sd, MA, ctx;

beforeAll(async () => {
  vi.useFakeTimers({ now: JETZT, toFake: ["Date"] });
  await weltBauen();
  for (const [name, fn] of [[UEBUNG, "100 SI"], [HIB, "375 HIB"]])
    await verwaltungRepository.dokumentTypSpeichern({ name, kategorie: "sonstiges", pflicht: false,
      voraussetzungFuerFunktionen: [fn], akteur: AKTEURE.verwaltung.name });
  vw = await verwaltungRepository.uebersicht();
  const hib = vw.dokumentTypen.find((t) => t.name === HIB);
  for (const m of DATENSATZ.mitarbeiter.filter((x) => x.funktionen.includes("375 HIB"))) {
    const st = m.id === "m02" ? { ablaufAm: "2026-12-01", pruefung: { status: "geprueft", wer: AKTEURE.verwaltung.name } }
      : m.id === "m09" ? { ablaufAm: "2027-12-31", pruefung: { status: "ungeprueft" } }
      : { ablaufAm: "2027-12-31", pruefung: { status: "geprueft", wer: AKTEURE.verwaltung.name } };
    await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: m.id, typId: hib.id, ausgestelltAm: "2026-01-01",
      fname: `${m.id}-hib.pdf`, ...st });
  }
  vw = await verwaltungRepository.uebersicht();
  sd = await stammdatenLesenNorm();
  MA = DATENSATZ.mitarbeiter.map((m) => ({ id: m.id, name: m.name, funktionen: [...m.funktionen] }));
  ctx = { maDokumente: vw.maDokumente, dokumentTypen: vw.dokumentTypen, stammdaten: sd };
}, 120000);
afterAll(() => vi.useRealTimers());

/** Une semaine du 07.12 où `name` tient UNE cellule, le jeudi. */
const woche = (name, funktion, zweitfunktion = "") => ({ tag: "07.12-13.12.26", monday: "2026-12-07T00:00:00.000Z",
  blocks: [{ titles: Array(7).fill("B01"),
    days: Array(7).fill(null).map(() => ({ uhrzeit: "22:00 - 06:00", kunde: "K", anr: "" })),
    pers: [{ perDay: Array(7).fill(null).map((_, d) => (d === 3
      ? { funktion, zweitfunktion, gemeldet: name, abgerechnet: "", auto: "" }
      : { funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }], mat: [] }] });
const lageVon = (w) => personenDeckungsLage({ verwaltung: vw, mitarbeiter: MA, weeks: [w], stammdaten: sd, jetzt: JETZT, horizontTage: 60 });
/** « nicht einsatzbereit » selon la couverture : un cas bloquant, ou une pièce en attente de contrôle (⑤). */
const cockpitSperrt = (w) => { const l = lageVon(w);
  return (l.faelle || []).some((f) => f.blockierend) || (l.pruefungOffen || []).length > 0; };
const tor = (m, funktion, zweitfunktion = "") => darfEingeplantWerden(m, { datum: D, funktion, zweitfunktion }, ctx);
const planSperrt = (t) => t.gruende.some((g) => g.code === SPERRE.DOKUMENT);
/** La porte ferme-t-elle SEULEMENT sur des pièces non contrôlées (cas ⑤) ? */
const nurUngeprueft = (t) => t.gruende.filter((g) => g.code === SPERRE.DOKUMENT).every((g) => g.pruef && !g.fehlt && !g.ablaufAm);
const kuerzel = (code) => FUNKTIONS_KATALOG.find((f) => f.code === code).kuerzel;
const docsVon = (id) => vw.maDokumente.filter((d) => d.mitarbeiterId === id && !d.deletedAt);

describe("EXT-10b · une seule affirmation, je Mitarbeiter × Funktion", () => {
  it("① matrice, radar, cockpit, Teamleiter, dossier, couverture = la porte du plan", () => {
    const radar = new Map(nichtPlanbar(MA, vw.maDokumente, vw.dokumentTypen, vw.maFunktionen, D, sd).map((x) => [x.id, x]));
    const abw = [];
    let zellen = 0, gesperrt = 0;
    for (const m of MA) {
      const matrix = angefragteSperren(docsVon(m.id), vw.dokumentTypen, D, sd);
      const fn = funktionenVon(m, vw.maFunktionen);
      const profil = new Map(funktionsLage(docsVon(m.id), vw.dokumentTypen, fn, D, sd).map((x) => [x.funktion, x]));
      for (const { code } of FUNKTIONS_KATALOG) {
        zellen++;
        const t = tor(m, code);
        const P = planSperrt(t);
        if (P) gesperrt++;
        const sagt = { matrix: matrix.funktionen.includes(code) };
        sagt.cockpit = cockpitSperrt(woche(m.name, `${code} ${kuerzel(code)}`));
        if (fn.some((f) => String(f).startsWith(code))) {
          const r = radar.get(m.id);
          sagt.radar = !!r && (r.alleFunktionen || r.gesperrteFunktionen.includes(code));
          sagt.profil = !profil.get(code).planbar;
        }
        for (const [wer, w] of Object.entries(sagt)) if (w !== P) abw.push(`${m.id} ${code} plan=${P} ${wer}=${w}`);
      }
    }
    expect(abw).toEqual([]);
    expect(zellen).toBe(MA.length * FUNKTIONS_KATALOG.length);
    expect(gesperrt, "le monde ferme vraiment des cellules (100 SI partout, HIB, Pflicht échus)").toBeGreaterThan(MA.length);
  });

  it("② une cellule à deux fonctions : la couverture exige aussi les pièces de la seconde", () => {
    const m01 = MA.find((m) => m.id === "m01");
    expect(planSperrt(tor(m01, "150", "100")), "la porte : SIM5 fehlt pour la seconde fonction").toBe(true);
    expect(planSperrt(tor(m01, "150")), "seule, la première est libre").toBe(false);
    expect(cockpitSperrt(woche(m01.name, "150 SA", "100 SI"))).toBe(true);
    expect(cockpitSperrt(woche(m01.name, "150 SA"))).toBe(false);
  });

  it("③ une cellule sans fonction : la couverture juge les fonctions inscrites, comme la porte", () => {
    for (const m of MA) {
      const t = tor(m, "");
      expect(cockpitSperrt(woche(m.name, "")), m.id).toBe(planSperrt(t));
    }
    expect(planSperrt(tor(MA.find((m) => m.id === "m01"), "")), "m01 est inscrit 100 SI").toBe(true);
  });

  it("④ la Frist est le premier Einsatz, l'échéance de la pièce voyage à part — et c'est celle de la porte", () => {
    // HOTFIX SPERRE 10.11.2026 — décision du propriétaire (le propriétaire), mot pour mot : « La fonction SAS et Bahnerder et
    // Helfer n'ont pas de Sperre sur le Bahnarzt et le Psycho. Donc, quand on va mettre la Sperre, ça ne doit pas être
    // un facteur bloquant pour ces trois fonctions-là. » Le Pflicht échu de m06 est de ceux-là : comme Helfer (200)
    // ni la porte ni la couverture ne le lèvent plus ; il se mesure donc comme BÜP (325), et le cas Helfer juste après.
    const m06 = MA.find((x) => x.id === "m06");
    const echuBuep = tor(m06, "325").gruende.filter((g) => g.code === SPERRE.DOKUMENT && g.ablaufAm);
    expect(echuBuep.map((g) => g.text).every((t) => /bahnarzt|psycholog/i.test(t)) && echuBuep.length > 0,
      "le décor : le Pflicht échu de m06 est le Bahnarzt ou la Psychologische Untersuchung").toBe(true);
    expect(echuBuep.every((g) => JSON.stringify(g.funktionen) === JSON.stringify(["325"])), "le motif nomme la fonction fermée").toBe(true);
    for (const [code, sigle] of [["200", "HELFER"], ["250", "BAE"], ["300", "SAS"]]) {
      expect(tor(m06, code).gruende.filter((g) => g.code === SPERRE.DOKUMENT && g.ablaufAm), `m06 comme ${sigle} : la porte ne voit plus de pièce échue`).toEqual([]);
      const pvFrei = pflichtVorEinsatzAusLage(lageVon(woche(m06.name, `${code} ${sigle}`)));
      for (const g of echuBuep) expect(pvFrei.find((x) => x.titel === g.text), `m06 comme ${sigle} · ${g.text} : aucun cas`).toBeFalsy();
    }
    for (const [id, code] of [["m02", "375"], ["m06", "325"], ["m12", "100"]]) {
      const m = MA.find((x) => x.id === id);
      const echu = tor(m, code).gruende.filter((g) => g.code === SPERRE.DOKUMENT && g.ablaufAm);
      expect(echu.length, `${id} : la porte voit une pièce échue`).toBeGreaterThan(0);
      const pv = pflichtVorEinsatzAusLage(lageVon(woche(m.name, `${code} ${kuerzel(code)}`)));
      for (const g of echu) {
        const fall = pv.find((x) => x.titel === g.text);
        expect(fall, `${id} · ${g.text}`).toBeTruthy();
        expect(fall.frist, "Frist = le jour de l'Einsatz").toBe(D_ISO);
        expect(fall.abgelaufenAm, "abgelaufenAm = l'échéance que la porte nomme").toBe(g.ablaufAm);
      }
    }
  });

  it("⑤ une pièce non contrôlée : aucun cas de plus, mais le dossier dit « nicht einsatzbereit · Prüfung offen » et renvoie au cas", () => {
    const m09 = MA.find((m) => m.id === "m09");
    const t = tor(m09, "375");
    expect(planSperrt(t) && nurUngeprueft(t), "la porte ferme, pour la seule raison du contrôle").toBe(true);
    expect(angefragteSperren(docsVon("m09"), vw.dokumentTypen, D, sd).funktionen).toContain("375");
    const lage = lageVon(woche(m09.name, "375 HIB"));
    expect(lage.faelle, "ein Grund, ein Fall : pas de cas « Pflicht vor Einsatz »").toEqual([]);
    expect(lage.pruefungOffen.map((f) => [f.maId, f.bezeichnung, f.verweis, f.ersteSchicht.tag]))
      .toEqual([["m09", HIB, PRUEFUNG_OFFEN_REGEL, D_ISO]]);
    expect(PRUEFUNG_OFFEN_REGEL).toBe("ma_nicht_planbar");
    // le radar du jour la compte (la Schicht est aujourd'hui pour lui)
    expect(radarAusLage({ ...lage, heute: D_ISO })).toBe(1);
    // L'ÉCRAN : la cellule du dossier
    const dossiers = dossiersAus([], { zielName: () => m09.name, lage });
    const g = dossiers.gruppen.find((x) => x.id === "m09");
    expect(g.deckung).toEqual([]);
    expect(g.pruefungOffen[0].verweis.regel).toBe("ma_nicht_planbar");
    const html = renderToStaticMarkup(createElement(DatencenterDossiers, { dossiers, onFiche: () => {} }));
    expect(html).not.toMatch(/>gedeckt</);
    expect(html).toContain("nicht einsatzbereit · Prüfung offen: 1");
    expect(html).toContain("Mitarbeiter nicht planbar — Nachweis fehlt, abgelaufen oder nicht kontrolliert");
    expect(html).toMatch(/wchip red/);
  });

  it("⑤bis une pièce en attente de contrôle n'apparaît que là où la porte ferme pour cela", () => {
    for (const m of MA) for (const { code } of FUNKTIONS_KATALOG) {
      const t = tor(m, code);
      const offen = lageVon(woche(m.name, `${code} ${kuerzel(code)}`)).pruefungOffen.length > 0;
      const pruefGrund = t.gruende.some((g) => g.code === SPERRE.DOKUMENT && g.pruef && !g.fehlt && !g.ablaufAm);
      expect(offen, `${m.id} · ${code}`).toBe(pruefGrund);
    }
  });
});
