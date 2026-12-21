// ============================================================
//  HOTFIX 19.11.2026 · PLANUNG NACH VERTRAG — la pastille du quota.
//  Posée à côté de la pastille « Σ h/W » (auslChip, App.jsx) seulement sous
//  read_from["planung:vertrag_kontingent_1119"] = "an" : AUS, l'appelant ne
//  la rend pas (le jugement vaut `null`) et l'écran reste celui d'hier.
//  `voll` : le message entier (la cellule) ; sinon la forme courte (la liste
//  des noms), le message entier restant dans le `title`.
//  R9 (19.11) : `.kontingent-marke` (styles.js) — la forme longue se replie dans
//  sa cellule au lieu d'écraser « Gemeldet als » ; le texte entier reste en
//  `title` et en `aria-label`.
// ============================================================
//  20.11 (clé planung:vertrag_kontingent_durchgehend_1120, AUS) : avec `kontext`
//  ET la clé AN, la pastille devient un bouton qui ouvre KontingentPanel (quota,
//  source, heures, écart, Freigabe, lien vers l'écran). AUS ou sans `kontext` :
//  la pastille d'hier, octet pour octet.
//  LE PORTAIL (n°301) : le panneau va sur document.body, un seul appel, monté seulement
//  après un clic sous la clé AN. Rendu dans la cellule du plan (en-tête collant, cadres
//  qui coupent), son `position: fixed` serait cadré ou recouvert : au corps, au-dessus de tout.
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { STUFE, kontingentText, stundenText, prozentText, kontingentInfobulle } from "../../../lib/planung/vertragsKontingent.js";
import { kontingentDurchgehendAn } from "../../../lib/planung/kontingentDurchgehend.js";
import KontingentPanel from "./KontingentPanel.jsx";
import { stilEinsetzen } from "../../stammdaten/planungNachVertragStil.js";
import { stdEinheit } from "../../../lib/hotfixEcranRegeln1219.js"; /* I162 (hotfix:ecran_std_1219, AUS = octet) */ import { panelPlatz } from "../../../lib/planung/kontingentWoche.js";

const KLASSE = { [STUFE.FREI]: "wchip", [STUFE.TOLERANZ]: "wchip amber", [STUFE.UEBER]: "wchip red", [STUFE.OHNE_VERTRAG]: "wchip amber" };

function KontingentKnopf({ urteil, tt, kontext, text, inhalt, zwei = false }) {
  const [auf, setAuf] = useState(null);   // null = fermé ; sinon la place du panneau
  const knopf = useRef(null);
  const schliessen = useCallback(() => setAuf(null), []);
  useEffect(() => { stilEinsetzen(); }, []);
  useEffect(() => {
    if (!auf) return undefined;
    const weg = (e) => { const t = e && e.target; if (t && t.closest && t.closest(".kontingent-panel")) return; setAuf(null); };   // la page défile ou change de taille : le panneau se ferme plutôt que de flotter ailleurs
    window.addEventListener("resize", weg); window.addEventListener("scroll", weg, true);
    return () => { window.removeEventListener("resize", weg); window.removeEventListener("scroll", weg, true); };
  }, [auf]);
  const umschalten = () => setAuf((a) => (a ? null : panelPlatz(knopf.current && knopf.current.getBoundingClientRect(), window.innerWidth, window.innerHeight)));
  return (
    <span className="kontingent-anker" style={{ verticalAlign: "middle" }}>
      <button type="button" ref={knopf} className={zwei ? "kt2 kontingent-knopf" : `${KLASSE[urteil.stufe] || "wchip"} kontingent-marke kontingent-knopf`} data-anker="plan.vertrag-kontingent" data-kontingent-knopf=""
        data-stufe={urteil.stufe} title={zwei ? undefined : `${text} — ${tt("Details und Freigabe")}`} aria-label={`${text} — ${tt("Details und Freigabe")}`} aria-haspopup="dialog" aria-expanded={!!auf}
        onClick={(e) => { e.stopPropagation(); e.preventDefault(); umschalten(); }} onMouseDown={(e) => e.stopPropagation()}
        style={!zwei && urteil.stufe === STUFE.FREI ? { background: "var(--flaeche-tief)", color: "var(--st-ok)" } : undefined}>
        {inhalt}
      </button>
      {auf && typeof document !== "undefined" && createPortal(<KontingentPanel urteil={urteil} kontext={kontext} tt={tt} schliessen={schliessen} platz={auf} />, document.body)}
    </span>
  );
}

export default function KontingentMarke({ urteil, tt = (x) => x, voll = false, kontext = null }) {
  if (!urteil || !urteil.stufe) return null;
  const text = kontingentText(urteil, tt);
  const kurz = urteil.stufe === STUFE.OHNE_VERTRAG ? tt("Kein Vertrag hinterlegt")
    : `${stundenText(urteil.istMin)} / ${stundenText(urteil.sollMin)} ${stdEinheit()}${urteil.stufe === STUFE.FREI ? "" : ` (+${prozentText(urteil.prozent)} %)`}`;
  const zeichen = urteil.stufe === STUFE.UEBER || urteil.stufe === STUFE.OHNE_VERTRAG ? "⚠ " : ""; if (urteil.beides && urteil.stufe !== STUFE.OHNE_VERTRAG) return <KontingentZwei urteil={urteil} tt={tt} voll={voll} kontext={kontext} text={text} />;   // 22.11 (2) : deux sommes, deux infobulles (clé planung:vertrag_kontingent_monat_1122)
  if (kontext && kontingentDurchgehendAn()) return <KontingentKnopf urteil={urteil} tt={tt} kontext={kontext} text={text} inhalt={<>{zeichen}{voll ? text : kurz}</>} />;
  return (
    <span className={`${KLASSE[urteil.stufe] || "wchip"} kontingent-marke`} data-anker="plan.vertrag-kontingent" data-stufe={urteil.stufe} title={text} aria-label={text}
      style={urteil.stufe === STUFE.FREI ? { background: "var(--flaeche-tief)", color: "var(--st-ok)" } : undefined}>
      {zeichen}{voll ? text : kurz}
    </span>
  );
}

// 22.11 (2) · LA PASTILLE À DEUX SOMMES (clé planung:vertrag_kontingent_monat_1122 ; éteinte : la pastille d'hier, plus haut).
// Semaine | mois, chacune avec SON infobulle ; celle qui juge est pleine, l'autre discrète. Style : `.kt2` (planungNachVertragStil.js).
function KontingentZwei({ urteil, tt, voll, kontext, text }) {
  useEffect(() => { stilEinsetzen(); }, []);
  const seg = (was) => {
    const s = urteil.beides[was]; if (!s) return null;
    const kopf = was === "woche" ? (voll ? tt("Woche") : tt("W")) : (voll ? tt("Monat") : tt("M"));
    return (
      <span className="kt2-seg" data-seg={was} data-stufe={s.stufe} data-massgeblich={urteil.beides.grund === was ? "" : undefined} title={kontingentInfobulle(urteil, was, tt)}>
        <i>{kopf}</i>{stundenText(s.istMin)}<u>/ {stundenText(s.sollMin)} {stdEinheit()}</u>
      </span>
    );
  };
  const inhalt = <>{seg("woche")}{seg("monat")}</>;
  if (kontext && kontingentDurchgehendAn()) return <KontingentKnopf urteil={urteil} tt={tt} kontext={kontext} text={text} inhalt={inhalt} zwei />;
  return <span className="kt2" data-anker="plan.vertrag-kontingent" data-stufe={urteil.stufe} aria-label={text}>{inhalt}</span>;
}
