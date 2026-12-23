// ============================================================
//  03.11.2026 · DER KOPF DES MODULS LEISTUNGSNACHWEISE.
//
//  Inhaber : « très très beau, très premium … réorganise tous les menus …
//  fais attention à la police ». Der Schirm begann mit zwei roten Bannern
//  und einem langen « Womit anfangen » — die Navigation lag in der Mitte.
//  Jetzt öffnet er wie die « Lage » : ein heller Kopf mit Woche, Titel, dem
//  Stand in einem Satz und DEM nächsten Schritt. Die Zahlen sind die, die
//  der Schirm schon rechnet (`bilanz`, `boxBilanz`) — nichts Neues gezählt.
// ============================================================
import { tt } from "../../../i18n.js";
import { lnOffenSatz } from "../lnZahlen1223.js";

// 04.11.2026 · AUD-D08-410 (Business-Audit) — TROIS « zu prüfen » (4 / 1 / 2) ET
// DEUX « komplett » (0/10, 0/37) SUR LE MÊME ÉCRAN. Ce n'étaient pas des erreurs
// de calcul mais trois ENSEMBLES sous un même mot : les pièces RENDUES à contrôler
// (Ausgabe · Rückgabe, par LN), les JOURS de Schicht dont le LN est déposé
// (`bilanz`, par jour) et les Boxen (`boxBilanz`). Chaque nombre dit désormais
// ce qu'il compte : « Rückgaben zu prüfen », « Tage … komplett », « Boxen komplett ».

export default function LnKopf({ wocheTag = "", bilanz = {}, boxBilanz = {}, zuPruefen = 0, onSchritt, onAnmahnen, anmahnenGesperrt = false, laedt = false, mitRe = false }) {   /* LN-ORDRE W1 (12.11) : `mitRe` — sous AN de ln:ordre_kopf les tuiles disparaissent, la tête dit aussi « ohne RE » */   // AUD-D08-410 (05.11.2026, lot E1) : `laedt` — tant que la Dokumentenablage (LN dérivés du plan) se lit, aucun compte (mesuré : « 9 Schichten ohne LN » puis 5 sans geste)
  const ohneLn = bilanz.ohneLn || 0; const ohneRe = mitRe ? bilanz.ohneRe || 0 : 0;
  const gesamt = bilanz.gesamt || 0;
  const komplett = bilanz.komplett || 0;
  const anteil = gesamt ? Math.round((komplett / gesamt) * 100) : 0;
  const schritt = laedt ? null : zuPruefen > 0
    ? { seg: "ar", text: `${zuPruefen} ${tt(zuPruefen === 1 ? "Rückgabe prüfen" : "Rückgaben prüfen")}` }
    : ohneLn > 0
      ? { seg: "zeitraum", text: `${boxBilanz.ohneLn || ohneLn} ${tt((boxBilanz.ohneLn || ohneLn) === 1 ? "Baustelle ohne LN bearbeiten" : "Baustellen ohne LN bearbeiten")}` }
      : null;
  return (
    <header className="ln-kopf" data-anker="ln.kopf">
      <div className="ln-kopf-text">
        <span className="ln-kopf-ueber">{tt("Leistungsnachweise")}{wocheTag ? ` · ${wocheTag}` : ""}</span>
        <h2 className="ln-kopf-titel">{tt("Leistungsnachweise")}</h2>
        <p className="ln-kopf-satz">
          {laedt ? tt("Stand wird geladen …") : ohneLn || zuPruefen || ohneRe
            ? [ohneLn ? `${ohneLn} ${tt(ohneLn === 1 ? "Schicht ohne LN" : "Schichten ohne LN")}${lnOffenSatz(bilanz).replace(/^[^:]*/, "")}` : "", zuPruefen ? `${zuPruefen} ${tt(zuPruefen === 1 ? "Rückgabe zu prüfen" : "Rückgaben zu prüfen")}` : "", ohneRe ? `${ohneRe} ${tt(ohneRe === 1 ? "Schicht ohne RE" : "Schichten ohne RE")}` : "",   /* REV-LN 1111 · D4 : le singulier */
              `${komplett}/${gesamt} ${tt("Tage komplett")}`].filter(Boolean).join(" · ")
            : tt("Alles erledigt in dieser Woche.")}
        </p>
      </div>
      <div className="ln-kopf-rechts">
        <div className="ln-kopf-ring" role="img" aria-label={laedt ? tt("Stand wird geladen …") : `${anteil} % ${tt("komplett")}`} style={{ "--anteil": `${anteil}%` }}>
          <b>{laedt ? "…" : anteil}{laedt ? null : <small>%</small>}</b><span>{tt("Tage komplett")}</span>
        </div>
        <div className="ln-kopf-aktionen no-print">
          {schritt && <button type="button" className="btn-dark" data-anker="ln.kopf-schritt" onClick={() => onSchritt && onSchritt(schritt.seg)}>{schritt.text} →</button>}
          {typeof onAnmahnen === "function" && <button type="button" className="btn-ghost" data-anker="ln.kopf-anmahnen" disabled={!!anmahnenGesperrt} title={anmahnenGesperrt ? tt("Keine Berechtigung") : undefined} onClick={onAnmahnen}>{tt("Fehlende anmahnen")}</button>}
        </div>
      </div>
    </header>);
}
