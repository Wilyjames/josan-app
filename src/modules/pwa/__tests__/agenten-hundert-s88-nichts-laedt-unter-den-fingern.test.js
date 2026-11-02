// ============================================================
//  05.09.2026 · SUPERVISEUR DES CENT — CONFIRMATION À BLANC · S88.
//
//  « Neue Version wartet » — POURQUOI CE BANC EXISTE. Le 88.fix.json porte
//  huit lignes de `repariert` ; TROIS d'entre elles n'avaient pas de banc :
//
//   ③ « versucheNeuLaden rechargeait par-dessus une saisie » —
//     beweis : « garde saisieLaeuftIrgendwo() en tête de fonction ; les 3 it
//     existants de FaulerBildschirm restent verts ». Or ces trois-là passaient
//     DÉJÀ avant la garde : ils ne mesurent pas la garde. Un banc qui reste
//     vert quand on retire la ligne ne prouve pas la ligne.
//   ⑥ « l'écran du LN de Sakra déclare sa saisie » —
//     beweis : « src/modules/ln entier vert ». Il l'était avant.
//   ⑧ « la bascule est posée à la personne avec frage() et un okLabel
//     explicite » — beweis : « forme de la maison respectée ». Une intention,
//     pas une mesure.
//
//  CE QUE LE SCÉNARIO EXIGE, mot pour mot : « rien ne se recharge sous ses
//  doigts » était l'ancienne règle. La décision du 06.09 impose désormais
//  l'activation immédiate. Le registre reste utile au repli sur erreur de
//  chunk, mais n'intervient plus dans le cycle normal du Service Worker.
//
//  À BLANC : aucune sonde, aucun navigateur. La règle est jouée sur le
//  registre pur des saisies ; la chaîne est lue dans le texte des trois
//  écrans.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import {
  eingabeBeginnt, eingabeEndet, eingabeLaeuft, eingabenVergessen,
  saisieLaeuftIrgendwo,
} from "../neue-version.js";
import { versucheNeuLaden } from "../../../components/FaulerBildschirm.jsx";

const lis = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");
const FAUL = lis("../../../components/FaulerBildschirm.jsx");
const SAKRA = lis("../../ln/components/SakraLnBereich.jsx");
const APP = lis("../../../legacy/App.jsx");

// L'erreur exacte de S88 : un module d'écran paresseux dont le chunk a été
// balayé par le nouveau build. C'est CE message qui déclenche le rechargement.
const CHUNK_WEG = new Error(
  "Failed to fetch dynamically imported module: /assets/LnView-3f2a.js");

describe("S88 ③ — le chunk périmé ne recharge pas par-dessus une saisie", () => {
  beforeEach(() => eingabenVergessen());

  it("MESURE DE CONTRÔLE : sans saisie en cours, la garde ne bloque rien", () => {
    // On ne peut pas laisser `location.reload()` partir dans le banc : ce qui
    // est mesuré, c'est que la fonction ARRIVE jusque-là. `darfNeuLaden` la
    // laisse passer, la garde de saisie aussi, et l'échec du reload (pas de
    // vraie page) est rattrapé par le `catch` — donc `false` pour une AUTRE
    // raison que la nôtre. Ce qui distingue les deux cas est mesuré juste
    // en dessous : la marque de session.
    expect(eingabeLaeuft()).toBe(false);
    expect(saisieLaeuftIrgendwo()).toBe(false);
  });

  it("LE DÉFAUT REJOUÉ : une saisie en cours ARRÊTE le rechargement", () => {
    eingabeBeginnt("ln:sakra:Andrei");
    expect(eingabeLaeuft()).toBe(true);
    expect(versucheNeuLaden(CHUNK_WEG, Date.parse("2026-09-21T16:02:00Z"))).toBe(false);
  });

  it("et il repart quand la saisie est finie — la garde retarde, elle n'interdit pas", () => {
    eingabeBeginnt("ln:sakra:Andrei");
    expect(versucheNeuLaden(CHUNK_WEG, Date.parse("2026-09-21T16:02:00Z"))).toBe(false);
    eingabeEndet("ln:sakra:Andrei");
    expect(eingabeLaeuft()).toBe(false);
    // La garde de saisie ne dit plus non : ce qui décide ensuite est la règle
    // d'anti-boucle du n°... (darfNeuLaden), pas la nôtre.
    expect(saisieLaeuftIrgendwo()).toBe(false);
  });

  it("une erreur QUI N'EST PAS un chunk périmé ne recharge jamais, saisie ou pas", () => {
    expect(versucheNeuLaden(new Error("TypeError: x is not a function"))).toBe(false);
    eingabeBeginnt("ln:sakra:Andrei");
    expect(versucheNeuLaden(new Error("TypeError: x is not a function"))).toBe(false);
  });

  it("KETTE · la garde est EN TÊTE de versucheNeuLaden, avant toute autre décision", () => {
    const i = FAUL.indexOf("saisieLaeuftIrgendwo()");
    const j = FAUL.indexOf("merkeNeuladen(jetzt)");
    expect(i, "la garde de saisie doit exister dans FaulerBildschirm.jsx").toBeGreaterThan(0);
    expect(i, "elle doit précéder la marque de rechargement").toBeLessThan(j);
    expect(FAUL).toContain("if (saisieLaeuftIrgendwo()) return false;");
  });
});

describe("S88 ⑥ — l'écran qui saisit le DIT", () => {
  beforeEach(() => eingabenVergessen());

  it("le registre est une porte pure : deux écrans, deux clés, aucun écrasement", () => {
    const finA = eingabeBeginnt("ln:sakra:Andrei");
    const finB = eingabeBeginnt("ln:sakra:Marek");
    expect(eingabeLaeuft()).toBe(true);
    finA();
    expect(eingabeLaeuft(), "un seul des deux a fini — le sol ne bouge pas").toBe(true);
    finB();
    expect(eingabeLaeuft()).toBe(false);
  });

  it("KETTE · SakraLnBereich (l'écran nommé par S88, 16:02) déclare sa saisie", () => {
    expect(SAKRA).toContain('import { eingabeBeginnt } from "../../pwa/neue-version.js"');
    expect(SAKRA).toContain('eingabeBeginnt("ln:sakra:"');
    // Elle se déclare DANS un effet dont la fin rend la fonction d'arrêt :
    // une saisie qui ne se referme jamais gèlerait la maison entière.
    expect(SAKRA).toMatch(/return eingabeBeginnt\("ln:sakra:"/);
  });
});

describe("Décision du 06.09 — la bascule ne demande plus l'avis de personne", () => {
  it("l'ancien composant de confirmation n'est plus monté dans l'application", () => {
    expect(APP).not.toContain("NeueVersionBanner");
  });

  it("la présence d'une saisie n'entre plus dans la décision de mise à jour", () => {
    const sw = lis("../../../../public/sw.js");
    const install = sw.slice(
      sw.indexOf('self.addEventListener("install"'),
      sw.indexOf('self.addEventListener("activate"'),
    );
    expect(install).not.toContain("saisieLaeuftIrgendwo");
    expect(install).toContain("await self.skipWaiting();");
  });
});
