// ============================================================
//  07.11.2026 · LAUF 4 · fenêtre MA — L'EN-TÊTE (maquette v22) : sous la
//  salutation, « Mo., 09.11.2026 · KW 46 » et, quand il est actif, « 🌙 Nicht
//  stören » (réglage serveur du lot ma-checkin-ns : nicht_stoeren_lesen).
//  08.11.2026 · lot kopfzeile-viewas : en vue empruntée (nurLesen = viewAs),
//  la RPC lirait le réglage du COMPTE CONNECTÉ (le Dispo), pas du MA regardé.
//  Sous nurLesen : aucune lecture, rien d'affiché.
// ============================================================
import { useEffect, useState } from "react";
import { tt } from "../../../i18n.js";
import { kopfNichtStoerenLaden, kopfNichtStoerenSichtbar } from "../kopfNichtStoeren.js";
import { kopfDatum } from "../logic.js";
import { stilEinsetzen } from "../stil.js"; import { useTagWechsel } from "../tagWechsel.js";

export default function KopfZeile({ jetzt, nurLesen = false }) {
  const [ns, setNs] = useState(null); useTagWechsel();   // rev-maheute 7 (D3) : la date de l'en-tête change à minuit
  useEffect(() => {
    stilEinsetzen();
    let lebt = true;
    kopfNichtStoerenLaden({ nurLesen }).then((r) => { if (lebt) setNs(r); }, () => {});
    return () => { lebt = false; };
  }, [nurLesen]);
  return (
    <div className="mc-kw" data-anker="ma-kopf-datum">{kopfDatum(jetzt || new Date())}
      {kopfNichtStoerenSichtbar(ns, nurLesen) ? <span className="mc-ns" data-anker="ma-kopf-nicht-stoeren" title={tt("Nicht stören außerhalb meiner Schichten")}> · 🌙 {tt("Nicht stören")}</span> : null}</div>
  );
}
