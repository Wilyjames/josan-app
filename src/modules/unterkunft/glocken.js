// ============================================================
//  LES DEUX CLOCHES QUE LE CONCEPT UNTERKUNFT PROMET ET QUE PERSONNE NE POSAIT.
//  Lot G du 455 (concept UNTERKUNFT 07.08, §16 ; regle de la maison §11.1).
//
//   . `unterkunft_bedarf_offen`     : une Baustelle a des gens qui ont besoin
//                                     d un lit (§6) et pas assez de places
//                                     prevues. La decision reste au
//                                     responsable Unterkunft : l avis ne
//                                     reserve rien.
//   . `unterkunft_leerstand_warnung`: une maison payee que personne n occupe,
//                                     ou occupee a moins de la part reglee de
//                                     ses places (§8).
//
//  CE FICHIER EST PUR : ni magasin, ni horloge, ni reseau. Il decide ce qui
//  DOIT sonner aujourd hui et rend, avec le lot, la LISTE DE SURVIE (`sollIds`)
//  que le balayage de sortie lit : l emetteur et le retrait composent le meme
//  id, sinon la cloche survit au fait qu elle annoncait (n°266).
//
//  UN AVIS, UNE CLE, UN LECTEUR NOMME. La cle porte le profil qui lit
//  (`uk-bedarf:<lecteur>:<baustelle>`) : sans lui le second avis ecraserait le
//  premier et un seul profil recevrait quoi que ce soit. Rejouer le calcul
//  REMPLACE l avis ; il ne l empile pas.
// ============================================================
import { dayDate, isoDay } from "../../lib/dates.js";
import { clean, gleicherName } from "../../lib/format.js";
import { niemandVorOrt } from "../../lib/woche.js";
import { slugig } from "../fahrgemeinschaft/glocken.js";
import { bedarfJeBaustelle, verschwendung, unterkunftStatus } from "./logic.js";

export const UK_BEDARF_PRAEFIX = "uk-bedarf:";
export const UK_BEDARF_TYP = "unterkunft_bedarf_offen";
export const UK_LEERSTAND_PRAEFIX = "uk-leerstand:";
export const UK_LEERSTAND_TYP = "unterkunft_leerstand_warnung";

/** Les lecteurs : le besoin va a qui place (Unterkunft) et a qui replanifie
 *  (Einsatzleitung) ; le Leerstand va a qui gere la maison (Unterkunft) et a
 *  qui paie le loyer (Verwaltung). Aucun autre profil n est bruite. */
export const UK_BEDARF_LESER = Object.freeze(["unterkunft", "einsatzleiter"]);
export const UK_LEERSTAND_LESER = Object.freeze(["unterkunft", "verwaltung"]);

/** Le fait qui regle chaque avis : ce que le banc relit. */
export const UK_GLOCKEN_RETRAIT = Object.freeze({
  [UK_BEDARF_TYP]: "les places prevues couvrent les personnes qui en ont besoin, ou la Baustelle n a plus de Schicht a venir",
  [UK_LEERSTAND_TYP]: "quelqu un occupe la maison, ou elle ne coute plus rien, ou elle n est plus active",
});

export const ukBedarfGlockenId = (drole, baustelle) => `${UK_BEDARF_PRAEFIX}${drole}:${slugig(baustelle)}`;
export const ukLeerstandGlockenId = (drole, unterkunftId) => `${UK_LEERSTAND_PRAEFIX}${drole}:${unterkunftId}`;

// ------------------------------------------------------------
//  Qui est planifie ou, A PARTIR D AUJOURD HUI. C est le balayage du plan que
//  l onglet Zuordnungen fait deja pour sa table, avec une borne de plus : un
//  lit ne se reclame pas pour une Schicht passee.
// ------------------------------------------------------------
/** @returns {Object<string, Array<{name:string,start:string}>>} par Baustelle. */
export function planEintraegeAb(weeks = [], mitarbeiter = [], ab = "") {
  const je = {};
  const startVon = (n) => {
    const m = (mitarbeiter || []).find((x) => x && gleicherName(x.name, n));
    return (m && m.start) || "";
  };
  for (const w of weeks || [])
    for (const b of w.blocks || [])
      for (let d = 0; d < 7; d++) {
        const titel = (b.titles && b.titles[d]) || "";
        if (!titel) continue;
        const dd = dayDate(w.monday, d);
        const iso = dd ? isoDay(dd) : "";
        if (ab && iso && iso < ab) continue;
        // n°185 : une Schicht storniert ne reclame aucun lit.
        if (niemandVorOrt((b.days && b.days[d] && b.days[d].status) || "")) continue;
        for (const p of b.pers || []) {
          const pd = p.perDay && p.perDay[d];
          const name = pd && pd.abgerechnet;   // hotfix 14.11 : abgerechnet als seul, jamais gemeldet
          if (!name) continue;
          (je[titel] = je[titel] || new Map()).set(name, { name, start: startVon(name) });
        }
      }
  return Object.fromEntries(Object.entries(je).map(([k, m]) => [k, [...m.values()]]));
}

/**
 * Le besoin non couvert, par Baustelle, et les cloches qui en decoulent.
 * @param p.planEintraege   { baustelle: [{name,start}] }
 * @param p.baustellenAdr   fonction (baustelle) -> adresse, ou ""
 * @returns {{ lot, sollIds, befunde }} ; `befunde` : une ligne par Baustelle avec `fehlt`.
 */
export function bedarfGlocken({ planEintraege = {}, baustellenAdr = () => "", zuordnungen = [],
  unterkuenfte = [], regeln = null, heute = "", tt = (x) => x } = {}) {
  const lot = [], sollIds = [], befunde = [];
  for (const baustelle of Object.keys(planEintraege || {}).sort()) {
    const b = bedarfJeBaustelle({ baustelle, von: heute, bis: "",
      eintraege: planEintraege[baustelle] || [], baustellenAdr: baustellenAdr(baustelle) || "",
      zuordnungen, unterkuenfte, regeln });
    if (!(b.fehlt > 0)) continue;
    befunde.push(b);
    for (const drole of UK_BEDARF_LESER) {
      const id = ukBedarfGlockenId(drole, baustelle);
      sollIds.push(id);
      lot.push({ id, an: "dispo:" + drole, typ: UK_BEDARF_TYP, prioritaet: "warnung",
        titel: tt("Unterkunft-Bedarf offen"),
        text: `${baustelle}: ${b.mitBedarf.length} ${tt(b.mitBedarf.length === 1 ? "Person mit Bedarf" : "Personen mit Bedarf")}, `
          + `${b.gedeckt} ${tt("Plätze vorgesehen")} — ${b.fehlt} ${tt("ohne Unterkunft")}`,
        ziel: { view: "unterkunft" } });
    }
  }
  return { lot, sollIds, befunde };
}

/**
 * Le Leerstand, maison par maison, et les cloches qui en decoulent. Seules les
 * maisons ACTIVES sonnent (une maison pas encore ouverte ou deja rendue ne
 * perd pas d argent), et une maison vide coute (`kosten > 0`, la regle de
 * `verschwendung`, qui reste l unique juge du Leerstand).
 */
export function leerstandGlocken({ unterkuenfte = [], zuordnungen = [], vertraege = [],
  heute = "", warnAuslastung = null, tt = (x) => x } = {}) {
  const lot = [], sollIds = [];
  const aktiv = new Set((unterkuenfte || [])
    .filter((u) => u && u.id && unterkunftStatus(u, zuordnungen, heute || new Date()) === "Aktiv")
    .map((u) => u.id));
  const funde = verschwendung(unterkuenfte, { datum: heute || new Date(), zuordnungen, vertraege,
    ...(warnAuslastung != null ? { warnAuslastung } : {}) });
  for (const f of funde) {
    if (f.typ !== "leer" && f.typ !== "unterbelegt") continue;
    if (!aktiv.has(f.unterkunftId)) continue;
    for (const drole of UK_LEERSTAND_LESER) {
      const id = ukLeerstandGlockenId(drole, f.unterkunftId);
      if (sollIds.includes(id)) continue;
      sollIds.push(id);
      lot.push({ id, an: "dispo:" + drole, typ: UK_LEERSTAND_TYP,
        prioritaet: f.typ === "leer" ? "warnung" : "info",
        titel: f.typ === "leer" ? tt("Leerstand: Haus ohne Belegung") : tt("Leerstand: Haus kaum belegt"),
        text: clean(f.text), ziel: { view: "unterkunft" } });
    }
  }
  return { lot, sollIds, funde: funde.filter((f) => f.typ === "leer" || f.typ === "unterbelegt") };
}
