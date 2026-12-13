// ============================================================
//  Z1 · BANC « RACCORDEMENTS 3 ET 6 » (clé zwilling:raccord_36_1213).
//   ① AUS = hier : aucune carte, aucun onglet, aucune lecture, aucun hook (les hôtes d'hier, au caractère près)
//   ② raccordement 3 : le lieu (Unterkunft, Fahrgemeinschaft, Material, LV) — une source non lue = « nicht gemessen »
//   ③ raccordement 3 : les candidats rangés par effet (trajet, lit) ; le lieu ne départage pas ; la raison en allemand
//   ④ raccordement 3 : les postes non pourvus en heures (même mesure que l'aperçu d'impact) ; propositions par effet
//   ⑤ raccordement 6 : les leçons qui valent pour ce client ou cette fonction, à côté de la Machbarkeit et des Ketten
//   ⑥ raccordement 6 : Bilanz en heures si mesurable, sinon en nombre de cas ; Radar en carte courte (droit respecté)
//   ⑦ les hôtes AN : Planungs-Assistent « Wirkung », Vorschlag du Planungsassistent, Bilanz, Lage
//   ⑧ le rendu : aucun <select>, aucun champ date, aucun montant, aucun texte technique ; bouton désactivé = title
//  Données INVENTÉES, aucune personne réelle.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

const KARTE = { an: new Set() };
// Un stockage du navigateur minimal (la bulle du Zwilling y relit le brouillon) : aucun DOM n'est monté.
const SPEICHER = new Map();
globalThis.localStorage = { getItem: (k) => (SPEICHER.has(k) ? SPEICHER.get(k) : null), setItem: (k, v) => { SPEICHER.set(k, String(v)); },
  removeItem: (k) => { SPEICHER.delete(k); }, clear: () => SPEICHER.clear() };
vi.mock("../../../data/backendFlag.js", async (orig) => {
  const echt = await orig();
  return { ...echt, schalterAn: (k) => KARTE.an.has(k) };
});

import { R36_SCHALTER, r36An } from "../r36/schalter.js";
import { ortsLage, wirkungsRangliste, kandidatAchsen, lueckeInStunden, lueckeText, vorschlaegeNachWirkung, STAND } from "../r36/klassement.js";
import { lehrenNebenan, gerettet, gerettetText, radarKurz, kundeAusWochen } from "../r36/gedaechtnis.js";
import WirkungsRang from "../r36/WirkungsRang.jsx";
import VorschlagWirkung, { LueckeStunden } from "../r36/VorschlagWirkung.jsx";
import LehrenNebenan from "../r36/LehrenNebenan.jsx";
import RadarKurzKarte from "../r36/RadarKurzKarte.jsx";
import BilanzStunden from "../r36/BilanzStunden.jsx";
import AssistentPanel from "../../einsatzsteuerung/components/AssistentPanel.jsx";
import PlanungsPanel from "../../einsatzsteuerung/components/PlanungsPanel.jsx";
import BilanzWoche from "../../smart/components/BilanzWoche.jsx";
import { zwillingMelden } from "../etape5/zwillingStand.js";
import { ZWILLING_SPEICHER } from "../../einsatzsteuerung/zwillingBlase.js";
import { wochenbildEintragen } from "../../../lib/smart/bilanzWoche.js";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { LEHREN_QK } from "../../../lib/erfahrung/repository.js";

const WURZEL = path.resolve(__dirname, "../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const an = () => KARTE.an.add(R36_SCHALTER);
/** Q3 (13.12) : l'hôte AN monte « Aus der Erfahrung », qui lit les leçons par react-query (même clé que la Lage) :
 *  rendu sous un QueryClient, les leçons posées d'avance (`lehren`, sinon une liste vide), aucune lecture réseau. */
const mitQuery = (el, lehren = []) => {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  qc.setQueryData([...LEHREN_QK, "lage"], lehren);
  return h(QueryClientProvider, { client: qc }, el);
};

// Données inventées : trois personnes, un chantier.
const SD = { mitarbeiter: [
  { id: "m1", name: "Testperson A", start: "Am Ring 1, 60311 Frankfurt" },   // même PLZ : nah
  { id: "m2", name: "Testperson B", start: "Weg 2, 10115 Berlin" },          // ailleurs : fern
  { id: "m3", name: "Testperson C", start: "" },                             // sans adresse : nicht gemessen
] };
const ADR = "Baustr. 5, 60311 Frankfurt";
const CTX = { sd: SD };
const WELT = {
  unterkunftFehlt: [{ baustelle: "Baustelle Nord", sid: "s1" }],
  fahrtNachPlanaenderung: [],
  materialNichtBereit: [{ baustelle: "Baustelle Nord" }],
  lvAlarm: [{ id: "p1", name: "Baustelle Nord Los 2" }],
};

beforeEach(() => { KARTE.an = new Set(); zwillingMelden(null); try { localStorage.clear(); } catch { /* sans stockage */ } });

describe("① AUS = hier", () => {
  it("la clé est éteinte par défaut", () => { expect(r36An()).toBe(false); });
  it("chaque pièce neuve ne rend rien, sans hook (hors QueryClientProvider aussi)", () => {
    expect(r(h(LehrenNebenan, { baustelle: "Baustelle Nord", kunde: "Kunde A" }))).toBe("");
    expect(r(h(BilanzStunden, { bilanz: { angenommen: { gelesen: true, liste: [] } } }))).toBe("");
  });
  it("Planungs-Assistent : pas d'onglet « Wirkung »", () => {
    const html = r(h(AssistentPanel, { kandidaten: ["Testperson A"], ctx: CTX, baustelle: "Baustelle Nord" }));
    expect(html).not.toContain("w4-sektion-wirkung");
    expect(html).not.toContain("z36");
  });
  it("Bilanz : aucune carte d'heures", () => {
    const html = r(h(BilanzWoche, { wochen: [] }));
    expect(html).not.toContain("bilanz.gerettet");
  });
  it("les hôtes gardent leur forme : chaque ajout est derrière la clé, sur une ligne existante", () => {
    const panel = lies("src/modules/einsatzsteuerung/components/AssistentPanel.jsx");
    expect(panel).toMatch(/\.\.\.\(r36An\(\) \? \[\["wirkung"/);
    expect(panel).toMatch(/sektion === "wirkung" && r36An\(\)/);
    const plan = lies("src/modules/einsatzsteuerung/components/PlanungsPanel.jsx");
    expect(plan).toMatch(/r36 && r && r\.gemessen/);
    expect(plan).toMatch(/r36W \? <LueckeStunden/);
    const lage = lies("src/modules/smart/components/Lage.jsx");
    expect(lage).toMatch(/\{r36An\(\) \? <RadarKurzKarte [^]*: <RadarKarte r=\{radar\}/);
    expect(lies("src/modules/ketten/components/ErsatzKetteHost.jsx")).toContain('<LehrenNebenan ort="kette"');
    expect(lies("src/modules/projekte/components/MachbarkeitPanel.jsx")).toContain('<LehrenNebenan ort="machbarkeit"');
    expect(panel).toContain('<LehrenNebenan ort="planungsassistent"');   // Q3 : raccordement 6, le Planungsassistent lit les leçons
  });
  it("App.jsx, la paie et AbwesenheitenView ne sont pas touchés par ce lot", () => {
    for (const f of ["src/modules/zwillingRegler/r36/klassement.js", "src/modules/zwillingRegler/r36/gedaechtnis.js"]) {
      const s = lies(f);
      expect(s).not.toMatch(/lohn\.js|lohnsaetze|rateFor|AbwesenheitenView/);
    }
  });
});

describe("② le lieu", () => {
  it("sans monde mesuré : tout est « ungemessen », jamais « frei »", () => {
    const o = ortsLage(null, "Baustelle Nord");
    for (const k of ["unterkunft", "fahrt", "material", "lv"]) expect(o[k].stand).toBe("ungemessen");
  });
  it("les sources lues nomment ce chantier ; une liste vide = rien d'ouvert", () => {
    const o = ortsLage(WELT, "baustelle  nord");
    expect(o.unterkunft).toEqual({ stand: "offen", zahl: 1 });
    expect(o.fahrt).toEqual({ stand: "frei", zahl: 0 });
    expect(o.material.stand).toBe("offen");
    expect(o.lv.stand).toBe("offen");
  });
  it("un compte nu n'est pas attribuable ; un Los en alarme ailleurs laisse le LV « ungemessen »", () => {
    const o = ortsLage({ unterkunftFehlt: 3, lvAlarm: [{ id: "x", name: "Projekt Süd" }] }, "Baustelle Nord");
    expect(o.unterkunft.stand).toBe("ungemessen");
    expect(o.lv.stand).toBe("ungemessen");
    expect(ortsLage({ lvAlarm: [] }, "Baustelle Nord").lv.stand).toBe("frei");
  });
});

describe("③ les candidats par effet", () => {
  it("le loin passe derrière le proche ; l'inconnu entre les deux, jamais devant un trajet connu", () => {
    const l = wirkungsRangliste(["Testperson B", "Testperson C", "Testperson A"], { ctx: CTX, adresse: ADR, welt: WELT, baustelle: "Baustelle Nord" });
    expect(l.map((k) => k.name)).toEqual(["Testperson A", "Testperson C", "Testperson B"]);
    const b = l.find((k) => k.name === "Testperson B");
    expect(b.grund).toMatch(/Weiter hinten: Weiter Weg/);
    expect(b.grund).toMatch(/Braucht ein Bett — am Ort fehlt schon eine Unterkunft/);
    expect(b.grund).toMatch(/im Assistenten Platz 1/);
    expect(b.grund).toMatch(/Ort gilt für alle gleich/);
    const c = l.find((k) => k.name === "Testperson C");
    expect(c.achsen.find((a) => a.key === "weg").stand).toBe(STAND.UNGEMESSEN);
    expect(c.grund).toMatch(/nicht gemessen/);
  });
  it("un lit au loin non mesuré se dit « nicht gemessen », jamais « frei »", () => {
    const a = kandidatAchsen("Testperson B", { ctx: CTX, adresse: ADR, ort: ortsLage({}, "Baustelle Nord") });
    expect(a.find((x) => x.key === "unterkunft").text).toBe("Braucht ein Bett — freies Bett am Ort nicht gemessen");
    expect(a.find((x) => x.key === "lv").stand).toBe(STAND.UNGEMESSEN);
  });
  it("le lieu ne départage pas : deux proches gardent l'ordre du Planungsassistent", () => {
    const sd = { mitarbeiter: [{ name: "Testperson D", start: "X 1, 60311 Frankfurt" }, { name: "Testperson E", start: "Y 2, 60311 Frankfurt" }] };
    const l = wirkungsRangliste(["Testperson E", "Testperson D"], { ctx: { sd }, adresse: ADR, welt: WELT, baustelle: "Baustelle Nord" });
    expect(l.map((k) => k.name)).toEqual(["Testperson E", "Testperson D"]);
  });
});

describe("④ les postes non pourvus en heures", () => {
  it("heures du plan seulement ; inconnues : null, jamais zéro", () => {
    const lk = lueckeInStunden([{ uhrzeit: "07:00-15:30" }, { von: "22:00", bis: "06:00" }]);
    expect(lk).toEqual({ posten: 2, stunden: 16.5, bekannt: 2 });
    expect(lueckeText(lk)).toBe("2 Posten bleiben offen — 16,5 Std. ohne Besetzung");
    const teil = lueckeInStunden([{ uhrzeit: "07:00-15:00" }, { uhrzeit: "" }]);
    expect(lueckeText(teil)).toBe("2 Posten bleiben offen — mindestens 8 Std. ohne Besetzung (1 von 2 mit Uhrzeit)");
    expect(lueckeInStunden([{}]).stunden).toBeNull();
    expect(lueckeText(lueckeInStunden([{}]))).toBe("1 Posten bleibt offen — Stunden nicht im Plan");
  });
  it("les propositions par effet, les postes vides à la fin avec leurs heures", () => {
    const zeilen = [
      { bi: 0, pi: 0, d: 0, datum: "2026-12-14", baustelle: "Baustelle Nord", adresse: ADR, uhrzeit: "07:00-15:00", vorschlag: "Testperson B" },
      { bi: 0, pi: 1, d: 0, datum: "2026-12-14", baustelle: "Baustelle Nord", adresse: ADR, uhrzeit: "07:00-15:00", vorschlag: null },
      { bi: 0, pi: 2, d: 0, datum: "2026-12-14", baustelle: "Baustelle Nord", adresse: ADR, uhrzeit: "07:00-15:00", vorschlag: "Testperson A" },
    ];
    let aufrufe = 0;
    const w = vorschlaegeNachWirkung(zeilen, { ctxFuer: () => { aufrufe++; return CTX; }, welt: WELT });
    expect(w.map((x) => x.zeile.pi)).toEqual([2, 0, 1]);
    expect(w[2]).toMatchObject({ leer: true, offeneStunden: 8 });
    expect(aufrufe).toBe(1);   // un contexte par jour, pas par ligne
  });
});

describe("⑤ les leçons à côté", () => {
  const LEHREN = [
    { id: "l1", bereich: "unterkunft", text: "Beim Kunden A das Hotel früh buchen.", geltung: { kunde: "Kunde A" }, stand: "offen", am: "2026-11-01", quelle: { verlaufIds: ["v1"] } },
    { id: "l2", bereich: "material", text: "Für 100 SI immer zwei Leuchten mitnehmen.", geltung: { funktion: "100 SI" }, stand: "offen", am: "2026-11-02", quelle: { verlaufIds: ["v2"] } },
    { id: "l3", bereich: "ln", text: "Beim Kunden B unterschreibt nur die Bauleitung.", geltung: { kunde: "Kunde B" }, stand: "offen", am: "2026-11-03", quelle: { verlaufIds: ["v3"] } },
  ];
  it("même client ou même fonction : la leçon s'affiche ; un autre client : non", () => {
    const x = lehrenNebenan(LEHREN, { baustelle: "Baustelle Nord", kunde: "Kunde A", funktion: "100 SI" });
    expect(x.stand).toBe("gelesen");
    expect(x.treffen.map((l) => l.id).sort()).toEqual(["l1", "l2"]);
  });
  it("trois états : non lue, magasin muet, sans situation", () => {
    expect(lehrenNebenan(undefined, { kunde: "Kunde A" }).stand).toBe("laedt");
    expect(lehrenNebenan(null, { kunde: "Kunde A" }).stand).toBe("stumm");
    expect(lehrenNebenan(LEHREN, { baustelle: "Baustelle Nord" }).stand).toBe("ohne_ort");
  });
  it("le client se lit dans le plan que l'hôte tient", () => {
    const woche = { blocks: [{ titles: ["Baustelle Nord"], days: [{ kunde: "Kunde A", uhrzeit: "07:00-15:00" }], pers: [{ perDay: [{ funktion: "100 SI", gemeldet: "Testperson A" }] }] }] };
    expect(kundeAusWochen(woche, "baustelle nord")).toBe("Kunde A");
    expect(kundeAusWochen(woche, "Baustelle Süd")).toBeNull();
  });
  it("la carte AN : la leçon, son domaine ; aucune Aufnahme sans situation", () => {
    an();
    const html = r(h(LehrenNebenan, { baustelle: "Baustelle Nord", kunde: "Kunde A", lehren: LEHREN, ort: "kette" }));
    expect(html).toContain('data-anker="zwilling.lehren"');
    expect(html).toContain("Beim Kunden A das Hotel früh buchen.");
    expect(html).toContain("Unterkunft");
    expect(html).not.toContain("Kunden B");
    expect(r(h(LehrenNebenan, { lehren: LEHREN, ort: "kette" }))).toBe("");
  });
});

describe("⑥ Bilanz et Radar", () => {
  it("sans heures dans les faits : le nombre de cas, dit comme tel", () => {
    const g = gerettet({ angenommen: { gelesen: true, liste: [{ id: "a" }, { id: "b" }] } }, [{ id: "a" }]);
    expect(g).toEqual({ gemessen: true, faelle: 2, mitStunden: 0, stunden: null });
    expect(gerettetText(g)).toBe("Gerettete Stunden: aus den vorhandenen Daten nicht messbar — 2 Fälle angenommen und erledigt");
  });
  it("avec heures : la somme, et la part mesurée", () => {
    const g = gerettet({ angenommen: { gelesen: true, liste: [{ id: "a" }, { id: "b" }] } }, [{ id: "a", stunden: 7.5 }]);
    expect(g.stunden).toBe(7.5);
    expect(gerettetText(g)).toBe("7,5 Std. gerettet (aus 1 von 2 Fällen; die übrigen ohne Stunden)");
    expect(gerettetText(gerettet(null))).toBe("Gerettete Stunden: nicht gemessen");
  });
  it("Radar : rien sans le droit ; « nicht gemessen » sans réponse ; court sinon", () => {
    expect(radarKurz({ gelesen: true, gemessen: true, score: 80, luecken: 2 }, { recht: false })).toBeNull();
    expect(radarKurz(undefined, { recht: true }).text).toBe("Radar: nicht gemessen");
    const k = radarKurz({ gelesen: true, gemessen: true, score: 80, luecken: 2, schwaechste: [{ bezeichnung: "Baustelle Nord", score: 50 }] }, { recht: true });
    expect(k.text).toBe("Radar: 80 % · 2 Lücken");
    expect(k.schwaechste).toEqual({ name: "Baustelle Nord", score: 50 });
    expect(r(h(RadarKurzKarte, { r: undefined, recht: false }))).toBe("");
  });
});

describe("⑦ les hôtes AN", () => {
  it("Planungs-Assistent : onglet « Wirkung », rang et raison ; le bouton refusé dit pourquoi", () => {
    an();
    zwillingMelden({ profil: "einsatzleiter", view: "plan", welt: WELT, band: null });
    const html = r(mitQuery(h(AssistentPanel, { kandidaten: ["Testperson B", "Testperson A"], ctx: CTX, baustelle: "Baustelle Nord",
      erklaerungOpt: { adresse: ADR }, sektionStart: "wirkung", onEinplanen: () => {},
      pruefe: (n) => (n === "Testperson B" ? { erlaubt: false, grund: "Nachweis fehlt" } : { erlaubt: true }) })));
    expect(html).toContain('data-anker="w4-sektion-wirkung"');
    expect(html).toContain('data-anker="w4-wirkung"');
    expect(html.indexOf("Testperson A")).toBeLessThan(html.indexOf("Testperson B"));
    expect(html).toMatch(/disabled=""[^>]*title="Nachweis fehlt"|title="Nachweis fehlt"[^>]*disabled=""/);
    expect(html).toContain("Material am Ort nicht bereit");
  });
  it("Q3 · raccordement 6 : le Planungs-Assistent lit les leçons d'Erfahrung (même client ou même fonction), à côté du rang", () => {
    an();
    zwillingMelden({ profil: "einsatzleiter", view: "plan", welt: WELT, band: null });
    const LEHREN = [
      { id: "l1", bereich: "unterkunft", text: "Beim Kunden A das Hotel früh buchen.", geltung: { kunde: "Kunde A" }, stand: "offen", am: "2026-11-01", quelle: { verlaufIds: ["v1"] } },
      { id: "l3", bereich: "ln", text: "Beim Kunden B unterschreibt nur die Bauleitung.", geltung: { kunde: "Kunde B" }, stand: "offen", am: "2026-11-03", quelle: { verlaufIds: ["v3"] } },
    ];
    const props = { kandidaten: ["Testperson A"], ctx: CTX, baustelle: "Baustelle Nord", kunde: "Kunde A",
      erklaerungOpt: { adresse: ADR }, sektionStart: "wirkung", onEinplanen: () => {} };
    const html = r(mitQuery(h(AssistentPanel, props), LEHREN));
    expect(html).toContain('data-anker="w4-wirkung"');
    expect(html).toMatch(/data-anker="zwilling\.lehren" data-ort="planungsassistent"|data-ort="planungsassistent"[^>]*data-anker="zwilling\.lehren"/);
    expect(html).toContain("Beim Kunden A das Hotel früh buchen.");
    expect(html).not.toContain("Kunden B");
    expect(html.indexOf('data-anker="w4-wirkung"')).toBeLessThan(html.indexOf("Beim Kunden A"));
    // le magasin muet : rien n'est supposé, et la carte le dit
    expect(r(mitQuery(h(AssistentPanel, props), null))).toContain('data-anker="zwilling.lehren-stumm"');
    // AUS : ni onglet, ni carte, ni lecture
    KARTE.an.delete(R36_SCHALTER);
    const aus = r(h(AssistentPanel, props));
    expect(aus).not.toContain("zwilling.lehren");
    expect(aus).not.toContain("w4-sektion-wirkung");
  });
  it("Vorschlag du Planungsassistent : la Lücke en heures et le rang de chaque proposition", () => {
    an();
    const leer7 = () => Array.from({ length: 7 }, () => ({}));
    const days = leer7(); days[0] = { uhrzeit: "07:00-15:30", kunde: "Kunde A" };
    const perDay = (f) => { const p = leer7(); p[0] = { funktion: f }; return p; };
    const week = { tag: "KW-Test", monday: new Date(2026, 11, 14), blocks: [{ addr: ADR, titles: Array(7).fill("Baustelle Nord"), days,
      pers: [{ perDay: perDay("100 SI") }, { perDay: perDay("100 SI") }, { perDay: perDay("100 SI") }, { perDay: perDay("100 SI") }] }] };
    localStorage.setItem(ZWILLING_SPEICHER, JSON.stringify({ tag: "KW-Test", kaesten: [0], d: 0 }));
    const ctxFuer = () => ({ sd: SD, stammdaten: SD, qualis: [], monatsMinuten: {}, wochenMinuten: {}, arbzg: {}, verfuegbar: () => "" });
    zwillingMelden({ profil: "einsatzleiter", view: "plan", welt: WELT, band: null });
    const html = r(h(PlanungsPanel, { week, ctxFuer, stammdaten: SD }));
    expect(html).toContain('data-anker="planung.zwilling-luecke"');
    expect(html).toContain("1 Posten bleibt offen — 8,5 Std. ohne Besetzung");
    expect((html.match(/data-anker="planung.zwilling-wirkung"/g) || []).length).toBe(4);
    expect(html).toContain("Rang 1");
  });
  it("Bilanz : la carte des heures, en nombre de cas quand les heures manquent", () => {
    an();
    const { liste } = wochenbildEintragen([], { file: [], jetzt: "2026-10-05T09:00:00" });
    const html = r(h(BilanzWoche, { wochen: liste, fileJetzt: [], verlauf: [], aufschuebe: [], akten: [], jetzt: "2026-10-07T09:00:00" }));
    expect(html).toContain('data-anker="bilanz.gerettet"');
    expect(html).toContain("in diesem Zeitraum nichts angenommen und erledigt");
  });
});

describe("⑧ le rendu", () => {
  it("aucun <select>, aucun champ date, aucun montant, aucun nom technique", () => {
    an();
    const teile = [
      r(h(WirkungsRang, { kandidaten: ["Testperson A", "Testperson B", "Testperson C"], ctx: CTX, adresse: ADR, baustelle: "Baustelle Nord", welt: WELT })),
      r(h(LueckeStunden, { luecke: lueckeInStunden([{ uhrzeit: "07:00-15:30" }]) })),
      r(h(VorschlagWirkung, { w: { rang: 1, grund: "Vorne: Kurzer Weg (bis 15 km)", achsen: [] } })),
      r(h(RadarKurzKarte, { r: { gelesen: true, gemessen: true, score: 90, luecken: 1, schwaechste: [] }, recht: true })),
      r(h(BilanzStunden, { bilanz: { angenommen: { gelesen: true, liste: [{ id: "a" }] } } })),
    ].join("\n");
    expect(teile).not.toMatch(/<select|type="date"/);
    expect(teile).not.toMatch(/€|EUR|\bSatz\b/);
    expect(teile).not.toMatch(/unterkunftFehlt|lvAlarm|materialNichtBereit|undefined|null|NaN/);
    // un bouton désactivé dit pourquoi
    for (const b of teile.match(/<button[^>]*disabled=""[^>]*>/g) || []) expect(b).toMatch(/title="[^"]+"/);
  });
});
