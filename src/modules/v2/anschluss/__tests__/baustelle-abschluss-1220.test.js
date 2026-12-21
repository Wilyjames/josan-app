// Concept 12.1 l. 900 (12-17) · lot c3/v2-baustelle-abschluss-1220 — clé concept:v2_baustelle_abschluss_1220 (AUS : à l'octet).
// « Fin d'un chantier » → « liste de clôture justifiée, dépenses résiduelles et leçons enregistrées ».
// La référence « avant » est calculée ici, à l'exécution (appel sans la clé / sans l'argument neuf) ; rien de figé.
import { describe, it, expect, afterEach, vi } from "vitest";
import { echtStand } from "../../anschluss/__tests__/_echtWelt.js";
import { lauf } from "../../anschluss/echt.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { v2Signale, meineV2Signale } from "../../anschluss/signale.js";
import { abschlussStand, V2_AUDIT_12_SCHALTER, V2_ABSCHLUSS_LN_SCHALTER, V2_ABSCHLUSS_NACHWEIS_SCHALTER } from "../../propagation/audit12.js";
import { V2_ERSTE_SCHICHT_SCHALTER } from "../../personal/ersteSchicht.js";
import { V2_AUDIT_TERRAIN } from "../../propagation/audit1218.js";
import { kurzHash } from "../../../zwillingZustand/kurzHash.js";
import { V2_BAUSTELLE_ABSCHLUSS_SCHALTER, baustelleAbschlussAn, baustellenendeDossier, baustelleQuelle, baustelleAbschluss, OHNE_QUELLE } from "../../gedaechtnis/baustelleAbschluss.js";

afterEach(() => { schalterLeserSetzen(null); vi.unstubAllGlobals(); });
const min = (iso) => Math.floor(Date.parse(iso) / 60000);
const JETZT = min("2026-12-15T11:00:00Z");
const AN = { [V2_BAUSTELLE_ABSCHLUSS_SCHALTER]: "an" };
const ref = (name) => kurzHash(`baustelle|${name.replace(/\s+/g, " ").toLowerCase()}`);
const fakt = (name) => ({ id: `ereignis:baustellenende:baustelle:${ref(name)}`, quelle: "ereignis", herkunft: "baustellenende", objekt_art: "baustelle", objekt_ref: ref(name), frist: null, offen: true });
const dossier = (name) => ({ id: `dossier:baustelle:${ref(name)}`, quelle: `baustelle:${ref(name)}`, ursachen: [{ ereignis: fakt(name).id, typ: "baustellenende" }], engagements: [], reagieren: ["material", "unterkunft", "lnb", "projektmanager"] });
const andererD = { id: "dossier:schicht:x", quelle: "schicht:x", ursachen: [{ ereignis: "e", typ: "nicht_verfuegbar" }], engagements: ["x"], reagieren: ["einsatzleiter"] };
const HAEUSER = [
  { id: "h1", name: "Haus Ostbahnhof Musterstadt", baustelle: "Ost", status: "Aktiv", kosten_monat: 1250 },
  { id: "h2", name: "Pension Am Feld", baustelle: "ost", status: "Aktiv", kosten_monat: null },
  { id: "h3", name: "Haus Alt", baustelle: "Ost", status: "beendet", kosten_monat: 900 },
  { id: "h4", name: "Haus Nord", baustelle: "Nord", status: "Aktiv", kosten_monat: 700 },
];
const LAUF = () => { const { a, welt } = lauf(echtStand(), { heute: "2026-12-15" }); return { a, welt }; };
const geprueft = (d) => { const h = abschlussStand(d, {}).handeln; return { [`${d.id}|${h}`]: { ergebnisGeprueft: true } }; };
const NAMEN = /Ost|Nord|Süd|West|Haus|Pension|Musterstadt|h[1-4]\b|dossier:|baustelle:/;

describe("Baustellenende · la clé", () => {
  it("absente, « aus », vraie, carte illisible → AUS ; « an » → AN", () => {
    for (const k of [null, undefined, {}, { [V2_BAUSTELLE_ABSCHLUSS_SCHALTER]: "aus" }, { [V2_BAUSTELLE_ABSCHLUSS_SCHALTER]: true }, "an"]) expect(baustelleAbschlussAn(k)).toBe(false);
    expect(baustelleAbschlussAn(AN)).toBe(true);
    expect(V2_BAUSTELLE_ABSCHLUSS_SCHALTER).toBe("concept:v2_baustelle_abschluss_1220");
  });
  it("même identifiant que l'émetteur du serveur (nom normalisé) ; un dossier « Baustellenende » se reconnaît par sa cause", () => {
    expect(baustelleQuelle("  Ost ")).toBe(`baustelle:${ref("Ost")}`);
    expect(baustelleQuelle("")).toBeNull();
    expect(baustellenendeDossier(dossier("Ost"))).toBe(true);
    expect(baustellenendeDossier(andererD)).toBe(false);
  });
});

describe("Baustellenende · clé AUS = octet", () => {
  it("abschlussStand : sans l'argument neuf = avec baustelleAbschluss null — dossier et autre dossier, marques ou non, autres clés AN ou non", () => {
    for (const d of [dossier("Ost"), andererD]) for (const m of [{}, geprueft(d)]) for (const karte of [null, {}, { [V2_ABSCHLUSS_LN_SCHALTER]: "an", [V2_ABSCHLUSS_NACHWEIS_SCHALTER]: "an" }]) {
      const vorher = JSON.stringify(abschlussStand(d, m, { karte }));
      expect(JSON.stringify(abschlussStand(d, m, { karte, baustelleAbschluss: null }))).toBe(vorher);
      expect(JSON.stringify(abschlussStand(d, m, { karte, ersteSchicht: null, baustelleAbschluss: undefined }))).toBe(vorher);
    }
  });
  it("v2Signale (état réel du banc + logements + fait du serveur) : carte sans la clé → objet identique, aucun champ baustelleAbschluss", () => {
    schalterLeserSetzen(() => ({ [V2_AUDIT_TERRAIN]: "an" }));
    for (const basis of [{}, { [V2_AUDIT_12_SCHALTER]: "an" }, { [V2_AUDIT_12_SCHALTER]: "an", [V2_ABSCHLUSS_LN_SCHALTER]: "an", [V2_ABSCHLUSS_NACHWEIS_SCHALTER]: "an", [V2_ERSTE_SCHICHT_SCHALTER]: "an" }]) {
      const vorher = JSON.stringify(v2Signale(echtStand({ unterkuenfte: HAEUSER }), { jetzt: JETZT, heute: "2026-12-15", fakten: [fakt("Ost")], karte: basis }));
      const nachher = v2Signale(echtStand({ unterkuenfte: HAEUSER }), { jetzt: JETZT, heute: "2026-12-15", fakten: [fakt("Ost")], karte: { ...basis, [V2_BAUSTELLE_ABSCHLUSS_SCHALTER]: "aus" } });
      expect(JSON.stringify(nachher)).toBe(vorher);
      expect("baustelleAbschluss" in nachher).toBe(false);
    }
  });
  it("meineV2Signale : entrée sans baustelleAbschluss → lignes d'avant ; un signal « Ergebnis geprüft » reste masqué", () => {
    const d = dossier("Ost");
    const s = (zustand) => ({ id: `signal:${d.id}|material`, an: { profil: "material" }, dossierId: d.id, handeln: "du", bis: null, wichtig: false, anzahl: 1, kanal: "normal", eskalation: null, zustand });
    expect(meineV2Signale({ signale: [s("ergebnis_geprueft")], dossiers: [d], baustelle: {} }, "material", {})).toEqual([]);
    const vorher = JSON.stringify(meineV2Signale({ signale: [s("neu")], dossiers: [d], baustelle: {} }, "material", {}));
    expect(JSON.stringify(meineV2Signale({ signale: [s("neu")], dossiers: [d], baustelle: {}, baustelleAbschluss: null }, "material", {}))).toBe(vorher);
  });
});

describe("Baustellenende · liste de clôture sur le plan réel du banc", () => {
  it("Schichten encore prévues, logements actifs (Rückgabe offen), loyers ; sans prix → « Preis nicht festgelegt » ; maison terminée ignorée", () => {
    const b = baustelleAbschluss(dossier("Ost"), { lauf: LAUF(), unterkuenfte: HAEUSER, jetzt: JETZT });
    expect(b.punkte).toEqual([
      { name: "Restliche Schichten", stand: "offen", hinweis: "1 Schicht noch geplant (gelesene Woche)" },
      { name: "Unterkunft", stand: "offen", hinweis: "2 Unterkünfte noch aktiv, Rückgabe offen" },
      { name: "Material", stand: "nicht gelesen" },
      ...OHNE_QUELLE.map((name) => ({ name, stand: "nicht gelesen" })),
    ]);
    expect(b.restausgaben.map((r) => r.text)).toEqual(["Miete einer Unterkunft: 1.250,00 € im Monat", "Miete einer Unterkunft: Preis nicht festgelegt"]);
    expect(b.zu).toBe(false);
    expect(b.gelesen).toBe(false);
    expect(b.text).toBe("Abschlussliste der Baustelle offen: Restliche Schichten: offen (1 Schicht noch geplant (gelesene Woche)); Unterkunft: offen (2 Unterkünfte noch aktiv, Rückgabe offen); Material: nicht gelesen; Fahrzeuge der Baustelle: nicht gelesen; Belege und Restmengen: nicht gelesen; Lehren: nicht gelesen · Restausgaben: Miete einer Unterkunft: 1.250,00 € im Monat; Miete einer Unterkunft: Preis nicht festgelegt");
    expect(b.text).not.toMatch(NAMEN);
  });
  it("Baustelle sans Schicht restante ni logement actif → « erledigt » pour ces points ; « Restausgaben: keine bekannt »", () => {
    const b = baustelleAbschluss(dossier("Nord"), { lauf: LAUF(), unterkuenfte: HAEUSER.filter((u) => u.baustelle !== "Nord"), jetzt: min("2026-12-20T00:00:00Z") });
    expect(b.punkte.slice(0, 2)).toEqual([{ name: "Restliche Schichten", stand: "erledigt", hinweis: "keine mehr geplant (gelesene Woche)" }, { name: "Unterkunft", stand: "erledigt", hinweis: "keine aktive Unterkunft" }]);
    expect(b.text.endsWith("· Restausgaben: keine bekannt")).toBe(true);
    expect(b.zu).toBe(false);   // matériel, véhicules, pièces, leçons : non lus → jamais « belegt » sur une supposition
  });
  it("sources absentes → « nicht gelesen » ; Baustelle introuvable → « nicht gelesen » ; un autre dossier → null", () => {
    const b = baustelleAbschluss(dossier("Ost"), { lauf: LAUF(), unterkuenfte: null, jetzt: null });
    expect(b.punkte.slice(0, 3).map((p) => p.stand)).toEqual(["nicht gelesen", "nicht gelesen", "nicht gelesen"]);
    expect(b.text.endsWith("· Restausgaben: nicht gelesen")).toBe(true);
    const x = baustelleAbschluss(dossier("Gibt es nicht"), { lauf: LAUF(), unterkuenfte: HAEUSER, jetzt: JETZT });
    expect(x.punkte[0]).toEqual({ name: "Baustelle im Plan oder bei den Unterkünften", stand: "nicht gelesen" });
    expect(baustelleAbschluss(dossier("Ost"), {}).punkte[0].stand).toBe("nicht gelesen");
    expect(baustelleAbschluss(andererD, { lauf: LAUF() })).toBeNull();
  });
  it("le plan Material lu : positions encore prévues sur les Schichten restantes → offen", () => {
    const l = LAUF();
    const ost = l.a.eingabe.bedarfe.find((x) => x.baustelle === "Ost").engagementId;
    const welt = { ...l.welt, material: { artikel: [] }, engagements: [...(l.welt.engagements || []), { engagementId: ost, material: [{ name: "x", menge: 2 }] }] };
    const b = baustelleAbschluss(dossier("Ost"), { lauf: { a: l.a, welt }, unterkuenfte: HAEUSER, jetzt: JETZT });
    expect(b.punkte[2]).toEqual({ name: "Material", stand: "offen", hinweis: "1 Materialposition noch eingeplant" });
  });
});

describe("Baustellenende · clé AN", () => {
  it("abschlussStand : « Ergebnis geprüft » seul ne clôt pas ; liste absente → « nicht gelesen » ; autre dossier identique", () => {
    const d = dossier("Ost");
    const s = abschlussStand(d, geprueft(d), { karte: AN, baustelleAbschluss: {} });
    expect(s.stand).toBe("offen");
    expect(s.baustelleAbschluss).toEqual({ gelesen: false, zu: false, text: "Abschlussliste der Baustelle: nicht gelesen" });
    expect(s.text).toBe("Offen bis: Abschlussliste belegt, Restausgaben und Lehren erfasst · Abschlussliste der Baustelle: nicht gelesen");
    const zu = { [d.id]: { zu: true, gelesen: true, text: "Abschlussliste der Baustelle belegt: …" } };
    expect(abschlussStand(d, geprueft(d), { karte: AN, baustelleAbschluss: zu }).stand).toBe("abgeschlossen");
    expect(abschlussStand(d, {}, { karte: AN, baustelleAbschluss: zu }).stand).toBe("offen");
    expect(JSON.stringify(abschlussStand(andererD, geprueft(andererD), { karte: AN, baustelleAbschluss: zu }))).toBe(JSON.stringify(abschlussStand(andererD, geprueft(andererD))));
  });
  it("de bout en bout (état réel + logements + fait du serveur) : liste calculée, dossier ouvert ; aucune écriture, aucun appel réseau", () => {
    const f = vi.fn(() => { throw new Error("aucun appel réseau attendu"); });
    vi.stubGlobal("fetch", f);
    schalterLeserSetzen(() => ({ [V2_AUDIT_TERRAIN]: "an" }));
    const r = v2Signale(echtStand({ unterkuenfte: HAEUSER }), { jetzt: JETZT, heute: "2026-12-15", fakten: [fakt("Ost")], karte: { [V2_AUDIT_12_SCHALTER]: "an", ...AN } });
    const id = dossier("Ost").id;
    expect(Object.keys(r.baustelleAbschluss)).toEqual([id]);
    expect(r.baustelleAbschluss[id].text.startsWith("Abschlussliste der Baustelle offen: Restliche Schichten: offen (1 Schicht noch geplant")).toBe(true);
    expect(r.abschluss.find((a) => a.dossierId === id).stand).toBe("offen");
    for (const a of r.abschluss.filter((x) => x.dossierId !== id)) expect(a.baustelleAbschluss).toBeUndefined();
    expect(f).not.toHaveBeenCalled();
  });
  it("Meine Signale : la ligne reste tant que la liste n'est pas belegt ; aucun nom de Baustelle, de maison, ni ville ; un MA ne voit rien", () => {
    schalterLeserSetzen(() => ({ [V2_AUDIT_TERRAIN]: "an" }));
    const r = v2Signale(echtStand({ unterkuenfte: HAEUSER }), { jetzt: JETZT, heute: "2026-12-15", fakten: [fakt("Ost")], karte: { [V2_AUDIT_12_SCHALTER]: "an", ...AN } });
    const d = r.dossiers.find((x) => x.id === dossier("Ost").id);
    const sig = r.signale.find((s) => s.dossierId === d.id);
    const profil = sig.an.profil;
    const z = meineV2Signale({ ...r, signale: [{ ...sig, zustand: "ergebnis_geprueft" }] }, profil, {});
    expect(z.length).toBe(1);
    expect(z[0].funktion).toContain("nicht abgeschlossen: Abschlussliste der Baustelle offen:");
    expect(z[0].kanal).toBe("still");
    expect(JSON.stringify(z.map((x) => [x.signalName, x.funktion]))).not.toMatch(NAMEN);
    const sichtbar = JSON.stringify([...z.map((x) => [x.signalName, x.funktion]), r.baustelleAbschluss[d.id].text, r.abschluss.find((a) => a.dossierId === d.id).text]);   // tout le texte affiché
    expect(sichtbar).not.toContain(ref("Ost"));   // l'identifiant baustelle:kurzHash(...) n'est jamais rendu
    expect(sichtbar).not.toMatch(/[0-9a-f]{16}/);   // aucune empreinte, aucun id technique
    expect(meineV2Signale({ ...r, signale: [{ ...sig, zustand: "ergebnis_geprueft" }] }, "mitarbeiter", {})).toEqual([]);
  });
});
