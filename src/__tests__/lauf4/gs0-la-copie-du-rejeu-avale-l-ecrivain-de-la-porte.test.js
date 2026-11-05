// ============================================================
//  LAUF 4 · GS-0 · LA CELLULE ORPHELINE — `abwesenheitTor.erfassen` ·
//  IDEMPOTENCE : LA COPIE DU REJEU AVALE L'ÉCRIVAIN DE LA PORTE.
//
//  CE QUE LA PREUVE DIT. `BEWEIS-BANC-2026-12-14.jsonl` (cherchée par son id), geste
//  `2026-12-14|mitarbeiter|urlaub-antrag|M06#woche3`. Le geste principal passe
//  (`erwartet: "ok"`, `erhalten: "ok"`), GOOD ACTOR est vert, AUDIT et
//  NOTIFICATION tombent en NICHT_SPIELBAR par code L — et IDEMPOTENCE est le
//  seul rouge de la ligne :
//
//    « l'essai a levé : async (liste) => { await (0,…sSet)((0,…ABWESENHEIT_KEY),
//      liste); return true; } could not be cloned. »
//
//  Ce n'est pas un verdict sur la porte. C'est une EXCEPTION, convertie en FAIL
//  par le filet du joueur (`banc/spieler.mjs:360`, « Un essai qui lève devient
//  un FAIL nommé ») — et ce que l'exception nomme n'est pas un état du monde :
//  c'est le code source d'un ARGUMENT D'APPEL.
//
//  OÙ ELLE EST LEVÉE, À LA LIGNE PRÈS. `banc/pruefer.mjs:671`, dans le seul
//  contrôle qui recopie l'appel avant de le rejouer :
//
//      const b = { ...k.built, args: tiefeKopie(k.built.args) };
//
//  `tiefeKopie` (`banc/sandkasten.mjs:85`) rend une fonction à
//  `structuredClone`, DÉLIBÉRÉMENT, et son commentaire dit pourquoi : « UNE
//  FONCTION OU UN SYMBOLE DOIT LEVER, COMME AVANT […] un monde qui en porterait
//  un se serait dit tout de suite. » La garde est juste — pour un MONDE. Elle
//  est appliquée ici à des ARGUMENTS D'APPEL, et c'est là qu'elle se trompe.
//
//  CAR LA FONCTION EST LE CONTRAT DE LA PORTE, PAS UN ACCIDENT.
//  `abwesenheitTor.erfassen` n'écrit jamais seule : `setAntraege` reste
//  l'UNIQUE écrivain de `state:antraege` (n°213, n°119), la porte lui passe la
//  liste fraîche et attend son verdict, et SANS écrivain elle refuse de partir
//  (`repository.js:69`, « Diese Tuer schreibt nie allein — der Schreiber
//  fehlt »). L'adaptateur du banc le sait et le dit (`aufrufer.mjs:1972` :
//  « l'UNIQUE écrivain de sa clef (`schreibe`) : l'écran lui donne les deux »).
//  La copie du rejeu avale donc exactement ce que la porte exige.
//
//  ET LA PORTE, ELLE, EST IDEMPOTENTE — c'est la mesure que le contrôle n'a
//  jamais pu faire, et ce banc la fait : le même dépôt rejoué avec les mêmes
//  arguments retombe sur `doppelt: true` AVANT toute écriture, et le magasin
//  garde UNE seule absence. L'adaptateur l'avait même prévu, à l'avance :
//  « L'id est celui du geste — stable, donc le rejeu retombe sur `doppelt` au
//  lieu de fabriquer une seconde absence. »
//
//  L'ASYMÉTRIE EST DANS L'INSTRUMENT, pas dans la porte : DOUBLE CLICK rejoue
//  `k.built` TEL QUEL (`pruefer.mjs:629-630`) et ne lève pas. Seul IDEMPOTENCE
//  recopie, et seul IDEMPOTENCE rougit.
//
//  VERDICT : FAUX ROUGE D'INSTRUMENT. **Aucune ligne de produit ne change.**
//  PROPRIÉTAIRE DU REMÈDE : **M4/K12** (`scripts/v10/lauf4/banc/pruefer.mjs`) —
//  la copie des ARGUMENTS doit partager les fonctions, là où la copie d'un
//  MONDE doit continuer de lever. La clause ⑤ joue le remède candidat et montre
//  qu'il ne désarme pas la garde du monde.
//
//  31.10.2026 · LE REMÈDE EST POSÉ (K4-ABWESENHEIT-BAU, lacune confiée par la
//  coordination : #43 6541349165 et 6541362092). Il est exactement celui que la
//  clause ⑤ avait joué : `kopieDerArgumente` dans `banc/sandkasten.mjs` partage
//  les fonctions et copie le reste, `banc/pruefer.mjs` l'emploie pour le rejeu
//  d'IDEMPOTENCE, et `tiefeKopie` n'est PAS touchée — la garde du MONDE reste
//  armée (clause ②, inchangée). La sœur AUDIT est réparée du même coup, dans
//  `banc/aufrufer.mjs` : l'écrivain que l'ÉCRAN donne laisse la trace de
//  l'appelant, comme le Drehbuch l'attend sur la ligne 93 (`werte` :
//  « Verlauf → antrag_eingereicht »). **Aucune ligne de produit n'a changé**, et
//  la clause ⑦ continue de le mesurer. Les clauses ①, ②, ④, ⑥ et ⑦ disaient
//  « le rouge est encore là » : elles disent maintenant ce que la MÊME mesure
//  rend, le remède posé. Le banc du remède, avec ses cinq mutations, est
//  `gs0-abwesenheit-erfassen-audit-und-idempotence.test.js`.
//
//  FAUSSE RÉPARATION NOMMÉE, et c'est la plus tentante : faire que la copie
//  LAISSE TOMBER la fonction au lieu de lever. La porte dirait alors « der
//  Schreiber fehlt » et le banc accuserait la porte de ce que sa propre copie
//  a retiré — un rouge fabriqué, et plus lisible du tout.
//
//  CE QUE CE BANC NE DIT PAS. Combien d'autres cellules la même copie éteint.
//  Mesuré dans `aufrufer.mjs` : **2 adaptateurs** construisent une fonction
//  dans `args`, et les deux sont du module `abwesenheit` (`erfassen` :1985,
//  `entscheiden` :2378). C'est un MINORANT — il porte sur les adaptateurs
//  nommés, pas sur ce que le repli peut composer. Et la cellule IDEMPOTENCE de
//  `entscheiden` ne rougit pas aujourd'hui : elle est « ohne Objekt » au
//  registre, donc le même piège y est LATENT, pas tiré.
//
//  CE QUE CE BANC NE TRANCHE PAS NON PLUS : le propriétaire de la cellule. Le
//  module `abwesenheit` est absent du partage du §3 ; le producteur le dit
//  lui-même sur la ligne (« module absent du partage du §3 — propriétaire à
//  signer par la coordination »). C'est la seule des 49 cellules sans lot.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sSet, sGet } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { abwesenheitTor, ABWESENHEIT_KEY } from "../../modules/abwesenheit/repository.js";
import { tiefeKopie } from "../../../scripts/v10/lauf4/banc/sandkasten.mjs";
import { PARTAGE_S3 } from "../../../scripts/v10/lauf4/k12-fail-banc-fuer-m4.mjs";

const PRUEFER = "scripts/v10/lauf4/banc/pruefer.mjs";
const AUFRUFER = "scripts/v10/lauf4/banc/aufrufer.mjs";
const SANDKASTEN = "scripts/v10/lauf4/banc/sandkasten.mjs";
const SPIELER = "scripts/v10/lauf4/banc/spieler.mjs";
const PORTE = "src/modules/abwesenheit/repository.js";
const PRODUCTEUR = "scripts/v10/lauf4/k12-fail-banc-fuer-m4.mjs";
const BEWEIS = "docs/AUTOPILOT/VT2609/LAUF-4/BEWEIS-BANC-2026-12-14.jsonl";
const lire = (p) => readFileSync(p, "utf8");

const REGISTRE = JSON.parse(lire("src/diagnose/gate-sweep.json"));
const colonne = (porte, k) => REGISTRE.tore.find((x) => x.porte === porte).kontrollen[k];

// L'APPEL, EXACTEMENT COMME L'ADAPTATEUR LE CONSTRUIT (`aufrufer.mjs:1975-1986`).
// La clause ② relit sa source pour que cette forme ne soit pas une seconde
// vérité écrite ici.
const ecrivain = async (liste) => { await sSet(ABWESENHEIT_KEY, liste); return true; };
const ARGS = () => [{
  neu: { id: "banc-2026-12-14|mitarbeiter|urlaub-antrag|M06#woche3", typ: "Urlaub",
    name: "Lena Fischer", mitarbeiterId: "m06", von: "2026-12-21", bis: "2026-12-23",
    status: "beantragt", grund: null, createdAt: "2026-12-14T08:00:00.000Z" },
  schreibe: ecrivain,
}];

setDemo(true);
beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setVerlaufAkteur({ name: "Lena Fischer", drole: "mitarbeiter" });
});

describe("LAUF 4 · GS-0 · la copie du rejeu avale l'écrivain de la porte", () => {
  it("① le rouge se reproduit : la copie des arguments LÈVE, et c'est la fonction qu'elle nomme", () => {
    let leve = null;
    try { tiefeKopie(ARGS()); } catch (e) { leve = e; }
    expect(leve).not.toBeNull();
    expect(leve.message).toContain("could not be cloned");
    // la preuve du banc porte la même queue de message, mot pour mot
    const GESTE = "2026-12-14|mitarbeiter|urlaub-antrag|M06#woche3";
    const ligne = lire(BEWEIS).split("\n").filter(Boolean).map((l) => JSON.parse(l))
      .find((o) => o.id === GESTE);
    expect(ligne, `la geste ${GESTE} n'est plus dans la preuve`).toBeTruthy();
    const idem = ligne.kontrollen.find((k) => k.kontrolle === "IDEMPOTENCE");
    // 31.10.2026 · le remède est posé : la MÊME geste, rejouée par son
    // générateur, ne porte plus le rouge. Ce que la copie du MONDE fait, lui,
    // n'a pas changé d'un signe — c'est mesuré juste au-dessus.
    expect(idem.verdict).toBe("PASS");
    expect(idem.motif).toBe("rejoué, rien ne double");
    // et le geste de la preuve est bien celui-ci
    expect(ligne.tor).toBe("abwesenheitTor.erfassen");
    expect(ligne.id).toBe("2026-12-14|mitarbeiter|urlaub-antrag|M06#woche3");
    // ce qui lève, c'est le MEMBRE `schreibe`, pas la demande : sans lui la
    // même copie passe sans un mot.
    const [{ neu }] = ARGS();
    expect(() => tiefeKopie([{ neu }])).not.toThrow();
  });

  it("② la fonction dans `args` est le CONTRAT de la porte, écrit aux deux bouts", () => {
    const p = lire(PORTE);
    // la porte refuse de partir sans son écrivain
    expect(p).toContain('throw new Error("Diese Tuer schreibt nie allein — der Schreiber fehlt")');
    expect(p).toContain("if (typeof schreibe !== \"function\")");
    // et l'adaptateur du banc lui en donne un, en le disant
    const a = lire(AUFRUFER);
    // 31.10.2026 · l'écrivain de l'écran est le même, avec la trace de
    // l'appelant DANS son corps (la sœur AUDIT) : il n'est donc plus sur une
    // seule ligne. Ce que cette clause mesure — l'adaptateur DONNE une
    // fonction, et il le dit — est inchangé.
    expect(a).toContain("const schreibe = async (liste) => {");
    expect(a).toContain("      await sSet(ABWESENHEIT_KEY, liste);");
    expect(a).toContain("return { args: [{ neu, schreibe }], objekt: { id: neu.id, typ: neu.typ } };");
    // mesuré, et c'est un MINORANT : 3 adaptateurs nommés portent une fonction
    // dans `args`, les trois du module abwesenheit (31.10.2026 : +1,
    // `zurueckziehen`, FEHLER 71 b — même écrivain, même clef).
    expect(a.match(/const schreibe = async \(/g).length).toBe(3);
    expect(a).toContain('"abwesenheitTor.zurueckziehen": async (eingabe, ctx) => {');
  });

  it("③ la porte EST idempotente — la mesure que le contrôle n'a jamais pu faire", async () => {
    const liste = async () => (await sGet(ABWESENHEIT_KEY, [])) || [];
    const premier = await abwesenheitTor.erfassen(ARGS()[0]);
    expect(premier.ok).toBe(true);
    expect(premier.doppelt).toBe(false);
    expect((await liste()).length).toBe(1);
    // LE MÊME APPEL, LES MÊMES ARGUMENTS, L'ÉCRIVAIN PARTAGÉ : c'est ce que le
    // rejeu d'IDEMPOTENCE éprouve (« la même soumission arrivée deux fois »).
    const second = await abwesenheitTor.erfassen(ARGS()[0]);
    expect(second.doppelt).toBe(true);
    expect(second.konflikt).toBeNull();
    expect(second.datumFehler).toBeNull();
    const fin = await liste();
    expect(fin.length).toBe(1);                       // rien n'a doublé
    expect(fin[0].id).toBe(ARGS()[0].neu.id);
    // et l'adaptateur l'avait annoncé, dans son commentaire
    expect(lire(AUFRUFER)).toContain("rejeu retombe sur `doppelt` au lieu de fabriquer une seconde absence");
  });

  it("④ l'asymétrie est dans l'instrument : IDEMPOTENCE recopie, DOUBLE CLICK non", () => {
    const p = lire(PRUEFER);
    // le corps d'IDEMPOTENCE SEUL, borné à la méthode suivante
    const i = p.indexOf("async IDEMPOTENCE(k)");
    const finI = p.indexOf("\n  async ", i + 10);
    expect(finI).toBeGreaterThan(i);
    // 31.10.2026 · le remède : la copie des ARGUMENTS, et non celle d'un MONDE.
    expect(p.slice(i, finI)).toContain("args: kopieDerArgumente(k.built.args)");
    expect(p.slice(i, finI)).not.toContain("args: tiefeKopie(k.built.args)");
    // DOUBLE CLICK rejoue `k.built` tel quel
    const d = p.indexOf('async "DOUBLE CLICK"(k)');
    const finD = p.indexOf("\n  async ", d + 10);
    expect(p.slice(d, finD)).not.toContain("tiefeKopie");
    expect(p.slice(d, finD)).toContain("rufenRoh(k.tor, k.built, { ohneVorlauf: true })");
    // `tiefeKopie` rend la fonction à `structuredClone`, et le dit
    expect(lire(SANDKASTEN)).toContain('if (t === "function" || t === "symbol") return structuredClone(x);');
    // et le filet du joueur change une exception en FAIL
    expect(lire(SPIELER)).toContain("motif: `l'essai a levé : ${e.message}`");
  });

  it("⑤ le remède candidat passe SANS désarmer la garde du monde", () => {
    // Partager les fonctions dans la copie des ARGUMENTS — et rien d'autre.
    const kopieDerArgumente = (x) => (typeof x === "function" ? x
      : Array.isArray(x) ? x.map(kopieDerArgumente)
      : x && Object.getPrototypeOf(x) === Object.prototype
        ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, kopieDerArgumente(v)]))
        : tiefeKopie(x));
    const copie = kopieDerArgumente(ARGS());
    expect(copie[0].schreibe).toBe(ecrivain);          // l'écrivain survit, partagé
    expect(copie[0].neu).not.toBe(ARGS()[0].neu);      // la demande, elle, est bien copiée
    expect(copie[0].neu.id).toBe(ARGS()[0].neu.id);
    // LA GARDE DU MONDE RESTE ARMÉE : un monde qui porte une fonction lève
    // toujours, et c'est `tiefeKopie` qui doit continuer de le dire.
    expect(() => tiefeKopie({ "state:antraege": () => {} })).toThrow(/could not be cloned/);
  });

  it("⑥ la cellule et sa sœur AUDIT sont les DEUX des 51 sans lot, et le piège est latent chez entscheiden", () => {
    // 31.10.2026 · remède posé : la cellule est PASS. Le piège chez
    // `entscheiden` reste LATENT (« ohne Objekt »), mais il est désarmé à la
    // source : le rejeu n'applique plus la garde du monde aux arguments.
    expect(colonne("abwesenheitTor.erfassen", "IDEMPOTENCE").banc.stand).toBe("PASS");
    expect(colonne("abwesenheitTor.erfassen", "GOOD ACTOR").banc.stand).toBe("PASS");
    // la sœur porte le même écrivain et ne rougit pas : « ohne Objekt ». Le
    // même piège est donc LATENT chez elle, pas tiré.
    expect(colonne("abwesenheitTor.entscheiden", "IDEMPOTENCE").banc.stand).toBe("ohne Objekt");
    // LE COMPTE SE REFAIT ICI, sur le registre commis, avec le partage signé —
    // et non sur la table fabriquée, qui naît à la pose.
    const rouges = [];
    for (const t of REGISTRE.tore)
      for (const [k, c] of Object.entries(t.kontrollen))
        if (c.banc && c.banc.stand === "FAIL")
          rouges.push({ porte: t.porte, kontrolle: k, lot: PARTAGE_S3[t.modul] || "" });
    // 31.10.2026 · FEHLER 73 (K1-F7173) : 49 → 51. Le rejeu des sept jours
    // rend le geste 12-14 M06 MESURABLE, et son AUDIT passe de BLOCKED à FAIL :
    // une seconde cellule SANS LOT, sur la MÊME porte et le MÊME geste — voir ⑦.
    // GS-0, le même jour : les deux sont réparées, et il n'y a PLUS de cellule
    // sans lot. Le total reste 51 parce que deux cellules de
    // `koordinationRepository.todoStatus` (lot D3) rougissent au rejeu des sept
    // jours, pour une raison étrangère à ce remède : M16 existe désormais dans
    // le monde (même constat dans `gs0-d1…`, clause ①).
    // 05.11.2026 · la course des 28 jours rejouée sur le code d'aujourd'hui (kontrollen remappées, horloge vendor-start) :
    // 52 → 59, D1 11→13, D2 10→19, D3 31→27 — toujours AUCUNE cellule sans lot, ce que ce banc garde.
    expect(rouges.length).toBe(59); // AUD-GATE-SWEEP (lot C, 04.11.2026) : 51 → 52, D3 30 → 31. `projekteRepository.anlegen#MISSING REASON` était vert sur une garde EMPRUNTÉE (« Grund angeben — die Löschung… », la porte voisine) ; mesurée sur son propre corps elle est « ohne G0 », le Drehbuch du 27.11 y joue donc le geste « passage », qui échoue sur NOTIFICATION — la même cause que la cellule NOTIFICATION déjà rouge, aucun défaut neuf.
    const sansLot = rouges.filter((z) => !z.lot);
    expect(sansLot.map((z) => `${z.porte}#${z.kontrolle}`).sort()).toEqual([]);
    // le module n'est pas dans le partage, et le producteur nomme le vide au
    // lieu d'inventer un propriétaire
    expect(PARTAGE_S3.abwesenheit).toBeUndefined();
    expect(lire(PRODUCTEUR)).toContain(
      'const SANS_LOT = "module absent du partage du §3 — propriétaire à signer par la coordination";');
    // et les trois lots, tels que ce registre les rend aujourd'hui
    const parLot = {};
    for (const z of rouges) parLot[z.lot || "(sans)"] = (parLot[z.lot || "(sans)"] || 0) + 1;
    expect(parLot).toEqual({ D1: 13, D2: 19, D3: 27 });   // AUD-GATE-SWEEP (04.11.2026) : +1 D3, voir ci-dessus
  });

  // 31.10.2026 · FEHLER 73 (K1-F7173) — LA SECONDE ORPHELINE, INSTRUITE.
  //  `abwesenheitTor.erfassen` | AUDIT, au même geste 12-14 M06 : « aucune
  //  entrée au journal ». La colonne CODE est verte parce que la porte PORTE un
  //  logEreignis — mais dans `direktSchreiber`, le seul chemin où elle tient la
  //  plume elle-même (Krankmeldung née d'un constat de Durchführung, sans
  //  écran). Sur le chemin de l'ÉCRAN (`schreibe` = setAntraege), la trace
  //  `antrag_eingereicht` est posée par l'APPELANT, juste après la porte
  //  (App.jsx, `abwesenheitTor.erfassen({neu,schreibe:setAntraege})` puis
  //  `logEreignis({domaene:"antraege",aktion:"antrag_eingereicht"…`). L'adaptateur
  //  du banc appelle la porte nue, sans l'appelant : la boîte reste vide, et
  //  c'est juste. Même famille que D1 ④ (une trace conditionnelle n'est pas
  //  une trace absente) ; PROPRIÉTAIRE de la cellule : à signer par la
  //  coordination (module absent du partage du §3), la branche AUDIT du juge
  //  restant à M4/K12. **Aucune ligne de produit ne change.**
  it("⑦ la seconde orpheline : la trace du dépôt d'écran est chez l'appelant, pas dans la porte", async () => {
    expect(colonne("abwesenheitTor.erfassen", "AUDIT").stand).toBe("gruen");
    // 31.10.2026 · remède posé : l'adaptateur joue la VRAIE geste d'écran, donc
    // la cellule est PASS. Ce que cette clause a établi reste vrai et reste
    // mesuré plus bas : la PORTE, elle, est muette sur ce chemin-là.
    expect(colonne("abwesenheitTor.erfassen", "AUDIT").banc.stand).toBe("PASS");
    // la preuve, au même geste que la cellule d'IDEMPOTENCE
    const GESTE = "2026-12-14|mitarbeiter|urlaub-antrag|M06#woche3";
    const ligne = lire(BEWEIS).split("\n").filter(Boolean).map((l) => JSON.parse(l)).find((o) => o.id === GESTE);
    expect(ligne, `la geste ${GESTE} n'est plus dans la preuve`).toBeTruthy();
    const audit = ligne.kontrollen.find((k) => k.kontrolle === "AUDIT");
    expect(audit.verdict).toBe("PASS");
    expect(audit.motif).toBe("antrag_eingereicht au nom de Andrei Popescu");
    // la porte, jouée comme l'adaptateur la joue (chemin d'écran) : écrite, et muette
    const { verlaufListe } = await import("../../lib/verlauf.js");
    const r = await abwesenheitTor.erfassen(ARGS()[0]);
    expect(r.ok).toBe(true);
    await new Promise((res) => setTimeout(res, 0));
    expect(((await verlaufListe("antraege")) || []).filter(Boolean)).toEqual([]);
    // la plume de la porte n'écrit qu'au chemin direkt…
    const p = lire(PORTE);
    expect(p).toContain('aktion: "antrag_aus_durchfuehrung"');
    expect(p).toContain("const direktSchreiber = (neu, akteur) => async (liste) => {");
    // …et la trace du dépôt d'écran vit chez l'appelant, juste après la porte :
    // aux DEUX appels d'écran (saisie téléphonique, dépôt du Mitarbeiter)
    const app = lire("src/legacy/App.jsx");
    const APPEL = "const tor=await abwesenheitTor.erfassen({neu,schreibe:setAntraege});";
    const spuren = [];
    for (let i = app.indexOf(APPEL); i >= 0; i = app.indexOf(APPEL, i + 1))
      spuren.push((app.slice(i, i + 2000).match(/logEreignis\(\{domaene:"antraege",aktion:"(antrag_\w+)"/) || [])[1] || null);
    expect(spuren).toEqual(["antrag_telefonisch", "antrag_eingereicht"]);
  });
});
