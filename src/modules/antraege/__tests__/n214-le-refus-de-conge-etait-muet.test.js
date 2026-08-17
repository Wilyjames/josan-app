// n°214 — UN CONGE SE REFUSAIT EN UN CLIC, SANS UN MOT
//
// Mesure en production (17.08, TEST 37) : `→ ablehnen` sur un Antrag ne posait
// aucun dialogue, aucun champ. Le journal enregistrait `grund: ""` et le
// salarie voyait son conge refuse sans jamais savoir pourquoi.
//
// Decision du 09.08 : « un refus exige son motif ». Elle etait tenue au LN
// (dialogue `frage`, champ vide OBLIGATOIRE — faute n°27 : un motif pre-rempli
// accuse d un defaut qu on n a pas constate) et a la Schuldfrage (n203) —
// et nulle part sur les Antrage. Famille (iii) : la regle existe, le fait
// arrive, rien ne l appelle ici.
//
// Correctif : `antragAblehnen` — dialogue `frage` a champ vide et obligatoire,
// motif ecrit dans l Antrag, passe au journal (`grund`), envoye au demandeur
// dans sa langue. Reference : la decision du 09.08, jamais l implementation.

import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

import { frage, frageHostSetzen } from "../../../lib/frage.js";
import DICT from "../../../i18n.auto.js";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");

function sansCommentaires(rel) {
  return readFileSync(join(RACINE, rel), "utf8")
    .replace(/\/\*[\s\S]*?\*\//g, " ")
    .replace(/^[ \t]*\/\/.*$/gm, " ");
}

/** Corps d une fonction flechee, delimite en comptant les accolades. */
function corpsDe(src, nom) {
  const i = src.indexOf(`const ${nom}=`);
  if (i < 0) return null;
  const debut = src.indexOf("{", src.indexOf("=>", i));
  if (debut < 0) return null;
  let n = 0;
  for (let k = debut; k < src.length; k++) {
    if (src[k] === "{") n++;
    else if (src[k] === "}" && --n === 0) return src.slice(debut, k + 1);
  }
  return null;
}

const SRC = sansCommentaires(join("legacy", "App.jsx"));

describe("n214 — UNIT : le refus d Antrag passe par un motif obligatoire", () => {
  it("antragAblehnen existe et ouvre frage avec un champ VIDE et obligatoire", () => {
    const corps = corpsDe(SRC, "antragAblehnen");
    expect(corps, "antragAblehnen introuvable").toBeTruthy();
    expect(corps).toMatch(/frage\(\{/);
    expect(corps).toMatch(/pflicht:\s*true/);
    expect(corps).toMatch(/mehrzeilig:\s*true/);
    // faute n°27 : jamais de motif pre-rempli — un placeholder n est pas une valeur.
    expect(corps).not.toMatch(/eingabe:\s*\{[^}]*wert\s*:/);
  });

  it("le motif saisi part avec la decision, jamais un refus sec", () => {
    const corps = corpsDe(SRC, "antragAblehnen");
    expect(corps).toMatch(/if\s*\(\s*!r\.ok\s*\)\s*return/);
    expect(corps).toMatch(/setStatus\(a\.id,\s*"abgelehnt",\s*r\.text\)/);
  });

  it("les DEUX portes de refus passent par antragAblehnen — aucune ne reste muette", () => {
    const portes = SRC.match(/onClick=\{\(\)=>antragAblehnen\(a\)\}/g) || [];
    expect(portes.length).toBe(2);
    // plus aucun refus direct sans motif :
    expect(SRC).not.toMatch(/setStatus\(a\.id,\s*"abgelehnt"\)/);
  });

  it("setStatus ecrit le grund dans l Antrag ET le passe au journal", () => {
    const corps = corpsDe(SRC, "setStatus");
    expect(corps, "setStatus introuvable").toBeTruthy();
    expect(corps).toMatch(/\.\.\.\(grund\?\{grund\}:\{\}\)/);
    // logEreignis recoit le grund — la trace n est pas vide comme avant.
    const iLog = corps.indexOf("logEreignis");
    expect(iLog).toBeGreaterThan(-1);
    expect(corps.slice(iLog, iLog + 300)).toMatch(/grund/);
  });

  it("le demandeur est prevenu, motif compris", () => {
    const corps = corpsDe(SRC, "setStatus");
    expect(corps).toMatch(/Dein Antrag wurde abgelehnt/);
    expect(corps).toMatch(/grund\s*\?\s*`?:?\s*\$\{grund\}/);
  });
});

describe("n214 — KETTE : frage tient son contrat aux deux bouts, et les cinq langues suivent", () => {
  let detach = null;
  afterEach(() => { if (detach) { detach(); detach = null; } });

  it("appelant -> module : les options traversent ; module -> consommateur : {ok, text} revient", async () => {
    let recu = null;
    detach = frageHostSetzen((e) => { recu = e; });

    const promesse = frage({
      titel: "Antrag ablehnen?",
      eingabe: { label: "Grund", pflicht: true, mehrzeilig: true },
      okLabel: "Ablehnen",
    });

    // sens 1 — l hote (le vrai voisin, pas un mock de sa logique) recoit
    // exactement ce que la porte de refus a demande :
    expect(recu).toBeTruthy();
    expect(recu.eingabe.pflicht).toBe(true);
    expect(recu.eingabe.mehrzeilig).toBe(true);

    // sens 2 — la reponse revient sous LA forme que le module garantit :
    recu.aufloesen(true, "Besetzung zu knapp in dieser Woche");
    const r = await promesse;
    expect(r).toEqual({ ok: true, text: "Besetzung zu knapp in dieser Woche" });
  });

  it("un refus du dialogue n emporte AUCUN texte — pas de motif fantome", async () => {
    let recu = null;
    detach = frageHostSetzen((e) => { recu = e; });
    const promesse = frage({ eingabe: { pflicht: true } });
    recu.aufloesen(false, "ce texte ne doit pas survivre");
    expect(await promesse).toEqual({ ok: false, text: "" });
  });

  it("le legacy importe frage depuis la lib — la porte et la boite sont le meme monde", () => {
    expect(SRC).toMatch(/import\s*\{\s*frage\s*\}\s*from\s*"\.\.\/lib\/frage\.js"/);
  });

  it("les quatre chaines nouvelles parlent les cinq langues (I6)", () => {
    const attendues = [
      "Antrag ablehnen?",
      "Grund der Ablehnung (geht an den Antragsteller)",
      "z. B. Besetzung zu knapp in dieser Woche …",
      "Dein Antrag wurde abgelehnt",
    ];
    const langues = Object.keys(DICT);
    expect(langues.sort()).toEqual(["en", "fr", "pl", "ro", "tr"]);
    for (const phrase of attendues) {
      for (const l of langues) {
        const trad = DICT[l] && DICT[l][phrase];
        expect(trad, `${phrase} manque en ${l}`).toBeTruthy();
        expect(trad, `${phrase} non traduit en ${l}`).not.toBe(phrase);
      }
    }
  });
});
