// ============================================================
//  A6 · 23.12.2026 (décision COORD4) — CE QUI MANQUE AU FICHIER DATEV, DIT AVANT L'EXPORT.
//
//  Une dépense dont la catégorie n'a pas de compte ne part pas ; on ne l'apprenait que par le message d'après. Ici : le nombre,
//  la liste exacte (celle que `buchungsstapelExtf` laisse dehors, pas une seconde lecture) et le chemin vers le compte. Aucun
//  compte n'est inventé ni proposé pour un mot de la maison : c'est le Steuerberater qui le dit.
//  24.12.2026 (Z2, COORD4) : l'écran dit aussi à qui s'adresser. Le numéro vient du Steuerberater ; qui n'a pas le droit d'écrire
//  lit quels profils l'ont (la matrice des droits, lue telle quelle) ; une dépense sans catégorie n'a pas de ligne dans les réglages.
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { anzeigeTag } from "../../../lib/dates.js";
import { exEuro } from "../../../lib/export/brand.js";
import { DROLE_LABEL, darfSchreiben, schreibRechteAktuell } from "../../../lib/roles.js";
import { datevKategorieWort, datevOhneKontoSatz } from "../kostenKategorien.js";
import DatevEinstellungen from "./DatevEinstellungen.jsx";

const werDarf = () => Object.keys(DROLE_LABEL).filter((d) => d !== "master" && darfSchreiben("kosten", d, schreibRechteAktuell())).map((d) => tt(DROLE_LABEL[d])).join(", ");

export default function DatevKonten({ zustand, ...rest }) {
  const [offen, setOffen] = useState(false), [liste, setListe] = useState(false);
  const p = zustand && zustand.p, ohne = (p && p.ohneKonto) || [], satz = datevOhneKontoSatz(ohne, tt);
  const kopf = (p && p.kopfFehlt) || [], leer = ohne.find((o) => o.kategorie === "—"), mitWort = ohne.some((o) => o.kategorie !== "—");
  return (
    <>
      {zustand && zustand.fehler && <div className="hint" role="status">{tt("DATEV-Buchungen dieser Periode nicht lesbar — ob Konten fehlen, ist unbekannt.")}</div>}
      {satz && (
        <div className="hint" role="status">
          <div className="kf-lt-akt">
            <b>{satz}</b>
            <button type="button" className="btn" aria-expanded={liste} onClick={() => setListe(!liste)}>{liste ? tt("Liste schließen") : tt("Liste ansehen")}</button>
            <button type="button" className="btn" onClick={() => setOffen(true)}>{rest.darf ? tt("Konto wählen") : tt("Konten ansehen")}</button>
          </div>
          {mitWort && <div>{tt("Die Kontonummern nennt der Steuerberater.")}{rest.darf ? "" : ` ${tt("Eintragen können")}: ${werDarf()}.`}</div>}
          {leer && <div>{leer.anzahl} {tt("ohne Kategorie: zuerst an der Ausgabe die Kategorie eintragen, dann das Konto.")}</div>}
          {kopf.length > 0 && <div>{tt("Die DATEV-Datei entsteht erst, wenn auch das eingetragen ist")}: {kopf.join(" · ")}</div>}
          {liste && ohne.map((o) => (
            <table className="tbl" key={o.kategorie}>
              <thead><tr><th>{datevKategorieWort(o.kategorie, tt)} ({o.anzahl})</th><th>{tt("Text")}</th><th className="num">{exEuro(o.summe)}</th></tr></thead>
              <tbody>
                {o.saetze.map((s, i) => (
                  <tr key={i}><td>{anzeigeTag(s.datum) || tt("ohne Datum")}</td><td>{s.buchungstext || s.nr || "—"}</td><td className="num">{exEuro(s.betrag)}</td></tr>
                ))}
              </tbody>
            </table>
          ))}
        </div>
      )}
      <DatevEinstellungen {...rest} eigene={ohne.map((o) => o.kategorie)} offen={offen} setOffen={setOffen} />
    </>
  );
}
