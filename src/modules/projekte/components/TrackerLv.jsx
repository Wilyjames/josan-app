// ============================================================
//  T51 · W6 (12.11.2026) — « LV » du Nachtrag-Tracker (SPEC §2.2, §6.2 ; écart E5).
//  Monté par LvLosePanel SEULEMENT sous read_from["projekte:nachtrag_tracker"] = "an".
//  Un tableau par Los : Preis €, Menge LV et Menge NT genehmigt MANUELLE
//  (`mengeNTManuell`, saisie dans l'app), éditables cellule par cellule ;
//  la colonne « Menge - NT » de l'import reste affichée à part, avec un
//  avertissement quand elle diffère de la saisie manuelle (E5).
//  Écrit par la porte existante (projekteRepository.aendern via `onSpeichern`).
// ============================================================
import { tt } from "../../../i18n.js";
import { euro } from "../../../lib/format.js";
import { lvZellePatch, zahlAusEingabe, losFarbe } from "../trackerEinstellungen.js";

const de = (x) => (x == null || x === "" ? "" : String(Math.round((+x || 0) * 1000) / 1000).replace(".", ","));

function Zelle({ wert, darf, label, testid, onWert }) {
  if (!darf) return <span className="tnum">{de(wert)}</span>;
  return <input className="inp w-menge" aria-label={label} data-testid={testid} defaultValue={de(wert)}
    onBlur={(e) => { const z = zahlAusEingabe(e.target.value); if (Number.isNaN(z)) return; if (z === (wert == null || wert === "" ? null : +wert)) return; onWert(z); }} />;
}

/** M11 (NACHTRAG-MODELL-1203, D2) : `modell` (optionnel) — la Menge NT vient du SEUL registre : les colonnes NT manuelle et
 *  NT de l'import ne s'affichent pas. Absent = l'écran d'aujourd'hui. */
export default function TrackerLv({ projekt = {}, darf = false, onSpeichern = null, modell = false, premium = false }) {   // NM 14.12 : premium = projekte:nachtrag_premium_1213 (mise en page seule)
  const setze = (losId, nr, feld) => (z) => onSpeichern && onSpeichern(lvZellePatch(losId, nr, feld, z));
  return (
    <section className="sec" data-testid="tracker-lv">
      <div className="sec-h"><span className="sec-t">{tt("LV (Nachtrag-Tracker)")}</span></div>
      <div className="sec-b">
        {modell && <div className="hint" data-testid="tlv-modell-hinweis">{tt("Menge NT kommt nur aus dem Register (genehmigte Nachträge).")}</div>}
        {(projekt.lose || []).map((l, i) => (
          <div key={l.id} data-testid={`tlv-los-${l.projektNr}`} className={premium ? "tlv-p13" : undefined} style={premium ? undefined : { borderLeft: `4px solid ${losFarbe(l, i)}`, paddingLeft: 8, margin: "8px 0" }}>
            {premium ? <div className="trl-p13-kopf"><span className="trl-p13-punkt" aria-hidden="true" style={{ background: losFarbe(l, i) }} /><b>{l.kurz || l.projektNr}</b> <span className="fns">{l.titel}</span></div> : <><b>{l.kurz || l.projektNr}</b> <span className="fns">{l.titel}</span></>}
            <div style={{ overflowX: "auto" }}>
              <table className="tbl">
                <thead><tr>
                  <th>{tt("Position")}</th><th>{tt("Kurztext")}</th><th className="r">{tt("Preis €")}</th>
                  <th className="r">{tt("Menge LV")}</th>{!modell && <><th className="r">{tt("Menge NT genehmigt (manuell)")}</th><th className="r">{tt("Menge NT (Import)")}</th></>}
                </tr></thead>
                <tbody>
                  {(l.positionen || []).map((p) => {
                    const abw = (+p.mengeNT || 0) !== 0 && (+p.mengeNTManuell || 0) !== (+p.mengeNT || 0);   // F4 (E5) : l'import diffère de la saisie, saisie absente comprise
                    return (
                      <tr key={p.nr} data-testid={`tlv-pos-${l.projektNr}-${p.nr}`}>
                        <td className="fns tnum">{p.nr}</td><td>{p.kurztext}</td>
                        <td className="r">{darf ? <Zelle wert={p.preis} darf label={`${tt("Preis")} ${p.nr}`} testid="tlv-preis" onWert={setze(l.id, p.nr, "preis")} /> : euro(p.preis)}</td>
                        <td className="r"><Zelle wert={p.mengeLV} darf={darf} label={`${tt("Menge LV")} ${p.nr}`} testid="tlv-menge-lv" onWert={setze(l.id, p.nr, "mengeLV")} /></td>
                        {!modell && <><td className="r"><Zelle wert={p.mengeNTManuell} darf={darf} label={`${tt("Menge NT manuell")} ${p.nr}`} testid="tlv-menge-nt" onWert={setze(l.id, p.nr, "mengeNTManuell")} /></td>
                        <td className="r tnum">{de(p.mengeNT) || "0"}{abw && <div className="fns" data-testid="tlv-nt-abweichung">{tt(p.mengeNTManuell == null ? "Import-NT wird nicht übernommen — bitte manuell eintragen, falls genehmigt" : "weicht von der manuellen Menge ab")}</div>}</td></>}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
