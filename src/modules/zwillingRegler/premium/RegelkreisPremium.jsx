// ============================================================
//  Z1 · D1 (13.12.2026) — « MEIN REGELKREIS » (accueil Lage) EN PREMIUM (clé zwilling:premium_ueberall_1213 ;
//  AUS : ProfilRegelkreis d'hier). Même calcul (profilRegelkreis), mêmes gestes (onGehZu). Ce qui change :
//   · UN chiffre fort : ce qui est bloqué à son maillon (heures « ≈ » quand estimées, sinon des cas) ; non lu = « nicht
//     gemessen », jamais 0 ;
//   · la chaîne de l'heure (7 maillons), les siens mis en avant : où l'on se tient dans le flux ;
//   · les objectifs : statut par FORME et couleur (carré = écart, rond coché = atteint, pointillé = non mesuré) ;
//   · l'action principale évidente (« Jetzt zuerst »), les deux suivantes dessous ; « Alles erledigt » seulement si vrai.
// ============================================================
import { tt } from "../../../i18n.js"; import { werErledigt } from "../../../lib/werErledigt.js";   // C2-ROLLEN16 (23.12)
import { DROLE_LABEL } from "../../../lib/roles.js";
import { gliedText, GLIEDER } from "../etape4/profilRegelkreis.js";
import { Zp, ZpKarte, ZpKopf, ZpKette, ZpStatus, ZpErst, ZpAktion, ZpListe, ZpZeile, ZpAbschnitt, ZpLeer, ZpFuss, ZpChips, ZpChip } from "./Teile.jsx";
import { zpStunden } from "./zahl.js"; import { STD } from "./zahlen.js"; import { chiffresReglerAn } from "../../../lib/hotfixChiffresRegler1215.js";   /* hotfix:chiffres_regler_1215 : l'unité écrite « Std. » dans la source (AUS : le code « h », que einheitText rend déjà « Std. ») */

const ZIEL = { erreicht: "ok", abweichung: "gefahr", nicht_gemessen: "ungemessen", nicht_messbar: "offen" };
const ZIEL_WORT = { erreicht: "erreicht", nicht_gemessen: "noch ohne Zahl", nicht_messbar: "noch nicht messbar" };
const menge = (x) => (x.stunden != null ? `${x.geschaetzt ? "≈ " : ""}${zpStunden(x.stunden)} ${STD}` : `${x.faelle} ${tt(x.faelle === 1 ? "Fall" : "Fälle")}`);

/** `r` : profilRegelkreis(drole, kompass) ; `geh(a)` : le geste d'ouverture (ou undefined). */
export default function RegelkreisPremium({ r, drole, geh }) {
  const offen = r.ziele.filter((x) => x.stand === "abweichung").length;
  const held = !r.gelesen ? { wert: null }
    : r.faelle === 0 ? { wert: "0", einheit: chiffresReglerAn() ? STD : "h", label: tt("nichts blockiert"), ton: "ok" }
    : r.stunden != null ? { wert: zpStunden(r.stunden), einheit: chiffresReglerAn() ? STD : "h", ungefaehr: r.geschaetzt, ton: r.stunden > 0 ? "gefahr" : "ok", label: `${tt("blockiert an deinem Glied")}${r.geschaetzt ? ` · ${tt("geschätzt")}` : ""}` }
    : { wert: String(r.faelle), label: tt(r.faelle === 1 ? "offener Fall" : "offene Fälle"), ton: "warn" };
  const eigen = new Set(r.glieder || []);
  const kette = eigen.size ? Object.entries(GLIEDER).map(([key, g]) => ({ id: key, nr: g.nr, name: tt(g.name), ich: eigen.has(key),
    stand: !eigen.has(key) ? "offen" : !r.gelesen ? "ungemessen" : r.faelle ? (r.stunden != null && r.stunden > 0 ? "gefahr" : "warn") : "ok" })) : null;
  const [erst, ...weiter] = r.aktionen;
  return (
    <Zp anker="zwilling.regelkreis" data-profil={drole}>
      <ZpKarte held ton={r.gelesen && r.faelle ? "gefahr" : r.alleWahr ? "ok" : undefined} labelledby="zp-rk-titel">
        <ZpKopf marke={`${tt("Mein Regelkreis")} · ${tt(DROLE_LABEL[drole] || drole)}`} titel={tt(r.rolle)} id="zp-rk-titel" zahl={{ ...held, anker: "zwilling.regelkreis.last" }} />
        {kette ? <ZpKette glieder={kette} label={tt("Kette der Stunde — dein Glied")} legende={`${tt("Dein Glied")}: ${tt(gliedText(r))}`} />
          : <ZpChips label={tt("Dein Platz im Regelkreis")}><ZpChip ton="akzent" data-anker="zwilling.regelkreis.glied">{tt(gliedText(r))}</ZpChip></ZpChips>}
        {erst ? (
          <ZpErst ueber={erst.nurSehen ? "Zur Kenntnis" : undefined} titel={`${tt(erst.text)}${erst.anzahl > 1 ? ` (${erst.anzahl})` : ""}`} anker="zwilling.regelkreis.zuerst"
            grund={erst.stunden != null ? `${erst.geschaetzt ? "≈ " : ""}${zpStunden(erst.stunden)} ${STD} ${tt("werden frei")}${chiffresLageAn() ? tt(ZIEL_FENSTER) : ""}` : `${erst.anzahl} ${tt(erst.anzahl === 1 ? "Fall" : "Fälle")}${werEntscheidet(erst, tt)}`}
            knopf={erst.aktion && erst.aktion.view && !geh(erst) ? <span className="zp-zeile-meta" data-wer="">{werErledigt(erst.regel)}</span> : <ZpAktion data-geste="regelkreis-aktion" data-regel={erst.regel} onClick={geh(erst)} disabled={!geh(erst)} title={!geh(erst) ? tt("Für diesen Schritt gibt es kein Ziel-Fenster in deinem Menü.") : undefined}>{tt(erst.nurSehen ? "Ansehen" : "Jetzt öffnen")}</ZpAktion>} />
        ) : r.alleWahr ? <ZpLeer titel={tt("Alles erledigt — dein Glied hält.")} anker="zwilling.regelkreis.ruhe" />
          : <ZpLeer neutral titel={tt(r.gelesen ? "Keine Aktion offen." : "Deine Liste wird gelesen …")} text={r.gelesen ? tt("Einige Ziele sind noch nicht gemessen.") : ""} />}
        <div className="zp-raster">
          <ZpAbschnitt titel={tt("Meine Ziele")} zahl={offen ? `${offen} ${tt(offen === 1 ? "Abweichung" : "Abweichungen")}` : null}>
            <ZpListe label={tt("Meine Ziele")}>
              {r.ziele.map((x) => (
                <ZpZeile key={x.id} titel={tt(x.text)} data-ziel={x.id} data-stand={x.stand}
                  rechts={<ZpStatus stand={ZIEL[x.stand]}>{x.stand === "abweichung" ? menge(x) : tt(ZIEL_WORT[x.stand])}</ZpStatus>} />
              ))}
            </ZpListe>
          </ZpAbschnitt>
          {weiter.length ? (
            <ZpAbschnitt titel={tt("Danach")} zahl={tt("nach freigegebenen Stunden")}>
              <ZpListe als="ol" label={tt("Danach")}>
                {weiter.map((a, i) => (
                  <ZpZeile key={a.id} rang={i + 2} titel={`${tt(a.text)}${a.anzahl > 1 ? ` (${a.anzahl})` : ""}`}
                    meta={a.stunden != null ? `${a.geschaetzt ? "≈ " : ""}${zpStunden(a.stunden)} ${STD} ${tt("frei")}${chiffresLageAn() ? tt(ZIEL_FENSTER) : ""}` : `${a.anzahl} ${tt(a.anzahl === 1 ? "Fall" : "Fälle")}${werEntscheidet(a, tt)}`}
                    rechts={a.aktion && a.aktion.view && !geh(a) ? <span className="zp-zeile-meta" data-wer="">{werErledigt(a.regel)}</span> : <ZpAktion art="leise" data-geste="regelkreis-aktion" data-regel={a.regel} onClick={geh(a)} disabled={!geh(a)}>{tt("Öffnen")}</ZpAktion>} />
                ))}
              </ZpListe>
            </ZpAbschnitt>
          ) : null}
        </div>
        {r.geschaetzt ? <ZpFuss>{tt("„≈“ geschätzt: eine Schicht zählt als 8 Std., solange keine gemessenen Stunden vorliegen.")}</ZpFuss> : null}
      </ZpKarte>
    </Zp>
  );
}
import { werEntscheidet } from "../../../lib/nurSehen.js"; import { chiffresLageAn, ZIEL_FENSTER } from "../../../lib/hotfixChiffresLage1215.js";   // REPRISE 15.12 hotfix:chiffres_lage_1215 (L10) — la base des heures libérées
