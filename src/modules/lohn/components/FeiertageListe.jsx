// ============================================================
//  09.11.2026 · LN-OPTIMIERUNG ⑤b — DIE FEIERTAGE, EINSTELLBAR (Lohn › Konditionen, bei den Zuschlägen).
//  Proprietaire (Korrektur 09.11.2026) : « ajouter ou retirer un Feiertag, avec une date et un nom ; le FZ lit cette
//  liste ; le calendrier actuel (Hesse) sert de liste de départ ». Die Logik : lib/feiertagListe.js. Ohne das Recht
//  lohn.zuschlaege_bearbeiten (`darf`) : nur lesen. Eigene Datei : LohnBereich.jsx wird mit Zeilennummern zitiert.
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js"; import DatumFeld from "../../../components/DatumFeld.jsx";
import { feiertageJahr, feiertagHinzufuegen, feiertagEntfernen, feiertagJahrZuruecksetzen } from "../../../lib/feiertagListe.js"; import { anzeigeTag } from "../../../lib/dates.js";   // n°211 Lohn
import { feiertagAenderungSchreiben } from "../feiertagSchreiben.js";

const WT = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
const deDatum = (iso) => `${WT[new Date(iso + "T00:00:00").getDay()]} ${iso.slice(8)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}`;

export default function FeiertageListe({ sd, setStammdaten, darf = true, toast = null, journal = null }) {
  const [jahr, setJahr] = useState(() => Math.max(2026, new Date().getFullYear()));
  const [datum, setDatum] = useState("");
  const [name, setName] = useState("");
  const [fehler, setFehler] = useState("");
  const { eigen, tage } = feiertageJahr(sd, jahr);
  const [laeuft, setLaeuft] = useState(false);
  // 23.12.2026 (P7-LOHN) : ① un jour d'un mois CLOS ne change plus d'ici (même refus que « Zuschlagssätze », juste au-dessus) ;
  // ② le succès et la trace attendent l'écriture (`setStammdaten` rend `false` quand le serveur refuse).
  const anwenden = async (r, was, vorher, nachher) => {
    if (laeuft) return false;
    if (!r || r.fehler) { setFehler(tt((r && r.fehler) || "Nicht gespeichert")); return false; }
    setFehler(""); if (r.sd === sd) return true;
    setLaeuft(true);
    try {
      const f = await feiertagAenderungSchreiben({ alt: sd, neu: r.sd, jahr, setStammdaten });
      if (f) { setFehler(f); return false; }
    } finally { setLaeuft(false); }
    if (journal) journal("feiertag_liste_geaendert", { regel: "Feiertage", jahr }, vorher, nachher);
    if (toast) toast(was);
    return true;
  };
  const hinzu = async () => {
    if (await anwenden(feiertagHinzufuegen(sd, datum, name), `${tt("Feiertag hinzugefügt")} · ${anzeigeTag(datum)}`, "—", `${datum} ${name}`.trim())) { setDatum(""); setName(""); }
  };
  return (
    <section className="sec" data-testid="lohn-feiertage" data-anker="lohn-feiertage">
      <div className="sec-h"><span className="sec-n">🎌</span><span className="sec-t">{tt("FEIERTAGE (GRUNDLAGE DES FZ)")}</span></div>
      <div className="sec-b">
        <div className="hint">{tt("Ein Tag dieser Liste trägt den Feiertagszuschlag (FZ) und zählt im Nachweis als Feiertag. Startliste : die Liste der App — für 2026 die bisher abgerechneten Tage, für die Folgejahre der Kalender (Hessen). Die erste Änderung schreibt das Jahr in die Liste ; ohne Änderung bleibt alles wie bisher.")}</div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginTop: 8 }}>
          <button type="button" className="btn sm" aria-label={tt("Vorjahr")} data-testid="lohn-feiertage-vor" onClick={() => setJahr(jahr - 1)}>‹</button>
          <b data-testid="lohn-feiertage-jahr" style={{ minWidth: 48, textAlign: "center" }}>{jahr}</b>
          <button type="button" className="btn sm" aria-label={tt("Folgejahr")} data-testid="lohn-feiertage-nach" onClick={() => setJahr(jahr + 1)}>›</button>
          <span className={eigen ? "wchip amber" : "wchip"} data-testid="lohn-feiertage-quelle">{tt(eigen ? "eigene Liste" : "Liste der App")}</span>
          {eigen && darf ? <button type="button" className="btn sm ghost" data-testid="lohn-feiertage-kalender"
            onClick={() => anwenden(feiertagJahrZuruecksetzen(sd, jahr), `${jahr} · ${tt("zurück zum Kalender")}`, tt("eigene Liste"), tt("Kalender"))}>{tt("Zurück zum Kalender")}</button> : null}
        </div>
        {/* hotfix CSS 24.11 : sur un écran large, « Entfernen » partait à 1 500 px du nom et le formulaire s'étirait en trois
            colonnes égales. La liste et le formulaire tiennent dans 760 px ; date | nom | bouton en colonnes fixes. */}
        <fieldset disabled={!darf || laeuft} style={{ border: 0, padding: 0, margin: 0, minWidth: 0, maxWidth: 760 }}>
          <ul style={{ listStyle: "none", padding: 0, margin: "10px 0 0", display: "flex", flexDirection: "column" }} data-testid="lohn-feiertage-liste">
            {tage.map((t) => (
              <li key={t.datum} data-testid={`lohn-feiertag-${t.datum}`} style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) auto", alignItems: "center", columnGap: 12, padding: "5px 0", borderBottom: "1px solid var(--bd-soft, rgba(0,0,0,.08))" }}>
                <span style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", columnGap: 12, rowGap: 2, minWidth: 0 }}>
                  <span className="tnum" style={{ flex: "0 0 8.5em", whiteSpace: "nowrap", color: "var(--tx-muted)" }}>{deDatum(t.datum)}</span>
                  <b style={{ flex: "1 1 8em", minWidth: 0, overflowWrap: "break-word" }}>{t.name || tt("(ohne Namen)")}</b>
                </span>
                <button type="button" className="btn sm ghost" data-testid={`lohn-feiertag-weg-${t.datum}`} aria-label={`${tt("Entfernen")} ${anzeigeTag(t.datum)}`}
                  onClick={() => anwenden(feiertagEntfernen(sd, t.datum), `${tt("Feiertag entfernt")} · ${anzeigeTag(t.datum)}`, `${t.datum} ${t.name}`.trim(), "—")}>{tt("Entfernen")}</button>
              </li>))}
          </ul>
          <div className="st-form" style={{ marginTop: 14, display: "flex", flexWrap: "wrap", alignItems: "flex-end", gap: 12 }}>
            <label style={{ flex: "0 1 190px", minWidth: 150 }}>{tt("Datum")}<DatumFeld className="inp" style={{ width: "100%", height: 42, boxSizing: "border-box" }} value={datum} data-testid="lohn-feiertag-datum" onChange={(e) => setDatum(e.target.value)} /></label>
            <label style={{ flex: "1 1 220px", minWidth: 0 }}>{tt("Name")}<input className="inp" style={{ width: "100%", height: 42, boxSizing: "border-box" }} value={name} maxLength={60} placeholder={tt("z. B. Betriebsfeiertag")} data-testid="lohn-feiertag-name" onChange={(e) => setName(e.target.value)} /></label>
            <button type="button" className="btn sm ok" style={{ flex: "0 0 auto", paddingInline: 18 }} disabled={!datum} title={!datum ? tt("Datum fehlt") : ""} data-testid="lohn-feiertag-hinzu" onClick={hinzu}>{tt("Hinzufügen")}</button>
          </div>
          {fehler ? <div className="hint orange" role="alert" data-testid="lohn-feiertage-fehler" style={{ marginTop: 6 }}>{fehler}</div> : null}
        </fieldset>
      </div>
    </section>
  );
}
