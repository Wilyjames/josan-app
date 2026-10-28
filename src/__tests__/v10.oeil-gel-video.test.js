// ============================================================
//  V10 · L'ŒIL — un gel manque ne se deguise pas en regression
//  (n426, K-0085, 29.08).
//
//  L'Anmeldung porte une VIDEO de fond posee derriere un POSTER
//  (AuthGate.jsx : preload="metadata" poster="/rail-bg.jpg"). Deux images
//  sont donc possibles au declic : la frame 0 du film, ou le poster tant
//  qu'aucune donnee n'est decodee. L'ancien gel de l'Œil ne choisissait
//  pas entre elles : il posait `currentTime = 0` et RENONCAIT au bout de
//  1500 ms, en silence, puis photographiait ce qui se trouvait la.
//
//  MESURE QUI FONDE CE BANC (29.08) : rail-bg.mp4 ecarte du sol, l'Œil
//  rejoue rend EXACTEMENT les empreintes qui ont fait naitre trois
//  konstats du 28.08 — anmeldung.arbeitsplatz.hell = 3b7c3d9d7f4ce136
//  (K-0085) et anmeldung.tablette.dunkel = e74e6d2765ff69c4 (K-0084).
//  Ces rouges etaient le poster, jamais l'app : 25 laufs sur 27 rendent
//  la reference approuvee, et la production rend la meme image que le
//  sol local.
//
//  Ce banc tient les trois moities de la reparation :
//   ① l'Œil ATTEND les donnees de la video avant de la figer ;
//   ② un gel qui echoue se NOMME dans le rapport (jamais un silence) ;
//   ③ une cellule non gelee n'est pas comparable : c'est un TROU, pas un
//     ECART — et la ronde n'en depose donc plus de konstat.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
// 03.09.2026 (soir, supervision K-1778) : la regle du mot des pixels vit
// desormais dans gel.mjs, et l'Œil l'IMPORTE au lieu de la recopier. Le
// banc la JOUE ici, au lieu de lire un ternaire dans le texte source.
import { pixelWort, zelleRot } from "../../scripts/v10/oeil/gel.mjs";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const OEIL = readFileSync(join(RACINE, "scripts", "v10", "oeil", "oeil.mjs"), "utf8");
const RONDE = readFileSync(join(RACINE, "scripts", "v10", "moteur", "ronde.mjs"), "utf8");
const AUTH = readFileSync(join(RACINE, "src", "AuthGate.jsx"), "utf8");
const ZUG = readFileSync(join(RACINE, "src", "components", "ZugVideo.jsx"), "utf8");

describe("v10 · l'Œil et le gel de la video (n426)", () => {
  it("① l'Anmeldung pose bien un poster derriere sa video — la reference du banc", () => {
    // Si l'ecran perd son poster ou son preload, la double image disparait
    // et ce banc doit tomber ici plutot que garder une garde inutile.
    // R3.5 · 28.10.2026 (perf (4)(c)) : la vidéo vit dans components/ZugVideo.jsx —
    // d'abord l'affiche seule (<img>), la vidéo (poster + preload="none") après 1,5 s.
    // Les deux images restent possibles au déclic : la garde de l'Œil reste due.
    expect(AUTH).toMatch(/<ZugVideo /);
    expect(ZUG).toMatch(/poster=/);
    expect(ZUG).toMatch(/preload="none"/);
    expect(ZUG).toMatch(/src="\/rail-bg\.jpg"/);
  });

  it("② l'Œil attend les DONNEES avant de figer, il ne se contente plus de seeker", () => {
    // readyState >= 2 (HAVE_CURRENT_DATA) est le seuil auquel Chrome peint
    // la frame au lieu du poster : sans cette attente, le declic tire au sort.
    expect(OEIL).toMatch(/loadeddata/);
    expect(OEIL).toMatch(/readyState\s*>=\s*2/);
  });

  it("③ le gel rend un verdict, et le rapport le porte", () => {
    expect(OEIL).toMatch(/gele/);
    expect(OEIL).toMatch(/GEL_IMPOSSIBLE/);
    // Le rapport doit transporter l'ETAT mesure, pas seulement un booleen :
    // c'est ce qui rend un rouge futur auto-diagnostique au lieu d'exiger
    // une enquete sur une empreinte inconnue.
    expect(OEIL).toMatch(/peint:/);
    expect(OEIL).toMatch(/cellules_non_gelees/);
  });

  it("④ une cellule non gelee n'est jamais comptee comme un ECART de pixels", () => {
    const lignes = OEIL.split("\n");
    const debut = lignes.findIndex((l) => l.trim().startsWith("pixels:"));
    expect(debut).toBeGreaterThan(-1);
    // l'expression tient sur plusieurs lignes : on la lit jusqu'au champ suivant
    const fin = lignes.findIndex((l, i) => i > debut && l.includes("empreinte"));
    const expressionPixels = lignes.slice(debut, fin + 1).join("\n");
    // LA REGLE, JOUEE (et non plus lue) : sans gel, jamais « ECART ».
    expect(pixelWort({ gelOk: false, pixelsIdentiques: false })).toBe("GEL_IMPOSSIBLE");
    expect(pixelWort({ gelOk: false, pixelsIdentiques: true })).toBe("GEL_IMPOSSIBLE");
    // ET LE CABLAGE : l'Œil prend ce mot-la, il n'en fabrique pas un autre.
    expect(expressionPixels).toMatch(/pixelWort\(\{ approuver: APPROUVER, gelOk, pixelsIdentiques \}\)/);
    // 04.09 (K-1857) : `zelleRot` a rejoint les deux autres dans gel.mjs —
    // ce banc suit le cablage reel, il ne fige pas la liste d'hier.
    expect(OEIL).toMatch(/import \{ gelUrteil, pixelWort, zelleRot \} from "\.\/gel\.mjs";/);
    // Le verdict ROUGE ne se prononce sur les pixels que si le gel a tenu.
    const rDebut = lignes.findIndex((l) => l.includes("const rouge ="));
    expect(rDebut).toBeGreaterThan(-1);
    const rFin = lignes.findIndex((l, i) => i >= rDebut && l.trimEnd().endsWith(";"));
    const expressionRouge = lignes.slice(rDebut, rFin + 1).join("\n");
    expect(expressionRouge).toMatch(/gelOk/);
    // ET LA REGLE, JOUEE : sans gel, aucune comparaison de pixels ne peut
    // rougir une cellule dont les six lois tiennent — c'est un TROU.
    const sixVertes = { L1: true, L2: true, L3: true, L4: true, L5: true, L6: true };
    expect(zelleRot({ gelOk: false, pixelsIdentiques: false, verdicts: sixVertes })).toBe(false);
    expect(zelleRot({ gelOk: true, pixelsIdentiques: false, verdicts: sixVertes })).toBe(true);
  });

  it("⑤ approuver une reference sur une capture non gelee est INTERDIT", () => {
    // C'est le seul moment ou le poster empoisonnerait le manifeste pour
    // de bon : l'approbation doit rougir, jamais passer en silence.
    expect(OEIL).toMatch(/APPROUVER\s*&&\s*!gelOk/);
    // Et rougir ne suffit pas : l'ecriture du manifeste doit etre DANS la
    // branche « sinon » de ce garde-fou. Sur une cellule neuve, il n'y a
    // pas d'ancienne reference a garder — il ne faut donc rien ecrire.
    expect(OEIL).toMatch(/else manifesteNeuf\.cellules\[cle\] = APPROUVER/);
    // Et une approbation qui n'approuve rien ne date pas le referentiel du
    // jour : le manifeste ne doit jamais affirmer un geste qui n'a pas eu lieu.
    expect(OEIL).toMatch(/APPROUVER\s*&&\s*approuvees/);
  });

  it("⑥ la ronde ne depose plus de konstat sur une cellule non gelee", () => {
    expect(RONDE).toMatch(/GEL_IMPOSSIBLE/);
    // et le depot reste attache au seul ECART franc
    expect(RONDE).toMatch(/pixels === "ECART"/);
  });
});
