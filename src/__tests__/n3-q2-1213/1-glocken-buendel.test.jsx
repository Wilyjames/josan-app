// ============================================================
//  N3 · reste Q2 (13.12.2026), point 1 — « une cloche par sujet et par jour
//  au lieu de N » (concept, ligne 6.K1 : une par événement et par profil,
//  regroupée, triée). Clé `n3:q2_reste_1213`.
//
//  LE MANQUE (clé AUS) : cinq « Tankbeleg fehlt » du même jour font cinq
//  lignes dans le panneau et « 5 » sur la pastille.
//  LA CORRECTION (clé AN) : une ligne « Tankbeleg fehlt · 5× heute », « 1 » sur
//  la pastille ; kritisch jamais caché dans un paquet ; un autre jour = un autre
//  paquet ; un autre sujet = un autre paquet ; le paquet se déplie sur ses
//  membres, et chaque membre garde ses gestes et sa propre lesemarke.
//
//  Vrai magasin (KV en mémoire, le chemin de production MEM), vrai panneau
//  (react-dom/server). Données inventées.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import * as F from "../../data/backendFlag.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { _kvBackend, _resetDemo } from "../../modules/notifications/repository.js";
import { zaehleUngelesen } from "../../modules/notifications/logic.js";
import NotificationCenter, { Eintrag } from "../../modules/notifications/components/NotificationCenter.jsx";
import BuendelZeile from "../../modules/notifications/components/glockeBuendel1213.jsx";
import {
  BUENDEL_SCHALTER, buendelAn, tagesBuendeln, buendelnAbschnitte, zaehleBuendel, istBuendel,
  buendelSchluessel, betreffSchluessel, buendelTagWort, buendelLabel,
} from "../../modules/notifications/tagesBuendel1213.js";

const WHO = { art: "ma", id: "testkraft-07" };
const JETZT = new Date("2026-12-13T11:00:00Z");   // 12:00 à Berlin
const vorMin = (m) => new Date(JETZT.getTime() - m * 60000).toISOString();

const an = () => { F._readFromFuerBank({ [BUENDEL_SCHALTER]: "an" }); schalterLeserSetzen(F.readFromKarte); };
const aus = () => { F._readFromFuerBank({}); schalterLeserSetzen(F.readFromKarte); };

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(JETZT);
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false); _resetDemo && _resetDemo();
  setVerlaufAkteur({ name: "Testkraft", rolle: "mitarbeiter" });
  aus();
});
afterEach(() => { F._readFromFuerBank({}); schalterLeserSetzen(F.readFromKarte); vi.useRealTimers(); });

const beleg = (i, extra = {}) => ({
  an: "ma:testkraft-07", typ: "beleg_fehlt", prioritaet: "wichtig", id: "beleg:" + i,
  titel: "Tankbeleg fehlt", text: "Fahrzeug B-JS " + (100 + i), created_at: vorMin(10 + i * 7), ...extra,
});
const fuenf = async () => { for (let i = 0; i < 5; i++) await _kvBackend.sende(beleg(i)); };
const liste = () => _kvBackend.list(WHO);
const panel = (l) => renderToStaticMarkup(<NotificationCenter list={l} onOeffnen={() => {}} onAktion={() => {}} onAlleGelesen={() => {}} />);
const zeilen = (html) => (html.match(/class="nc-item /g) || []).length;
const paeckchen = (html) => (html.match(/data-anker="glocke\.buendel"/g) || []).length;
const badge = (l) => (buendelAn() ? zaehleBuendel(l) : zaehleUngelesen(l));   // la ligne même de NotificationBell.jsx:65

describe("① le manque : clé AUS, cinq glocken du même sujet = cinq lignes, « 5 »", () => {
  it("AUS reproduit N lignes et N à la pastille, aucune ligne-paquet", async () => {
    await fuenf();
    const l = await liste();
    expect(l).toHaveLength(5);
    const html = panel(l);
    expect(zeilen(html)).toBe(5);
    expect(paeckchen(html)).toBe(0);
    expect(badge(l)).toBe(5);
  });
  it("AUS : un autre mot que « an » laisse la clé éteinte", async () => {
    F._readFromFuerBank({ [BUENDEL_SCHALTER]: "ein" }); schalterLeserSetzen(F.readFromKarte);
    await fuenf();
    expect(buendelAn()).toBe(false);
    expect(zeilen(panel(await liste()))).toBe(5);
  });
});

describe("② la correction : clé AN, une ligne et « 1 »", () => {
  it("AN : une ligne « Tankbeleg fehlt · 5× heute », aucune glocke seule, pastille 1", async () => {
    an(); await fuenf();
    const l = await liste();
    const html = panel(l);
    expect(paeckchen(html)).toBe(1);
    expect(zeilen(html), "replié : les membres ne sont pas montés").toBe(0);
    expect(html).toContain('data-anzahl="5"');
    expect(html).toContain("5×");
    expect(html).toContain("heute");
    expect(badge(l)).toBe(1);
    const [b] = tagesBuendeln(l);
    expect(buendelLabel(b, JETZT)).toBe("Tankbeleg fehlt · 5× heute");
    expect(b.mitglieder.map((n) => n.id), "le plus récent d'abord").toEqual(["beleg:0", "beleg:1", "beleg:2", "beleg:3", "beleg:4"]);
    expect(b.offen).toBe(true);
    expect(b.prioritaet).toBe("wichtig");
  });
  it("AN : la section « Zu erledigen » compte une ligne, comme la pastille", async () => {
    an(); await fuenf();
    const html = panel(await liste());
    expect(html).toMatch(/Zu erledigen<i>1<\/i>/);
  });
  it("AN : un membre seul n'est pas un paquet — la glocke reste elle-même (le même objet)", () => {
    const n = beleg(0);
    const r = tagesBuendeln([n]);
    expect(r).toHaveLength(1);
    expect(r[0]).toBe(n);
    expect(istBuendel(r[0])).toBe(false);
  });
});

describe("③ kritisch n'entre jamais dans un paquet", () => {
  it("trois kritisch du même sujet restent trois lignes et comptent trois fois", async () => {
    an();
    for (let i = 0; i < 3; i++) await _kvBackend.sende(beleg(i, { id: "krit:" + i, typ: "dokument_laeuft_ab", titel: "Dokument läuft ab", prioritaet: "kritisch" }));
    await fuenf();
    const l = await liste();
    expect(l.filter((n) => n.prioritaet === "kritisch").every((n) => buendelSchluessel(n) === null)).toBe(true);
    const r = tagesBuendeln(l);
    expect(r).toHaveLength(4);
    expect(r.slice(0, 3).every((z) => !istBuendel(z) && z.prioritaet === "kritisch"), "kritisch d'abord, une par glocke").toBe(true);
    expect(istBuendel(r[3])).toBe(true);
    const html = panel(l);
    expect(zeilen(html)).toBe(3);
    expect(paeckchen(html)).toBe(1);
    expect(badge(l)).toBe(4);
  });
});

describe("④ un autre jour, un autre sujet : un autre paquet", () => {
  it("deux jours de Berlin = deux paquets ; minuit se lit à Berlin, pas en UTC", async () => {
    an();
    await fuenf();
    // 13.12 00:30 Berlin = 12.12 23:30 UTC : c'est le 13 (heute) à Berlin
    await _kvBackend.sende(beleg(10, { created_at: "2026-12-12T23:30:00Z" }));
    for (let i = 20; i < 23; i++) await _kvBackend.sende(beleg(i, { created_at: `2026-12-12T1${i - 20}:00:00Z` }));
    const l = await liste();
    const r = tagesBuendeln(l);
    expect(r).toHaveLength(2);
    expect(r.map((b) => [b.tag, b.anzahl])).toEqual([["2026-12-13", 6], ["2026-12-12", 3]]);
    expect(buendelTagWort(r[1].tag, JETZT)).toBe("gestern");
    expect(buendelTagWort("2026-12-07", JETZT)).toBe("am 07.12.");
    expect(badge(l)).toBe(2);
    expect(paeckchen(panel(l))).toBe(2);
  });
  it("même typ, autre titre = autre sujet ; même titre, autre typ = autre sujet", () => {
    an();
    const l = [
      beleg(0), beleg(1),
      beleg(2, { titel: "Kilometerstand fehlt" }), beleg(3, { titel: "Kilometerstand fehlt" }),
      beleg(4, { typ: "hinweis" }), beleg(5, { typ: "hinweis" }),
    ];
    const r = tagesBuendeln(l);
    expect(r).toHaveLength(3);
    expect(r.every((b) => istBuendel(b) && b.anzahl === 2)).toBe(true);
    expect(betreffSchluessel({ typ: " Beleg_Fehlt ", titel: "Tankbeleg  fehlt" })).toBe(betreffSchluessel(beleg(0)));
  });
  it("sans date lisible : jamais regroupée", () => {
    const r = tagesBuendeln([beleg(0, { created_at: null }), beleg(1, { created_at: "kaputt" })]);
    expect(r).toHaveLength(2);
    expect(r.some(istBuendel)).toBe(false);
  });
  it("tri : priorité puis récence", () => {
    const r = tagesBuendeln([
      beleg(0, { prioritaet: "info", titel: "Neue Mitteilung", created_at: vorMin(1) }),
      beleg(1, { prioritaet: "info", titel: "Neue Mitteilung", created_at: vorMin(2) }),
      beleg(2, { created_at: vorMin(50) }), beleg(3, { created_at: vorMin(60) }),
      beleg(4, { titel: "Kilometerstand fehlt", created_at: vorMin(5) }), beleg(5, { titel: "Kilometerstand fehlt", created_at: vorMin(6) }),
    ]);
    expect(r.map((b) => b.titel)).toEqual(["Kilometerstand fehlt", "Tankbeleg fehlt", "Neue Mitteilung"]);
  });
});

describe("⑤ déplier, et chaque membre garde ses gestes et sa lesemarke", () => {
  it("déplié : les cinq membres sont les lignes de la cloche, chacune avec son geste", async () => {
    an(); await fuenf();
    const [b] = tagesBuendeln(await liste());
    const html = renderToStaticMarkup(<BuendelZeile b={b} Zeile={Eintrag} now={JETZT} startAuf onOeffnen={() => {}} onAktion={() => {}} />);
    expect(html).toContain('aria-expanded="true"');
    expect(zeilen(html)).toBe(5);
    for (let i = 0; i < 5; i++) expect(html).toContain(`data-anker="glocke.aktion-nav" data-id="beleg:${i}"`);
    expect((html.match(/class="nc-neu"/g) || []).length).toBe(5);
    const zu = renderToStaticMarkup(<BuendelZeile b={b} Zeile={Eintrag} now={JETZT} onOeffnen={() => {}} onAktion={() => {}} />);
    expect(zu).toContain('aria-expanded="false"');
    expect(zeilen(zu)).toBe(0);
  });
  it("un membre lu : sa marque seule tombe, le paquet reste « offen » et compte 1 ; tous lus : 0", async () => {
    an(); await fuenf();
    await _kvBackend.markGelesen(WHO, "beleg:2");
    let l = await liste();
    expect(l.find((n) => n.id === "beleg:2").gelesen_am).toBeTruthy();
    expect(l.filter((n) => !n.gelesen_am)).toHaveLength(4);
    let [b] = tagesBuendeln(l);
    expect(b.anzahl).toBe(5);
    expect(b.ungelesen).toBe(4);
    expect(badge(l)).toBe(1);
    const html = renderToStaticMarkup(<BuendelZeile b={b} Zeile={Eintrag} now={JETZT} startAuf onOeffnen={() => {}} onAktion={() => {}} />);
    expect(html).toContain("4 ungelesen");
    expect((html.match(/class="nc-neu"/g) || []).length).toBe(4);
    // « Alle als gelesen markieren » : la même porte qu'hier, pour tous les membres
    await _kvBackend.markAlleGelesen(WHO);
    l = await liste();
    expect(l.every((n) => n.gelesen_am)).toBe(true);
    expect(badge(l)).toBe(0);
    [b] = tagesBuendeln(l);
    expect(b.offen).toBe(false);
    const sek = buendelnAbschnitte({ zuErledigen: [], infos: l });
    expect(sek.infos).toHaveLength(1);
    expect(istBuendel(sek.infos[0])).toBe(true);
    // AUS, la même liste lue rend la pastille d'hier
    aus();
    expect(badge(l)).toBe(0);
  });
  it("le regroupement se fait section par section : ce qui reste à faire ne se mêle pas à ce qui est réglé", () => {
    const o1 = beleg(0), o2 = beleg(1), lu1 = beleg(2, { gelesen_am: vorMin(1) }), lu2 = beleg(3, { gelesen_am: vorMin(1) });
    const r = buendelnAbschnitte({ zuErledigen: [o1, o2], infos: [lu1, lu2] });
    expect(r.zuErledigen).toHaveLength(1);
    expect(r.zuErledigen[0].mitglieder).toEqual([o1, o2]);
    expect(r.zuErledigen[0].offen).toBe(true);
    expect(r.infos).toHaveLength(1);
    expect(r.infos[0].offen).toBe(false);
    an();
    expect(zaehleBuendel([o1, o2, lu1, lu2]), "seul le paquet ouvert compte").toBe(1);
  });
});
