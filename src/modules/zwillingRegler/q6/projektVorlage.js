// ============================================================
//  Z1 · Q6 ligne 166, reste (13.12.2026) — ③ « Neue Baustelle » übernommen : le formulaire « Neues Projekt » EXISTANT
//  s'ouvre, von/bis préremplis, et une note en lecture dit le besoin simulé. C'est la personne qui enregistre ; rien n'est
//  écrit à la place de Projekte. Clé zwilling:q6_konzept_1213 — AUS : le hook ne lit rien et ne fait rien, la note n'existe
//  pas (Projekte d'hier, à l'octet). Un seul import chez Projekte : le hook et la note vivent ici (sans JSX).
// ============================================================
import { createElement as h, useEffect, useState } from "react";
import { tt } from "../../../i18n.js";
import { projektVorlageNehmen } from "./weitere.js";

/** Dans ProjekteBereich : la Vorlage (une fois) ; ouvre le formulaire et y met von/bis. → la Vorlage ou null. */
export function useProjektVorlage(setNeuOffen, setForm) {
  const [v] = useState(() => projektVorlageNehmen());
  useEffect(() => {
    if (!v) return;
    setNeuOffen(true);
    setForm((f) => ({ ...f, von: v.von || f.von, bis: v.bis || f.bis, ...(v.titel ? { titel: f.titel || v.titel } : {}) }));
  }, [v]); // eslint-disable-line react-hooks/exhaustive-deps
  return v;
}

const D = (iso) => (iso ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}` : "");
const STIL = { margin: "0 0 var(--tbd-s2, 8px)", padding: "var(--tbd-s2, 8px) var(--tbd-s3, 12px)", borderRadius: "var(--tbd-r, 8px)",
  border: "1px dashed var(--tbd-line-weich, currentColor)", fontSize: "var(--tbd-t-sm, 0.875rem)", lineHeight: 1.45, overflowWrap: "anywhere" };

/** Le texte de la note (pur). */
export function vorlageText(v) {
  if (!v) return "";
  const bedarf = `${v.schichten} ${tt(v.schichten === 1 ? "Schicht" : "Schichten")} (${v.personen} ${tt(v.personen === 1 ? "Person" : "Personen")} × ${v.tage} ${tt(v.tage === 1 ? "Tag" : "Tage")}${v.stundenJeTag ? `, ${v.stundenJeTag} ${tt("Std. je Tag")}` : ""}${v.funktion ? `, ${tt("Funktion")} ${v.funktion}` : ""}${v.bedarf ? `, ${tt("je Schicht")}: ${v.bedarf}` : ""})`;
  return `${bedarf}.${v.von ? ` ${tt("Zeitraum vorausgefüllt")}: ${D(v.von)}–${D(v.bis)}.` : ""} ${tt(v.titel ? "Der Titel ist ein Vorschlag, Kunde und Projekt-Nr. trägst du selbst ein; gespeichert wird erst mit „Anlegen“. Den Bedarf danach im Projekt unter „Soll“ eintragen." : "Titel, Kunde und Projekt-Nr. trägst du selbst ein; gespeichert wird erst mit „Anlegen“. Den Bedarf danach im Projekt unter „Soll“ eintragen.")}`;
}

/** La note au-dessus du formulaire. */
export function ProjektVorlageNotiz({ v }) {
  if (!v) return null;
  return h("p", { className: "pj-abstand", role: "note", "data-anker": "zwilling.regler.projekt.vorlage", style: STIL },
    h("b", null, `${tt("Aus der Simulation")}:`), " ", vorlageText(v));
}
