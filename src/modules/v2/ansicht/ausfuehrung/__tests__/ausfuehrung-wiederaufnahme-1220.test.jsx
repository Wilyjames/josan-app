// ============================================================
//  LOT concept:v2_wiederaufnahme_1220 (20.12.2026, compte 3) — concept 14.4 : l. 1043 (reprise d'une opération partielle : garder
//  ce qui tient, suspendre ce qui dépend de la partie tombée, proposer une autre option) et l. 1045 (un message déjà reçu
//  demande une correction EXPLICITE, jamais un retrait silencieux).
//  ① pur : teilStandAusDossiers, korrekturStattRueckzug (wiederaufnahme1220.js), les lignes de l'écran (wieder1220.js) ;
//  ② clé AUS : référence = l'écran rendu clé du lot ABSENTE, même processus ; « aus », « AUS », « », « AN », « true », une valeur
//     illisible et un lecteur qui lève lui sont identiques (arbre, texte, appels). Le TEXTE de V2Ausfuehrung.jsx est seulement lu pour compter ses lignes marquées
//     « wieder1220 » (le lot n'ajoute QUE ces lignes) ; rien n'est écrit ni importé de plus ;
//  ③ clé AN : la ligne de reprise, la correction à envoyer (montrée, JAMAIS envoyée) ; aucun appel de plus que clé AUS.
//  Données inventées pour le banc seulement. Rejoué en UTC et Europe/Berlin.
// ============================================================
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it, expect, vi, afterEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../../../einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
import { createElement } from "react";
import { zeichnen, abbauen, ruhe } from "../../../../einsatzsteuerung/__tests__/mod-1111-mini.js";
import { AUSFUEHRUNG_SCHALTER, WIEDERAUFNAHME_SCHALTER, wiederaufnahmeAn } from "../schalter.js";
import { SPEICHER_SCHALTER } from "../../../dossier/speicher.js";
import { teilStandAusDossiers, korrekturStattRueckzug, operationAusDossier } from "../../../ausfuehrung/wiederaufnahme1220.js";
import { wiederaufnahmeZeile, korrekturZeile, wiederZeilen } from "../wieder1220.js";
import { V2Ausfuehrung } from "../V2Ausfuehrung.jsx";

const HIER = dirname(fileURLToPath(import.meta.url));
const SCHIRM = join(HIER, "..", "V2Ausfuehrung.jsx");
const MARKE = "/*wieder1220*/";
/** Le TEXTE de l'écran seulement (rien écrit, rien importé) : le lot n'y ajoute que ses lignes marquées. */
const marken = readFileSync(SCHIRM, "utf8").split("\n").filter((l) => l.includes(MARKE)).length;
afterEach(() => abbauen());

const BASIS = [AUSFUEHRUNG_SCHALTER, SPEICHER_SCHALTER];
const karte = (an) => (k) => an.includes(k);
const AUS = karte(BASIS);   // la référence : la clé du lot ABSENTE, même processus
/** Les variantes qui doivent rendre la référence à l'octet : « aus », « AUS », « », « AN », « true » (texte), une valeur illisible
 *  (objet, NaN, undefined), et un lecteur de clés qui lève. */
const VARIANTEN = Object.freeze({ aus: "aus", AUS: "AUS", leer: "", AN: "AN", true: "true", objet: Object.freeze({ an: true }), nan: Number.NaN, undef: undefined });
const variante = (w) => (k) => (k === WIEDERAUFNAHME_SCHALTER ? w : BASIS.includes(k));
const LEVE = (k) => { if (k === WIEDERAUFNAHME_SCHALTER) throw new Error("illisible"); return BASIS.includes(k); };
const AUS_VARIANTEN = [...Object.values(VARIANTEN).map(variante), LEVE];
const AN = karte([...BASIS, WIEDERAUFNAHME_SCHALTER]);
const grund = { phase: "entschieden", mandat: { ziel: "Schicht B besetzt" }, entschieden_am: "2026-12-18T20:05:00Z", diagnose: { quellen: {}, fehlendeLesung: [] }, verlauf: [] };
const D_BETT = { ...grund, id: "ent-0000000000000001", objekt: "Baustelle B-7", effekt: "wartet_ja", gewaehlt: "o1", optionen: [{ id: "o1", name: "Bett A" }, { id: "o2", name: "Bett B" }],
  auftrag: { id: "a1", geste: "u.bett", status: "fehler", ausgefuehrt_am: null } };
const D_AUTO = { ...grund, id: "ent-0000000000000002", objekt: "Baustelle B-7", effekt: "wartet_ja", gewaehlt: "o1", optionen: [{ id: "o1", name: "Auto" }],
  auftrag: { id: "a2", geste: "f.auto", status: "ausgefuehrt", ausgefuehrt_am: "2026-12-18T21:30:00Z" } };
const D_WARTET = { ...grund, id: "ent-0000000000000003", objekt: "Baustelle B-7", effekt: "wartet_ja", gewaehlt: "o1", optionen: [{ id: "o1", name: "Bescheid geben" }],
  auftrag: { id: "a3", geste: "n.info", status: "wartet_ja", ausgefuehrt_am: null } };
const D_INFO = { ...grund, id: "ent-0000000000000004", objekt: "Baustelle C-1", effekt: "wartet_ja", gewaehlt: "o1", optionen: [{ id: "o1", name: "Team informieren" }],
  auftrag: { id: "a4", geste: "n.info", status: "ausgefuehrt", ausgefuehrt_am: "2026-12-19T07:00:00Z" } };
const D_ZURUECK = { ...grund, id: "ent-0000000000000005", objekt: "Baustelle D-2", effekt: "wartet_ja", gewaehlt: "o1", optionen: [{ id: "o1", name: "Auto" }],
  auftrag: { id: "a5", geste: "f.auto", status: "rueckgaengig", ausgefuehrt_am: "2026-12-18T21:30:00Z", rueckgaengig_am: "2026-12-19T08:00:00Z" } };
const ALLE = [D_BETT, D_AUTO, D_WARTET, D_INFO, D_ZURUECK];
const GESTEN = { "f.auto": { id: "f.auto", text: "Fahrzeug reservieren", rueckgaengig: async () => ({}) }, "n.info": { id: "n.info", text: "Info an das Team senden" }, "u.bett": { id: "u.bett", text: "Bett anfragen" } };

function welt() {
  const aufrufe = [];
  const dienste = {
    rpc: async (name) => { aufrufe.push(name); return name === "zwilling_entscheidungen_lesen" ? ALLE.map((d) => ({ ...d })) : { fehler: true, code: "42883" }; },
    gesteVon: (id) => GESTEN[id] || null,
    ja: async () => { aufrufe.push("ja"); return { lief: true }; }, nein: async () => { aufrufe.push("nein"); return { lief: true }; },
    rueckgaengig: async () => { aufrufe.push("rueckgaengig"); return { lief: true }; },
    auftragLesen: async () => { aufrufe.push("auftragLesen"); return null; },
  };
  return { dienste, aufrufe };
}
const bild = (r) => JSON.stringify(r.alle.map((k) => [k.tag, Object.entries(k.props || {}).filter(([p, v]) => p !== "children" && ["string", "number", "boolean"].includes(typeof v)).sort(([a], [b]) => (a < b ? -1 : 1)), r.text(k)]));
async function szene(Ecran, k, klicks = []) {
  const w = welt();
  const el = createElement(Ecran, { dienste: w.dienste, karte: k, adresse: "" });
  let r = zeichnen(el); await ruhe(); await ruhe(); r = zeichnen(el);
  const stufen = [{ bild: bild(r), text: r.allesText() }];
  for (const x of klicks) {
    const b = r.finde((kk) => kk.tag === "button" && r.text(kk) === x);
    expect(b.length).toBe(1);
    await b[0].props.onClick(); await ruhe(); await ruhe(); r = zeichnen(el);
    stufen.push({ bild: bild(r), text: r.allesText() });
  }
  abbauen();
  return { stufen, aufrufe: w.aufrufe };
}

const REPRISE = "Wiederaufnahme — Behalten: Auto (ausgeführt 18.12.2026 22:30) · Aussetzen: 1 wartender Auftrag zum selben Objekt, Abhängigkeit nicht gelesen · Vorschlag: andere Option: Bett B · Andere Lösung suchen, dann neu berechnen.";
const KORREKTUR_INFO = "Nicht umkehrbar: nur eine Korrektur ist möglich. Die Wirkung bleibt im Dossier. · Zu senden (Josan sendet nichts selbst): Korrektur: „Info an das Team senden“ vom 19.12.2026 08:00 gilt nicht mehr.";

describe("① pur", () => {
  it("un dossier = une opération ; le retour suit le geste (défaisable ou non) ; geste inconnu → null", () => {
    expect(operationAusDossier(D_AUTO, GESTEN["f.auto"])).toMatchObject({ status: "bestaetigt", art: "umkehrbar" });
    expect(operationAusDossier(D_INFO, GESTEN["n.info"])).toMatchObject({ status: "bestaetigt", art: "unumkehrbar" });
    expect(operationAusDossier(D_BETT, null)).toMatchObject({ status: "abgelehnt", art: null, abhaengig: [] });
    expect(operationAusDossier(null)).toMatchObject({ status: null });
  });
  it("reprise : garder ce qui tient (même objet), dépendances non stockées, autre option du dossier tombé", () => {
    const t = teilStandAusDossiers(D_BETT, ALLE);
    expect(t.behalten.map((d) => d.id)).toEqual([D_AUTO.id]);
    expect(t.wartend.map((d) => d.id)).toEqual([D_WARTET.id]);
    expect(t.optionen).toEqual(["Bett B"]);
    expect(t.abhaengigGelesen).toBe(false);
    expect(teilStandAusDossiers(D_AUTO, ALLE)).toBe(null);
    expect(teilStandAusDossiers(D_WARTET, ALLE)).toBe(null);
    const allein = teilStandAusDossiers({ ...D_BETT, optionen: [{ id: "o1", name: "Bett A" }] }, [D_BETT, D_INFO]);
    expect(allein).toMatchObject({ behalten: [], wartend: [], optionen: [] });
    expect(wiederaufnahmeZeile(D_BETT, ALLE)).toBe(REPRISE);
    expect(wiederaufnahmeZeile({ ...D_BETT, optionen: [{ id: "o1", name: "Bett A" }] }, [D_BETT])).toBe("Wiederaufnahme — Behalten: kein ausgeführter Auftrag zum selben Objekt · Aussetzen: nichts wartet zum selben Objekt · Vorschlag: keine andere Option im Dossier · Andere Lösung suchen, dann neu berechnen.");
    expect(wiederaufnahmeZeile(D_AUTO, ALLE)).toBe("");
  });
  it("message déjà parti : correction explicite, jamais un retrait silencieux ; rien n'est envoyé", () => {
    expect(korrekturStattRueckzug(D_INFO, GESTEN["n.info"], { wann: "19.12.2026 08:00" })).toEqual({ art: "korrektur_noetig", text: "Nicht umkehrbar: nur eine Korrektur ist möglich. Die Wirkung bleibt im Dossier.", zuSenden: "Korrektur: „Info an das Team senden“ vom 19.12.2026 08:00 gilt nicht mehr." });
    expect(korrekturStattRueckzug(D_AUTO, GESTEN["f.auto"]).art).toBe("vor_rueckgaengig");
    expect(korrekturStattRueckzug(D_ZURUECK, GESTEN["f.auto"]).art).toBe("nach_rueckgaengig");
    expect(korrekturStattRueckzug(D_INFO, null)).toEqual({ art: "nicht_gelesen", text: "Korrektur: nicht gelesen (Geste nicht gelesen)", zuSenden: "" });
    expect(korrekturStattRueckzug(D_WARTET, GESTEN["n.info"])).toBe(null);
    expect(korrekturStattRueckzug(D_BETT, GESTEN["u.bett"])).toBe(null);
    expect(korrekturZeile(D_INFO, GESTEN["n.info"])).toBe(KORREKTUR_INFO);
    expect(korrekturZeile(D_AUTO, GESTEN["f.auto"])).toBe("");
    expect(korrekturZeile(D_AUTO, GESTEN["f.auto"], { offen: true })).toBe("Schon empfangen: nicht gelesen — Rückgängig zieht nichts still zurück, was angekommen ist: Korrektur ausdrücklich senden · Zu senden (Josan sendet nichts selbst): Korrektur: „Fahrzeug reservieren“ vom 18.12.2026 22:30 gilt nicht mehr.");
    expect(korrekturZeile(D_ZURUECK, GESTEN["f.auto"])).toBe("Zurückgenommen; schon empfangen: nicht gelesen — was angekommen ist, braucht eine ausdrückliche Korrektur · Zu senden (Josan sendet nichts selbst): Korrektur: „Fahrzeug reservieren“ vom 18.12.2026 22:30 gilt nicht mehr.");
  });
});

describe("② clé AUS = l'écran de la base du lot", () => {
  it("le TEXTE de l'écran ne porte que les 2 lignes marquées du lot ; clé absente / « aus » / « AUS » / « » / « AN » / « true » / valeur illisible / lecteur qui lève → AUS ; lignes ajoutées inertes ([])", () => {
    for (const k of AUS_VARIANTEN) { expect(wiederaufnahmeAn(k)).toBe(false); for (const x of ALLE) expect(wiederZeilen(k, x, { alle: ALLE, geste: GESTEN[x.auftrag.geste], offen: true })).toEqual([]); }
    expect(marken).toBe(2);
    expect(wiederaufnahmeAn(AUS)).toBe(false);
    expect(wiederaufnahmeAn(() => { throw new Error("x"); })).toBe(false);
    expect(wiederaufnahmeAn((k) => (k === WIEDERAUFNAHME_SCHALTER ? "an" : false))).toBe(false);
    expect(wiederaufnahmeAn(AN)).toBe(true);
    expect(wiederZeilen(AUS, D_BETT, { alle: ALLE, geste: GESTEN["u.bett"] })).toEqual([]);
    expect(wiederZeilen(AUS, D_INFO, { alle: ALLE, geste: GESTEN["n.info"], offen: true })).toEqual([]);
  });
  it("arbre, texte et appels identiques, avant et après « Rückgängig … »", async () => {
    for (const klicks of [[], ["Rückgängig …"], ["Rückgängig …", "Abbrechen"]]) {
      const v = await szene(V2Ausfuehrung, AUS, klicks);   // référence : clé du lot absente
      for (const k of AUS_VARIANTEN) {
        const n = await szene(V2Ausfuehrung, k, klicks);
        expect(n.stufen).toEqual(v.stufen);
        expect(n.aufrufe).toEqual(v.aufrufe);
      }
      expect(v.stufen[0].text).not.toContain("Wiederaufnahme —");
      expect(v.stufen[0].text).not.toContain("Zu senden");
    }
  });
});

describe("③ clé AN : reprise partielle et correction explicite, montrées, jamais envoyées", () => {
  it("la ligne de reprise du dossier tombé ; la correction à envoyer pour l'effet qui ne se défait pas", async () => {
    const s = await szene(V2Ausfuehrung, AN);
    const t = s.stufen[0].text;
    expect(t).toContain(REPRISE);
    expect(t).toContain(KORREKTUR_INFO);
    expect(t).toContain("Zurückgenommen; schon empfangen: nicht gelesen");
    expect(t).not.toContain("Schon empfangen: nicht gelesen — Rückgängig");   // seulement quand la confirmation est ouverte
  });
  it("à l'ouverture de « Rückgängig … » : rien n'est retiré en silence, la correction est dite ; aucun appel de plus que clé AUS", async () => {
    const an = await szene(V2Ausfuehrung, AN, ["Rückgängig …"]);
    const aus = await szene(V2Ausfuehrung, AUS, ["Rückgängig …"]);
    expect(an.stufen[1].text).toContain("Schon empfangen: nicht gelesen — Rückgängig zieht nichts still zurück, was angekommen ist: Korrektur ausdrücklich senden");
    expect(an.aufrufe).toEqual(aus.aufrufe);
    expect(an.aufrufe.filter((x) => x !== "zwilling_entscheidungen_lesen")).toEqual([]);
  });
  it("aucun id technique, aucun montant à l'écran", async () => {
    const s = await szene(V2Ausfuehrung, AN, ["Rückgängig …"]);
    for (const st of s.stufen) { expect(st.text).not.toMatch(/\ba[1-5]\b|ent-0|u\.bett|f\.auto|n\.info/); expect(st.text).not.toMatch(/€/); }
  });
});
