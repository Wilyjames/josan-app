// ============================================================
//  ROUGES 1218 (pose l) — LES DELTAS POSÉS APRÈS LES MIGRATIONS GÉNÉRÉES, au lieu de les régénérer.
//  20261216300000 (plan des signaux) et 20261216400000 (catalogue du jumeau) sont EN PROD : elles ne changent plus. Quand
//  le code bouge, une migration DELTA ramène les bases posées au code ; les bancs « fichier = générateur » comparent alors
//  le générateur au fichier posé PLUS ces deltas (nachDeltas*), jamais un fichier réécrit.
//  · 20261218460000 : D2 relu (ef45556584, B) couvre le geste tagesbericht/repository.js:531 (kannNicht) par
//    d2_tagesbericht_vertretung_absagen#1 ; l'Ablauf du scan tagesbericht_vertretungrpc (1 pas) sort du catalogue du code.
//    Le plan des signaux (vertretung_meldet) suit le pas du code ; la ligne du catalogue part si plus rien ne la cite.
//  · 20261220060000 (AJOUT, « dazu ») : D6 (K-ROUGES-CODE, 20.12.2026) lit le geste LernenKarte.jsx:41 « entscheiden » (profil chefin,
//    auch master) : le catalogue du code a UN Ablauf et UN pas de plus que 20261216400000 (en prod). Le champ `dazu` liste les lignes
//    que le code a et que le fichier posé n'a pas ; le générateur de la migration posée les RETIRE du catalogue du code, la migration
//    delta les INSÈRE. Une migration delta n'écrit jamais une clé.
// ============================================================
export const DELTAS_1218 = Object.freeze([
  Object.freeze({
    migration: "20261218460000_jumeau_katalog_vertretungrpc",
    renvois: Object.freeze([["tagesbericht_vertretungrpc#1", "d2_tagesbericht_vertretung_absagen#1"]]),
    weg: Object.freeze([["tagesbericht_vertretungrpc", 1]]),
    // la ligne telle que 20261216400000 / 20261217201000 l'ont posée, et sa place dans la liste (après ce pas)
    zeilen: Object.freeze([Object.freeze({ nach: "tagesbericht_steuerungrepository#1", ablaufGanz: true,
      zeile: Object.freeze({ ablauf_id: "tagesbericht_vertretungrpc", ablauf_name: "Vertretung Rpc", nr: 1, titel: "Vertretung Rpc: Kann Nicht", profil: "jedes", auch: Object.freeze([]), frist_werktage: null }) })]),
  }),
  Object.freeze({
    migration: "20261220060000_jumeau_katalog_lernen_d6",
    renvois: Object.freeze([]),
    weg: Object.freeze([]),
    zeilen: Object.freeze([]),
    // les lignes AJOUTÉES (le code les a, la migration posée non) ; ablaufGanz : l'Ablauf entier est nouveau (compte des Abläufe)
    dazu: Object.freeze([Object.freeze({ ablaufGanz: true,
      zeile: Object.freeze({ ablauf_id: "d6_v2_lernen_lektion_entscheiden", ablauf_name: "Lektion aus dem Dossier übernehmen oder ablehnen", nr: 1, titel: "Lektion übernehmen oder ablehnen", profil: "chefin", auch: Object.freeze(["master"]), frist_werktage: null }) })]),
  }),
  // C2-REGISTRE 23.12 : la saisie « Art des Auftrags / Vertragspriorität » (projekte/vertragsdaten.js) est le pas 7 de « Projekt aufsetzen » dans le code
  Object.freeze({
    migration: "20261223181000_jumeau_katalog_vertragsdaten",
    renvois: Object.freeze([]),
    weg: Object.freeze([]),
    zeilen: Object.freeze([]),
    dazu: Object.freeze([Object.freeze({ ablaufGanz: false,
      zeile: Object.freeze({ ablauf_id: "projekte_ablauf_projekt_aufsetzen", ablauf_name: "Projekt aufsetzen: anlegen, Baustellen zuordnen, Soll, Preise, Machbarkeit", nr: 7, titel: "Art des Auftrags und Vertragspriorität setzen", profil: "projektmanager", auch: Object.freeze(["master", "chefin"]), frist_werktage: null }) })]),
  }),
  // LOTS-RESTES 25.12.2026 : l'Ablauf « Einsatz-Freigabe für Urlaub entscheiden » (verwaltung/repository.js, D4) a ses écrans. 20261224017500 a posé
  // « zurücknehmen » comme pas 1 ; « erteilen oder ablehnen » a un écran depuis : 20261224017900 le pose devant, « zurücknehmen » est le pas 2.
  Object.freeze({
    migration: "20261224017900_jumeau_katalog_einsatz_freigabe_2",
    renvois: Object.freeze([]),
    weg: Object.freeze([]),
    zeilen: Object.freeze([]),
    dazu: Object.freeze([
      Object.freeze({ ablaufGanz: true,
        zeile: Object.freeze({ ablauf_id: "d4_verwaltung_einsatz_freigabe", ablauf_name: "Einsatz-Freigabe für Urlaub entscheiden", nr: 1, titel: "Einsatz-Freigabe erteilen oder ablehnen", profil: "einsatzleiter", auch: Object.freeze(["chefin", "master"]), frist_werktage: null }) }),
      Object.freeze({ ablaufGanz: false,
        zeile: Object.freeze({ ablauf_id: "d4_verwaltung_einsatz_freigabe", ablauf_name: "Einsatz-Freigabe für Urlaub entscheiden", nr: 2, titel: "Einsatz-Freigabe-Entscheidung zurücknehmen", profil: "einsatzleiter", auch: Object.freeze(["chefin", "master"]), frist_werktage: null }) }),
    ]),
  }),
  // LOTS-RESTES 26.12.2026 : « Übernehmen » über « Plan senden » (JUMEAU-2, bestaetigung/zusagenUmzug1226.js), lu en D6 : un Ablauf et un pas de plus.
  Object.freeze({
    migration: "20261226010800_jumeau_katalog_zusagen_nachziehen_1226",
    renvois: Object.freeze([]),
    weg: Object.freeze([]),
    zeilen: Object.freeze([]),
    dazu: Object.freeze([Object.freeze({ ablaufGanz: true,
      zeile: Object.freeze({ ablauf_id: "d6_bestaetigung_zusagen_nachziehen", ablauf_name: "Zusagen nach einem Platzwechsel im Plan übernehmen", nr: 1, titel: "Zusagen auf den neuen Platz übernehmen", profil: "einsatzleiter", auch: Object.freeze(["chefin", "master"]), frist_werktage: null }) })]),
  }),
  // LOTS-RESTES 26.12.2026 : « Files: Lauf » n'est pas un geste. C'est le renvoi automatique d'un fichier en attente (lib/files.js, NACHSENDEN de code-scannen.mjs) ;
  // la personne fait « Files: Save File ». Le code ne l'a plus, 20261216400000 l'a posé comme pas 3.
  Object.freeze({
    migration: "20261226011200_jumeau_katalog_files_lauf_1226",
    renvois: Object.freeze([]),
    weg: Object.freeze([["lib_files", 3]]),
    zeilen: Object.freeze([Object.freeze({ nach: "lib_files#2", ablaufGanz: false,
      zeile: Object.freeze({ ablauf_id: "lib_files", ablauf_name: "Files", nr: 3, titel: "Files: Lauf", profil: "verwaltung", auch: Object.freeze(["teamleiter", "einsatzleiter", "lnb", "kraftstoff", "fuhrpark"]), frist_werktage: null }) })]),
  }),
  // S5 + SRV2 24.12.2026 : l'assistant s'appelle Wily. Des noms seulement [champ, posé hier, dans le code] ; aucun pas de plus, aucun de moins.
  Object.freeze({
    migration: "20261224007200_wily_name_1224",
    renvois: Object.freeze([]),
    weg: Object.freeze([]),
    zeilen: Object.freeze([]),
    namen: Object.freeze([
      Object.freeze(["ablauf_name", "Einplanung über den Josan-Assistenten", "Einplanung über Wily"]),
      Object.freeze(["ablauf_name", "Josan im Plan handeln lassen", "Wily im Plan handeln lassen"]),
      Object.freeze(["ablauf_name", "Josan lernt aus Rückmeldungen", "Wily lernt aus Rückmeldungen"]),
      Object.freeze(["ablauf_name", "Josan-Auftrag: Entwurf, Ja, Ausführung, Rückgängig", "Wily-Auftrag: Entwurf, Ja, Ausführung, Rückgängig"]),
      Object.freeze(["ablauf_name", "KI-Modell für Josan ein- oder ausschalten (Chefin)", "KI-Modell für Wily ein- oder ausschalten (Chefin)"]),
      Object.freeze(["ablauf_name", "Meldung über den Josan-Assistenten senden", "Meldung über Wily senden"]),
      Object.freeze(["ablauf_name", "Wochenbild der Josan-Bilanz festhalten", "Wochenbild der Wily-Bilanz festhalten"]),
      Object.freeze(["titel", "Frage an Josan im Wochenplan — Josan benachrichtigt", "Frage an Wily im Wochenplan — Wily benachrichtigt"]),
      Object.freeze(["titel", "Josan (Tiroir) handeln lassen: Plan schreiben / zurücknehmen / benachrichtigen", "Wily (Tiroir) handeln lassen: Plan schreiben / zurücknehmen / benachrichtigen"]),
      Object.freeze(["titel", "Josan-Assistent: Einplanung zurücknehmen", "Wily: Einplanung zurücknehmen"]),
      Object.freeze(["titel", "Josan-Assistent: Meldung senden", "Wily: Meldung senden"]),
      Object.freeze(["titel", "Josan-Assistent: Person auf Schicht einplanen", "Wily: Person auf Schicht einplanen"]),
    ]),
  }),
]);

/** Une ligne du catalogue du code avec les noms que les migrations posées avant le changement portaient. */
export const mitAltemNamen = (z) => { const o = { ...z }; for (const d of DELTAS_1218) for (const [feld, alt, neu] of d.namen || []) if (o[feld] === neu) o[feld] = alt; return o; };

/** Le texte de 20261216300000 tel qu'il serait avec les renvois des deltas (comparaison au générateur). */
export function signalePlanNachDeltas(sql) {
  let t = sql;
  for (const d of DELTAS_1218) for (const [alt, neu] of d.renvois) t = t.split(`'${alt}'`).join(`'${neu}'`);
  return t;
}

/** Le catalogue tel que les migrations GÉNÉRÉES l'ont posé (400000, 201400) : le catalogue du code + les lignes qu'un delta
 *  a retirées depuis, à leur place, moins les lignes qu'un delta a AJOUTÉES depuis (dazu). → { zeilen, ablaeufeDazu } */
export function katalogGepostet(code) {
  const out = code.map(mitAltemNamen); let ablaeufeDazu = 0;
  for (const d of DELTAS_1218) for (const z of d.zeilen || []) {
    const i = out.findIndex((r) => `${r.ablauf_id}#${r.nr}` === z.nach);
    if (i < 0) throw new Error(`deltas-1218 : ancre ${z.nach} absente du catalogue du code`);
    out.splice(i + 1, 0, { ...z.zeile, auch: [...z.zeile.auch] });
    if (z.ablaufGanz) ablaeufeDazu += 1;
  }
  // AJOUTS (« dazu ») : le code a ces lignes, 20261216400000 (posée) ne les a pas — elles ne sont pas dans le fichier posé
  for (const d of DELTAS_1218) for (const z of d.dazu || []) {
    const i = out.findIndex((r) => r.ablauf_id === z.zeile.ablauf_id && r.nr === z.zeile.nr);
    if (i < 0) throw new Error(`deltas-1218 : ajout ${z.zeile.ablauf_id}#${z.zeile.nr} absent du catalogue du code`);
    out.splice(i, 1);
    if (z.ablaufGanz) ablaeufeDazu -= 1;
  }
  return { zeilen: out, ablaeufeDazu };
}
