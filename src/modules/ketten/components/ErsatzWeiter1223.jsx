// ============================================================
//  A1 (23.12.2026, relevé d'A2-TERRAIN) — « ET MAINTENANT ? », dit en haut de « Ersatz vorbereiten ».
//  Après le choix, rien ne marquait la personne et la suite était sous onze candidats ; après le oui, rien ne disait
//  qu'il faut « Ausführen » à chaque étape. Ici : la suite, et le chemin jusqu'à elle. Aucun geste métier : seulement un saut.
// ============================================================
import { tt } from "../../../i18n.js";
import { SCHRITT_WORT } from "../wortlaut.js";

const zu = (anker) => { try { const e = document.querySelector(`[data-anker="${anker}"]`); if (e) e.scrollIntoView({ behavior: "instant", block: "center" }); } catch { /* sans page (banc) : rien */ } };

/** Où en est-on ? `gewaehlt` → `schritt` (le prochain) → `null` (rien à dire). */
export function weiterLage({ ersatz = "", kette = null, schritte = [], kernJa = false } = {}) {
  if (!ersatz || !kette || kette.abgebrochen) return null;
  if (!kernJa) return schritte.length ? { art: "gewaehlt" } : null;
  const stand = (code) => ((kette.schritte || []).find((x) => x && x.code === code) || {});
  const s = schritte.find((x) => x && stand(x.code).stand !== "erledigt");
  if (!s) return null;
  const st = stand(s.code);
  return { art: "schritt", code: s.code, nr: s.nr, label: s.label, text: st.stand === "fehlgeschlagen" ? "fehlgeschlagen" : st.freigabe ? "ausfuehren" : "ja" };
}

const SATZ = {
  ausfuehren: "Dieser Schritt ist freigegeben, aber noch nicht erledigt. Er startet erst mit „Ausführen“.",
  ja: "Dieser Schritt braucht zuerst „Ja geben“, danach „Ausführen“.",
  fehlgeschlagen: "Dieser Schritt ist fehlgeschlagen und kann wiederholt werden.",
};

export default function ErsatzWeiter({ ersatz, kette, schritte, kernJa }) {
  const w = weiterLage({ ersatz, kette, schritte, kernJa });
  if (!w) return null;
  const gewaehlt = w.art === "gewaehlt";
  return (
    <div className="kf-item orange" data-anker="kette.weiter" data-art={w.art}>
      <div className="kf-item-h">
        <b className="kf-item-t">{gewaehlt ? tt("Gewählt") : tt("Als Nächstes")}: {gewaehlt ? ersatz : `${w.nr} · ${tt(SCHRITT_WORT[w.label] || w.label)}`}</b>
      </div>
      <div className="kf-item-g">{tt(gewaehlt ? "Noch ist nichts eingetragen und niemand informiert." : SATZ[w.text])}</div>
      <div className="kf-lt-akt no-print" style={{ marginTop: 6 }}>
        <button type="button" className="btn-prim" onClick={() => zu(gewaehlt ? "kette.start" : w.text === "fehlgeschlagen" ? "kette.host" : `kette.schritt-${w.code}`)}>{tt(gewaehlt ? "Weiter zur Bestätigung" : "Zum Schritt")}</button>
      </div>
    </div>);
}

/** Sous le candidat choisi : la marque et la suite, là où le doigt vient de toucher. */
export function GewaehltHier() {
  return <button type="button" className="btn-prim sm" onClick={() => zu("kette.start")}>{tt("Weiter zur Bestätigung")}</button>;
}
