// ============================================================
//  A1 (24.12.2026) — famille B du relevé des plafonds, domaine verw : onze gestes reçoivent leur Rückgängig.
//  Aller-retour PAR LES VRAIES PORTES sur un magasin en mémoire : écrit → défait → l'état d'avant, à l'identique. Puis : une main plus récente
//  n'est jamais écrasée, et rien n'est défait quand rien n'a été écrit. Données inventées.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
const { M } = vi.hoisted(() => ({ M: { kv: {}, glocken: [], spur: [], an: {} } }));
vi.mock("../../storage.js", async (orig) => { const o = await orig(); const klon = (x) => (x == null ? x : structuredClone(x));
  return { ...o, dualSchreiben: () => false, frischGelesen: () => true, leseFehlerFuer: () => null, sGet: async (k, d) => klon(k in M.kv ? M.kv[k] : d), sSet: async (k, v) => { M.kv[k] = klon(v); return true; },
    seriellesRepository: (_k, roh) => roh }; });
vi.mock("../../schalterKarte.js", async (orig) => { const o = await orig(); return { ...o, schalterAn: (k) => (k in M.an ? M.an[k] : false) }; });
vi.mock("../../../data/backendFlag.js", async (orig) => { const o = await orig(); return { ...o, schalterAn: (k) => (k in M.an ? M.an[k] : false) }; });
vi.mock("../../verlauf.js", async (orig) => ({ ...(await orig()), logEreignis: async (e) => { M.spur.push(e); } }));
vi.mock("../../../modules/notifications/repository.js", async (orig) => ({ ...(await orig()), notificationsRepository: {
  sende: async (n) => { M.glocken.push(n); }, sendeAlle: async (l) => { M.glocken.push(...l); }, meldungenVomTyp: async (t) => M.glocken.filter((g) => t.includes(g.typ)),
  zurueckziehen: async (id) => { M.glocken = M.glocken.filter((g) => g.id !== id); }, zurueckziehenAlle: async (ids) => { M.glocken = M.glocken.filter((g) => !ids.includes(g.id)); return { entfernt: 1 }; } } }));
vi.mock("../../../modules/arbeitsunfall/repository.js", async (orig) => ({ ...(await orig()), arbeitsunfallRepository: { verbandbuch: async () => [{ id: "u1", unfall_am: "2026-12-20T10:00:00Z", baustelle: "Halle", arbeitsunfaehig: true }] } }));
import { setVerlaufAkteur } from "../../verlauf.js";
import { gesteVon, gesteDeckel, _bancGestenLeeren } from "../gesten.js";
import { registrieren } from "../wirkung/verw.js";
import { INZWISCHEN } from "../../rueckweg.js";
import { normDokument, Z_ZURUECK, Z_ABGELEHNT, Z_GESENDET, Z_ARCHIVIERT } from "../../dokument/objekt.js";

const AN = "2026-12-01T08:00:00.000Z", NK = "state:nichtkonformitaeten", VW = "state:verwaltung", DOK = "state:dokumente", NF = "state:nachfassen";
const dok = (x) => normDokument({ vorlage: "leistungsnachweis_buero", titel: "LN", version: 1, erstelltAm: AN, geaendertAm: AN, felder: {}, tabellen: {}, verlauf: [], ...x });
const nk = (x) => ({ id: "NK-1", sid: "es-1", erfasstAm: AN, erfasstVon: "A", herkunft: { art: "kontrolle", ref: null }, ziel: { art: "baustelle", id: "b1", bezeichnung: null }, titel: "Absperrung", beschreibung: null, bewertung: null, sofortmassnahme: null, ursache: null, massnahmen: [], wirksamkeit: null, abschluss: null, ...x });
const basis = () => ({
  [NK]: [nk(), nk({ id: "NK-2", sid: "es-2", bewertung: { schwere: "gering", wesentlich: false, begruendung: null, am: AN, von: "A" }, massnahmen: [{ id: "M1", art: "korrektur", text: "t", verantwortlich: "B", frist: "2026-12-30", gemeldetAm: null, gemeldetVon: null, gemeldetText: null }] })],
  [NF]: { eintraege: { } },
  [VW]: { dokumentTypen: [{ id: "t1", name: "Schein", kategorie: "nachweis", pflicht: true }], maDokumente: [{ id: "d1", mitarbeiterId: "m1", typId: "t1", deletedAt: null, pruefung: null }],
    psaArtikel: [{ id: "a1", name: "Helm", bestand: 5, rev: 2, ausgabeBuchungen: { r1: { menge: 2, abgebucht: 2, am: AN, zurueck: null, zurueckAm: null } } }] },
  "state:personalakte": { dokumente: { d1: { notiz: "n" } } },
  "state:fuelreq": { anfragen: [], belege: [{ id: "tb1", direkt: true, dateiId: "f", von: "2026-12-02", belegBetrag: 10, status: "eingereicht", createdAt: AN, revisionen: [] }] },
  [DOK]: [dok({ id: "D1", zustand: Z_ZURUECK, rueckgabe: { dateiId: "f", name: "x", woche: "KW50", version: 1, am: AN, von: "A" } }), dok({ id: "D2", zustand: Z_ABGELEHNT }), dok({ id: "D3", zustand: Z_GESENDET }), dok({ id: "D3b", zustand: Z_GESENDET, vorgaenger: "D3", wurzel: "D3", version: 2 })],
});
const doc = (s, id) => s[DOK].find((d) => d.id === id);
/** L'état comparé : le compteur `rev` d'un article monte toujours, l'histoire d'un document garde l'aller et le retour, une pièce rendue porte sa révision. */
const wahl = (o, ...ks) => Object.fromEntries(ks.map((k) => [k, o[k]]));   // les portes complètent les registres absents par des listes vides : on compare ce qui portait quelque chose
const bild = (kv) => JSON.parse(JSON.stringify({ ...kv, [VW]: wahl(kv[VW], "dokumentTypen", "maDokumente", "psaArtikel"), "state:personalakte": wahl(kv["state:personalakte"], "dokumente") }, (k, v) => (["rev", "verlauf", "geaendertAm", "updatedAt", "revisionen", "pruefungNotiz"].includes(k) ? undefined : v)));
beforeEach(() => { M.kv = basis(); M.glocken = []; M.spur = []; M.an = { "psa:ausgabe_storno_bestand_1201": true, "ln:folge_ln": true }; setVerlaufAkteur({ name: "Chef Test", drole: "master", droles: ["master"] }); _bancGestenLeeren(); registrieren(); });

/** [geste, brouillon, écrasement d'une main plus récente] */
const FAELLE = [
  ["nk.bewerten", { id: "NK-1", schwere: "hoch", wesentlich: true, vorlage: "NK-0" }, (k) => { k[NK][0].bewertung.am = "2030-01-01T00:00:00.000Z"; }],
  ["audit.korrekturErledigt", { nk: "NK-2", massnahme: "M1" }, (k) => { k[NK][1].wirksamkeit = { am: "2030-01-01T00:00:00.000Z", wirksam: true }; }],
  ["unfall.nkErfassen", { id: "u1" }, (k) => { k[NK].push({ id: "NK-9" }); }],
  ["qm.nachfassen", { refId: "q1", werkstunden: 30, stufe: 24 }, (k) => { Object.values(k[NF].eintraege)[0].ts = "2030-01-01T00:00:00.000Z"; }],
  ["dok.unterschrieben", { id: "D1", version: 1 }, (k) => { const d = doc(k, "D1"); d.verlauf.push({ von: d.zustand, nach: Z_ARCHIVIERT, am: "2030-01-01T00:00:00.000Z" }); d.zustand = Z_ARCHIVIERT; }],
  ["dok.archivieren", { id: "D3", nachfolger: "D3b" }, (k) => { doc(k, "D3").verlauf.at(-1).am = "2030-01-01T00:00:00.000Z"; }],
  ["vw.nachweisAblauf.dokumentPruefen", { dok: "d1" }, (k) => { k[VW].maDokumente[0].pruefung = { status: "unklar", am: "2030-01-01T00:00:00.000Z" }; }],
  ["vw.psaAusgabe.psaBestandZurueckbuchen", { ausgabe: "r1", artikel: "a1" }, (k) => { k[VW].psaArtikel[0].bestand = 1; }],
];

describe("verw · écrit → défait → l'état d'avant", () => {
  it.each(FAELLE)("%s", async (id, ctx, fremd) => {
    const g = gesteVon(id), e = g.entwurf(ctx); expect(gesteDeckel(g, e), id).toBe(4);
    const davor = structuredClone(M.kv), erg = JSON.parse(JSON.stringify(await g.ausfuehren(e, {})));
    expect(bild(M.kv)).not.toEqual(bild(davor));
    expect(Object.values(erg).every((v) => v === null || ["string", "number", "boolean"].includes(typeof v)), "le serveur ne garde que des valeurs simples").toBe(true);
    expect(JSON.stringify(erg)).not.toMatch(/Chef Test|"von\\?":/);
    const danach = structuredClone(M.kv); fremd(M.kv); const verstellt = structuredClone(M.kv);
    await expect(g.rueckgaengig(e, {}, erg), "une main plus récente").rejects.toThrow(INZWISCHEN); expect(M.kv).toEqual(verstellt);
    M.kv = danach; const n = M.spur.length;
    await g.rueckgaengig(e, { mensch: true }, erg);
    expect(bild(M.kv)).toEqual(bild(davor)); expect(M.glocken, "les cloches de l'aller sont éteintes").toEqual([]);
    expect(M.spur.length, "le retour est au Verlauf").toBeGreaterThan(n);
  });
  it("Tankbeleg : la porte de la corbeille le rend, au nom de la personne qui défait", async () => {
    const g = gesteVon("dateien.tankbelegEntfernen"), e = g.entwurf({ belegId: "tb1", erster: "tb0" }), erg = await g.ausfuehren(e, {}); expect(gesteDeckel(g, e)).toBe(4);
    expect(M.kv["state:fuelreq"].belege[0].geloescht).toBe(true);
    await g.rueckgaengig(e, {}, erg); expect(M.kv["state:fuelreq"].belege[0]).toMatchObject({ geloescht: false, dateiId: "f", belegBetrag: 10, wiederhergestelltVon: "Chef Test" });
  });
  it("neue Fassung : la nouvelle quitte la circulation, la précédente n'a pas bougé ; une fassung déjà travaillée reste", async () => {
    const g = gesteVon("dok.neueVersion"), e = g.entwurf({ id: "D2", version: 1 }), vor = structuredClone(doc(M.kv, "D2")), erg = await g.ausfuehren(e, {}); expect(gesteDeckel(g, e)).toBe(4);
    const da = structuredClone(M.kv); doc(M.kv, erg.neu).geaendertAm = "2030-01-01T00:00:00.000Z"; await expect(g.rueckgaengig(e, {}, erg)).rejects.toThrow(INZWISCHEN); M.kv = da;
    await g.rueckgaengig(e, {}, erg); expect(doc(M.kv, erg.neu).zustand).toBe(Z_ARCHIVIERT); expect(doc(M.kv, "D2")).toEqual(vor);
  });
  it("une version remplacée s'archive SEULE : la version qui vaut reste en circulation, même avec ln:folge_ln", async () => {
    const g = gesteVon("dok.archivieren"); await g.ausfuehren(g.entwurf({ id: "D3", nachfolger: "D3b" }), {});
    expect(doc(M.kv, "D3").zustand).toBe(Z_ARCHIVIERT); expect(doc(M.kv, "D3b").zustand).toBe(Z_GESENDET);
  });
  it("Dokument anfordern : la cloche s'éteint ; une demande qui sonnait déjà n'est pas à nous", async () => {
    const g = gesteVon("vw.nachweisAblauf.dokumentAnfordern"), e = g.entwurf({ ma: "m1", typ: "t1", dok: "d1", stufe: "30" }), erg = await g.ausfuehren(e, {}); expect(gesteDeckel(g, e)).toBe(4);
    expect(M.glocken).toHaveLength(1); const zwei = await g.ausfuehren(e, {}); await expect(g.rueckgaengig(e, {}, zwei)).rejects.toThrow(INZWISCHEN); expect(M.glocken).toHaveLength(1);
    await g.rueckgaengig(e, {}, erg); expect(M.glocken).toHaveLength(0); await expect(g.rueckgaengig(e, {}, erg)).rejects.toThrow(INZWISCHEN);
  });
  it("seconde relance : le retour rend la première, avec sa cloche", async () => {
    const g = gesteVon("qm.nachfassen"), e = g.entwurf({ refId: "q1", werkstunden: 30, stufe: 24 }); await g.ausfuehren(e, {});
    const k = Object.keys(M.kv[NF].eintraege)[0]; M.kv[NF].eintraege[k].ts = AN; const ids = M.glocken.map((x) => x.id);
    const erg = await g.ausfuehren(e, {}); expect(M.kv[NF].eintraege[k].nummer).toBe(2);
    await g.rueckgaengig(e, {}, erg); expect(M.kv[NF].eintraege[k]).toMatchObject({ ts: AN, nummer: 1 }); expect(M.glocken.map((x) => x.id)).toEqual(ids);
  });
  it("déjà là, déjà fait : rien n'est à nous, rien n'est défait ; sans motif aucune porte n'écrit ; le registre reste à 3 avec sa raison", async () => {
    const g = gesteVon("unfall.nkErfassen"); await g.ausfuehren({ id: "u1" }, {}); await expect(g.rueckgaengig({ id: "u1" }, {}, await g.ausfuehren({ id: "u1" }, {}))).rejects.toThrow(INZWISCHEN);
    for (const id of ["nk.bewerten", "audit.korrekturErledigt", "qm.nachfassen", "dok.unterschrieben", "dok.neueVersion", "dok.archivieren", "vw.nachweisAblauf.dokumentPruefen", "vw.psaAusgabe.psaBestandZurueckbuchen"]) await expect(gesteVon(id).rueckgaengig({}, {}, {}), id).rejects.toThrow(INZWISCHEN);
    const mods = [await import("../../../modules/audit/rueckweg1224.js"), await import("../../../modules/verwaltung/rueckweg1224.js"), await import("../../dokument/rueckweg1224.js")];
    for (const m of mods) for (const r of Object.values(m)) for (const [n, f] of Object.entries(r)) await expect(f({}), n).rejects.toThrow(/Grund ist Pflicht/);
    expect(gesteDeckel(gesteVon("dc.registerNachfuehren"))).toBe(3); expect(gesteVon("dc.registerNachfuehren").deckelGrund).toMatch(/Register spiegelt/);
  });
});
