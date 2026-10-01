// ============================================================
//  K3 · 01.10.2026 : LE PASSAGE QUI FABRIQUE LES PROPOSITIONS.
//  (Concept Datencenter v3 §10 ; mission K3, livrable ② ; décision 55.)
//
//  K1 a posé la file de confirmation et dit « rien ne fabrique de proposition
//  aujourd'hui : la file t'attend ». Ce passage la nourrit. Il lit le registre
//  et le plan, calcule les propositions PURES (`lib/dokument/vorschlaege.js`)
//  pour les fiches du registre qu'aucun Zeiger ouvert ne vise, et pose chacune
//  par la porte existante `zeigerSetzen` avec `herkunft: "vorschlag"` : la
//  porte la rend non confirmée, la cloche la pose à ceux qui rangent les
//  pièces, et `zeigerBeweisend` l'écarte de toute couverture tant qu'un
//  humain ne l'a pas confirmée.
//
//  IDEMPOTENT : l'identifiant d'un Zeiger se calcule, donc rejouer le passage
//  retrouve la proposition et ne fait sonner personne une seconde fois. Une
//  proposition écartée (close avec motif) ne revient pas.
//
//  QUI LE LANCE : la Nachführung du registre (`registerNachfuehrung.js`),
//  après un passage qui a INSCRIT une pièce neuve ; et le panneau du
//  Datencenter, à la main (ligne d'hôte rapportée). QUI REÇOIT : la file de
//  confirmation (cloche `dokumentregister_vorschlag`, domaine `dateien`), et
//  le journal (une ligne par passage qui a posé quelque chose, avec son compte).
// ============================================================
import { logEreignis } from "../../lib/verlauf.js";
import { registerRepository } from "./registerRepository.js";
import { datencenterRepository } from "./repository.js";
import { leseDatencenter } from "../../lib/dokument/leser.js";
import { vorschlaegeFuer, VORSCHLAEGE_AKTIV } from "../../lib/dokument/vorschlaege.js";
import { kaestenAusWochen } from "../ln/postfachAdapter.js";
import { weekEinsaetze, geplanteSchicht } from "../../lib/woche.js";
import { dayDate, isoDay } from "../../lib/dates.js";

/** Les vacations du plan, sous la forme que les propositions lisent. */
export function einsaetzeAusWochen(weeks) {
  const out = [];
  for (const w of Array.isArray(weeks) ? weeks : []) {
    if (!w) continue;
    for (const e of weekEinsaetze(w)) {
      if (!geplanteSchicht(e)) continue;
      const d = dayDate(w.monday, e.tag);
      const tag = d ? isoDay(d) : "";
      const bi = Number(String(e.id || "").split("_")[1]);
      if (!tag || !Number.isFinite(bi)) continue;
      out.push({ name: e.name, maId: e.maId || "", tag, baustelleKey: `${w.tag}|${bi}` });
    }
  }
  return out;
}

/**
 *  LE PASSAGE.
 *    vorschlaegeErzeugen({ weeks, von, textVon, jetzt })
 *  Rend `{ aus, geprueft, gesetzt, schon, abgelehnt, vorschlaege }`.
 */
export async function vorschlaegeErzeugen({ weeks = [], von = null, textVon = null, jetzt = null } = {}) {
  if (!VORSCHLAEGE_AKTIV) return { aus: true, geprueft: 0, gesetzt: 0, schon: 0, abgelehnt: [], vorschlaege: [] };
  const [quellen, register, zeiger] = await Promise.all([
    datencenterRepository.quellen(), registerRepository.liste(), registerRepository.zeiger(),
  ]);
  const { eintraege } = leseDatencenter({ quellen, weeks: weeks || [], register, zeiger });
  // Seules les fiches DU REGISTRE peuvent recevoir un Zeiger (la porte refuse
  // un lien vers une fiche absente), et seulement celles que rien ne vise.
  const offen = new Set(zeiger.filter((z) => !z.geschlossenAm).map((z) => z.wurzel));
  const ziele = eintraege.filter((e) => e && e.wurzelArt === "persistent" && !offen.has(e.wurzel)).map((e) => e.wurzel);
  const vorschlaege = vorschlaegeFuer(eintraege, {
    kaesten: kaestenAusWochen(weeks) || [], einsaetze: einsaetzeAusWochen(weeks),
    personen: quellen && Array.isArray(quellen.mitarbeiter) ? quellen.mitarbeiter : [],
    zeiger, textVon, nurWurzeln: ziele,
  });
  let gesetzt = 0, schon = 0;
  const abgelehnt = [];
  for (const v of vorschlaege) {
    const r = await registerRepository.zeigerSetzen({ wurzel: v.wurzel, ziel: v.ziel, rolle: v.rolle,
      herkunft: "vorschlag", indizien: v.indizien }, { von, jetzt });
    if (r.refus) abgelehnt.push({ wurzel: v.wurzel, ziel: v.ziel, refus: r.refus.code });
    else if (r.neu) gesetzt += 1;
    else schon += 1;
  }
  if (gesetzt) {
    try {
      await logEreignis({ aktion: "dokumentregister_vorschlaege", domaene: "dateien", akteur: von,
        ref: "vorschlaege", details: { geprueft: ziele.length, gesetzt, schon, abgelehnt: abgelehnt.length } });
    } catch { /* la trace réessaiera */ }
  }
  return { aus: false, geprueft: ziele.length, gesetzt, schon, abgelehnt, vorschlaege };
}
