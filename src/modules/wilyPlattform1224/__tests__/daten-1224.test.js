// ============================================================
//  24.12.2026 · DIE PLATTFORM « SMART + WILY » — BANC DES DONNÉES (daten/) : ce que les cartes, la barre et les épingles DISENT.
//   ① « Bei dir » : le nombre et la phrase de la Lage ; un seul ; rien ; pas lu ; encore en route ; seulement à voir ; liste éteinte ;
//   ② les lignes du jour des quinze métiers de bureau, matin et soir : trois cartes au plus, chacune avec un sens ;
//   ③ les mots accordés, la ligne courte ;
//   ④ les épingles : jamais plus que « Bei dir », et un clic montre exactement leur nombre ;
//   ⑤ la ligne de Smart sous la carte du plan (l'onglet « Smart » a son banc : smart-1224.test.js) ;
//   ⑥ les petites portes (heure, date, profil, gestes) ;
//   ⑦ « Start » est la première page de l'app : rien de lourd dans ce qu'elle emporte ; les calculs de Smart ne partent que de son onglet ;
//   ⑧ les droits arrivent parfois après l'écran : « Planspiel » a trois réponses (oui, non, pas encore lu), jugées de nouveau à chaque dessin.
//  Mondes INVENTÉS : kern/beispiel.js (la liste) et smart/profil/__tests__/_welt.js (le jour). Aucun vrai nom. PUR : ni écran ni réseau.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { setRechteKatalog, setRechteZeilen } from "../../../lib/rechteSpeicher.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { einfachSatz } from "../../../components/zeilenWorte.js";
import { ansichtenVon } from "../../../lib/roles.js";
import { bestandVon } from "../../smart/lageStand.js";
import { wasLiegtBei } from "../../zwillingNeu/kern/liste.js";
import { BEISPIEL_JETZT, BEISPIEL_TEILE } from "../../zwillingNeu/kern/beispiel.js";
import { profilTag } from "../../smart/profil/tag.js";
import { PROFIL_FICHE } from "../../smart/profil/fiche.js";
import { ABEND, MORGEN, roh } from "../../smart/profil/__tests__/_welt.js";
import { beiDirKarte, blickKarten, KARTEN_MAX, wilyAuftrag, zeileKarte } from "../daten/blick.js";
import { bestandDer, ganzeListe, istGelesen, nurMitlesen, saetzeDer, standUhr, zahlHeute } from "../daten/liste.js";
import { bestandNeu } from "../../zwillingNeu/kern/bestand.js";
import { ORTE_MAX, ortGruppe, ortSachen, orteVon, sachenVon } from "../daten/orte.js";
import { ortOffen, ortWaehlen } from "../daten/ortWahl.js";
import { FAKT_MAX, kurzerFakt } from "../daten/fakt.js";
import { fileWeltVon, planVon, profilVon, tagWort, uhrVon, wartenAufJa, zeitVon } from "../daten/quellen.js";
import { planspielDarf } from "../daten/rechtStand.js";
import { nachtMerk, planVorschlag } from "../daten/vorschlag.js";
import { hatWorte, karteWorte, kurzeZeile, ZEILE_MAX } from "../daten/worte.js";
import { tatAus } from "../daten/index.js";
import { merkSchreiben, morgenVon } from "../../zwillingNacht/merken.js";

const KARTE = {};
beforeEach(() => { for (const k of Object.keys(KARTE)) delete KARTE[k]; KARTE["josan:zwilling_eins_1223"] = "an"; schalterLeserSetzen(() => KARTE); });
afterEach(() => { schalterLeserSetzen(null); ortWaehlen(null); setVerlaufAkteur(null); setRechteKatalog(null); setRechteZeilen([]); });

const BUERO = Object.keys(PROFIL_FICHE).filter((p) => p !== "mitarbeiter");
const fertig = (l, mehr = {}) => ({ ...l, gelesen: l.zahlen.offen !== null, laedt: l.laedt || [], ...mehr });
const listeVon = (profil, teile = BEISPIEL_TEILE) => fertig(wasLiegtBei({ profil, teile, jetzt: BEISPIEL_JETZT }));
const fakt = (id, regel, rest = {}) => ({ id, regel, schwere: "orange", text: regel, ursache: null, baustelle: null, person: null, objekte: [], tag: null, beginn: null, frist: null, anzahl: null, ziel: null, sid: null, nichtGemessen: false, ...rest });
const nurFile = (profil, faelle) => ({ FILES: { [profil]: { faelle } }, FAELLE: { faelle: [], nichtGelesen: [] }, DRAN: { nichtGelesen: [], vorgaenge: [], verdeckt: [], vertretung: {} } });
const EINER = nurFile("einsatzleiter", [fakt("schicht_unbestaetigt:x_1", "schicht_unbestaetigt", { baustelle: "Musterstadt Nord", tag: "2030-01-10", beginn: "2030-01-10T05:00:00.000Z" })]);
const opt = (profil) => ({ profil, jetzt: BEISPIEL_JETZT });

describe("① « Bei dir »", () => {
  it("le nombre et la phrase sont ceux de la Lage ; la carte ouvre la liste", () => {
    for (const p of ["einsatzleiter", "fuhrpark"]) {
      const l = listeVon(p), b = bestandVon(l), k = beiDirKarte(l, opt(p));
      expect(b.offen).toBeGreaterThan(1);
      expect(k).toMatchObject({ id: "bei-dir", ueber: "Bei dir", zahl: b.offen, wort: "Sachen", stand: "gelesen", oeffnen: { art: "reiter", id: "heute" } });
      expect(`Bei dir liegen ${k.zahl} ${k.wort}. ${k.zeile}`).toBe(einfachSatz(b));
      expect(zahlHeute(l)).toBe(b.offen);
    }
  });
  it("un seul : « 1 Sache », et la phrase au singulier", () => {
    const l = listeVon("einsatzleiter", EINER), k = beiDirKarte(l, opt("einsatzleiter"));
    expect([k.zahl, k.wort]).toEqual([1, "Sache"]);
    expect(k.zeile).toMatch(/^Sie ist (nicht )?dringend\.$/);
  });
  it("rien chez toi : un vrai 0, lu, avec sa phrase ; une source manque : « soweit gelesen »", () => {
    const leer = listeVon("einsatzleiter", nurFile("einsatzleiter", [])), k = beiDirKarte(leer, opt("einsatzleiter"));
    expect(k).toMatchObject({ zahl: 0, wort: "Sachen", zeile: "Bei dir liegt gerade nichts.", stand: "gelesen", smart: null });
    const luecke = beiDirKarte({ ...leer, nichtGelesen: ["Aufgaben"] }, opt("einsatzleiter"));
    expect([luecke.zahl, luecke.zeile]).toEqual([0, "Soweit gelesen, liegt nichts bei dir."]);
  });
  it("pas lu : aucun nombre, jamais 0, ce qui manque est nommé", () => {
    const l = listeVon("chefin", {}), k = beiDirKarte(l, opt("chefin"));
    expect(istGelesen(l)).toBe(false);
    expect(k.zahl).toBe(null); expect(k.stand).toBe("ungelesen"); expect(k.zeile).toMatch(/^Nicht gelesen: Offene Fälle/);
    expect(k.zeile).toMatch(/\+\d+ weitere$/);   // deux noms, puis combien d'autres : une seule ligne
    expect([zahlHeute(l), orteVon(l, "chefin"), standUhr(l, null)]).toEqual([null, [], null]);
  });
  it("une source charge encore : aucun nombre provisoire, ni carte, ni onglet, ni épingle — même si des lignes sont déjà là", () => {
    const l = { ...listeVon("einsatzleiter"), laedt: ["Berechnete Fälle der Woche"] };
    expect(l.eintraege.length).toBeGreaterThan(0);
    expect(bestandDer(l)).toBe(null); expect(zahlHeute(l)).toBe(null); expect(orteVon(l, "einsatzleiter")).toEqual([]);
    expect(beiDirKarte(l, opt("einsatzleiter"))).toMatchObject({ zahl: null, wort: "", stand: "laedt", zeile: "Wird geladen …" });
    // la règle de « Mein Überblick » (kern/bestand.js) : `bestand` null = pas entier
    expect(zahlHeute({ ...listeVon("einsatzleiter"), bestand: null })).toBe(null);
  });
  it("la coque compte encore à l'ouverture : la carte attend ; une fois entière, le dernier nombre reste pendant qu'on relit", () => {
    const merk = bestandNeu(), l = listeVon("einsatzleiter"), n = bestandVon(l).offen, sieh = (roh, zaehlt) => ganzeListe(merk, "einsatzleiter", { ...roh, bestand: undefined }, zaehlt, 1000);
    expect(ganzeListe(merk, "einsatzleiter", null, false)).toBe(null);
    const frueh = sieh(l, true); expect(zahlHeute(frueh)).toBe(null); expect(beiDirKarte(frueh, opt("einsatzleiter"))).toMatchObject({ zahl: null, stand: "laedt" }); expect(orteVon(frueh, "einsatzleiter")).toEqual([]);
    expect(zahlHeute(sieh(l, false))).toBe(n);
    expect(zahlHeute(sieh({ ...l, laedt: ["Aufgaben"] }, false))).toBe(n);   // une relecture : le nombre entier d'avant reste, il ne clignote pas
    expect(zahlHeute(ganzeListe(merk, "fuhrpark", { ...listeVon("fuhrpark"), bestand: undefined }, true, 1000))).toBe(null);   // un autre profil : rien de l'ancien
  });
  it("rien à elle, seulement à voir : la phrase de « Mein Überblick », sans « Fang dort an »", () => {
    const l = listeVon("einsatzleiter"), fremd = { ...l, karten: l.karten.map((e) => ({ ...e, meins: false })) };
    expect([nurMitlesen(l), nurMitlesen(fremd)]).toEqual([false, true]);
    const k = beiDirKarte(fremd, opt("einsatzleiter"));
    expect([k.zahl, k.wort, k.zeile]).toEqual([bestandVon(l).offen, "Sachen zum Mitlesen", "Dir selbst ist nichts zugeteilt."]);
    expect(saetzeDer(fremd).einfach).toContain("zuständig sind andere");
  });
  it("la liste éteinte (sa clé) : pas de carte du tout", () => {
    expect(beiDirKarte(null, opt("chefin"))).toBe(null);
    expect(blickKarten({ liste: null, tag: null, profil: "chefin" })).toEqual([]);
    expect([zahlHeute(null), orteVon(null, "chefin"), ortSachen(null, "chefin", "fuhrpark"), standUhr(null, null)]).toEqual([null, [], null, null]);
  });
  it("la ligne de Wily nomme la chose et part comme question ; une phrase à compléter n'a pas de bouton", () => {
    const l = listeVon("einsatzleiter"), k = beiDirKarte(l, opt("einsatzleiter")), erste = l.vorn.find((e) => wilyAuftrag(e, opt("einsatzleiter"))), wort = wilyAuftrag(erste, opt("einsatzleiter")).wort;
    expect(k.smart.text).toBe(`Wily: ${kurzerFakt(erste, wort)}: ${wort}`);
    expect(k.smart.tat).toEqual({ art: "frage", satz: wilyAuftrag(erste, opt("einsatzleiter")).satz });
    expect(wilyAuftrag({ ...erste, regel: "nk_frist_ueberschritten", wo: "Musterstadt Nord" }, opt("qm"))?.ergaenzen).toBeUndefined();
  });
});

describe("② les lignes du jour de chaque métier", () => {
  const tagVon = (p, jetzt, mehr = {}) => profilTag(p, { ...roh, welt: {}, kompass: null, ...mehr }, { jetzt, erlaubt: ansichtenVon(p), liste: null });
  it("matin et soir, avec et sans liste : trois cartes au plus, un nombre seulement s'il est lu, aucun mot vide", () => {
    for (const p of BUERO) for (const jetzt of [MORGEN, ABEND]) for (const liste of [listeVon(p), null]) {
      const karten = blickKarten({ liste, tag: tagVon(p, jetzt), profil: p, jetzt: jetzt.getTime() }), wo = `${p} ${jetzt.toISOString()}`;
      expect(karten.length, wo).toBeGreaterThan(0); expect(karten.length, wo).toBeLessThanOrEqual(KARTEN_MAX);
      expect(new Set(karten.map((k) => k.id)).size, wo).toBe(karten.length);
      for (const k of karten) {
        expect(String(k.ueber).trim(), wo).not.toBe(""); expect(JSON.stringify([k.ueber, k.wort, k.zeile]), wo).not.toMatch(/undefined|null|NaN/);
        if (k.stand === "gelesen") { expect(Number.isFinite(k.zahl), `${wo} ${k.ueber}`).toBe(true); expect(k.wort, wo).not.toBe(""); }
        else { expect(k.zahl, `${wo} ${k.ueber}`).toBe(null); expect(k.zeile, wo).toMatch(/^(Nicht gelesen|Wird geladen)/); }
        expect(["reiter", "ziel"], wo).toContain(k.oeffnen.art);
        if (k.id !== "bei-dir") expect(k.zeile.length, `${wo} ${k.zeile}`).toBeLessThanOrEqual(56);
      }
    }
  });
  it("chaque ligne des fiches a ses mots de carte, ou se montre avec son écran", () => {
    for (const p of BUERO) for (const z of [...PROFIL_FICHE[p].morgen, ...PROFIL_FICHE[p].abend]) {
      const k = karteWorte(z.wort, 2, "Der Schirm"); expect(k.wort).not.toBe(""); expect(k.ueber).not.toBe("");
      if (!hatWorte(z.wort)) expect(k).toEqual({ ueber: "Der Schirm", wort: z.wort });
    }
  });
  it("qui est en Einsatz vient tout de suite après « Bei dir » ; ce que Smart tient prêt est sous lui", () => {
    const vor = { text: "Für morgen sind 2 Ersatzpläne fertig.", tat: { art: "reiter", id: "smart" } };
    const [a, b] = blickKarten({ liste: listeVon("chefin"), tag: tagVon("chefin", ABEND), profil: "chefin", jetzt: ABEND.getTime(), smart: { einsatz: vor } });
    expect([a.id, b.id]).toEqual(["bei-dir", "einsatz"]);
    expect([b.ueber, b.zahl, b.wort, b.smart]).toEqual(["Morgen im Einsatz", 2, "Personen eingeplant", vor]);
    expect(b.oeffnen).toMatchObject({ art: "ziel", ziel: { view: "plan" } });
  });
  it("pas de plan pour ce jour : 0 lu, et la raison", () => {
    const k = zeileKarte({ id: "einsatz", wort: "Morgen im Einsatz", art: "gut", zahl: 0, punkte: ["Kein Plan für diesen Tag"], stand: true, ziel: { view: "plan" } }, opt("chefin"));
    expect([k.zahl, k.zeile]).toEqual([0, "Kein Plan für diesen Tag"]);
  });
  it("une ligne pas lue ne prend une carte que s'il n'y en a pas déjà deux", () => {
    const z = (id, art) => ({ id, wort: "Tankbelege fehlen", art, zahl: art === "nicht" ? null : 1, punkte: [], ziel: { view: "fuel" } });
    const karten = (zeilen) => blickKarten({ liste: listeVon("fuhrpark"), tag: { zeilen }, profil: "fuhrpark" }).map((k) => [k.id, k.stand]);
    expect(karten([z("a", "offen"), z("b", "nicht")])).toEqual([["bei-dir", "gelesen"], ["a", "gelesen"]]);
    expect(karten([z("b", "nicht"), z("c", "nicht")])).toEqual([["bei-dir", "gelesen"], ["b", "ungelesen"]]);
  });
  it("le profil ne voit pas tout : c'est dit", () => {
    expect(zeileKarte({ id: "belege", wort: "Tankbelege fehlen", art: "offen", zahl: 3, punkte: [], mindestens: true, ziel: { view: "fuel" } }, opt("lohn")).zeile).toBe("Es können mehr sein.");
    expect(zeileKarte({ id: "belege", wort: "Tankbelege fehlen", art: "gut", zahl: 0, fremd: 4, punkte: [], ziel: { view: "fuel" } }, opt("lohn")).zeile).toBe("0 bei dir, 4 bei anderen");
  });
});

describe("③ les mots et la ligne sous le chiffre", () => {
  it("accordés au nombre", () => {
    const w = (n) => karteWorte("Offene Posten in 72 Stunden", n);
    expect([w(0).wort, w(1).wort, w(2).wort, w(1).ueber]).toEqual(["offene Posten", "offener Posten", "offene Posten", "Nächste 72 Stunden"]);
    expect(karteWorte("Tankbelege fehlen", 1)).toEqual({ ueber: "Tankbelege", wort: "fehlt" });
  });
  it("une seule ligne : le lieu, l'heure, puis ce qui compte", () => {
    expect(kurzeZeile("Testdorf BÜ · 06:00–14:00 · 2 Leute · 1 nicht bestätigt", "+2 weitere")).toBe("Testdorf BÜ · 06:00–14:00 · 1 nicht bestätigt");
    expect(kurzeZeile("Testdorf BÜ · 06:00–14:00 · 2 Leute", "+2 weitere")).toBe("Testdorf BÜ · 06:00–14:00 · +2 weitere");
    expect([kurzeZeile("", "+1 weitere"), kurzeZeile("", ""), kurzeZeile(null)]).toEqual(["+1 weitere", "", ""]);
    const lang = kurzeZeile("Musterstadt Hauptbahnhof Gleis 12 bis 14 Nordseite, Zugang über den Parkplatz · 06:00"); expect(lang.length).toBeLessThanOrEqual(ZEILE_MAX); expect(lang.endsWith("…")).toBe(true);
  });
});

describe("③b la ligne de Wily : le fait court, puis le geste, sur une ligne", () => {
  it("la règle de la chose dit son nom court, accordé au nombre", () => {
    const f = (regel, rest = {}) => kurzerFakt({ regel, was: "Une phrase longue qui ne doit pas venir", ...rest }, "Person fragen");
    expect([f("rechnung_ueberfaellig"), f("rechnung_ueberfaellig", { anzahl: 3 }), f("fuehrerschein_laeuft_ab"), f("posten", { anzahl: 2 })]).toEqual(["Rechnung offen", "Rechnungen offen", "Führerschein prüfen", "Posten offen"]);
  });
  it("une règle sans nom court garde ses mots, sans le lieu ni l'article, coupée au mot entier", () => {
    expect(kurzerFakt({ regel: "eine_neue_regel", kurz: "Testdorf BÜ: ein Schlüssel fehlt" })).toBe("Schlüssel fehlt");
    const lang = kurzerFakt({ regel: "eine_neue_regel", was: "Der Führerschein eines Fahrers ist am Schichttag nicht gültig" }, "Person fragen");
    expect(lang).toBe("Führerschein eines …"); expect(lang.length + "Person fragen".length + 2).toBeLessThanOrEqual(FAKT_MAX);
    expect([kurzerFakt(null), kurzerFakt({}), kurzerFakt({ regel: "toString", kurz: "Bestand niedrig" })]).toEqual(["", "", "Bestand niedrig"]);
  });
  it("chaque chose des mondes d'essai tient sur la ligne, avec son geste", () => {
    let n = 0;
    for (const p of ["einsatzleiter", "fuhrpark", "chefin", "lohn", "verwaltung"]) for (const e of listeVon(p).eintraege) {
      const a = wilyAuftrag(e, opt(p)); if (!a) continue; n += 1;
      const t = `${kurzerFakt(e, a.wort)}: ${a.wort}`; expect(t.length, t).toBeLessThanOrEqual(Math.max(FAKT_MAX, a.wort.length + 10)); expect(t, t).not.toMatch(/undefined|null|NaN|^: /);
    }
    expect(n).toBeGreaterThan(0);
  });
});

describe("④ les épingles", () => {
  const LN = nurFile("lnb", [...Array.from({ length: 7 }, (_, i) => fakt(`ln_fehlt:p${i}`, "ln_fehlt", { baustelle: `Probedorf ${i}`, tag: "2030-01-08" })), fakt("ln_abgelehnt:q1", "ln_abgelehnt", { baustelle: "Altmuster", tag: "2030-01-07" })]);
  it("la somme ne dépasse jamais « Bei dir » ; quatre au plus ; une seule est mise en avant", () => {
    for (const p of ["einsatzleiter", "fuhrpark", "chefin", "lnb"]) {
      const l = listeVon(p, p === "lnb" ? LN : BEISPIEL_TEILE), orte = orteVon(l, p);
      expect(orte.length).toBeLessThanOrEqual(ORTE_MAX);
      expect(orte.reduce((n, o) => n + o.zahl, 0)).toBeLessThanOrEqual((bestandDer(l) || { offen: 0 }).offen);
      expect(orte.filter((o) => o.aktiv).length).toBe(orte.length ? 1 : 0);
      for (const o of orte) { expect(o.zahl).toBeGreaterThan(0); expect(o.name).not.toBe(""); }
    }
  });
  it("un clic montre exactement ce nombre de choses", () => {
    for (const [p, teile] of [["einsatzleiter", BEISPIEL_TEILE], ["fuhrpark", BEISPIEL_TEILE], ["lnb", LN]]) {
      const l = listeVon(p, teile), orte = orteVon(l, p); expect(orte.length).toBeGreaterThan(0);
      for (const o of orte) { const x = ortSachen(l, p, o.id); expect([x.name, x.sachen.length]).toEqual([o.name, o.zahl]); }
      const alle = sachenVon(l).flatMap((x) => x.eintraege); expect(new Set(alle).size).toBe(alle.length);   // aucune chose deux fois
    }
    expect(ortSachen(listeVon("fuhrpark"), "fuhrpark", "unterkunft")).toBe(null);
  });
  it("sept fois « LN fehlt » est une seule Sache, comme dans la Lage ; sa ligne déplie ses sept cas", () => {
    const l = listeVon("lnb", LN), [o] = orteVon(l, "lnb"), { sachen } = ortSachen(l, "lnb", o.id);
    expect([bestandDer(l).offen, o.zahl]).toEqual([2, 2]);
    const viele = sachen.find((x) => x.eintraege.length > 1), g = ortGruppe(l, viele.eintraege);
    expect(viele.eintraege.length).toBe(7); expect([g.anzahl, g.einheit, g.ziel.view]).toEqual([7, "offene Punkte", "lage"]);
    expect(viele.eintraege.every((e) => e.ids.some((i) => g.ids.includes(i)))).toBe(true);
  });
  it("une seule épingle ouverte à la fois", () => {
    expect(ortOffen()).toBe(null); ortWaehlen("fuhrpark"); ortWaehlen("verwaltung"); expect(ortOffen()).toBe("verwaltung"); ortWaehlen(null); expect(ortOffen()).toBe(null);
  });
});

describe("⑤ la ligne de Smart sous le plan (« Start »)", () => {
  const JETZT = Date.parse("2030-01-09T09:00:00Z"), WER = () => "einsatzleiter|probe@beispiel.test", SMART = { art: "reiter", id: "smart" };
  const lagerNeu = () => { const m = new Map(); return { localStorage: { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); }, removeItem: (k) => { m.delete(k); } } }; };
  it("les plans de rechange de la nuit : le souvenir de l'appareil, avec sa clé et le droit de voir le plan", () => {
    const lager = lagerNeu(), an = () => true, darf = () => true, p = { an, darf, wer: WER, lager };
    expect(nachtMerk(JETZT, p)).toBe(null);   // rien de gardé
    merkSchreiben(WER(), { v: 1, tag: morgenVon(JETZT), satz: "Für morgen liegen 2 Ersatzpläne bereit.", um: JETZT, plaene: [{ id: "a", zustand: "bereit" }, { id: "b", zustand: "bereit" }, { id: "c", zustand: "ohne" }] }, lager);
    expect(nachtMerk(JETZT, p)).toEqual({ um: JETZT, bereit: 2 });
    expect(nachtMerk(JETZT, { ...p, an: () => false })).toBe(null);
    expect(nachtMerk(JETZT, { ...p, darf: () => false })).toBe(null);
    expect(nachtMerk(JETZT, { ...p, wer: () => "fuhrpark|andere@beispiel.test" })).toBe(null);   // un autre compte ne lit rien
    expect(nachtMerk(JETZT + 2 * 864e5, p)).toBe(null);   // le souvenir d'un autre jour ne vaut plus
    expect(planVorschlag({}, JETZT, p)).toEqual({ text: "2 Ersatzpläne für morgen bereit", tat: SMART });
  });
  it("un meilleur plan calculé passe devant, avec SON nombre ; sinon la nuit ; sinon rien", () => {
    const aus = { an: () => false }, plan = (art, zahl) => ({ plan: { wert: { karte: { art, sicht: zahl ? { zahl } : null } } } }), nacht = (bereit) => ({ nacht: { wert: { probe: { gelesen: true, zahl: { bereit } } } } });
    expect(planVorschlag({ ...plan("besser", "+22,5 Std."), ...nacht(3) }, JETZT, aus)).toEqual({ text: "Besserer Plan möglich: +22,5 Std.", tat: SMART });
    expect(planVorschlag({ ...plan("bester"), ...nacht(1) }, JETZT, aus)).toEqual({ text: "1 Ersatzplan für morgen bereit", tat: SMART });
    expect([planVorschlag({ ...plan("voll"), ...nacht(0) }, JETZT, aus), planVorschlag({}, JETZT, aus), planVorschlag({ plan: { stand: "laedt", wert: null } }, JETZT, aus)]).toEqual([null, null, null]);   // jamais « 0 »
  });
});

describe("⑥ les petites portes", () => {
  it("le profil, l'heure, la date, le monde", () => {
    expect([profilVon({ kontext: { drole: "lohn" } }), profilVon({ kontext: { drole: "mitarbeiter" } }), profilVon({ kontext: null }), profilVon(null)]).toEqual(["lohn", "", "", ""]);
    expect([uhrVon(Date.parse("2030-01-09T17:42:00Z")), uhrVon(null), uhrVon(NaN)]).toEqual(["18:42", null, null]);
    expect(tagWort({ jetzt: new Date("2026-12-24T19:00:00Z") })).toBe("Do, 24. Dez.");
    expect(tagWort({ jetzt: new Date("2026-12-24T23:30:00Z") })).toBe("Fr, 25. Dez.");   // le jour de Berlin
    expect(zeitVon({ jetzt: "pas une date" }).getTime()).toBeGreaterThan(0);
    expect([fileWeltVon({ fileWelt: () => { throw new Error("pas lu"); } }), fileWeltVon({}), planVon({})().weeks]).toEqual([null, null, undefined]);
  });
  it("les ordres qui attendent un « Ja » ; pas lus : null", () => {
    expect([wartenAufJa(null), wartenAufJa([]), wartenAufJa([{ stand: "offen" }, { stand: " offen " }, { stand: "erledigt" }, null])]).toEqual([null, 0, 2]);
  });
  it("l'heure de la dernière lecture réelle", () => {
    const l = listeVon("fuhrpark"), t = Date.parse("2030-01-09T07:05:00Z");
    expect(standUhr({ ...l, stand: { gelesen: t } }, null)).toBe("08:05");
    expect(standUhr({ ...l, stand: null }, { gelesenAm: new Date(t).toISOString() })).toBe("08:05");
    expect(standUhr({ ...l, stand: null, gelesen: false }, { gelesenAm: new Date(t).toISOString() })).toBe(null);
  });
  it("un geste passe par la porte du moment, jamais par une vieille", () => {
    const aus = [], ref = { current: { setReiter: (id) => aus.push(["alt", id]) } }, auf = tatAus({ art: "reiter", id: "heute" }, ref);
    ref.current = { setReiter: (id) => aus.push(["neu", id]), stellen: (s) => aus.push(["frage", s]), tueren: { gehZu: (z) => { aus.push(["ziel", z.view]); return true; } } };
    auf(); tatAus({ art: "frage", satz: "Wer fehlt morgen?" }, ref)(); expect(tatAus({ art: "ziel", ziel: { view: "plan" } }, ref)()).toBe(true);
    expect(aus).toEqual([["neu", "heute"], ["frage", "Wer fehlt morgen?"], ["ziel", "plan"]]);
    ref.current = {}; expect(tatAus({ art: "ziel", ziel: { view: "plan" } }, ref)()).toBe(false);
    expect([tatAus(null, ref), tatAus({ art: "anders" }, ref)]).toEqual([null, null]);
  });
});

describe("⑦ « Start », la première page", () => {
  const HIER = path.join(process.cwd(), "src/modules/wilyPlattform1224"), IMPORT = /(?:^|;)\s*(?:import|export)\s(?:[^"'`;]*?\sfrom\s*)?["'](\.{1,2}\/[^"'?]+)["']/gm;
  /** Les fichiers qui voyagent avec `von` : ses imports statiques, suivis jusqu'au bout. `import()` ne compte pas : il part plus tard. */
  const mitreisend = (von) => {
    const da = new Set(), offen = [von];
    while (offen.length) { const f = offen.pop(); if (da.has(f) || !fs.existsSync(f)) continue; da.add(f); if (/\.jsx?$/.test(f)) for (const m of fs.readFileSync(f, "utf8").matchAll(IMPORT)) { const p = path.resolve(path.dirname(f), m[1]); offen.push(/\.\w+$/.test(p) ? p : [`${p}.js`, `${p}.jsx`, path.join(p, "index.js")].find((x) => fs.existsSync(x)) || p); } }
    return [...da].map((f) => path.relative(path.join(process.cwd(), "src"), f));
  };
  it("n'emporte ni l'onglet « Smart », ni un moteur, ni un Worker", () => {
    const l = mitreisend(path.join(HIER, "Plattform.jsx")); expect(l).toContain("modules/wilyPlattform1224/Start.jsx"); expect(l).toContain("modules/wilyPlattform1224/daten/smartStand.js"); expect(l.length).toBeGreaterThan(100);   // le suivi marche
    expect(l.filter((f) => /SmartReiter|besterPlan\/rechnen|zwillingNacht\/(rechnen|probe)|zwillingBericht\/lesen|zielPlan1224|zwillingModell|simkern|optimum|\.worker\./.test(f))).toEqual([]);
  });
  it("« Smart » et « Aufträge » partent d'avance quand l'app se repose (Inhalt.jsx) : quelques petits fichiers de plus que « Start » et le champ de Wily, aucun moteur", () => {
    const da = new Set(["wilyPlattform1224/Plattform.jsx", "assistent/components/AssistentFrage.jsx"].flatMap((f) => mitreisend(path.join(process.cwd(), "src/modules", f))));
    const mehr = ["SmartReiter.jsx", "AuftraegeReiter.jsx"].flatMap((f) => mitreisend(path.join(HIER, f))).filter((f) => !da.has(f)); expect(mehr).toContain("modules/wilyPlattform1224/AuftraegeReiter.jsx");
    expect(mehr.filter((f) => !f.startsWith("modules/wilyPlattform1224/")).sort()).toEqual(["lib/zwilling/fallWeg1226.js" /* JUMEAU-1 : le chemin d'une affaire, huit lignes */, "modules/assistent/wilyAuftraege.js", "modules/einsatzsteuerung/besterPlan/sicht.js",
      "modules/zwillingNeu/ablaeufe/lohnSchalter.js", "modules/zwillingNeu/ablaeufe/lohnSicht.js", "modules/zwillingNeu/entscheidung/tor.jsx", "modules/zwillingNeu/kern/wiederOben.js" /* ZWILLING-SMART-3 : wieder offen, vierzig Zeilen */, "modules/zwillingNeu/mein/rollen.js"]);   // 25.12. : la hauteur de la page, pour le retour de la ville ; le mois de paie : la porte et la mémoire seules, la chaîne se charge à la demande
  });
  it("les calculs ont un seul départ : l'onglet « Smart » ouvert", () => {
    const text = (n) => fs.readFileSync(path.join(HIER, n), "utf8"), alle = [...fs.readdirSync(HIER), ...fs.readdirSync(path.join(HIER, "daten")).map((f) => `daten/${f}`)].filter((f) => /\.jsx?$/.test(f));
    expect(alle.filter((f) => /offen: true/.test(text(f)))).toEqual(["SmartReiter.jsx"]); expect(alle.filter((f) => /SMART\.(holen|nochmal)\(/.test(text(f)))).toEqual(["SmartReiter.jsx", "daten/smartStand.js"]);
    expect(text("daten/smartStand.js")).toMatch(/if \(!offen \|\| halt/);
  });
});

describe("⑧ « Planspiel » : oui, non, pas encore lu", () => {
  const ROLLE = { chefin: "geschaeftsfuehrung", einsatzleiter: "einsatzleiter", master: "administrator" }, wer = (drole) => setVerlaufAkteur({ name: "Alba Testmann", drole }), DARF = ["master", "chefin", "einsatzleiter"];
  const tabelle = (...profile) => { setRechteKatalog(["planspiel.lesen", "planspiel.simulieren"]); setRechteZeilen([{ rolle: "lohn", permission: "planspiel.lesen" }, ...profile.flatMap((p) => ["planspiel.lesen", "planspiel.simulieren"].map((permission) => ({ rolle: ROLLE[p], permission })))]); };
  it("la personne n'est pas encore là : null, et seulement pour les profils qui l'ont d'habitude ; elle arrive : oui", () => {
    KARTE["planspiel:rechte_1223"] = "an";
    expect(BUERO.filter((p) => planspielDarf(p) === null)).toEqual(BUERO.filter((p) => DARF.includes(p))); expect(BUERO.filter((p) => !DARF.includes(p)).map(planspielDarf)).toEqual(BUERO.filter((p) => !DARF.includes(p)).map(() => false));
    for (const p of DARF) { wer(p); expect(planspielDarf(p), p).toBe(true); }   // la table n'est pas lue : la règle du code, comme partout dans l'app
    expect([planspielDarf(""), planspielDarf(null)]).toEqual([false, false]);
  });
  it("la table est lue : elle décide, et « non » est un non", () => {
    KARTE["planspiel:rechte_1223"] = "an"; wer("chefin"); tabelle("chefin"); expect(planspielDarf("chefin")).toBe(true);
    tabelle("master"); expect(planspielDarf("chefin")).toBe(false); wer("fuhrpark"); expect(planspielDarf("fuhrpark")).toBe(false);
  });
  it("la clé des droits éteinte : la règle d'hier, qui voit le bouton de la ville ; jamais « pas encore lu »", () => {
    expect(DARF.map(planspielDarf)).toEqual([false, false, false]);
    KARTE["planspiel:fassung_1223"] = "an"; expect([planspielDarf("chefin"), planspielDarf("fuhrpark")]).toEqual([true, false]);
  });
});
