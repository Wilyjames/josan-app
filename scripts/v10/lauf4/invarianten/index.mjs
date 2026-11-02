// ============================================================
//  LAUF 4 · LE MOTEUR DES INVARIANTS DU SOIR (lot M7).
//
//  Il prend le monde d'un soir et rend, invariant par invariant, un verdict et
//  — quand c'est rouge — LA PAIRE DE VALEURS QUI SE CONTREDISENT. Il ne
//  rejoue aucun geste : un invariant se juge sur ce que la journée a laissé.
//
//  TROIS PROMESSES, ET LE BANC LES MESURE :
//   1. il n'écrit RIEN (aucun `fs`, aucune base, aucun réseau) ;
//   2. il ne modifie pas le monde qu'on lui donne ;
//   3. il ne demande jamais l'heure à la machine — tout vient de `welt.uhr`.
//
//  USAGE (depuis le joueur du banc, ou à la main) :
//    import { invariantenPruefen } from "./scripts/v10/lauf4/invarianten/index.mjs";
//    const bericht = invariantenPruefen(welt);
//    bericht.rot          // les invariants rouges, avec leurs paires
//    bericht.blockierend  // ceux des rouges qui arrêtent la journée
//
//  Les lois de l'app qui ne peuvent pas s'importer (leur module tire le
//  stockage) s'injectent : `invariantenPruefen(welt, { gesetze: { weekToRows } })`.
//  Sans elles, l'invariant concerné dit `ohne_gegenstand` — jamais vert.
// ============================================================
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { PRUEFER } from "./pruefungen.mjs";
import { GESETZE, HERKUNFT } from "./gesetze.mjs";
import { weltFehler, URTEILE } from "./welt.mjs";

const HIER = dirname(fileURLToPath(import.meta.url));
export const REGISTER_PFAD = join(HIER, "..", "..", "..", "..",
  "docs", "AUTOPILOT", "VT2609", "LAUF-4", "INVARIANTEN-LAUF-4.json");

let _register = null;

/** Le registre des invariants, tel qu'il est écrit en données. Lu une fois. */
export function invariantenLesen(pfad = REGISTER_PFAD) {
  if (_register && pfad === REGISTER_PFAD) return _register;
  const roh = JSON.parse(readFileSync(pfad, "utf8"));
  if (pfad === REGISTER_PFAD) _register = roh;
  return roh;
}

/** Ce que le registre promet et ce que le moteur sait faire doivent coïncider :
 *  un invariant écrit sans prüfung ne se verrait jamais, une prüfung sans
 *  invariant parlerait sans mandat. */
export function registerAbgleich(pfad = REGISTER_PFAD) {
  const reg = invariantenLesen(pfad);
  const imRegister = reg.invarianten.map((i) => i.id);
  const imMotor = Object.keys(PRUEFER);
  return {
    ohnePruefung: imRegister.filter((id) => !imMotor.includes(id)),
    ohneInvariant: imMotor.filter((id) => !imRegister.includes(id)),
    anzahl: imRegister.length,
  };
}

/**
 * Juge un monde.
 * @param {object} welt   l'état du soir (voir `welt.mjs`)
 * @param {object} [opt]  { nur: [id], gesetze: {…}, pfad }
 */
export function invariantenPruefen(welt, opt = {}) {
  const reg = invariantenLesen(opt.pfad || REGISTER_PFAD);
  const G = { ...GESETZE, ...(opt.gesetze || {}) };
  const fehler = weltFehler(welt);
  const nur = Array.isArray(opt.nur) && opt.nur.length ? new Set(opt.nur) : null;

  const ergebnisse = [];
  for (const inv of reg.invarianten) {
    if (nur && !nur.has(inv.id)) continue;
    const pruefer = PRUEFER[inv.id];
    if (!pruefer) {
      ergebnisse.push({ id: inv.id, satz: inv.satz, schwere: inv.schwere,
        urteil: "ohne_gegenstand", grund: "keine Prüfung im Motor" });
      continue;
    }
    if (fehler.length) {
      ergebnisse.push({ id: inv.id, satz: inv.satz, schwere: inv.schwere,
        urteil: "ohne_gegenstand", grund: "die Welt ist nicht lesbar: " + fehler.join(" · ") });
      continue;
    }
    let r;
    try { r = pruefer(welt, G); }
    catch (e) {
      // Une prüfung qui tombe ne rend pas un vert : elle NOMME sa panne.
      r = { urteil: "ohne_gegenstand", geprueft: 0,
        grund: "die Prüfung ist gescheitert: " + String((e && e.message) || e).slice(0, 200) };
    }
    if (!URTEILE.includes(r && r.urteil))
      r = { urteil: "ohne_gegenstand", geprueft: 0, grund: "die Prüfung gab kein gültiges Urteil" };
    ergebnisse.push({ id: inv.id, satz: inv.satz, schwere: inv.schwere, familie: inv.familie, ...r });
  }

  const rot = ergebnisse.filter((r) => r.urteil === "rot");
  const bericht = {
    tag: (welt && welt.tag) || null,
    uhr: (welt && welt.uhr) || null,
    stand: reg.stand || null,
    weltFehler: fehler,
    ergebnisse,
    rot,
    blockierend: rot.filter((r) => r.schwere === "blockierend"),
    zusammen: {
      gruen: ergebnisse.filter((r) => r.urteil === "gruen").length,
      rot: rot.length,
      ohne_gegenstand: ergebnisse.filter((r) => r.urteil === "ohne_gegenstand").length,
    },
    gesetze: Object.fromEntries(Object.keys(HERKUNFT)
      .map((k) => [k, typeof G[k] === "function" ? HERKUNFT[k] : "nicht eingespeist"])),
  };
  bericht.text = bericht.zusammen.rot
    ? `${bericht.zusammen.rot} Invariant(en) rot, davon ${bericht.blockierend.length} blockierend`
    : (bericht.zusammen.gruen
      ? `alle geprüften Invarianten halten (${bericht.zusammen.gruen} grün, ${bericht.zusammen.ohne_gegenstand} ohne Gegenstand)`
      : "nichts geprüft — die Welt trug keinen Gegenstand");
  return bericht;
}

/** Une ligne par invariant, pour le journal du soir — le rapport du banc la
 *  recopie telle quelle. */
export function berichtZeilen(bericht) {
  const zeichen = { gruen: "gruen", rot: "ROT  ", ohne_gegenstand: "—    " };
  return bericht.ergebnisse.map((r) => {
    const kopf = `${zeichen[r.urteil] || "?"} ${r.id}`;
    if (r.urteil === "rot") {
      const p = (r.paare || [])[0];
      return `${kopf} · ${(r.paare || []).length} Widerspruch/Widersprüche`
        + (p ? ` · ${p.was}: ${p.a.quelle}=${JSON.stringify(p.a.wert)} gegen ${p.b.quelle}=${JSON.stringify(p.b.wert)}` : "");
    }
    if (r.urteil === "ohne_gegenstand") return `${kopf} · ${r.grund || "kein Gegenstand"}`;
    return `${kopf} · ${r.geprueft} geprüft`;
  });
}

export { PRUEFER, GESETZE };
