// ============================================================
//  PLANSPIEL 1222 · VILLE-PROGNOSE — LA VOIE DU TEMPS : sept arrêts, de l'heure qui vient à 90 jours. C'est le curseur, sur la carte et dans le
//  bâtiment. Sur chaque arrêt, deux colonnes : ambre pointillé = erwartet, plein = heute schon offen (ou, pour le passé : eingetroffen).
//  Flèches, Pos1, Ende : comme un curseur.
// ============================================================
import { useRef } from "react";
import { rund } from "./worte.js";
import { minutenText, zeitText } from "./modell.js";

/** halte : [{ key, name, a, b, klein, laut }] ; a = attendu, b = plein, en minutes ; laut = la phrase lue à voix haute. */
export function Zeitgleis({ halte, wahl, onWahl, gross = false, label, voll = "vpg-offen" }) {
  const ref = useRef(null), max = Math.max(1, ...halte.map((h) => Math.max(h.a || 0, h.b || 0)));   // garde:null-ok échelle du dessin
  const hoch = (m) => (m > 0 ? Math.max(3, Math.round(34 * Math.sqrt(m / max))) : 0);
  const taste = (e) => { const i = halte.findIndex((h) => h.key === wahl), j = { ArrowRight: i + 1, ArrowUp: i + 1, ArrowLeft: i - 1, ArrowDown: i - 1, Home: 0, End: halte.length - 1 }[e.key]; if (j == null) return; e.preventDefault(); e.stopPropagation(); const n = Math.max(0, Math.min(halte.length - 1, j)); onWahl(halte[n].key); const b = ref.current && ref.current.children[n]; if (b) b.focus(); };
  return (
    <div className="vpg-strecke" data-gross={gross ? "" : undefined} role="radiogroup" aria-label={label} ref={ref} onKeyDown={taste}>
      {halte.map((h) => { const a = hoch(h.a || 0), b = hoch(h.b || 0), an = h.key === wahl;   // garde:null-ok pas d'estimation : aucune colonne, le texte le dit
        return (
          <button key={h.key} type="button" role="radio" aria-checked={an} tabIndex={an ? 0 : -1} aria-label={h.laut} data-horizont={h.key} onClick={() => onWahl(h.key)}>
            <svg viewBox="0 0 48 52" aria-hidden="true" focusable="false"><path className="vpg-gleis" d="M0 46H48" />
              {a ? <rect className="vpg-erwartet" x="10" y={42 - a} width="13" height={a} rx="2" /> : null}{b ? <rect className={voll} x="25" y={42 - b} width="13" height={b} rx="2" /> : null}
              <circle className="vpg-halt" cx="24" cy="46" r="4.5" /></svg>
            <span>{h.name}</span>{h.klein ? <small>{h.klein}</small> : null}
          </button>); })}
    </div>);
}

const KURZ = { stunde: "1 Std.", heute: "Heute", woche: "Woche", wochen: "Danach", monat: "Monat", "30t": "30 Tage", "90t": "90 Tage" };
const beschreibung = (h) => `${h.name}, ${h.text}: ${h.summe.wert == null ? "nicht geschätzt" : `${rund(h.summe.wert)} erwartet verloren`}${h.summe.sichtbar ? `, ${minutenText(h.summe.sichtbar)} schon offen` : ""}`;
export function Strecke({ tafel, wahl, onWahl, gross = false }) {
  const halte = tafel.horizonte.map((h) => ({ key: h.key, name: gross ? h.name : KURZ[h.key], a: h.summe.wert, b: h.summe.sichtbar, klein: gross ? (h.summe.wert == null ? "nicht geschätzt" : rund(h.summe.wert)) : null, laut: beschreibung(h) }));
  return <Zeitgleis halte={halte} wahl={wahl} onWahl={onWahl} gross={gross} label="Zeitraum der Vorschau" />;
}

const kurzTag = (iso) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}.`;
/** Les semaines rejouées, la plus ancienne d'abord, puis toutes ensemble. */
export function Rueckstrecke({ bilanz, wahl, onWahl }) {
  const W = [...bilanz.wochen].reverse(), halt = (key, name, z, wann) => ({ key, name, a: z.prognose, b: z.ist, klein: z.prognose == null ? "kein Vergleich" : `${Math.round(z.prognose / 60)} zu ${Math.round(z.ist / 60)} Std.`, laut: `${wann}: ${z.prognose == null ? "kein Vergleich" : `${minutenText(z.prognose)} vorhergesagt, ${minutenText(z.ist)} eingetroffen`}` });
  return <Zeitgleis gross voll="vpg-ist" wahl={wahl} onWahl={onWahl} label="Nachgerechnete Woche" halte={[...W.map((w) => halt(w.montag, `ab ${kurzTag(w.montag)}`, w, `Woche ab ${zeitText(w.T).slice(0, 10)}`)), halt("alle", W.length === 1 ? "1 Woche" : `Alle ${W.length} Wochen`, bilanz.gesamt, "Alle Wochen")]} />;
}
