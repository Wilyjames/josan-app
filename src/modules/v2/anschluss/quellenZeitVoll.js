// ============================================================
//  V2 · ANSCHLUSS · quellenZeitVoll.js (compte 3, fenêtre K-R3, LISTE-RESTE-V2-1218 §B R3 ; concept 13.3) — LES SOURCES
//  ET LE TEMPS À L'ÉCRAN, COMPLÉTÉS. Clé concept:v2_quellen_zeit_voll_1219, livrée AUS (absente : rien n'est lu ici,
//  QuellenBand garde le bandeau R3 d'avant, à l'octet).
//  Ce que la R3 (concept:v2_quellen_zeit_1218) laissait de côté :
//   · l'heure de JUGEMENT : `quellenZeit` était appelé sans `jetzt` → l'âge valait toujours 0 → « veraltet » ne se
//     déclenchait JAMAIS à l'écran, même avec la table maxAlter (concept:v2_maxalter_1219) AN. Ici `jetzt` est obligatoire ;
//   · les dates complètes TT.MM.JJJJ hh:mm (heure de Berlin), y compris S−1 / S+1 (TT.MM.JJJJ–TT.MM.JJJJ) ;
//   · « gültig bis TT.MM.JJJJ hh:mm » quand une durée de validité est donnée ; un résumé « n von 15 Quellen gelesen » ;
//   · la conséquence d'une source « veraltet » (concept 13.3 : les décisions qui en dépendent fermement sont invalides).
//  Les 6 états restent ceux de zeit/zeitachse.js `quelleBewerten` (libellés du concept 13.3). Aucun verdict n'est changé.
//  « nicht erlaubt » : ni heure, ni validité, ni détail. Aucun id technique : seuls les noms du registre (quellen.js).
//  Suite K-R3 (clé concept:v2_quellen_lesung_1219, passée par QuellenZeitVoll.jsx ; AUS → widersprueche null = l'écran d'avant
//  à l'octet) : « widerspruch » affirmé seulement sur un CONSTAT du détecteur existant (quellen/widerspruchLage.js, A42 :
//  même personne, même jour, « eingeteilt » au Wochenplan ≠ « abwesend » aux Abwesenheiten), passé par `widersprueche`.
//  PUR : aucune horloge (`jetzt` passé), aucun import hors de la V2 (sauf la lecture des clés), aucune paie.
// ============================================================
import { berlinTeile } from "../kern/zeit.js";
import { schalterAn } from "../../../lib/schalterKarte.js";
import { quellenZeit } from "./quellenZeit.js";
import { quelleBewerten } from "../zeit/zeitachse.js";

export const V2_QUELLEN_ZEIT_VOLL = "concept:v2_quellen_zeit_voll_1219";
export const quellenZeitVollAn = () => { try { return schalterAn(V2_QUELLEN_ZEIT_VOLL) === true; } catch { return false; } };

/** Les 6 états du concept 13.3, dans l'ordre de l'écran. */
export const ZUSTAENDE = Object.freeze(["gelesen", "teilweise", "nicht gelesen", "veraltet", "widerspruch", "nicht erlaubt"]);

const zwei = (n) => String(n).padStart(2, "0");
/** "2026-12-07" → "07.12.2026" ; autre chose → "". */
export const datumText = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || "")); return m ? `${m[3]}.${m[2]}.${m[1]}` : ""; };
/** minute epoch → "TT.MM.JJJJ hh:mm" (Berlin) ; pas de minute → "nicht gemessen". */
export const datumUhr = (minute) => { if (!Number.isInteger(minute)) return "nicht gemessen"; const t = berlinTeile(minute); return `${datumText(t.tag)} ${zwei(t.stunde)}:${zwei(t.minute)}`; };

/**
 * @param a  la lecture (`anschlussLesen`)
 * @param o  { zeiten, weeks, von, L, jetzt: minute (OBLIGATOIRE), maxAlter: { [quelle]: minutes },
 *             widersprueche: { befunde: [{ a: { quelle }, b: { quelle }, text }], weitere } | null (widerspruchLage) }
 * @returns  { zeilen[{ quelle, zustand, schluss, verhalten, um, gueltigBis, text }], wochen, gueltigkeit, zaehlung, summe, hinweis } | null
 */
export function quellenZeitVoll(a, { zeiten = {}, weeks = null, von = "", L = null, jetzt = null, maxAlter = {}, widersprueche = null } = {}) {
  if (!Number.isInteger(jetzt)) return null;   // sans heure de jugement, « veraltet » serait faux : rien plutôt qu'un état inventé
  const mA = maxAlter && typeof maxAlter === "object" ? maxAlter : {};
  const z = quellenZeit(a, { zeiten, weeks, von, L, jetzt, maxAlter: mA });
  const befunde = widersprueche && Array.isArray(widersprueche.befunde) ? widersprueche.befunde : [];
  const strittig = new Set(befunde.flatMap((b) => [b && b.a && b.a.quelle, b && b.b && b.b.quelle]).filter(Boolean));
  const zeilen = z.zeilen.map((r0) => {
    // concept 13.3 : une source LUE nommée par un constat passe en « widerspruch » (avant « veraltet », comme quelleBewerten)
    const w = strittig.has(r0.quelle) && ["gelesen", "teilweise", "veraltet"].includes(r0.zustand) ? quelleBewerten({ name: r0.quelle, gelesen: true, widerspruch: true }) : null;
    const r = w ? { ...r0, zustand: w.zustand, schluss: w.schluss, verhalten: w.verhalten } : r0;
    if (r.zustand === "nicht erlaubt") return { ...r, um: null, gueltigBis: null, text: `${r.quelle}: nicht erlaubt` };
    const m = Number.isInteger(mA[r.quelle]) ? mA[r.quelle] : null;
    const gueltigBis = Number.isInteger(r.um) && m != null ? r.um + m : null;
    const lese = Number.isInteger(r.um) ? `gelesen am ${datumUhr(r.um)}` : "Lesezeit nicht gemessen";
    const abgelaufen = w ? jetzt > gueltigBis : r.zustand === "veraltet";   // sans constat : la règle d'avant, inchangée
    const gilt = gueltigBis == null ? "" : abgelaufen ? ` · abgelaufen seit ${datumUhr(gueltigBis)}` : ` · gültig bis ${datumUhr(gueltigBis)}`;
    return { ...r, gueltigBis, text: `${r.quelle}: ${r.zustand} · ${lese}${gilt}` };
  });
  const w = z.wochen;
  const wtext = (x, wort) => `${wort} ${datumText(x.von)}–${datumText(x.bis)}: ${x.gelesen ? "gelesen" : "nicht gelesen"}`;
  const zaehlung = Object.fromEntries(ZUSTAENDE.map((k) => [k, zeilen.filter((r) => r.zustand === k).length]));
  const summe = `${zaehlung.gelesen} von ${zeilen.length} Quellen gelesen · ` + ZUSTAENDE.filter((k) => k !== "gelesen" && zaehlung[k]).map((k) => `${zaehlung[k]} ${k}`).join(" · ");
  const alt = zeilen.filter((r) => r.zustand === "veraltet").map((r) => r.quelle);
  return {
    zeilen,
    wochen: w ? { ...w, text: `${wtext(w.vorwoche, "Vorwoche (S−1)")} · ${wtext(w.folgewoche, "Folgewoche (S+1)")}` } : null,
    gueltigkeit: z.gueltigkeit,
    zaehlung,
    summe: summe.replace(/ · $/, ""),
    widerspruch: befunde.length ? { zeilen: befunde.map((b) => b.text), weitere: Math.max(0, Number(widersprueche.weitere) || 0) } : null,
    hinweis: alt.length ? `Veraltet: ${alt.join(", ")}. Entscheidungen, die fest darauf bauen, sind ungültig, bis neu gelesen ist.` : null,
    stand: `Beurteilt am ${datumUhr(jetzt)}`,
  };
}
