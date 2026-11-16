// ============================================================
//  PROJEKTIERUNG · LES SAISIES À LA MAIN SUR LA FEUILLE (écran)
//
//  Ordre du propriétaire (16.11.2026) : « où c'est en noir on met
//  manuellement, et le système calcule l'Annäherungsstrecke seul ». Par
//  feuille du plan : chaque champ que le planificateur peut reprendre à la
//  main, avec la valeur que le système a calculée ou lue, d'où elle vient,
//  et ses bornes. Une saisie passe devant le calcul (logic.js) ; vider le
//  champ rend la valeur du système. Le calcul est dans dossier.js
//  (`blattFelder`, `blattWertSetzen`) : cet écran n'invente rien.
// ============================================================
import { tt } from "../../../i18n.js";
import { blattFelder } from "../dossier.js";
import { BLATT_FELD_WORT } from "../hinweisTextDossier.js";
import { JaNein, TextFeld, ZahlFeld } from "./felder.jsx";

const HERKUNFT = { berechnet: ["grau", "berechnet"], gelesen: ["grau", "im Sicherungsplan gelesen"], eingegeben: ["orange", "von Hand eingegeben"] };
const FOLGE = ["vonLinks", "nachRechts", "warngeberLinks", "warngeberRechts", "abstandM", "raeumzeitS", "zuschlagS", "zentraleOrt", "wandernd", "besonderheiten"];
const zahl = (v) => (v == null || v === "" ? "—" : typeof v === "boolean" ? (v ? "Ja" : "Nein") : String(v).replace(".", ","));
const zeitText = (z) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(z || "")); return m ? `${m[3]}.${m[2]}.${m[1]}` : ""; };

function grenzeText(g) {
  if (!g) return "";
  if (g.art === "ja_nein") return "Ja oder Nein";
  if (g.art === "text") return g.max ? `Text, höchstens ${g.max} Zeichen` : "Text";
  const e = g.einheit ? ` ${g.einheit}` : "";
  return g.min != null && g.max != null ? `${zahl(g.min)} bis ${zahl(g.max)}${e}` : g.min != null ? `ab ${zahl(g.min)}${e}` : e.trim();
}

export default function BlattEingabenAbschnitt({ plan, nurLesen, onBlattWert }) {
  const blaetter = blattFelder(plan);
  if (!blaetter.length) return null;
  const zahlEingaben = blaetter.reduce((n, b) => n + Object.values(b.felder).filter((f) => f.herkunft === "eingegeben").length, 0);
  return (
    <div className="card" style={{ marginBottom: 12 }} data-anker="projektierung-blatteingaben">
      <div className="card-h"><h3>{tt("ANGABEN AM BLATT (VON HAND)")}</h3>{zahlEingaben > 0 && <span className="kf-chip orange">{zahlEingaben} {tt("von Hand eingegeben")}</span>}</div>
      <div className="card-b">
        <div className="hint" style={{ marginBottom: 10 }}>{tt("Das System rechnet Annäherungsstrecke, Beginn der Annäherungsstrecke und Warngeber selbst. Was hier eingetragen wird, steht so auf dem Projektierungsblatt und geht vor die Berechnung; ein geleertes Feld gibt den Wert des Systems zurück.")}</div>
        {blaetter.map((b) => (
          <div key={b.schluessel} style={{ marginBottom: 14 }} data-anker={`projektierung-blatteingaben-${b.blatt}`}>
            {blaetter.length > 1 && <div className="b" style={{ marginBottom: 6 }}>{tt("Blatt")} {b.blatt + 1} · {b.schluessel}</div>}
            <div className="table-scroll"><table className="tbl"><thead><tr>
              <th>{tt("Feld des Blatts")}</th><th>{tt("Wert des Systems")}</th><th>{tt("Eingabe von Hand")}</th><th>{tt("Zulässig")}</th><th>{tt("Stand")}</th>
            </tr></thead><tbody>
              {FOLGE.filter((f) => b.felder[f] && (b.blattArt === "warnsystem" || !["warngeberLinks", "warngeberRechts", "abstandM", "zentraleOrt"].includes(f))).map((feld) => {
                const f = b.felder[feld];
                const eingegeben = f.herkunft === "eingegeben";
                const system = eingegeben ? (f.berechnet != null ? f.berechnet : null) : f.wert;
                const [farbe, wort] = HERKUNFT[f.herkunft] || HERKUNFT.berechnet;
                const anker = `projektierung-blattwert-${b.blatt}-${feld}`;
                const setzen = (wert) => onBlattWert(b.schluessel, feld, wert);
                const wertHand = eingegeben ? f.wert : undefined;
                return (
                  <tr key={feld}>
                    <td className="b">{tt(BLATT_FELD_WORT[feld] || feld)}</td>
                    <td className="tnum">{eingegeben && system == null ? "—" : zahl(system)}{f.grenzen && f.grenzen.einheit && system != null ? ` ${f.grenzen.einheit}` : ""}</td>
                    <td style={{ minWidth: 180 }}>
                      {f.grenzen.art === "ja_nein" ? <JaNein wert={wertHand} onWert={setzen} anker={anker} gesperrt={nurLesen} worte={[tt("Ja"), tt("Nein")]} />
                        : f.grenzen.art === "text" ? <TextFeld wert={wertHand} onWert={setzen} anker={anker} gesperrt={nurLesen} platzhalter={tt("wie berechnet")} />
                          : <ZahlFeld wert={wertHand} onWert={setzen} anker={anker} gesperrt={nurLesen} platzhalter={tt("wie berechnet")} />}
                    </td>
                    <td className="fns">{tt(grenzeText(f.grenzen))}</td>
                    <td><span className={`kf-chip ${farbe}`}>{tt(wort)}</span>{eingegeben && f.von ? <div className="fns">{f.von.name}{f.zeit ? ` · ${zeitText(f.zeit)}` : ""}</div> : null}</td>
                  </tr>
                );
              })}
            </tbody></table></div>
          </div>
        ))}
      </div>
    </div>
  );
}
