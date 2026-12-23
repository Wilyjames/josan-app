// ============================================================
//  SIM5 · ABW-FUHRPARK-03 — DER SCHIRM LAS NUR DEN SPIEGEL.
//
//  CE QUI A ÉTÉ MESURÉ, TROIS FOIS, PAR TROIS LIGNES.
//    · 22.10, ligne Mitarbeiter (build `index-DDW1eYaE.js`) ;
//    · 25.10, ligne S1B, re-mesure demandée (build `index-BofGVxvM.js`) ;
//    · 25.10, CE lot, sur le même build, avant d'écrire une ligne.
//  Les trois lisent la même phrase dans Profil → MEIN FAHRZEUG
//  (`[data-anker="fuhrpark-qr-selfservice-ma"]`), pour M01 comme pour M03 :
//
//      « Aktuell ist dir kein Fahrzeug zugeordnet — zum Übernehmen den
//        QR-Code am Fahrzeug scannen. »
//
//  `vehicule_affiche: false`, `bouton_rueckgabe_protokoll: 0`.
//
//  LA CONTRE-ÉPREUVE, SUR LE DOSSIER RÉEL DU STAGING. La sonde
//  `lot-abw-fuhrpark-03-contre-epreuve.mjs` écoute la réponse que
//  l'application demande elle-même pour peindre cet écran
//  (`GET /rest/v1/app_state?key=eq.state:fuhrpark`, même session, mêmes
//  droits que le salarié — aucune écriture, aucun rôle ajouté) et trouve,
//  le 25.10 à 01 h 25 :
//
//    fahrzeuge   SIM5-VA  mitarbeiterId = null      ← le MIROIR est vide
//                SIM5-VB  mitarbeiterId = null
//                SIM5-VC  mitarbeiterId = "9bbz8ab" ← M05 : il est posé
//    protokolle  SIM5-VA  uebernahme  maId "rv7s7x8" (Alice Muster) 100 km
//                         21.10 21:31:24, widerrufen = false  ← L'ACTE EST LÀ
//                SIM5-VC  uebernahme  maId "9bbz8ab" (Elena)    50 km
//    dokumente   SIM5-VB  uebergabeprotokoll, maId null, maName null
//    zuordnungen SIM5-VB  mitarbeiterId "8k3zlj4" (Cem Muster)
//
//  DEUX LECTURES DU MÊME FAIT, ET L'ÉCRAN A CHOISI LA FRAGILE. L'Übernahme
//  d'Alice est signée, non révoquée, au dossier ; le miroir dérivé que la
//  même écriture pose « comme kv.zuordnen » (repository.js l.1249-1252) est,
//  lui, retombé à null. Le contrôle positif désigne la cause sans la deviner
//  : Elena, dont le miroir TIENT, voit son véhicule sur le même écran, le
//  même code, la même sorte d'affectation. Ce n'est donc pas la vue qui
//  manque, c'est l'autorité qu'elle interroge.
//
//  LA RÈGLE QUI RÉPARE EXISTE DÉJÀ, ET PERSONNE NE L'APPELLE.
//  `modules/fuhrpark/logic.js#meinFahrzeug` (posée au train 4, avec son
//  propre banc `sim5-abw-fuhrpark-03-das-fahrzeug-das-nur-im-spiegel-stand`)
//  rend le véhicule depuis le MIROIR d'abord, puis depuis le dernier
//  protocole non révoqué. Son banc le dit mot pour mot : « La lecture
//  d'écran (App.jsx:20415) est à O1 — elle part au ROUTAGE, une ligne. »
//  Cette ligne n'est jamais arrivée : `App.jsx` lit encore
//  `(fp.fahrzeuge||[]).find(f=>f.mitarbeiterId===me?.id)`. Un remède écrit
//  que rien n'appelle ne soigne personne — c'est le défaut, et c'est tout
//  ce que ce lot répare.
//
//  DEUXIÈME INSTANCE — M03. Son protocole est PAPIER : il vit dans
//  `dokumente`, et `protokollAnlegen` (le seul chemin qui pose le miroir)
//  n'est jamais passé. Aucun champ ne PEUT donc le rendre « bei mir », et
//  le banc ne lui en invente pas un. SOLL tranché le 22.10 (point 5),
//  Wortlaut « rien n'est perdu en silence » : il doit au moins LIRE que sa
//  pièce existe. `meineFahrzeugProtokolle` sait la trouver ; l'écran doit
//  le dire au lieu de répondre « aucun véhicule » tout court.
//
//  COMMENT CE BANC MESURE, SANS DOM. La maison n'a ni jsdom ni
//  testing-library : les bancs d'App.jsx y lisent la SOURCE (cf.
//  `agenten-szenario-s26`). Celui-ci va plus loin que le grep — il EXTRAIT
//  les deux expressions réelles de `MaFahrzeugPanel` et les ÉVALUE sur le
//  dossier mesuré ci-dessus. Ce qui est jugé est donc la ligne livrée,
//  pas une copie d'elle.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { meinFahrzeug, meineFahrzeugProtokolle } from "../../modules/fuhrpark/logic.js";
vi.setConfig({ testTimeout: 60000 });   // 23.12 : le premier import des écrans dure 15 à 19 s seul (mesuré) ; à côté de la suite, 20 s ne suffisaient plus. Le délai, pas la mesure

const APP = readFileSync(new URL("../App.jsx", import.meta.url), "utf8");

/** Le corps de `MaFahrzeugPanel`, et rien d'autre : deux `const meins=` dans
 *  deux écrans différents ne doivent jamais se confondre. */
const PANEL = (() => {
  const i = APP.indexOf("function MaFahrzeugPanel(");
  expect(i, "MaFahrzeugPanel a disparu d'App.jsx").toBeGreaterThan(0);
  const j = APP.indexOf("\nfunction ", i + 1);
  return APP.slice(i, j > 0 ? j : undefined);
})();

/** L'expression qui décide du véhicule « bei mir », telle qu'elle est livrée.
 *  Le `;` final peut être suivi d'un commentaire de fin de ligne (la
 *  contrainte de ce lot — remplacements 1:1 dans App.jsx, jamais d'insertion
 *  — ne laisse pas d'autre place pour nommer la règle au lecteur) : on
 *  s'arrête donc au `;` qui termine la ligne, commentaire compris. */
function ausdruckMeins() {
  const m = PANEL.match(/\n\s*const meins\s*=\s*([\s\S]*?);[ \t]*(?:\/\/[^\n]*)?\n/);
  expect(m, "la ligne `const meins=…` a disparu de MaFahrzeugPanel").toBeTruthy();
  return m[1];
}

/** L'expression rendue par la `div.hint` de repli (« aucun véhicule »).
 *  On prend tout ce qui est entre ses accolades, et non l'argument de
 *  `tt(…)` : les deux phrases DOIVENT rester des `tt("littéral")` séparés,
 *  parce que le collecteur de `src/__tests__/i18n.coverage.test.js`
 *  n'accepte qu'un StringLiteral en premier argument — un
 *  `tt(cond?"A":"B")` lui ferait perdre les DEUX clefs d'un coup, celle qui
 *  existait depuis toujours comprise. Le banc ⑨ ci-dessous le garde. */
function ausdruckHinweis() {
  const ouvre = '<div className="hint">{';
  const i = PANEL.indexOf(ouvre);
  expect(i, "la phrase de repli a disparu de MaFahrzeugPanel").toBeGreaterThan(0);
  const reste = PANEL.slice(i + ouvre.length);
  const j = reste.indexOf("}</div>");
  expect(j, "la phrase de repli n'est plus sur une seule ligne").toBeGreaterThan(0);
  return reste.slice(0, j);
}

/** Évalue une expression d'App.jsx avec, en portée, exactement ce que
 *  `MaFahrzeugPanel` a sous la main — et RIEN d'autre : une expression qui
 *  irait chercher ailleurs lèverait ici, au lieu de passer en silence. */
function auswerten(ausdruck, { fp, me }) {
  // eslint-disable-next-line no-new-func
  const f = new Function("fp", "me", "tt", "meinFahrzeug", "meineFahrzeugProtokolle",
    `"use strict"; return (${ausdruck});`);
  return f(fp, me, (s) => s, meinFahrzeug, meineFahrzeugProtokolle);
}

// ------------------------------------------------------------
//  LE DOSSIER DU STAGING, RECOPIÉ DU RELEVÉ DU 25.10 01 h 25
//  (evidence/lot-abw-fuhrpark-03-journal/contre-epreuve-*.json).
//  Les champs non lus par cet écran sont omis ; rien n'est inventé.
// ------------------------------------------------------------
const ALICE = { id: "rv7s7x8", name: "Alice Muster" };   // M01, SIM5-VA
const CEM = { id: "8k3zlj4", name: "Cem Muster" };       // M03, SIM5-VB
const ELENA = { id: "9bbz8ab", name: "Elena Beispiel" }; // M05, SIM5-VC — contrôle positif

const VA = { id: "ba42ce33-5b44-40b3-abdf-8e215265c0ac", kennzeichen: "SIM5-VA", name: "Auto", status: "verfuegbar", mitarbeiterId: null };
const VB = { id: "dce11585-54f5-41be-b281-4b217fcf4a91", kennzeichen: "SIM5-VB", name: "Bus", status: "verfuegbar", mitarbeiterId: null };
const VC = { id: "92f46bb1-8db4-4b53-9aff-defa276560ad", kennzeichen: "SIM5-VC", name: "Auto", status: "verfuegbar", mitarbeiterId: ELENA.id };

const DOSSIER = Object.freeze({
  laedt: false,
  fahrzeuge: [VA, VB, VC],
  protokolle: [
    { id: "p1", fahrzeugId: VA.id, kennzeichen: "SIM5-VA", art: "uebernahme", maId: ALICE.id, maName: ALICE.name, km: 100, ts: "2026-10-21T21:28:49.928Z", widerrufen: false, mitarbeiterIdVorher: null },
    { id: "p2", fahrzeugId: VC.id, kennzeichen: "SIM5-VC", art: "uebernahme", maId: ELENA.id, maName: ELENA.name, km: 50, ts: "2026-10-21T21:30:01.319Z", widerrufen: false, mitarbeiterIdVorher: null },
    { id: "p3", fahrzeugId: VA.id, kennzeichen: "SIM5-VA", art: "uebernahme", maId: ALICE.id, maName: ALICE.name, km: 100, ts: "2026-10-21T21:31:24.088Z", widerrufen: false, mitarbeiterIdVorher: ALICE.id },
  ],
  dokumente: [
    { id: "d1", fahrzeugId: VA.id, art: "fahrzeugschein", maId: null, maName: null, ts: "2026-10-21T21:25:55.505Z" },
    { id: "d2", fahrzeugId: VB.id, art: "uebergabeprotokoll", maId: null, maName: null, ts: "2026-10-21T21:29:56.942Z" },
  ],
  zuordnungen: [
    { fahrzeugId: VA.id, mitarbeiterId: ALICE.id, mitarbeiterName: ALICE.name, von: "2026-11-02T00:00:00.000Z", bis: "2026-11-02T00:00:00.000Z" },
    { fahrzeugId: VB.id, mitarbeiterId: CEM.id, mitarbeiterName: CEM.name, von: "2026-11-03T00:00:00.000Z", bis: "2026-11-03T00:00:00.000Z" },
    { fahrzeugId: VC.id, mitarbeiterId: ELENA.id, mitarbeiterName: ELENA.name, von: "2026-11-04T00:00:00.000Z", bis: "2026-11-05T00:00:00.000Z" },
    { fahrzeugId: VC.id, mitarbeiterId: ELENA.id, mitarbeiterName: ELENA.name, von: "2026-10-21T21:30:01.319Z", bis: null },
  ],
});

const PHRASE_LEER = "Aktuell ist dir kein Fahrzeug zugeordnet — zum Übernehmen den QR-Code am Fahrzeug scannen.";

describe("ABW-FUHRPARK-03 · L'ÉCRAN DÉCIDE SUR L'ACTE, PLUS SUR LE SEUL MIROIR", () => {
  it("① LE DÉFAUT REJOUÉ — M01 : Übernahme signée au dossier, l'écran doit lui rendre SIM5-VA", () => {
    const meins = auswerten(ausdruckMeins(), { fp: DOSSIER, me: ALICE });
    expect(meins, "Alice a signé l'Übernahme de SIM5-VA le 21.10 : son écran ne peut pas dire « aucun véhicule »").toBeTruthy();
    expect(meins.kennzeichen).toBe("SIM5-VA");
  });

  it("② LE CONTRÔLE POSITIF NE BOUGE PAS — M05, dont le miroir tient, garde son véhicule", () => {
    // La correction ne doit RIEN changer pour qui voyait déjà : c'est la
    // moitié de la preuve que la cause est bien l'autorité lue, pas la vue.
    const meins = auswerten(ausdruckMeins(), { fp: DOSSIER, me: ELENA });
    expect(meins).toBeTruthy();
    expect(meins.kennzeichen).toBe("SIM5-VC");
  });

  it("③ ET RIEN N'EST INVENTÉ — un salarié sans acte ni miroir n'a toujours aucun véhicule", () => {
    const etranger = { id: "zzz0000", name: "Niemand Muster" };
    expect(auswerten(ausdruckMeins(), { fp: DOSSIER, me: etranger })).toBeFalsy();
    // M03 non plus : sa pièce est PAPIER, aucun protocole ne le nomme. La
    // voiture ne devient pas « bei mir » parce qu'un scan existe (défaut
    // n°330 : une période bornée ne retire la voiture à personne).
    expect(auswerten(ausdruckMeins(), { fp: DOSSIER, me: CEM })).toBeFalsy();
  });

  it("④ DEUXIÈME INSTANCE — M03 lit que sa pièce existe, au lieu de « aucun véhicule » tout court", () => {
    const phrase = auswerten(ausdruckHinweis(), { fp: DOSSIER, me: CEM });
    expect(typeof phrase, "la phrase de repli doit rester une chaîne traduisible").toBe("string");
    expect(phrase, "« rien n'est perdu en silence » : son Übergabeprotokoll est au dossier").not.toBe(PHRASE_LEER);
    expect(phrase).toMatch(/Übergabeprotokoll/);
  });

  it("⑤ et celui qui n'a VRAIMENT rien lit toujours la phrase d'origine, mot pour mot", () => {
    const etranger = { id: "zzz0000", name: "Niemand Muster" };
    expect(auswerten(ausdruckHinweis(), { fp: DOSSIER, me: etranger })).toBe(PHRASE_LEER);
  });
});

describe("ABW-FUHRPARK-03 · KETTE — la règle est appelée, le motif du défaut a disparu", () => {
  it("⑥ App.jsx importe la règle depuis la surface du module, pas une copie locale", () => {
    // K3-MA-SCHRITT (30.10.2026) : direkt aus der Regel-Datei des Moduls, kein Barrel.
    expect(APP).toMatch(/import\s*\{[^}]*\bmeinFahrzeug\b[^}]*\}\s*from\s*["']\.\.\/modules\/fuhrpark\/logic\.js["']/);
    expect(APP).toMatch(/import\s*\{[^}]*\bmeineFahrzeugProtokolle\b[^}]*\}\s*from\s*["']\.\.\/modules\/fuhrpark\/logic\.js["']/);
  });

  it("⑦ la forme exacte du défaut n'est plus nulle part dans App.jsx", () => {
    expect(APP).not.toMatch(/\(fp\.fahrzeuge\s*\|\|\s*\[\]\)\.find\(f\s*=>\s*f\.mitarbeiterId\s*===\s*me\?\.id\)/);
  });

  it("⑨ les deux phrases restent des `tt(\"littéral\")` — sinon le garde des cinq langues les perd", () => {
    // `i18n.coverage` ne collecte une clef que si le PREMIER argument de
    // `tt()` est un StringLiteral. Écrire `tt(cond?"A":"B")` laisserait
    // l'écran parfaitement traduit aujourd'hui et retirerait les deux
    // phrases du garde pour toujours — y compris celle d'avant ce lot.
    expect(PANEL).toMatch(/tt\("Aktuell ist dir kein Fahrzeug zugeordnet/);
    expect(PANEL).toMatch(/tt\("Für dich liegt ein Übergabeprotokoll im Fahrzeugpostfach/);
  });

  it("⑧ et le module rend bien les deux règles — sinon l'import ci-dessus mentirait", async () => {
    const mod = await import("../../modules/fuhrpark/index.js");
    expect(typeof mod.meinFahrzeug).toBe("function");
    expect(typeof mod.meineFahrzeugProtokolle).toBe("function");
  });
});
