// ============================================================
//  09.10.2026 (LAUF 3, jour 1) : UN SAUT D'HORLOGE N'EST PAS UNE INACTIVITÉ.
//
//  Trois Mitarbeiter sur trois (m01, m02, m03) ont perdu leur session au
//  milieu de rz-ma-schicht : la recette pose l'heure de 06:00 à 13:00, le
//  garde de session de l'app (SitzungsWache, clause 395, 25 minutes sans
//  geste) lit l'heure FEINTE parce qu'il vit hors du morceau d'entrée, voit
//  sept heures sans geste et déconnecte. Les lectures en vol repartent sans
//  jeton : cascade de 401, puis l'écran de connexion.
//
//  Ce banc joue la VRAIE horloge de test (le texte injecté par schirm.mjs,
//  rz-direkt.mjs et bootstrap-schicht-bestaetigen.mjs, extrait tel quel) dans
//  un window factice, avec le VRAI calcul du garde (src/lib/sitzungsablauf.js),
//  et un écouteur qui fait ce que fait SitzungsWache : retenir l'heure du
//  dernier geste sur pointerdown.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import { sitzungsLage, AKTIVITAET_EREIGNISSE } from "../../../../src/lib/sitzungsablauf.js";

const ICI = dirname(fileURLToPath(import.meta.url));
const RACINE = join(ICI, "..", "..", "..", "..");
const lire = (...t) => readFileSync(join(RACINE, ...t), "utf8");

/** Le texte de l'horloge tel qu'il part dans la page, pour un décalage donné. */
function horlogeQuelle(fichier, offsetMs) {
  const src = lire(fichier);
  const m = src.match(/const uhrQuelle = \(offsetMs\) => `([\s\S]*?\}\)\(\);)`;/);
  if (!m) throw new Error(`horloge introuvable dans ${fichier}`);
  // eslint-disable-next-line no-new-func
  return new Function("offsetMs", "return `" + m[1] + "`;")(offsetMs);
}

function pageFactice(code) {
  const store = new Map();
  const sessionStorage = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)) };
  const ctx = vm.createContext({ Date, Error, String, Event, EventTarget, sessionStorage, document: { querySelector: () => null } });
  vm.runInContext("var window = new EventTarget();", ctx);
  vm.runInContext(code, ctx);
  return ctx.window;
}

const FICHIERS = [
  "scripts/v10/schirm/schirm.mjs",
  "scripts/v10/kampagne/rz-direkt.mjs",
  "scripts/v10/kampagne/bootstrap-schicht-bestaetigen.mjs",
];

describe("l'horloge de test signale une présence quand on la pose", () => {
  it("le garde de l'app écoute bien pointerdown (sinon ce banc ne prouverait rien)", () => {
    expect(AKTIVITAET_EREIGNISSE).toContain("pointerdown");
  });

  for (const f of FICHIERS) {
    it(`${f} : poser 13:00 après 06:00 ne vaut pas sept heures d'inactivité`, () => {
      const debut = new Date("2026-11-26T06:00:00+01:00").getTime();
      const win = pageFactice(horlogeQuelle(f, debut - Date.now()));
      // Ce que fait SitzungsWache : le montage compte comme un geste, puis
      // chaque événement de présence pose l'heure (feinte) du dernier geste.
      let letzte = win.Date.now();
      win.addEventListener("pointerdown", () => { letzte = win.Date.now(); });

      win.__josanUhr.setzen("2026-11-26T13:00:00+01:00");
      const lage = sitzungsLage(letzte, win.Date.now());
      expect(lage.lesbar).toBe(true);
      expect(lage.abgelaufen).toBe(false);
    });

    it(`${f} : sans le signal, le même saut déconnectait (la cause du 09.10, rejouée)`, () => {
      const debut = new Date("2026-11-26T06:00:00+01:00").getTime();
      const win = pageFactice(horlogeQuelle(f, debut - Date.now()));
      const montage = win.Date.now();
      win.__josanUhr.setzen("2026-11-26T13:00:00+01:00");
      expect(sitzungsLage(montage, win.Date.now()).abgelaufen).toBe(true);
    });
  }
});
