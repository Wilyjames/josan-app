// ============================================================
//  V2 · lesen/repli22/fahrzeugWegEcht.js (compte 2, I166) — R15 sur les VRAIES données (« retirer V-L après prévisualisation,
//  avant application → invalidation des actions dépendantes et conservation du reste ; aucune réservation fondée sur l'ancienne
//  version »). Réel : state:fuhrpark. Une Zuordnung en cours ou à venir dont le Fahrzeug n'existe plus (retiré de la liste)
//  ou ne peut plus rouler sur la période (TÜV dépassé avant la fin de la période) est une action DÉPENDANTE devenue invalide ;
//  les autres Zuordnungen restent valides (comptées). Le lecteur n'écrit rien : il dit ce qui est à refaire.
//  Clé `concept:v2_fahrzeug_weg_echt_1219`, AUS. Fiche docs/schalter/concept-v2-fahrzeug-weg-echt-1219.md.
//  Source : app_state `state:fuhrpark`, SELECT seul (app_state_lesbar). Profils : droit fuhrpark.select (repli : master, chefin,
//  einsatzleiter, fuhrpark). Mitarbeiter : rien lu.
// ============================================================
import { schalterAn } from "../../../../../lib/schalterKarte.js";
import { echteDatenAn, darf, kvLesen, txt, liste, berlinTag, tagDe, heutePlus, personDe, fahrzeugDe, NICHT_GELESEN, KEIN_RECHT } from "./gemeinsam.js";

export const V2_FAHRZEUG_WEG_ECHT = "concept:v2_fahrzeug_weg_echt_1219";
/** AN seulement si la clé est « an » strict ET concept:v2_echte_daten_1217 « an » strict. */
export const fahrzeugWegEchtAn = () => { try { return schalterAn(V2_FAHRZEUG_WEG_ECHT) === true && echteDatenAn(); } catch { return false; } };
export const PROFILE = Object.freeze(["master", "chefin", "einsatzleiter", "fuhrpark"]);
const wer = (z) => personDe(z.mitarbeiterName);   // I172e : jamais l'id (avant : mitarbeiterName || mitarbeiterId)

/** Le dernier jour de validité du TÜV (« AAAA-MM-JJ » ou « AAAA-MM » = fin du mois) ; null si absent ou illisible. */
export function tuevEnde(v) {
  const s = txt(v);
  if (/^\d{4}-\d{2}$/.test(s)) { const d = new Date(Date.UTC(Number(s.slice(0, 4)), Number(s.slice(5, 7)), 0)); return d.toISOString().slice(0, 10); }
  return berlinTag(s);
}

/** PUR : state:fuhrpark → { ungueltig: [{code,text}], gueltig: n }. */
export function fahrzeugWeg(fuhrpark, heute) {
  const fz = new Map(liste(fuhrpark && fuhrpark.fahrzeuge).map((f) => [txt(f.id), f]));
  const ungueltig = []; let gueltig = 0;
  for (const z of liste(fuhrpark && fuhrpark.zuordnungen)) {
    const id = txt(z.fahrzeugId), von = berlinTag(z.von), bis = z.bis ? berlinTag(z.bis) : "";
    if (!id || !von || !txt(z.mitarbeiterId || z.mitarbeiterName) || (bis && bis < heute)) continue;
    const f = fz.get(id);
    const zr = bis ? `${tagDe(von)}–${tagDe(bis)}` : `ab ${tagDe(von)}`;
    if (!f) { ungueltig.push({ code: "FAHRZEUG_ENTFERNT", text: `Zuordnung ${wer(z)} (${zr}): das Fahrzeug ist nicht mehr in der Liste. Abhängige Zuordnung ungültig: neu planen, nichts auf der alten Fassung reservieren.` }); continue; }
    const ende = tuevEnde(f.tuevBis);
    const name = fahrzeugDe(f);   // I172e : sans Kennzeichen ni nom → « ein Fahrzeug » (avant : `Fahrzeug ${id}`)
    if (ende && ende < (bis || heute)) {   // période ouverte : seulement un TÜV déjà dépassé
      ungueltig.push({ code: "FAHRZEUG_GESPERRT", text: `${name} · Zuordnung ${wer(z)} (${zr}): TÜV bis ${tagDe(ende)}, danach darf es nicht fahren. Abhängige Zuordnung ungültig: neu planen.` });
      continue;
    }
    gueltig += 1;
  }
  return { ungueltig, gueltig };
}

export async function fahrzeugWegEchtLesen(client, { profil = "", jetzt = new Date() } = {}) {
  if (!fahrzeugWegEchtAn()) return { aus: true };
  if (!darf(profil, "fuhrpark.select", PROFILE)) return { aus: false, recht: false, text: KEIN_RECHT };
  const heute = heutePlus(jetzt, 0);
  const fp = await kvLesen(client, "state:fuhrpark");
  const quellen = { "state:fuhrpark": fp ? "gelesen" : NICHT_GELESEN };
  if (!fp) return { aus: false, recht: true, gelesen: false, quellen, text: `Fahrzeuge: ${NICHT_GELESEN}` };
  const { ungueltig, gueltig } = fahrzeugWeg(fp, heute);
  return { aus: false, recht: true, gelesen: true, quellen, zeilen: ungueltig,
    text: `Zuordnungen ab ${tagDe(heute)}: ${ungueltig.length} ungültig (Fahrzeug entfernt oder gesperrt) · ${gueltig} bleiben gültig` };
}
