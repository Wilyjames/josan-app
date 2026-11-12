// ============================================================
//  T48 · le bouton « Bautagebuch » du héros de Heute, pour le Sakra de la Schicht seulement.
//  AUS (read_from["doku:bautagebuch"] absent) : rien n'est rendu — Heute reste celui d'aujourd'hui.
//  Sous viewAs (nurLesen) : absent, comme les autres gestes de Heute (fix-heute ①).
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { schalterAn } from "../../../data/backendFlag.js";
import { BAUTAGEBUCH_SCHALTER } from "../logic.js";
import BautagebuchEintrag from "./BautagebuchEintrag.jsx";

export default function BautagebuchKnopf({ schicht, me, nurLesen = false, toast = null, an = null }) {
  const [offen, setOffen] = useState(false);
  const ein = an == null ? schalterAn(BAUTAGEBUCH_SCHALTER) : !!an;
  if (!ein || nurLesen || !schicht || !schicht.binSakra) return null;
  return (<>
    <button type="button" className="mc-btn" data-anker="heute.bautagebuch" onClick={() => setOffen(true)}>📓 {tt("Bautagebuch")}</button>
    {offen && <BautagebuchEintrag schicht={schicht} me={me} toast={toast} onClose={() => setOffen(false)} />}
  </>);
}
