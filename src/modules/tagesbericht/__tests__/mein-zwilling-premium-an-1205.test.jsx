// ============================================================
//  HOTFIX « MEIN ZWILLING PREMIUM » (clé client ui:mein_zwilling_premium_1205 = "an") — le rendu sous la clé.
//   ① tout vide (une fonction, rien en cours) : UNE carte calme, l'icône au trait (svg, pas d'emoji), « Heute liegt nichts
//      bei dir », une ligne qui résume les domaines, la Vertretung en une ligne ; aucune pastille, aucun « Kein… » répété ;
//   ② une section (Aufträge seuls) : une carte, la pastille 1, les domaines vides en une ligne discrète ;
//   ③ tout plein : Schritte, Aufträge, Signale, Vertretung dans cet ordre ; pastilles = nombres ; « action » seulement
//      sur Schritte et Aufträge ouverts ; les mêmes gestes (data-geste) qu'hier ;
//   ④ Vertretung seule : la carte calme, et la Vertretung en liste compacte (nom affiché, fonction, jour, rang) ;
//   ⑤ en-tête : titre, phrase, date du jour « Mittwoch, 9. Dezember 2026 » (jour du serveur), chips (Vertretung marquée),
//      aucun ModulKopf héros ; sans fonction : le texte d'hier (MZ_LEER) dans la carte calme ; échec et chargement : textes d'hier ;
//   ⑥ rien d'autre lu : aucune uuid, aucun montant.
//  Données inventées.
// ============================================================
import { describe, it, expect, afterEach, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import MeinZwilling, { MZ_LEER, MZ_NICHT_GELESEN, MZ_TITEL, MZ_SATZ } from "../components/MeinZwilling.jsx";
import MeinZwillingPremium, { MeinZwillingPremiumHinweis, MZP_RUHE_TITEL, MZP_RUHE_SATZ, MZP_VERTRETUNG_LEER } from "../components/MeinZwillingPremium.jsx";
import { tagLang } from "../meinZwillingTag.js";
import { ZUSTAENDE } from "./mein-zwilling-premium-daten.js";

beforeEach(() => { schalterLeserSetzen(() => ({ "tagesbericht:modul": "an", "zwilling:mein_zwilling_1205": "an", "ui:mein_zwilling_premium_1205": "an" })); });
afterEach(() => { schalterLeserSetzen(null); });
const rendu = (z) => renderToStaticMarkup(<MeinZwilling start={ZUSTAENDE[z]} heute="2026-12-09" />);
const anker = (h) => [...h.matchAll(/data-anker="(mein-zwilling\.[a-z]+)"/g)].map((m) => m[1]);
const zahlen = (h) => [...h.matchAll(/class="tb-mz-zahl">(\d+)</g)].map((m) => +m[1]);
const KEIN = /\bKein(e|er)? /g;

describe("① tout vide", () => {
  it("une seule carte calme, l'icône au trait, une ligne de résumé, la Vertretung en une ligne", () => {
    const h = rendu("ruhe");
    expect(h).toContain('data-premium="ja"');
    expect(h).toContain('data-ruhe="ja"');
    expect(anker(h)).toEqual(["mein-zwilling.kopf", "mein-zwilling.ruhe", "mein-zwilling.vertretung"]);
    expect((h.match(/<section/g) || []).length).toBe(1);
    expect(h).toMatch(/<svg class="sx-ic"[^>]*stroke="currentColor"/);
    expect(h).not.toMatch(/\p{Extended_Pictographic}/u);
    for (const t of [MZP_RUHE_TITEL, MZP_RUHE_SATZ, MZP_VERTRETUNG_LEER]) expect(h).toContain(t);
    expect(MZP_RUHE_SATZ).toMatch(/Schritte.*Aufträge.*Signale/);
    expect(zahlen(h)).toEqual([]);
    expect(h.match(KEIN) || []).toHaveLength(1);   // une seule phrase « Keine … », pas quatre
    expect(h).not.toMatch(/data-geste=/);
  });
});

describe("② une section", () => {
  it("Aufträge seuls : une carte, pastille 1, action ; les vides en une ligne discrète", () => {
    const h = rendu("eins");
    expect(anker(h)).toEqual(["mein-zwilling.kopf", "mein-zwilling.auftraege", "mein-zwilling.ruhig"]);
    expect(zahlen(h)).toEqual([1]);
    expect(h).toContain("tb-mzp-karte tb-mzp-karte--aktion");
    expect(h).toContain("Ruhig: keine offenen Schritte · keine Signale · keine Vertretung in den nächsten 14 Tagen");
    expect((h.match(/data-geste="uebernehmen"/g) || []).length).toBe(1);
  });
});

describe("③ tout plein", () => {
  it("l'ordre, les pastilles, l'action seulement là où il faut agir, les gestes d'hier", () => {
    const h = rendu("fuhrpark");
    expect(anker(h)).toEqual(["mein-zwilling.kopf", "mein-zwilling.schritte", "mein-zwilling.auftraege", "mein-zwilling.signale", "mein-zwilling.vertretung"]);
    expect(zahlen(h)).toEqual([2, 2, 2]);
    expect((h.match(/tb-mzp-karte--aktion/g) || []).length).toBe(2);
    expect(h).not.toContain("mein-zwilling.ruhig");
    expect((h.match(/data-geste="weitergeben"/g) || []).length).toBe(1);
    expect((h.match(/data-geste="erledigt"/g) || []).length).toBe(2);
    expect((h.match(/data-geste="uebernehmen"/g) || []).length).toBe(1);
    for (const t of ["Fahrzeug prüfen und Schäden melden", "Fahrzeugwechsel · Schritt 1 von 3", "Von dir übernommen", "Ich vertrete", "Lena Lager", "Mich vertreten", "Quentin Qualität", "Rang 1"]) expect(h, t).toContain(t);
    expect(h.match(KEIN) || []).toHaveLength(0);
  });
  it("Aufträge tous übernommen : la carte reste, sans action", () => {
    const d = { ...ZUSTAENDE.eins, auftraege: ZUSTAENDE.eins.auftraege.map((a) => ({ ...a, empfang: { art: "uebernommen", von_mir: true } })) };
    const h = renderToStaticMarkup(<MeinZwilling start={d} heute="2026-12-09" />);
    expect(h).toContain("mein-zwilling.auftraege");
    expect(h).not.toContain("tb-mzp-karte--aktion");
  });
});

describe("④ Vertretung seule", () => {
  it("la carte calme, puis la Vertretung compacte : nom affiché, fonction, jour, rang", () => {
    const h = rendu("vertretung");
    expect(anker(h)).toEqual(["mein-zwilling.kopf", "mein-zwilling.ruhe", "mein-zwilling.vertretung"]);
    expect(h).not.toContain(MZP_VERTRETUNG_LEER);
    expect(h).toContain("Vera Verwaltung</span><span class=\"tb-mz-meta\">Verwaltung · 11.12. · Rang 2");
    expect(h).toContain("Quentin Qualität</span><span class=\"tb-mz-meta\">Fuhrpark · Rang 1 · heute");
    expect(zahlen(h)).toEqual([]);
  });
});

describe("⑤ en-tête et états d'hier", () => {
  it("titre, phrase, date du jour du serveur, chips ; aucun héros", () => {
    const h = rendu("fuhrpark");
    expect(h).toContain(`<h2>${MZ_TITEL}</h2>`);
    expect(h).toContain(MZ_SATZ);
    expect(h).toContain('<time class="tb-mzp-datum" dateTime="2026-12-09">Mittwoch, 9. Dezember 2026</time>');
    expect(h).toContain('class="tb-mz-funktion tb-mz-funktion--vertretung" data-funktion="lager"');
    expect(h).not.toMatch(/modul-kopf|\.held/);
    expect(tagLang("2026-03-29")).toBe("Sonntag, 29. März 2026");   // jour du passage à l'heure d'été : calendrier, pas de fuseau
    expect(tagLang("")).toBe("");
  });
  it("sans fonction : le texte d'hier dans la carte calme ; échec, Abläufe non lus, chargement : les textes d'hier", () => {
    const l = rendu("leer");
    expect(l).toContain('data-leer="ja"');
    expect(l).toContain(MZ_LEER);
    expect(anker(l)).toEqual(["mein-zwilling.kopf", "mein-zwilling.leer"]);
    const f = rendu("fehler");
    expect(f).toContain(MZ_NICHT_GELESEN);
    expect(f).toContain('data-premium="ja"');
    expect(f).not.toContain(MZ_LEER);
    expect(rendu("schritteFehlen")).toContain("Abläufe nicht gelesen.");
    const w = renderToStaticMarkup(<MeinZwilling lesen={() => new Promise(() => {})} heute="2026-12-09" />);
    expect(w).toContain("Wird geladen");
    expect(w).toContain('data-premium="ja"');
  });
});

describe("⑥ rien d'autre", () => {
  it("aucune uuid, aucun montant", () => {
    for (const z of ["fuhrpark", "material", "ruhe", "vertretung", "eins"]) {
      const h = rendu(z);
      expect(h, z).not.toMatch(/[0-9a-f]{8}-[0-9a-f]{4}-/);
      expect(h, z).not.toMatch(/€|EUR\b/);
    }
  });
});

describe("⑦ rendu sans props (banc audit-schirm-rendu, M13 21:35Z)", () => {
  it("le rendu premium et son état d'attente ne tombent pas et n'écrivent ni « undefined » ni « NaN » ; textes d'hier", () => {
    for (const el of [<MeinZwillingPremium key="a" />, <MeinZwillingPremium key="b" daten={null} />, <MeinZwillingPremium key="c" daten="kaputt" />, <MeinZwillingPremiumHinweis key="d" />]) {
      const h = renderToStaticMarkup(el);
      expect(h).not.toMatch(/undefined|NaN|\[object Object\]|Invalid Date/);
      expect(h).toContain(`<h2>${MZ_TITEL}</h2>`);
      expect(h).toContain(MZ_SATZ);
    }
    expect(renderToStaticMarkup(<MeinZwillingPremium />)).toContain(MZ_LEER);
  });
});
