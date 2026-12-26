// ZWILLING NEU · Z1 — une décision, ouverte depuis sa carte : le dossier de Z3 (entscheidung/Anschluss.jsx), avec les cas que le calcul partagé
// de Z0 tient déjà. Aucune lecture de plus. Chargé seulement au clic, et seulement si planspiel:fassung_geste_1223 est allumée (MeinZwillingTor.jsx) :
// éteinte, le dossier ne saurait rien inscrire, et la carte ouvre son endroit dans l'app, comme avant.
import { useEffect, useState } from "react";
import { tt } from "../../../i18n.js";
import { berechnetPorten } from "../kern/anschluss.js";
import { berechnetGeteilt } from "../kern/faelle.js";
import { EntscheidungDossier } from "../entscheidung/Anschluss.jsx";
import { entscheidungAus } from "../entscheidung/modell.js";

const teilen = (profil) => berechnetGeteilt(berechnetPorten(profil), { vorn: true });
/** Ce cas est-il un choix à faire ? Un cas sans Weg possible n'en est pas un : son bouton d'avant règle mieux. */
// eslint-disable-next-line react-refresh/only-export-components
export function istEntscheidung(fallId, profil, geteilt = teilen) {
  const B = geteilt(profil);
  try { const F = B.stand().FAELLE, f = ((F && F.faelle) || []).find((x) => x && x.id === fallId), e = f && entscheidungAus(f, { jetzt: Math.floor(Date.now() / 60000), profil }); return !!e && e.wege.length > 0; } finally { B.halt(); }
}
export default function DossierEinzeln({ id, profil, onSchliessen, geteilt = teilen, Dossier = EntscheidungDossier }) {
  const [S, setS] = useState(null);
  useEffect(() => { const B = geteilt(profil), zeig = () => setS({ ...B.stand() }); const ab = B.abonnieren(zeig); zeig(); return () => { ab(); B.halt(); }; }, [profil, geteilt]);
  return <>
    <button type="button" className="zn-link" data-geste="zn-dossier-zurueck" onClick={onSchliessen}>‹ {tt("Zurück")}</button>
    {S ? <Dossier fallId={id} FAELLE={S.FAELLE} DRAN={S.DRAN} gelesen={S.gelesen} profil={profil} /> : null}
  </>;
}
