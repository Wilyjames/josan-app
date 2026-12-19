// ============================================================
//  C2 I158g — R25, 2e SOURCE DES PAIEMENTS : la date de Zahlungseingang des FACTURES (`bezahltAm` des Zuordnungen confirmées,
//  app_state clé `state:rechnungzuordnung`, format de ln/rechnungBezahlt.js) — PAS la paie. Clé concept:v2_rechnungen_bezahlt_echt_1219
//  AUS (fiche docs/schalter/concept-v2-rechnungen-bezahlt-echt-1219.md), branchée dans ansicht/rechnungen/rechnungenEcht.js.
//  Client supabase simulé, lignes INVENTÉES au format des tables/clés réelles. Scènes : AUS = octet (aucun appel de plus, même
//  objet, même HTML) ; AN + lecteur sain (dates TT.MM.JJJJ, une facture payée dans les deux sources comptée UNE fois, dates
//  divergentes, contradiction avec le registre, date future jugée au jour de BERLIN) ; AN + lecteur en échec (« nicht gelesen ») ;
//  contre-épreuves rouges ; Mitarbeiter. À lancer en UTC et en Berlin (les dates ne passent par aucune Date locale).
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
// Règle C1 07:44Z / COORD 08:08Z : ni _rechte.js (rechteKatalog → roles.js → paie) ni _buehne.jsx (lib/woche.js) : copies locales.
// Le droit Geld se juge ici sans table (fix:rollen_recht_1219 absente de la carte → GELD_PROFILE.includes(profil), rollenRecht1219.js:22).
const KOPIE_SPUR = ["data-v2-kopie", "alle Daten erfunden", "R-A", "R-B", "Mitarbeiter X", "Verstärkung Y", "14.12.2026, 18:00",
  "Baustelle A", "Baustelle B", "Tor 5", "k-fakt", "k-prog", "k-s-", "Übung (fiktiv)", "(erfunden)", "Übungsannahme", "Gerechnet auf einer Kopie",
  "data-v2-erfunden", "data-v2-simulation"];   // copie de c2-echt-r-serie-1219/_buehne.jsx:40
const text = (html) => html.replace(/<style[^]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, "\"").replace(/\s+/g, " ").trim();
const kopieMarken = (html) => KOPIE_SPUR.filter((m) => html.includes(m));
import { rechnungenEchtLesen, V2_RECHNUNGEN_ECHT, V2_RECHNUNGEN_BEZAHLT_ECHT, bezahltAusZuordnung, KEIN_RECHT } from "../../modules/v2/ansicht/rechnungen/rechnungenEcht.js";
import { RechnungenEcht } from "../../modules/v2/ansicht/rechnungen/RechnungenEcht.jsx";

const ECHT = "concept:v2_echte_daten_1217";
const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => { schalterLeserSetzen(null); });
const TABELLEN = {
  rechnungen: [{ id: "r1", nummer: "RE-1001", betrag: 1000, storno: false }, { id: "r4", nummer: "RE-1004", betrag: 500, storno: false }],
  rechnung_zuordnungen: [{ rechnung_id: "r1", baustelle_id: "b-0001", betrag_anteil: 1000, bestaetigt_am: "2026-12-10T09:00:00Z" }],
};
const REGISTER = { stand: "2026-12-18T07:00:00Z", rows: [
  { nr: "RE-1001", brutto: 1000, eingB: 1000, offen: 0, status: "bez." },
  { nr: "RE-1006", brutto: 200, eingB: null, offen: 200, status: "offen" },
] };
// la Zuordnung réelle (carte « tag|bi » → entrée) : RE-1001 sur deux Kästen, même date ; RE-1004 payée le 19.12 ; RE-1006 payée
// selon la Zuordnung mais « offen » au registre ; RE-1007 deux dates ; RE-1008 sans date ; un Vorschlag non confirmé et un refus
// portent une date et ne comptent pas.
const ZUORDNUNG = {
  "KW50-2026|0": { nr: "RE-1001", bestaetigt: true, bezahltAm: "2026-12-12" },
  "KW50-2026|1": { nr: "re-1001 ", bestaetigt: true, bezahltAm: "2026-12-12" },
  "KW50-2026|2": { nr: "RE-1004", bestaetigt: true, bezahltAm: "2026-12-19" },
  "KW50-2026|3": { nr: "RE-1006", bestaetigt: true, bezahltAm: "2026-12-15" },
  "KW50-2026|4": { nr: "RE-1007", bestaetigt: true, bezahltAm: "2026-12-01" },
  "KW50-2026|5": { nr: "RE-1007", bestaetigt: true, bezahltAm: "2026-12-03" },
  "KW50-2026|6": { nr: "RE-1008", bestaetigt: true },
  "KW50-2026|7": { nr: "RE-1009", bestaetigt: false, bezahltAm: "2026-12-05" },
  "KW50-2026|8": { nr: "RE-1010", bestaetigt: true, abgelehnt: true, bezahltAm: "2026-12-05" },
};
// 23:30 à Berlin le 18.12 (22:30Z) → le 19.12 est dans le futur ; 00:30 à Berlin le 19.12 (23:30Z le 18) → il ne l'est plus
const VOR_MITTERNACHT = "2026-12-18T22:30:00Z", NACH_MITTERNACHT = "2026-12-18T23:30:00Z";

function client(daten) {
  const c = { aufrufe: [] };
  const antwort = (d) => (d === "fehler" ? { data: null, error: { message: "nein" } } : { data: d ?? null, error: null });
  c.from = (t) => ({ select: (sp) => {
    const q = { then: (ok, nein) => { c.aufrufe.push(`${t}(${sp})`); return Promise.resolve(antwort(daten[t])).then(ok, nein); } };
    q.eq = (k, v) => ({ maybeSingle: async () => {
      c.aufrufe.push(`${t}(${sp})[${k}=${v}]`);
      const tab = daten[t];
      if (tab === "fehler") return antwort("fehler");
      const w = tab && Object.prototype.hasOwnProperty.call(tab, v) ? tab[v] : undefined;
      if (w === "wirft") throw new Error("Netz");
      return w === "fehler" ? antwort("fehler") : { data: w === undefined ? null : { value: w }, error: null };
    } });
    return q;
  } });
  return c;
}
const VOLL = { ...TABELLEN, app_state: { "state:rechnreg": REGISTER, "state:rechnungzuordnung": ZUORDNUNG } };
const ZU_AUFRUF = "app_state(value)[key=state:rechnungzuordnung]";
const BASIS = { [V2_RECHNUNGEN_ECHT]: "an", [ECHT]: "an" };
const AN = { ...BASIS, [V2_RECHNUNGEN_BEZAHLT_ECHT]: "an" };
async function szene(daten, { k = AN, profil = "chefin", jetzt = NACH_MITTERNACHT } = {}) {
  karte(k);
  const c = client(daten);
  const r = await rechnungenEchtLesen(c, { profil, jetzt });
  const html = renderToStaticMarkup(h(RechnungenEcht, { r }));
  return { r, c, html, text: text(html) };
}
const MUSS = [
  /Zahlungseingang \(Zuordnung\): 4 Rechnungen bezahlt \(RE-1001 am 12\.12\.2026, RE-1004 am 19\.12\.2026, RE-1006 am 15\.12\.2026, RE-1007 am 01\.12\.2026\) · 1 ohne Zahlungsdatum · 1 davon auch im Rechnungsausgang eingegangen: einmal gezählt · 2 Hinweise/,
  /Rechnung RE-1007: 2 verschiedene Zahlungsdaten \(01\.12\.2026, 03\.12\.2026\): zu prüfen; einmal gezählt\./,
  /Rechnung RE-1006: laut Zuordnung am 15\.12\.2026 bezahlt, im Rechnungsausgang offen: zu klären\./,
  /Zahlungszuordnung: gelesen/,   // I172e : sources en allemand (avant : state:rechnungzuordnung)
];
const fehlt = (t) => MUSS.filter((m) => !m.test(t)).map(String);

describe("R25 · 2e source (bezahltAm des factures) — AUS = octet", () => {
  it("clé absente, « aus », « AN », true : aucun appel de plus, même objet et même HTML que le lecteur d'avant", async () => {
    const vorher = await szene(VOLL, { k: BASIS });
    expect(vorher.c.aufrufe).not.toContain(ZU_AUFRUF);
    expect(Object.keys(vorher.r)).toEqual(["aus", "recht", "gelesen", "quellen", "ergebnis", "zahlungen", "zahlungsHinweise"]);
    expect(vorher.html).not.toMatch(/data-v2-bezahlt|Zahlungseingang \(Zuordnung\)|rechnungzuordnung/);
    for (const v of ["aus", "AN", true]) {
      const s = await szene(VOLL, { k: { ...BASIS, [V2_RECHNUNGEN_BEZAHLT_ECHT]: v } });
      expect(s.c.aufrufe).toEqual(vorher.c.aufrufe);
      expect(s.r).toEqual(vorher.r);
      expect(s.html).toBe(vorher.html);
    }
  });
  it("AN sur la seule 2e clé (lecteur de base AUS ou echte_daten absente) : { aus: true }, client jamais appelé", async () => {
    for (const k of [{ [ECHT]: "an", [V2_RECHNUNGEN_BEZAHLT_ECHT]: "an" }, { [V2_RECHNUNGEN_ECHT]: "an", [V2_RECHNUNGEN_BEZAHLT_ECHT]: "an" }]) {
      const s = await szene(VOLL, { k });
      expect(s.r).toEqual({ aus: true }); expect(s.c.aufrufe).toEqual([]); expect(s.html).toBe("");
    }
  });
});

describe("R25 · 2e source — AN + lecteur sain : la valeur réelle", () => {
  it("dates TT.MM.JJJJ ; RE-1001 payée dans les deux sources : une fois ; dates divergentes et contradiction signalées ; Vorschlag et refus ignorés", async () => {
    const s = await szene(VOLL);
    expect(fehlt(s.text), s.text).toEqual([]);
    expect(s.c.aufrufe).toContain(ZU_AUFRUF);
    expect(s.r.bezahltHinweise.map((x) => x.code).sort()).toEqual(["ZAHLUNGSDATUM_UNEINIG", "ZAHLUNG_QUELLEN_WIDERSPRUCH"]);
    expect(s.text).not.toMatch(/RE-1009|RE-1010|am 2026-/);
    expect(s.text).toMatch(/Zahlungen \(Rechnungsausgang, Stand 2026-12-18\): eingegangen 1\.000,00 € brutto/);   // la 1re source, inchangée
    expect(kopieMarken(s.html)).toEqual([]);
    expect(s.c.aufrufe.filter((a) => /rechnung_register_zeilen/.test(a))).toEqual([]);
  });
  it("« in der Zukunft » au jour de BERLIN : 23:30 Berlin le 18.12 → le 19.12 est futur ; 00:30 Berlin le 19.12 → il ne l'est plus", async () => {
    const vor = await szene(VOLL, { jetzt: VOR_MITTERNACHT });
    expect(vor.text).toMatch(/Rechnung RE-1004: Zahlungseingang am 19\.12\.2026 liegt in der Zukunft: zu prüfen\./);
    expect(vor.r.bezahltHinweise.map((x) => x.code)).toContain("ZAHLUNGSDATUM_ZUKUNFT");
    const nach = await szene(VOLL, { jetzt: NACH_MITTERNACHT });
    expect(nach.r.bezahltHinweise.map((x) => x.code)).not.toContain("ZAHLUNGSDATUM_ZUKUNFT");
  });
  it("valeur en JSON texte lue pareil ; registre illisible → pas de comparaison, dit « kein Abgleich »", async () => {
    const j = await szene({ ...VOLL, app_state: { ...VOLL.app_state, "state:rechnungzuordnung": JSON.stringify(ZUORDNUNG) } });
    expect(fehlt(j.text)).toEqual([]);
    const o = await szene({ ...VOLL, app_state: { "state:rechnungzuordnung": ZUORDNUNG } });
    expect(o.text).toMatch(/Zahlungseingang \(Zuordnung\): 4 Rechnungen bezahlt .* · Rechnungsausgang nicht gelesen: kein Abgleich · 1 Hinweis/);
  });
});

describe("R25 · 2e source — AN + lecteur en échec : « nicht gelesen », jamais 0 €, jamais la Kopie", () => {
  it("clé absente, illisible, levée réseau, vide, sans Zuordnung confirmée, JSON cassé", async () => {
    for (const w of [undefined, "fehler", "wirft", {}, { a: { nr: "RE-1", bestaetigt: false, bezahltAm: "2026-12-01" } }, "{kaputt", null, []]) {
      const app_state = { "state:rechnreg": REGISTER };
      if (w !== undefined) app_state["state:rechnungzuordnung"] = w;
      const s = await szene({ ...TABELLEN, app_state });
      expect(s.text).toMatch(/Zahlungseingang \(Zuordnung\): nicht gelesen \(keine bestätigte Zuordnung gelesen\)/);
      expect(s.text).toMatch(/Zahlungszuordnung: nicht gelesen/);   // I172e (avant : state:rechnungzuordnung)
      expect(s.text).not.toMatch(/state:rechnungzuordnung/);
      expect(s.r.bezahltHinweise).toEqual([]);
      expect(s.html.includes("data-v2-kopie")).toBe(false);
      expect(fehlt(s.text).length).toBe(MUSS.length);
    }
  });
  it("app_state entier illisible : les deux sources de paiement « nicht gelesen »", async () => {
    const s = await szene({ ...TABELLEN, app_state: "fehler" });
    expect(s.text).toMatch(/Zahlungen: nicht gelesen/);
    expect(s.text).toMatch(/Zahlungseingang \(Zuordnung\): nicht gelesen/);
  });
});

describe("R25 · 2e source — contre-épreuves et profils", () => {
  it("clé AUS : le contrôle R25-2e-source est ROUGE (aucune des exigences)", async () => {
    const s = await szene(VOLL, { k: BASIS });
    expect(fehlt(s.text).length).toBe(MUSS.length);
  });
  it("une date mal formée (« 31.12.2026 », « 2026-02-30 ») n'est jamais comptée", () => {
    const b = bezahltAusZuordnung({ a: { nr: "X-1", bestaetigt: true, bezahltAm: "31.12.2026" }, b: { nr: "X-2", bestaetigt: true, bezahltAm: "2026-02-30" } }, { jetzt: NACH_MITTERNACHT });
    expect(b.jeNr).toEqual([]);
    expect(b.hinweise.map((x) => x.code)).toEqual(["ZAHLUNGSDATUM_UNLESBAR", "ZAHLUNGSDATUM_UNLESBAR"]);
    expect(b.text).toMatch(/0 Rechnungen bezahlt · 2 ohne Zahlungsdatum/);
  });
  it("Mitarbeiter et profils hors Geld : rien lu, aucune date ni montant", async () => {
    for (const profil of ["mitarbeiter", "einsatzleiter", ""]) {
      const s = await szene(VOLL, { profil });
      expect(s.c.aufrufe, profil).toEqual([]);
      expect(s.text, profil).not.toMatch(/€|RE-10|Zahlungseingang \(Zuordnung\)|\d{2}\.\d{2}\.\d{4}/);
      expect(s.text, profil).toContain(KEIN_RECHT);
    }
  });
});
