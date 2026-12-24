// ============================================================
//  PROJEKTIERUNG · « HEUTE ZU TUN » (écran)
//
//  Concept d'optimisation, Baustein 5 (17.11.2026) : en tête de l'accueil du
//  module, UNE liste — ce qu'il y a à faire, le plus proche d'abord. Chaque
//  ligne : quand, la phrase, la Baustelle et le plan, et un seul bouton qui
//  mène à l'endroit où cela se règle (le Kasten du Wochenplan, le dossier,
//  la lecture du PDF). Aucune pastille, aucun tableau.
//
//  Le calcul : heuteZuTun.js, sur `tafel()` et l'Abgleich der Besetzung.
//  Monté seulement quand la clé `projektierung:heute_zu_tun` est allumée.
// ============================================================
import { oderLuecke, QUELLE } from "../../../lib/planUngelesen.js"; import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { berlinTag } from "../../../lib/dates.js";
import { tafel } from "../wochenplanBindung.js";
import { ZU_TUN_ART, ZU_TUN_ZEIGEN, ZU_TUN_ZIEL, heuteZuTun } from "../heuteZuTun.js";
import { useAbgleichErgebnis } from "../abgleichStand.js";
import { abgleichGesamt } from "../besetzungAbgleich.js";
import ReicheTafel from "../../gemeinsam/ReicheTafel.jsx";
import { infoProjekteAn } from "../../projekte/lage1223.js";
import { projektierungLage } from "../lage1223.js";

const TAGE = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
const LEER = Object.freeze([]);
const kurz = (datum) => `${tt(TAGE[new Date(`${datum}T12:00:00Z`).getUTCDay()])} ${datum.slice(8, 10)}.${datum.slice(5, 7)}.`;
const wann = (z) => {
  if (!z.datum) return { tag: tt("ohne Termin"), unter: "" };
  if (z.tageBis === 0) return { tag: tt("heute"), unter: kurz(z.datum) };
  if (z.tageBis === 1) return { tag: tt("morgen"), unter: kurz(z.datum) };
  return { tag: kurz(z.datum), unter: z.tageBis > 1 ? `${tt("in")} ${z.tageBis} ${tt("Tagen")}` : "" };
};
/** Le bouton plein pour ce qui touche la sécurité de la Schicht ou bloque le dossier ; discret pour le reste. */
const LEISE = new Set([ZU_TUN_ART.OHNE_SIPLA, ZU_TUN_ART.ABLAUF]);

/**
 * @param {object} p
 * @param {object} p.data            `data.weeks`
 * @param {Array}  p.eintraege       l'index des dossiers
 * @param {boolean} [p.ohneDossiers] aucun dossier enregistré : il n'y a pas d'Abgleich à attendre
 * @param {boolean} [p.nichtGelesen] la liste des dossiers n'a pas pu être lue : dit, jamais pris pour « aucun dossier »
 * @param {string} [p.heute]
 * @param {Function} [p.onOeffnen]   ouvre un dossier (id)
 * @param {Function} [p.onLesen]     ouvre la lecture d'un PDF
 * @param {Function} [p.oeffneZiel]  la porte de navigation de la coque
 */
const KEIN_ABGLEICH = abgleichGesamt([]);

export default function HeuteZuTun({ data, eintraege, ohneDossiers = false, nichtGelesen = false, heute = null, onOeffnen, onLesen, oeffneZiel }) {
  // Le verdict que l'écran « Abgleich » de la même page a rendu (abgleichStand.js) ; null = il se calcule encore.
  const gemeldet = useAbgleichErgebnis();
  const abgleich = ohneDossiers ? KEIN_ABGLEICH : gemeldet;
  const weeks = data && Array.isArray(data.weeks) ? data.weeks : null;
  const tag = heute || berlinTag(new Date());
  const [alle, setAlle] = useState(false);
  const t = useMemo(() => (weeks ? tafel({ weeks, eintraege: eintraege || LEER, heute: tag }) : null), [weeks, eintraege, tag]);
  const info = infoProjekteAn(); const liste = useMemo(() => heuteZuTun({ tafel: t, abgleich, heute: tag, mitQuellen: info }), [t, abgleich, tag, info]);
  const gezeigt = alle ? liste.zeilen : liste.zeilen.slice(0, ZU_TUN_ZEIGEN);
  const gehe = (z) => {
    if (z.ziel.typ === ZU_TUN_ZIEL.PLAN) { if (oeffneZiel) oeffneZiel(z.ziel.ziel); }
    else if (z.ziel.typ === ZU_TUN_ZIEL.DOSSIER) { if (onOeffnen) onOeffnen(z.ziel.id); }
    else if (onLesen) onLesen(z.ziel.nummer);
  };
  const kann = (z) => (z.ziel.typ === ZU_TUN_ZIEL.PLAN ? Boolean(oeffneZiel) : z.ziel.typ === ZU_TUN_ZIEL.DOSSIER ? Boolean(onOeffnen) : Boolean(onLesen));

  // INFO-STANDARD (K11, 23.12.2026, projekte:info_standard_1223) : les mêmes tâches, chacune avec ses réponses et sa liste.
  const lageUnten = !info || nichtGelesen ? null : (() => {
    const l = projektierungLage({ tafel: t, zeilen: liste.zeilen, bereit: liste.bereit });
    return <ReicheTafel titel="Lage der Projektierung" satz={l.satz} punkte={l.punkte.map((p) => ({ ...p, los: kann(p.zeile) ? () => gehe(p.zeile) : null, liste: p.liste && oeffneZiel && p.liste.ziele.every(Boolean) ? { ...p.liste, gehe: (i) => oeffneZiel(p.liste.ziele[i]) } : p.liste }))} hinweis={liste.bereit || !t ? "" : "Die Besetzung wird noch mit den Sicherungsplänen verglichen."} leer={liste.bereit ? "Hier ist gerade nichts zu tun." : ""} anker="projektierung.lage" />;
  })();   // tout en bas de la page, fermée ; « Heute zu tun » reste comme sans la clé

  return (<>{lageUnten}
    <section className="sec pj-zutun" data-anker="projektierung-zu-tun" data-zahl={liste.zahl} data-bereit={liste.bereit ? "ja" : "nein"}>
      <div className="sec-h"><span className="sec-t">{tt("HEUTE ZU TUN")}</span></div>
      <div className="sec-b">
        {nichtGelesen ? <p className="pj-zutun-leer" role="alert" data-anker="projektierung-zu-tun-nicht-gelesen">{tt("Die Liste der Projektierungen konnte nicht gelesen werden. Was zu tun ist, lässt sich gerade nicht sagen.")}</p>
          : liste.zahl === 0
          ? <p className="pj-zutun-leer" data-anker="projektierung-zu-tun-leer">{liste.bereit
            ? tt(oderLuecke("Nichts zu tun: Jede kommende Schicht mit Sicherungsplan ist projektiert, geprüft und nach Plan besetzt.", QUELLE.projektierung))
            : tt("Wochenplan und Besetzung werden geprüft …")}</p>
          : <>
            <p className="pj-zutun-kopf" data-anker="projektierung-zu-tun-kopf"><b className="tnum">{liste.zahl}</b>{" "}{tt(liste.zahl === 1 ? "Aufgabe" : "Aufgaben")}{" · "}{tt("die nächste Schicht zuerst")}{!liste.bereit ? ` · ${tt("die Besetzung wird noch geprüft")}` : ""}</p>
            <ul className="pj-zutun-liste">
              {gezeigt.map((z) => {
                const w = wann(z);
                return (
                  <li key={z.schluessel} className="pj-zutun-zeile" data-anker="projektierung-zu-tun-zeile" data-art={z.art} data-nah={z.tageBis != null && z.tageBis <= 1 ? "ja" : undefined}>
                    <div className="pj-zutun-wann"><span className="pj-zutun-tag tnum">{w.tag}</span>{w.unter && <span className="pj-zutun-frist tnum">{w.unter}</span>}</div>
                    <div className="pj-zutun-was">
                      <span className="pj-zutun-satz">{z.anzahl > 1 ? `${z.anzahl} ${tt(z.satz)}` : tt(z.satz)}</span>
                      <span className="pj-zutun-ort">{[z.baustelle || null, z.nummer ? `${tt("Sicherungsplan")} ${z.nummer}` : null, z.anzahl > 1 && z.bis && z.bis !== z.datum ? `${tt("bis")} ${kurz(z.bis)}` : null].filter(Boolean).join(" · ")}</span>
                    </div>
                    {kann(z) && <button type="button" className={LEISE.has(z.art) ? "pj-knopf no-print" : "pj-knopf stark no-print"} data-anker="projektierung-zu-tun-knopf" data-ziel={z.ziel.typ} onClick={() => gehe(z)}>{tt(z.knopf)}</button>}
                  </li>);
              })}
            </ul>
            {liste.zahl > ZU_TUN_ZEIGEN && <button type="button" className="pj-knopf klein wahl no-print" data-anker="projektierung-zu-tun-alle" aria-expanded={alle} onClick={() => setAlle(!alle)}>
              {alle ? tt("Weniger zeigen") : `${tt("Alle")} ${liste.zahl} ${tt("zeigen")}`}</button>}
          </>}
      </div>
    </section></>
  );
}
