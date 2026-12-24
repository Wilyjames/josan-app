// ============================================================
//  WORTLAUT 455, LOT D · 08.10.2026 : LA FICHE D'UNE PIÈCE.
//  (Concept Datencenter §11 : « La fiche d'une pièce rassemble aperçu,
//  origine, versions, validités, Zeiger (« qui s'en sert »), exigences
//  couvertes, impacts et Verlauf ».)
//
//  L'aperçu existait (le modal du Datencenter) ; il ne disait que la
//  catégorie, la Zuordnung et la date. Ces sections s'y ajoutent, lues par
//  le lecteur commun (`fuerDokument`) et le moteur de couverture : rien n'est
//  recopié, rien n'est deviné. Chaque section a ses trois états : « nicht
//  gemessen » (la source manque), « keine » (mesuré, rien), la liste.
// ============================================================
import { tt, activeLocale } from "../../../i18n.js"; import { leerSatz } from "../../../lib/planUngelesen.js"; import { jahrStelle } from "../../../lib/dates.js";   // fix:datum_jjjj_1222 (AUS : « 2-digit », hier)
import { ZIEL_ART_LABEL, ZEIGER_ROLLE_LABEL, zielWort } from "../blicke.js";
import { DECKUNG_SATZ } from "../../../lib/dokument/deckung.js";

const datum = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  return isNaN(d.getTime()) ? String(iso)
    : d.toLocaleDateString(activeLocale(), { day: "2-digit", month: "2-digit", year: jahrStelle() });
};

export default function DokumentFiche({ fiche, zielName, onWiederOeffnen = null, onZuordnen = null }) {
  if (!fiche) {
    return <div className="hint dc-fiche" data-anker="datencenter.fiche">
      {tt("Nicht gemessen: zu dieser Zeile liegt noch keine Lesung des Datencenters vor.")}</div>;
  }
  const zielText = (z) => `${tt(ZIEL_ART_LABEL[z.ziel.art] || z.ziel.art)} · ${zielWort(z.ziel, zielName)}`;   // 11.11 rev (086 P086-2) : jamais la clé « semaine|index »
  const g = fiche.gueltig;
  return (
    <div className="dc-fiche" data-anker="datencenter.fiche">
      <div className="dc-fiche-teil" data-anker="datencenter.fiche.herkunft">
        <div className="dc-fiche-h">{tt("Herkunft")}</div>
        <div className="fns">
          {fiche.wurzelArt === "persistent" ? tt("Im Dokumentregister eingetragen") : tt("Bei seiner Quelle gelesen, noch nicht im Register")}
          {fiche.herkunft && fiche.herkunft.quelleIds.length > 1 ? ` · ${tt("Kopien")}: ${fiche.herkunft.quelleIds.length}` : ""}
        </div>
        <div className="fns">
          {tt("Gültig bis")}: {g && g.bis ? datum(g.bis) : (g && g.quelleFeld ? tt("ohne Ablauf") : tt("keine Angabe in der Quelle"))}
        </div>
      </div>

      <div className="dc-fiche-teil" data-anker="datencenter.fiche.versionen">
        <div className="dc-fiche-h">{tt("Versionen")}</div>
        {fiche.versionen === null
          ? <div className="fns">{tt("Dieses Dokument führt keine Versionskette.")}</div>
          : !fiche.versionen.length ? <div className="fns">{tt("Keine Version gefunden.")}</div>
            : <ol className="dc-unterliste dka-versionen">
              {fiche.versionen.map((v) => (
                <li key={v.versionId} className="fns">{tt("Version")} {v.version}{v.zustand ? ` · ${v.zustand}` : ""}
                  {v.versionId === fiche.eintrag.aktuelleVersionId ? ` · ${tt("gilt heute")}` : ""}</li>
              ))}
            </ol>}
      </div>

      <div className="dc-fiche-teil" data-anker="datencenter.fiche.zeiger">
        <div className="dc-fiche-h">{tt("Wer nutzt es")} <span className="dc-zahl">{fiche.verwendetVon.length}</span></div>
        {onZuordnen && fiche.eintrag && fiche.eintrag.wurzel &&
          <button type="button" className="linkbtn dc-tap" data-anker="datencenter.fiche.ziel-zuordnen"
            onClick={() => onZuordnen(fiche.eintrag)}>＋ {tt("Ziel zuordnen")}</button>}
        {!fiche.verwendetVon.length
          ? <div className="fns">{tt(leerSatz("Kein Objekt zeigt auf dieses Dokument."))}</div>
          : <ul className="dc-unterliste">
            {fiche.verwendetVon.map((z) => (
              <li key={z.id} className="fns">→ {zielText(z)} · {tt(ZEIGER_ROLLE_LABEL[z.rolle] || z.rolle || "")}
                {z.bestaetigt ? "" : ` · ${tt("Vorschlag")}`}
                {z.gesetztVon ? ` · ${z.gesetztVon}` : ""}{z.gesetztAm ? ` · ${datum(z.gesetztAm)}` : ""}</li>
            ))}
          </ul>}
      </div>

      <div className="dc-fiche-teil" data-anker="datencenter.fiche.geschlossen">
        <div className="dc-fiche-h">{tt("Geschlossene Zuordnungen")}</div>
        {fiche.geschlossen === null
          ? <div className="fns">{tt("nicht gemessen")}</div>
          : !fiche.geschlossen.length ? <div className="fns">{tt("Keine.")}</div>
            : <ul className="dc-unterliste">
              {fiche.geschlossen.map((z) => (
                <li key={z.id} className="fns">✕ {zielText(z)} · {z.geschlossenVon || "—"} · {datum(z.geschlossenAm)}
                  {z.grund ? ` · ${z.grund}` : ""}
                  {onWiederOeffnen && <button type="button" className="linkbtn dc-tap" data-anker="datencenter.fiche.zeiger-wiederoeffnen"
                    onClick={() => onWiederOeffnen(z)}> ↺ {tt("Wieder öffnen")}</button>}</li>
              ))}
            </ul>}
      </div>

      <div className="dc-fiche-teil" data-anker="datencenter.fiche.anforderungen">
        <div className="dc-fiche-h">{tt("Gedeckte Anforderungen")}</div>
        <div className="fns dc-umfang">{tt("Geprüft: die Pflichtdokumente der Personen, heute.")}</div>
        {fiche.anforderungen === null
          ? <div className="fns">{tt("nicht gemessen")}</div>
          : !fiche.anforderungen.length
            ? <div className="fns">{tt(leerSatz("Keine geprüfte Anforderung stützt sich auf dieses Dokument."))}</div>
            : <ul className="dc-unterliste">
              {fiche.anforderungen.map((a, i) => (
                <li key={i} className="fns">● <b>{a.bezeichnung}</b> · {zielName(a.ziel) || a.ziel.id} · {tt(DECKUNG_SATZ[a.ergebnis] || a.ergebnis)}</li>
              ))}
            </ul>}
      </div>
    </div>
  );
}
