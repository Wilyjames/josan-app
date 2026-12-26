// S5-LAGE · 23.12.2026 — la situation des Leistungsnachweise en haut du module (clé ln:lage_zuerst_1223, AUS). Affichage seul ; règles : ../lnLage1223.js.
import { useMemo } from "react";
import GanzUnten from "../../gemeinsam/GanzUnten.jsx"; import { faelleZahl } from "../../../lib/entscheidungZeilen.js";   // Chef, 23.12, 23:05 : tout en bas de la page, fermée
import { InfoListe } from "../../gemeinsam/info/InfoZeile.jsx"; import { erster } from "../../gemeinsam/info/info.js";
import { lnLage } from "../lnLage1223.js";
import { tt } from "../../../i18n.js"; import { useNichtGelesen } from "../../../lib/planUngelesenHook.js"; import { LUECKE_TEXT } from "../../../lib/planUngelesen.js";

const FRIST = 3000, QUELLEN = ["state:ln", "state:lnanfragen"];
/** L'onglet s'ouvre, puis la ligne du jour : dépliée si elle est pliée, sous les yeux. La personne touche la page : on n'insiste pas. */
function lnZeigen(ziel, onSeg, doc = document) {
  if (!ziel || !ziel.seg) return; onSeg(ziel.seg);
  const ab = Date.now(), wahl = ziel.key ? "[data-key]" : ziel.anker ? "[data-anker]" : null; if (!wahl) return;
  const such = () => {
    const wurzel = doc.querySelector('[data-anker="ln"]'), el = wurzel && [...wurzel.querySelectorAll(wahl)].find((x) => (ziel.key ? x.getAttribute("data-key") === ziel.key : x.getAttribute("data-anker") === ziel.anker) && !x.closest('[data-anker="ln.lage-zuerst"]'));
    if (!el) { if (Date.now() - ab < FRIST) setTimeout(such, 80); return; }
    if (el.tagName === "DETAILS") el.open = true; else if (el.tagName === "BUTTON" && el.getAttribute("aria-pressed") === "false") el.click();
    if (el.scrollIntoView) el.scrollIntoView({ block: "center", behavior: "smooth" });
  };
  setTimeout(such, 0);
}
export default function LnLage({ liste, file, gelesen, onSeg }) {
  const roh = useMemo(() => lnLage({ liste, file, gelesen }), [liste, file, gelesen]), gefallen = useNichtGelesen(QUELLEN);
  if (!roh) return null;
  const l = gefallen ? { ...roh, satz: LUECKE_TEXT, punkte: [], deckt: undefined, menue: [] } : roh;   // K7 26.12 : « 20 fehlen » war nicht gelesen, nicht gezählt
  return (
    <GanzUnten anker="ln.lage-zuerst" satz={l.satz} zahl={l.punkte.length} faelle={faelleZahl(l.punkte)} zuerst={erster(l.punkte)} deckt={l.deckt} menue={l.menue}><section className="ln-lage">
      <p data-testid="ln-lage-satz"><b>{tt(l.satz)}</b></p>
      {l.hinweis ? <p className="fns" role="status">{tt(l.hinweis)}</p> : null}
      {l.punkte.length ? <InfoListe punkte={l.punkte} oeffnen={typeof onSeg === "function" ? (z) => lnZeigen(z, onSeg) : null} /> : null}
    </section></GanzUnten>
  );
}
