/* eslint-disable react-refresh/only-export-components -- 16.11.2026 : la logique de la liste (recherche, filtre, tri, validité, question de suppression) vit en fonctions pures exportées pour le banc `__tests__/dossierListe.test.js`, comme dans DossierAblauf.jsx. */
// ============================================================
//  PROJEKTIERUNG · LA LISTE DES PROJEKTIERUNGEN ENREGISTRÉES
//
//  À la place de la table simple de l'écran : recherche (numéro,
//  Betriebsstelle, Strecke, Betra), filtre par état, tri, validité du plan,
//  puce d'état, et les gestes « öffnen », « duplizieren » (le dossier sert de
//  modèle au plan voisin), « löschen » et « Liste neu aufbauen ».
//
//  Le composant ne lit AUCUN stockage : il reçoit les lignes d'index
//  (`zeilen`, forme de repository.js, enrichies ou non de `kopfAngaben` de
//  dossier.js) et rend chaque geste au parent. Une ligne sans Betriebsstelle
//  ni validité (index d'avant) s'affiche avec « — ».
//
//  SUPPRIMER se fait en deux temps, par la boîte de la maison (`frage`, pas
//  la fenêtre du navigateur) : elle nomme le plan, dit ce qui se perd, exige
//  un motif, et pour un dossier contrôlé le mot « LÖSCHEN ». `onLoeschen`
//  reçoit la ligne et le motif.
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { berlinZeit, heuteIso } from "../../../lib/dates.js";
import { frage } from "../../../lib/frage.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { planBezuege } from "../planBezug.js";

export const ZUSTAND_WORT = { entwurf: "Entwurf", zur_pruefung: "Zur Prüfung", geprueft: "Geprüft", exportiert: "Exportiert" };
export const ZUSTAND_CHIP = { entwurf: "kf-chip grau", zur_pruefung: "kf-chip orange", geprueft: "kf-chip gruen", exportiert: "kf-chip gruen" };
export const FILTER = [["alle", "Alle"], ["entwurf", "Entwurf"], ["zur_pruefung", "Zur Prüfung"], ["geprueft", "Geprüft"], ["exportiert", "Exportiert"]];
export const SORTIERUNG = [["geaendert", "Zuletzt geändert"], ["nummer", "Sicherungsplan Nr."], ["zustand", "Zustand"], ["gueltig", "Gültig bis"]];
export const GUELTIG = Object.freeze({
  UNBEKANNT: { art: "unbekannt", wort: "Gültigkeit unbekannt", chip: "kf-chip grau" },
  KOMMT: { art: "kommt", wort: "noch nicht gültig", chip: "kf-chip grau" },
  LAEUFT: { art: "laeuft", wort: "gültig", chip: "kf-chip gruen" },
  VORBEI: { art: "vorbei", wort: "abgelaufen", chip: "kf-chip orange" },
});
const ZUSTAND_RANG = { entwurf: 0, zur_pruefung: 1, geprueft: 2, exportiert: 3 };
const LOESCH_WORT = "LÖSCHEN";
const OHNE_BEZUG = Object.freeze({ zu: [], von: [] });

/** « 09.03.2026 » → « 2026-03-09 », ou null. */
export function tagIso(z) {
  const m = z && typeof z.datum === "string" ? z.datum.match(/^(\d{2})\.(\d{2})\.(\d{4})$/) : null;
  return m ? `${m[3]}-${m[2]}-${m[1]}` : null;
}

/** Le plan vaut-il aujourd'hui ? Jugé au jour (Berlin), bornes comprises. */
export function gueltigkeit(zeile, heute) {
  const von = tagIso(zeile && zeile.gueltigVon);
  const bis = tagIso(zeile && zeile.gueltigBis);
  if (!von || !bis || !heute) return GUELTIG.UNBEKANNT;
  return heute < von ? GUELTIG.KOMMT : heute > bis ? GUELTIG.VORBEI : GUELTIG.LAEUFT;
}

const klein = (t) => String(t ?? "").toLowerCase().replace(/\s+/g, " ").trim();
/** Tous les mots tapés doivent se trouver dans le numéro, la Betriebsstelle, la Strecke ou la Betra. */
export function passtZurSuche(zeile, suche) {
  const worte = klein(suche).split(" ").filter(Boolean);
  if (!worte.length) return true;
  const heu = klein([zeile.nummer, zeile.betriebsstelle, zeile.strecke, zeile.betra].filter(Boolean).join(" "));
  return worte.every((w) => heu.includes(w));
}

const vergleich = {
  geaendert: (a, b) => String(b.geaendert || "").localeCompare(String(a.geaendert || "")),
  nummer: (a, b) => String(a.nummer || "").localeCompare(String(b.nummer || ""), "de", { numeric: true }),
  zustand: (a, b) => (ZUSTAND_RANG[a.zustand] ?? 9) - (ZUSTAND_RANG[b.zustand] ?? 9),
  // Sans fin de validité connue : à la fin.
  gueltig: (a, b) => String(tagIso(a.gueltigBis) || "9999").localeCompare(String(tagIso(b.gueltigBis) || "9999")),
};

/** Ce que la liste montre : les lignes cherchées, filtrées, triées, et le compte par état. */
export function listeAnsicht(zeilen, { suche = "", zustand = "alle", sortierung = "geaendert", heute = null } = {}) {
  const alle = (Array.isArray(zeilen) ? zeilen : []).filter((z) => z && z.id);
  const gefunden = alle.filter((z) => passtZurSuche(z, suche));
  const anzahl = Object.fromEntries(FILTER.map(([k]) => [k, k === "alle" ? gefunden.length : gefunden.filter((z) => z.zustand === k).length]));
  const ordnen = vergleich[sortierung] || vergleich.geaendert;
  const sichtbar = gefunden.filter((z) => zustand === "alle" || z.zustand === zustand)
    .sort((a, b) => ordnen(a, b) || vergleich.geaendert(a, b) || String(a.id).localeCompare(String(b.id)))
    .map((z) => ({ ...z, gueltig: gueltigkeit(z, heute) }));
  return { gesamt: alle.length, anzahl, zeilen: sichtbar };
}

/** La question posée avant de supprimer : ce qui se perd, le motif obligatoire, le mot pour un dossier contrôlé. */
export function loeschFrage(zeile) {
  const kontrolliert = zeile.zustand === "geprueft" || zeile.zustand === "exportiert";
  return {
    titel: "Projektierung löschen?",
    text: kontrolliert
      ? "Dieses Dossier ist geprüft. Mit ihm gehen die geprüfte Berechnung, alle Eingaben, Quittungen und die Zeichnung im Lageplan verloren."
      : "Mit dem Dossier gehen alle Eingaben, Quittungen und die Zeichnung im Lageplan verloren.",
    details: `${zeile.nummer} · ${ZUSTAND_WORT[zeile.zustand] || ZUSTAND_WORT.entwurf} · Version ${zeile.version}`,
    okLabel: "Endgültig löschen", gefahr: true, wort: kontrolliert ? LOESCH_WORT : null,
    eingabe: { label: "Grund der Löschung", pflicht: true, mehrzeilig: true },
  };
}

/** Pose la question et, sur un oui avec motif, rend la ligne et le motif au parent. Rend `true` si le geste est parti. */
export async function loeschenMitFrage(zeile, onLoeschen, fragen = frage) {
  const f = loeschFrage(zeile);
  const antwort = await fragen({ ...f, titel: tt(f.titel), text: tt(f.text), okLabel: tt(f.okLabel) });
  const grund = antwort && antwort.ok ? String(antwort.text || "").trim() : "";
  if (!grund) return false;
  await onLoeschen(zeile, grund);
  return true;
}

const zeitraum = (z) => (z.gueltigVon && z.gueltigBis ? `${z.gueltigVon.datum} – ${z.gueltigBis.datum}` : "—");

/**
 * @param {object}   p
 * @param {Array}    p.zeilen          les lignes d'index (repository.js `auflisten().eintraege`)
 * @param {string}   [p.aktivId]       le dossier ouvert à l'écran
 * @param {function} p.onOeffnen       (zeile)
 * @param {function} p.onLoeschen      (zeile, grund) — après la question en deux temps
 * @param {function} p.onDuplizieren   (zeile) — le dossier devient le modèle du prochain plan lu
 * @param {function} p.onNeuAufbauen   () — refaire l'index depuis les dossiers rangés
 * @param {boolean}  [p.nurLesen]      ni supprimer, ni dupliquer, ni refaire
 * @param {boolean}  [p.nichtGelesen]  la liste n'a pas pu être lue (audit modA 08.12) : le vide n'est pas « aucune »
 */
export default function DossierListe({ zeilen, aktivId, onOeffnen, onLoeschen, onDuplizieren, onNeuAufbauen, nurLesen, nichtGelesen = false }) {
  const bezuege = useMemo(() => planBezuege(zeilen), [zeilen]);
  const [suche, setSuche] = useState("");
  const [zustand, setZustand] = useState("alle");
  const [sortierung, setSortierung] = useState("geaendert");
  const sicht = useMemo(() => listeAnsicht(zeilen, { suche, zustand, sortierung, heute: heuteIso() }), [zeilen, suche, zustand, sortierung]);

  return (
    <section className="sec" data-anker="projektierung-liste">
      {/* les plans qui vont ensemble : le plan de Feste Absperrung cite en 1.7 le plan des travaux (planBezug.js) */}
      <div className="sec-h"><span className="sec-n">🗃️</span><span className="sec-t">{tt("GESPEICHERTE PROJEKTIERUNGEN")} ({sicht.gesamt})</span>
        {!nurLesen && onNeuAufbauen && <div className="sec-act no-print">
          <button className="btn-ghost sm" data-anker="projektierung-liste-neu-aufbauen" title={tt("Die Liste wird aus den gespeicherten Dossiers neu erstellt.")} onClick={() => onNeuAufbauen()}>{tt("Liste neu aufbauen")}</button></div>}</div>
      <div className="sec-b">
        {nichtGelesen && <div className="hint rot" role="alert" data-anker="projektierung-liste-nicht-gelesen">{tt("Die gespeicherten Projektierungen konnten gerade nicht gelesen werden. Die Liste ist nicht vollständig.")}</div>}
        {!sicht.gesamt && !nichtGelesen && <div className="hint" data-anker="projektierung-liste-leer">{tt("Noch keine Projektierung gespeichert.")}</div>}
        {sicht.gesamt > 0 && <>
          <div className="fgrid no-print">
            <label>{tt("Suche nach Nummer, Betriebsstelle oder Strecke")}
              <input className="inp" type="search" data-anker="projektierung-liste-suche" value={suche} onChange={(e) => setSuche(e.target.value)} /></label>
            <label>{tt("Sortierung")}
              <JosanWahl className="inp" data-anker="projektierung-liste-sortierung" value={sortierung} onChange={(e) => setSortierung(e.target.value)}>
                {SORTIERUNG.map(([k, wort]) => <option key={k} value={k}>{tt(wort)}</option>)}</JosanWahl></label>
          </div>
          <div className="seg no-print" data-anker="projektierung-liste-filter">
            {FILTER.map(([k, wort]) => <button key={k} className={zustand === k ? "on" : ""} data-anker={`projektierung-liste-filter-${k}`} onClick={() => setZustand(k)}>{tt(wort)} ({sicht.anzahl[k]})</button>)}
          </div>
          {!sicht.zeilen.length && <div className="hint" data-anker="projektierung-liste-kein-treffer">{tt("Keine Projektierung passt zu Suche und Filter.")}</div>}
          {sicht.zeilen.length > 0 && <div className="table-scroll"><table className="tbl tbl-karten"><thead><tr>
            <th>{tt("Sicherungsplan Nr.")}</th><th>{tt("Betriebsstelle / Strecke")}</th><th>{tt("Gültigkeit")}</th><th>{tt("Zustand")}</th><th className="r">{tt("Version")}</th>
            <th>{tt("Planer")}</th><th>{tt("Planprüfer")}</th><th>{tt("Geändert")}</th><th className="no-print" /></tr></thead>
            <tbody>{sicht.zeilen.map((z) => { const offen = aktivId === z.id; return (
              <tr key={z.id} data-anker={`projektierung-liste-zeile-${z.id}`}>
                <td className="b">{offen || !onOeffnen ? z.nummer : <button type="button" className="linkbtn" data-anker={`projektierung-liste-nummer-${z.id}`} onClick={() => onOeffnen(z)}>{z.nummer}</button>}{z.lesung > 1 && <div className="fns">{tt("Lesung")} <span className="tnum">{z.lesung}</span></div>}{z.betra && <div className="fns">{tt("Betra")} {z.betra}</div>}
                  {(bezuege.get(z.id) || OHNE_BEZUG).zu.map((b) => (
                    <div key={`zu-${b.nummer}`} className="fns" data-anker={`projektierung-liste-bezug-${z.id}`}>{tt("gehört zu")}{" "}
                      {b.id && onOeffnen ? <button className="linkbtn" data-anker={`projektierung-liste-bezug-oeffnen-${z.id}`} onClick={() => onOeffnen({ id: b.id })}>{b.nummer}</button> : <span className="tnum">{b.nummer}</span>}</div>))}
                  {(bezuege.get(z.id) || OHNE_BEZUG).von.map((b) => (
                    <div key={`von-${b.id}`} className="fns" data-anker={`projektierung-liste-zugehoerig-${z.id}`}>{tt("zugehörig")}{" "}
                      {onOeffnen ? <button className="linkbtn" data-anker={`projektierung-liste-zugehoerig-oeffnen-${z.id}`} onClick={() => onOeffnen({ id: b.id })}>{b.nummer}</button> : <span className="tnum">{b.nummer}</span>}</div>))}</td>
                <td data-lbl={tt("Betriebsstelle / Strecke")}>{z.betriebsstelle || z.strecke || "—"}{z.betriebsstelle && z.strecke && <div className="fns">{z.strecke}</div>}</td>
                <td data-lbl={tt("Gültigkeit")}><span className="tnum">{zeitraum(z)}</span><div><span className={z.gueltig.chip}>{tt(z.gueltig.wort)}</span></div></td>
                <td data-lbl={tt("Zustand")}><span className={ZUSTAND_CHIP[z.zustand] || "kf-chip grau"}>{tt(ZUSTAND_WORT[z.zustand] || "Entwurf")}</span></td>
                <td className="r tnum" data-lbl={tt("Version")}>{z.version}</td>
                <td data-lbl={tt("Planer")}>{z.planer ? z.planer.name : "—"}</td><td data-lbl={tt("Planprüfer")}>{z.pruefer ? z.pruefer.name : "—"}</td>
                <td className="tnum" data-lbl={tt("Geändert")}>{z.geaendert ? berlinZeit(z.geaendert) : "—"}</td>
                <td className="no-print">
                  {offen ? <span className="kf-chip blau">{tt("geöffnet")}</span>
                    : <button className="linkbtn" data-anker="projektierung-oeffnen" onClick={() => onOeffnen && onOeffnen(z)}>{tt("Öffnen")}</button>}
                  {!nurLesen && onDuplizieren && <>{" "}<button className="linkbtn" data-anker={`projektierung-liste-duplizieren-${z.id}`}
                    title={tt("Die Einstellungen dieses Dossiers werden für den nächsten gelesenen Sicherungsplan übernommen, Eingaben und Quittungen nicht.")} onClick={() => onDuplizieren(z)}>{tt("Als Vorlage")}</button></>}
                  {!nurLesen && onLoeschen && <>{" "}<button className="linkbtn del" data-anker={`projektierung-liste-loeschen-${z.id}`} onClick={() => loeschenMitFrage(z, onLoeschen)}>{tt("Löschen")}</button></>}
                </td></tr>); })}
            </tbody></table></div>}
        </>}
      </div>
    </section>
  );
}
