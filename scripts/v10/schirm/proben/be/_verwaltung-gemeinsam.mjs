// ============================================================
//  BLOC BE · verwaltung — CE QUE LES QUATRE LOTS PARTAGENT (24.09.2026).
//
//  POURQUOI CE MODULE NAIT. Trois regles absolues du bloc BE demandent le
//  meme outillage a plusieurs lots, et deux copies deriveraient au premier
//  correctif (lecon RueckwegKnopf, en tete de son fichier) :
//
//   ① LA PORTE DE RETOUR SE MESURE AVANT DE POSER. Les portes de retour de
//     la Personalakte (`dokumentWiederherstellen`, `dokumentEndgueltigLoeschen`)
//     jugent `monatsWache(alt.deletedAt)` — le mois du RETRAIT, donc le mois
//     COURANT. Un lot qui archive une piece sans savoir si ce mois est ouvert
//     l abandonne a la corbeille le jour ou il ne l est pas (17.09 : deux
//     pieces `BE-Probe Nachweis` y dorment encore). `monateGeschlossen` lit
//     l etat des mois a l ecran « Monat & Statistik », que les quatorze
//     profils ont a leur menu (STATS_BASE, src/lib/roles.js) ; elle vivait
//     dans le lot 4 (S89) et y est reprise TELLE QUELLE, pour que les lots 2
//     et 3 lisent la meme chose avec le meme code.
//
//   ② UNE PIECE DEPOSEE PORTE LA MARQUE DANS SON NOM. Le temoin est un PNG
//     d un pixel ecrit dans `scripts/v10/tmp/` (gitignore), sous un nom qui
//     commence par « VT2609 BE verwaltung » : c est ce nom que le Datencenter
//     affiche (`d.fname`, src/modules/datencenter/logic.js, chercher
//     `name: d.fname || typLabel`) et que la Vorlage d Urlaub affiche
//     (« 📎 <fname> »). La recette le RETROUVE par lui.
//
//   ③ LA SEQUENCE FINALE (levee de l ordre du 13.09 par Wilfrid, 23.09 :
//     sauvegarde, destructeurs, restauration — staging seulement). Un geste
//     sans porte de retour s y joue en DEUX TEMPS : `spielen` pose et relit
//     pendant la fenetre, `nachlesen` relit APRES la restauration que la
//     restauration a bien rendu l etat d avant. Le PASS ne tombe qu au second
//     temps (un PASS depend de la relecture de son retrait). La phase est
//     donnee par le conducteur dans JOSAN_V10_SCHLUSSSEQUENZ ; le carnet entre
//     les deux temps vit dans `scripts/v10/tmp/schluss-<ancre>.json`.
// ============================================================
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { warten } from "../_vt2609-kampagne.mjs";
import { naviZu } from "../_a9-navi.mjs";
import { aufFaktWarten } from "../rz-frei-f1-gemeinsam.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
/** `scripts/v10/tmp/` — le meme dossier que les temoins de fuhrpark-2 et
 *  material-4 (gitignore : rien de ce qui s y ecrit n entre au depot). */
export const TMP = resolve(ICI, "..", "..", "..", "tmp");

/** La marque que tout objet pose par la Verwaltung porte dans son NOM. */
export const VW_MARKE = "VT2609 BE verwaltung";

// ------------------------------------------------------------
//  ① LES MOIS CLOS, LUS A L ECRAN — repris du lot 4 (S89), a l identique.
// ------------------------------------------------------------

/** Atteindre un ecran par son `data-view` (meme geste que `zuAnsicht` du
 *  lot 4 : le verdict de `naviZu` compare des LIBELLES, qu une autre langue
 *  change ; l id de la vue, lui, ne se traduit pas). */
async function ansicht(page, o, gruppe, eintrag, vue) {
  const r = await naviZu(page, o, gruppe, eintrag, { vue });
  const aktiv = await page.evaluate(() => {
    const b = document.querySelector(".side-grp-items button.on");
    return b ? { vue: b.getAttribute("data-view"), text: String(b.innerText || "").replace(/\s+/g, " ").trim() } : null;
  });
  if (r.ok || (aktiv && aktiv.vue === vue)) { await warten(1200); return { ok: true, aktiv, wie: r.ok ? "libelle" : "data-view" }; }
  return { ok: false, aktiv, grund: r.grund || `ecran « ${eintrag} » (${vue}) non atteint` };
}

/**
 * LES MOIS CLOS, LUS A L ECRAN DU PROFIL.
 *
 * `monat` est au menu des quatorze profils (chercher `STATS_BASE` dans roles.js) et
 * MonatView y monte `MonatsAbschluss` en `nurZustand` (App.jsx, chercher `nurZustand`) : l etat
 * d un mois est un fait de bureau, seuls les BOUTONS sont sous le droit
 * `abschluss`. Rien n est ecrit ici — deux `title` sont lus :
 *  · `span.mp-l[title]` = la clef du mois AFFICHE (App.jsx, chercher `className="mp-l"`) ;
 *  · `div.hint[title]` = les AUTRES mois clos, `2026-10 · 2026-09`
 *    (MonatsAbschluss, chercher `andereGeschlossen`).
 * Le pictogramme d en-tete (`.sec-n` = 🔒 ou 📋) dit si le mois affiche, lui,
 * est clos. Aucun mot traduit n entre dans cette lecture.
 *
 * Rend { ok, geschlossen:[...], angezeigt, ikone, grund } — un echec n est
 * JAMAIS fatal a lui seul : l appelant decide de ce qu il ne pose pas.
 */
export async function monateGeschlossen(page, o) {
  const nav = await ansicht(page, o, "STEUERUNG", "Monat & Statistik", "monat");
  if (!nav.ok) return { ok: false, geschlossen: [], grund: `ecran « Monat & Statistik » non atteint : ${nav.grund}` };
  //  (C) MonatView agrege toutes les semaines : la barre des mois peut mettre
  //  du temps a paraitre. 40 s, et on dit ce qu on a vu si elle manque.
  const da = await aufFaktWarten(page, (p) => p.evaluate(() => {
    const mp = document.querySelector(".mp .mp-l");
    return !!(mp && /^\d{4}-\d{2}$/.test(String(mp.getAttribute("title") || "")));
  }), 40, 900);
  if (!da.ok) {
    return { ok: false, geschlossen: [],
      grund: "l ecran « Monat & Statistik » ne rend pas la barre des mois (span.mp-l[title=\"YYYY-MM\"]) en 40 s" };
  }
  const lu = await page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const mp = document.querySelector(".mp .mp-l");
    const angezeigt = mp ? String(mp.getAttribute("title") || "") : null;
    //  Le panneau du Monatsabschluss : en-tete 🔒 (clos) ou 📋 (ouvert), ET
    //  une pastille d etat dans le meme en-tete. Les deux ensemble ne se
    //  confondent avec aucune autre section de cet ecran.
    const sekten = [...document.querySelectorAll(".sec")].filter((s) => {
      const ic = s.querySelector(".sec-h > .sec-n");
      return ic && ["🔒", "📋"].includes(n(ic.innerText)) && s.querySelector(".sec-h .wchip");
    });
    const sec = sekten[sekten.length - 1] || null;
    const ikone = sec ? n(sec.querySelector(".sec-h > .sec-n").innerText) : null;
    let andere = [];
    for (const h of (sec || document).querySelectorAll(".hint[title]")) {
      const t = String(h.getAttribute("title") || "").trim();
      if (/^\d{4}-\d{2}( · \d{4}-\d{2})*$/.test(t)) { andere = t.split(" · "); break; }
    }
    return { angezeigt, ikone, andere, panel: !!sec, kandidaten: sekten.length,
      kopf: sec ? n((sec.querySelector(".sec-t") || {}).innerText || "") : null };
  });
  if (!lu.panel) {
    return { ok: false, geschlossen: [], ...lu,
      grund: "l ecran « Monat & Statistik » ne rend aucun panneau MONATSABSCHLUSS (.sec-n = 🔒/📋 avec sa pastille)" };
  }
  const menge = new Set(lu.andere);
  if (lu.ikone === "🔒" && lu.angezeigt) menge.add(lu.angezeigt);
  return { ok: true, geschlossen: [...menge].sort(), ...lu };
}

/** LE MOIS DU RETRAIT EST-IL OUVERT ? Le mois que `monatsWache(deletedAt)`
 *  jugera est celui de l horloge de la PAGE (le lanceur remplace `Date`) :
 *  on le lit la, puis on le cherche parmi les mois clos lus a l ecran.
 *  Rend { bekannt, offen, monat, geschlossen, grund }. `bekannt:false` n est
 *  PAS « ouvert » : l appelant ne pose alors rien qu il devrait reprendre. */
export async function monatOffen(page, o) {
  let monat = null;
  try {
    monat = String(await page.evaluate(() => {
      const d = new Date();
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    }));
  } catch { monat = null; }
  const r = await monateGeschlossen(page, o);
  if (!r.ok || !/^\d{4}-\d{2}$/.test(String(monat || ""))) {
    return { bekannt: false, offen: null, monat,
      grund: r.grund || "le mois de l horloge de la page ne se lit pas", lu: r };
  }
  const zu = (r.geschlossen || []).includes(monat);
  return { bekannt: true, offen: !zu, monat, geschlossen: r.geschlossen,
    lu: { angezeigt: r.angezeigt, ikone: r.ikone, andere: r.andere } };
}

// ------------------------------------------------------------
//  ② LE TEMOIN : un PNG d un pixel, sous un nom qui porte la marque.
// ------------------------------------------------------------
const PNG_1PX = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
  "base64");

/** Ecrit le temoin et rend son chemin. Le NOM est la preuve : il doit etre
 *  propre au lauf (l appelant y met son jeton). */
export function pngSchreiben(name) {
  mkdirSync(TMP, { recursive: true });
  const p = join(TMP, name);
  writeFileSync(p, PNG_1PX);
  return p;
}

/** Sert un fichier a un `<input type="file">` cache, trouve DANS la page par
 *  `finden` (une fonction de page qui rend l element). Le clic sur le bouton
 *  visible n ouvrirait qu une boite de dialogue du systeme, qu aucune recette
 *  ne traverse : `uploadFile` sert l input directement, comme dans
 *  fuhrpark-2 et material-4. */
export async function dateiInFeld(page, finden, arg, pfad) {
  let h = null;
  try { h = await page.evaluateHandle(finden, arg); } catch (e) {
    return { ok: false, grund: `l input de fichier ne se cherche pas : ${String((e && e.message) || e).slice(0, 160)}` };
  }
  const el = h && typeof h.asElement === "function" ? h.asElement() : null;
  if (!el) { try { if (h) await h.dispose(); } catch { /* rien */ } return { ok: false, grund: "aucun input[type=file] a cet endroit de l ecran" }; }
  try { await el.uploadFile(pfad); }
  catch (e) { return { ok: false, grund: `uploadFile a echoue : ${String((e && e.message) || e).slice(0, 160)}` }; }
  finally { try { await h.dispose(); } catch { /* rien */ } }
  return { ok: true };
}

// ------------------------------------------------------------
//  ③ LA SEQUENCE FINALE — la phase, et le carnet entre ses deux temps.
// ------------------------------------------------------------

/** « spielen » (pendant la fenetre sauvegarde → restauration), « nachlesen »
 *  (apres la restauration), ou null (tour ordinaire : aucun destructeur). */
export const SCHLUSS_PHASE = (() => {
  const v = String(process.env.JOSAN_V10_SCHLUSSSEQUENZ || "").trim().toLowerCase();
  return ["spielen", "nachlesen"].includes(v) ? v : null;
})();

const notizPfad = (anker) => join(TMP, `schluss-${String(anker).replace(/[^a-z0-9-]/gi, "_")}.json`);

export function schlussNotizSchreiben(anker, inhalt) {
  mkdirSync(TMP, { recursive: true });
  writeFileSync(notizPfad(anker), JSON.stringify({ anker, ...inhalt, geschrieben: new Date().toISOString() }, null, 1), "utf8");
  return notizPfad(anker);
}

export function schlussNotizLesen(anker) {
  try { return JSON.parse(readFileSync(notizPfad(anker), "utf8")); } catch { return null; }
}
