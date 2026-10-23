// ============================================================
//  LA PROPAGATION D'UNE RECHNUNG AUX CHANTIERS FRÈRES ÉTAIT INERTE
//  (constat de K6B, relu champ par champ dans le gisement des sondes,
//  scripts/v10/schirm/proben/be/lnb-3.mjs, 13.10.2026).
//
//  Wortlaut 24.07 : une Rechnung attribuée à un chantier vaut pour TOUS les
//  chantiers de MÊME NOM et MÊME A-NUMMER sur le Einsatzzeitraum, toutes
//  semaines confondues. La porte, `reAufGleicheBaustellen` (src/modules/
//  ln/hooks.js), vit dans une fermeture de `useLnManagement` — elle n'est
//  exportée nulle part, donc ce banc ne peut pas l'IMPORTER. Ce qu'il peut
//  faire, et fait : jouer les DEUX vraies fonctions pures dont elle dépend
//  (`baustellenDerWoche`, qui produit la forme exacte de son paramètre `e`,
//  et `boxenGleicherBaustelle`, le moteur réel du regroupement), avec les
//  DEUX expressions d'extraction de l'A-Nummer — celle d'avant le correctif
//  et celle d'après — recopiées ici MOT POUR MOT. Pour qu'une recopie ne
//  dérive jamais sans qu'on le voie (« une loi écrite en arithmétique
//  dérive »), le premier test ANCRE ces deux lignes au fichier réel : si
//  `hooks.js` change cette expression sans que ce banc soit mis à jour, il
//  rougit ici, pas en silence.
//
//  LE DÉFAUT, exactement : l'objet `e` que `baustellenDerWoche` rend est
//  `{ bi, key, title, anrs, kunden, tage, rechnr, reGesetzt }`.
//   · `e.anr` N'EXISTE PAS — le champ est `anrs`, AU PLURIEL, un tableau ;
//   · `e.tage` est une liste d'INDICES de jours (des nombres 0..6), jamais
//     d'objets : `t.anr` y vaut toujours `undefined`.
//  `clean(undefined)` rend "", donc l'ancienne expression rendait TOUJOURS
//  une A-Nummer vide — la propagation ne s'est JAMAIS produite, pour aucune
//  Rechnung, depuis l'écriture de cette porte.
// ============================================================
import { describe, it, expect } from "vitest";
import { koerperAb } from "../../../__tests__/_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import { readFileSync } from "node:fs";
import { join } from "node:path";
// 16.10.2026 · BUGS-947 — `process` n'est pas un global de l'environnement
// lint de ce dépôt (eslint le relevait, no-undef, sur la base) : il s'importe,
// comme les autres bancs du dépôt le font déjà.
import process from "node:process";
import { emptyBlock } from "../../../lib/woche.js";
import { clean } from "../../../lib/format.js";
import { baustellenDerWoche } from "../rechnung.js";
import { boxenGleicherBaustelle } from "../management.js";

// Même constructeur que management.test.js (ligne « mkBoxWeek ») : un seul
// Kasten, un seul titre, une seule A-Nummer, les jours donnés occupés.
function mkBoxWeek(tag, monday, titel, anr, tage) {
  const b = emptyBlock();
  tage.forEach((d) => {
    b.titles[d] = titel;
    b.days[d] = { ...b.days[d], uhrzeit: "07:00-17:00", kunde: "InfraGo", anr };
  });
  b.pers = [{ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
  tage.forEach((d) => { b.pers[0].perDay[d] = { funktion: "150 SA", gemeldet: "Ben", abgerechnet: "", auto: "" }; });
  return { tag, monday: monday.toISOString(), blocks: [b] };
}

const TITEL = "Speyer Bf";
const ANR = "A-9001";
// Le chantier TRAITÉ (sa Rechnung vient d'être confirmée) — une semaine.
const semaineTraitee = mkBoxWeek("KW30", new Date(2026, 6, 20), TITEL, ANR, [0, 1]);
// Son FRÈRE — même nom, même A-Nummer, UNE AUTRE semaine, rien encore posé.
const semaineFrere = mkBoxWeek("KW31", new Date(2026, 6, 27), TITEL, ANR, [0]);

// --- Les deux expressions, mot pour mot, par date d'hooks.js ---
const expressionAvantLeCorrectif = (e) =>
  clean(e && (e.anr || ((e.tage || []).find((t) => t && t.anr) || {}).anr));
const expressionApresLeCorrectif = (e) =>
  clean(e && (e.anrs || [])[0]);

const HOOKS_JS = join(process.cwd(), "src", "modules", "ln", "hooks.js");

describe("l'ancre : la source d'aujourd'hui porte bien l'expression que ce banc rejoue", () => {
  it("hooks.js contient l'expression CORRIGÉE, mot pour mot, dans reAufGleicheBaustellen", () => {
    const source = readFileSync(HOOKS_JS, "utf8");
    const debut = source.indexOf("const reAufGleicheBaustellen = (e) => {");
    expect(debut, "la porte a changé de nom ou disparu — ce banc teste sa forme, à reprendre").toBeGreaterThan(-1);
    const corps = koerperAb(source, debut);
    expect(corps).toContain("const anr = clean(e && (e.anrs || [])[0]);");
    expect(corps).not.toContain("e.anr ||"); // l'ancienne lecture ne doit plus y être
  });
});

describe("baustellenDerWoche : la forme réelle de l'objet que reAufGleicheBaustellen reçoit", () => {
  const [e] = baustellenDerWoche(semaineTraitee);

  it("e.anr n'existe pas ; e.anrs est le tableau réel ; e.tage est des indices, pas des objets", () => {
    expect(e.anr).toBeUndefined();
    expect(e.anrs).toEqual([ANR]);
    expect(e.tage).toEqual([0, 1]);
    expect(typeof e.tage[0]).toBe("number");
    expect(e.tage[0].anr).toBeUndefined(); // un nombre n'a pas de propriété .anr
  });
});

describe("LE TÉMOIN — avant l'expression rend une A-Nummer vide, donc AUCUN frère ; après, le frère est trouvé", () => {
  const [e] = baustellenDerWoche(semaineTraitee);
  const weeks = [semaineTraitee, semaineFrere];

  it("AVANT (code tel qu'il était) : l'A-Nummer extraite est vide", () => {
    expect(expressionAvantLeCorrectif(e)).toBe("");
  });

  it("AVANT : boxenGleicherBaustelle — appelé avec cette A-Nummer vide — ne trouve RIEN, le frère ne reçoit jamais son RE", () => {
    const anr = expressionAvantLeCorrectif(e);
    const r = boxenGleicherBaustelle(weeks, {}, null, { titel: e.title, anr, von: null, bis: null });
    expect(r).toEqual([]); // la garde « sans anr → [] » (management.js) mord ici, en silence
  });

  it("APRÈS (code tel qu'il est depuis le correctif) : l'A-Nummer extraite est la vraie", () => {
    expect(expressionApresLeCorrectif(e)).toBe(ANR);
  });

  it("APRÈS : boxenGleicherBaustelle trouve le chantier traité ET son frère, sur les DEUX semaines", () => {
    const anr = expressionApresLeCorrectif(e);
    const r = boxenGleicherBaustelle(weeks, {}, null, { titel: e.title, anr, von: null, bis: null });
    expect(r.map((b) => b.tag).sort()).toEqual(["KW30", "KW31"]);
    const frere = r.find((b) => b.tag === "KW31");
    expect(frere, "le frère KW31 doit être dans le lot, pas seulement le chantier traité").toBeTruthy();
    expect(frere.gedeckteTage).toEqual([0]);
  });
});
