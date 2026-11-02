// ============================================================
//  30.10.2026 · COCKPIT-TEST K10.14s (Auftrag #20 6524717732).
//
//  AM SCHIRM gemessen (Staging, LN-Management › Postfach) : « ✎ Korrektur
//  anfordern » partait SANS rien demander, avec un motif FABRIQUÉ par
//  l'écran (« Der Manager hat einen Mangel festgestellt. »). La porte refuse
//  pourtant toute demande sans manque nommé (`ohne_genannten_mangel`) : le
//  texte inventé la contournait, et la liste des motifs de la maison
//  (`ABLEHNUNG_GRUENDE`, management.js) n'était proposée nulle part.
//
//  La description (Kapitel 10) : « Fehlende oder unpassende Unterlagen werden
//  begründet zurückgegeben. » Le manager CHOISIT donc le motif ; la phrase
//  que l'écran sait déduire (zone non signée, Pflichtangabe ouverte) n'est
//  qu'une PROPOSITION dans la note, qu'il garde, corrige ou efface. Rien ne
//  part sans motif choisi ; « Sonstiges » exige sa note.
// ============================================================
import { useState } from "react";
import { ABLEHNUNG_GRUENDE } from "../management.js";
import { korrekturGrundText, korrekturGrundCode } from "../korrekturGrund.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";

export default function KorrekturGrundFeld({ vorschlag = "", laeuft = false, tt = (s) => s, onSenden, onAbbrechen, children = null }) {   // B-06 (K1E-08) : `onSenden(text, code)` — le code du motif voyage avec le texte ; `children` = la ligne du réglage (LnPruefDialog)
  const [grundId, setGrundId] = useState("");
  const [notiz, setNotiz] = useState(String(vorschlag || ""));
  const text = korrekturGrundText(grundId, notiz);
  return (
    <div className="lnp-form" data-anker="ln-postfach.korrektur-feld">
      <label className="lnp-feld">
        <span className="lnp-label">{tt("Grund")}</span>
        <JosanWahl className="inp" value={grundId} data-anker="ln-postfach.korrektur-grund"
          platzhalter={tt("Grund wählen")} onChange={(e) => setGrundId(e.target.value)}>
          <option value="">{tt("Grund wählen")}</option>
          {ABLEHNUNG_GRUENDE.map((g) => <option key={g.id} value={g.id}>{tt(g.label)}</option>)}
        </JosanWahl>
      </label>
      <label className="lnp-feld lnp-breit">
        <span className="lnp-label">{tt("Notiz")}</span>
        <input className="inp" type="text" value={notiz} data-anker="ln-postfach.korrektur-notiz"
          onChange={(e) => setNotiz(e.target.value)} />
      </label>
      {grundId === "sonstiges" && !notiz.trim() && <p className="lnp-hinweis" role="status">{tt("„Sonstiges“ braucht eine Notiz.")}</p>}
      <div className="lnp-akt">
        <button type="button" className="btn-dark" data-anker="ln-postfach.korrektur-senden"
          disabled={laeuft || !text}
          title={text ? tt("Die Korrektur mit diesem Grund anfordern")
            : tt("Ohne genannten Grund wird keine Korrektur angefordert.")}
          onClick={() => text && onSenden && onSenden(text, korrekturGrundCode(grundId))}>
          {tt("Korrektur anfordern")}
        </button>
        <button type="button" className="btn-ghost" data-anker="ln-postfach.korrektur-abbrechen"
          onClick={() => onAbbrechen && onAbbrechen()}>
          {tt("Abbrechen")}
        </button>
      </div>
      {children}
    </div>
  );
}
