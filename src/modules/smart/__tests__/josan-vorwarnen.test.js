// ============================================================
//  JOSAN JA7 · VORWARNEN — banc (docs/PLAN-SMART-1112.md §5 JA7).
//
//  « Veilles et anomalies, auditKennzahlen et écarts ArbZG deviennent des
//  phrases de la bande et de la Lage du profil qui doit agir, avec « Woher? ».
//  Fin : chaque anomalie de banc donne exactement une phrase chez le bon
//  profil ; auditKennzahlen lu par au moins 1 écran. »
//
//  16 profils = les 15 de ALLE_PROFILE + le Mitarbeiter (« ma »).
//  Interrupteur josan.vorwarnen : AUS = rien de neuf, au bit près.
//  LE MONDE EST INVENTÉ. AUCUNE ÉCRITURE, AUCUN RÉSEAU, AUCUN NAVIGATEUR
//  (renderToStaticMarkup seulement).
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import Lage from "../components/Lage.jsx";
import { lageFuer } from "../../../lib/smart/lage.js";
import { ALLE_PROFILE } from "../../../lib/roles.js";
import { wachenPruefen } from "../../../lib/assistent/veille.js";
import { setJosanSchalterLeser, JOSAN_SCHALTER } from "../../assistent/josanSchalter.js";

const JETZT = "2026-11-12T09:00:00.000Z";
const PROFILE_16 = [...ALLE_PROFILE, "ma"];

// Le module se charge à part : avant l'étape il n'existe pas, et le banc doit
// alors tomber sur une ASSERTION, pas sur une erreur d'import.
const lade = () => import("../vorwarnen.js").catch(() => null);

const EIN = () => setJosanSchalterLeser(() => ({ [JOSAN_SCHALTER.VORWARNEN]: "ein" }));
const AUS = () => setJosanSchalterLeser(() => ({}));
afterEach(() => setJosanSchalterLeser(null));

const reihe = (mass, werte, aus) => ({
  mass, darf: true,
  punkte: werte.map((w, i) => ({ titel: i === werte.length - 1 ? aus : `KW ${40 + i}`, wert: w, gemessen: true, quelle: "Wochenplan" })),
});

const QUELLEN = Object.freeze({
  reihen: [
    reihe("stunden", [40, 41, 39, 40, 42, 40, 78], "Muster A (erfunden) · KW 46"),
    reihe("abweichungen", [2, 3, 2, 3, 2, 3, 19], "Baustelle Nord (erfunden)"),
    reihe("kosten", [100, 104, 98, 101, 99, 102, 400], "Baustelle Süd (erfunden)"),
    reihe("stunden", [40, 40, 40]),                      // trop courte : aucune phrase
  ],
  wachen: wachenPruefen({
    wachen: [
      { id: "w1", stand: "offen", art: "ln_fehlt", text: "LN Baustelle Nord (erfunden)", profil: "lohn" },
      { id: "w2", stand: "offen", art: "tuev", text: "TÜV Fahrzeug X (erfunden)" },     // non lue : rien
    ],
    beobachtungen: { ln_fehlt: { gelesen: true, getroffen: true, text: "LN fehlt seit 3 Tagen" } },
    jetzt: JETZT,
  }),
  kennzahlen: {
    zeitraum: { von: "2026-10-01", bis: "2026-11-12" },
    quellen: {
      rueckstaende: [
        { id: "r1", art: "rueckgabe", faellig: "2026-11-01" },
        { id: "r2", art: "pflicht", faellig: "2026-11-05" },
        { id: "r3", art: "kontrolle", faellig: "2026-12-01" },
      ],
      risiken: [{ id: "k1", erkanntAm: "2026-11-10", faellig: "2026-11-07" }, { id: "k2", erkanntAm: "2026-11-01", faellig: "2026-11-20" }],
      nichtkonformitaeten: [{ id: "n1", erfasstAm: "2026-10-02", wirksamkeitGeprueftAm: "2026-10-20", wirksam: false }],
    },
  },
  arbzg: [
    { name: "Muster B (erfunden)", tag: "2026-11-11", pruefung: { urteil: "hinweis", befunde: [
      { regel: "tag_plafond", text: "Mehr als 10 Stunden an einem Tag", gemessen: 660, erlaubt: 600, urteil: "hinweis" }] } },
    { name: "Muster C (erfunden)", tag: "2026-11-11", pruefung: { urteil: "frei", befunde: [] } },
    { name: "Muster D (erfunden)", tag: "2026-11-11", pruefung: { urteil: "nicht_bewertet", befunde: [
      { regel: "messung", text: "Nicht gemessen", gemessen: null, erlaubt: null, urteil: "nicht_bewertet" }] } },
  ],
});

//  LA TABLE ATTENDUE : chaque fait du banc → les profils qui doivent agir.
const ERWARTET = Object.freeze({
  "ja7:anomalie:stunden:Muster A (erfunden) · KW 46": ["teamleiter", "einsatzleiter"],
  "ja7:anomalie:abweichungen:Baustelle Nord (erfunden)": ["qm"],
  "ja7:anomalie:kosten:Baustelle Süd (erfunden)": ["statistiker"],
  "ja7:wache:w1": ["lohn"],
  "ja7:kennzahl:rueckstaende": ["verwaltung"],
  "ja7:kennzahl:wirksamkeit": ["qm"],
  "ja7:kennzahl:vorlauf": ["chefin"],
  "ja7:arbzg:Muster B (erfunden):2026-11-11": ["einsatzleiter", "lohn"],
});

const rendu = (props) => renderToStaticMarkup(createElement(Lage, props));

describe("JOSAN JA7 · josan.vorwarnen — AUS : rien de neuf, sur les 16 profils", () => {
  it("① le module existe et AUS ne rend aucune phrase, pour chacun des 16 profils", async () => {
    const m = await lade();
    expect(m, "src/modules/smart/vorwarnen.js manque").not.toBeNull();
    AUS();
    for (const p of PROFILE_16) expect(m.vorwarnenFuer(p, QUELLEN, { jetzt: JETZT }), p).toBeNull();
  });

  it("② AUS : la Lage des 15 profils de bureau est au bit près celle d'avant", async () => {
    const m = await lade();
    expect(m).not.toBeNull();
    AUS();
    for (const p of ALLE_PROFILE) {
      const l = lageFuer(p, null, { jetzt: JETZT });
      expect(rendu({ lage: l, drole: p, jetzt: JETZT, vorwarnen: QUELLEN }), p)
        .toBe(rendu({ lage: l, drole: p, jetzt: JETZT }));
    }
  });

  it("③ AUS : la bande est rendue TELLE QUELLE (même référence)", async () => {
    const m = await lade();
    expect(m).not.toBeNull();
    AUS();
    const bf = { gelesen: true, grund: null, saetze: [], weitere: 0, anderswo: 0, dringend: 0, stumm: 0 };
    expect(m.bandMitVorwarnen(bf, "einsatzleiter", "plan", QUELLEN, { jetzt: JETZT })).toBe(bf);
  });
});

describe("JOSAN JA7 · josan.vorwarnen — EIN : une phrase par fait, chez le bon profil", () => {
  it("④ chaque fait du banc donne EXACTEMENT une phrase chez chaque bon profil, et aucune ailleurs (16 profils)", async () => {
    const m = await lade();
    expect(m).not.toBeNull();
    EIN();
    const gezaehlt = {};
    for (const p of PROFILE_16) {
      const v = m.vorwarnenFuer(p, QUELLEN, { jetzt: JETZT });
      expect(v && v.gelesen, p).toBe(true);
      for (const s of v.saetze) (gezaehlt[s.id] ||= []).push(p);
    }
    for (const [id, wer] of Object.entries(ERWARTET)) {
      expect((gezaehlt[id] || []).slice().sort(), id).toEqual(wer.slice().sort());
    }
    expect(Object.keys(gezaehlt).sort(), "aucune phrase en plus (série courte, veille non lue, jour frei ou non évalué)")
      .toEqual(Object.keys(ERWARTET).sort());
    expect(m.vorwarnenFuer("ma", QUELLEN).saetze, "le Mitarbeiter ne reçoit rien").toEqual([]);
  });

  it("⑤ chaque phrase dit « Woher? » (sa source), et ne porte ni nombre dans son texte", async () => {
    const m = await lade();
    expect(m).not.toBeNull();
    EIN();
    for (const p of PROFILE_16) {
      for (const s of m.vorwarnenFuer(p, QUELLEN, { jetzt: JETZT }).saetze) {
        expect(s.ursache, s.id).toMatch(/^Woher\? \S/);
        expect(s.woher, s.id).toBeTruthy();
        expect(s.text, s.id).not.toMatch(/\d/);
        expect(s.regel, s.id).toMatch(/^josan\.vorwarnen\./);
      }
    }
    const rs = m.vorwarnenFuer("verwaltung", QUELLEN, { jetzt: JETZT }).saetze.find((s) => s.id === "ja7:kennzahl:rueckstaende");
    expect(rs.anzahl, "deux retards (le troisième n'est pas échu)").toBe(2);
    expect(rs.ursache).toContain("Rückgaben, Pflichten und Kontrollen in Verzug: 2 von 3");
  });

  it("⑥ auditKennzahlen est lu par un écran : la Lage de la Verwaltung montre sa phrase", async () => {
    const m = await lade();
    expect(m).not.toBeNull();
    EIN();
    const html = rendu({ lage: lageFuer("verwaltung", null, { jetzt: JETZT }), drole: "verwaltung", jetzt: JETZT, vorwarnen: QUELLEN, onGehZu: () => {} });
    expect(html).toContain('data-anker="lage.vorwarnen"');
    expect(html).toContain('data-entscheidung="ja7:kennzahl:rueckstaende"');
    expect(html).toContain("Rückgaben, Pflichten oder Kontrollen in Verzug");
    expect(html, "le geste mène à un écran du profil").toContain('data-anker="josan-erledigen"');
  });

  it("⑦ EIN : la Lage de chaque profil porte exactement ses phrases, et rien chez les autres", async () => {
    const m = await lade();
    expect(m).not.toBeNull();
    EIN();
    for (const p of ALLE_PROFILE) {
      const soll = Object.entries(ERWARTET).filter(([, wer]) => wer.includes(p)).map(([id]) => id);
      const html = rendu({ lage: lageFuer(p, null, { jetzt: JETZT }), drole: p, jetzt: JETZT, vorwarnen: QUELLEN });
      const ist = [...html.matchAll(/data-entscheidung="(ja7:[^"]+)"/g)].map((x) => x[1].replace(/&amp;/g, "&"));
      expect(ist.slice().sort(), p).toEqual(soll.slice().sort());
      expect(html.includes('data-anker="lage.vorwarnen"'), p).toBe(soll.length > 0);
    }
  });

  it("⑧ EIN : la bande de l'écran reçoit la phrase de cet écran, sans doublon", async () => {
    const m = await lade();
    expect(m).not.toBeNull();
    EIN();
    const bf = { gelesen: true, grund: "nichts", saetze: [], weitere: 0, anderswo: 0, dringend: 0, stumm: 0 };
    const plan = m.bandMitVorwarnen(bf, "einsatzleiter", "plan", QUELLEN, { jetzt: JETZT });
    expect(plan.saetze.map((s) => s.id)).toEqual(["ja7:arbzg:Muster B (erfunden):2026-11-11"]);
    expect(plan.grund).toBeNull();
    const zweimal = m.bandMitVorwarnen(plan, "einsatzleiter", "plan", QUELLEN, { jetzt: JETZT });
    expect(zweimal.saetze.length).toBe(1);
    expect(m.bandMitVorwarnen(bf, "einsatzleiter", "konto", QUELLEN, { jetzt: JETZT }), "un autre écran : inchangé").toBe(bf);
  });

  it("⑨ la série des heures se lit comme anomalieFrage : une valeur par semaine, une semaine illisible n'est pas un zéro", async () => {
    const m = await lade();
    expect(m).not.toBeNull();
    EIN();
    expect(m.vorwarnReihen(null)).toEqual([]);
    const r = m.vorwarnReihen([{ monday: "2026-11-02" }, { monday: "2026-11-09" }]);
    expect(r.length).toBe(1);
    expect(r[0].mass).toBe("stunden");
    expect(r[0].punkte.length).toBe(2);
    for (const p of r[0].punkte) expect(p.gemessen === true || (p.gemessen === false && !!p.grund), p.titel).toBe(true);
    for (const p of PROFILE_16) expect(m.vorwarnenFuer(p, { reihen: r }).saetze, p).toEqual([]);
  });
});
