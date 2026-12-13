// ============================================================
//  Z1 · F5b (13.12.2026) — BERICHTE à l'écran : le Tagesbericht vorbelegt (clé zwilling:modul_verhalten_1213 ; AUS :
//  rien rendu, rien calculé, rien lu). Règle : aufgabenZwilling.js (tagesberichtBefund). Monté dans la BerichtBox de la
//  TodoEcke (le formulaire « Bericht an die Leitung », période Tag) : « Aus dem Tag übernehmen » pose le texte dans le
//  champ existant (`patch`) ; rien n'est envoyé, la personne garde la main. Semaine et LN : le contexte du coin todo
//  (BerichtKachelKontext, ce que la coque passe déjà à la TodoEcke) — aucune lecture neuve.
// ============================================================
import { useContext, useMemo } from "react";
import { BerichtKachelKontext } from "../../todo/components/BerichtKennzahlenBand.jsx";
import { modulVerhaltenAn } from "./schalter.js";
import { tagesberichtBefund } from "./aufgabenZwilling.js";
import ZwillingBefund from "./ZwillingBefund.jsx";

const ein = (an) => (an === undefined ? modulVerhaltenAn() : !!an);

// ------------------------------------------------------------------------------------------------
//  berichte — le Tagesbericht vorbelegt
// ------------------------------------------------------------------------------------------------
function TagesberichtInnen({ f, patch, week, lnState }) {
  const kontext = useContext(BerichtKachelKontext) || {};
  const w = week !== undefined ? week : kontext.week;
  const ln = lnState !== undefined ? lnState : kontext.lnState;
  const daten = useMemo(() => ({ week: w || null, lnState: ln, datum: f.datum, periode: f.periode, text: f.text || "", uebernehmen: typeof patch === "function" ? (neu) => patch({ text: neu }) : null }), [w, ln, f.datum, f.periode, f.text, patch]);
  return <ZwillingBefund an rechne={tagesberichtBefund} daten={daten} ueber="Zwilling · Tagesbericht aus dem Tag" anker="zwilling.tagesbericht" />;
}
/** BerichtBox (TodoEcke) : `f` = le formulaire ouvert, `patch` = son geste ; semaine et LN par le contexte du coin todo. */
export default function TagesberichtVorschlag({ f, patch, week = undefined, lnState = undefined, an = undefined }) {
  if (!ein(an) || !f || f.periode !== "tag") return null;
  return <TagesberichtInnen f={f} patch={patch} week={week} lnState={lnState} />;
}
