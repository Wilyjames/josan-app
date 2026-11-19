// ============================================================
//  10.11.2026 · KOMM-12 — la carte de fête du fil « Alle Mitarbeiter » (geburtstagFeier.js) : en tête du fil, chez la
//  Disposition (KommTeam) comme chez les Mitarbeiter (AlleMitarbeiterKanal). Un bouton par personne fêtée : « Anna
//  gratulieren » envoie le vœu au fil (au nom de qui clique) ; envoyé → « Gratuliert ✓ ». Sans droit d'écrire : la carte seule.
// ============================================================
import { feierTexte } from "../geburtstagFeier.js";
import "./geburtstagKarte.css";

//  19.11 HOTFIX (chat:glueckwunsch_selbst_1119, AUS) : `selbst` = le bouton ouvre la saisie préremplie au lieu d'envoyer ;
//  `entwurf` = { ma, andere } — sous la personne choisie, 3 puces « anderer Vorschlag » qui remplacent le texte du champ.
export default function GeburtstagKarte({ liste, gesendet = () => false, onGratulieren = null, busy = null, tt = (s) => s, selbst = false, entwurf = null, onVorschlag = null }) {
  const t = feierTexte(liste);
  if (!t) return null;
  return (
    <section className="geb-karte" role="note" aria-label={tt("Geburtstag")} data-anker="alle-geburtstag">
      <div className="geb-deko" aria-hidden="true">🎈🎂🎉</div>
      <b className="geb-titel">{t.titel}</b>
      <p className="geb-text">{t.text}</p>
      <p className="geb-aufruf">{t.aufruf}</p>
      {onGratulieren && <div className="geb-knoepfe">
        {liste.map((p) => {
          const ok = gesendet(p), laeuft = busy === p.ma;
          return <button key={p.ma} type="button" className="geb-knopf" data-ok={ok ? "ja" : undefined} disabled={ok || laeuft}
            title={ok ? tt("Glückwunsch gesendet") : laeuft ? tt("Wird gesendet …") : ""}
            onClick={() => onGratulieren(p)} data-anker="alle-geburtstag-gratulieren">
            {ok ? "✓ " + tt("Gratuliert") : "🎂 " + (liste.length > 1 ? p.vorname + " " + tt("gratulieren") : tt(selbst ? "Glückwunsch schreiben" : "Glückwunsch senden"))}</button>;
        })}
      </div>}
      {selbst && entwurf && onVorschlag && Array.isArray(entwurf.andere) && entwurf.andere.length > 0 && !gesendet({ ma: entwurf.ma }) &&
        <div className="geb-vorschlaege" role="group" aria-label={tt("Andere Vorschläge")} data-anker="alle-geburtstag-vorschlaege">
          <span className="geb-vorschlaege-titel">{tt("Andere Vorschläge")}</span>
          {entwurf.andere.map((t, i) => <button key={i} type="button" className="geb-vorschlag" aria-label={tt("Anderer Vorschlag") + ": " + t}
            onClick={() => onVorschlag(t)} data-anker="alle-geburtstag-vorschlag">{t}</button>)}
        </div>}
    </section>
  );
}
