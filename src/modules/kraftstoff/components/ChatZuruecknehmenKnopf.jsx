// ============================================================
//  NUIT 21.11.2026 (décision de M6 56dn) — LE BOUTON « Zurücknehmen » DU FIL D'UN TANKBELEG.
//
//  La porte `kraftstoffRepository.chatZuruecknehmen` (T50, 13.11) existait sans écran. Ce bouton
//  l'appelle, sous la clé NEUVE read_from["kraftstoff:chat_zuruecknehmen_knopf_1121"] (AUS par
//  défaut : TransaktionsChat ne le monte pas). Seul l'auteur le voit, sur SES messages de moins de
//  30 minutes (`darfChatZuruecknehmen`, la règle de la porte). Le motif est demandé AVANT le geste,
//  par la `frage()` de la maison (Pflicht) ; le refus de la porte revient mot pour mot dans le toast.
//  Cible du pouce : 44 px, portée par la classe .linkbtn (min-height:44px, décision du propriétaire) — pas de hauteur en px dans le JSX (banc responsive).
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { chatZuruecknehmenKlick } from "../chatZuruecknehmenKlick.js";

export default function ChatZuruecknehmenKnopf({ nachricht, von, name, chatZuruecknehmen, toast }) {
  const [busy, setBusy] = useState(false);
  const klick = async () => {
    if (busy) return;
    setBusy(true);
    await chatZuruecknehmenKlick({ nachricht, von, name, chatZuruecknehmen, toast });
    setBusy(false);
  };
  if (!nachricht || nachricht.id == null) return null;   // complément 21.11 (banc audit-schirm-rendu) : sans message, pas de bouton — le rendu ne tombe pas
  return (
    <button type="button" className="linkbtn no-print" data-a="kfChatZuruecknehmen" data-id={nachricht.id}
      disabled={busy} title={tt("Grund ist Pflicht")} style={{ alignSelf: "flex-end" }} onClick={klick}>
      {tt("Zurücknehmen")}
    </button>
  );
}
