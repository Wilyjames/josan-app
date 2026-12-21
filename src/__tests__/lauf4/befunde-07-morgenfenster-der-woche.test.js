// ============================================================
//  LAUF 4 · CONSTAT ⑦ (BEFUNDE#101) — LA SEMAINE D'AUJOURD'HUI AU PETIT
//  MATIN : LE DÉFAUT, SON CORRECTIF, ET CE QUI RESTE LATENT.
//
//  LA MÉCANIQUE. `isoDay` (src/lib/dates.js:15) écrit « AAAA-MM-JJ » avec les
//  accesseurs LOCAUX ; une telle chaîne passée à `new Date()`, donc à
//  `revDate`, est lue à MINUIT UTC, soit minuit local plus le décalage du
//  poste (mesuré ici : 120 min le 19.10.2026, 60 min le 14.12.2026).
//  `weekIndexForDate` comparait les deux par `getTime()` : entre minuit et ce
//  bord, l'instant présent tombait AVANT le lundi de sa propre semaine, et le
//  portail du Mitarbeiter perdait la semaine du jour.
//
//  LE CORRECTIF EST ARRIVÉ PENDANT CE LOT : 8a812b0ef (lot K12, « la semaine
//  du jour se compte en jours de Berlin »). `weekIndexForDate` compare
//  désormais `berlinTag(date)` aux sept jours de Berlin de la semaine, et le
//  fuseau du lecteur n'entre plus (étalon n°252 : l'entreprise décide, pas le
//  navigateur). `revDate` n'a PAS changé — un jour nu reste un instant stable,
//  comme les bancs du n°278 et de l'étalon l'exigent : c'est la COMPARAISON
//  qui s'est déplacée.
//
//  POURQUOI CE BANC NE JUGE PAS À L'AVEUGLE. Le correctif vit sur l'arbre
//  d'intégration et n'est pas encore posé sur le socle. Un banc qui exigerait
//  l'un des deux mondes serait rouge dans l'autre, et un banc qui se
//  contenterait de commenter ne prouverait rien. Il LIT donc la forme de
//  `weekIndexForDate` dans la source, et il énonce la loi DE CETTE FORME :
//  avant 8a812b0ef la semaine manque au petit matin, après elle est là. Une
//  TROISIÈME forme fait tomber la clause ⑦ : ce banc refuse de juger un code
//  qu'il ne reconnaît pas plutôt que de passer en silence.
//
//  CE QUE LE CORRECTIF NE TOUCHE PAS, et qui reste la carte du travail
//  d'après-test (annexe LAUF-4/BEFUNDE-101-PAARE.jsonl, treize lignes) : le
//  jour de la semaine du Cockpit (App.jsx l.6173,
//  `Math.floor((today0() − revDate(monday)) / 86400000)`) perd un jour TOUTE
//  LA SEMAINE sur un lundi en date seule, parce que le décalage s'y retranche
//  au lieu de s'absorber dans un plancher ; et douze autres paires du même
//  sang. Elles sont LATENTES : aucun écrivain de l'app ne pose un lundi en
//  date seule (neuf vérifiés, tous en `toISOString()`), la forme date seule
//  vient des gabarits et des semis, donc des INSTRUMENTS. C'est pourquoi S29
//  a clignoté sans qu'une ligne d'app change.
//
//  HÉRITAGE : DEF:n251 (« le Zeitraum pré-rempli commençait un jour trop tôt,
//  fuseau UTC ») cite déjà dates.js:15. Même famille, autre écran.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { isoDay, today0, revDate } from "../../lib/dates.js";
import { weekIndexForDate } from "../../lib/woche.js";

// Les deux lundis joués. 2026-10-19 est en heure d'ÉTÉ (le changement tombe
// le 25.10), 2026-12-14 en heure d'HIVER.
const LUNDIS = [
  ["un lundi d'été", [2026, 9, 19]],
  ["un lundi d'hiver", [2026, 11, 14]],
];

/** Le décalage du poste, en minutes, POSITIF à l'est de Greenwich, tel que le
 *  langage le déclare pour CET instant (il suit donc l'heure d'été ; aucune
 *  heure de Berlin n'est écrite en dur dans ce fichier). */
const versatzMinuten = (d) => 0 - d.getTimezoneOffset();   // M9 (01.12) : sous TZ=UTC, « -0 » n’égalait pas « 0 » (Object.is de toBe) ; le décalage est le même nombre (hier : -d.getTimezoneOffset())
/** Une semaine comme les gabarits et les semis l'écrivent : le lundi en DATE
 *  SEULE, posée par isoDay. Ce n'est pas la forme de packWeek (un instant). */
const woche = (tag, [j, m, t]) => ({ tag, monday: isoDay(new Date(j, m, t)), blocks: [] });
const lokal = (j, m, t, h = 0, min = 0) => new Date(j, m, t, h, min, 0, 0);

afterEach(() => { vi.useRealTimers(); });
function umUhr(j, m, t, h, min) {
  vi.useFakeTimers();
  vi.setSystemTime(lokal(j, m, t, h, min));
  return { jetzt: new Date(), heute0: today0() };
}

// ------------------------------------------------------------
//  LA FORME DU CODE MESURÉ. Deux formes connues, et rien d'autre.
// ------------------------------------------------------------
const WOCHE_SRC = readFileSync(path.join(process.cwd(), "src", "lib", "woche.js"), "utf8");
const DEFINITION = (() => {
  const i = WOCHE_SRC.indexOf("export function weekIndexForDate");
  const j = WOCHE_SRC.indexOf("export function", i + 10);
  return WOCHE_SRC.slice(i, j > i ? j : undefined);
})();
const GESTALT = /berlinTag\s*\(/.test(DEFINITION) ? "berlin"
  : (/revDate\s*\(\s*w\.monday\s*\)/.test(DEFINITION) && /getTime\s*\(\)/.test(DEFINITION)) ? "utc"
  : "unbekannt";
/** Avant 8a812b0ef la semaine manque au petit matin ; après, elle est là. */
const findetHeute = GESTALT === "berlin";

describe("LAUF 4 · constat ⑦ ① · la date seule est relue en UTC, pas en local", () => {
  for (const [name, [j, m, t]] of LUNDIS) {
    it(`${name} : isoDay rend le jour local, et revDate le place au décalage près`, () => {
      const w = woche("probe", [j, m, t]);
      expect(w.monday).toBe(`${j}-${String(m + 1).padStart(2, "0")}-${String(t).padStart(2, "0")}`);
      const versatz = versatzMinuten(lokal(j, m, t));
      // Le correctif n'a PAS touché revDate, et c'est voulu : un jour nu reste
      // un instant stable. La mécanique brute est donc inchangée.
      expect(revDate(w.monday).getTime() - lokal(j, m, t).getTime()).toBe(versatz * 60000);
    });
  }
});

describe("LAUF 4 · constat ⑦ ② · le lundi à 00:30, la semaine du jour", () => {
  for (const [name, [j, m, t]] of LUNDIS) {
    it(`${name} : ${findetHeute ? "elle est TROUVÉE (correctif 8a812b0ef)" : "elle MANQUE (défaut d'avant 8a812b0ef)"}`, () => {
      const data = { weeks: [woche("heute", [j, m, t])] };
      const { jetzt, heute0 } = umUhr(j, m, t, 0, 30);
      const versatz = versatzMinuten(jetzt);
      const soll = findetHeute ? 0 : (versatz > 30 ? -1 : 0);
      expect(weekIndexForDate(data, jetzt)).toBe(soll);
      // `today0()` rend minuit local, la MÊME valeur toute la journée : avant
      // le correctif, le lundi était faux vingt-quatre heures, et non deux.
      // C'est la forme que PASSENT les cinq appelants de l'app.
      expect(weekIndexForDate(data, heute0)).toBe(findetHeute ? 0 : (versatz > 0 ? -1 : 0));
    });

    it(`${name} : à midi le même jour, l'index est juste dans les deux mondes`, () => {
      const data = { weeks: [woche("heute", [j, m, t])] };
      const { jetzt } = umUhr(j, m, t, 12, 0);
      expect(weekIndexForDate(data, jetzt)).toBe(0);
    });

    it(`${name} : le mardi, les deux familles d'appelants sont justes`, () => {
      const data = { weeks: [woche("heute", [j, m, t])] };
      const { jetzt, heute0 } = umUhr(j, m, t + 1, 0, 30);
      expect(weekIndexForDate(data, jetzt)).toBe(0);
      expect(weekIndexForDate(data, heute0)).toBe(0);
    });
  }
});

describe("LAUF 4 · constat ⑦ ③ · avec la semaine d'avant chargée", () => {
  for (const [name, [j, m, t]] of LUNDIS) {
    it(`${name} : ${findetHeute ? "c'est bien la semaine d'AUJOURD'HUI qui gagne" : "la semaine d'AVANT gagne en silence"}`, () => {
      const data = { weeks: [woche("vorige", [j, m, t - 7]), woche("heute", [j, m, t])] };
      const { jetzt, heute0 } = umUhr(j, m, t, 0, 30);
      const versatz = versatzMinuten(jetzt);
      // Index 1 = la semaine du jour, index 0 = celle d'avant. Avant le
      // correctif, l'écran montrait la semaine d'avant sans rien signaler :
      // un index faux est pire qu'un index absent.
      expect(weekIndexForDate(data, jetzt)).toBe(findetHeute ? 1 : (versatz > 30 ? 0 : 1));
      expect(weekIndexForDate(data, heute0)).toBe(findetHeute ? 1 : (versatz > 0 ? 0 : 1));
    });
  }
});

describe("LAUF 4 · constat ⑦ ④ · la fenêtre du matin, mesurée minute par minute", () => {
  for (const [name, [j, m, t]] of LUNDIS) {
    it(`${name} : ${findetHeute ? "elle n'existe plus : la semaine est là dès 00:00" : "elle dure exactement le décalage du poste"}`, () => {
      const data = { weeks: [woche("heute", [j, m, t])] };
      const versatz = versatzMinuten(lokal(j, m, t));
      let bascule = null;
      for (let min = 0; min <= 240 && bascule === null; min += 1) {
        vi.useFakeTimers();
        vi.setSystemTime(lokal(j, m, t, 0, min));
        if (weekIndexForDate(data, new Date()) === 0) bascule = min;
        vi.useRealTimers();
      }
      expect(bascule, "la semaine finit par être reconnue dans la journée").not.toBeNull();
      // Jamais d'heure en dur : le bord attendu est 0 après le correctif, et
      // le décalage que le poste déclare avant lui.
      expect(bascule).toBe(findetHeute ? 0 : Math.max(versatz, 0));
    });
  }

  it("les deux lundis ne portent pas le même décalage : c'est le fuseau qui parle", () => {
    const bords = LUNDIS.map(([, [j, m, t]]) => versatzMinuten(lokal(j, m, t)));
    expect(bords.every((b) => b >= 0)).toBe(true);
    if (bords[0] !== bords[1]) expect(bords[0]).toBeGreaterThan(bords[1]);
  });
});

describe("LAUF 4 · constat ⑦ ⑤ · le lundi sérialisé en INSTANT a toujours été juste", () => {
  for (const [name, [j, m, t]] of LUNDIS) {
    it(`${name} : la forme de packWeek est reconnue à 00:30, avant comme après`, () => {
      const alsInstant = { tag: "heute", monday: new Date(j, m, t).toISOString(), blocks: [] };
      const { jetzt, heute0 } = umUhr(j, m, t, 0, 30);
      expect(weekIndexForDate({ weeks: [alsInstant] }, jetzt)).toBe(0);
      expect(weekIndexForDate({ weeks: [alsInstant] }, heute0)).toBe(0);
    });
  }
});

describe("LAUF 4 · constat ⑦ ⑥ · le témoin historique, par doublure, jamais par l'app", () => {
  // L'ANCIENNE formule, recopiée telle qu'elle était avant 8a812b0ef. Elle ne
  // touche pas l'app : elle garde la mesure du défaut lisible même quand le
  // correctif est partout, pour que le prochain qui lit ce banc voie CE QUI
  // A ÉTÉ MESURÉ et non seulement ce qui marche aujourd'hui.
  const alteFormel = (data, date) => {
    const t = date.getTime();
    return data.weeks.findIndex((w) => {
      const mo = revDate(w.monday);
      if (!mo) return false;
      return t >= mo.getTime() && t < mo.getTime() + 7 * 86400000;
    });
  };
  for (const [name, [j, m, t]] of LUNDIS) {
    it(`${name} : l'ancienne formule perd la semaine du jour, et le correctif la retrouve`, () => {
      const data = { weeks: [woche("heute", [j, m, t])] };
      const { heute0 } = umUhr(j, m, t, 0, 30);
      const versatz = versatzMinuten(heute0);
      expect(alteFormel(data, heute0)).toBe(versatz > 0 ? -1 : 0);
      if (findetHeute) expect(weekIndexForDate(data, heute0)).toBe(0);
    });
  }
});

describe("LAUF 4 · constat ⑦ ⑦ · ce banc sait de quel code il parle", () => {
  it("weekIndexForDate porte l'une des DEUX formes connues, et le banc dit laquelle", () => {
    expect(["berlin", "utc"], `forme non reconnue :\n${DEFINITION.slice(0, 400)}`).toContain(GESTALT);
    // Une troisième écriture ne passe pas en silence : la clause tombe, et
    // celui qui l'a écrite vient relire ce banc.
    if (GESTALT === "berlin") expect(DEFINITION).toMatch(/berlinTagPlus\s*\(\s*montag\s*,\s*6\s*\)/);
    else expect(DEFINITION).toMatch(/7\s*\*\s*86400000/);
  });
});
