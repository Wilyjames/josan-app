// M3-LN (08.12.2026) — « Stand je KW » : l'état d'envoi de chaque LN Büro (versendet / Fehler / läuft / wartet), par KW et par
// projet, dans l'onglet « Verlauf » du LN-Versand. Clé ln:offenbach_signal_1208 (AUS : rien n'est rendu ni lu). Logique pure :
// lnVersandStand.js. Classes de la carte LN-Versand (.lnv-*) seulement : aucune couleur en dur, aucun style neuf.
import { useEffect, useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { versandStand, versandStandDokumente } from "./lnVersandStand.js";

const STAND = { gesendet: ["versendet", "lnv-ok"], fehler: ["Fehler", "lnv-err"], laeuft: ["läuft", "lnv-neutral"], wartet: ["wartet", "lnv-warn"] };
const tagDe = (t) => (t ? `${t.slice(8, 10)}.${t.slice(5, 7)}.` : "");
const amDe = (iso) => (iso ? new Date(iso).toLocaleString("de-DE", { timeZone: "Europe/Berlin", dateStyle: "short", timeStyle: "short" }) : "");

export function StandListe({ gruppen }) {
  if (!gruppen.length) return <p className="pa2-hinweis">{tt("Noch kein LN eines Büro-Projekts.")}</p>;
  return (
    <div className="lnv-liste" data-anker="ln-versand.stand">{gruppen.map((g) => (
      <div className="lnv-zeile" key={`${g.kw}|${g.projekt}`} data-anker="ln-versand.stand-kw">
        <div className="lnv-haupt">
          <div>{`${tt("KW")} ${g.nr}/${g.jahr} · ${g.titel}`}</div>
          {g.lns.map((l) => {
            const [st] = STAND[l.stand];
            const grund = l.stand === "wartet" ? (l.freigegeben ? tt("freigegeben, geht beim nächsten Termin raus") : tt("noch nicht freigegeben"))
              : l.stand === "fehler" ? (l.fehler || "") : l.am ? amDe(l.am) : "";
            return <small key={l.id} data-stand={l.stand}>{`${l.nummer || tt("ohne Nummer")} · ${tagDe(l.tag)} · ${tt(st)}${grund ? ` · ${grund}` : ""}`}</small>;
          })}
        </div>
        {["gesendet", "fehler", "laeuft", "wartet"].filter((k) => g.zaehler[k] > 0).map((k) => (
          <span key={k} className={`lnv-chip ${STAND[k][1]}`}>{`${g.zaehler[k]} ${tt(STAND[k][0])}`}</span>))}
      </div>))}
    </div>
  );
}

export default function LnVersandStandListe({ d, buero }) {
  const [doks, setDoks] = useState(null);
  const [fehler, setFehler] = useState(false);
  useEffect(() => {
    let lebt = true;
    versandStandDokumente().then((x) => { if (lebt) { setDoks(Array.isArray(x) ? x : []); setFehler(false); } }, () => { if (lebt) setFehler(true); });
    return () => { lebt = false; };
  }, [d]);
  const gruppen = useMemo(() => versandStand({ versand: d.versand, versandLn: d.versandLn, dokumente: doks || [], buero }), [d, doks, buero]);
  return (<>
    <span className="lnv-abschnitt">{tt("Stand je KW (versendet · Fehler · wartet)")}</span>
    {fehler ? <p className="pa2-hinweis">{tt("LN konnten nicht gelesen werden.")}</p>
      : doks == null ? <p className="pa2-hinweis">{tt("Wird geladen …")}</p> : <StandListe gruppen={gruppen} />}
  </>);
}
