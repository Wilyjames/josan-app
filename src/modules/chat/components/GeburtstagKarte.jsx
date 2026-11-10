// ============================================================
//  10.11.2026 · KOMM-12 — la carte de fête du fil « Alle Mitarbeiter » (geburtstagFeier.js) : en tête du fil, chez la
//  Disposition (KommTeam) comme chez les Mitarbeiter (AlleMitarbeiterKanal). Un bouton par personne fêtée : « Anna
//  gratulieren » envoie le vœu au fil (au nom de qui clique) ; envoyé → « Gratuliert ✓ ». Sans droit d'écrire : la carte seule.
// ============================================================
import { feierTexte } from "../geburtstagFeier.js";
import "./geburtstagKarte.css";

export default function GeburtstagKarte({ liste, gesendet = () => false, onGratulieren = null, busy = null, tt = (s) => s }) {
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
            {ok ? "✓ " + tt("Gratuliert") : "🎂 " + (liste.length > 1 ? p.vorname + " " + tt("gratulieren") : tt("Glückwunsch senden"))}</button>;
        })}
      </div>}
    </section>
  );
}
