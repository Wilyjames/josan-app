// ============================================================
//  SchichtBestaetigung — bloc tri-état d'une carte Schicht (vue MA,
//  mobile-first). Statut + Bestätigen / Ablehnen (motif OBLIGATOIRE —
//  `ablehnungGrundFehler`, versionierung.js — car un refus déclenche
//  aussitôt la recherche d'un remplaçant ; « Noch unsicher » = pendeln,
//  et lui n'a rien à justifier) ; bandeau « Geändert — bitte neu
//  bestätigen » listant ce qui a changé (Datum / Uhrzeit / Ort).
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { farbeFuer } from "../logic.js";
import { treffpunktTeile, treffpunktLinkLabel } from "../../../lib/treffpunkt.js";

/** La valeur d'un changement, telle qu'elle se LIT.
 *
 *  11.08 — un Treffpunkt porte souvent son lien de carte dans le même champ.
 *  Imprimé brut, c'est une URL de quarante caractères sans espace : elle sort
 *  du cadre sur téléphone et se fait couper au bord de l'écran. On garde le
 *  texte, et le lien devient son étiquette — « Karte », « Google Maps ».
 *  Une valeur sans texte ne disparaît pas pour autant : elle SE nomme par son
 *  lien, sinon le bandeau annoncerait un changement vers « — ». */
const lesbar = (v) => {
  const s = String(v == null ? "" : v).trim();
  if (!s) return "—";
  const t = treffpunktTeile(s);
  if (!t.url) return s;
  const marke = `🗺 ${tt(treffpunktLinkLabel(t.host))}`;
  return t.text ? `${t.text} · ${marke}` : marke;
};

const LABEL = {
  bestaetigt: ["✓", "bestätigt"],
  abgelehnt: ["✕", "abgelehnt"],
  pendeln: ["⏳", "unsicher"],
  geaendert: ["⚠", "neu zu bestätigen"],
  offen: ["·", "offen"],
};

export default function SchichtBestaetigung({ e, status, onAntwort, busy }) {
  const [ablehnenOffen, setAblehnenOffen] = useState(false);
  const [grund, setGrund] = useState("");
  // storniert / ausgefallen : rien à bestätigen. MAIS une Schicht simplement
  // PAS ENCORE confirmée porte aussi zaehlt:false (la porte de confirmation) —
  // cacher son bloc, c'est retirer le seul bouton qui permet de la confirmer.
  if (!e || !e.wirk || (!e.wirk.zaehlt && !e.unbestaetigt)) return null;
  const st = (status && status.st) || "offen";
  const farbe = farbeFuer(st);

  const sende = (s, g) => {
    setAblehnenOffen(false); setGrund("");
    onAntwort(e, s, g || null);
  };

  return (
    <div className="bst no-print">
      {st === "geaendert" && (
        <div className="bst-band">
          <b>⚠ {tt("Geändert — bitte neu bestätigen")}</b>
          {/* 11.08 (Wilfrid) : « le lien google déborde sur la version
              téléphone — ce n'est pas responsive mobile. »
              Ce bandeau imprimait la valeur BRUTE. Pour un Treffpunkt, cette
              valeur contient l'URL complète de la carte : quarante caractères
              sans espace, sortis du cadre et coupés au bord de l'écran.
              Le n°64 avait déjà tranché la bonne forme AILLEURS — le texte se
              lit, le lien devient « 🗺 Karte ». On l'applique ici aussi :
              `treffpunktTeile` est le seul juge de ce découpage, et le
              bandeau cesse d'en avoir un second. */}
          {(status.aenderungen || []).map((a, i) => (
            <span key={i} className="bst-diff">
              {tt(a.feld)}: <s>{lesbar(a.alt)}</s> → <b>{lesbar(a.neu)}</b>
            </span>
          ))}
        </div>
      )}
      <div className="bst-row">
        <span className={"bst-pill " + farbe}>{(LABEL[st] || LABEL.offen)[0]} {tt((LABEL[st] || LABEL.offen)[1])}</span>
        {st === "abgelehnt" && status.grund && <span className="bst-grund">„{status.grund}“</span>}
        {st !== "bestaetigt" && (
          <button className="bst-ok" disabled={busy}
            onClick={() => sende("bestaetigt")}>
            ✓ {tt(st === "geaendert" ? "Neu bestätigen" : "Bestätigen")}
          </button>
        )}
        {st !== "abgelehnt" && (
          <button className="bst-nein" disabled={busy}
            onClick={() => setAblehnenOffen((v) => !v)}>
            ✕ {tt("Ablehnen")}
          </button>
        )}
      </div>
      {ablehnenOffen && (
        <div className="bst-form">
          {/* Audit des champs 04.09.2026 — même champ que dans
              `UnbestaetigtBoard`, écrit deux fois : 140 caractères ne
              tiennent pas dans une ligne, et le placeholder qui sert
              d'étiquette disparaît dès qu'on écrit. */}
          <label className="lbl grow">{tt("Grund")}
            <textarea className="inp ta" rows={2} value={grund} maxLength={140}
              aria-label={tt("Grund (Pflicht)")}
              placeholder={tt("Grund (Pflicht)")}
              onChange={(ev) => setGrund(ev.target.value)} />
          </label>
          {/* Le bouton reste visible mais inerte : un bouton qui disparaît
              laisse croire que le refus est impossible. */}
          <button className="bst-nein solid" disabled={busy || !grund.trim()}
            title={!grund.trim() ? tt("Bitte kurz sagen, warum — die Einsatzleitung muss Ersatz finden") : ""}
            onClick={() => sende("abgelehnt", grund.trim())}>✕ {tt("Ablehnen")}</button>
          <button className="bst-later" disabled={busy}
            onClick={() => sende("pendeln")}>⏳ {tt("Noch unsicher")}</button>
          {!grund.trim() && <div className="bst-hint">{tt("Ohne Grund kann die Einsatzleitung keinen passenden Ersatz suchen. Unsicher? → „Noch unsicher“.")}</div>}
        </div>
      )}
    </div>
  );
}
