// ============================================================
//  13.11.2026 · T32 (M3.css37b) — UN SEUL ÉTAT VIDE, AVEC UN GESTE PROPOSÉ.
//
//  L'app a ~30 classes d'écran vide (empty, empty-l, kfv-leer, sm-leer…).
//  Ici, la forme commune, faite des classes QUI EXISTENT déjà (.empty,
//  .empty-ic, .empty-grund, .btn-ghost) : aucune règle de style neuve.
//  Rendu (sans `aktion` ni `quelle`) = le balisage écrit à la main aujourd'hui :
//    <div class="empty" data-anker=…>[<span class="empty-ic">…</span>]texte[<span class="empty-grund">…</span>]</div>
//  `aktion` ({ text, onClick, anker }) ajoute le geste proposé, sous le texte.
//  `quelle` / `fehler` : passe par LeerOderFehlerSchalter (T28) — AUS
//  (read_from["ui:fehlerzustand"] absent) : rendu identique.
//  Banc : src/modules/gemeinsam/__tests__/t32-leer-zustand.test.jsx
// ============================================================
import { tt } from "../../i18n.js";
import { LeerOderFehlerSchalter } from "./FehlerZustand.jsx";

export default function LeerZustand({ text = null, grund = null, ic = null, aktion = null, anker = null, quelle = null, fehler = false, onErneut = null, className = "empty", children = null }) {
  const geste = aktion && aktion.text && typeof aktion.onClick === "function" ? aktion : null;
  const leer = (
    <div className={className} data-anker={anker || undefined}>
      {ic && <span className="empty-ic" aria-hidden="true">{ic}</span>}
      {typeof text === "string" ? tt(text) : text}
      {children}
      {grund && <span className="empty-grund">{typeof grund === "string" ? tt(grund) : grund}</span>}
      {geste && (
        <span className="empty-grund no-print">
          <button type="button" className="btn-ghost" data-anker={geste.anker || undefined} onClick={geste.onClick}>{typeof geste.text === "string" ? tt(geste.text) : geste.text}</button>
        </span>)}
    </div>);
  if (!quelle && !fehler) return leer;
  return <LeerOderFehlerSchalter quelle={quelle} fehler={fehler} onErneut={onErneut} className={className}>{leer}</LeerOderFehlerSchalter>;
}
