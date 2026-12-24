// ============================================================
//  R05 · BATTERIE V10, RUBRIQUES A1 (les droits du lieu), A3 (le cycle de
//  vie), A4 (les déclencheurs) et A6 (la répétition) — JOUÉES EN MACHINE
//  LE 03.09.2026, par les portes réelles du dépôt, sur le magasin mémoire.
//
//  CE QUE LE DOSSIER DEMANDE (R05.md, III) :
//   · A1 « Le territoire EST un droit : qui ferme, qui rouvre, qui est
//     refusé, à l'écran ET au réseau. »
//   · A3 « Un verrou : pose, teste, rouvert, reposé ; ce que chaque état
//     interdit et ce qu'il laisse (la lecture reste toujours libre). »
//   · A4 « Rien ne se ferme tout seul : aucune clôture automatique n'existe,
//     et le balayage doit prouver qu'aucun code n'en pose une sans humain. »
//   · A6 « Double clic sur la clôture : UN verrou, UNE trace. »
//
//  CE BANC NE REJOUE PAS `agenten-r05-verrous.test.js` (les seize retournées
//  du 02.09) ni `abschluss.test.js` : il joue les questions de la BATTERIE
//  telles qu'elles sont écrites pour ce lieu, une par une.
// ============================================================
import { describe, it, expect, beforeEach, beforeAll, afterAll, vi } from "vitest";

// 16.09.2026 — CE BANC LISAIT L'HORLOGE RÉELLE PAR LE DÉPÔT (`laufenderMonat()`)
// et fermait « le mois courant » sans jamais dire lequel : au 16.09 la règle
// Q15 rendait « Ein Monat in der Zukunft wird nicht geschlossen » sur le mois
// que le banc croyait courant. Sept bancs du module figent déjà leur date ;
// celui-ci le fait désormais, au dernier jour où la suite entière était verte.
// Seule `Date` est figée : les minuteries restent réelles (mitWiederholung).
beforeAll(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-09-13T09:00:00.000Z")); });
afterAll(() => { vi.useRealTimers(); });
import { readFileSync, readdirSync } from "node:fs";   // 22.12 (C2-GARDES-RETRAIT-4) : garde de paie gardeFsStreng retirée
import process from "node:process";
import { MEM, setDemo } from "../../../lib/storage.js";
import { abschlussRepository, ABSCHLUSS_KEY } from "../repository.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { schreibRollen } from "../../../lib/roles.js";

const R = (p) => readFileSync(process.cwd() + "/src/" + p, "utf8");
const MONAT = "2026-07";

// Le balayage du produit (A4) : tous les .js/.jsx de `src/`, hors bancs et
// hors le dépôt du verrou lui-même.
const SRC = process.cwd() + "/src";
function dateien(dir = SRC, aus = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = dir + "/" + e.name;
    if (e.isDirectory()) { if (e.name !== "__tests__" && e.name !== "node_modules") dateien(p, aus); }
    else if (/\.(js|jsx)$/.test(e.name)) aus.push(p);
  }
  return aus;
}
const quiAppelle = (re) => dateien()
  .filter((p) => re.test(readFileSync(p, "utf8")))
  .map((p) => p.slice(SRC.length + 1).replace(/\\/g, "/"))
  .filter((p) => p !== "modules/abschluss/repository.js")
  .sort();

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

// ------------------------------------------------------------
//  A1 · LES DROITS DU LIEU
// ------------------------------------------------------------
describe("R05 A1 — qui ferme, qui rouvre, qui est refusé", () => {
  it("les TROIS profils standard ferment ; les onze autres sont refusés AVEC la liste", async () => {
    const erlaubt = schreibRollen("abschluss");
    expect(erlaubt, "la matrice est l'autorité, pas une liste recopiée").toEqual(["master", "chefin", "lohn"]);
    for (const r of erlaubt) {
      const rec = await abschlussRepository.schliessen({ monat: `2026-0${erlaubt.indexOf(r) + 1}`, rolle: r, akteur: "P" });
      expect(rec.status).toBe("geschlossen");
    }
    for (const r of ["material", "einsatzleiter", "teamleiter", "projektmanager", "mitarbeiter"]) {
      await expect(abschlussRepository.schliessen({ monat: MONAT, rolle: r, akteur: "P" }))
        .rejects.toThrow(/Nur .* schließen einen Monat/);
    }
  });

  it("un appelant SANS profil est refusé — la porte de service n'existe plus (Q29)", async () => {
    await expect(abschlussRepository.schliessen({ monat: MONAT, akteur: "Skript" }))
      .rejects.toThrow("Rolle fehlt — der Monatsabschluss wird immer unter einem Profil geführt");
    await expect(abschlussRepository.oeffnen({ monat: MONAT, grund: "x", akteur: "Skript" }))
      .rejects.toThrow(/Rolle fehlt/);
    expect(MEM[ABSCHLUSS_KEY], "rien n'a été écrit").toBeUndefined();
  });

  it("ROUVRIR est gardé comme FERMER — le geste jumeau, le même refus", async () => {
    await abschlussRepository.schliessen({ monat: MONAT, rolle: "chefin", akteur: "Chefin" });
    await expect(abschlussRepository.oeffnen({ monat: MONAT, grund: "Korrektur", rolle: "material", akteur: "Lager" }))
      .rejects.toThrow(/Nur .* schließen einen Monat/);
    expect(await abschlussRepository.istGeschlossen(MONAT), "le mois est resté fermé").toBe(true);
  });

  it("la SURCHARGE de la matrice (§14.2) décide vraiment — retirer un profil le refuse", async () => {
    const sr = { abschluss: ["master", "chefin"] };
    await expect(abschlussRepository.schliessen({ monat: MONAT, rolle: "lohn", akteur: "Lohn", schreibRechte: sr }))
      .rejects.toThrow(/Nur .* schließen einen Monat/);
    const rec = await abschlussRepository.schliessen({ monat: MONAT, rolle: "chefin", akteur: "Chefin", schreibRechte: sr });
    expect(rec.status).toBe("geschlossen");
  });

  it("le refus NOMME la liste effective, il ne récite pas trois noms en dur", async () => {
    const sr = { abschluss: ["master", "verwaltung"] };
    await expect(abschlussRepository.schliessen({ monat: MONAT, rolle: "lohn", akteur: "L", schreibRechte: sr }))
      .rejects.toThrow(/Verwaltung/);
  });

  it("A1/A3 — la LECTURE reste libre pour tous : aucune porte de lecture ne demande un profil", async () => {
    await abschlussRepository.schliessen({ monat: MONAT, rolle: "master", akteur: "Chefin" });
    expect(await abschlussRepository.istGeschlossen(MONAT)).toBe(true);
    expect((await abschlussRepository.fuerMonat(MONAT)).status).toBe("geschlossen");
    expect(Object.keys(await abschlussRepository.list())).toEqual([MONAT]);
  });
});

// ------------------------------------------------------------
//  A3 · LE CYCLE DE VIE — pose, teste, rouvert, reposé
// ------------------------------------------------------------
describe("R05 A3 — pose, teste, rouvert, reposé", () => {
  it("les quatre temps du verrou, et ce que chaque état laisse", async () => {
    // ① POSE
    const a = await abschlussRepository.schliessen({ monat: MONAT, rolle: "master", akteur: "Chefin",
      schnappschuss: { monat: MONAT, lohn: { brutto: 709.29 } } });
    expect(a.status).toBe("geschlossen");
    expect(a.geschlossenVon).toBe("Chefin");
    // ② TESTE — l'état fermé interdit une seconde pose, laisse la lecture
    await expect(abschlussRepository.schliessen({ monat: MONAT, rolle: "master", akteur: "Chefin" }))
      .rejects.toThrow("Monat ist bereits geschlossen");
    expect(await abschlussRepository.istGeschlossen(MONAT)).toBe(true);
    // ③ ROUVERT — un motif est exigé, et le fermeur s'efface du champ
    await expect(abschlussRepository.oeffnen({ monat: MONAT, grund: "  ", rolle: "master", akteur: "Lohn" }))
      .rejects.toThrow("Grund ist Pflicht");
    const b = await abschlussRepository.oeffnen({ monat: MONAT, grund: "Abzug korrigiert", rolle: "master", akteur: "Lohn" });
    expect(b.status).toBe("offen");
    expect(b.geschlossenVon, "un mois ouvert n'a pas de fermeur").toBeNull();
    expect(b.wiedergeoeffnetGrund).toBe("Abzug korrigiert");
    expect(b.schnappschuss.lohn.brutto, "la photo survit à la levée").toBe(709.29);
    // ④ REPOSÉ — l'état ouvert interdit une levée, laisse la pose
    await expect(abschlussRepository.oeffnen({ monat: MONAT, grund: "encore", rolle: "master", akteur: "Lohn" }))
      .rejects.toThrow("Monat ist nicht geschlossen");
    const c = await abschlussRepository.schliessen({ monat: MONAT, rolle: "master", akteur: "Chefin" });
    expect(c.status).toBe("geschlossen");
    expect(c.schnappschuss.lohn.brutto, "refermer sans photo n'efface pas celle qu'on avait").toBe(709.29);
    // Le cycle entier se relit dans UN journal local, dans l'ordre
    expect(c.verlauf.map((v) => v.aktion)).toEqual(["geschlossen", "geoeffnet", "geschlossen"]);
  });

  it("rouvrir un mois JAMAIS fermé est refusé, et n'invente pas d'enregistrement", async () => {
    await expect(abschlussRepository.oeffnen({ monat: "2026-05", grund: "g", rolle: "master", akteur: "X" }))
      .rejects.toThrow("Monat ist nicht geschlossen");
    expect(await abschlussRepository.fuerMonat("2026-05")).toBeNull();
  });
});

// ------------------------------------------------------------
//  A4 · LES DÉCLENCHEURS — rien ne se ferme tout seul
// ------------------------------------------------------------
describe("R05 A4 — aucune clôture automatique n'existe", () => {
  it("BALAYAGE — les appelants de `abschlussRepository.schliessen` sont NOMMÉS, et tous ont un humain", () => {
    // Le balayage que le dossier demande (A4) : on lit TOUT le produit et on
    // nomme chaque appelant. Un appelant de plus fera rougir ce cas, et il
    // faudra dire s'il a un humain devant lui.
    const appelants = quiAppelle(/abschlussRepository\s*\.\s*(schliessen|oeffnen)\s*\(/);
    expect(appelants, "un appelant NEUF du verrou doit être justifié ici")
      .toEqual([
        "modules/abschluss/components/MonatsAbschluss.jsx",
        // Josan « Öffne den November wieder: … » (24.12) : ROUVRIR seulement, jamais fermer. Un humain : la phrase est
        // tapée ou dite, la carte dit mois et motif, rien ne part sans son « Ja ». Même droit que l'écran (Bereich
        // « abschluss » au geste, puis `rolleFehler` au dépôt), même motif Pflicht, même question « schon ausgezahlt ».
        "modules/assistent/voll1224/geldLohnA5.js",
      ]);
    const josan = R("modules/assistent/voll1224/geldLohnA5.js");
    expect(josan, "Josan ne ferme aucun mois").not.toMatch(/abschlussRepository\s*\.\s*schliessen\s*\(/);
    expect(josan).toMatch(/id: "lohn-monat-auf",[^\n]*recht: \["abschluss"\]/);
    expect(josan).toMatch(/abschlussRepository\.oeffnen\(\{ monat, grund, akteur: von, rolle: profil, schreibRechte,/);
    expect(R("modules/assistent/handelnBuero.js"), "l'ordre du bureau attend le « Ja »").toMatch(/buero: \{ id: g\.id,[^\n]*wartetAufJa: true/);
  });

  it("le seul chemin d'écriture du verrou est le dépôt, et le dépôt exige un profil", () => {
    const rep = R("modules/abschluss/repository.js");
    // Une seule clé, écrite à deux endroits (schliessen, oeffnen), tous deux
    // précédés de `rolleFehler`. Un troisième `sSet(ABSCHLUSS_KEY` serait un
    // chemin d'écriture non gardé.
    const ecritures = rep.match(/sSet\(ABSCHLUSS_KEY/g) || [];
    expect(ecritures.length, "deux écritures : la pose et la levée").toBe(2);
    expect((rep.match(/rolleFehler\(rolle, schreibRechte\)/g) || []).length).toBe(2);
  });

  it("aucun minuteur, aucun horaire : le module ne connaît ni setTimeout ni setInterval", () => {
    for (const f of ["modules/abschluss/repository.js", "modules/abschluss/logic.js",
      "modules/abschluss/components/MonatsAbschluss.jsx"]) {
      expect(R(f), `${f} ne doit poser aucun verrou sur une horloge`)
        .not.toMatch(/setInterval|setTimeout|requestIdleCallback/);
    }
  });

  it("l'ÉCRAN de clôture ne ferme que sur un geste confirmé — jamais au montage", () => {
    const jsx = R("modules/abschluss/components/MonatsAbschluss.jsx");
    // `schliessen` n'apparaît que dans un gestionnaire de clic / une fonction
    // appelée par lui, jamais dans un useEffect.
    const effets = jsx.match(/useEffect\([\s\S]*?\n {2}\}/g) || [];
    for (const e of effets) expect(e).not.toMatch(/\.schliessen\(|\.oeffnen\(/);
  });
});

// ------------------------------------------------------------
//  A6 · LA RÉPÉTITION — un verrou, une trace
// ------------------------------------------------------------
describe("R05 A6 — double clic sur la clôture : UN verrou, UNE trace", () => {
  it("deux poses SIMULTANÉES : une seule réussit, l'autre reçoit son motif", async () => {
    const [a, b] = await Promise.allSettled([
      abschlussRepository.schliessen({ monat: MONAT, rolle: "master", akteur: "Chefin" }),
      abschlussRepository.schliessen({ monat: MONAT, rolle: "master", akteur: "Chefin" }),
    ]);
    const ok = [a, b].filter((r) => r.status === "fulfilled");
    const ko = [a, b].filter((r) => r.status === "rejected");
    expect(ok.length, "UN verrou").toBe(1);
    expect(ko.length).toBe(1);
    expect(ko[0].reason.message).toBe("Monat ist bereits geschlossen");
  });

  it("UNE trace au Verlauf universel, et UNE ligne au journal local", async () => {
    await Promise.allSettled([
      abschlussRepository.schliessen({ monat: MONAT, rolle: "master", akteur: "Chefin" }),
      abschlussRepository.schliessen({ monat: MONAT, rolle: "master", akteur: "Chefin" }),
    ]);
    const v = (await verlaufListe("lohn")).filter((e) => e.aktion === "lohn_monat_geschlossen" && e.ref === MONAT);
    expect(v.length, "le refus ne trace pas — seule la pose trace").toBe(1);
    const rec = await abschlussRepository.fuerMonat(MONAT);
    expect(rec.verlauf.filter((x) => x.aktion === "geschlossen").length).toBe(1);
  });

  it("deux LEVÉES simultanées : une seule, et une seule ligne de trace", async () => {
    await abschlussRepository.schliessen({ monat: MONAT, rolle: "master", akteur: "Chefin" });
    const r = await Promise.allSettled([
      abschlussRepository.oeffnen({ monat: MONAT, grund: "g1", rolle: "master", akteur: "Lohn" }),
      abschlussRepository.oeffnen({ monat: MONAT, grund: "g2", rolle: "master", akteur: "Lohn" }),
    ]);
    expect(r.filter((x) => x.status === "fulfilled").length).toBe(1);
    expect(r.filter((x) => x.status === "rejected")[0].reason.message).toBe("Monat ist nicht geschlossen");
    const v = (await verlaufListe("lohn")).filter((e) => e.aktion === "lohn_monat_wieder_geoeffnet");
    expect(v.length).toBe(1);
  });

  it("dix poses de suite sur DIX mois : dix verrous, dix traces, aucune collision", async () => {
    const mois = ["2026-01", "2026-02", "2026-03", "2026-04", "2026-05",
      "2025-08", "2025-09", "2025-10", "2025-11", "2025-12"];
    await Promise.all(mois.map((m) => abschlussRepository.schliessen({ monat: m, rolle: "master", akteur: "Chefin" })));
    expect(Object.keys(await abschlussRepository.list()).sort()).toEqual([...mois].sort());
    const v = (await verlaufListe("lohn")).filter((e) => e.aktion === "lohn_monat_geschlossen");
    expect(v.length, "aucune ligne perdue par écrasement (leçon du scénario 16)").toBe(10);
  });
});
