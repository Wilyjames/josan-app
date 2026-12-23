// MA-TELEFON 23.12.2026 — la ligne « App installieren » du menu, au bureau et chez le Mitarbeiter (appInstallieren.js, clé AUS).
import { useEffect, useRef, useState } from "react";
import { tt } from "../../i18n.js";
import { appInstallierenAn, aufInstallAngebot, geraetArt, installAngebotOeffnen, schonInstalliert, SCHRITTE } from "./appInstallieren.js";

export default function AppInstallieren({ form = "buero", icon = null }) {
  const [, neu] = useState(0), [offen, setOffen] = useState(false), schritte = useRef(null);
  useEffect(() => aufInstallAngebot(() => neu((n) => n + 1)), []);
  useEffect(() => { if (offen && schritte.current) schritte.current.scrollIntoView({ block: "nearest" }); }, [offen]);   // le menu est plein : les étapes s'ouvraient sous son bord
  if (!appInstallierenAn() || schonInstalliert()) return null;
  const ma = form === "ma";
  const klick = async () => { if (offen) { setOffen(false); return; } if ((await installAngebotOeffnen()) === null) setOffen(true); };
  const liste = offen ? <div className={ma ? "mx-row" : "side-ordnung-h"} data-anker="app-installieren-schritte" ref={schritte}><span className={ma ? "mx-tx" : undefined}>
    <ol>{SCHRITTE[geraetArt()].map((s) => <li key={s}>{tt(s)}</li>)}</ol>
    <a className={ma ? "mx-lnk" : undefined} href="/download/">{tt("Ausführliche Anleitung")}</a></span></div> : null;
  return ma
    ? <><button type="button" className="mx-row" data-anker="app-installieren" aria-expanded={offen} onClick={klick}><span className="mx-ri" aria-hidden="true">{icon}</span><span className="mx-tx"><b>{tt("App installieren")}</b><small>{tt("Auf diesem Gerät, mit eigenem Symbol")}</small></span></button>{liste}</>
    : <div className="side-ordnung no-print"><button type="button" className="side-ordnung-b" data-anker="app-installieren" aria-expanded={offen} onClick={klick}><span aria-hidden="true">{icon || "⤓"}</span><span>{tt("App installieren")}</span></button>{liste}</div>;
}
