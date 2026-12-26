// ============================================================
//  M9 (30.11.2026) · C24-2 — LE MA VOIT SON GESPRÄCHSTERMIN SUR HEUTE (palette mx-, MaHeute.jsx, l'écran que la prod
//  rend aux MA par MaHeuteTor). Sous antraege:gespraech_termin_2_1201 ET antraege:gespraech_termin_ma_1130 seulement :
//  AUS → null, rien n'est lu (le rendu d'hier, octet pour octet). En vue empruntée (nurLesen, viewAs) : null — la porte
//  lit auth.uid(), pas la personne regardée.
//  Montre le PROCHAIN Termin du MA, non abgesagt, pas encore fini, dont le jour de Berlin est aujourd'hui ou dans les
//  7 jours (gespraechTerminHeute) : une carte comme « Für dich » (mx-card, mx-sec-h, une ligne mx-task) ; bouton
//  « Bestätigen » tant que la version courante n'est pas confirmée. Le Thema n'existe pas ici (la porte ne le lit pas).
//  Import STATIQUE depuis MaHeute.jsx (module déjà chargé) : aucun chunk neuf.
// ============================================================
import { useEffect, useState } from "react"; import { useTabellenRunde } from "../../../lib/useTabellenRunde.js";
import { tt } from "../../../i18n.js";
import { berlinZeit } from "../../../lib/dates.js";
import { gespraechTermin2An, gespraechTermine2Lesen, gespraechTerminHeute, gespraechTerminText, gespraechTerminZustand, gespraechTerminBestaetigen } from "../gespraechTermin.js";

const BLAU = { "--c": "var(--st-info)", "--c-s": "var(--mx-info-fl)" };   // la tuile « blue » de la palette (MaHeute.jsx, COL)

function Karte({ jetzt, vorgabe }) {
  const [liste, setListe] = useState(vorgabe);
  const [runde, setRunde] = useState(0);
  const [laeuft, setLaeuft] = useState(false);
  const [fehler, setFehler] = useState("");
  const tabRunde = useTabellenRunde(/^team_anforderung$/); useEffect(() => {
    let lebt = true;
    gespraechTermine2Lesen().then((l) => { if (lebt) setListe(Array.isArray(l) ? l : []); });
    return () => { lebt = false; };
  }, [runde, tabRunde]);
  const t = gespraechTerminHeute(liste, jetzt instanceof Date && !isNaN(jetzt) ? jetzt : new Date());
  const text = gespraechTerminText(t, berlinZeit);
  if (!t || !text) return null;
  const z = gespraechTerminZustand(t);
  const bestaetigen = async () => {
    setLaeuft(true); setFehler("");
    const r = await gespraechTerminBestaetigen(t);
    setLaeuft(false);
    if (!r.ok) setFehler(tt(r.fehler));
    setRunde((n) => n + 1);
  };
  return (
    <section className="mx-card" data-anker="heute.gespraech-termin" data-zustand={z.bestaetigt ? "bestaetigt" : "offen"}>
      <div className="mx-sec-h"><h3>{tt("Gesprächstermin")}</h3><small>{z.bestaetigt ? tt("bestätigt") : z.verschoben ? tt("verschoben") : tt("neu")}</small></div>
      <div className="mx-task" data-anker="heute.gespraech-termin.zeile">
        <span className="mx-tic" style={BLAU}><span aria-hidden="true">📅</span></span>
        <span className="mx-tx"><b>{text}</b>{fehler ? <small role="alert">{fehler}</small> : null}</span>
        {!z.bestaetigt ? <button type="button" className="mx-lnk" disabled={laeuft} onClick={bestaetigen} data-anker="heute.gespraech-termin.bestaetigen">{tt("Bestätigen")}</button> : null}
      </div>
    </section>);
}

// `vorgabe` : banc et seed de DEV seulement (la liste déjà lue, rendue sans attendre l'effet) ; jamais en prod.
export default function GespraechTerminHeuteKarte({ nurLesen = false, jetzt = null, an = gespraechTermin2An(), vorgabe = null }) {
  return an && !nurLesen ? <Karte jetzt={jetzt} vorgabe={vorgabe} /> : null;
}
