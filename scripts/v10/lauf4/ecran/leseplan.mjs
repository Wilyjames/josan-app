// ============================================================
//  LAUF 4 · K9 · LE PLAN DE LECTURE DES ÉCRANS P5 (Wortlaut 540, Wortlaut 541).
//
//  DEMANDE DU DIRIGEANT DE LA PHASE F (12.10.2026) : la règle « un écran P5
//  n'a pas d'adresse, il a une porte » ne suffit pas pour ordonner la journée ;
//  il faut savoir QUI lit QUOI, à QUEL passage, et APRÈS QUEL GESTE.
//
//  L'AUTORITÉ EST LE DREHBUCH, pas une liste écrite à côté : chaque lecteur
//  vit dans le `lesen` d'un geste, et l'ordre d'un jour est celui du joueur
//  (`uhr`, puis `nach`, puis la source). Ce module ne décide donc rien : il
//  REND cet ordre lisible, en regroupant les lectures qui tombent au même
//  endroit sous le même compte.
//
//  UN PASSAGE = un compte, un écran d'arrivée, et les lectures qui s'y font
//  d'affilée. Deux lectures du même compte sur le même écran, séparées par un
//  geste qui écrit, font DEUX passages : la seconde relit après ce geste, et
//  c'est tout l'intérêt (« même fait partout », §3 bis du concept). On ne
//  regroupe donc jamais par-dessus une écriture.
//
//  Usage : node scripts/v10/lauf4/ecran/leseplan.mjs [--tag 2026-11-26]
//          [--drehbuch D] [--nach <fichier.json>] [--still]
//  Sortie 0 ; 1 si un lecteur nomme un écran dont la porte est inconnue.
// ============================================================
import { writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { liesDrehbuch, DREHBUCH_DIR, RACINE } from "../geste-schema.mjs";
import { ordneTag, fensterTage } from "./tagesplan.mjs";
import { schirmForm, schirmAdresse } from "./seite.mjs";
import { inventarLesen, istP5, p5Tuer } from "./p5.mjs";
import { kontoFuerLeser } from "./konten.mjs";

export const STANDARD_ZIEL = join(RACINE, "docs", "AUTOPILOT", "VT2609", "LAUF-4", "LESEPLAN-P5.json");

/** Le geste écrit-il ? (une porte, et un résultat attendu « ok ») */
const schreibt = (g) => g.tor !== null && !(g.erwartet && g.erwartet.ergebnis === "refus");

/**
 * Les lectures d'écran P5 d'un geste, résolues : la vue hôte, les ancres du
 * volet, le compte qui lit. Rend [] si le geste n'en a aucune.
 */
export function p5Lesungen(g, inv = inventarLesen()) {
  const out = [];
  for (const [i, l] of (g.lesen || []).entries()) {
    const roh = String(l.schirm == null ? "" : l.schirm);
    const kopf = schirmForm(roh, { profil: l.profil }).kopf;
    if (!istP5(kopf, inv)) continue;
    const t = p5Tuer(kopf, { inventar: inv });
    let konto = null, kontoFehler = null;
    try { konto = kontoFuerLeser(l, g); } catch (e) { kontoFehler = e.message; }
    let pfad = null;
    if (!t.fehlt && t.schirm) { try { pfad = schirmAdresse(t.schirm, g.tag, { profil: l.profil }).pfad; } catch { pfad = null; } }
    out.push({
      geste: g.id, uhr: g.uhr, nr: i, profil: l.profil, konto, kontoFehler,
      p5: kopf, anker: l.anker, wert: l.wert === undefined ? null : l.wert, zustand: l.zustand || null,
      wirtSchirm: t.fehlt ? null : (t.schirm || "(l'écran courant)"), pfad,
      voletAnker: t.fehlt ? [] : [...(l.voletAnker ? [l.voletAnker] : []), ...(t.voletAnker || [])],
      ueberall: !t.fehlt && !t.schirm, fehlt: t.fehlt || null, tueren: t.tuerenZahl || null,
    });
  }
  return out;
}

/**
 * Le plan d'un jour : les passages, dans l'ordre du joueur. PURE.
 * `plan` est la liste ordonnée des gestes du jour (ordneTag).
 */
export function passagenVonTag(plan, inv = inventarLesen()) {
  const passagen = [];
  const offen = new Map();                 // clef « konto|écran » -> passage encore ouvert
  for (const g of plan) {
    const lesungen = p5Lesungen(g, inv);
    for (const l of lesungen) {
      const clef = `${l.konto || "?"}|${l.wirtSchirm || "?"}`;
      let p = offen.get(clef);
      if (!p) {
        p = {
          nr: passagen.length + 1, konto: l.konto, profil: l.profil, wirtSchirm: l.wirtSchirm, pfad: l.pfad,
          ueberall: l.ueberall, nach: g.id, voletAnker: [], lesungen: [], fehlt: l.fehlt || null,
        };
        passagen.push(p);
        offen.set(clef, p);
      }
      for (const a of l.voletAnker) if (!p.voletAnker.includes(a)) p.voletAnker.push(a);
      p.lesungen.push({ geste: l.geste, uhr: l.uhr, p5: l.p5, anker: l.anker, wert: l.wert, zustand: l.zustand, kontoFehler: l.kontoFehler });
    }
    // Un geste qui ÉCRIT ferme tous les passages ouverts : ce qui se lit après
    // lui est une relecture, et elle ne se regroupe pas avec ce qui précède.
    if (schreibt(g)) offen.clear();
  }
  return passagen;
}

/** Le plan de toute la fenêtre (ou d'un jour). */
export function leseplanBauen({ drehbuch = DREHBUCH_DIR, tag = null } = {}) {
  const { gesten, fehler: schema } = liesDrehbuch(drehbuch);
  const inv = inventarLesen();
  const tage = [];
  for (const t of tag ? [tag] : fensterTage()) {
    const { plan, fehler } = ordneTag(gesten, t);
    const passagen = passagenVonTag(plan, inv);
    if (!passagen.length && !fehler.length) continue;
    tage.push({ tag: t, fehler, passagen });
  }
  const alle = tage.flatMap((x) => x.passagen);
  const lesungen = alle.flatMap((p) => p.lesungen);
  return {
    erzeugt: new Date().toISOString(),
    regle: "Un écran P5 n'a pas d'adresse : le joueur arrive par sa vue hôte et ouvre son volet par ses ancres. L'ordre est celui du Drehbuch (uhr, puis nach) ; un passage réunit les lectures d'un même compte sur un même écran, et un geste qui écrit ferme tous les passages ouverts : ce qui se lit après lui est une relecture.",
    quelle: "docs/AUTOPILOT/VT2609/LAUF-4/drehbuch/, lu par scripts/v10/lauf4/ecran/leseplan.mjs",
    anzahl: {
      tage: tage.length, passagen: alle.length, lesungen: lesungen.length,
      mit_wirtschirm: alle.filter((p) => p.wirtSchirm && !p.ueberall).length,
      ueberall: alle.filter((p) => p.ueberall).length,
      ohne_tuer: alle.filter((p) => p.fehlt).length,
      ohne_konto: lesungen.filter((l) => l.kontoFehler).length,
    },
    schema, tage,
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const args = process.argv.slice(2);
  const arg = (n, d = null) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : d; };
  const r = leseplanBauen({ drehbuch: arg("--drehbuch", DREHBUCH_DIR), tag: arg("--tag") });
  const ziel = arg("--nach", STANDARD_ZIEL);
  writeFileSync(ziel, JSON.stringify(r, null, 2) + "\n");
  if (!args.includes("--still")) {
    for (const t of r.tage) console.log(`${t.tag} : ${t.passagen.length} passage(s), ${t.passagen.reduce((n, p) => n + p.lesungen.length, 0)} lecture(s)`
      + `${t.fehler.length ? ` — ${t.fehler.length} faute(s) d'ordre` : ""}`);
  }
  const a = r.anzahl;
  console.log(`LAUF 4 · écran · leseplan : ${a.lesungen} lecture(s) d'écran P5 en ${a.passagen} passage(s) sur ${a.tage} jour(s)`
    + ` — ${a.mit_wirtschirm} par une vue hôte, ${a.ueberall} sans arrivée, ${a.ohne_tuer} sans porte, ${a.ohne_konto} sans compte → ${ziel}`);
  process.exit(a.ohne_tuer || a.ohne_konto ? 1 : 0);
}
