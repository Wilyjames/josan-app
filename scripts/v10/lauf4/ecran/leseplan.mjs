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
import { ordneTag, testTage } from "./tagesplan.mjs";
import { schirmForm, schirmAdresse } from "./seite.mjs";
import { inventarLesen, istP5, p5Tuer, p5TuerFuerVue } from "./p5.mjs";
import { kontoFuerLeser } from "./konten.mjs";

export const STANDARD_ZIEL = join(RACINE, "docs", "AUTOPILOT", "VT2609", "LAUF-4", "LESEPLAN-P5.json");

/** Le geste écrit-il ? (une porte, et un résultat attendu « ok ») */
const schreibt = (g) => g.tor !== null && !(g.erwartet && g.erwartet.ergebnis === "refus");

/**
 * CE QUE LE DREHBUCH ÉCARTE DE L'ÉCRAN, et son motif. Une lecture peut porter
 * sa propre ligne (`lesen[].ecran`), sinon elle hérite de celle du geste
 * (`ecran: { spielbar: false, motif }`), parce qu'un geste qui ne se joue pas
 * à l'écran n'y fait lire personne. Rend le motif, ou null.
 *
 * 14.10.2026, le rouge du §2 : 10 des 18 lectures sans compte vivaient dans un
 * geste que le Drehbuch écarte DÉJÀ de l'écran, avec son motif écrit — le plan
 * les comptait quand même comme des fautes à corriger. Lire ces lignes n'est
 * pas remonter un chiffre : la ligne d'exclusion est la correction, elle était
 * posée, et elle reste COMPTÉE et CITÉE dans le plan (`entschuldigt`), jamais
 * effacée.
 */
export function entschuldigung(g, l) {
  if (l && l.ecran && l.ecran.spielbar === false && l.ecran.motif) return String(l.ecran.motif);
  if (g && g.ecran && g.ecran.spielbar === false && g.ecran.motif)
    return `le geste n'est pas jouable à l'écran : ${g.ecran.motif}`;
  return null;
}

/**
 * Les lectures d'écran P5 d'un geste, résolues : la vue hôte, les ancres du
 * volet, le compte qui lit. Rend [] si le geste n'en a aucune.
 *
 * DEUX FORMES, et la seconde passe avant toute table (en-tête de `p5.mjs`) :
 *   · le lecteur nomme l'écran P5 (« zeiterfassung ») → la porte vient de la
 *     table, et une porte qui ne mène à rien de connu est une faute ;
 *   · le lecteur nomme SA VUE HÔTE et l'écran (« lohnauto › buero-kalender »)
 *     → la vue est l'arrivée, et la table ne donne plus que les ancres du
 *     volet. Mesuré le 14.10 : 193 lecteurs écrivent ainsi, et le plan les
 *     ignorait tous — les réécrire pour taire les deux lectures sans porte
 *     aurait effacé 193 lectures au lieu d'en corriger deux.
 */
export function p5Lesungen(g, inv = inventarLesen()) {
  const out = [];
  for (const [i, l] of (g.lesen || []).entries()) {
    const roh = String(l.schirm == null ? "" : l.schirm);
    const form = schirmForm(roh, { profil: l.profil });
    const kopf = form.kopf;
    let p5 = null, t = null;
    if (istP5(kopf, inv)) { p5 = kopf; t = p5Tuer(kopf, { inventar: inv }); }
    else if (inv.ansichten.has(kopf) || /^ma\//.test(kopf)) {
      // la vue est en tête : l'écran P5 se cherche dans le volet du lecteur
      const imVolet = String(form.volet || "").split("\u203a").map((x) => x.trim()).find((x) => istP5(x, inv));
      if (!imVolet) continue;
      p5 = imVolet;
      t = p5TuerFuerVue(imVolet, kopf);
    } else continue;
    let konto = null, kontoFehler = null;
    try { konto = kontoFuerLeser(l, g); } catch (e) { kontoFehler = e.message; }
    let pfad = null;
    if (!t.fehlt && t.schirm) { try { pfad = schirmAdresse(t.schirm, g.tag, { profil: l.profil }).pfad; } catch { pfad = null; } }
    out.push({
      geste: g.id, uhr: g.uhr, nr: i, profil: l.profil, konto, kontoFehler,
      p5, anker: l.anker, wert: l.wert === undefined ? null : l.wert, zustand: l.zustand || null,
      wirtSchirm: t.fehlt ? null : (t.schirm || "(l'écran courant)"), pfad,
      voletAnker: t.fehlt ? [] : [...(l.voletAnker ? [l.voletAnker] : []), ...(t.voletAnker || [])],
      ueberall: !t.fehlt && !t.schirm, fehlt: t.fehlt || null, tueren: t.tuerenZahl || null,
      tuerQuelle: t.tuerQuelle || null, entschuldigt: entschuldigung(g, l),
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
          tuerQuelle: l.tuerQuelle || null,
        };
        passagen.push(p);
        offen.set(clef, p);
      }
      for (const a of l.voletAnker) if (!p.voletAnker.includes(a)) p.voletAnker.push(a);
      if (l.tuerQuelle && !p.tuerQuelle) p.tuerQuelle = l.tuerQuelle;
      p.lesungen.push({ geste: l.geste, uhr: l.uhr, p5: l.p5, anker: l.anker, wert: l.wert, zustand: l.zustand, kontoFehler: l.kontoFehler, entschuldigt: l.entschuldigt });
    }
    // Un geste qui ÉCRIT ferme tous les passages ouverts : ce qui se lit après
    // lui est une relecture, et elle ne se regroupe pas avec ce qui précède.
    if (schreibt(g)) offen.clear();
  }
  // UN PASSAGE N'EST EXCUSÉ QUE SI TOUTES SES LECTURES LE SONT : une seule
  // lecture qui se jouera suffit pour que sa porte doive être connue.
  for (const p of passagen) {
    const alle = p.lesungen.length > 0 && p.lesungen.every((l) => l.entschuldigt);
    p.entschuldigt = alle ? p.lesungen[0].entschuldigt : null;
  }
  return passagen;
}

/** Le plan de toute la fenêtre (ou d'un jour). */
export function leseplanBauen({ drehbuch = DREHBUCH_DIR, tag = null } = {}) {
  const { gesten, fehler: schema } = liesDrehbuch(drehbuch);
  const inv = inventarLesen();
  const tage = [];
  for (const t of tag ? [tag] : testTage()) {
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
      // LES FAUTES SONT CELLES QUI RESTENT À CORRIGER : une lecture que le
      // Drehbuch écarte de l'écran, motif à l'appui, est comptée à part et
      // citée dans le plan, jamais retirée du total.
      ohne_tuer: alle.filter((p) => p.fehlt && !p.entschuldigt).length,
      ohne_konto: lesungen.filter((l) => l.kontoFehler && !l.entschuldigt).length,
      ohne_tuer_entschuldigt: alle.filter((p) => p.fehlt && p.entschuldigt).length,
      ohne_konto_entschuldigt: lesungen.filter((l) => l.kontoFehler && l.entschuldigt).length,
      entschuldigt: lesungen.filter((l) => l.entschuldigt).length,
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
    + ` — ${a.mit_wirtschirm} par une vue hôte, ${a.ueberall} sans arrivée, ${a.ohne_tuer} sans porte, ${a.ohne_konto} sans compte`
    + ` (${a.entschuldigt} écartée(s) de l'écran par le Drehbuch, dont ${a.ohne_tuer_entschuldigt} sans porte et ${a.ohne_konto_entschuldigt} sans compte) → ${ziel}`);
  process.exit(a.ohne_tuer || a.ohne_konto ? 1 : 0);
}
