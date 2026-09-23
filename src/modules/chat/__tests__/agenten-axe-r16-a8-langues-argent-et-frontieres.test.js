// ============================================================
//  R16 · BATTERIE V10, JOUEE EN MACHINE LE 03.09.2026
//  A8 (les six langues) · A11 (l'argent) · A15 (ses clauses du Wortlaut) ·
//  A10 (orphelins et cascades, cote chat) ·
//  TRANSVERSAL : frontieres nommees R6, R10, R17 ; concurrence (n°307).
//
//  CE QUI EST JOUE ICI, ET CE QUI NE L'EST PAS. La part MACHINE de A8 est
//  jouable : tout texte que les deux ecrans du territoire servent passe par
//  `tt()` et possede ses CINQ traductions — on le mesure en confrontant les
//  literaux de `tt(...)` au dictionnaire reel (`src/i18n.auto.js`), et en
//  prouvant que le journal universel ne fige AUCUNE phrase allemande dans sa
//  charge (il est relu des annees plus tard par un lecteur dont on ignore la
//  langue). La part ECRAN de A8 — la cloche parle la langue du LECTEUR,
//  etalon n°163 qui vit en R17 — se rend a la ronde : elle traverse une
//  frontiere et demande une session.
//
//  Le texte du Wortlaut est lu VERBATIM a la source (loi anti-simplification
//  1bis) : aucune de ses phrases n'est recopiee de memoire ici, elles sont
//  relues du fichier au moment de jouer.
// ============================================================
import process from "node:process";
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { setDemo, MEM, sGet } from "../../../lib/storage.js";
import { chatRepository, CHAT_KONV_KEY } from "../repository.js";
import { maBaustellen, maSchichten, schichtTeam, direktKonvId, partnerAus } from "../logic.js";
import { anschlaegeRepository } from "../../anschlaege/repository.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import auto from "../../../i18n.auto.js";

const RACINE = process.cwd();
const CHAT_SCHIRM = path.join(RACINE, "src", "modules", "chat", "components", "MaChatSchichten.jsx");
const BRETT_SCHIRM = path.join(RACINE, "src", "modules", "anschlaege", "components", "SchwarzesBrett.jsx");
const MA_SCHIRM = path.join(RACINE, "src", "modules", "anschlaege", "components", "MaAnschlaege.jsx");
const QUELLEN = [
  path.join(RACINE, "src", "modules", "chat", "logic.js"),
  path.join(RACINE, "src", "modules", "chat", "repository.js"),
  path.join(RACINE, "src", "modules", "chat", "hooks.js"),
  path.join(RACINE, "src", "modules", "anschlaege", "logic.js"),
  path.join(RACINE, "src", "modules", "anschlaege", "repository.js"),
  path.join(RACINE, "src", "modules", "anschlaege", "hooks.js"),
];
const WORTLAUT = readFileSync(path.join(RACINE, "docs", "ANFORDERUNGEN-WORTLAUT.md"), "utf8");
const LANGUES = ["fr", "en", "tr", "pl", "ro"];

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "Wilfrid", rolle: "Administrator" });
});
afterEach(() => { setVerlaufAkteur(null); setDemo(false); });

/** Une semaine du plan, dans la forme REELLE que `weekEinsaetze` sait lire :
 *  un bloc, ses `titles`/`days` par jour, et ses `pers[].perDay[].gemeldet`.
 *  `equipe` : [nom, fonction, jour] — le jour est l'index Wochentag (0 = lundi). */
function woche(equipe) {
  const jours = new Set(equipe.map(([, , d]) => d));
  const days = Array.from({ length: 7 }, (_, d) => (jours.has(d) ? { uhrzeit: "06:00-16:00", kunde: "DB Netz" } : {}));
  const titles = Array.from({ length: 7 }, (_, d) => (jours.has(d) ? "Bahnhof Ost" : ""));
  const pers = equipe.map(([name, funktion, d]) => ({
    perDay: Array.from({ length: 7 }, (_, j) => (j === d ? { gemeldet: name, funktion } : {})),
  }));
  return { weeks: [{ tag: "13.07-19.07.26", monday: "2026-07-13", blocks: [{ titles, days, pers }] }] };
}

/** Les literaux servis par `tt("…")` d'un ecran, sans les expressions. */
function ttLiterale(datei) {
  const src = readFileSync(datei, "utf8");
  const out = new Set();
  for (const m of src.matchAll(/tt\(\s*"((?:[^"\\]|\\.)*)"\s*\)/g)) {
    const s = m[1].replace(/\\"/g, '"').replace(/\\n/g, "\n").replace(/\\\\/g, "\\");
    if (s.trim()) out.add(s);
  }
  return [...out];
}

// ------------------------------------------------------------
//  A8 · LES SIX LANGUES — la part que la machine sait jouer
// ------------------------------------------------------------
describe("R16 · A8 — les ecrans du territoire dans les six langues", () => {
  it("chaque texte servi par l'ecran du chat possede ses CINQ traductions", () => {
    const manquants = [];
    for (const s of ttLiterale(CHAT_SCHIRM)) {
      for (const l of LANGUES) if (!(auto[l] && auto[l][s])) manquants.push(`${l} · ${s}`);
    }
    expect(manquants, "textes allemands sans leurs cinq langues").toEqual([]);
  });

  it("les deux ecrans du Schwarzes Brett aussi — le meme garde, sur toute la surface du lieu", () => {
    const manquants = [];
    for (const datei of [BRETT_SCHIRM, MA_SCHIRM]) {
      for (const s of ttLiterale(datei)) {
        for (const l of LANGUES) if (!(auto[l] && auto[l][s])) manquants.push(`${l} · ${s}`);
      }
    }
    expect(manquants, "textes allemands sans leurs cinq langues").toEqual([]);
  });

  it("les DEUX mots du refus d'envoi (03.09.2026) sont traduits : aucune phrase neuve n'est entree a l'ecran", () => {
    const src = readFileSync(CHAT_SCHIRM, "utf8");
    expect(src).toContain("tt(MA_ANSICHT_SPERRWORT)");
    const archiv = "Diese Baustelle ist abgeschlossen — der Chat ist archiviert (nur lesen).";
    for (const l of LANGUES) expect(auto[l] && auto[l][archiv], `${l} manque pour le mot « archiviert »`).toBeTruthy();
  });

  it("le journal universel ne fige AUCUNE phrase allemande dans sa charge : des chiffres et des ids", async () => {
    await chatRepository.senden("konv-a8", { text: "Helm nicht vergessen", vonId: "ma-daniel", vonName: "Daniel Hebinger" });
    await anschlaegeRepository.erstellen({ titel: "PSA-Pflicht", text: "Helm und Handschuhe", von: "Sabine Wagner" });
    for (const e of [...((await verlaufListe("chat")) || []), ...((await verlaufListe("anschlaege")) || [])]) {
      const charge = JSON.stringify(e.details || {}) + " " + String(e.vorher || "") + " " + String(e.nachher || "");
      expect(charge, "une phrase allemande figee dans le journal").not.toMatch(/nicht vergessen|Handschuhe/);
    }
  });
});

// ------------------------------------------------------------
//  A11 · L'ARGENT — sans objet direct, et on le PROUVE
// ------------------------------------------------------------
describe("R16 · A11 — aucun euro ne nait ici (le motif du dossier, verifie)", () => {
  it("aucune des six sources du territoire ne porte de montant, d'arrondi ou d'euro", () => {
    const coupables = [];
    for (const f of QUELLEN) {
      const src = readFileSync(f, "utf8")
        // On juge le CODE, pas les commentaires : le dossier lui-meme parle
        // d'argent indirect (« un message peut annoncer une retenue »).
        .replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
      if (/€|\bbrutto\b|\bnetto\b|toFixed\(2\)|\beuro\b|betrag|centim/i.test(src)) coupables.push(path.basename(f));
    }
    expect(coupables, "de l'argent est apparu dans un lieu qui n'en fabrique pas").toEqual([]);
  });

  it("le seul argent du lieu reste indirect : un message qui parle d'une retenue reste un TEXTE, rien de plus", async () => {
    await chatRepository.senden("konv-geld", { text: "Achtung: 50 € Abzug fuer die verlorene Kelle.", vonId: "ma-a", vonName: "Alina" });
    const liste = await chatRepository.nachrichten("konv-geld");
    expect(liste[0].text).toContain("50 €");
    // Aucun champ chiffre n'est ne du message : le chat ne compte pas d'euros.
    expect(Object.keys(liste[0]).sort()).toEqual(
      ["dateiId", "dateiName", "gelesenVon", "gepinnt", "id", "sendeSchluessel", "text", "ts", "vonId", "vonName", "vonRolle"]);
  });
});

// ------------------------------------------------------------
//  A15 · SES CLAUSES DU WORTLAUT, UNE PAR UNE, VERBATIM A LA SOURCE
// ------------------------------------------------------------
describe("R16 · A15 — les charnieres du Wortlaut, relues a la source et jouees", () => {
  it("CLAUSE ① — « un verlauf dans l'application pour savoir qui a fait quoi » : la clause existe bien dans le Wortlaut", () => {
    expect(WORTLAUT, "la clause du Verlauf a disparu du texte source").toContain(
      "on doit avoir un verlauf dans l application pour savoir qui a fait quoi");
  });

  it("CLAUSE ① jouee — l'envoi et le retrait nomment QUI a fait QUOI, et QUAND", async () => {
    await chatRepository.senden("konv-w12", { text: "Kran 06:00", vonId: "ma-d", vonName: "Daniel Hebinger" });
    const r = await anschlaegeRepository.erstellen({ titel: "PSA", text: "Helm", von: "Sabine Wagner" });
    await anschlaegeRepository.loeschen({ id: r.anschlag.id, von: "Sabine Wagner", vonRolle: "master", grund: "Aushang ist veraltet" });
    const chat = ((await verlaufListe("chat")) || []).find((x) => x.aktion === "nachricht_gesendet");
    const brett = ((await verlaufListe("anschlaege")) || []).find((x) => x.aktion === "geloescht");
    expect(chat.akteur).toBe("Daniel Hebinger");
    expect(chat.am || chat.ts || chat.zeit).toBeTruthy();
    expect(brett.akteur).toBe("Sabine Wagner");
    expect(brett.rolle).toBe("master");
  });

  it("CLAUSE ② — « chat par Schicht a cycle de vie automatique … archive en lecture seule a la cloture » : la clause existe", () => {
    expect(WORTLAUT).toContain(
      "chat par Schicht à cycle de vie automatique : créé à la planification, membres = l'équipe, archivé en lecture seule à la clôture.");
  });

  it("CLAUSE ② jouee — les membres SONT l'equipe planifiee, et le fil se ferme tout seul a la cloture", () => {
    const data = woche([
      ["Daniel Hebinger", "Sakra", 0],
      ["Alina Bogdan", "SIPO", 0],
      ["Tudor Mihai", "Sakra", 1],
    ]);
    const lundi = schichtTeam(data.weeks[0], 0, 0).map((m) => m.name);
    // Membres = l'equipe planifiee sur CE Schicht — celui de mardi n'y est pas.
    expect(lundi).toEqual(["Alina Bogdan", "Daniel Hebinger"]);
    const apres = maBaustellen(data, "Daniel Hebinger", new Date(2026, 8, 3));
    expect(apres.length).toBe(1);
    expect(apres[0].archiviert, "la cloture n'a pas archive le fil").toBe(true);
  });

  it("CLAUSE ③ — « Une seule cloche de notifications pour tout … avec priorites et accuses de lecture » : la clause existe (frontiere R17)", () => {
    expect(WORTLAUT).toContain(
      "Une seule cloche de notifications pour tout (Schicht, Kraftstoff, LN, tâches) avec priorités et accusés de lecture.");
  });
});

// ------------------------------------------------------------
//  A10 · ORPHELINS ET CASCADES, COTE CHAT · FRONTIERES R10 ET R6
// ------------------------------------------------------------
describe("R16 · A10 + frontieres — la Schicht annulee, le Mitarbeiter parti, la vue empruntee", () => {
  const data = woche([["Daniel Hebinger", "Sakra", 0], ["Alina Bogdan", "SIPO", 0]]);

  it("FRONTIERE R10 · une Schicht annulee ne fait pas disparaitre son fil : les messages restent lisibles", async () => {
    const s = maSchichten(data, "Daniel Hebinger", new Date(2026, 6, 13))[0];
    // Le message a ete ecrit QUAND la Schicht etait vivante (le 13.07) : on
    // pose le fil tel qu'il etait, la garde d'archivage refuserait aujourd'hui.
    MEM[CHAT_KONV_KEY(s.id)] = { messages: [{ id: "m-1", text: "Treffpunkt 05:30",
      vonId: "ma-a", vonName: "Alina Bogdan", ts: "2026-07-13T05:00:00.000Z", gelesenVon: [] }] };
    // La Schicht est annulee cote R10 : le plan la retire de `data`.
    const ohne = woche([]);
    expect(maSchichten(ohne, "Daniel Hebinger", new Date(2026, 6, 13)).length).toBe(0);
    // Le fil, lui, n'est pas efface : ce qui a ete dit a ete dit.
    expect((await chatRepository.nachrichten(s.id)).length).toBe(1);
  });

  it("FRONTIERE R10 · l'annulation n'ecrit pas dans le chat : c'est a R10 de decider, pas a nous", async () => {
    const s = maSchichten(data, "Daniel Hebinger", new Date(2026, 6, 13))[0];
    MEM[CHAT_KONV_KEY(s.id)] = { messages: [{ id: "m-1", text: "Da", vonId: "ma-a",
      vonName: "Alina", ts: "2026-07-13T05:00:00.000Z", gelesenVon: [] }] };
    const avant = JSON.stringify(await sGet(CHAT_KONV_KEY(s.id), null));
    maSchichten(woche([]), "Daniel Hebinger", new Date(2026, 6, 13));
    expect(JSON.stringify(await sGet(CHAT_KONV_KEY(s.id), null))).toBe(avant);
  });

  it("le Mitarbeiter parti garde son NOM sur ses messages — un message ne devient pas anonyme", async () => {
    await chatRepository.senden("konv-weg", { text: "Zufahrt Ostseite", vonId: "ma-weg", vonName: "Tudor Mihai" });
    const liste = await chatRepository.nachrichten("konv-weg");
    expect(liste[0].vonName).toBe("Tudor Mihai");
    // Meme si les Stammdaten ne le connaissent plus, le fil garde son auteur.
    expect(partnerAus({ stammdaten: { mitarbeiter: [] } }, "Tudor Mihai").name).toBe("Tudor Mihai");
  });

  it("CASCADE dupB · un bloc insere decale les fils SANS en perdre un, et le decalage se DIT au Verlauf", async () => {
    await chatRepository.senden("s_13-07-19-07-26_b0_t0", { text: "Block 0", vonId: "ma-a" });
    await chatRepository.senden("s_13-07-19-07-26_b1_t0", { text: "Block 1", vonId: "ma-a" });
    // (les deux fils sont archives : on ecrit donc directement le magasin et
    //  l'index, comme le fait `kv.senden` — c'est le decalage qui est mesure.)
    MEM[CHAT_KONV_KEY("s_13-07-19-07-26_b0_t0")] = { messages: [{ id: "m0", text: "Block 0", ts: "2026-07-13T06:00:00.000Z", gelesenVon: [] }] };
    MEM[CHAT_KONV_KEY("s_13-07-19-07-26_b1_t0")] = { messages: [{ id: "m1", text: "Block 1", ts: "2026-07-13T06:00:00.000Z", gelesenVon: [] }] };
    MEM["state:chatindex"] = ["s_13-07-19-07-26_b0_t0", "s_13-07-19-07-26_b1_t0"];
    const n = await chatRepository.bloeckeVerschieben("13.07-19.07.26", 0);
    expect(n).toBe(2);
    expect((await sGet(CHAT_KONV_KEY("s_13-07-19-07-26_b1_t0"), { messages: [] })).messages[0].text).toBe("Block 0");
    expect((await sGet(CHAT_KONV_KEY("s_13-07-19-07-26_b2_t0"), { messages: [] })).messages[0].text).toBe("Block 1");
    const e = ((await verlaufListe("chat")) || []).find((x) => x.aktion === "faeden_verschoben");
    expect(e, "un fil peut changer de Baustelle sans un mot").toBeTruthy();
    expect(e.details.verschoben).toBe(2);
  });

  it("FRONTIERE R6 · la vue empruntee n'ouvre pas de fil prive : le geste qui CREE est desarme a l'ecran", () => {
    const src = readFileSync(CHAT_SCHIRM, "utf8");
    const bloc = src.slice(src.indexOf("const oeffneDirekt"), src.indexOf("if (aktiv)"));
    expect(bloc).toContain("if (nurLesen) return;");
    // Et l'id d'un fil prive reste symetrique : les deux cotes calculent le meme.
    expect(direktKonvId("s_x_b0_t0", "Daniel Hebinger", "Alina Bogdan"))
      .toBe(direktKonvId("s_x_b0_t0", "Alina Bogdan", "Daniel Hebinger"));
  });

  it("FRONTIERE R6 · et le RESEAU refuse aussi — la vue empruntee n'ecrit rien, meme si l'ecran l'oublie", async () => {
    const r = await chatRepository.senden("konv-r6", { text: "Im Namen eines anderen", vonId: "ma-a" }, { nurLesen: true });
    expect(r.verboten).toBe("nurLesen");
    expect(((await verlaufListe("chat")) || []).length).toBe(0);
  });
});

// ------------------------------------------------------------
//  TRANSVERSAL · CONCURRENCE (n°307) — rien ne bat au repos
// ------------------------------------------------------------
describe("R16 · transversal concurrence — deux sessions du meme acces, zero re-ecriture croisee", () => {
  it("cent lectures du fil n'ecrivent RIEN : au repos, le territoire ne bat pas", async () => {
    await chatRepository.senden("konv-ruhe", { text: "Ruhe", vonId: "ma-a", vonName: "Alina" });
    const avant = JSON.stringify(MEM);
    for (let i = 0; i < 100; i++) {
      await chatRepository.nachrichten("konv-ruhe");
      await chatRepository.bilanz("konv-ruhe", "ma-daniel");
      await anschlaegeRepository.list();
      await anschlaegeRepository.lesungen();
    }
    expect(JSON.stringify(MEM), "quelque chose se re-ecrit au repos (famille du n°307)").toBe(avant);
  });

  it("deux sessions du MEME acces qui lisent en meme temps ne se marchent pas dessus", async () => {
    await chatRepository.senden("konv-zwei", { text: "Eins", vonId: "ma-a", vonName: "Alina" });
    const avant = JSON.stringify(MEM);
    await Promise.all(Array.from({ length: 20 }, () => chatRepository.nachrichten("konv-zwei")));
    expect(JSON.stringify(MEM)).toBe(avant);
  });
});
