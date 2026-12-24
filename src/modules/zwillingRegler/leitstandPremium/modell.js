// ============================================================
//  Z1 · Leitstand ULTRA PREMIUM (13.12.2026) — le modèle (pur). Les MÊMES calculs que la vue de fix2 (LeitstandAnsicht) :
//  ketteVoll, bedingungenMessen, sollJeGliederVoll, ausnahmen, profilSollAusGesamt, zustandKacheln — ici réunis en une
//  fonction, plus la phrase du héros et l'âge de chaque exception (jamais inventé : sans date, rien).
// ============================================================
import { dayDate, isoDay } from "../../../lib/dates.js"; import { ohneHalbeNachweise } from "../../../lib/lesungVollstaendig1222.js"; import { einFensterAn } from "../../../lib/einFenster1222.js"; export { startZeitraum } from "../../../lib/einFenster1222.js"; export { einsatzWeltStand } from "../../../lib/einsatzWelt.js";   // PLAN 1222 : les conditions restent comptées sur la même fenêtre qu'hier ; les deux exports servent lageErgebnis.js
import { bedingungenMessen, bedingungsEinsaetze } from "../stundenKette.js";
import { wahrheitAn } from "../kettePremium/wahrheit.js"; import { zahlenAn } from "../../../lib/hotfixZahlen1215.js";   /* Z 15.12 hotfix:zahlen_1215 */
import { katalogProfileFuerRegel } from "../stand.js";
import { ketteVoll, anteileAusHistorie, sollJeGliederVoll, profilSollAusGesamt } from "../leitstand/kette.js";
import { ausnahmen, zustandKacheln, ausnahmenDeckel } from "../leitstand/ausnahmen.js"; import { pruefenKachelnModell } from "../../../lib/hotfixPruefenStattVerlust1215.js";
import { fensterFrei } from "../q6/zeitraum.js"; import { wocheLeer } from "../leitstand/lagePlan1223.js"; import { ganzeWoche, plusTage } from "../leitstand/lageKlar1223.js"; import { ketteGemessen } from "../../../lib/hotfixChiffresLage1215.js"; import { chiffresLageAn, chiffresV, chiffresKacheln, ohneUhrzeitFenster } from "./chiffresLage1215.js";   /* REPRISE 15.12 hotfix:chiffres_lage_1215 (L1, L3, L4) */   // Q6 15.6 : `w:N` en plus des trois clés d'hier (mêmes fenêtres)
import { aeltesterFall, alterText } from "../q6/alter.js"; import { planTagUngelesen } from "../../../lib/planUngelesen.js"; import { chiffres1216An, ausnahmenAnzeige } from "../../../lib/hotfixChiffres1216.js";   /* FIX-CHIFFRES 16.12 */
import { q1Rechnen } from "../q1Konzept/rechnen.js"; import { chiffresC1217An } from "../../../lib/hotfixChiffresC1217.js"; import { ketteMitSollEngpass } from "../q1Konzept/q1Konzept.js"; import { eineQuelleAn, engpassEinheitlich } from "../quelle/engpassRegel1216.js";   // Q1 (zwilling:q1_konzept_1213) ; AUS : null

const isoVonWoche = (w) => { const m = w && w.monday ? dayDate(w.monday, 0) : null; return m ? isoDay(m) : ""; };

/** Le Leitstand d'une période : null sans plan lu. `gemerkt` (name, fn) → fn() : ce qui ne dépend pas de la file des cas, gardé par qui demande plusieurs profils pour les mêmes données (planspiel1215 …/stunde/stand.js) ; absent = tout est calculé. Ce qui est gardé se lit, ne se modifie pas. */
export function leitstandRechnen(datenRoh, faelle = [], heute, zeitraum = "woche", { gemerkt = (_, fn) => fn() } = {}) {
  const daten = ohneHalbeNachweise(datenRoh);   /* C2-PLAN-QUELLEN 1222 (fix:lesung_vollstaendig_1222, AUS : le même objet) */ if (!daten || !Array.isArray(daten.weeks)) return null;
  const fenster = fensterFrei(zeitraum, heute);
  const w = daten.weeks.filter((x) => isoVonWoche(x) === fenster.montag);
  if (!w.length && ((Array.isArray(daten.wochenGefallen) && daten.wochenGefallen.includes(fenster.montag)) || planTagUngelesen([], new Date(`${fenster.montag}T12:00:00Z`)))) return null; /* la semaine est tombée : « nicht gelesen », pas « 0 Std. » */  const jeF = `${zeitraum}|${heute}|${fenster.montag}|${fenster.bis || ""}`, v = gemerkt(`leit|${jeF}`, () => chiffresV(ketteVoll(w, { lnState: daten.lnState, istState: daten.istState, projekte: daten.projekte, bis: fenster.bis, stand: daten.stand, vorschau: fenster.vorschau, wahr: daten.wahr || null, historie: daten.historie })));   // ligne 44 : le même chemin que le Leitstand classique · MESURE ligne 53 : historie
  const q1 = q1Rechnen(daten, faelle, v, heute);
  const fq = q1 ? q1.faelle : faelle;
  // HF1 ligne C #34 (fix:stundenkette_wahrheit_1213) : les conditions sur les 4 semaines À VENIR (hier : jours échus) ; Vorwoche rejouée
  const bed = bedingungenMessen(fq, wahrheitAn() && zeitraum !== "vorwoche" && !(chiffresC1217An() && fenster && fenster.bis && heute && (fenster.bis < heute || einFensterAn())) ? gemerkt(`bed|${heute}`, () => bedingungsEinsaetze(daten.weeks, heute, { lnState: daten.lnState, stand: daten.stand || null })) : v.einsaetze);
  const soll = sollJeGliederVoll(daten.soll ? daten.soll.soll : [], anteileAusHistorie(daten.historie ? daten.historie.zeilen : []), { gemessen: v.gemessen, ...(q1 ? { fristen: q1.fristen, vertrag: q1.vertrag } : {}) });
  const kq0 = q1 ? ketteMitSollEngpass(v.kette, soll) : v.kette; const eU = eineQuelleAn() ? engpassEinheitlich(v.kette, soll) : undefined; const kq = eU === undefined ? kq0 : eU && eU.regel === "verlust" ? (() => { const r = { ...kq0, engpass: eU.nr }; delete r.engpassLuecke; return r; })() : { ...kq0, engpass: eU ? eU.nr : null };   // Q1 #47 (décision Z1) : goulot = plus grand écart au Soll ; AUS : la chaîne d'hier · FIX-CHIFFRES 16.12 G8 (hotfix:eine_quelle_1216) : LA règle de la source unique (sous le Soll, sinon la plus grande perte)
  const c16 = chiffres1216An(); const ausAlle = ausnahmen(fq, { einsaetze: v.einsaetze, fenster, deckel: ausnahmenDeckel(v.kette), katalogProfile: (regel) => katalogProfileFuerRegel(regel), engpass: q1 ? kq.engpass : null, kette: q1 ? kq : null, ...(c16 ? { max: Infinity } : {}) })   /* FIX-CHIFFRES 16.12 B5 (hotfix:chiffres_1216) : toutes les règles comptées, 6 montrées ; AUS : 6 */
    .map((a) => { const seit = aeltesterFall(faelle, a.regel); return { ...a, seit, alter: alterText(seit, heute) }; }); const aus = c16 ? ausnahmenAnzeige(ausAlle) : ausAlle;
  const gewichte = profilSollAusGesamt(kq, soll, q1 ? [...bed, q1.organisation] : bed, { leitung: daten.soll ? daten.soll.soll : null });   // HF1 ligne 13 : Soll des conditions
  return { ...v, fenster, bed, soll, aus, gewichte, kacheln: chiffresKacheln(pruefenKachelnModell(zustandKacheln({ kette: kq, bed, aus: ausAlle, faelleGelesen: faelle != null }), kq, fenster), { fenster, heute, zeitraum }), ...(q1 ? { kette: kq, bilanz: q1.bilanz } : {}), ...(ketteGemessen(kq) ? {} : { leer: wocheLeer(w) }), ...(fenster.vorschau || !fenster.bis ? {} : { ganz: ganzeWoche(ketteVoll(w, { lnState: daten.lnState, istState: daten.istState, projekte: daten.projekte, bis: plusTage(fenster.montag, 6), ganzeWoche: true, stand: daten.stand, wahr: daten.wahr || null }).kette, kq) }), ...(chiffresLageAn() ? { ohneUhrzeit: gemerkt(`uhr|${jeF}`, () => ohneUhrzeitFenster(w, fenster)) } : {}) };
}

/** La phrase du héros : { satz, ton } — le goulot et ce qu'il coûte, ou « die Kette hält ». */
export function heldSatz(r) {
  if (!r) return null;
  const k = r.kette;
  const basis = k.glieder[0] && k.glieder[0].gemessen ? k.glieder[0].wirksam : null;
  const eng = k.engpass ? k.glieder[k.engpass - 1] : null;
  if (basis == null) return { art: "leer", basis: null, luecke: null, eng: null };
  // ligne 44 (fix:stundenkette_wahrheit_1213, repris par MESURE) : ce qui est encore offen au dernier maillon mesuré n'est pas
  // « arrivé » — le chiffre du héros = la part PROUVÉE au bout de la chaîne ; « die Kette hält » ne se dit pas tant que des
  // heures sont offen. AUS (aucun offen posé) : la phrase d'hier.
  const gem = k.glieder.filter((g) => g.gemessen);
  const letzte = gem.length ? gem[gem.length - 1] : null;
  if (wahrheitAn() && letzte && letzte.offen > 0) {
    const ende = typeof letzte.ist === "number" ? letzte.ist : Math.max(0, (letzte.wirksam || 0) - letzte.offen);
    return { art: eng ? "engpass" : "offen", basis, luecke: k.luecke, eng, offen: letzte.offen, anteil: basis > 0 ? Math.max(0, Math.min(1, ende / basis)) : null, ...(zahlenAn() && "engpassLuecke" in k ? { nachSoll: true, unterSoll: k.engpassLuecke } : {}) };   /* Z 15.12 hotfix:zahlen_1215 : le goulot choisi par le Soll se dit « unter seinem Soll » aussi quand des heures sont offen (AUS : « verliert die meisten Stunden », faux) */
  }
  return { art: eng ? "engpass" : "ok", basis, luecke: k.luecke, eng, anteil: basis > 0 && k.luecke != null ? Math.max(0, 1 - k.luecke / basis) : null, ...("engpassLuecke" in k ? { nachSoll: true, unterSoll: k.engpassLuecke } : {}) };   // Q1 #47 : clé AN seulement
}
