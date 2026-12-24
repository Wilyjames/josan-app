// ============================================================
//  Z1 · D1 (13.12.2026) — « VORAUSBLICK » (Lage) EN PREMIUM (clé zwilling:premium_ueberall_1213 ; AUS : la carte d'hier).
//  Même calcul (vorausblickRechnen, après le premier dessin). Ce qui change :
//   · UN chiffre fort : la plus grande lacune des 4 KW (« −4 · KW 51 »), ou « gedeckt » si c'est vrai et entièrement mesuré ;
//   · les 4 KW en tuiles de statut (danger / attention / ok), lisibles d'un coup d'œil ;
//   · « teilweise gemessen » dit ce qui manque et que les chiffres peuvent être plus hauts — jamais un 0 inventé ;
//   · les Nachweise qui expirent avant un Einsatz : statut + quand, la liste entière à la demande ;
//   · clé zwilling:alle_sinne_1213 AN : l'enveloppe LV jusqu'à la fin du projet et l'inhabituel du Wochenplan (d.lv,
//     d.ungewoehnlich, calculés par Vorausblick.jsx), côte à côte sur grand écran. AUS : d.lv/d.ungewoehnlich absents, rien.
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js"; import { anzeigeTag } from "../../../lib/dates.js";
import { NICHT_GEMESSEN, ZU_WENIG_VERLAUF } from "../etape6/vorausblick.js";
import FragWerEsWeiss from "../../planenSmart/gemeinsam/FragWerEsWeiss.jsx"; import { nichtLesbar, gross } from "../../../lib/nichtLesbar1223.js"; import { abwesenheitKacheln, ABW_HINWEIS } from "../q2/abwesenheitPrognose.js";   // Z1 · Q2 (13.12) : d.abwesenheit n'existe que clé zwilling:q2_konzept_1213 AN
import { nichtAllesGeladen, QUELLE } from "../../../lib/planUngelesen.js"; import { Zp, ZpKarte, ZpKopf, ZpZahlen, ZpZahl, ZpAbschnitt, ZpListe, ZpZeile, ZpStatus, ZpLeer, ZpFehler, ZpAktion } from "./Teile.jsx"; import { nennerAn, deckungFuss, fehlenWort } from "../../../lib/hotfixAbdeckungNenner1215.js"; import { ressourcenAn, deckungWort1215, deckungFuss1215 } from "../../../lib/hotfixChiffresRessourcen1215.js";   // hotfix:chiffres_ressourcen_1215 R2

const ZEIGEN = 4;
const QUELLE_TEXT = Object.freeze({ weeks: "Wochenplan", maDokumente: "Dokumente", qualis: "Nachweise", antraege: "Anträge",
  schulungen: "Schulungen", verf: "Verfügbarkeit", stammdaten: "Stammdaten" });
const kurzTag = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || "")); return m ? `${m[3]}.${m[2]}.` : ""; };

export default function VorausblickPremium({ d }) {
  const [alle, setAlle] = useState(false);
  const ab = d && !d.fehler ? d.abdeckung : null;
  const ap = d && !d.fehler ? d.ablauf : null;
  const gemessen = ab && ab.stand !== NICHT_GEMESSEN;
  const wochen = gemessen ? ab.wochen : [], ohne = nichtLesbar(ab);   // R8 (23.12.2026)
  const fehlend = ab && Array.isArray(ab.fehlend) ? ab.fehlend : [];
  const schlimmste = wochen.reduce((m, w) => (w.defizit > 0 && (!m || w.defizit > m.defizit) ? w : m), null);
  const held = !gemessen ? null
    : schlimmste ? { wert: `−${schlimmste.defizit}`, label: `${tt(deckungWort1215(schlimmste.defizit, nennerAn() ? fehlenWort(schlimmste.defizit) : "größte Lücke"))} · ${tt("KW")} ${schlimmste.kw}`, ton: "gefahr" }
    : wochen.length && !fehlend.length ? { wert: "✓", label: tt("alle Wochen gedeckt"), ton: "ok" }
    : wochen.length ? { wert: tt("keine"), label: tt("Lücke, soweit gemessen"), ton: "warn" } : null;
  const treffer = ap && ap.stand !== NICHT_GEMESSEN ? ap.treffer : [];
  const sicht = alle ? treffer : treffer.slice(0, ZEIGEN);
  return (
    <Zp anker="zwilling.vorausblick">
      <ZpKarte held ton={schlimmste ? "gefahr" : undefined} labelledby="zp-vb-t">
        <ZpKopf marke={tt("Zwilling · Die nächsten 4 Wochen")} titel={tt("Vorausblick")} id="zp-vb-t" satz={tt("Deckung je Kalenderwoche und Nachweise, die vor einem geplanten Einsatz ablaufen.")} zahl={held} />
        {!d ? <ZpLeer neutral titel={tt("Wird berechnet …")} /> : null}
        {d && d.fehler ? <ZpFehler titel="Der Vorausblick konnte nicht berechnet werden." text={tt("Sobald Plan und Nachweise geladen sind, wird neu gerechnet.")} /> : null}
        {ab ? (
          <ZpAbschnitt titel={tt("Deckung je KW")} anker="zwilling.vorausblick.abdeckung">
            {!gemessen ? <><ZpLeer ungemessen titel={tt(ohne ? gross(ohne.kurz) : "Nicht gemessen")} text={tt(ohne ? ohne.satz : "Der Wochenplan ist nicht geladen.")} /><FragWerEsWeiss grund={ab.grund} /></>
              : !wochen.length ? <ZpLeer neutral titel={tt("Kein Bedarf in den nächsten 4 Wochen geplant.")} /> : (
                <ZpZahlen label={tt("Deckung je KW")}>
                  {wochen.map((w) => (
                    <ZpZahl key={`${w.isoJahr}-${w.kw}`} label={`${tt("KW")} ${w.kw}`} ton={w.defizit > 0 ? (w.ton === "warn" ? "warn" : "gefahr") : "ok"}
                      wert={w.defizit > 0 ? `−${w.defizit}` : String(w.kapazitaet)}
                      fuss={ressourcenAn() && w.defizit > 0 ? tt(deckungFuss1215(w, "")) : nennerAn() ? tt(deckungFuss(w)) : w.defizit > 0 ? `${tt("fehlen")} · ${w.funktionen.slice(0, 2).map((f) => f.funktion).join(", ")}` : `${tt("verfügbar")} · ${tt("Bedarf")} ${w.bedarf}`} />
                  ))}
                </ZpZahlen>
              )}
            {gemessen && fehlend.length ? <div><ZpStatus stand="ungemessen">{tt("Teilweise gemessen — nicht gelesen:")} {fehlend.map((f) => tt(QUELLE_TEXT[f] || f)).join(", ")}</ZpStatus></div> : null}
          </ZpAbschnitt>
        ) : null}
        {d && d.abwesenheit ? (
          <ZpAbschnitt titel={tt("Abwesenheiten je KW")} anker="zwilling.vorausblick.abwesenheit">
            {d.abwesenheit.stand !== "gemessen" ? <ZpLeer ungemessen titel={tt("Nicht gemessen")} text={tt("Die Anträge sind nicht geladen.")} /> : (
              <>
                <ZpZahlen label={tt("Abwesenheiten je KW")}>
                  {abwesenheitKacheln(d.abwesenheit).map((k) => <ZpZahl key={k.montag} label={`${tt("KW")} ${k.kw}`} ton={k.ton} wert={k.wert} fuss={tt(k.fuss)} />)}
                </ZpZahlen>
                <div><ZpStatus stand="info">{tt(ABW_HINWEIS)}</ZpStatus>{d.abwesenheit.planGelesen ? null : <> <ZpStatus stand="ungemessen">{tt("Betroffene Schichten nicht gemessen — der Wochenplan ist nicht geladen.")}</ZpStatus></>}</div>
              </>
            )}
          </ZpAbschnitt>
        ) : null}
        <div className="zp-raster" data-drei="">
        {ap ? (
          <ZpAbschnitt titel={tt("Nachweise, die vor einem Einsatz ablaufen")} zahl={treffer.length || null} anker="zwilling.vorausblick.ablauf">
            {ap.stand === NICHT_GEMESSEN ? <ZpLeer ungemessen titel={tt("Nicht gemessen")} text={tt("Dokumente oder Plan sind nicht geladen.")} />
              : !treffer.length ? <ZpLeer titel={tt("Kein Nachweis läuft vor einem geplanten Einsatz ab.")} /> : (
                <>
                  <ZpListe label={tt("Nachweise")}>
                    {sicht.map((x, i) => (
                      <ZpZeile key={x.id} erst={i === 0} data-ablauf={x.id} titel={x.stueck || tt("Nachweis")}
                        meta={x.gueltigBis ? `${tt("gültig bis")} ${anzeigeTag(String(x.gueltigBis).slice(0, 10))}` : ""}
                        rechts={<ZpStatus stand={i === 0 && x.sperrt !== false ? "gefahr" : "warn"}>{x.schichten} {tt(x.schichten === 1 ? "Schicht" : "Schichten")}{x.ersteTag ? ` · ${tt("ab")} ${kurzTag(x.ersteTag)}` : ""}</ZpStatus>} />
                    ))}
                  </ZpListe>
                  {treffer.length > ZEIGEN ? <ZpAktion art="sek" breit onClick={() => setAlle(!alle)}>{tt(alle ? "Weniger zeigen" : `Alle ${treffer.length} zeigen`)}</ZpAktion> : null}
                </>
              )}
          </ZpAbschnitt>
        ) : null}
        {d && d.lv ? (
          <ZpAbschnitt titel={tt("LV-Budget bis Projektende")} zahl={d.lv.stand !== NICHT_GEMESSEN && d.lv.alarme.length ? d.lv.alarme.length : null} anker="zwilling.vorausblick.lv">
            {d.lv.stand === NICHT_GEMESSEN ? <ZpLeer ungemessen titel={tt("Nicht gemessen")} text={tt("Die Projekte sind nicht geladen.")} />
              : !d.lv.alarme.length ? <ZpLeer titel={tt("Kein LV-Budget läuft vor Projektende aus.")} /> : (
                <ZpListe label={tt("LV-Budget bis Projektende")}>
                  {d.lv.alarme.slice(0, ZEIGEN).map((x) => (
                    <ZpZeile key={x.id} data-lv={x.id} titel={x.titel} meta={x.geschaetzt ? tt("geschätzt — Hochrechnung bis Projektende, noch nicht gemessen") : ""}
                      rechts={<ZpStatus stand={x.prioritaet === "kritisch" ? "gefahr" : x.geschaetzt ? "info" : "warn"}>{tt(x.prioritaet === "kritisch" ? "erschöpft" : x.geschaetzt ? "Prognose" : "Alarm")}</ZpStatus>} />
                  ))}
                  {d.lv.alarme.length > ZEIGEN ? <ZpZeile titel={`${tt("und")} ${d.lv.alarme.length - ZEIGEN} ${tt("weitere")}`} /> : null}
                </ZpListe>
              )}
          </ZpAbschnitt>
        ) : null}
        {d && d.ungewoehnlich ? (
          <ZpAbschnitt titel={tt("Ungewöhnlich im Wochenplan")} zahl={d.ungewoehnlich.ausreisser && d.ungewoehnlich.ausreisser.length ? d.ungewoehnlich.ausreisser.length : null} anker="zwilling.vorausblick.ungewoehnlich">
            {d.ungewoehnlich.stand === NICHT_GEMESSEN || (!d.ungewoehnlich.punkte && d.ungewoehnlich.stand === ZU_WENIG_VERLAUF && nichtAllesGeladen(QUELLE.plan)) ? <ZpLeer ungemessen titel={tt("Nicht gemessen")} text={tt("Der Wochenplan ist nicht geladen.")} />
              : d.ungewoehnlich.stand === ZU_WENIG_VERLAUF ? <ZpLeer ungemessen titel={tt("Zu wenig Verlauf für einen Vergleich")} text={`${d.ungewoehnlich.punkte} ${tt("von")} ${d.ungewoehnlich.mindestens} ${tt("Wochen")}`} />
              : !d.ungewoehnlich.ausreisser.length ? <ZpLeer titel={tt("Die geplanten Schichten liegen im üblichen Rahmen.")} /> : (
                <ZpListe label={tt("Ungewöhnlich im Wochenplan")}>
                  {d.ungewoehnlich.ausreisser.slice(0, ZEIGEN).map((x) => (
                    <ZpZeile key={x.titel} data-ausreisser={x.titel} titel={x.titel}
                      meta={`${x.wert} ${tt(x.wert === 1 ? "Schicht" : "Schichten")}${d.ungewoehnlich.roh && Number.isFinite(d.ungewoehnlich.roh.median) ? ` · ${tt("üblich")} ${Number(d.ungewoehnlich.roh.median).toLocaleString("de-DE", { maximumFractionDigits: 1 })}` : ""}`}
                      rechts={<ZpStatus stand="warn">{tt(x.richtung === "hoch" ? "deutlich mehr als üblich" : "deutlich weniger als üblich")}</ZpStatus>} />
                  ))}
                </ZpListe>
              )}
          </ZpAbschnitt>
        ) : null}
        </div>
      </ZpKarte>
    </Zp>
  );
}
