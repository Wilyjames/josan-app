// ============================================================
//  MaterialVerbrauchsart — LA COLONNE DU CATALOGUE DE LA DÉCISION 38.
//  01.10.2026 · agent D-MATERIAL · `docs/DECISIONS-21-57-TRANCHEES-2026-10-01.md`.
//
//  « Un Verbrauch solde-t-il le matériel dehors ? Par article, et le défaut
//  est NON. » Cette cellule est l'endroit où un humain le DIT, article par
//  article, dans le tableau du Lager : consommable, durable, ou rien encore.
//
//  TROIS ÉTATS, TROIS MOTS. « Nicht angegeben » se comporte comme durable
//  (le défaut de la décision) mais ne se MONTRE pas comme lui : un défaut
//  appliqué n'est pas un choix fait, et la pastille ambre le dit. Quand la
//  catégorie du catalogue est « Verbrauchsmaterial », l'indice est nommé —
//  il ne décide rien.
//
//  CE QU'ELLE N'EST PAS. Elle n'écrit rien elle-même : `onSetzen(art, grund)`
//  passe la porte (`materialRepository.verbrauchsartSetzen`) par l'hôte, qui
//  détient le droit et le nom. Quand la porte refuse faute de motif (le
//  changement déplace ce qui est compté dehors), la cellule DEMANDE le motif
//  et relance la même porte : le refus nomme sa sortie, l'écran l'ouvre.
// ============================================================
import { fehlerKlartext } from "../../../lib/fehlerKlartext.js"; import { useState } from "react";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { tt } from "../../../i18n.js";
import { frage } from "../../../lib/frage.js";
import {
  VERBRAUCHSART, VERBRAUCHSART_WORT, VERBRAUCHSART_REGEL_SATZ, VERBRAUCHSART_OHNE_GRUND,
  verbrauchsartVon, hinweisAusKategorie,
} from "../verbrauchsart.js";

const KURZ = Object.freeze({
  "": "Nicht angegeben",
  [VERBRAUCHSART.VERBRAUCHBAR]: "Verbrauchsmaterial",
  [VERBRAUCHSART.DAUERHAFT]: "Dauerhaft",
});

/** 01.10.2026 · audit de rendu : la fiche n'est pas lue (absente, une liste,
 *  ou sans identifiant). La cellule le DIT au lieu de composer une ancre
 *  « mat-verbrauchsart-undefined » et une pastille « nicht angegeben » pour
 *  un article qu'elle n'a pas : un inconnu ne se montre pas comme un défaut. */
export const ARTIKEL_UNGELESEN_TEXT = "Artikel nicht gelesen: Verbrauchsart unbekannt";
const istFiche = (a) => a != null && typeof a === "object" && !Array.isArray(a)
  && a.id != null && String(a.id) !== "";

/** Un nombre tel que la maison l'écrit : la virgule décimale. */
const zahl = (n) => String(Math.round(Number(n) * 100) / 100).replace(".", ",");

/**
 *  @param artikel   la fiche (de préférence enrichie par `lagerInventar` :
 *                   `verbrauchAusgebucht` dit ce qu'un Verbrauch a déjà soldé).
 *  @param lesen     vrai = le profil ne peut pas écrire ; la cellule montre la
 *                   valeur et le motif (`sperrGrund`) au lieu du sélecteur.
 *  @param onSetzen  async (art | null, grund | null) — la porte, par l'hôte.
 */
export default function MaterialVerbrauchsart({ artikel, lesen = false, sperrGrund = "", onSetzen = null }) {
  const [laeuft, setLaeuft] = useState(false);
  const [fehler, setFehler] = useState("");
  if (!istFiche(artikel)) {
    return <span className="wchip amber" data-anker="mat-verbrauchsart-ungelesen">{tt(ARTIKEL_UNGELESEN_TEXT)}</span>;
  }
  const art = verbrauchsartVon(artikel);
  const k = art == null ? "null" : art;
  const hinweis = art == null ? hinweisAusKategorie(artikel) : null;
  const ausgebucht = Number(artikel.verbrauchAusgebucht) || 0;
  const anker = "mat-verbrauchsart-" + artikel.id;

  const setzen = async (wert) => {
    const ziel = wert === "" ? null : wert;
    if (!onSetzen || ziel === art) return;
    setLaeuft(true); setFehler("");
    try {
      try {
        await onSetzen(ziel, null);
      } catch (e) {
        if (!(e && e.message === VERBRAUCHSART_OHNE_GRUND)) throw e;
        const a = await frage({
          titel: tt("Verbrauchsart ändern"),
          text: tt(VERBRAUCHSART_OHNE_GRUND),
          okLabel: tt("Ändern"),
          eingabe: { label: tt("Grund"), pflicht: true },
        });
        if (!a || !a.ok) return;
        await onSetzen(ziel, a.text);
      }
    } catch (e) {
      setFehler(fehlerKlartext((e && e.message) || "Aktion fehlgeschlagen"));
    } finally {
      setLaeuft(false);
    }
  };

  // Clause 311 : la cellule est une petite pile (le choix, puis sa pastille
  // d'état sur sa ligne) ; l'indice de la catégorie vit derrière une ⓘ au lieu
  // d'écrire quatre lignes dans une colonne de 140 px.
  return (
    <span className="fns mvb" data-anker={anker} data-verbrauchsart={art == null ? "" : art}
      title={tt(VERBRAUCHSART_REGEL_SATZ[k])}>
      {lesen || !onSetzen
        ? <span className={"wchip " + (art == null ? "amber" : "slate")}
          title={sperrGrund ? tt(sperrGrund) : tt(VERBRAUCHSART_WORT[k])}>{tt(KURZ[art == null ? "" : art])}</span>
        : <JosanWahl className="inp cell" value={art == null ? "" : art} disabled={laeuft}
          aria-label={tt("Verbrauchsart")} data-anker={anker + "-wahl"}
          onChange={(e) => setzen(e.target.value)}>
          <option value="">{tt(KURZ[""])}</option>
          <option value={VERBRAUCHSART.VERBRAUCHBAR}>{tt(KURZ[VERBRAUCHSART.VERBRAUCHBAR])}</option>
          <option value={VERBRAUCHSART.DAUERHAFT}>{tt(KURZ[VERBRAUCHSART.DAUERHAFT])}</option>
        </JosanWahl>}
      {art == null || hinweis
        ? <span className="mvb-zeile">
          {art == null && <span className="wchip amber" data-anker={anker + "-offen"}>{tt("zählt als dauerhaft")}</span>}
          {hinweis && <span className="kauf-info mvb-info" tabIndex={0} title={tt(hinweis)} aria-label={tt(hinweis)}>ⓘ</span>}
        </span>
        : null}
      {ausgebucht > 0 &&
        <> <span className="mlv-mini" data-anker={anker + "-ausgebucht"}>
          {tt("durch Verbrauch ausgebucht")}: {zahl(ausgebucht)} {artikel.einheit || ""}</span></>}
      {fehler && <> <span className="wchip red" role="alert" data-anker={anker + "-fehler"}>{tt(fehler)}</span></>}
    </span>
  );
}
