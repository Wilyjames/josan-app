// ============================================================
//  06.11.2026 · K3/fn-retours — « ANTRAG ZURÜCKZIEHEN » : le Mitarbeiter
//  reprend SA demande d'absence tant que personne n'a tranché
//  (`abwesenheitTor.zurueckziehen`, FEHLER 71). Monté par `MaAntraege`
//  (App.jsx, une seule ligne) pour chaque demande de l'homme.
//
//  · N'EXISTE que derrière `read_from["abwesenheit:selbstrueckzug"] = "an"`
//    (éteint par défaut) ; seulement sur une demande NON tranchée, jamais en
//    vue empruntée (`nurLesen`). `schalter:` n'est pas passé : la décision
//    reste à `read_from`.
//  · Deux étapes avant l'écriture : la question, puis « Ja, zurücknehmen »
//    avec un motif obligatoire.
//  · Le mois clos est refusé PAR LA PORTE (texte nommé) ; les refus du
//    serveur (droit, ligne d'un autre, déjà tranchée) sont affichés nommés.
//  · La porte écrit par `sSet` de la clé (comme `schreibe: "direkt"`) ; la
//    ligne se peint ensuite « zurückgezogen » sans attendre le rechargement.
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { frage } from "../../../lib/frage.js";
import { schalterAn } from "../../../data/backendFlag.js";
import { berlinDatum } from "../../../lib/dates.js";
import { abwesenheitTor, zeilenSchreiber, SELBSTRUECKZUG_SCHALTER } from "../repository.js";
import { abwesenheitUnentschieden } from "../logic.js"; import { auditFix1208An } from "../../ma/auditFix1208.js"; import MaUrlaubAenderung from "./MaUrlaubAenderung.jsx"; import { aenderungAn } from "../aenderung.js"; import { rueckzugMelden } from "../rueckzugGlocke.js"; import { notificationsRepository } from "../../notifications/repository.js";   /* M9 L5 (30.11) · C20/C21 */   // T06 (12.11) : un Urlaub GENEHMIGT a son geste à lui

// ma-audit-fix-1208 CONFORT 9 (clé) — la porte écrit la clé directement (zeilenSchreiber) : la liste de l'app ne le sait qu'à la
// RELECTURE. Entre-temps, un changement d'onglet démontait la ligne, `weg` était perdu, et le bouton revenait sur une demande déjà
// retirée. Le retrait est donc tenu ici, hors du composant, jusqu'à ce que la liste relue dise que la demande n'est plus ouverte.
const ZURUECKGEZOGEN = new Set();
export function _zurueckgezogenVergessen() { ZURUECKGEZOGEN.clear(); }
export default function MaAntragZurueckziehen({ antrag, name, toast = null, nurLesen = false, maId = null }) {   // M3.w12c : `maId` = la fiche de la session (abwesenheit:zurueckziehen_maid_1122)
  const [wegLokal, setWeg] = useState(false);
  const halten = auditFix1208An(); const aid = antrag && antrag.id;
  if (halten && aid && ZURUECKGEZOGEN.has(aid) && !abwesenheitUnentschieden(antrag.status)) ZURUECKGEZOGEN.delete(aid);   // la relecture a parlé
  const weg = wegLokal || (halten && !!aid && ZURUECKGEZOGEN.has(aid));
  let an;
  try { an = schalterAn(SELBSTRUECKZUG_SCHALTER) === true; } catch { an = false; }
  if (weg) return <span className="hint" data-anker="ma-antrag-zurueckgezogen">{tt("zurückgezogen")}</span>;
  if (antrag && antrag.typ === "urlaub" && antrag.status === "genehmigt" && aenderungAn()) return <MaUrlaubAenderung antrag={antrag} name={name} toast={toast} nurLesen={nurLesen} maId={maId} />;   /* T06 : derrière son propre interrupteur (AUS → rien) */ if (!an || nurLesen || !antrag || !abwesenheitUnentschieden(antrag.status)) return null;
  const meld = (t, art) => { if (toast) toast(t, art); };
  const los = async () => {
    try {
      const ja = await frage({
        titel: tt("Antrag zurückziehen?"),
        text: `${tt(({ krank: "Krankmeldung", abwesend: "Abwesenheit", gespraech: "Mitarbeitergespräch", vorschuss: "Vorschuss" })[antrag.typ] || "Urlaub")}${antrag.von ? ` · ${berlinDatum(antrag.von)}→${berlinDatum(antrag.bis || antrag.von)}` : ""}`,
        gefahr: true, okLabel: tt("Weiter"),
      });
      if (!ja) return;
      const z = await frage({
        titel: tt("Wirklich zurücknehmen?"), gefahr: true,
        eingabe: { label: tt("Grund"), pflicht: true, mehrzeilig: true },
        okLabel: tt("Ja, zurücknehmen"),
      });
      const grund = z && z.ok ? String(z.text || "").trim() : "";
      if (!grund) return;
      const r = await abwesenheitTor.zurueckziehen({ id: antrag.id, wer: name, grund, schreibe: zeilenSchreiber(antrag.id), maId });
      if (r.ok) { setWeg(true); if (auditFix1208An() && antrag.id) ZURUECKGEZOGEN.add(antrag.id); meld(tt("Antrag zurückgezogen")); if (!r.unveraendert) rueckzugMelden(r.antrag || antrag, { repo: notificationsRepository }); return; }   // M9 L5 (30.11) · C20/C21 : sous abwesenheit:rueckzug_glocke_1130 (AUS = rien), les cloches « Neu: … » se retirent et chaque décideur reçoit « … zurückgezogen » (antrag_entfallen), comme entfallenFolgen des sonstige Anträge
      if (r.aus) meld(tt("Das Zurückziehen ist nicht freigeschaltet"), "err");
      else if (r.monatZu) meld(r.monatZu, "err");
      else if (r.fehlt) meld(tt("Dieser Antrag existiert nicht mehr"), "err");
      else if (r.fremd) meld(tt("Dieser Antrag gehört nicht dir"), "err");
      else if (r.entschieden) meld(tt("Über diesen Antrag ist schon entschieden"), "err");
      else meld(tt("Zurückziehen fehlgeschlagen"), "err");
    } catch (e) { meld(tt((e && e.message) || "Zurückziehen fehlgeschlagen"), "err"); }
  };
  return (
    <button type="button" className="btn-ghost sm" data-anker="ma-antrag-zurueckziehen" onClick={los}>
      ↩ {tt("Antrag zurückziehen")}</button>
  );
}
