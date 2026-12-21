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
import { klartextBreit } from "../../../lib/klartextBreit.js"; import { useState } from "react";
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
    catch (err) { setFehler(klartextBreit(tt(err && err.message ? err.message : "Unbekannter Fehler"))); }
  };

  // 01.10.2026 · Wortlaut 293 — Proprietaire : « laisser le choix a l entete du
  // baustellekaste » puis « la tu as surcharge l entete ». UNE LIGNE, dans
  // l'en-tête du Kasten : le libellé, la pastille d'état, les trois choix, et
  // la firme seulement pour une Fremdfirma. Ce que le choix entraîne
  // (Personal, Material und Leistung) se lit dans l'infobulle de la pastille.
  const folge = wert === EIGENTUM_WERT.UNBEKANNT ? ""
    : tt("Personal, Material und Leistung") + ": "
      + (wert === EIGENTUM_WERT.FREMD ? ((e && e.firma) || tt(WERT_TEXT.fremd)) : tt(WERT_TEXT.josan));
  return (
    <div className="bei bei-kompakt" data-anker="baustelle-eigentum"
      title={tt("Gilt für alle Tage dieses Kastens in dieser Woche. Personal, Material und Leistung folgen dieser Angabe.")}>
      <span className="bei-titel">{tt("Maßnahme")}</span>
      <span title={folge || tt("Gilt für alle Tage dieses Kastens in dieser Woche. Personal, Material und Leistung folgen dieser Angabe.")}
        className={"wchip " + (WERT_CHIP[wert] || "amber")} data-anker="baustelle-eigentum.stand">{tt(WERT_TEXT[wert] || WERT_TEXT.unbekannt)}</span>
      {!lesen && (
        <div className="bei-seg" role="group" aria-label={tt("Eigentum der Maßnahme")}>
          {EIGENTUM_WERTE.map((w) => (
            <button key={w} type="button" className={"bei-seg-b" + (wert === w ? " on" : "")}
              aria-pressed={wert === w ? "true" : "false"} data-anker={"baustelle-eigentum.wahl." + w}
              onClick={() => setzen("massnahme", w)}>{tt(WERT_TEXT[w])}</button>
          ))}
        </div>
      )}
      {wert === EIGENTUM_WERT.FREMD && (
        <span className="bei-firma" data-anker="baustelle-eigentum.firma">
          {lesen
            ? <span className="bei-wert">{(e && e.firma) || tt("noch einzutragen")}</span>
            : <GeduldigesFeld className="inp bei-firma-f" aria-label={tt("Firma")} placeholder={tt("Firma")}
              value={(e && e.firma) || ""} onCommit={(v) => setzen("firma", v)} />}
        </span>
      )}
      {wert !== EIGENTUM_WERT.UNBEKANNT && (
        <span className="bei-folge-sr" data-anker="baustelle-eigentum.folge">{folge}</span>
      )}
      {fehler && <div className="bei-fehler" role="alert" data-anker="baustelle-eigentum.fehler">{fehler}</div>}
    </div>
  );
}
