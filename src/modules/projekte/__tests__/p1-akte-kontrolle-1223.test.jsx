// P1 (23.12.2026) — Akte, Checkliste, Kontrolle : une panne de lecture n'est pas « rien ». Données inventées.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { emptyBlock } from "../../../lib/woche.js";
import { DOKUMENTE_QK } from "../../../lib/dokument/ablage.js";
import { PHASEC_SCHIRME } from "../../../lib/phasec.js";
import { QM_FREIGABEN_QK } from "../qmFreigabe.js";
import { akteDokumenteOrdnen, vorlageWort } from "../akteOrdnung.js";

const Q = vi.hoisted(() => ({ antworten: new Map(), gefallen: new Set() }));
vi.mock("@tanstack/react-query", async (orig) => ({ ...(await orig()),
  useQuery: ({ queryKey }) => { const k = JSON.stringify(queryKey); return Q.gefallen.has(k) ? { data: undefined, isError: true } : { data: Q.antworten.get(k), isError: false }; },
  useQueryClient: () => ({ invalidateQueries: () => {} }) }));
vi.mock("../../../supabase.js", () => ({ supabase: null, IST_STAGING: false, UMGEBUNG: "test", sitzungOertlichSchliessen: () => {} }));
const { default: PhaseCSchirme } = await import("../../phasec/PhaseCSchirme.jsx");
const { default: AkteAnsicht } = await import("../components/AkteAnsicht.jsx");

const AKTEN = JSON.stringify(["akten", "raw"]), DOK = JSON.stringify(DOKUMENTE_QK), QM = JSON.stringify(QM_FREIGABEN_QK);
const KEY = "05.01-11.01.99|0";
const wochen = () => { const b = emptyBlock(); b.titles[0] = "Beispielbaustelle"; b.days[0] = { ...b.days[0], uhrzeit: "06:00 - 14:30", kunde: "Musterkunde", anr: "A-9999" };
  b.pers = [{ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }]; b.pers[0].perDay[0] = { funktion: "100 SI", gemeldet: "Max Muster", abgerechnet: "", auto: "" };
  return [{ tag: "05.01-11.01.99", monday: new Date(2099, 0, 5).toISOString(), blocks: [b] }]; };
const data = () => ({ weeks: wochen(), stammdaten: {} });
const schirm = (ziel) => renderToStaticMarkup(<PhaseCSchirme ziel={ziel} data={data()} drole="verwaltung" akteur="P" toast={() => {}} />);
const checkliste = () => schirm({ schirm: PHASEC_SCHIRME.CHECKLISTE, baustelleKey: KEY });
const kontrolle = () => schirm({ schirm: PHASEC_SCHIRME.KONTROLLE, baustelleKey: KEY, tag: 0 });
const akte = () => renderToStaticMarkup(<AkteAnsicht data={data()} baustelleKey={KEY} drole="verwaltung" />);
beforeEach(() => { Q.antworten.clear(); Q.gefallen.clear(); for (const k of [DOK, JSON.stringify(["projekte"])]) Q.antworten.set(k, []); Q.antworten.set(AKTEN, null); Q.antworten.set(QM, {}); });

describe("Checkliste", () => {
  it("lu et vide : « Akte anlegen » est là", () => { expect(checkliste()).toContain('data-anker="checkliste.akte-anlegen"'); });
  it("lecture tombée : dit, et aucune seconde Akte offerte", () => {
    Q.antworten.delete(AKTEN); Q.gefallen.add(AKTEN); const h = checkliste();
    expect(h).toContain("Die Akten konnten nicht gelesen werden."); expect(h).not.toContain('data-anker="checkliste.akte-anlegen"');
  });
  it("pas encore lue : « werden noch gelesen »", () => {
    Q.antworten.delete(AKTEN); const h = checkliste();
    expect(h).toContain("Die Akten werden noch gelesen."); expect(h).not.toContain('data-anker="checkliste.akte-anlegen"');
  });
  it("le brouillon ne part pas sans son Aktennummer : bouton fermé tant que le registre n'est pas lu, ouvert ensuite", () => {
    const knopf = (h) => /<button[^>]*data-anker="checkliste.entwurf-speichern"[^>]*>/.exec(h)[0];
    expect(knopf(checkliste())).not.toContain("disabled");
    Q.antworten.delete(AKTEN); expect(knopf(checkliste())).toMatch(/disabled=""[^>]*title="Die Akten werden noch gelesen\."/);
    Q.gefallen.add(AKTEN); expect(knopf(checkliste())).toContain('title="Die Akten konnten nicht gelesen werden."');
  });
});

it("la clé partagée : un `null` rangé par un autre écran pendant une panne n'est pas « lu et vide »", async () => {
  const F = await import("../../../lib/leseFehler.js"); const { aktenGelesen, aktenGefallen } = await import("../aktenAbfrage.js");
  expect(aktenGelesen({ data: null })).toBe(true);
  F.leseFehlerMelden("state:akten", new TypeError("Failed to fetch"));
  expect([aktenGelesen({ data: null }), aktenGefallen({ data: null }), aktenGelesen({ data: { eintraege: [] } })]).toEqual([false, true, true]);
  F.leseFehlerFrei("state:akten"); expect(aktenGelesen({ data: null })).toBe(true); expect(aktenGefallen({ data: undefined })).toBe(false);
});

describe("Akte", () => {
  it("registre tombé : numéro « nicht gelesen », jamais « Nichts offen »", () => {
    Q.antworten.delete(AKTEN); Q.gefallen.add(AKTEN); const h = akte();
    expect(h).toContain('data-anker="akte.akten-fehler"'); expect(h).toContain("nicht gelesen"); expect(h).not.toContain("Nichts offen");
  });
  it("documents tombés : dit dans la liste, plus « Wird geladen » sans fin", () => {
    Q.antworten.delete(DOK); Q.gefallen.add(DOK); const teil = akte().split('data-anker="akte.dokumente"')[1].split("</section>")[0];
    expect(teil).toContain("Konnte nicht gelesen werden."); expect(teil).not.toContain("Wird geladen");
  });
});

it("Akte : le mot du modèle, pas son nom interne ; deux LNW restent deux groupes", () => {
  Q.antworten.set(DOK, ["baustellen-checkliste", "JOS-QM-FB-IBK-001", "Musterblatt"].map((vorlage, i) => ({ id: "d" + i, vorlage, baustelle: KEY, zustand: "Entwurf", version: 1, zuErgaenzen: [{ feld: "x", label: "Zeitraum", pflicht: true }] })));
  const text = akte().replace(/<[^>]*>/g, "|");
  expect(text).toContain("|Checkliste|"); expect(text).toContain("|Baustellenkontrolle|"); expect(text).toContain("|Musterblatt|"); expect(text).toContain("Checkliste · Zeitraum");
  expect(text).not.toContain("baustellen-checkliste"); expect(text).not.toContain("JOS-QM-FB-IBK-001");
  expect(akteDokumenteOrdnen([{ vorlage: "LNW-INFRAGO" }, { vorlage: "LNW-PAPIER" }], "typ", { typLabel: vorlageWort }).map((g) => g.label)).toEqual(["Leistungsnachweis · INFRAGO", "Leistungsnachweis · PAPIER"]);
});

describe("Kontrolle", () => {
  const knopf = (h) => /<button[^>]*data-testid="kvb-vorbereiten"[^>]*>/.exec(h)[0];
  it("tout lu : le bouton est actif", () => { expect(knopf(kontrolle())).not.toContain("disabled"); });
  it("sans le registre des Akten : pas de bogen sans son numéro, et la raison", () => {
    Q.antworten.delete(AKTEN); Q.gefallen.add(AKTEN); const h = kontrolle();
    expect(knopf(h)).toContain("disabled"); expect(h).toContain('data-testid="kvb-akte-gefallen"');
  });
  it("Freigabe tombée : « konnte nicht gelesen werden », plus « offen » ; pas de bouton Freigeben", () => {
    Q.antworten.delete(QM); Q.gefallen.add(QM); const h = kontrolle();
    expect(h.split('data-testid="kvb-freigabe-stand"')[1].split("</span>")[0]).toContain("konnte nicht gelesen werden"); expect(h).not.toContain('data-testid="kvb-freigeben"'); expect(h).not.toContain("QM-Freigabe offen");   // l'en-tête non plus
  });
});

it("ouvrir un document quand la lecture est tombée ne dit pas qu'il a été supprimé", () => {
  Q.antworten.delete(DOK); Q.gefallen.add(DOK); const h = schirm({ schirm: PHASEC_SCHIRME.DOKUMENT, dokumentId: "d1" });
  expect(h).toContain("Die Dokumente konnten nicht gelesen werden."); expect(h).not.toContain("gibt es nicht mehr");
});

describe("la requête : tombée sans dernier état = une erreur ; absente = null", () => {
  afterEach(() => vi.unstubAllGlobals());
  it("magasin qui tombe, magasin vide", async () => {
    const S = await import("../../../lib/storage.js"); S.setDemo(false);
    const { aktenAbfrage, dokumenteOderFehler } = await import("../aktenAbfrage.js"); const { qmFreigabeRepository } = await import("../qmFreigabe.js");
    let tot = true; const lager = new Map();
    vi.stubGlobal("localStorage", { getItem: (k) => lager.get(k) ?? null, setItem: (k, v) => lager.set(k, String(v)), removeItem: (k) => lager.delete(k) });
    vi.stubGlobal("window", { addEventListener: () => {}, dispatchEvent: () => {}, storage: { get: async () => { if (tot) throw new TypeError("Failed to fetch"); return null; }, set: async () => ({}) } });
    expect(S.istTeamModus()).toBe(true);
    for (const f of [aktenAbfrage().queryFn, qmFreigabeRepository.liste, dokumenteOderFehler]) await expect(f()).rejects.toThrow("Konnte nicht gelesen werden.");
    tot = false;
    expect(await aktenAbfrage().queryFn()).toBeNull(); expect(await dokumenteOderFehler()).toEqual([]);
  });
});
