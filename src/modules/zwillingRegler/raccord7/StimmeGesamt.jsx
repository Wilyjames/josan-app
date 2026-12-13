// ============================================================
//  Z1 · RACCORDEMENT 7 (13.12.2026) — LE JOSAN-KNOPF PORTE LA BANDE SUR CHAQUE ÉCRAN (clé zwilling:raccord_7_1213).
//
//  L'étape 5b fait dire au tiroir du Josan-Knopf la bande de l'écran (ZwillingStimme). Sur un écran SANS bande — les vues
//  qui sont déjà le Zwilling (Lage, Kompass, Mein Zwilling, Assistent…) — la section se taisait. Sous la clé, elle dit la
//  file entière du profil : combien attend, les heures en jeu QUAND elles sont connues, la meilleure action (un clic l'ouvre
//  là où elle se règle), son « Warum? », et le poids du profil dans la boucle générale. Le monde est celui que la coque a
//  déposé (zwillingStand.js) ; rien n'est écrit, rien n'est publié. AUS : jamais monté (ZwillingStimme rend null).
// ============================================================
import { useMemo } from "react";
import { tt } from "../../../i18n.js";
import { warumKette } from "../etape5/gesten.js";
import { stimmeGesamt } from "./stimme.js";
import { premiumUeberallAn } from "../premium/schalter.js"; import StimmePremium from "../premium/StimmePremium.jsx";   // Z1 D1 (13.12)

const CSS = `
.zsg{display:flex;flex-direction:column;gap:8px;min-width:0}
.zsg-satz{margin:0;font-size:var(--fs-md);font-weight:600;line-height:1.45;overflow-wrap:anywhere}
.zsg-satz small{display:block;font-size:var(--fs-sm);font-weight:500;color:var(--tx-muted)}
.zsg-anteil{display:flex;align-items:center;gap:8px;min-width:0;font-size:var(--fs-sm);color:var(--tx-body)}
.zsg-balken{flex:1 1 auto;min-width:40px;height:6px;border-radius:999px;background:var(--grund);overflow:hidden}
.zsg-balken i{display:block;height:100%;border-radius:999px;background:var(--akzent)}
.zsg-k{display:inline-flex;align-items:center;gap:6px;align-self:flex-start;max-width:100%;min-height:36px;padding:0 12px;box-sizing:border-box;border:1px solid transparent;border-radius:999px;background:var(--tinte);color:var(--flaeche);font:inherit;font-size:var(--fs-md);font-weight:600;cursor:pointer;text-align:left;overflow-wrap:anywhere}
.zsg-k:focus-visible{outline:2px solid var(--akzent);outline-offset:2px}
.zsg-warum{margin:0;padding:0 0 0 14px;border-left:2px solid var(--linie);list-style:none;display:flex;flex-direction:column;gap:3px}
.zsg-warum li{font-size:var(--fs-sm);line-height:1.45;color:var(--tx-body);overflow-wrap:anywhere}
@media(pointer:coarse){.zsg-k{min-height:44px}}
`;
const stunden = (x) => String(x).replace(".", ",");

/** @param {{ st: { profil, welt }, onGehZu?: Function, jetzt?: string }} p */
export default function StimmeGesamt({ st = null, onGehZu = null, jetzt = undefined } = {}) {
  const profil = st && st.profil, welt = st && st.welt;
  const s = useMemo(() => stimmeGesamt({ profil, welt, jetzt }), [profil, welt, jetzt]);
  if (!s) return null;
  const g = s.gewicht;
  const satz = s.anzahl
    ? `${s.anzahl} ${tt(s.anzahl === 1 ? "Punkt wartet auf dich" : "Punkte warten auf dich")}${s.stunden != null ? ` · ${stunden(s.stunden)} ${tt("Std. im Spiel")}` : ""}`
    : tt(s.ungemessen ? "Noch nicht alles gemessen" : "Bei dir ist alles im grünen Bereich");
  const kette = s.beste ? warumKette(s.beste, { schutz: s.schutz }).slice(1).filter((k) => k.text && k.text !== s.beste.text).slice(0, 2) : [];
  const ziel = s.beste && s.beste.ziel ? s.beste.ziel : null;
  if (premiumUeberallAn()) return <StimmePremium s={s} gesamt kette={kette} anker="josan-tiroir-zwilling-gesamt" anteil={g && g.gelesen && g.anteil != null ? g.anteil : null} glied={g && g.glied ? g.glied : ""} onBeste={s.beste && ziel && typeof onGehZu === "function" ? () => onGehZu({ view: ziel, anker: s.beste.anker || null }) : null} />;   // Z1 D1 : AUS → la suite, d'hier
  return (
    <section className="jt-zwilling zsg" data-anker="josan-tiroir-zwilling-gesamt" aria-label={tt("Zwilling · deine ganze Liste")}>
      <style>{CSS}</style>
      <h3 className="jt-h">{tt("Zwilling · deine ganze Liste")}</h3>
      <p className="zsg-satz">{satz}<small>{tt("Auf allen Schirmen, nach Wirkung geordnet")}{g && g.glied ? ` · ${tt(g.glied)}` : ""}</small></p>
      {g && g.gelesen && g.anteil != null ? (
        <p className="zsg-anteil" data-anker="josan-tiroir-zwilling-anteil">
          <span>{tt("Dein Anteil an der Gesamtschleife")}: <b>{g.anteil} %</b></span>
          <span className="zsg-balken" aria-hidden="true"><i style={{ width: `${g.anteil}%` }} /></span>
        </p>
      ) : null}
      {s.beste && ziel && typeof onGehZu === "function" ? (
        <button type="button" className="zsg-k" data-geste="beste-aktion" onClick={() => onGehZu({ view: ziel, anker: s.beste.anker || null })}>{tt("Zuerst")}: {tt(s.beste.text)}</button>
      ) : s.beste ? <p className="zsg-satz">{tt("Zuerst")}: {tt(s.beste.text)}</p> : null}
      {kette.length ? <ul className="zsg-warum" aria-label={tt("Warum?")}>{kette.map((k, i) => <li key={i}>{tt(k.text)}</li>)}</ul> : null}
    </section>
  );
}
