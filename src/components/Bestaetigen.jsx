// ============================================================
//  Bestaetigen — la boîte de confirmation de la maison.
//
//  Wortlaut 25.07 (28) : « lorsqu'on clique sur un schicht (sa miniature) pour
//  le löschen on doit avoir un message pour se rassurer ; s'il clique sur ok
//  ça se löschen ».
//
//  Pourquoi pas le `confirm()` du navigateur, qui existait déjà :
//    · il DISPARAÎT dans une WebView native (iOS WKWebView le bloque dans
//      plusieurs configurations) — or l'app part vers l'App Store ;
//    · il ne peut afficher qu'une ligne de texte : impossible de dire CE QU'ON
//      PERD, ni de nommer le chantier et le jour concernés ;
//    · il fige tout le fil d'exécution et ne ressemble à rien du reste de l'app.
//
//  Un geste destructeur mérite d'être lu avant d'être commis. La boîte nomme
//  donc l'objet, liste ce qui disparaît, et met le bouton dangereux à droite —
//  jamais sous le pouce par défaut.
// ============================================================
//  Ajout 10.08 (observation de clôture du test final) : `wort`.
//  Certaines de ces confirmations gardent des actes IRRÉVERSIBLES et massifs —
//  écrire à tous les Mitarbeiter, effacer toutes les semaines importées. Là,
//  un bouton ne suffit pas : sur un téléphone il se touche par réflexe. Le mot
//  à saisir rend le geste volontaire, et il est le SEUL à débloquer le bouton.
import { useEffect, useRef, useState } from "react";
import { tt } from "../i18n.js";
import { C } from "../styles.js";
import { wortStimmt } from "../lib/frage.js";

// ------------------------------------------------------------
//  Test final 11.08 — LE LIBELLÉ QUI SE RÉPÈTE.
//  Vu à l'écran en production : « Grund (optional) (optional) ». La boîte
//  ajoutait sa mention à un libellé qui la portait déjà. Même chose côté
//  obligatoire : « Grund für das Zurücksetzen (Pflicht) * ».
//  On ne réécrit pas les vingt appelants : la boîte se tait quand le libellé
//  a déjà dit ce qu'elle allait dire.
// ------------------------------------------------------------
export function labelZusatz(label, pflicht) {
  const l = String(label || "");
  if (pflicht) return /\*|\bpflicht\b|\bobligatoire\b|\bzorunlu\b/i.test(l) ? "" : " *";
  return /\boptional\b|\bfacultatif\b|\boptionnel\b/i.test(l) ? "" : ` (${tt("optional")})`;
}

export default function Bestaetigen({
  titel, text, details = null,
  okLabel = null, abbrechenLabel = null,
  gefahr = true, wort = null, eingabe = null, geheimnis = null,
  onOk, onAbbrechen,
}) {
  const okRef = useRef();
  const [wortEingabe, setWortEingabe] = useState("");
  const [freitext, setFreitext] = useState("");
  const [kopiert, setKopiert] = useState(false);
  // Un texte OBLIGATOIRE bloque aussi le bouton — c'est la leçon du n°19 :
  // un motif que l'on peut sauter n'est pas un motif.
  const textOk = !eingabe || !eingabe.pflicht || !!freitext.trim();
  const frei = wortStimmt(wort, wortEingabe) && textOk;

  // Échap = annuler. Le focus part sur ANNULER, jamais sur le bouton rouge :
  // une pression sur Entrée par réflexe ne doit rien détruire.
  //
  // SAUF quand la boîte montre un SECRET (`geheimnis`) : là, se refermer est
  // le danger. Le mot de passe temporaire vient d'être posé sur le serveur —
  // s'il disparaît d'un geste, personne ne peut plus le retrouver et la
  // personne concernée reste dehors. Ni Échap, ni le clic à côté ne ferment.
  useEffect(() => {
    if (geheimnis) { okRef.current && okRef.current.focus(); return undefined; }
    const onKey = (e) => { if (e.key === "Escape") onAbbrechen && onAbbrechen(); };
    window.addEventListener("keydown", onKey);
    okRef.current && okRef.current.focus();
    return () => window.removeEventListener("keydown", onKey);
  }, [onAbbrechen, geheimnis]);

  const kopieren = async () => {
    try { await navigator.clipboard.writeText(geheimnis.wert); setKopiert(true); }
    catch { setKopiert(false); }
  };

  return (
    <div className="modal-bg" role="dialog" aria-modal="true"
      onClick={(e) => !geheimnis && e.target === e.currentTarget && onAbbrechen && onAbbrechen()}>
      <div className="modal" style={{ maxWidth: 460, width: "92vw" }}>
        <div className="modal-h">
          <span className="antrag-ic" style={{ background: gefahr ? C.red : C.prim }}>
            {gefahr ? "🗑" : "?"}</span>
          <b>{titel || tt("Wirklich löschen?")}</b>
          {!geheimnis && <button className="m-x" onClick={onAbbrechen}>{tt("×")}</button>}
        </div>
        <div style={{ padding: "4px 22px 0" }}>
          {text && <p style={{ margin: "6px 0 0", fontSize: "var(--fs-lg)", lineHeight: 1.5 }}>{text}</p>}
          {details && (
            <div className="hint" style={{ marginTop: 10, whiteSpace: "pre-line" }}>{details}</div>
          )}
          {geheimnis && (
            <div style={{ marginTop: 12 }}>
              <div className="hint" style={{ marginBottom: 6 }}>{tt(geheimnis.label || "Passwort")}</div>
              <div style={{ display: "flex", gap: 8, alignItems: "stretch" }}>
                <input className="inp" readOnly value={geheimnis.wert}
                  aria-label={tt(geheimnis.label || "Passwort")}
                  onFocus={(e) => e.target.select()}
                  style={{ flex: 1, fontFamily: "var(--jf-mono)",
                    fontSize: "var(--fs-lg)", letterSpacing: "0.06em" }} />
                <button className="btn-ghost" onClick={kopieren}>
                  {kopiert ? "✓ " + tt("Kopiert") : tt("Kopieren")}</button>
              </div>
            </div>
          )}
          {eingabe && (
            <div style={{ marginTop: 12 }}>
              <div className="hint" style={{ marginBottom: 6 }}>
                {tt(eingabe.label || "Bemerkung")}
                {labelZusatz(tt(eingabe.label || "Bemerkung"), eingabe.pflicht)}
              </div>
              {eingabe.mehrzeilig
                ? <textarea className="inp" rows={3} style={{ width: "100%" }}
                    aria-label={tt(eingabe.label || "Bemerkung")}
                    placeholder={eingabe.platzhalter ? tt(eingabe.platzhalter) : ""}
                    value={freitext} onChange={(e) => setFreitext(e.target.value)} />
                : <input className="inp" style={{ width: "100%" }}
                    aria-label={tt(eingabe.label || "Bemerkung")}
                    placeholder={eingabe.platzhalter ? tt(eingabe.platzhalter) : ""}
                    value={freitext} onChange={(e) => setFreitext(e.target.value)} />}
            </div>
          )}
          {wort && (
            <div style={{ marginTop: 12 }}>
              <div className="hint" style={{ marginBottom: 6 }}>
                {tt("Zum Bestätigen dieses Wort eingeben:")} <b>{wort}</b>
              </div>
              <input
                className="inp" autoComplete="off" autoCapitalize="characters" spellCheck="false"
                aria-label={tt("Zum Bestätigen dieses Wort eingeben:") + " " + wort}
                value={wortEingabe} onChange={(e) => setWortEingabe(e.target.value)}
                placeholder={wort} style={{ width: "100%" }} />
            </div>
          )}
        </div>
        <div className="m-actions">
          {/* Annuler d'abord : c'est le choix sans conséquence.
              Devant un secret, il n'y a PAS de choix sans conséquence — un
              seul bouton, et il vaut « j'ai noté ». */}
          {!geheimnis && (
            <button ref={okRef} className="btn-ghost" onClick={onAbbrechen}>
              {abbrechenLabel || tt("Abbrechen")}</button>
          )}
          {/* Test final 11.08 · DÉFAUT n°55 — LE BOUTON FERMÉ EXPLIQUAIT LA
              MAUVAISE RAISON. Le titre annonçait TOUJOURS le mot à taper, même
              quand la boîte n'en demandait aucun : l'arbre d'accessibilité
              rendait « Zum Bestätigen dieses Wort eingeben: null » sur le
              bouton « Melden ». Un lecteur d'écran dictait une consigne
              absurde, et la vraie cause — le champ obligatoire vide — n'était
              dite nulle part. Le titre nomme désormais CE QUI MANQUE. */}
          <button ref={geheimnis ? okRef : undefined}
            className="btn-prim" style={gefahr && !geheimnis ? { background: C.red } : undefined}
            disabled={!frei} aria-disabled={!frei}
            title={frei ? undefined
              : (wort && !wortStimmt(wort, wortEingabe)
                  ? tt("Zum Bestätigen dieses Wort eingeben:") + " " + wort
                  : tt("Bitte das Pflichtfeld ausfüllen"))}
            onClick={() => frei && onOk && onOk(freitext)}>
            {okLabel || (geheimnis ? tt("Notiert") : tt("OK, löschen"))}</button>
        </div>
      </div>
    </div>
  );
}
