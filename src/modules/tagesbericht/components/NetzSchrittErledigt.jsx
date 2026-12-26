// ============================================================
//  TAGESBERICHT · « VOM NETZ GESTARTETE SCHRITTE » (lot T1-greffe, M40-T1G 04.12, décision M10 n° 100) — monté par « Meine
//  Ablauf-Schritte » sous les clés `tagesbericht:netz` ET `zwilling:schritt_ende_1204` seulement (clé AUS : jamais monté).
//  Mes étapes ouvertes nées du moteur (netz_schritt_ende_meine : le porteur = moi ; jamais une autre personne) et UN geste :
//  « Erledigt » (netz_schritt_erledigt) — l'étape est fermée ; après la dernière étape, rien n'est relayé (décision 2).
//  UNE lecture au montage. En attendant : « wird gelesen … ». Aucune étape, ou 42501 : rien n'est montré. Autre erreur
//  (55000 clé serveur éteinte, réseau) : « nicht gelesen », jamais « rien à faire ». Un refus du serveur est dit en mots.
//  Libellés (D9) : le nom de l'Ablauf du Stamm ; sans source, l'identifiant tel quel. Styles : classes existantes (tb-ablauf…).
// ============================================================
import { useEffect, useRef, useState } from "react"; import { useTabellenRunde } from "../../../lib/useTabellenRunde.js";
import { tt } from "../../../i18n.js";
import { meineNetzSchritte, schrittErledigt } from "../zwillingSchrittEnde.js";

const datumDe = (iso) => {
  const s = String(iso || "");
  return /^\d{4}-\d{2}-\d{2}/.test(s) ? `${s.slice(8, 10)}.${s.slice(5, 7)}.${s.slice(0, 4)}` : "";
};

const REFUS = Object.freeze({
  "55000": "Nicht erledigt — das Netz führt gerade nichts aus.",
  "42501": "Nicht erledigt — nur wer den Schritt trägt, oder die Geschäftsführung.",
  "22023": "Nicht erledigt — der Schritt ist nicht mehr da.",
});
const refusText = (r) => REFUS[String((r && r.code) || "")] || "Nicht gespeichert — bitte erneut versuchen.";

/** @param {{ lesen?: Function, erledigen?: Function, start?: Array | null }} props — `start` : bancs. */
export default function NetzSchrittErledigt({ lesen = meineNetzSchritte, erledigen = schrittErledigt, start = null, onStand = null } = {}) {
  // undefined : pas encore lu ; null : illisible ; sinon la liste
  const [schritte, setSchritte] = useState(() => (Array.isArray(start) ? start : undefined));
  useEffect(() => { if (onStand) onStand(schritte); }, [schritte, onStand]); const [meldung, setMeldung] = useState(null);
  const [laeuft, setLaeuft] = useState(false);
  const verrou = useRef(false);   // M3 audit-fix 08.12 (18) : `laeuft` ne change qu'au rendu suivant — deux taps du même rendu passaient tous deux

  const holen = async () => {
    let r;
    try { r = await lesen(); } catch { r = null; }
    if (r && Array.isArray(r.schritte)) return r.schritte;
    return r && String(r.code || "") === "42501" ? [] : null;
  };
  const tabRunde = useTabellenRunde(/^netz_motor_vorgaenge$|^netz_schritt_teile_erledigt$/); useEffect(() => {
    if (Array.isArray(start)) return undefined;
    let lebt = true;
    holen().then((s) => { if (lebt) setSchritte(s); });
    return () => { lebt = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lesen, start, tabRunde]);

  const erledigt = async (z) => {
    if (verrou.current) return;
    verrou.current = true;
    setLaeuft(true);
    setMeldung(null);
    try {
      let r;
      try { r = await erledigen(z.vorgang); } catch { r = { fehler: "x", code: null }; }
      if (!r || r.fehler !== undefined) setMeldung({ fehler: true, text: refusText(r) });
      else setMeldung({ fehler: false, text: r.stand && r.stand !== "offen" ? "Als erledigt eingetragen." : "Gespeichert." });
      setSchritte(await holen());   // relire après CHAQUE geste, refus compris (holen ne lève pas)
    } finally {
      verrou.current = false;
      setLaeuft(false);
    }
  };

  if (Array.isArray(schritte) && !schritte.length && !meldung) return null;
  return (
    <section className="tb-ablauf" data-anker="tagesbericht.netz.schritt_ende" aria-label={tt("Vom Netz gestartete Schritte")}>
      <div className="tb-ablauf-kopf"><h3>{tt("Vom Netz gestartete Schritte")}</h3></div>
      {schritte === undefined ? <p className="tb-hinweis" role="status" data-schritt-ende="liest">{tt("Wird gelesen …")}</p> : null}
      {schritte === null ? <p className="tb-hinweis" role="status" data-schritt-ende="nicht-gelesen">{tt("Nicht gelesen.")}</p> : null}
      {meldung ? <p className={meldung.fehler ? "tb-fehler" : "tb-hinweis"} role={meldung.fehler ? "alert" : "status"}>{tt(meldung.text)}</p> : null}
      {Array.isArray(schritte) && schritte.length ? (
        <ul className="tb-ablauf-schritte">
          {schritte.map((z) => (
            <li key={z.vorgang} className="tb-ablauf-schritt tb-ablauf-schritt--offen" data-vorgang={z.vorgang}>
              <span className="tb-ablauf-name">{z.name || z.ablauf} · {tt("Schritt")} {z.nr} {tt("von")} {z.anzahl}</span>
              {z.titel ? <strong className="tb-ablauf-titel">{z.titel}</strong> : null}
              {datumDe(z.frist) ? <span className="tb-ablauf-stand">{tt("Frist")}: {datumDe(z.frist)}</span> : null}
              <div className="tb-ablauf-aktion">
                <button type="button" className="tb-knopf tb-knopf-prim" disabled={laeuft} data-geste="netz-erledigt" onClick={() => erledigt(z)}>
                  {tt("Erledigt")}
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
