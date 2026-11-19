// ============================================================
//  WORTLAUT 484 (08.10.2026) — « les donnèes demo doivent expliquer tt l app ».
//
//  Ce que ce banc garde, sur le monde de démo entier (demoData, le semis du
//  carburant, le semis du reste, puis le semis d'octobre) :
//   ① CHAQUE ÉCRAN DE LA TABLE A SA SOURCE SEMÉE : la clé que l'écran lit
//     porte un cas après le semis, et le semis qui l'a posée le dit dans
//     `stand` ; `fehler` reste vide, et il reste AUDIBLE (une liste, jamais
//     absente) ;
//   ② LE SEMIS EST IDEMPOTENT : rejoué, il ne change aucune des clés de la
//     table, et chaque semis dit qu'il n'a rien semé ;
//   ③ AUCUN NOM RÉEL : les personnes que les semis écrivent sont celles de la
//     démo (ou « Demo », la signature de la démonstration) ;
//   ④ AUCUNE DATE ABSOLUE PÉRIMÉE : aucun fichier de semis n'écrit une date en
//     dur, et les photos de la file tombent sur la semaine affichée et la
//     précédente.
//  HORS LIGNE : les vrais magasins de mémoire (mode démo), aucune porte réseau.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import process from "node:process";
import { MEM, setDemo } from "../../storage.js";
import { demoData } from "../../demoData.js";
import { seedeDemoOktober, DEMO_OKTOBER_SCHRITTE, semisOktoberSatz } from "../../demoWeltOktober.js";
import { wocheVon } from "../../smart/bilanzWoche.js";

/** La table : l'écran, la clé qu'il lit, le semis qui la remplit. */
const TABLE = Object.freeze([
  { schirm: "Dossiers (Lage, DossierListe)", key: "state:dossiers", schritt: "smart" },
  { schirm: "Was hat Josan verhindert ? (Bilanz)", key: "state:smart-bilanz", schritt: "smart" },
  { schirm: "Audit-Mappe", key: "state:auditmappen", schritt: "auditMappe" },
  { schirm: "Wörterbuch des Hauses", key: "state:woerterbuch", schritt: "smart" },
  { schirm: "Datencenter, Register", key: "state:dokumentregister", schritt: "datencenter" },
  { schirm: "Checkliste, Kontrolle, Leistungsnachweis", key: "state:dokumente", schritt: "dokumente" },
  { schirm: "Abweichungen (QM)", key: "state:nichtkonformitaeten", schritt: "qualitaet" },
  { schirm: "Erfahrung", key: "state:lehren", schritt: "erfahrung" },
  { schirm: "Koordination, Entscheidungen der Dossiers", key: "state:koordination", schritt: "smart" },
  { schirm: "Kraftstoff (Anfragen, Motive)", key: "state:fuelreq", schritt: null },
]);

const MA = ["Enno Sandmark", "Linus Tannreich", "Arvid Brachfeld", "Sverre Morgental", "Joris Fernbach"];
const NEU = ["smart", "auditMappe", "datencenterVorschlaege", "altSchirme", "zwillingKette"];

let d; let erst; let zweit; let schnappErst;
const schnapp = () => Object.fromEntries(TABLE.map((t) => [t.key, JSON.stringify(MEM[t.key] ?? null)]));
const voll = (v) => (Array.isArray(v) ? v.length > 0
  : v && typeof v === "object" ? Object.values(v).some((x) => (Array.isArray(x) ? x.length : x && typeof x === "object" ? Object.keys(x).length : !!x))
    : !!v);

beforeAll(async () => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  d = demoData();
  const { seedeDemoKraftstoff } = await import("../../../modules/kraftstoff/repository.js");
  seedeDemoKraftstoff(d.weeks);
  await new Promise((r) => setTimeout(r, 200));
  const { seedeDemoRest } = await import("../../demoWeltRest.js");
  await seedeDemoRest(d);
  erst = await seedeDemoOktober(d);
  schnappErst = schnapp();
  zweit = await seedeDemoOktober(d);
}, 240000);

describe("Wortlaut 484 : la démo explique l'app", () => {
  it("① le semis d'octobre porte les trois semis neufs, et son retour reste audible", () => {
    for (const n of NEU) expect(DEMO_OKTOBER_SCHRITTE, n).toContain(n);
    expect(Array.isArray(erst.fehler)).toBe(true);
    expect(erst.fehler, erst.fehler.join(" | ")).toEqual([]);
    expect(semisOktoberSatz(erst)).toBeNull();
    for (const n of NEU) expect(typeof erst.stand[n], n).toBe("string");
  });

  it("① chaque écran de la table a sa source semée", () => {
    for (const t of TABLE) {
      expect(voll(JSON.parse(schnappErst[t.key])), `${t.schirm} : ${t.key} vide après le semis`).toBe(true);
    }
  });

  it("① les dossiers racontent les trois états, avec une décision et une résolution constatée", () => {
    const l = JSON.parse(schnappErst["state:dossiers"]);
    const stand = l.map((x) => x.stand);
    expect(stand).toContain("offen");
    expect(stand).toContain("aufgeschoben");
    expect(stand).toContain("erledigt");
    expect(l.some((x) => x.loesung && x.stand !== "erledigt"), "aucune résolution constatée").toBe(true);
    expect(l.some((x) => (x.entscheidungen || []).length), "aucune décision").toBe(true);
  });

  it("① la Mappe porte un périmètre, des constats et un retrait motivé", () => {
    const l = JSON.parse(schnappErst["state:auditmappen"]);
    expect(l.length).toBe(2);
    expect(l.some((m) => m.zurueckgezogen && m.zurueckgezogen.grund)).toBe(true);
    const aktiv = l.find((m) => !m.zurueckgezogen);
    expect(aktiv.baustellen.length).toBeGreaterThan(0);
    expect(Object.keys(aktiv.hand).length).toBeGreaterThan(0);
    expect(Object.keys(aktiv.gleis).length).toBeGreaterThan(0);
  });

  it("① les demandes de carburant hors planning portent leur motif de la liste fermée", () => {
    const S = MEM["state:fuelreq"];
    const besondere = (S.anfragen || []).filter((a) => a.besonderheit);
    expect(besondere.length).toBeGreaterThan(0);
    expect(besondere.filter((a) => a.motiv).length).toBeGreaterThanOrEqual(3);
  });

  it("① les écrans anciens : les Abteilungen ont leur courrier, le parc ses assurances", () => {
    const faeden = Object.keys(MEM).filter((k) => k.startsWith("chat:konv:a_") && (MEM[k]?.messages || []).length);
    expect(faeden.length, "aucun fil d'Abteilung").toBeGreaterThanOrEqual(5);
    expect(faeden.some((k) => (MEM[k].messages || []).some((m) => m.vonRolle)), "aucune réponse du bureau").toBe(true);
    expect((MEM["state:fuhrpark"].versicherungen || []).length).toBe(2);
    expect(zweit.stand.altSchirme).toMatch(/schon da/);
  });

  it("① la Lage : une chaîne ouverte et une variante du Zwilling en attente", () => {
    const ketten = MEM["state:ketten"] || [];
    expect(ketten.filter((k) => k && !k.abgebrochen).length, "aucune chaîne ouverte").toBeGreaterThanOrEqual(1);
    const varianten = (MEM["state:projekte"] || []).flatMap((p) => p.varianten || []);
    expect(varianten.filter((v) => v.status === "erfasst").length, "aucune variante erfasst").toBe(1);
    expect(zweit.stand.zwillingKette).toMatch(/schon da/);
  });

  it("② rejoué, le semis ne change aucune clé de la table", () => {
    const apres = schnapp();
    for (const t of TABLE) expect(apres[t.key], `${t.key} a bougé au second passage`).toBe(schnappErst[t.key]);
    expect(zweit.fehler).toEqual([]);
    expect(zweit.stand.smart).toMatch(/schon da/);
    expect(zweit.stand.auditMappe).toMatch(/schon da/);
  });

  it("③ aucune personne hors de la démo n'est écrite par les semis neufs", () => {
    const erlaubt = new Set([...MA, "Demo", "Josan", null, undefined, ""]);
    const dossiers = JSON.parse(schnappErst["state:dossiers"]);
    for (const x of dossiers) {
      expect(erlaubt.has(x.angelegtVon), x.angelegtVon).toBe(true);
      for (const z of x.verlauf || []) expect(erlaubt.has(z.akteur), z.akteur).toBe(true);
    }
    for (const m of JSON.parse(schnappErst["state:auditmappen"])) {
      for (const g of Object.values(m.gleis || {})) for (const p of g.posten || []) expect(MA, p.name).toContain(p.name);
    }
    for (const n of MA) expect(d.stammdaten.mitarbeiter.map((m) => m.name)).toContain(n);
  });

  it("④ aucun fichier de semis n'écrit une date en dur, et les photos suivent la semaine affichée", () => {
    const dir = join(process.cwd(), "src/lib/demo");
    for (const f of readdirSync(dir).filter((x) => x.endsWith(".demodata.js"))) {
      const code = readFileSync(join(dir, f), "utf8").split("\n").filter((z) => !/^\s*\/\//.test(z)).join("\n");
      expect(code.match(/["'`]20\d\d-\d\d-\d\d/g), `${f} écrit une date en dur`).toBeNull();
    }
    const wochen = JSON.parse(schnappErst["state:smart-bilanz"]).wochen.map((w) => w.woche);
    const diese = wocheVon(new Date()).woche;
    const vorige = wocheVon(new Date(Date.now() - 7 * 864e5)).woche;
    expect(wochen.sort()).toEqual([vorige, diese].sort());
  });
});
