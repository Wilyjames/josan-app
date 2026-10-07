// ============================================================
//  SMART §2.4 · 07.10.2026 — LE VOLET « VERBUNDEN » D'UNE SCHICHT, tel que le
//  détail d'une Schicht du Wochenplan l'ouvre.
//
//  Ce fichier ne lit rien et ne juge rien : il appelle `verbundenFuer` pour
//  `{ art: "schicht", sid }` avec le monde que l'écran lui donne, et passe le
//  résultat au volet. Il existe pour une seule raison : le lecteur du volet
//  touche le Lohn, les LN, le matériel et la Fahrgemeinschaft, et ces
//  modules n'ont rien à faire dans le démarrage du shell. App.jsx le charge
//  à la demande (`faul`), au premier clic sur « Verbunden ».
// ============================================================
import { verbundenFuer } from "../../../lib/smart/verbunden.js";
import VerbundenPanel from "./VerbundenPanel.jsx";

export default function SchichtVerbunden({ sid, welt, profil = null, onGehZu = null }) {
  return <VerbundenPanel ergebnis={verbundenFuer({ art: "schicht", sid }, welt, { profil })} onGehZu={onGehZu} />;
}
