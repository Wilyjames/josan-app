// ============================================================
//  LAUF 4 · LA TABLE `--banc-anker` QUE K9 ATTEND (concept §4.2).
//
//  CE QU'ELLE EST. `{ "<jour>|<profil>|<écran>": [ancres] }` : le balisage
//  que le banc a RÉELLEMENT rendu, pour que `ankerGegenBanc`
//  (ecran/schritte.mjs:374) confronte les ancres d'un geste avant le premier
//  clic, au lieu de les croire.
//
//  CE QU'ELLE N'EST PAS, ET IL FAUT LE LIRE AVANT DE S'EN SERVIR. Le banc ne
//  rend que QUATRE écrans en balisage statique (`GERENDERTE_SCHIRME`), et
//  sur les 4 038 gestes qui portent un écran de recette, répartis sur 113
//  écrans distincts, un seul de ces quatre est nommé par une recette :
//  « plan », 266 gestes — soit 6,6 %. « buero », « bestaetigung » et
//  « vorschuss » ne sont nommés par AUCUNE recette : le banc sait les rendre,
//  personne ne les joue.
//
//  CELA NE REND LA TABLE NI FAUSSE NI DANGEREUSE, parce que son lecteur est
//  bâti pour l'incomplétude : une clef absente rend `{ geprueft: false,
//  grund: "le banc n'a pas rendu <clef>" }` — jamais une ancre déclarée
//  absente. Ce qui serait dangereux, c'est de livrer la table SANS dire ce
//  qu'elle couvre : 6,6 % qu'on lirait comme une couverture.
//
//  Usage (jamais au passage ordinaire des bancs) :
//    K2_ANKER=1 npx vitest run src/__tests__/lauf4/banc-ankertabelle.test.js
// ============================================================
import { describe, it, expect, vi } from "vitest";
import process from "node:process";
import { existsSync, writeFileSync, mkdtempSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { liesDrehbuch, DREHBUCH_DIR } from "../../../scripts/v10/lauf4/geste-schema.mjs";
import { zustandSetzen } from "../../../scripts/v10/lauf4/banc/sandkasten.mjs";
import { schnappschussDatei, schnappschussLesen, veilleVon } from "../../../scripts/v10/lauf4/banc/spieler.mjs";
import { schirmRendern, alleAnker, GERENDERTE_SCHIRME } from "../../../scripts/v10/lauf4/banc/schirme.mjs";
import { einsatzFinden } from "../../../scripts/v10/lauf4/banc/aufrufer.mjs";
import { LAUF4_DIR } from "../../../scripts/v10/lauf4/vergleich.mjs";

const AN = process.env.K2_ANKER === "1";
// I155f (règle C2 : « skipped » n'est pas vert) : le banc JOUE toujours. Sans K2_ANKER=1, il écrit dans un dossier temporaire —
// jamais dans l'arbre qu'il mesure (la raison de la garde, BUGS-947 R1-3) ; avec K2_ANKER=1, dans LAUF-4/ comme avant.
const SORTIE = join(AN ? LAUF4_DIR : mkdtempSync(join(tmpdir(), "banc-anker-")), "BANC-ANKER.json");

const schirmVon = (g) => (g.rezept && g.rezept.schirm) || (g.ecran && g.ecran.schirm) || null;

// ------------------------------------------------------------
//  LA COLLISION DE NOM, ET POURQUOI CE BANC REFUSE « plan » (15.10.2026)
// ------------------------------------------------------------
//  `GERENDERTE_SCHIRME` porte la clef « plan », et le Drehbuch porte un
//  écran de recette nommé « plan ». CE NE SONT PAS LE MÊME ÉCRAN.
//   · chez le banc, « plan » rend `SchichtBestaetigung` — la pièce que le
//     MITARBEITER voit sous sa carte (schirme.mjs:90) ;
//   · dans le Drehbuch, l'écran « plan » est le Wochenplan de
//     l'EINSATZLEITUNG : ses 266 gestes sont des `planungRepository.*` joués
//     par le profil `einsatzleiter`, et le banc dit lui-même que le
//     Wochenplan (`WochenboardGrid`, App.jsx:6402) N'EST PAS EXPORTÉ, donc
//     NON RENDU.
//
//  CE QUE COÛTERAIT DE NE PAS LE VOIR : la table dirait
//  « 2026-11-26|einsatzleiter|plan: [ancres de SchichtBestaetigung] », et
//  `ankerGegenBanc` déclarerait ABSENTES toutes les ancres du Wochenplan —
//  266 gestes accusés par une comparaison entre deux écrans différents.
//  C'est exactement la famille de fausses accusations que ce lot a passé la
//  nuit à défaire, et elle serait partie de MA table.
//
//  La règle est donc : un écran n'entre dans la table que si l'identité
//  entre la clef du banc et l'écran du Drehbuch est ÉTABLIE. Tant qu'elle ne
//  l'est pas, la clef manque — et un lecteur bâti pour l'incomplétude rend
//  « le banc n'a pas rendu <clef> », jamais une ancre absente.
const IDENTITE_ETABLIE = new Set([]);

describe("LAUF 4 · la table du balisage du banc", () => {
  it("rend les écrans que le banc sait rendre, jour par jour", async () => {
    vi.useFakeTimers({ now: new Date(2026, 10, 25, 6), toFake: ["Date"] });
    const { gesten } = liesDrehbuch(DREHBUCH_DIR);
    const jours = [...new Set(gesten.map((g) => g.tag))].filter(Boolean).sort();
    const table = {};
    const rapport = { rendus: 0, sansInstantane: 0, sansSchicht: 0, nonRendus: {}, identiteNonEtablie: {} };
    for (const tag of jours) {
      // LE MONDE DU JOUR EST CELUI DE LA VEILLE, comme le coureur le prend :
      // l'instantané d'un jour est son état de FIN, pas son état de départ.
      const veille = veilleVon(tag);
      let datei = schnappschussDatei(LAUF4_DIR, veille);
      if (!existsSync(datei)) datei = schnappschussDatei(LAUF4_DIR, tag);
      if (!existsSync(datei)) { rapport.sansInstantane++; continue; }
      await zustandSetzen(schnappschussLesen(datei).zustand);
      const dujour = gesten.filter((g) => g.tag === tag);
      const paare = new Map();
      for (const g of dujour) {
        const s = schirmVon(g);
        const profil = g.akteur && g.akteur.profil;
        if (!s || !profil) continue;
        if (!GERENDERTE_SCHIRME.includes(s)) { rapport.nonRendus[s] = (rapport.nonRendus[s] || 0) + 1; continue; }
        if (!IDENTITE_ETABLIE.has(s)) { rapport.identiteNonEtablie[s] = (rapport.identiteNonEtablie[s] || 0) + 1; continue; }
        if (!paare.has(`${profil}|${s}`)) paare.set(`${profil}|${s}`, g);
      }
      for (const [paar, g] of paare) {
        const [profil, s] = paar.split("|");
        // Le même `ziel` que le banc bâtit pour ce balisage (leser.mjs:1326).
        let ziel = { e: null, status: null, maId: (g.eingabe && g.eingabe.maId) || null };
        if (s === "plan" || s === "bestaetigung") {
          const e = await einsatzFinden({ maId: ziel.maId, baustelle: g.eingabe && g.eingabe.baustelle,
            datum: g.eingabe && (g.eingabe.datum || g.eingabe.tag), schicht: g.eingabe && g.eingabe.schicht });
          if (e && e.monde) { rapport.sansSchicht++; continue; }
          ziel = { ...ziel, e: (e && (e.einsatz || e.e)) || e || null };
        }
        const r = await schirmRendern(s, ziel);
        if (!r.gerendert) { rapport.sansSchicht++; continue; }
        table[`${tag}|${profil}|${s}`] = alleAnker(r.html);
        rapport.rendus++;
      }
    }
    writeFileSync(SORTIE, `${JSON.stringify(table, null, 1)}\n`);
    writeFileSync(`${SORTIE.replace(/\.json$/, "")}-RAPPORT.json`, `${JSON.stringify(rapport, null, 1)}\n`);
    // Le banc rend ce qu'il sait rendre ; ce qu'il ne rend pas est compté, pas tu.
    // Le banc rend ce qu'il sait rendre ET ce dont l'identité est établie ;
    // tout le reste est COMPTÉ dans le rapport, jamais tu, jamais deviné.
    expect(Object.keys(rapport.nonRendus).length + Object.keys(rapport.identiteNonEtablie).length)
      .toBeGreaterThan(0);
    // ce qui est écrit se relit (table + rapport), à l'endroit du mode
    expect(JSON.parse(readFileSync(SORTIE, "utf8"))).toEqual(table);
    expect(SORTIE.startsWith(LAUF4_DIR)).toBe(AN);
  }, 900000);
});

// ============================================================
//  16.10.2026 · BUGS-947 · R1-3 — UN BANC GARDE PAR UNE VARIABLE D'ENVIRONNEMENT
//  DOIT DIRE QU'IL A ETE SAUTE, ET DIRE COMMENT ON LE JOUE.
//
//  `describe.skipIf(...)` saute proprement, et vitest compte les clauses
//  sautees — mais un lecteur du resume d'une suite de 680 fichiers lit
//  « vert » et ne voit nulle part que CE banc-la n'a rien mesure. La clause
//  ci-dessous tourne TOUJOURS : elle nomme la variable, elle nomme la
//  commande, et elle verifie que l'etat du depot est coherent avec le mode
//  dans lequel on se trouve. Un saut cesse d'etre un silence.
//
//  POURQUOI CES BANCS SONT GARDES, et c'est legitime : ils ECRIVENT dans
//  l'arbre qu'ils mesurent. Ils ne doivent donc jamais partir avec la suite.
// ============================================================
describe("LAUF 4 · la table du balisage · ce que ce banc n'a PAS joué", () => {
  it("la table est gardée par K2_ANKER, et le banc dit s'il a joué", () => {
    if (!AN) {
      // Pour la jouer :
      //   K2_ANKER=1 npx vitest run src/__tests__/lauf4/banc-ankertabelle.test.js
      // Elle ECRIT BANC-ANKER.json : elle ne part jamais avec la suite.
      expect(process.env.K2_ANKER === undefined || process.env.K2_ANKER !== "1",
        "K2_ANKER vaut 1 et la table n'a pourtant pas joue").toBe(true);
      expect(existsSync(DREHBUCH_DIR), "le drehbuch que cette table baliserait n'existe pas").toBe(true);
      return;
    }
    expect(existsSync(SORTIE), "la table a joue sans ecrire BANC-ANKER.json").toBe(true);
  });
});
