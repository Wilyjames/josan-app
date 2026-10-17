// ============================================================
//  BUGS-947 · L01 · DEMANDE DU LOT L06 (defaut S178-2, cote appelant)
//
//  L06 a pose la garde de droit Pflicht sur inventarSpeichern, mais elle
//  reste conditionnee par `if (rolle != null)` parce que l APPELANT DE
//  PRODUCTION ne passait aucun role. Une protection qui existe dans le
//  code et pas dans la vie.
//
//  Il n y a qu UN appelant de production : MaterialView.invSpeichern,
//  legacy/App.jsx:15472. Il porte desormais `rolle` et `schreibRechte`.
//
//  POURQUOI DANS L OBJET ET NON EN DEUXIEME ARGUMENT : les deux relais
//  qui separent l ecran du magasin ne passent QUE le premier argument —
//  modules/material/hooks.js (`aktion((a) => ...inventarSpeichern(a))`)
//  et modules/material/repository.js (`inventarSpeichern(a)`). Un
//  deuxieme argument serait tombe en route, et la garde aurait refuse
//  tout le monde : c est exactement le piege que L06 a mesure cette nuit
//  (« une facade qui perd un argument »). La maison fait d ailleurs deja
//  voyager le role DANS l objet : smartDossiers.anlegen({...,rolle:drole}),
//  smartWb.annehmen({id,rolle:drole,...}).
//
//  Ce banc garde les deux moities : l appel porte les droits, et les
//  relais les transmettent sans les perdre.
// ============================================================
import { describe, it, expect } from "vitest";
import { bisNaechsteMethode } from "../../_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import fs from "node:fs";

const APP = fs.readFileSync(
  new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
const HOOKS = fs.readFileSync(
  new URL("../../../modules/material/hooks.js", import.meta.url), "utf8");
const REPO = fs.readFileSync(
  new URL("../../../modules/material/repository.js", import.meta.url), "utf8");

describe("inventarSpeichern — l appel de production porte le role et les droits", () => {
  const appels = APP.match(/mat\.inventarSpeichern\([^;]*?\);/g) || [];

  it("il n y a qu un seul appelant dans App.jsx", () => {
    expect(appels.length).toBe(1);
  });

  it("l appel passe rolle", () => {
    expect(appels[0]).toMatch(/rolle:\s*drole/);
  });

  it("l appel passe schreibRechte, lu dans les Stammdaten", () => {
    expect(appels[0]).toMatch(/schreibRechte:/);
    expect(appels[0]).toMatch(/data\.stammdaten\.schreibrechte/);
  });

  it("les droits voyagent DANS l objet, pas en deuxieme argument", () => {
    // Un deuxieme argument tomberait dans les relais : on verifie qu il
    // n'y en a pas, en comptant les arguments de premier niveau.
    const dedans = appels[0].slice(appels[0].indexOf("(") + 1, appels[0].lastIndexOf(")"));
    let prof = 0, virgules = 0;
    for (const c of dedans) {
      if (c === "{" || c === "(" || c === "[") prof++;
      else if (c === "}" || c === ")" || c === "]") prof--;
      else if (c === "," && prof === 0) virgules++;
    }
    expect(virgules).toBe(0);
    expect(dedans.trim().startsWith("{")).toBe(true);
  });
});

describe("les deux relais ne perdent pas l objet", () => {
  // 16.10.2026 · BUGS-947 · L01 — JE M'APPLIQUE LA REGLE QUE J'APPLIQUE AUX
  // VINGT ET UN AUTRES. Ces deux cas epinglaient une SIGNATURE au caractere
  // pres, et L06 a depuis ouvert ses relais a un second argument : ils
  // seraient tombes a la fusion alors que mon intention est MIEUX servie
  // qu'avant (un relais qui transmet aussi le second argument ne peut plus
  // laisser un appelant silencieusement non garde). Ce que je veux garder
  // n'est pas la forme du relais, c'est qu'il NE RECONSTRUISE PAS l'objet :
  // ce qui part de l'ecran arrive au magasin. On le mesure par un motif
  // tolerant aux parametres qu'un autre lot ajoutera legitimement.
  it("hooks.js transmet l'objet sans le reconstruire", () => {
    expect(HOOKS).toMatch(/inventarSpeichern:\s*aktion\(\(a(?:,\s*[^)]*)?\)\s*=>\s*materialRepository\.inventarSpeichern\(a\b/);
  });

  it("repository.js transmet l'objet sans le reconstruire", () => {
    expect(REPO).toMatch(/async inventarSpeichern\(a(?:,\s*[^)]*)?\)\s*\{\s*return kv\.inventarSpeichern\(a\b/);
  });

  it("le magasin ne range que des champs nommes, donc rolle ne pollue rien", () => {
    // `felder` est une liste blanche : les champs de droit servent a la
    // garde et ne sont PAS ecrits dans l article.
    const i = REPO.search(/async inventarSpeichern\(artikel[^)]*\)/);
    expect(i).toBeGreaterThan(-1);
    const corps = bisNaechsteMethode(REPO, i);
    expect(corps).toMatch(/const felder = \{/);
    expect(corps).not.toMatch(/\.\.\.artikel/);
  });
});
