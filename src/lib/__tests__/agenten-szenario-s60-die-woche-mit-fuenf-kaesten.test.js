// ============================================================
//  S60 (05.09.2026) — LA SEMAINE À CINQ CASES TUAIT TOUTE L'APPLICATION.
//
//  MESURÉ À L'ÉCRAN, pas déduit du code. Trois mesureurs, un seul message :
//    · S60 — Teamleiter ouvre PLANUNG > Baustellen-Postfach :
//        `TypeError: Cannot read properties of undefined (reading 'uhrzeit')`.
//        À partir de cet instant, plus un seul groupe de menu, plus de
//        « Profil wechseln » : treize lectures suivantes tombent en cascade
//        pour cette UNE cause, l'app est morte jusqu'au rechargement.
//    · S07 et S08 — la saisie des noms dans le Kasten lève le même message,
//        et l'écriture ne persiste pas.
//
//  POURQUOI L'APP ENTIÈRE ET PAS SEULEMENT L'ÉCRAN : les écrans chargés à la
//  demande sont protégés (`faul()` → `Grenze`, FaulerBildschirm.jsx). Mais le
//  SHELL, lui, ne l'est pas — et c'est le shell (Cockpit) qui appelle
//  `blockDays(week)` à chaque rendu. Une exception née là démonte la racine.
//
//  LA CAUSE : `emptyBlock()` PROMET sept cases par bloc, et toute la maison
//  lit `b.days[d]` de 0 à 6 sans un mot. `unpackWeek` restituait exactement la
//  longueur STOCKÉE : un bloc écrit avec trois jours revenait avec trois
//  cases, et le premier lecteur qui atteignait le jeudi tombait.
//
//  Ce banc tient les deux bouts : la relecture rend SEPT cases (bretelle),
//  et `blockDays` ne tombe plus même si on lui donne une forme abîmée
//  (ceinture). Il garde aussi l'invariant « aller-retour sans perte ».
// ============================================================
import { describe, it, expect } from "vitest";
import {
  packWeek, unpackWeek, emptyBlock, blockDays, weekEinsaetze, leererTag,
} from "../woche.js";
import { istAbgeleiteteSid } from "../schichtId.js";

// La semaine TELLE QU'ELLE ÉTAIT EN STOCKAGE : un bloc dont `d` (les jours)
// et `t` (les titres) s'arrêtent au mercredi. C'est la forme qu'un semis, un
// import ancien ou une écriture hors repository laisse derrière lui.
const gekuerzteSpeicherWoche = () => ({
  tag: "14.09-20.09.26",
  monday: new Date(2026, 8, 14).toISOString(),
  blocks: [{
    a: "Lindenweg 4", rn: "R-KW38",
    t: ["P-KETTE-BAHNHOF-NORD", "P-KETTE-BAHNHOF-NORD", "P-KETTE-BAHNHOF-NORD"],
    d: [
      ["06:00 - 14:30", "DB InfraGO", "A-2026-4103", "", "", "", "Erfolgreich", "", "", "", "", "", ""],
      ["06:00 - 14:30", "DB InfraGO", "A-2026-4103", "", "", "", "", "JA", "", "", "", "", ""],
      ["06:00 - 14:30", "DB InfraGO", "A-2026-4103", "", "", "", "", "", "", "", "", "", ""],
    ],
    p: [[["100 SI", "P-MA-KOWALSKI", "", ""]]],
    m: [],
  }],
});

describe("S60 · la relecture rend la forme que la maison promet", () => {
  it("① un bloc stocké à trois jours revient avec SEPT cases de jour", () => {
    const w = unpackWeek(gekuerzteSpeicherWoche());
    expect(w.blocks[0].days).toHaveLength(7);
    expect(w.blocks[0].titles).toHaveLength(7);
  });

  it("② les trois jours stockés gardent leur contenu au mot près", () => {
    const w = unpackWeek(gekuerzteSpeicherWoche());
    expect(w.blocks[0].days[0].uhrzeit).toBe("06:00 - 14:30");
    expect(w.blocks[0].days[0].anr).toBe("A-2026-4103");
    expect(w.blocks[0].days[0].status).toBe("Erfolgreich");
    expect(w.blocks[0].days[1].kritisch).toBe("JA");
    expect(w.blocks[0].titles[2]).toBe("P-KETTE-BAHNHOF-NORD");
  });

  // 28.09.2026 · F1 — CETTE ASSERTION A ÉTÉ RÉÉCRITE, ET VOICI POURQUOI.
  //
  //  Elle comparait la case complétée à `leererTag()` tout entier. Depuis F1,
  //  `leererTag()` pose un identifiant de Schicht NEUF à chaque appel : deux
  //  appels ne sont plus égaux, et la comparaison mesurait l'égalité de deux
  //  identifiants tirés au hasard, jamais la règle.
  //
  //  LA RÈGLE QU'ELLE ÉPINGLE NE BOUGE PAS : une case ajoutée par la relecture
  //  est VIDE — aucune donnée inventée. On la mesure donc champ par champ, sur
  //  la forme promise moins l'identité. Et l'identité, elle, est mesurée juste
  //  après, POSITIVEMENT : elle existe, c'est le pont de migration (`s0-`)
  //  puisque le stockage n'en portait pas, et deux lectures de la même semaine
  //  stockée rendent le même — sans quoi les clés `tag|bi|d` ne se
  //  traduiraient pas pendant la bascule.
  it("③ les quatre cases ajoutées sont VIDES — la relecture n'invente rien", () => {
    const w = unpackWeek(gekuerzteSpeicherWoche());
    const w2 = unpackWeek(gekuerzteSpeicherWoche());
    const ohneSid = (D) => { const kopie = { ...D }; delete kopie.sid; return kopie; };
    for (const d of [3, 4, 5, 6]) {
      expect(ohneSid(w.blocks[0].days[d]), `jour ${d}`).toEqual(ohneSid(leererTag()));
      expect(w.blocks[0].titles[d]).toBe("");
      expect(istAbgeleiteteSid(w.blocks[0].days[d].sid), `jour ${d} : pont de migration`).toBe(true);
      expect(w2.blocks[0].days[d].sid, `jour ${d} : stable d'une lecture à l'autre`)
        .toBe(w.blocks[0].days[d].sid);
    }
    // …et aucun Einsatz fantôme n'apparaît. Le stockage ne portait qu'UNE
    // cellule de personne (le lundi) : les jours complétés n'engagent
    // personne, et les jours 1-2 non plus. Compléter la FORME n'invente pas
    // de travail — c'est tout l'objet de la correction.
    expect(weekEinsaetze(w).map((e) => e.tag)).toEqual([0]);
  });

  it("④ LE GESTE QUI TOMBAIT : lire b.days[d].uhrzeit de 0 à 6 (App.jsx setTitle)", () => {
    // Exactement la boucle de `setTitle`/`renderKasten` — sans garde, comme
    // dans l'écran. AVANT la correction : « Cannot read properties of
    // undefined (reading 'uhrzeit') » au jour 3.
    const b = unpackWeek(gekuerzteSpeicherWoche()).blocks[0];
    expect(() => {
      let n = 0;
      for (let d = 0; d < 7; d++) if (b.days[d].uhrzeit || b.days[d].kunde || b.days[d].anr) n++;
      return n;
    }).not.toThrow();
  });

  it("⑤ aller-retour sans perte : une semaine complète est restituée à l'identique", () => {
    const b = emptyBlock();
    b.titles[0] = "P-KETTE-BAHNHOF-NORD";
    b.days[0] = { ...b.days[0], uhrzeit: "06:00 - 14:30", kunde: "DB InfraGO", anr: "A-2026-4103" };
    b.pers = [{ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
    const w = { tag: "14.09-20.09.26", monday: new Date(2026, 8, 14).toISOString(), blocks: [b] };
    expect(unpackWeek(packWeek(w))).toEqual(w);
  });

  it("⑥ une case STOCKÉE au-delà du dimanche n'est jamais tronquée", () => {
    const x = gekuerzteSpeicherWoche();
    x.blocks[0].d = [...x.blocks[0].d, ...Array(5).fill(["", "", "", "", "", "", "", "", "", "", "", "", ""])];
    x.blocks[0].d.push(["23:00 - 23:59", "Rest", "A-REST", "", "", "", "", "", "", "", "", "", ""]);
    const w = unpackWeek(x);
    expect(w.blocks[0].days).toHaveLength(9);
    expect(w.blocks[0].days[8].kunde, "on complète, on ne coupe pas").toBe("Rest");
  });
});

describe("S60 · blockDays ne démonte plus le shell", () => {
  it("⑦ un bloc aux jours courts se lit au lieu de tomber", () => {
    // La forme abîmée telle qu'elle circulait AVANT la bretelle : trois cases.
    const b = { addr: "", rechnr: "", titles: ["P-KETTE-BAHNHOF-NORD"], pers: [], mat: [],
      days: [{ uhrzeit: "06:00 - 14:30", kunde: "DB InfraGO", anr: "A-2026-4103", kritisch: "JA" }] };
    const w = { tag: "14.09-20.09.26", monday: new Date(2026, 8, 14).toISOString(), blocks: [b] };
    let bd;
    expect(() => { bd = blockDays(w); }).not.toThrow();
    expect(bd).toHaveLength(1);
    expect(bd[0].name).toBe("P-KETTE-BAHNHOF-NORD");
    expect(bd[0].kritisch, "le drapeau que le Cockpit affiche").toBe(true);
  });

  it("⑧ blocks absent, bloc nul, days/titles manquants : aucun ne tue le rendu", () => {
    expect(() => blockDays({ tag: "x", monday: null })).not.toThrow();
    expect(blockDays({ tag: "x", monday: null })).toEqual([]);
    expect(() => blockDays({ tag: "x", monday: null, blocks: [null, {}] })).not.toThrow();
    expect(blockDays({ tag: "x", monday: null, blocks: [null, {}] })).toEqual([]);
  });

  it("⑨ un bloc sans titre garde le tiret cadratin, pas une exception", () => {
    const w = { tag: "x", monday: new Date(2026, 8, 14).toISOString(),
      blocks: [{ days: [{ uhrzeit: "06:00 - 14:30" }] }] };
    expect(blockDays(w)[0].name).toBe("—");
  });
});
