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
import { wortStimmt } from "../lib/frage.js"; import RueckTaste from "../modules/maB3/RueckTaste.jsx";
// La règle du libellé vit dans son fichier (Fast Refresh + testabilité).
import { labelZusatz } from "./bestaetigenLabel.js";
// bus aq4q (26.11.2026) : la boîte « aérée » de la GF, sous la clé tagesbericht:design seule (AUS : les octets d'hier).
import { bestaetigenDesignAn, BESTAETIGEN_DESIGN_CSS } from "./bestaetigenDesign.js";

export default function Bestaetigen({
  titel, text, details = null,
  okLabel = null, abbrechenLabel = null,
  gefahr = true, wort = null, eingabe = null, geheimnis = null,
  onOk, onAbbrechen, zurueckSchliesst = false, ic = null, folgen = null,   // P062-5 : l'icône peut être nommée par l'appelant ; sinon 🗑 pour une suppression seulement, ⚠ pour un autre acte grave
}) {
  const okRef = useRef(); const offenSeit = useRef(0);   // P084-01 / 093-F2 : l'instant d'ouverture — le clic du voile qui arrive avec elle (2e tap d'un double tap) n'est pas un « Abbrechen »
  const [wortEingabe, setWortEingabe] = useState("");
  // n°124 : `prompt(message, défaut)` savait pré-remplir. En remplaçant les
  // fenêtres système, on aurait fait retaper le Treffpunkt actuel ou le
  // montant dû — une correction qui dégrade est une correction ratée.
  const [freitext, setFreitext] = useState((eingabe && eingabe.vorgabe) || "");
  const [kopiert, setKopiert] = useState(false);
  // Un texte OBLIGATOIRE bloque aussi le bouton — c'est la leçon du n°19 :
  // un motif que l'on peut sauter n'est pas un motif.
  const textOk = !eingabe || !eingabe.pflicht || !!freitext.trim();
  const frei = wortStimmt(wort, wortEingabe) && textOk;
  const design = bestaetigenDesignAn();
  // Le téléphone du Mitarbeiter : « Zurück » répond « Abbrechen » ; avant, la page changeait sous la question restée ouverte. Le bureau ne change pas,
  // et un secret montré une seule fois ne se ferme pas par mégarde.
  const amTelefon = zurueckSchliesst && !geheimnis && typeof document !== "undefined" && !!(document.querySelector && document.querySelector(".maapp"));

  // Échap = annuler. Le focus part sur ANNULER, jamais sur le bouton rouge :
  // une pression sur Entrée par réflexe ne doit rien détruire.
  //
  // SAUF quand la boîte montre un SECRET (`geheimnis`) : là, se refermer est
  // le danger. Le mot de passe temporaire vient d'être posé sur le serveur —
  // s'il disparaît d'un geste, personne ne peut plus le retrouver et la
  // personne concernée reste dehors. Ni Échap, ni le clic à côté ne ferment.
  const abbrechenRef = useRef(onAbbrechen); useEffect(() => { abbrechenRef.current = onAbbrechen; }); useEffect(() => { offenSeit.current = Date.now(); }, []); const geheim = !!geheimnis; useEffect(() => {   // REV-COMPONENTS 7 = mod-components 2 : le focus se pose UNE fois, à l'ouverture — un parent qui se redessine ne l'arrache plus au champ
    // REV-COMPONENTS 4 : Échap fermait AUSSI la fenêtre d'en dessous (aperçu, loupe, lecteur) ; la question écoute en CAPTURE, avant elles, et le marque par preventDefault — devant un secret, Échap ne ferme rien, ni elle ni celle d'en dessous.
    const onKey = (e) => { if (e.key !== "Escape" || e.defaultPrevented) return; e.preventDefault(); if (!geheim && abbrechenRef.current) abbrechenRef.current(); };
    window.addEventListener("keydown", onKey, true);
    okRef.current && okRef.current.focus();
    return () => window.removeEventListener("keydown", onKey, true);
  }, [geheim]);

  const kopieren = async () => {
    try { await navigator.clipboard.writeText(geheimnis.wert); setKopiert(true); }
    catch { setKopiert(false); }
  };

  // 30.09.2026 — LA QUESTION PASSAIT SOUS LE VOILE QUI LA POSAIT. Le voile de
  // la phase C (.phc-voile, z 60 depuis le 29.09) couvre .modal-bg (z 50) :
  // « In der App senden », « Neue Version anlegen », un changement d'état de
  // DokumentAnsicht, et la QM-Freigabe de la Kontrolle ouvraient leur question
  // DERRIÈRE lui, invisible et sans réponse possible (mesuré au navigateur,
  // Wortlaut 270 ④). `frage-bg` la pose au-dessus de tout voile de contenu.
  const folge = folgen ? folgen({ ok: () => (frei ? (onOk && onOk(freitext), true) : false), weg: onAbbrechen }) : null;
  return (
    <div className="modal-bg frage-bg" role="dialog" aria-modal="true" {...(design ? { "data-design": "tb" } : {})}
      onClick={(e) => !geheimnis && e.target === e.currentTarget && offenSeit.current > 0 && Date.now() - offenSeit.current > 400 && onAbbrechen && onAbbrechen()}>
      {amTelefon ? <RueckTaste zu={onAbbrechen} /> : null}<div className="modal frage-box">
        {design && <style>{BESTAETIGEN_DESIGN_CSS}</style>}
        <div className="modal-h">
          <span className="antrag-ic" {...(design ? { "data-art": gefahr ? "gefahr" : "frage" }
            : { style: { background: gefahr ? "var(--st-gefahr)" : "var(--akzent)", color: gefahr ? "var(--st-voll-tx)" : "var(--akzent-tinte)" } })}>
            {ic || (gefahr ? (!titel || /l(ö|oe|o)sch|entfern|papierkorb|verwerf|supprim|delete|remove|\bsil\b/i.test(`${titel} ${okLabel || ""}`) ? "🗑" : "⚠") : "?")}</span>
          <b>{titel || tt("Wirklich löschen?")}</b>
          {!geheimnis && <button className="m-x" aria-label={tt("Schließen")} onClick={onAbbrechen}>{tt("×")}</button>}
        </div>
        <div className="frage-b">
          {text && <p className="frage-t">{text}</p>}
          {details && (
            <div className="hint frage-det">{typeof details === "function" ? details(onAbbrechen) : details}</div>
          )}
          {geheimnis && (
            <div className="frage-blk">
              <div className="hint frage-lbl">{tt(geheimnis.label || "Passwort")}</div>
              <div className="frage-geheim">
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
          {wort ? folge : null}{/* vor dem schweren Löschen steht die Folge ÜBER den Feldern : am Telefon lag sie darunter versteckt (JUMEAU-2 25.12) */}
          {eingabe && (
            <div className="frage-blk">
              <div className="hint frage-lbl">
                {tt(eingabe.label || "Bemerkung")}
                {labelZusatz(tt(eingabe.label || "Bemerkung"), eingabe.pflicht)}
              </div>
              {eingabe.mehrzeilig
                ? <textarea className="inp frage-voll" rows={3}
                    aria-label={tt(eingabe.label || "Bemerkung")}
                    placeholder={eingabe.platzhalter ? tt(eingabe.platzhalter) : ""}
                    value={freitext} onChange={(e) => setFreitext(e.target.value)} />
                : <input className="inp frage-voll"
                    aria-label={tt(eingabe.label || "Bemerkung")}
                    placeholder={eingabe.platzhalter ? tt(eingabe.platzhalter) : ""}
                    value={freitext} onChange={(e) => setFreitext(e.target.value)} />}
            </div>
          )}
          {wort && (
            <div className="frage-blk">
              <div className="hint frage-lbl">
                {tt("Zum Bestätigen dieses Wort eingeben:")} <b>{wort}</b>
              </div>
              <input
                className="inp frage-voll" autoComplete="off" autoCapitalize="characters" spellCheck="false"
                aria-label={tt("Zum Bestätigen dieses Wort eingeben:") + " " + wort}
                value={wortEingabe} onChange={(e) => setWortEingabe(e.target.value)}
                placeholder={wort} />
            </div>
          )}
          {wort ? null : folge}
        </div>
        <div className="m-actions">
          {/* Annuler d'abord : c'est le choix sans conséquence.
              Devant un secret, il n'y a PAS de choix sans conséquence — un
              seul bouton, et il vaut « j'ai noté ». */}
          {!geheimnis && (
            <button ref={okRef} className="btn-ghost" style={{ color: "var(--tinte)" }} onClick={onAbbrechen}>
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
            className="btn-prim" {...(design ? (gefahr && !geheimnis ? { "data-gefahr": "" } : {})
              : { style: gefahr && !geheimnis ? { background: C.red, color: C.card } : undefined })}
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
