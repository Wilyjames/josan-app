// ============================================================
//  R16 — CHAT, BRETT ET MESSAGES · l'Aushang du Schwarzes Brett :
//  son identite, sa garde de vide, sa date de fin, et ce que sa
//  disparition laisse derriere elle.
//
//  CE QUI A FAIT NAITRE CE BANC : le banc n°52 (empfaenger.test.js ⑬)
//  promet, en toutes lettres, « l'id est deterministe par annonce ×
//  destinataire — republier REMPLACE ». Il le prouve en appelant
//  `anschlagNotif` avec un Anschlag QUI A DEJA SON ID. Le cablage reel,
//  lui, passe par `useAnschlaege.erstellen` (hooks.js l.74-90) — et c'est
//  la que l'id se perd. Un banc vert sur la fonction, un trou dans le
//  chemin : R16 A13 (la trace), A6 (la repetition), A4 (les declencheurs).
//
//  CE QUI EST MESURE ICI : le retour REEL de
//  `anschlaegeRepository.erstellen` (execute en mode DEMO, magasin en
//  memoire), la ligne de cablage lue VERBATIM a la source, et les bords de
//  la logique pure (date de fin, annonce vide, retention, suppression).
//  Rien n'est suppose : chaque valeur vient d'un appel ou d'un readFileSync.
// ============================================================
import process from "node:process";
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { setDemo, MEM, sGet, sSet } from "../../../lib/storage.js";
import { anschlaegeRepository, ANSCHLAEGE_KEY, LESUNGEN_KEY } from "../repository.js";
import { baueAnschlag, istGueltig, migriereBrett, anschlaegeFuer, alleAnschlaege, lesungenBilanz } from "../logic.js";
import { anschlagNotif } from "../../notifications/ereignisse.js";

const HOOKS_TEXTE = readFileSync(
  path.join(process.cwd(), "src", "modules", "anschlaege", "hooks.js"), "utf8");
const REPO_TEXTE = readFileSync(
  path.join(process.cwd(), "src", "modules", "anschlaege", "repository.js"), "utf8");
const NOTIF_TEXTE = readFileSync(
  path.join(process.cwd(), "src", "modules", "notifications", "repository.js"), "utf8");

function frischerLaden() {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
}

// ------------------------------------------------------------
//  A13 / A6 · L'ANNONCE PERD SON ID EN CHEMIN VERS LA CLOCHE
//
//  hooks.js l.82 :
//     const cible = { ...(r || {}), ...payload, id: (r && r.id) || payload.id };
//  Or `anschlaegeRepository.erstellen` (repository.js l.43) retourne
//     return { store: neu, anschlag: a };
//  — il n'y a AUCUN `r.id`. Et l'ecran (SchwarzesBrett.jsx l.59-64) ne passe
//  pas d'id dans `payload`. Donc `cible.id === undefined`.
//
//  En bout de chaine, `anschlagNotif` (ereignisse.js l.354) :
//     id: anschlag.id ? `anschlag:${anschlag.id}:${an}` : undefined
//  et `notificationsRepository.sende` : `n && n.id ? remplacer : AJOUTER`.
//  Republier / double-cliquer « Veroffentlichen » empile donc des cloches
//  identiques, et aucune ne sait de quel Aushang elle parle.
// ------------------------------------------------------------
describe("R16 A13 · l'Aushang publie doit arriver a la cloche avec SON id", () => {
  beforeEach(frischerLaden);
  afterEach(() => { setDemo(false); });

  it("mesure : erstellen retourne bien { store, anschlag } — et jamais un `id` a sa racine", async () => {
    const r = await anschlaegeRepository.erstellen({ titel: "Betriebsversammlung", text: "Freitag 15:00" });
    expect(r.anschlag && r.anschlag.id).toBeTruthy();
    expect(r.id).toBeUndefined();
  });

  it("mesure : la ligne de cablage lit `r.id`, pas `r.anschlag.id` (source, verbatim)", () => {
    expect(HOOKS_TEXTE).toContain("id: (r && r.id) || payload.id");
  });

  it.fails("la cible envoyee a la cloche porte l'id de l'annonce qui vient d'etre ecrite", async () => {
    const payload = { titel: "Betriebsversammlung", text: "Freitag 15:00", zielgruppe: "alle" };
    const r = await anschlaegeRepository.erstellen(payload);
    // La ligne exacte de hooks.js l.82, rejouee sur le retour REEL.
    const cible = { ...(r || {}), ...payload, id: (r && r.id) || payload.id };
    expect(cible.id).toBe(r.anschlag.id);
  });

  it.fails("la cloche du Brett a donc un id deterministe (republier REMPLACE, banc n°52 ⑬)", async () => {
    const payload = { titel: "Betriebsversammlung", text: "Freitag 15:00" };
    const r = await anschlaegeRepository.erstellen(payload);
    const cible = { ...(r || {}), ...payload, id: (r && r.id) || payload.id };
    expect(typeof anschlagNotif("ma:daniel", cible).id).toBe("string");
  });

  it("mesure : sans id, la cloche AJOUTE au lieu de remplacer (source, verbatim)", () => {
    expect(NOTIF_TEXTE).toContain("const basis = n && n.id ? (alt || []).filter((x) => x.id !== n.id) : (alt || []);");
  });
});

// ------------------------------------------------------------
//  A5 · L'ANNONCE VIDE — UNE GARDE QUI NE PEUT PAS SE DECLENCHER
//
//  repository.js l.38 :  if (!a.titel && !a.text) return { store, leer: true };
//  logic.js   l.161 :  titel: clean(titel) || clean(text).slice(0, 60) || "Aushang",
//  `a.titel` vaut donc TOUJOURS au moins "Aushang" : `!a.titel` est toujours
//  faux, la garde est morte. Le garde-fou reel n'existe qu'a l'ecran
//  (SchwarzesBrett.jsx l.57). A1 exige « ecran ET reseau ».
// ------------------------------------------------------------
describe("R16 A5 · l'annonce vide", () => {
  beforeEach(frischerLaden);
  afterEach(() => { setDemo(false); });

  it("mesure la cause : un Anschlag sans titre ni texte s'appelle quand meme « Aushang »", () => {
    const a = baueAnschlag({ titel: "", text: "" });
    expect(a.titel).toBe("Aushang");
    expect(a.text).toBe("");
  });

  it("l'ecran, lui, refuse bien le vide", () => {
    const jsx = readFileSync(
      path.join(process.cwd(), "src", "modules", "anschlaege", "components", "SchwarzesBrett.jsx"), "utf8");
    expect(jsx).toContain("if (!titel.trim() && !text.trim())");
  });

  it.fails("le repository refuse le MEME vide (sa garde `leer` doit pouvoir se declencher)", async () => {
    const r = await anschlaegeRepository.erstellen({ titel: "", text: "" });
    expect(r.leer).toBe(true);
  });

  it.fails("et rien n'est ecrit au magasin des Anschlaege", async () => {
    await anschlaegeRepository.erstellen({ titel: "   ", text: "" });
    const store = await sGet(ANSCHLAEGE_KEY, { items: [] });
    expect(store.items.length).toBe(0);
  });
});

// ------------------------------------------------------------
//  A10 · ORPHELINS ET CASCADES — LES QUITTANCES SURVIVENT A L'ANNONCE
//
//  repository.js l.39 : `.slice(-MAX)` (MAX = 200). Quand la 201e annonce
//  est publiee, la plus ancienne est EVINCEE du magasin — silencieusement,
//  sans trace. Ses accuses de lecture, eux, restent dans
//  `state:anschlag_lesungen` pour toujours : `loeschen` nettoie, la
//  retention non. L'orphelin survit a son parent, et il grossit.
// ------------------------------------------------------------
describe("R16 A10 · la retention evince une annonce et abandonne ses quittances", () => {
  beforeEach(frischerLaden);
  afterEach(() => { setDemo(false); });

  it.fails("la 201e publication n'abandonne pas les quittances de la 1re", async () => {
    const items = Array.from({ length: 200 }, (_, i) =>
      baueAnschlag({ id: "an-alt-" + i, titel: "Aushang " + i, ts: "2026-01-01T00:00:0" + (i % 10) + ".000Z" }));
    await sSet(ANSCHLAEGE_KEY, { items });
    await sSet(LESUNGEN_KEY, { "an-alt-0": { "p-daniel": "2026-01-02T08:00:00.000Z" } });

    await anschlaegeRepository.erstellen({ titel: "Die 201.", text: "neu" });

    const store = await sGet(ANSCHLAEGE_KEY, { items: [] });
    const nochDa = store.items.some((a) => a.id === "an-alt-0");
    const lesungen = await sGet(LESUNGEN_KEY, {});
    // L'annonce est partie (mesure), la quittance est restee (le defaut).
    expect(nochDa).toBe(false);
    expect(lesungen["an-alt-0"]).toBeUndefined();
  });
});

// ------------------------------------------------------------
//  A10 (2) · CE QUE LA SUPPRESSION EMPORTE — QUESTION DE REGLE
//
//  repository.js l.52-53 : `loeschen` efface aussi `lesungen[id]`.
//  Le dossier R16 A10 dit l'inverse : « l'anschlag retire et ses signatures
//  (GARDEES : elles datent un fait) ». Une signature « gelesen und
//  verstanden » est un acte date d'une personne ; l'effacer efface la
//  preuve qu'elle avait lu. C'est une REGLE de fond — Wilfrid tranche.
// ------------------------------------------------------------
describe("R16 A10 · la suppression d'un Aushang et ses signatures (regle)", () => {
  beforeEach(frischerLaden);
  afterEach(() => { setDemo(false); });

  it("mesure : aujourd'hui, supprimer l'annonce efface aussi les signatures", async () => {
    const r = await anschlaegeRepository.erstellen({ titel: "PSA-Pflicht", text: "ab Montag" });
    const id = r.anschlag.id;
    await anschlaegeRepository.alsGelesen({ id, leserId: "p-daniel", wann: "2026-09-01T07:00:00.000Z" });
    await anschlaegeRepository.loeschen({ id });
    const lesungen = await sGet(LESUNGEN_KEY, {});
    expect(lesungen[id]).toBeUndefined();
  });

  it.fails("dossier R16 A10 : les signatures sont GARDEES — elles datent un fait", async () => {
    const r = await anschlaegeRepository.erstellen({ titel: "PSA-Pflicht", text: "ab Montag" });
    const id = r.anschlag.id;
    await anschlaegeRepository.alsGelesen({ id, leserId: "p-daniel", wann: "2026-09-01T07:00:00.000Z" });
    await anschlaegeRepository.loeschen({ id });
    const lesungen = await sGet(LESUNGEN_KEY, {});
    expect(lesungen[id] && lesungen[id]["p-daniel"]).toBe("2026-09-01T07:00:00.000Z");
  });

  it.fails("et la suppression laisse une trace au Verlauf (qui a retire quoi, quand)", () => {
    // `loeschen` ecrit deux cles KV et n'appelle ni eventlog ni journal.
    expect(REPO_TEXTE.slice(REPO_TEXTE.indexOf("async loeschen("), REPO_TEXTE.indexOf("async alsGelesen(")))
      .toMatch(/eventlog|verlauf|journal|protokoll/i);
  });
});

// ------------------------------------------------------------
//  A12 · LA DATE DE FIN — UNE ANNONCE QUI DISPARAIT EN SILENCE
//
//  logic.js l.95-96 :
//     const d = new Date(bis + "T23:59:59");
//     return !isNaN(d.getTime()) && d.getTime() >= heute.getTime();
//  `gueltigBis` est concatene sans etre normalise. Un horodatage complet
//  (ce que rend un backup restaure, un import, ou tout appelant qui passe
//  autre chose qu'un <input type="date">) donne
//  "2026-12-31T00:00:00.000ZT23:59:59" → Invalid Date → l'annonce, encore
//  valide, devient INVISIBLE pour tous les lecteurs. La vue gestion
//  (`alleAnschlaege`) continue de l'afficher : deux ecrans, deux verites,
//  et pas un mot d'erreur.
// ------------------------------------------------------------
describe("R16 A12 · la date de fin d'un Aushang", () => {
  const HEUTE = new Date(2026, 8, 2, 14, 30); // 02.09.2026, apres-midi (Berlin)

  it("sans date de fin, l'annonce est valide", () => {
    expect(istGueltig({}, HEUTE)).toBe(true);
  });

  it("le dernier jour compte encore, jusqu'a minuit (bord de A12)", () => {
    expect(istGueltig({ gueltigBis: "2026-09-02" }, HEUTE)).toBe(true);
    expect(istGueltig({ gueltigBis: "2026-09-01" }, HEUTE)).toBe(false);
  });

  it("le changement d'annee ne casse rien", () => {
    expect(istGueltig({ gueltigBis: "2026-12-31" }, new Date(2026, 11, 31, 23, 59))).toBe(true);
    expect(istGueltig({ gueltigBis: "2026-12-31" }, new Date(2027, 0, 1, 0, 0))).toBe(false);
  });

  it.fails("un horodatage complet en gueltigBis ne fait pas disparaitre l'annonce", () => {
    expect(istGueltig({ gueltigBis: "2026-12-31T00:00:00.000Z" }, HEUTE)).toBe(true);
  });

  it.fails("une date de fin illisible ne cache pas l'annonce en silence", () => {
    // Aujourd'hui : NaN → false → l'avis est retire de la vue du lecteur,
    // sans message, alors que la vue gestion le montre toujours.
    const store = { items: [baueAnschlag({ id: "a1", titel: "PSA", gueltigBis: "31.12.2026" })] };
    expect(anschlaegeFuer(store, ["mitarbeiter"], HEUTE).length).toBe(1);
    expect(alleAnschlaege(store).length).toBe(1);
  });
});

// ------------------------------------------------------------
//  A6 · LA REPETITION — LA MIGRATION LEGACY N'EST IDEMPOTENTE QUE SI
//  L'ENTREE LEGACY A UN ID.
//
//  logic.js l.184 : `if (!b || vorhanden.has(b.id)) continue;`
//  Une entree `state:brett` sans id passe la garde (`vorhanden.has(undefined)`
//  est faux), et `baueAnschlag` lui fabrique un id ALEATOIRE. Chaque passage
//  de `migriereVomLegacy()` — appelee au demarrage — la reimporte donc a neuf.
//  Le commentaire de la fonction dit « Idempotent » sans condition.
// ------------------------------------------------------------
describe("R16 A6 · migriereBrett rejouee", () => {
  it("une entree legacy AVEC id n'est reimportee qu'une fois", () => {
    const brett = [{ id: "b1", text: "Alter Aushang", ts: "2026-01-01T00:00:00.000Z" }];
    const r1 = migriereBrett(brett, {}, { items: [] }, {});
    const r2 = migriereBrett(brett, {}, { items: r1.items }, r1.lesungen);
    expect(r1.migriert).toBe(1);
    expect(r2.migriert).toBe(0);
    expect(r2.items.length).toBe(1);
  });

  it.fails("une entree legacy SANS id ne se reimporte pas non plus", () => {
    const brett = [{ text: "Aushang ohne id", ts: "2026-01-01T00:00:00.000Z" }];
    const r1 = migriereBrett(brett, {}, { items: [] }, {});
    const r2 = migriereBrett(brett, {}, { items: r1.items }, r1.lesungen);
    expect(r2.migriert).toBe(0);
    expect(r2.items.length).toBe(1);
  });
});

// ------------------------------------------------------------
//  Ce qui est SAIN — mesure, pas supposition
// ------------------------------------------------------------
describe("R16 · le Brett — ce qui tient", () => {
  beforeEach(frischerLaden);
  afterEach(() => { setDemo(false); });

  it("« gelesen und verstanden » est idempotent : le second clic ne redate rien", async () => {
    const r = await anschlaegeRepository.erstellen({ titel: "PSA-Pflicht", text: "ab Montag" });
    const id = r.anschlag.id;
    await anschlaegeRepository.alsGelesen({ id, leserId: "p-daniel", wann: "2026-09-01T07:00:00.000Z" });
    await anschlaegeRepository.alsGelesen({ id, leserId: "p-daniel", wann: "2026-09-01T09:00:00.000Z" });
    const les = await sGet(LESUNGEN_KEY, {});
    expect(les[id]).toEqual({ "p-daniel": "2026-09-01T07:00:00.000Z" });
  });

  it("la signature appartient a UNE personne : le second lecteur ne herite pas du premier", async () => {
    const r = await anschlaegeRepository.erstellen({ titel: "PSA-Pflicht", text: "ab Montag" });
    const id = r.anschlag.id;
    await anschlaegeRepository.alsGelesen({ id, leserId: "p-daniel", wann: "2026-09-01T07:00:00.000Z" });
    const les = await sGet(LESUNGEN_KEY, {});
    expect(les[id]["p-ben"]).toBeUndefined();
  });

  it("un lecteur sans identite ne signe rien", async () => {
    const r = await anschlaegeRepository.erstellen({ titel: "PSA-Pflicht", text: "ab Montag" });
    await anschlaegeRepository.alsGelesen({ id: r.anschlag.id, leserId: "" });
    expect(await sGet(LESUNGEN_KEY, {})).toEqual({});
  });

  it("le bilan de lecture ne descend jamais sous zero, meme sans aucune lecture", () => {
    expect(lesungenBilanz({}, "a1", 3)).toEqual({ gelesen: 0, gesamt: 3, dispo: 0, alle: 0 });
    expect(lesungenBilanz(null, "a1", 0)).toEqual({ gelesen: 0, gesamt: 0, dispo: 0, alle: 0 });
  });

  it("deux publications simultanees ne s'ecrasent pas (ecritures serialisees)", async () => {
    await Promise.all([
      anschlaegeRepository.erstellen({ titel: "A", text: "1" }),
      anschlaegeRepository.erstellen({ titel: "B", text: "2" }),
      anschlaegeRepository.erstellen({ titel: "C", text: "3" }),
    ]);
    const store = await sGet(ANSCHLAEGE_KEY, { items: [] });
    expect(store.items.map((a) => a.titel).sort()).toEqual(["A", "B", "C"]);
  });
});
