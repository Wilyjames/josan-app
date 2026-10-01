// ============================================================
//  BaustelleEigentum — LA MARQUE « EIGENTUM DER MASSNAHME » D'UN KASTEN.
//
//  30.09.2026 · Wortlaut 254 (remarque 7) : « le eigentum du maßnahme se lit
//  egalement dans le panel du baustelle (wochenplannung) ..sur chaque
//  baustelle on doit pouvoir dire si c est de josan ou si c est d une
//  fremdfirma...tu prend tout ces infos la bas ».
//
//  CE QU IL REPARE. La Checkliste choisit sa section par l'Auftrag (Wortlaut
//  246) et ne savait le lire qu'au Schicht-Detail, jour par jour : un chantier
//  de trois semaines demandait quinze gestes, et un seul jour oublié laissait
//  la fiche sans section. Le Baustellenkasten porte désormais sa marque, pour
//  tous ses jours (`tagEigentum`, lib/checkliste.js). Depuis le 01.10.2026 il
//  est le SEUL endroit où elle se pose, et elle entraîne Personal, Material et
//  Leistung.
//
//  CE QU IL N EST PAS. Il n'écrit rien. Aucun repository n'est importé : le
//  composant rend la marque NEUVE à son appelant par `onChange(eigentumNeu)`
//  — `null` quand elle redevient inconnue —, et c'est le panneau du Kasten
//  d'App.jsx qui la pose sur `block.eigentum` et qui écrit. Un écran ne
//  détient pas le droit d'écrire.
//
//  LES RÈGLES DE LA CHARTE (concept 4B) QU IL APPLIQUE :
//   · l'état se lit dans sa PASTILLE, jamais dans la couleur d'un bouton ;
//   · un inconnu reste inconnu : sans choix, la pastille dit « unbekannt »,
//     jamais « Josan » par habitude ;
//   · la firme ne se juge qu'à la sortie du champ (Wortlaut 249) : le champ
//     garde chaque lettre, aucun refus ne part pendant la frappe ;
//   · sous 430 px, une colonne et des cibles de 44 px.
//
//  LES ANCRES, dans la forme de P1 (`<zone>[.<geste>]`) : `baustelle-eigentum`,
//  `.stand`, `.wahl.<josan|fremd|unbekannt>`, `.firma`, `.fehler`. Une recette
//  les vise par leur nom, jamais par un mot traduit.
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import GeduldigesFeld from "../../../components/GeduldigesFeld.jsx";
import {
  EIGENTUM_WERTE, EIGENTUM_WERT, kastenEigentumNormalisieren, kastenEigentumSetzen,
} from "../zusatz.js";

/** Le mot de chaque valeur, le même que celui du Schicht-Detail : la
 *  fusion de D5 le range dans zusatz.js, et ce composant le lira de là. */
const WERT_TEXT = { josan: "Josan", fremd: "Fremdfirma", unbekannt: "unbekannt" };
/** La pastille : les mêmes tons que le bandeau de la Checkliste. */
const WERT_CHIP = { josan: "green", fremd: "blue", unbekannt: "amber" };

export default function BaustelleEigentum({ eigentum = null, onChange, nurLesen = false }) {
  const [fehler, setFehler] = useState("");
  const e = kastenEigentumNormalisieren(eigentum);
  const wert = (e && e.massnahme) || EIGENTUM_WERT.UNBEKANNT;
  const lesen = nurLesen === true || typeof onChange !== "function";

  // Le geste sort d'ici sous forme de marque neuve ; une porte qui refuse
  // lève, et le motif est montré, pas avalé.
  const setzen = (feld, w) => {
    if (lesen) return;
    setFehler("");
    try { onChange(kastenEigentumSetzen(e, feld, w)); }
    catch (err) { setFehler(tt(err && err.message ? err.message : "Unbekannter Fehler")); }
  };

  return (
    <div className="bei" data-anker="baustelle-eigentum">
      <div className="bei-kopf">
        <span className="bei-titel">{tt("Eigentum der Maßnahme")}</span>
        <span className={"wchip " + (WERT_CHIP[wert] || "amber")} data-anker="baustelle-eigentum.stand">
          {tt(WERT_TEXT[wert] || WERT_TEXT.unbekannt)}
        </span>
      </div>
      {/* 01.10.2026 · Wilfrid : « si le eigentum der maßnahme est josan...tout
          doit aller chez josan ( personal , material , leistung usw..) si c est
          une fremdfirma tout es pour la fremdfirma ». Un seul choix, ici ; le
          Schicht-Detail n'a plus de menu à quatre lignes, et la phrase dit ce
          que le choix entraîne. */}
      <div className="hint">
        {tt("Gilt für alle Tage dieser Baustelle. Personal, Material und Leistung folgen dieser Angabe.")}
      </div>
      {wert !== EIGENTUM_WERT.UNBEKANNT && (
        <div className="bei-zeile" data-anker="baustelle-eigentum.folge">
          <span className="bei-label">{tt("Personal, Material und Leistung")}</span>
          <span className={"wchip " + (WERT_CHIP[wert] || "amber")}>
            {wert === EIGENTUM_WERT.FREMD
              ? ((e && e.firma) || tt(WERT_TEXT.fremd))
              : tt(WERT_TEXT.josan)}
          </span>
        </div>
      )}
      {!lesen && (
        <div className="bei-wahl" role="group" aria-label={tt("Eigentum der Maßnahme")}>
          {EIGENTUM_WERTE.map((w) => (
            <button key={w} type="button" className={"chip-pick" + (wert === w ? " on" : "")}
              aria-pressed={wert === w ? "true" : "false"} data-anker={"baustelle-eigentum.wahl." + w}
              onClick={() => setzen("massnahme", w)}>{tt(WERT_TEXT[w])}</button>
          ))}
        </div>
      )}
      {wert === EIGENTUM_WERT.FREMD && (
        <div className="bei-zeile" data-anker="baustelle-eigentum.firma">
          <span className="bei-label">{tt("Firma")}</span>
          {lesen
            ? <span className="bei-wert">{(e && e.firma) || tt("noch einzutragen")}</span>
            : <GeduldigesFeld className="inp" aria-label={tt("Firma")} placeholder={tt("noch einzutragen")}
              value={(e && e.firma) || ""} onCommit={(v) => setzen("firma", v)} />}
        </div>
      )}
      {fehler && <div className="bei-fehler" role="alert" data-anker="baustelle-eigentum.fehler">{fehler}</div>}
    </div>
  );
}
