// ============================================================
//  Z1 · F5b (13.12.2026) — BERICHTE à l'écran : le Tagesbericht vorbelegt (clé zwilling:modul_verhalten_1213 ; AUS :
//  rien rendu, rien calculé, rien lu). Règle : aufgabenZwilling.js (tagesberichtBefund). Monté dans la BerichtBox de la
//  TodoEcke (le formulaire « Bericht an die Leitung », période Tag) : « Aus dem Tag übernehmen » pose le texte dans le
//  champ existant (`patch`) ; rien n'est envoyé, la personne garde la main. Semaine et LN : le contexte du coin todo
//  (BerichtKachelKontext, ce que la coque passe déjà à la TodoEcke).
//  Row 108 (13.12) : Ist-Zeiten et Check-in du jour. Ist : la MÊME requête que la Zeiterfassung
//  ([...ZEITBEFUND_QK, "magazine"], mêmes trois magasins, même forme — chaque écriture du dépôt zeitbefund l'invalide).
//  Check-in : ma_status_lesen par statusLesenFuer (droit schreiben.plan ; sans droit, en démo ou en panne → null →
//  « nicht gemessen »), sous ["sonstige_antraege", "checkin_status", …] — la racine que checkinBuchen invalide.
//  AUS : le composant intérieur n'est pas monté, aucune requête n'existe.
// ============================================================
import { useContext, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { istMagazineLesen } from "./tagesberichtQuellen.js";
import { ZEITBEFUND_QK } from "../../zeitbefund/logic.js";
import { statusLesenFuer } from "../../antraege/checkinStatus.js";
import { BerichtKachelKontext } from "../../todo/components/BerichtKennzahlenBand.jsx";
import { modulVerhaltenAn } from "./schalter.js";
import { tagesberichtBefund } from "./aufgabenZwilling.js"; import { useLnDokumente, liestLnDokumente } from "../../ln/useLnDokumente1225.js";
import ZwillingBefund from "./ZwillingBefund.jsx";

const ein = (an) => (an === undefined ? modulVerhaltenAn() : !!an);

// ------------------------------------------------------------------------------------------------
//  berichte — le Tagesbericht vorbelegt
// ------------------------------------------------------------------------------------------------
function TagesberichtInnen({ f, patch, week, lnState, drole, ist, checkin }) {
  const kontext = useContext(BerichtKachelKontext) || {};
  const w = week !== undefined ? week : kontext.week;
  const ln = lnState !== undefined ? lnState : kontext.lnState;
  const tag = String(f.datum || "").slice(0, 10), dokumente = useLnDokumente(liestLnDokumente(drole));
  // Ist : la requête de la Zeiterfassung (même clé, même forme) ; un objet rendu EST une lecture.
  const magazineQ = useQuery({ queryKey: [...ZEITBEFUND_QK, "magazine"],
    queryFn: istMagazineLesen, enabled: ist === undefined }, queryClient);
  // Check-in : ma_status_lesen depuis le jour du Bericht ; null (pas de droit, démo, panne) = non lu.
  const checkinQ = useQuery({ queryKey: ["sonstige_antraege", "checkin_status", drole || "", tag], queryFn: () => statusLesenFuer(drole, tag || null), enabled: checkin === undefined && !!drole && !!tag, retry: false }, queryClient);
  const istL = ist !== undefined ? ist : (magazineQ.data && typeof magazineQ.data === "object" ? magazineQ.data : undefined);
  const checkinL = checkin !== undefined ? checkin : (Array.isArray(checkinQ.data) ? checkinQ.data : undefined);
  const daten = useMemo(() => ({ week: w || null, lnState: ln, dokumente, datum: f.datum, periode: f.periode, text: f.text || "", ist: istL, checkin: checkinL, uebernehmen: typeof patch === "function" ? (neu) => patch({ text: neu }) : null }), [w, ln, dokumente, f.datum, f.periode, f.text, istL, checkinL, patch]);
  return <ZwillingBefund an rechne={tagesberichtBefund} daten={daten} ueber="Zwilling · Tagesbericht aus dem Tag" anker="zwilling.tagesbericht" />;
}
/** BerichtBox (TodoEcke) : `f` = le formulaire ouvert, `patch` = son geste ; semaine et LN par le contexte du coin todo ;
 *  `drole` : le profil (droit de lire le check-in) ; `ist` / `checkin` : faits déjà lus (banc, scènes) — sinon lus ici. */
export default function TagesberichtVorschlag({ f, patch, drole = "", week = undefined, lnState = undefined, ist = undefined, checkin = undefined, an = undefined }) {
  if (!ein(an) || !f || f.periode !== "tag") return null;
  return <TagesberichtInnen f={f} patch={patch} drole={drole} week={week} lnState={lnState} ist={ist} checkin={checkin} />;
}
