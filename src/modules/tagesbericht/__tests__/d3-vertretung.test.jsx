// ============================================================
//  TAGESBERICHT · D3 — LES ÉCRANS DE LA VERTRETUNG, sur le contrat RÉEL de D1 (20261125200000, VERTRAG-STUFE-A §D)
//  et l'adaptateur UNIQUE de D2 (repository.js / hooks.js). Données : le magasin de démo de D2 (demo.js), aux formes
//  et refus de D1 — noms et uuid inventés.
//   ① meineZeitraum borné DES DEUX CÔTÉS aux limites du serveur ([heute − 7 ; heute + 90], ≤ 62 jours) ;
//   ② meineProjizieren : zu_vertreten, nicht_dran, abgemeldet, fenêtres et remplaçants ; liste blanche ; aucun nom (N1) ;
//   ③ planProjizieren INDEXÉ PAR JOUR ; alertes ungedeckt / konflikt / ohne Ende ;
//   ④ NON-FUITE des données : ni statut, ni quelle, ni id d'autrui hors l'affectation de ses remplaçants ;
//   ⑤ BANC D'ÉCRAN : aucun libellé de statut d'autrui dans le DOM d'un remplaçant (TÉMOIN POSITIF) ; message par jour ;
//     PT409 → KONFLIKT_CODE → « Neu laden » ; formulaire sans motif ; rétroactif confirmé ;
//   ⑥ le Vertretungsplan de la GF ;
//   ⑦ UN adaptateur : plus de vertretungDemo.js ni de vertretungHooks.js ; vertretungQuelle.js est pur.
//  Pas de DOM : react-dom/server. Aucun réseau.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const Z = vi.hoisted(() => ({ demo: false }));
vi.mock("../../../lib/storage.js", async (original) => ({ ...(await original()), get DEMO() { return Z.demo; } }));
vi.mock("../../../supabase.js", () => ({ supabase: { rpc: () => Promise.reject(new Error("aucun réseau au banc")) } }));

import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { berlinTagPlus } from "../../../lib/dates.js";
import { demoSpeicherErstellen, DEMO_PROFILE, _demoZuruecksetzen } from "../demo.js";
import { STATUS } from "../konstanten.js";
import { KONFLIKT_CODE, vertretungRepository } from "../repository.js";
import { meineProjizieren, planProjizieren, meineZeitraum, kontenNamen, HINWEIS_ARTEN } from "../vertretungQuelle.js";
import { MeineVertretungAnsicht, TEXTE, zeitraumText, meldungAus, rueckwirkendBestaetigt } from "../components/MeineVertretung.jsx";
import { VertretungsplanAnsicht, planZeitraum } from "../components/Vertretungsplan.jsx";

const HEUTE = "2026-11-24";   // mardi ; jours ouvrés suivants : 25, 26, 27.11, 30.11, 01.12, 02.12, 03.12, 04.12, 07.12…
const P = DEMO_PROFILE;
const NAMEN = { [P.anna]: "Anna Arndt", [P.ben]: "Ben Bauer", [P.carla]: "Carla Conrad", [P.david]: "David Dietz" };
const store = (o = {}) => demoSpeicherErstellen({ heute: HEUTE, vertretung: true, ...o });
/** La vue d'une personne pour le jour `d`, comme l'écran la lit (période bornée, rapport du jour). */
function sicht(s, d = HEUTE) {
  const { von, bis } = meineZeitraum(d, HEUTE);
  const v = s.vertretungLesen({ von, bis });
  const bericht = s.lesen({ von: berlinTagPlus(d, -1), bis: d });
  return { v, bericht, daten: meineProjizieren(v, { bericht, heute: HEUTE }) };
}
const rollen = (daten, d) => ((daten.tage.find((t) => t.datum === d) || { funktionen: [] }).funktionen).map((f) => `${f.funktion_id}:${f.rolle}:${f.rang}`);
const ansicht = (props) => renderToStaticMarkup(createElement(MeineVertretungAnsicht, { heute: HEUTE, basisId: "t", ...props }));

beforeEach(() => { Z.demo = false; _demoZuruecksetzen(); });
afterEach(() => { schalterLeserSetzen(null); _demoZuruecksetzen(); });

// ------------------------------------------------------------------ ①
describe("① meineZeitraum : borné des deux côtés aux limites du serveur (bug de la revue D3, l.24-28)", () => {
  it("aujourd'hui : de heute à heute + 28", () => {
    expect(meineZeitraum(HEUTE, HEUTE)).toEqual({ von: HEUTE, bis: berlinTagPlus(HEUTE, 28) });
  });
  it("jour lointain dans le PASSÉ : jamais avant heute − 7 (hier : von = le jour, 22023 au-delà de 62 jours)", () => {
    expect(meineZeitraum(berlinTagPlus(HEUTE, -120), HEUTE)).toEqual({ von: berlinTagPlus(HEUTE, -7), bis: berlinTagPlus(HEUTE, 21) });
  });
  it("jour lointain dans le FUTUR : jamais après heute + 90, et jamais plus de 62 jours", () => {
    expect(meineZeitraum(berlinTagPlus(HEUTE, 200), HEUTE)).toEqual({ von: berlinTagPlus(HEUTE, 28), bis: berlinTagPlus(HEUTE, 90) });
    const z = meineZeitraum(berlinTagPlus(HEUTE, 80), HEUTE);
    expect(z.von <= berlinTagPlus(HEUTE, 80) && berlinTagPlus(HEUTE, 80) <= z.bis).toBe(true);
  });
  it("de −400 à +400 jours : toujours dans [heute − 7 ; heute + 90], ≤ 62 jours, le jour inclus quand il est dans les bornes — et le serveur l'accepte", () => {
    const s = store();
    for (let n = -400; n <= 400; n += 7) {
      const d = berlinTagPlus(HEUTE, n);
      const { von, bis } = meineZeitraum(d, HEUTE);
      expect(von >= berlinTagPlus(HEUTE, -7), d).toBe(true);
      expect(bis <= berlinTagPlus(HEUTE, 90), d).toBe(true);
      expect(von <= bis && berlinTagPlus(von, 62) >= bis, d).toBe(true);
      if (n >= -7 && n <= 90) expect(von <= d && d <= bis, d).toBe(true);
      expect(s.vertretungLesen({ von, bis }), d).not.toHaveProperty("fehler");
    }
  });
});

// ------------------------------------------------------------------ ②
describe("② meineProjizieren : la Vertretung de D1 + le rapport → « Meine Vertretung »", () => {
  it("Anna : l'Abrechnung « zu vertreten » les jours d'absence de Ben (rang 1) ; « nicht dran » un jour ouvré où Ben est là", () => {
    const { daten } = sicht(store(), "2026-12-04");
    expect(rollen(daten, "2026-12-04")).toEqual(["abrechnung:zu_vertreten:1"]);
    expect(daten.tage.find((t) => t.datum === "2026-12-04").funktionen[0].name).toBe("Abrechnung");
    expect(rollen(sicht(store()).daten, "2026-11-25")).toEqual(["abrechnung:nicht_dran:1"]);
    // le week-end : personne n'est appelé, rien n'est montré
    expect(rollen(sicht(store(), "2026-11-28").daten, "2026-11-28")).toEqual([]);
  });
  it("David : la Verwaltung « zu vertreten » pendant la fenêtre de Carla, « abgemeldet » le jour de son « Kann nicht »", () => {
    const { daten } = sicht(store({ ich: P.david }), "2026-12-01");
    expect(rollen(daten, "2026-12-01")).toContain("verwaltung:zu_vertreten:1");
    expect(rollen(daten, "2026-12-02")).toContain("verwaltung:abgemeldet:1");
    expect(rollen(daten, "2026-12-03")).toContain("verwaltung:zu_vertreten:1");
  });
  it("« Meine Abwesenheiten » : pour chaque fonction que je tiens, mes remplaçants et leur rang (l'affectation), sinon « noch niemand »", () => {
    const { daten } = sicht(store(), "2026-12-15");
    expect(daten.fenster).toEqual([{ id: expect.any(String), von: "2026-12-15", bis: "2026-12-19", version: 1, rueckwirkend: false,
      vertretung: [{ funktion_id: "disposition", name: "Disposition", vertreter: [{ profil_id: P.ben, rang: 1 }], ungedeckt: false }] }]);
    const leer = meineProjizieren({ von: HEUTE, bis: HEUTE, fenster: [{ id: "f", von: HEUTE, bis: null, version: 1 }], zu_vertreten: [], kann_nicht: [], vertreter: [] },
      { bericht: { funktionen: [{ id: "tank", name: "Tank" }], zuordnungen: [{ funktion_id: "tank", art: "haupt", gueltig_ab: "2026-01-01", gueltig_bis: null }] }, heute: HEUTE });
    expect(leer.fenster[0].vertretung).toEqual([{ funktion_id: "tank", name: "Tank", vertreter: [], ungedeckt: true }]);
  });
  it("liste blanche : statut, quelle, titulaire, date de pose, motif — rien ne passe, même mis par erreur ; aucun nom de personne (N1)", () => {
    const v = { von: HEUTE, bis: HEUTE, quelle: "leitung",
      fenster: [{ id: "f", profil_id: P.anna, von: HEUTE, bis: HEUTE, version: 1, quelle: "selbst", status: "krank", erstellt_am: "x", grund: "GEHEIM" }],
      zu_vertreten: [{ funktion_id: "abrechnung", datum: HEUTE, rang: 1, traeger: P.ben, status: "urlaub", von_name: "Ben Bauer" }],
      kann_nicht: [], vertreter: [{ funktion_id: "disposition", profil_id: P.ben, rang: 1, name: "Ben Bauer", status: "frei" }],
      uebergaben: [{ von_name: "Ben Bauer", notiz: "x" }], rueckgaben: [{ von_name: "Ben Bauer" }] };
    const out = JSON.stringify(meineProjizieren(v, { bericht: store().lesen({ von: HEUTE, bis: HEUTE }), heute: HEUTE }));
    for (const k of ["quelle", "selbst", "leitung", "krank", "urlaub", "frei", "erstellt_am", "GEHEIM", "von_name", "Ben Bauer", "traeger", "status"]) expect(out, k).not.toContain(k);
  });
  it("kontenNamen : la liste des comptes de la maison (nom, sinon l'adresse) — jamais le serveur D", () => {
    expect(kontenNamen([{ id: P.ben, name: "Ben Bauer", email: "ben.bauer@demo.invalid" }, { id: P.carla, email: "carla.conrad@demo.invalid" }, null]))
      .toEqual({ [P.ben]: "Ben Bauer", [P.carla]: expect.stringMatching(/Carla/i) });
  });
});

// ------------------------------------------------------------------ ③
describe("③ planProjizieren : indexé par jour ; alertes", () => {
  it("chaque cellule est rangée sous SA date ; un jour sans cellule (fonction archivée en cours de période) reste vide, jamais décalé", () => {
    const roh = { von: "2026-11-30", bis: "2026-12-04",
      funktionen: [{ id: "a", name: "A", position: 1, geteilt: false }, { id: "b", name: "B", position: 2, geteilt: true }],
      tage: [
        ...["2026-11-30", "2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04"].map((d) => ({ funktion_id: "a", datum: d, traeger: P.ben, art: "haupt", rang: null, werktag: true, konflikt: false })),
        // B : archivée le 02.12 → plus de cellule les 03 et 04 ; le 01.12 manque aussi (désordre de la source)
        { funktion_id: "b", datum: "2026-12-02", traeger: P.anna, art: "vertretung", rang: 1, werktag: true, konflikt: false },
        { funktion_id: "b", datum: "2026-11-30", traeger: null, art: "ungedeckt", rang: null, werktag: true, konflikt: false },
      ], fenster: [], raenge: [], kann_nicht: [] };
    const p = planProjizieren(roh, { heute: "2026-11-30" });
    expect(p.tage).toEqual(["2026-11-30", "2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04"]);
    const b = p.funktionen.find((f) => f.funktion_id === "b");
    expect(Object.keys(b.zellen).sort()).toEqual(["2026-11-30", "2026-12-02"]);
    expect(b.zellen["2026-12-02"]).toEqual({ art: "vertreten", konflikt: false, traeger: [{ profil_id: P.anna, rang: 1 }] });
    const html = renderToStaticMarkup(createElement(VertretungsplanAnsicht, { daten: p, heute: "2026-11-30", namen: NAMEN }));
    const a = html.indexOf("<th scope=\"row\">B");
    const zeile = html.slice(a, html.indexOf("</tr>", a));
    expect([...zeile.matchAll(/data-art="([a-z]+)" data-datum="([0-9-]+)"/g)].map((m) => `${m[2]}:${m[1]}`))
      .toEqual(["2026-11-30:ungedeckt", "2026-12-01:aus", "2026-12-02:vertreten", "2026-12-03:aus", "2026-12-04:aus"]);
    expect(p.last.find((x) => x.profil_id === P.ben).je_tag).toEqual({ "2026-11-30": 1, "2026-12-01": 1, "2026-12-02": 1, "2026-12-03": 1, "2026-12-04": 1 });
  });
  it("le plan de la démo : Verwaltung ungedeckt le 02.12 (David « kann nicht »), alertes au contrat ; un konflikt est signalé une fois", () => {
    const p = planProjizieren(store().vertretungsplan(planZeitraum("2026-11-30")), { heute: HEUTE });
    expect(p.funktionen.find((f) => f.funktion_id === "verwaltung").zellen["2026-12-02"]).toMatchObject({ art: "ungedeckt", traeger: [] });
    expect(p.hinweise.filter((h) => h.art === "ungedeckt").map((h) => `${h.funktion_id}:${h.datum}`)).toContain("verwaltung:2026-12-02");
    for (const h of p.hinweise) expect(HINWEIS_ARTEN).toContain(h.art);
    const k = planProjizieren({ von: "2026-11-30", bis: "2026-12-01", funktionen: [{ id: "a", name: "A" }],
      tage: ["2026-11-30", "2026-12-01"].map((d) => ({ funktion_id: "a", datum: d, traeger: null, art: "ungedeckt", werktag: true, konflikt: true })) }, { heute: HEUTE });
    expect(k.hinweise).toEqual([{ art: "konflikt", funktion_id: "a", name: "A", profil_id: null, datum: "2026-11-30" }]);
  });
});

// ------------------------------------------------------------------ ④ ⑤
/** Le détecteur : un libellé de statut (Krank, Urlaub, Frei…) ou une clé, dans le DOM rendu. */
function statusImDom(html) {
  const roh = html.replace(/<[^>]+>/g, " ");
  const funde = [];
  for (const s of STATUS) {
    for (const wort of [s.label, s.key]) {
      const muster = new RegExp(`(^|[^\\p{L}])${wort.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}($|[^\\p{L}])`, "iu");
      if (muster.test(roh) || muster.test(html)) funde.push(wort);
    }
  }
  if (/urlaub|krank/i.test(html)) funde.push("urlaub/krank (Teilwort)");
  return [...new Set(funde)];
}

describe("④ ⑤ NON-FUITE : données et DOM d'un remplaçant", () => {
  it("TÉMOIN POSITIF : le détecteur voit « Krank », « Urlaub », « frei », « Urlaubsantrag »", () => {
    expect(statusImDom("<p>Ben ist Krank</p>")).toContain("Krank");
    expect(statusImDom("<b>wegen Urlaub</b>")).toContain("Urlaub");
    expect(statusImDom("<i data-x=\"frei\">x</i>")).toContain("frei");
    expect(statusImDom("<p>Kein Urlaubsantrag</p>").length).toBeGreaterThan(0);
    expect(statusImDom("<p>Fr 27.11. · Freigabe</p>")).toEqual([]);
  });
  for (const wer of ["anna", "ben", "carla", "david"]) {
    it(`${wer} : de −10 à +30, données et DOM (formulaire ouvert compris) sans statut, sans quelle, sans id d'autrui hors ses remplaçants`, () => {
      const s = store({ ich: P[wer], leitung: false });
      let bloecke = 0;
      for (let n = -10; n <= 30; n += 1) {
        const d = berlinTagPlus(HEUTE, n);
        const { v, bericht, daten } = sicht(s, d);
        const erlaubt = new Set(v.vertreter.map((x) => x.profil_id));
        const json = JSON.stringify(daten);
        for (const k of ["quelle", "selbst", "leitung", "krank", "urlaub", "\"frei\"", "erstellt", "traeger"]) expect(json, `${wer} ${d} ${k}`).not.toContain(k);
        for (const id of Object.values(P).filter((p) => p !== P[wer] && !erlaubt.has(p))) expect(json.includes(id), `${wer} ${d}`).toBe(false);
        for (const formular of [null, { von: HEUTE, bis: HEUTE, endeOffen: false }]) {
          const html = ansicht({ daten, datum: d, themen: bericht.themen, formular, namen: NAMEN });
          expect(statusImDom(html), `${wer} ${d}`).toEqual([]);
          for (const id of Object.values(P)) expect(html.includes(id)).toBe(false);
          expect(html).not.toMatch(/quelle|leitung|selbst eingetragen|Grund der|wegen/i);
          bloecke += (html.match(/data-rolle="zu_vertreten"/g) || []).length;
        }
      }
      if (wer === "anna" || wer === "david") expect(bloecke).toBeGreaterThan(0);   // le banc a bien vu des blocs « zu vertreten »
    });
  }
  it("le bloc du jour : « Funktion zu vertreten: Abrechnung », couleur d'information, tâches, « Kann nicht vertreten » (heute … heute + 90)", () => {
    const { daten, bericht } = sicht(store(), "2026-12-04");
    const html = ansicht({ daten, datum: "2026-12-04", themen: bericht.themen });
    expect(html).toContain('class="tb-vertr-block" role="note" data-rolle="zu_vertreten"');
    expect(html).toContain(`${TEXTE.zuVertreten}: Abrechnung`);
    expect(html).toContain(`data-aktion="kann-nicht"`);
    expect(html).toContain(zeitraumText("2026-12-04", "2026-12-07"));
    // au-delà de heute + 90 : pas de bouton (D1 refuserait, 22023)
    const fern = berlinTagPlus(HEUTE, 91);
    const d2 = { ...daten, tage: [{ datum: fern, funktionen: [{ funktion_id: "abrechnung", name: "Abrechnung", rolle: "zu_vertreten", rang: 1 }] }] };
    expect(ansicht({ daten: d2, datum: fern })).not.toContain("kann-nicht");
  });
  it("« nicht dran » : bloc REPLIÉ (details sans open) ; « abgemeldet » propose « Doch vertreten »", () => {
    const html = ansicht({ daten: sicht(store()).daten, datum: "2026-11-25" });
    expect(html).toMatch(/<details class="tb-vertr-nichtdran" data-rolle="nicht_dran"><summary class="tb-vertr-summary">Vertretung \(nicht dran\): Abrechnung<\/summary>/);
    expect(html).not.toMatch(/<details[^>]*\sopen/);
    expect(html).not.toContain('data-aktion="kann-nicht"');
    expect(ansicht({ daten: sicht(store({ ich: P.david }), "2026-12-02").daten, datum: "2026-12-02" })).toContain('data-aktion="doch"');
  });
  it("« Ich bin abwesend » : von, bis, « Ende offen » — AUCUN champ de motif ; von entre 2026-01-01 et heute + 400 (rétroactif permis)", () => {
    const html = ansicht({ daten: sicht(store()).daten, datum: HEUTE, formular: { von: HEUTE, bis: HEUTE, endeOffen: false } });
    expect([...html.matchAll(/name="([^"]+)"/g)].map((m) => m[1])).toEqual(["von", "bis", "ende_offen"]);
    expect(html).not.toMatch(/<select|<textarea|role="listbox"/);
    expect(html).toContain(TEXTE.ohneGrund);
    expect(html).toContain(`min="2026-01-01" max="${berlinTagPlus(HEUTE, 400)}"`);
  });
  it("« Meine Abwesenheiten » : les remplaçants nommés par la liste des comptes, « noch niemand » en alerte, « rückwirkend » marqué", () => {
    const daten = { von: HEUTE, bis: HEUTE, tage: [], uebergaben: [], rueckgaben: [], fenster: [
      { id: "f1", von: "2026-11-02", bis: "2026-11-06", version: 1, rueckwirkend: true, vertretung: [
        { funktion_id: "disposition", name: "Disposition", vertreter: [{ profil_id: P.ben, rang: 1 }, { profil_id: P.david, rang: 2 }], ungedeckt: false },
        { funktion_id: "tank", name: "Tank", vertreter: [], ungedeckt: true }] }] };
    const html = ansicht({ daten, datum: HEUTE, namen: NAMEN });
    expect(html).toContain(`class="tb-vertr-text">Disposition → ${TEXTE.vertretenDurch}: Ben Bauer (1.), David Dietz (2.)`);
    expect(html).toContain(`class="tb-vertr-luecke">Tank → ${TEXTE.niemand}`);
    expect(html).toContain(TEXTE.rueckwirkend);
  });
  it("un message vaut pour SON jour : posé le 25.11, il n'apparaît pas le 26.11", () => {
    const daten = sicht(store()).daten;
    const m = meldungAus({ funktion_id: "abrechnung", datum: "2026-11-25", kann_nicht: true }, "2026-11-25", "Gemeldet.");
    expect(ansicht({ daten, datum: "2026-11-25", meldung: m })).toContain("Gemeldet.");
    expect(ansicht({ daten, datum: "2026-11-26", meldung: m })).not.toContain("Gemeldet.");
  });
  it("PT409 → KONFLIKT_CODE : le message du serveur et « Neu laden » (écriture comme lecture) ; un autre refus : pas de bouton", () => {
    const daten = sicht(store()).daten;
    const k = meldungAus({ fehler: "Ein anderes Gerät war schneller — bitte neu laden", code: KONFLIKT_CODE }, HEUTE);
    expect(ansicht({ daten, datum: HEUTE, meldung: k })).toContain(`data-aktion="neu-laden">${TEXTE.neuLaden}`);
    expect(ansicht({ daten: null, fehler: { fehler: "x", code: KONFLIKT_CODE }, datum: HEUTE })).toContain('data-aktion="neu-laden"');
    const r = meldungAus({ fehler: "Abwesenheit: bis liegt vor von", code: "22023" }, HEUTE);
    const html = ansicht({ daten, datum: HEUTE, meldung: r });
    expect(html).toContain('role="alert"');
    expect(html).not.toContain("neu-laden");
  });
  it("rétroactif (D1 : permis, marqué) : la personne confirme d'abord ; sinon rien ne part", async () => {
    const fragen = vi.fn(async () => false);
    expect(await rueckwirkendBestaetigt({ von: HEUTE, bis: null }, HEUTE, fragen)).toBe(true);
    expect(fragen).not.toHaveBeenCalled();
    expect(await rueckwirkendBestaetigt({ von: "2026-11-02", bis: "2026-11-06" }, HEUTE, fragen)).toBe(false);
    expect(fragen).toHaveBeenCalledTimes(1);
    expect(fragen.mock.calls[0][0]).toMatchObject({ titel: TEXTE.rueckwirkendTitel });
    expect(await rueckwirkendBestaetigt({ von: "2026-11-02", bis: null }, HEUTE, async () => true)).toBe(true);
  });
  it("chargement et refus ont leur ligne", () => {
    expect(ansicht({ daten: null, laedt: true, datum: HEUTE })).toContain('role="status"');
    expect(ansicht({ daten: null, fehler: { fehler: "Keine Berechtigung", code: "42501" }, datum: HEUTE })).toContain('role="alert"');
  });
});

// ------------------------------------------------------------------ ⑥
describe("⑥ le Vertretungsplan de la GF", () => {
  const plan = () => planProjizieren(store().vertretungsplan(planZeitraum("2026-11-30")), { heute: HEUTE });
  const rendern = (props) => renderToStaticMarkup(createElement(VertretungsplanAnsicht, { heute: HEUTE, basisId: "p", namen: NAMEN, ...props }));
  it("deux semaines, du lundi au vendredi suivant ; une colonne par jour ouvré", () => {
    expect(planZeitraum(HEUTE)).toEqual({ von: "2026-11-23", bis: "2026-12-04" });
    const html = rendern({ daten: plan() });
    expect((html.match(/<th scope="col">/g) || []).length).toBe(2 * (1 + 10));
  });
  it("ungedeckt en alerte, vertreten avec le rang, gehalten avec le porteur, « geteilt »", () => {
    const html = rendern({ daten: plan() });
    expect(html).toMatch(/tb-vertr-zelle--ungedeckt" data-art="ungedeckt" data-datum="2026-12-02">ungedeckt</);
    expect(html).toMatch(/tb-vertr-zelle--vertreten" data-art="vertreten" data-datum="2026-12-01">↪ David \(1\.\)</);
    expect(html).toMatch(/tb-vertr-zelle--gehalten" data-art="gehalten" data-datum="2026-11-30">Ben</);
    expect(html).toContain("tb-vertr-hinweis tb-vertr-hinweis--alarm");
    expect(html).toContain(" · geteilt");
    expect(html).toContain("tb-kachel tb-vertr-alarm");
  });
  it("la charge par personne : le nombre de fonctions portées ; ≥ 3 en ambre", () => {
    const p = plan();
    p.last[0].je_tag[p.tage[0]] = 3;
    expect(rendern({ daten: p })).toContain(`data-datum="${p.tage[0]}" class="tb-matrix-zelle tb-vertr-last tb-vertr-last--hoch">3<`);
  });
  it("« Heute vertreten » : JosanWahl (jamais <select>), von/bis, sans champ de motif", () => {
    const html = rendern({ daten: plan(), formular: { profil_id: "", von: HEUTE, bis: HEUTE } });
    expect(html).not.toMatch(/<select/);
    const form = html.slice(html.indexOf('<form class="tb-vertr-form"'));
    expect([...form.matchAll(/name="([^"]+)"/g)].map((m) => m[1])).toEqual(["von", "bis"]);
  });
  it("banc 390 · « Heute vertreten » sans personne : le motif « Zuerst eine Person wählen » est une ligne VISIBLE, liée par aria-describedby", () => {
    const html = rendern({ daten: plan(), formular: { profil_id: "", von: HEUTE, bis: HEUTE } });
    const knopf = html.match(/<button type="submit" class="tb-knopf tb-knopf-prim"[^>]*>/)[0];
    expect(knopf).toContain('disabled=""');
    expect(knopf).toContain('title="Zuerst eine Person wählen"');
    const id = (knopf.match(/aria-describedby="([^"]+)"/) || [])[1];
    expect(id, "aria-describedby sur le bouton refusé").toBeTruthy();
    expect(html).toContain(`<p id="${id}" class="tb-hinweis" data-anker="tagesbericht.vertretungsplan.grund">Zuerst eine Person wählen</p>`);
    // une personne choisie : le bouton s'ouvre, ni ligne ni aria-describedby
    const offen = rendern({ daten: plan(), formular: { profil_id: "p-ben", von: HEUTE, bis: HEUTE } });
    const k2 = offen.match(/<button type="submit" class="tb-knopf tb-knopf-prim"[^>]*>/)[0];
    expect(k2).not.toContain("disabled");
    expect(k2).not.toContain("aria-describedby");
    expect(offen).not.toContain("tagesbericht.vertretungsplan.grund");
  });
  it("aucun statut dans le plan non plus ; la quelle d'une fenêtre, oui (la leitung la voit)", () => {
    const html = rendern({ daten: plan() });
    expect(statusImDom(html.replace(/Heute vertreten|Heute/g, ""))).toEqual([]);
    expect(html).toContain("selbst eingetragen");
  });
});

// ------------------------------------------------------------------ ⑦
describe("⑦ un seul adaptateur (D3-R4)", () => {
  const lire = (f) => fs.readFileSync(path.resolve(process.cwd(), f), "utf8");
  it("vertretungDemo.js et vertretungHooks.js n'existent plus ; personne ne les importe", () => {
    for (const f of ["src/modules/tagesbericht/vertretungDemo.js", "src/modules/tagesbericht/vertretungHooks.js"]) expect(fs.existsSync(path.resolve(process.cwd(), f)), f).toBe(false);
    for (const f of ["components/MeineVertretung.jsx", "components/Vertretungsplan.jsx", "components/MeinTagesbericht.jsx", "components/TagesberichteTeam.jsx"]) {
      expect(lire("src/modules/tagesbericht/" + f), f).not.toMatch(/vertretungDemo|vertretungHooks/);
    }
  });
  it("vertretungQuelle.js est pur : aucune requête, aucun hook, aucun état, aucune RPC", () => {
    const src = lire("src/modules/tagesbericht/vertretungQuelle.js");
    expect(src).not.toMatch(/from "\.\/(repository|hooks|demo)\.js"|supabase|from "react"|useQuery|\.rpc\(/);
  });
  it("les écrans lisent et écrivent par les hooks de D2 (hooks.js)", () => {
    expect(lire("src/modules/tagesbericht/components/MeineVertretung.jsx")).toMatch(/import \{ useVertretung, useFensterSchreiben, useKannNicht, vertretungNeuLaden \} from "\.\.\/hooks\.js"/);
    expect(lire("src/modules/tagesbericht/components/Vertretungsplan.jsx")).toMatch(/import \{ useVertretungsplan, useFensterSchreiben, vertretungNeuLaden \} from "\.\.\/hooks\.js"/);
  });
  it("en démo (carte AN), « Doch vertreten » passe par la porte de D2 avec zurueck, aux bornes de D1 (22023 au-delà de heute + 90)", async () => {
    Z.demo = true;
    schalterLeserSetzen(() => ({ "tagesbericht:modul": "an", "tagesbericht:vertretung": "an" }));
    const r = await vertretungRepository.kannNicht({ funktion_id: "verwaltung", datum: berlinTagPlus(HEUTE, 400), zurueck: true });
    expect(r).toMatchObject({ code: "22023" });
  });
});
