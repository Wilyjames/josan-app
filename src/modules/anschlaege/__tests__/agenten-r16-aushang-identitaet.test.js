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
import { baueAnschlag, istGueltig, migriereBrett, anschlaegeFuer, alleAnschlaege, lesungenBilanz, anschlagZiel } from "../logic.js";
import { anschlagNotif } from "../../notifications/ereignisse.js";
import { EVENTLOG_KEY } from "../../../lib/verlauf.js";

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

  // 02.09.2026, reparation : la ligne de cablage ne recopie plus le retour du
  // magasin a la main — elle appelle `anschlagZiel` (logic.js), ce que le banc
  // peut donc EXECUTER au lieu de le rejouer de memoire.
  it("mesure : la ligne de cablage passe par anschlagZiel (source, verbatim)", () => {
    expect(HOOKS_TEXTE).toContain("const cible = anschlagZiel(payload, r);");
    expect(HOOKS_TEXTE).not.toContain("id: (r && r.id) || payload.id");
  });

  it("la cible envoyee a la cloche porte l'id de l'annonce qui vient d'etre ecrite", async () => {
    const payload = { titel: "Betriebsversammlung", text: "Freitag 15:00", zielgruppe: "alle" };
    const r = await anschlaegeRepository.erstellen(payload);
    // Le cablage REEL de hooks.js, execute sur le retour REEL.
    const cible = anschlagZiel(payload, r);
    expect(cible.id).toBe(r.anschlag.id);
  });

  it("la cloche du Brett a donc un id deterministe (republier REMPLACE, banc n°52 ⑬)", async () => {
    const payload = { titel: "Betriebsversammlung", text: "Freitag 15:00" };
    const r = await anschlaegeRepository.erstellen(payload);
    const cible = anschlagZiel(payload, r);
    expect(typeof anschlagNotif("ma:dorian", cible).id).toBe("string");
    expect(anschlagNotif("ma:dorian", cible).id).toBe("anschlag:" + r.anschlag.id + ":ma:dorian");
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

  it("le repository refuse le MEME vide (sa garde `leer` doit pouvoir se declencher)", async () => {
    const r = await anschlaegeRepository.erstellen({ titel: "", text: "" });
    expect(r.leer).toBe(true);
  });

  it("et rien n'est ecrit au magasin des Anschlaege", async () => {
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

  it("la 201e publication n'abandonne pas les quittances de la 1re", async () => {
    const items = Array.from({ length: 200 }, (_, i) =>
      baueAnschlag({ id: "an-alt-" + i, titel: "Aushang " + i, ts: "2026-01-01T00:00:0" + (i % 10) + ".000Z" }));
    await sSet(ANSCHLAEGE_KEY, { items });
    await sSet(LESUNGEN_KEY, { "an-alt-0": { "p-dorian": "2026-01-02T08:00:00.000Z" } });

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
//  A10 (2) · CE QUE LA SUPPRESSION EMPORTE — REGLE TRANCHEE
//
//  02.09.2026 — decision de Proprietaire, les 245 : retirer un Aushang GARDE ses
//  signatures (elles datent un fait) et ecrit au Verlauf.
//
//  ANCIENNE REGLE REMPLACEE : `loeschen` effacait aussi `lesungen[id]`
//  (`if (les && les[id]) { … delete rest[id]; await sSet(LESUNGEN_KEY, rest); }`)
//  et son en-tete l'assumait — « Supprimer une annonce (+ ses accuses) ».
//  Le dossier R16 A10 disait deja l'inverse mot pour mot : « l'anschlag
//  retire et ses signatures (GARDEES : elles datent un fait) ». Une signature
//  « gelesen und verstanden » est un acte DATE d'une personne NOMMEE : elle
//  ne dit pas que l'annonce existe, elle dit que Dorian a lu l'obligation de
//  port des EPI le 01.09 a 07:00. Et le retrait lui-meme ne laissait aucune
//  trace de QUI ni de QUAND (A15). Les deux bancs ci-dessous fixent la regle
//  neuve ; le premier, qui mesurait l'ancienne, mesure desormais la nouvelle.
// ------------------------------------------------------------
describe("R16 A10 · la suppression d'un Aushang et ses signatures (regle)", () => {
  beforeEach(frischerLaden);
  afterEach(() => { setDemo(false); });

  // Ce banc protegeait l'ancienne regle (« supprimer l'annonce efface aussi
  // les signatures »). Il n'est pas supprime : il est retourne sur la
  // decision du 02.09.2026, et garde le meme scenario PSA-Pflicht.
  it("mesure : supprimer l'annonce ne touche plus aux signatures (02.09.2026, les 245)", async () => {
    const r = await anschlaegeRepository.erstellen({ titel: "PSA-Pflicht", text: "ab Montag" });
    const id = r.anschlag.id;
    await anschlaegeRepository.alsGelesen({ id, leserId: "p-dorian", wann: "2026-09-01T07:00:00.000Z" });
    await anschlaegeRepository.loeschen({ id, grund: "Aushang ist veraltet" });
    const lesungen = await sGet(LESUNGEN_KEY, {});
    expect(lesungen[id]).toBeDefined();
  });

  it("dossier R16 A10 : les signatures sont GARDEES — elles datent un fait", async () => {
    const r = await anschlaegeRepository.erstellen({ titel: "PSA-Pflicht", text: "ab Montag" });
    const id = r.anschlag.id;
    await anschlaegeRepository.alsGelesen({ id, leserId: "p-dorian", wann: "2026-09-01T07:00:00.000Z" });
    await anschlaegeRepository.loeschen({ id, grund: "Aushang ist veraltet" });
    const lesungen = await sGet(LESUNGEN_KEY, {});
    expect(lesungen[id] && lesungen[id]["p-dorian"]).toBe("2026-09-01T07:00:00.000Z");
    // et l'annonce, elle, a bien quitte le Brett
    const store = await sGet(ANSCHLAEGE_KEY, { items: [] });
    expect(store.items.some((a) => a.id === id)).toBe(false);
  });

  it("et la suppression laisse une trace au Verlauf (qui a retire quoi, quand)", async () => {
    const r = await anschlaegeRepository.erstellen({ titel: "PSA-Pflicht", text: "ab Montag" });
    const id = r.anschlag.id;
    await anschlaegeRepository.alsGelesen({ id, leserId: "p-dorian", wann: "2026-09-01T07:00:00.000Z" });
    await anschlaegeRepository.loeschen({ id, von: "Miriam", vonRolle: "dispo", grund: "Aushang ist veraltet" });

    const log = await sGet(EVENTLOG_KEY, []);
    const ev = log.filter((e) => e.domaene === "anschlaege" && e.aktion === "geloescht").pop();
    expect(ev).toBeTruthy();
    expect(ev.akteur).toBe("Miriam");        // QUI
    expect(typeof ev.ts).toBe("string");     // QUAND
    expect(ev.ref).toBe(id);                 // QUOI
    // combien de signatures ce retrait laisse debout
    expect(ev.details.unterschriften).toBe(1);
    expect(ev.details.signaturenBehalten).toBe(true);
  });

  it("la source de `loeschen` nomme bien le journal (verbatim)", () => {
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
    // audit modA 08.12 : le jour est celui de BERLIN (lib/dates.js), plus celui de l'appareil — les instants se disent
    // donc en UTC (23:59 et 00:00 à Berlin, heure d'hiver) : le banc ne dépend plus du fuseau qui le joue.
    expect(istGueltig({ gueltigBis: "2026-12-31" }, new Date("2026-12-31T22:59:00Z"))).toBe(true);
    expect(istGueltig({ gueltigBis: "2026-12-31" }, new Date("2026-12-31T23:00:00Z"))).toBe(false);
  });

  it("un horodatage complet en gueltigBis ne fait pas disparaitre l'annonce", () => {
    expect(istGueltig({ gueltigBis: "2026-12-31T00:00:00.000Z" }, HEUTE)).toBe(true);
  });

  it("une date de fin illisible ne cache pas l'annonce en silence", () => {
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

  it("une entree legacy SANS id ne se reimporte pas non plus", () => {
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
    await anschlaegeRepository.alsGelesen({ id, leserId: "p-dorian", wann: "2026-09-01T07:00:00.000Z" });
    await anschlaegeRepository.alsGelesen({ id, leserId: "p-dorian", wann: "2026-09-01T09:00:00.000Z" });
    const les = await sGet(LESUNGEN_KEY, {});
    expect(les[id]).toEqual({ "p-dorian": "2026-09-01T07:00:00.000Z" });
  });

  it("la signature appartient a UNE personne : le second lecteur ne herite pas du premier", async () => {
    const r = await anschlaegeRepository.erstellen({ titel: "PSA-Pflicht", text: "ab Montag" });
    const id = r.anschlag.id;
    await anschlaegeRepository.alsGelesen({ id, leserId: "p-dorian", wann: "2026-09-01T07:00:00.000Z" });
    const les = await sGet(LESUNGEN_KEY, {});
    expect(les[id]["p-ben"]).toBeUndefined();
  });

  it("un lecteur sans identite ne signe rien", async () => {
    const r = await anschlaegeRepository.erstellen({ titel: "PSA-Pflicht", text: "ab Montag" });
    await anschlaegeRepository.alsGelesen({ id: r.anschlag.id, leserId: "" });
    expect(await sGet(LESUNGEN_KEY, {})).toEqual({});
  });

  it("le bilan de lecture ne descend jamais sous zero, meme sans aucune lecture", () => {
    // 05.09.2026, S72 — le bilan porte un 5ᵉ chiffre, `veraltet` : les
    // signatures posees AVANT le dernier changement de fond, qui restent au
    // magasin mais ne comptent plus pour le texte affiche. Sans lecture, il
    // vaut zero comme les autres — ce que cette assertion prouve toujours.
    expect(lesungenBilanz({}, "a1", 3)).toEqual({ gelesen: 0, gesamt: 3, dispo: 0, alle: 0, veraltet: 0 });
    expect(lesungenBilanz(null, "a1", 0)).toEqual({ gelesen: 0, gesamt: 0, dispo: 0, alle: 0, veraltet: 0 });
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
