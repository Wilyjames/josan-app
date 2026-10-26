// ============================================================
//  06.09.2026 — S98 « DASSELBE BETT, DERSELBE ANTRAG », CONFIRMATION À
//  L'ÉCRAN PUIS CORRECTION. Le banc de la vague précédente
//  (`agenten-szenario-s98-dasselbe-bett-sagt-sich.test.js`) prouve que le
//  conflit REMONTE (repository → commande → phrase). La confirmation à
//  l'écran du 06.09 (S98.confirm.json, voie 3) a rendu ROUGE deux lignes de
//  ce fix, et ce banc-ci répare LEURS causes — pas les mêmes :
//
//    repariert[1]+[2] « toast distinct nommant lit/nuits/occupant » —
//        toast lu VIDE deux fois, sur deux sélecteurs différents, après
//        deux gestes frais. Cause mesurée ici : le toast vit 2600 ms POUR
//        TOUS LES TYPES, et il ne naît qu'APRÈS l'aller-retour Supabase
//        (séjour + deux lignes de Verlauf + deux cloches + invalidation).
//        Un avertissement de cinq nuits vivait donc aussi peu qu'un
//        « Gespeichert ✓ », et se lisait par un sélecteur qui attrape trois
//        choses (`.toast`, le conteneur `.toasts`, le bandeau `.wtoast`).
//
//    repariert[4] « bettKonfliktSatz recompose la phrase, vérifiée sous une
//        session réellement non-allemande » — non confirmé faute de
//        navigation. Cause mesurée ici, et elle est RÉELLE : la phrase
//        passait par `tt("schon belegt")`, clef qui n'est à AUCUN catalogue.
//        `tt()` rend alors la chaîne INCHANGÉE (i18n.js l.2718) : l'écran
//        français affichait « ⚠ B2 schon belegt · … ». Mot pour mot la
//        signature d'échec que S98 nomme — le fix se croyait fait.
//
//  DOCTRINE INCHANGÉE (décision C1 du 04.09, règle 15) : alerte, jamais
//  blocage. Rien ici ne pose de verrou ; on répare CE QUI SE LIT.
//
//  PORTES RÉELLES : magasin en mémoire, `unterkunftRepository`, la commande
//  `unterkunftZuordnen` du kernel, le catalogue `i18n.auto.js` et `tt()`.
//  Les deux dernières assertions lisent le TEXTE de `legacy/App.jsx` : ce
//  fichier importe `supabase.js` au chargement et ne s'importe pas dans un
//  banc — c'est la convention de tous les bancs App.jsx du dépôt, et elle
//  est dite plutôt que cachée.
// ============================================================
import { describe, it, expect, beforeEach, afterAll } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { unterkunftRepository } from "../repository.js";
import { unterkunftZuordnen } from "../../../lib/befehle.metier.js";
import { bettKonfliktSatz, bettWarnungText } from "../logic.js";
import { setActiveLang } from "../../../i18n.js";

const AKTEUR = "P-KETTE-S98-BERND";
const VON = "2026-10-05";
const BIS = "2026-10-09";
const KONFLIKT = [{ wer: "P-KETTE-S98-RETRY-TROIS", von: VON, bis: BIS }];
const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
const KARTE = readFileSync(
  new URL("../components/UnterkunftHaeuser.jsx", import.meta.url), "utf8");

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setActiveLang("de");
});
afterAll(() => setActiveLang("de"));

const haus = () => unterkunftRepository.anlegen({
  name: "P-UK-HAUS-ROSSDORF-S98K2", typ: "Pension", plaetze: 4,
  adresse: "P-KETTE-S98-Rossdorfer Weg 3, 64380 Rossdorf",
  baustelle: "BS-KETTE-S98" }, AKTEUR);

describe("S98 · confirmation : la phrase parle la langue du lecteur, et elle dure", () => {
  
  
  
  it("②c une fin OUVERTE ne se dit plus « en attente » (tt(\"offen\") existe, et ment)", () => {
    setActiveLang("fr");
    const s = bettKonfliktSatz("B2", [{ wer: "P-KETTE-S98-RETRY-QUATRE", von: VON, bis: "" }]);
    expect(s, "un séjour sans terme n'est pas une demande en attente")
      .not.toContain("en attente");
    expect(s).toContain("…");
  });

  
  it("④ l'écran appelle bien la phrase en « warn » — c'est le type qui décide de la durée", () => {
    expect(KARTE).toContain('toast(bettKonfliktSatz(dbl.bett, dbl.konflikte), "warn")');
    expect(KARTE).toContain('toast(bettKonfliktSatz(nb.bett, nb.bettKonflikte), "warn")');
    expect(KARTE).toContain("title={bettKonfliktSatz(b.bett, kf)}");
  });

  it("⑤ LE ROUGE repariert[1]+[2] : un avertissement vit plus longtemps qu'un succès", () => {
    expect(APP, "la durée n'est plus la même pour tous").toContain("export const TOAST_MS=");
    const m = APP.match(/export const TOAST_MS=\{ok:(\d+),warn:(\d+),err:(\d+)\}/);
    expect(m, "TOAST_MS nomme les trois durées").toBeTruthy();
    const [, ok, warn, err] = m.map(Number);
    expect(ok, "le succès garde ses 2,6 s — il ne demande rien à personne").toBe(2600);
    expect(warn, "cinq nuits de conflit ne se lisent pas en 2,6 s").toBeGreaterThan(ok * 2);
    expect(err, "un refus se lit ET se note").toBeGreaterThanOrEqual(warn);
    expect(APP, "le minuteur lit la table, il ne code plus 2600 en dur")
      .toContain("TOAST_MS[type]||TOAST_MS.ok");
    expect(APP).not.toContain("x.id!==id)),2600)");
  });

  it("⑥ chaque toast porte son repère : une sonde ne devine plus lequel des trois", () => {
    expect(APP, "le toast lui-même, pas le conteneur").toContain('data-testid="toast"');
    expect(APP, "et son type, pour distinguer l'alerte du succès").toContain("data-typ={t.type}");
    expect(APP, "la pile s'annonce aussi aux lecteurs d'écran").toContain('role="status"');
  });
});
