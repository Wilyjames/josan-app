// ============================================================
//  S41 · CONFIRMATION KONF2, RONDE 2 — « LE MOT QUI CRIAIT SUR UN GESTE
//  RÉUSSI », et ce que la confirmation ROUGE a vraiment dit.
//
//  ─────────────────────────────────────────────────────────────
//  CE QUE LA CONFIRMATION A MESURÉ (voie4, 05.09 21 h 25 puis 22 h 12).
//
//  S41 est rendu ROUGE avec 2 lignes sur 4 RECONFIRMÉES VRAIES à l'écran
//  (la serrure de « ✓ Ausgabe verbindlich buchen » nomme sa cause dans le
//  `title` ET le `.warnrow`, sous DEUX causes de blocage différentes, à deux
//  heures différentes) et 2 lignes ROUGE dont la cause est ÉTABLIE — et
//  aucune des deux n'est un défaut de l'application :
//
//   · `repariert[3]` : le correctif vit dans `src/lib/storage.js` +
//     `OfflineLeiste.jsx`, écrits le 05.09 à 21 h 37-38 — POSTÉRIEURS au
//     build servi (`dist/`, 19 h 22, jamais recompilé, mandat « NE RECOMPILE
//     PAS »). L'écran de ce soir ne pouvait pas montrer ce correctif : une
//     lecture n'aurait prouvé qu'un décalage de build.
//   · `repariert[4]` : le sol partagé `P-ART-ROTLICHT` était à l'absolu
//     (0 im Lager, 0 draußen, Gesamt = Defekt = 3), mesuré deux fois en
//     aggravation. Aucun clic d'Ausgabe fraîche n'était possible ; la porte
//     a refusé À BON DROIT, `title` plein.
//
//  Ces deux faits sont PROUVÉS AU BANC par `agenten-konf2-S41-die-zweite-
//  tote-sitzung` (11/11, rejoué vert le 06.09 à 00 h 33) : le geste entier
//  sur le vrai `storage.js` avec la vraie erreur 401/42501 du 22.08, et la
//  conséquence du clic sur un plancher d'UNE unité, indépendante de tout
//  stock partagé. Ce banc-ci ne les rejoue pas.
//
//  ─────────────────────────────────────────────────────────────
//  CE QUE CE BANC RÉPARE, ET C'EST À LA PORTE.
//
//  `S41.fix.json` (ronde 21 h 37) laissait dans `offen[0]` un fait nommé et
//  non touché : « `VerwaltungBereich.jsx` l. 548/564/607 fait le même emprunt :
//  `zurueckgehalten()` compte TOUTE entrée retenue et sort le mot de la
//  session morte ». Le bandeau avait été corrigé ; l'écran Verwaltung, non.
//
//  ⚠ ET LA PREMIÈRE HYPOTHÈSE DE CE BANC ÉTAIT FAUSSE — dit, pas caché.
//  J'avais écrit qu'un « verweigert » garé sur la Personalakte faisait crier
//  ⛔ sur TOUS les enregistrements suivants, et donc refabriquait le doublon
//  du n°401. Le banc l'a mesuré et l'a défait : `dokumentSpeichern` ET
//  `dokumentPruefen` réécrivent les DEUX clefs, et `sSet` appelle
//  `ausstandErledigt(key)` dès qu'une écriture passe — la garée est donc
//  BALAYÉE par le geste suivant qui réussit, et le faux cri ne se produisait
//  pas sur ces deux gestes-là. `offen[0]` de la ronde 21 h 37 (« la Verwaltung
//  fait le même emprunt ») visait le bon fichier pour une raison à moitié
//  vraie. La mesure est gardée ici : c'est ⑤.
//
//  CE QUE LA MESURE A TROUVÉ À LA PLACE, ET QUI EST PIRE.
//  Le garde n'était posé que sur DEUX des quatre gestes de cet écran. Les
//  deux autres — `speichernFn` (Funktionen) et `loeschen` (retrait d'un
//  document) — n'écrivent QUE `state:verwaltung`, et `sSet` NE JETTE PAS sur
//  une session morte : elle gare et rend la main. L'écran affichait donc
//  « ✓ Funktionen gespeichert » et « Dokument entfernt » pour des écritures
//  restées dans la file. C'est mot pour mot le K-0199, vivant sur deux
//  gestes qu'il n'avait jamais couverts — et les Funktionen PILOTENT le
//  blocage `planbar` : retirer « 150 SA » à un homme le sort de ses
//  Schichten et de la vue de l'Einsatzleitung. Le retrait, lui, faisait en
//  plus partir la CLOCHE au porteur de la pièce (`melde`) pour un retrait
//  que le serveur n'a jamais vu.
//
//  ET C'EST CE CORRECTIF QUI REND LE GARDE ⑦ NÉCESSAIRE : `funktionenSetzen`
//  n'écrit qu'UNE des deux clefs, donc il ne balaie pas l'autre. Une
//  Personalakte garée par la session morte de tout à l'heure — qui, par le
//  n°404, n'en repartira pas seule — aurait fait crier ⛔ sur un
//  enregistrement de Funktionen parfaitement passé, et le `return` aurait
//  sauté `setFnEdit(false)`. Le faux cri que je croyais trouver n'existait
//  pas ; il serait NÉ de ma propre correction sans l'instantané.
//
//  AUCUN MOT NEUF. Les trois phrases existent et sont déjà 5/5 dans
//  `i18n.auto.js` : celle de la session morte (n°410-suite, gardée telle
//  quelle — c'est la seule qui nomme le bandeau où « Prüfen & senden »
//  attend), et les deux de `haltGrundSatz` (S97), écrites le 05.09 pour dire
//  exactement ces causes-là. Le correctif ne fait que cesser d'en emprunter
//  une pour les trois.
//
//  DEUX ÉTAGES :
//   REGEL — la règle de propriété d'une saisie retenue, pure, jouée seule.
//   KETTE — le VRAI `storage.js` et le VRAI dépôt Verwaltung : la séquence
//           complète (refus RLS, puis enregistrement réussi) et le mot que
//           l'écran en tire, avant / après.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { ausstandStempel, neuZurueckgehalten, haltGrundSatz } from "../../../lib/kollisionsText.js";


/** Le mot du bandeau — celui du n°410-suite, inchangé depuis le 02.09. */
// 14.10.2026, le propriétaire : « un changement doit s'appliquer en Echtzeit sans demander mon avis » — une saisie refusée par une session morte repart SEULE dès qu'une session est là (sa version lue voyage avec elle : une collision reste retenue).
const MOT_SITZUNG = "Nicht gesendet — die Sitzung war abgelaufen. Die Eingabe geht nach der Anmeldung von allein raus.";
/** La VRAIE session morte, telle que le serveur l'a rendue le 22.08 (n°339). */
const ERR_ABGELAUFEN = {
  code: "42501", details: null,
  hint: "Grant the required privileges to the current role with: GRANT SELECT ON public.app_state TO anon;",
  message: "permission denied for table app_state", status: 401,
};
/** Le refus DÉFINITIF : RLS de la Personalakte (n°403, migration
 *  20260902140000). Le serveur a répondu, il a compris, il a dit non. */
const ERR_RLS = {
  code: "42501", details: null, hint: null, status: 403,
  message: 'new row violates row-level security policy for table "app_state"',
};

const KEYS = ["state:verwaltung", "state:personalakte"];

// ============================================================
//  REGEL — à qui appartient une saisie retenue
// ============================================================
describe("S41/KONF2-2 REGEL — une saisie garée AVANT n'est pas l'échec de ce geste", () => {
  it("① ce qui attendait déjà, inchangé, ne raconte pas ce geste-ci", () => {
    // Un « verweigert » sur la Personalakte, garé à 20 h 41 et jamais touché.
    const file = [{ key: "state:personalakte", ts: 1000, grund: "verweigert", wartetAufBestaetigung: true }];
    const vorher = ausstandStempel(file, KEYS);
    expect(vorher, "l'instantané porte l'horodatage, pas un booléen").toEqual({ "state:personalakte": 1000 });
    // L'enregistrement suivant passe : la file n'a pas bougé.
    expect(neuZurueckgehalten(file, KEYS, vorher),
      "AVANT le correctif, c'est ici que ⛔ criait sur un geste réussi").toBe(null);
  });

  it("② une entrée dont l'horodatage a bougé EST de ce geste-ci", () => {
    const avant = [{ key: "state:personalakte", ts: 1000, grund: "verweigert", wartetAufBestaetigung: true }];
    const vorher = ausstandStempel(avant, KEYS);
    const apres = [{ key: "state:personalakte", ts: 2000, grund: "verweigert", wartetAufBestaetigung: true }];
    const e = neuZurueckgehalten(apres, KEYS, vorher);
    expect(e && e.grund, "ré-garée à l'instant : elle est de nous").toBe("verweigert");
  });

  it("③ une entrée APPARUE est de ce geste-ci, et une clef étrangère jamais", () => {
    const vorher = ausstandStempel([], KEYS);
    expect(vorher).toEqual({});
    const apres = [
      { key: "state:material", ts: 2000, grund: "sitzung", wartetAufBestaetigung: true },
      { key: "state:verwaltung", ts: 2000, grund: "sitzung", wartetAufBestaetigung: true },
    ];
    const e = neuZurueckgehalten(apres, KEYS, vorher);
    expect(e && e.key, "le magasin d'un autre écran ne parle pas ici (n°429)").toBe("state:verwaltung");
    // Et une saisie que le TUNNEL retient repart seule : elle n'est pas retenue.
    expect(neuZurueckgehalten(
      [{ key: "state:verwaltung", ts: 3000, grund: "netz", wartetAufBestaetigung: false }], KEYS, vorher),
    "un tunnel n'attend aucun OK — le bandeau dit déjà « Kein Netz »").toBe(null);
  });

  });

// ============================================================
//  KETTE — le vrai storage.js, le vrai dépôt : la séquence complète
// ============================================================
describe("S41/KONF2-2 KETTE · H3 — la LECTURE de la Personalakte tombe : refus nommé, la saisie reste, elle repart en ligne", () => {
  let lager, wirft, nurSchreiben, S, VW, setKeys;
  beforeEach(async () => {
    lager = new Map(); wirft = null; nurSchreiben = false; setKeys = [];
    const teamSpeicher = {
      async get(k) { if (wirft && !nurSchreiben) throw wirft; return lager.has(k) ? { value: lager.get(k), version: 1, da: true } : null; },
      async set(k, v) { setKeys.push(k); if (wirft) throw wirft; lager.set(k, v); return { version: 2 }; },
      sitzungBeenden() {}, subscribe() { return () => {}; },
    };
    const m = new Map();
    vi.stubGlobal("window", {});
    vi.stubGlobal("localStorage", {
      getItem: (k) => (m.has(k) ? m.get(k) : null),
      setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k),
    });
    vi.resetModules();
    S = await import("../../../lib/storage.js");
    S.setDemo(false);
    window.storage = teamSpeicher;
    VW = (await import("../repository.js"));
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.spyOn(console, "info").mockImplementation(() => {});
  });
  afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

  /** Ce que `speichernDok` fait, dans son ordre exact : instantané, écriture,
   *  lecture du mot. Rendu : la phrase montrée, ou "" (donc « gespeichert »). */
  const gesteSpeichern = async (dok) => {
    const vorher = ausstandStempel(S.ausstehendeSchreibungen(), KEYS);
    let fehler = null;
    try { await VW.verwaltungRepository.dokumentSpeichern(dok); }
    catch (e) { fehler = e; }
    const e = neuZurueckgehalten(S.ausstehendeSchreibungen(), KEYS, vorher);
    return { fehler, wort: e ? (e.grund === "sitzung" ? MOT_SITZUNG : haltGrundSatz(e.grund)) : "" };
  };
  const DOK = (id) => ({ id, mitarbeiterId: "P-KETTE-S41-MA", typId: "P-KETTE-S41-TYP",
    ausgestelltAm: "2026-09-01", ablaufAm: "2027-09-01", fname: "p-kette-s41.pdf" });

  // ============================================================
  //  H3 · tour 2 de la relecture (06.11.2026), décision (a) du coordinateur.
  //  Quand la LECTURE de la Personalakte tombe (session morte, refus RLS, hors
  //  ligne), `dokumentSpeichern` ne met plus en file « Akte vide + pièce » :
  //  rejouée sans version lue, cette écriture écrasait les dossiers des autres
  //  et le journal des accès médicaux. Le geste est REFUSÉ, avec un message
  //  qui dit pourquoi, et rien ne change. La doctrine n°404 (« rien n'est
  //  perdu ») tient : la saisie n'est pas perdue en silence — l'écran la garde
  //  dans son formulaire, et la même saisie repart une fois en ligne.
  // ============================================================
  const AKTE_ANDERER = { dokumente: { "P-KETTE-S41-ALT": { fname: "p-kette-alt.pdf" } },
    medizinischZugriffe: [{ id: "P-KETTE-S41-Z0", akteur: "Büro" }] };
  for (const [name, err] of [["session morte (401)", () => ERR_ABGELAUFEN], ["refus RLS (403)", () => ERR_RLS], ["hors ligne", () => new TypeError("Failed to fetch")]]) {
    it(`⑪ ${name} à la LECTURE : refus nommé, rien ne change, et la même saisie repart une fois en ligne`, async () => {
      lager.set("state:personalakte", JSON.stringify(AKTE_ANDERER));
      wirft = err();
      const dok = DOK("P-KETTE-S41-D7");
      const fileVorher = ausstandStempel(S.ausstehendeSchreibungen(), KEYS);   // la file d'un cas précédent n'est pas celle de ce geste
      const a = await gesteSpeichern(dok);
      // Tour 3 : le registre (state:verwaltung) est lu d'abord — c'est lui qui refuse ; la Personalakte refuserait de même (h3 verwaltung ④).
      expect(a.fehler && a.fehler.verweigert && (a.fehler.verwaltungUnlesbar || a.fehler.personalakteUnlesbar), "le geste est refusé, et le refus est nommé").toBe(true);
      expect(String(a.fehler.message)).toMatch(/konnten? nicht sicher gelesen werden — es wurde nichts geändert/);
      expect(setKeys.filter((k) => KEYS.includes(k)), "aucune clef de cet écran n'est écrite").toEqual([]);
      expect(ausstandStempel(S.ausstehendeSchreibungen(), KEYS), "rien n'est mis en file par ce geste").toEqual(fileVorher);
      expect(a.wort, "pas de second mot : le refus parle").toBe("");
      // Une fois en ligne, l'écran renvoie le MÊME formulaire (il ne l'a pas vidé).
      wirft = null;
      const b = await gesteSpeichern(dok);
      expect(b.fehler, "la saisie passe").toBe(null);
      const A = JSON.parse(lager.get("state:personalakte"));
      expect(A.dokumente["P-KETTE-S41-ALT"], "les dossiers des autres restent").toEqual(AKTE_ANDERER.dokumente["P-KETTE-S41-ALT"]);
      expect(A.medizinischZugriffe, "le journal médical reste").toEqual(AKTE_ANDERER.medizinischZugriffe);
      expect(Object.keys(A.dokumente), "et la pièce est là").toContain("P-KETTE-S41-D7");
    });
  }
  it("⑪ l'écran garde la saisie après un refus : le formulaire n'est vidé qu'après un enregistrement réussi", async () => {
    const { readFileSync } = await import("node:fs");
    const src = readFileSync(new URL("../components/VerwaltungBereich.jsx", import.meta.url), "utf8");
    const a = src.indexOf("const speichernDok = async () => {");
    const corps = src.slice(a, src.indexOf("\n  };", a));
    const versuch = corps.slice(corps.indexOf("try {"), corps.indexOf("} catch (e)"));
    const fang = corps.slice(corps.indexOf("} catch (e)"));
    expect(versuch.indexOf("setForm(null)"), "vidé seulement dans le try…").toBeGreaterThan(versuch.indexOf("await vw.dokumentSpeichern("));
    expect(fang, "…jamais dans le catch : le refus laisse la saisie à l'écran").not.toMatch(/setForm\(null\)|dokRufRef\.current = null/);
    expect(fang, "et le refus est montré").toMatch(/toast\(tt\(e\.message\), "err"\)/);
  });
});

describe("S41/KONF2-2 KETTE — refus RLS sur la Personalakte, puis un enregistrement qui PASSE", () => {
  let lager, wirft, nurSchreiben, S, VW, setKeys;
  beforeEach(async () => {
    lager = new Map(); wirft = null; nurSchreiben = false; setKeys = [];
    const teamSpeicher = {
      async get(k) { if (wirft && !nurSchreiben) throw wirft; return lager.has(k) ? { value: lager.get(k), version: 1, da: true } : null; },
      async set(k, v) { setKeys.push(k); if (wirft) throw wirft; lager.set(k, v); return { version: 2 }; },
      sitzungBeenden() {}, subscribe() { return () => {}; },
    };
    const m = new Map();
    vi.stubGlobal("window", {});
    vi.stubGlobal("localStorage", {
      getItem: (k) => (m.has(k) ? m.get(k) : null),
      setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k),
    });
    vi.resetModules();
    S = await import("../../../lib/storage.js");
    S.setDemo(false);
    window.storage = teamSpeicher;
    VW = (await import("../repository.js"));
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.spyOn(console, "info").mockImplementation(() => {});
  });
  afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

  /** Ce que `speichernDok` fait, dans son ordre exact : instantané, écriture,
   *  lecture du mot. Rendu : la phrase montrée, ou "" (donc « gespeichert »). */
  const gesteSpeichern = async (dok) => {
    const vorher = ausstandStempel(S.ausstehendeSchreibungen(), KEYS);
    let fehler = null;
    try { await VW.verwaltungRepository.dokumentSpeichern(dok); }
    catch (e) { fehler = e; }
    const e = neuZurueckgehalten(S.ausstehendeSchreibungen(), KEYS, vorher);
    return { fehler, wort: e ? (e.grund === "sitzung" ? MOT_SITZUNG : haltGrundSatz(e.grund)) : "" };
  };
  const DOK = (id) => ({ id, mitarbeiterId: "P-KETTE-S41-MA", typId: "P-KETTE-S41-TYP",
    ausgestelltAm: "2026-09-01", ablaufAm: "2027-09-01", fname: "p-kette-s41.pdf" });

  it("⑤ MA PREMIÈRE HYPOTHÈSE, ET LA MESURE QUI L'A DÉFAITE : la garée est balayée", async () => {
    nurSchreiben = true;   // H3 · tour 2 (06.11.2026) : la panne frappe l'ÉCRITURE, la Personalakte a été lue (la session meurt entre les deux). Lecture tombée : ⑪.
    // 20 h 41 — la Personalakte refuse (RLS). La saisie est garée « verweigert »,
    // et le dépôt remonte l'erreur : l'écran l'affiche, c'est juste.
    wirft = ERR_RLS;
    const a = await gesteSpeichern(DOK("P-KETTE-S41-D1"));
    expect(a.fehler, "un refus définitif est annoncé à l'appelant").toBeTruthy();
    const garee = S.ausstehendeSchreibungen().find((x) => x.key === "state:personalakte");
    expect(garee && garee.grund, "et la file porte SA cause").toBe("verweigert");
    // 22.10 : elle n'attend plus un OK ; le prochain envoi la retente une fois,
    // puis la pose à la corbeille si le droit manque toujours.
    expect(garee.wartetAufBestaetigung, "plus aucun OK à donner").toBe(false);

    // 20 h 55 — le droit est accordé. L'enregistrement suivant passe ENTIÈREMENT.
    wirft = null;
    const b = await gesteSpeichern(DOK("P-KETTE-S41-D2"));
    expect(b.fehler, "rien n'a échoué").toBe(null);
    expect(lager.has("state:verwaltung"), "le serveur a bien reçu le planifiable").toBe(true);

    // ICI je croyais trouver la garée toujours en place, et le ⛔ menteur.
    // Elle n'y est PAS : `dokumentSpeichern` réécrit les DEUX clefs, et `sSet`
    // fait `ausstandErledigt(key)` dès qu'une écriture passe. Le faux cri ne
    // se produisait donc pas sur ce geste-là. C'est la mesure qui l'a dit.
    expect(S.ausstehendeSchreibungen().some((x) => x.wartetAufBestaetigung),
      "le geste qui réussit BALAIE ce qu'il réécrit — mon hypothèse était fausse").toBe(false);
    expect(b.wort, "et l'écran se tait, avant comme après le correctif").toBe("");
  });

  it("⑥ LE DÉFAUT RÉEL : « ✓ Funktionen gespeichert » pour une écriture restée en file", async () => {
    nurSchreiben = true;   // H3 · tour 3 : la session meurt APRÈS la lecture du registre (lecture tombée : refus nommé, ⑪).
    // `funktionenSetzen` n'écrit QUE `state:verwaltung`, et `sSet` NE JETTE PAS
    // sur une session morte : elle gare et rend la main. L'écran affichait donc
    // le ✓ — alors que les Funktionen pilotent le blocage `planbar`.
    wirft = ERR_ABGELAUFEN;
    const vorher = ausstandStempel(S.ausstehendeSchreibungen(), KEYS);
    let fehler = null;
    try { await VW.verwaltungRepository.funktionenSetzen("P-KETTE-S41-MA", ["150 SA"]); }
    catch (e) { fehler = e; }
    expect(fehler, "une session morte ne jette pas : c'est tout le piège").toBe(null);
    expect(lager.has("state:verwaltung"), "le serveur n'a RIEN reçu").toBe(false);

    const e = neuZurueckgehalten(S.ausstehendeSchreibungen(), KEYS, vorher);
    expect(e && e.key, "la saisie attend, entière, dans la file").toBe("state:verwaltung");
    expect(e.grund).toBe("sitzung");
    // Le geste a désormais son mot : sans lui, l'écran disait « gespeichert »
    // et refermait le champ sur un retrait de fonction jamais parti.
    expect(e.grund === "sitzung" ? MOT_SITZUNG : haltGrundSatz(e.grund)).toBe(MOT_SITZUNG);
  });

  it("⑦ ET C'EST CE CORRECTIF QUI REND L'INSTANTANÉ NÉCESSAIRE", async () => {
    nurSchreiben = true;   // H3 · tour 2 (06.11.2026) : la panne frappe l'ÉCRITURE, la Personalakte a été lue (la session meurt entre les deux). Lecture tombée : ⑪.
    // La session meurt pendant l'enregistrement d'un document : les DEUX clefs
    // sont garées, et le ⛔ est juste.
    wirft = ERR_ABGELAUFEN;
    const a = await gesteSpeichern(DOK("P-KETTE-S41-D6"));
    expect(a.wort).toBe(MOT_SITZUNG);
    /** Ce que la file retient SUR LES DEUX CLEFS de cet écran. (Le journal,
     *  `state:eventlog`, est garé lui aussi — il n'appartient pas à ce garde :
     *  c'est le n°429, « des CLEFS, jamais des écrans ».) */
    // 14.10.2026 : une session morte ne RETIENT plus (pas d'OK) ; les clefs sont
    // dans la file, avec leur cause, et repartent seules.
    const meine = () => S.ausstehendeSchreibungen()
      .filter((x) => x.grund === "sitzung" && KEYS.includes(x.key)).map((x) => x.key).sort();
    expect(meine(), "les deux clefs du geste sont dans la file").toEqual(["state:personalakte", "state:verwaltung"]);

    // La session revient. La personne corrige les Funktionen : ce geste-là
    // n'écrit QUE `state:verwaltung` — il ne balaie donc PAS la Personalakte,
    // qui, par le n°404, attend un OK humain dans le bandeau et ne repartira
    // pas seule. C'est exactement le cas que la question posée à l'ÉTAT de la
    // file ne sait pas trancher.
    wirft = null;
    const vorher = ausstandStempel(S.ausstehendeSchreibungen(), KEYS);
    await VW.verwaltungRepository.funktionenSetzen("P-KETTE-S41-MA", ["150 SA"]);
    expect(lager.has("state:verwaltung"), "les Funktionen sont AU SERVEUR").toBe(true);

    expect(meine(), "la Personalakte est encore dans la file (elle partira au prochain rejeu)").toEqual(["state:personalakte"]);
    // L'ANCIENNE question aurait répondu OUI ici — ⛔ sur un geste réussi, et
    // `setFnEdit(false)` sauté. L'instantané la fait répondre non, à raison.
    expect(S.ausstehendeSchreibungen()
      .some((x) => x.grund === "sitzung" && KEYS.includes(x.key)),
    "l'ancienne question, posée à l'ÉTAT de la file : OUI").toBe(true);
    expect(neuZurueckgehalten(S.ausstehendeSchreibungen(), KEYS, vorher),
      "la nouvelle : rien de ce geste-ci n'a été retenu").toBe(null);
  });

  it("⑧ la VRAIE session morte, elle, parle toujours — et avec SA phrase", async () => {
    nurSchreiben = true;   // H3 · tour 2 (06.11.2026) : la panne frappe l'ÉCRITURE, la Personalakte a été lue (la session meurt entre les deux). Lecture tombée : ⑪.
    wirft = ERR_ABGELAUFEN;
    const a = await gesteSpeichern(DOK("P-KETTE-S41-D3"));
    expect(a.fehler, "une session morte ne jette pas : rien n'est perdu (n°404)").toBe(null);
    expect(a.wort, "le mot qui nomme le bandeau où « Prüfen & senden » attend").toBe(MOT_SITZUNG);
    // 22.10.2026 · SIM5 — LA PORTE N'ATTEND PLUS SON JOURNAL (verlauf.js
    // `ohneWarten`, la cause du blocage silencieux). La ligne de Verlauf est
    // donc ENCORE EN VOL quand on lit la file, et son depot prealable
    // (doctrine B) y figure en « netz » le temps que son refus la re-marque.
    // La maison lit son journal par la porte qui attend ce qui est en route ;
    // une question posee a la file la pose donc aussi. Aucune assertion n'est
    // relachee : les trois clefs doivent etre garees « sitzung ».
    await (await import("../../../lib/verlauf.js")).verlaufNachholen();
    const f = S.ausstehendeSchreibungen();
    expect(f.every((x) => x.grund === "sitzung"), "les deux clefs sont garées").toBe(true);
    expect(f.every((x) => !x.wartetAufBestaetigung), "la promesse de la phrase est vraie : elles repartent seules (14.10)").toBe(true);
  });

  it("⑨ un refus de DROITS ne renvoie plus se reconnecter", async () => {
    nurSchreiben = true;   // H3 · tour 2 (06.11.2026) : la panne frappe l'ÉCRITURE, la Personalakte a été lue (la session meurt entre les deux). Lecture tombée : ⑪.
    // Le geste est retenu par un « verweigert » de CE tour-ci : le mot change.
    wirft = ERR_RLS;
    const a = await gesteSpeichern(DOK("P-KETTE-S41-D4"));
    expect(a.wort).toBe("Der Server hat diese Eingabe abgelehnt — sie wird nie von allein gesendet.");
    expect(a.wort, "et surtout : plus la phrase de la session morte").not.toBe(MOT_SITZUNG);
  });

  it("⑩ hors ligne, l’écran ne crie pas : ce que le tunnel retient repart seul", async () => {
    nurSchreiben = true;   // H3 · tour 2 (06.11.2026) : la panne frappe l'ÉCRITURE, la Personalakte a été lue (la session meurt entre les deux). Lecture tombée : ⑪.
    wirft = new TypeError("Failed to fetch");
    const a = await gesteSpeichern(DOK("P-KETTE-S41-D5"));
    expect(a.fehler, "le tunnel ne jette pas non plus").toBe(null);
    expect(S.ausstehendeSchreibungen().length, "la saisie attend, entière").toBeGreaterThan(0);
    expect(a.wort, "le bandeau dit déjà « Kein Netz » — pas d'alarme en plus").toBe("");
  });

});
