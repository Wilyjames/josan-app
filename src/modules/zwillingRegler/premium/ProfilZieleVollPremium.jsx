// ============================================================
//  Z1 · D1 (13.12.2026) — « MEIN REGELKREIS » COMPLET (leitstand/ProfilZieleVoll.jsx) EN PREMIUM
//  (clé zwilling:premium_ueberall_1213, avec zwilling:leitstand_voll_1213). Même `r` (profilZieleVoll), mêmes gestes.
//  Le même langage que RegelkreisPremium (accueil) : un chiffre fort (ce qui est en retard à son maillon), la chaîne
//  avec SES maillons, l'action principale évidente, puis deux colonnes (objectifs avec leur seuil | la suite et les
//  leviers) ; sur grand écran (≥ 1500 px de carte) une troisième colonne pour les leviers.
//  Non lu = « nicht gemessen », jamais 0.
// ============================================================
import { tt } from "../../../i18n.js"; import { werErledigt } from "../../../lib/werErledigt.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import { gliedText, GLIEDER } from "../etape4/profilRegelkreis.js";
import { ordnungGrund } from "../leitstand/ordnungRegel1220.js"; import { schalterAn as schalterAnOrdnung } from "../../../lib/schalterKarte.js";   // lot 9 n°105 (concept:v2_ordnung_regel_1220, AUS : jamais appelé)
const grundOrdnung = (a) => { if (!a || !a.ordnung) return ""; let rot = false; try { rot = schalterAnOrdnung("fix:v2_rot_datum_1220") === true; } catch { rot = false; } const g = ordnungGrund(a.ordnung, { rotDatum: rot }); return g ? ` · ${tt(g.text)}` : ""; };
import { Zp, ZpKarte, ZpKopf, ZpKette, ZpStatus, ZpErst, ZpAktion, ZpListe, ZpZeile, ZpAbschnitt, ZpLeer, ZpFuss, ZpChips, ZpChip } from "./Teile.jsx";
import { zpStunden } from "./zahl.js"; import { STD } from "./zahlen.js"; import { hebelKlickAn, hebelZiel, hebelGeh, HEBEL_OHNE_MENUE } from "./hebelKlick.js";
import { ruheText } from "../messung/ziele.js";   // MESURE (13.12) : seulement quand r.messung (clé zwilling:messung_alles_1213)

const ZIEL = { erreicht: "ok", abweichung: "gefahr", nicht_gemessen: "ungemessen", nicht_messbar: "offen" };
const ZIEL_WORT = { erreicht: "erreicht", nicht_gemessen: "noch ohne Zahl", nicht_messbar: "noch nicht messbar" };
const ungefaehr = (art) => (art === "geschaetzt" ? "≈ " : "");
const menge = (x) => (x.stunden != null ? `${ungefaehr(x.stundenArt)}${zpStunden(x.stunden)} ${STD}` : `${x.spaet} ${tt(x.spaet === 1 ? "Fall" : "Fälle")}`);
const OHNE_ZIEL = "Für diesen Schritt gibt es kein Ziel-Fenster in deinem Menü.";

/** r : profilZieleVoll(...) ; meta(x) : la ligne « Frist … » d'hier ; geh(a, i) : le geste (ou undefined). */
export default function ProfilZieleVollPremium({ drole, r, meta, geh, gesten = null }) {
  const offen = r.ziele.filter((x) => x.stand === "abweichung").length;
  const held = !r.gelesen ? { wert: null }
    : r.stunden == null && !offen ? (chiffres1216An() && r.ziele.some((x) => x.stand === "nicht_gemessen") ? { wert: "—", einheit: "", label: tt("nicht gemessen"), ton: undefined } : { wert: "0", einheit: chiffres1216An() ? STD : "h", label: tt("nichts überfällig"), ton: "ok" })   /* FIX-CHIFFRES 16.12 G5 (hotfix:chiffres_1216) : un objectif non mesuré n'est pas « 0 — nichts überfällig » ; « Std. » ; AUS : comme hier */
    : r.stunden != null ? { wert: zpStunden(r.stunden), einheit: chiffres1216An() ? STD : "h", ungefaehr: r.stundenArt === "geschaetzt", ton: r.stunden > 0 ? "gefahr" : "ok",
      label: `${tt("überfällig an deinem Glied")}${r.stundenArt === "plan" ? ` · ${tt("aus dem Plan")}` : r.stundenArt === "geschaetzt" ? ` · ${tt("geschätzt")}` : ""}` }
    : { wert: String(offen), label: tt(offen === 1 ? "Ziel mit Abweichung" : "Ziele mit Abweichung"), ton: "warn" };
  const eigen = new Set(r.glieder || []);
  const kette = eigen.size ? Object.entries(GLIEDER).map(([key, g]) => ({ id: key, nr: g.nr, name: tt(g.name), ich: eigen.has(key),
    stand: !eigen.has(key) ? "offen" : !r.gelesen ? "ungemessen" : offen ? (r.stunden != null && r.stunden > 0 ? "gefahr" : "warn") : "ok" })) : null;
  const [erst, ...weiter] = r.aktionen;
  const gew = r.gewicht && r.gewicht.gewicht > 0 ? r.gewicht : null;
  const ohne = (a, i) => (!geh(a, i) ? tt(OHNE_ZIEL) : undefined);
  return (
    <Zp anker="zwilling.regelkreis" data-voll="" data-profil={drole}>
      <ZpKarte held ton={r.gelesen && offen ? "gefahr" : r.alleWahr ? "ok" : undefined} labelledby="zp-pzv-titel">
        <ZpKopf marke={`${tt("Mein Regelkreis")} · ${tt(DROLE_LABEL[drole] || drole)}`} titel={tt(r.rolle)} id="zp-pzv-titel" zahl={{ ...held, anker: "zwilling.regelkreis.last" }} />
        {kette ? <ZpKette glieder={kette} label={tt("Kette der Stunde — dein Glied")} legende={`${tt("Dein Glied")}: ${tt(gliedText(r))}`} /> : null}
        <ZpChips label={tt("Dein Platz im Regelkreis")}>
          {!kette ? <ZpChip ton="akzent">{tt(gliedText(r))}</ZpChip> : null}
          {gew ? <ZpChip ton="akzent" data-anker="zwilling.regelkreis.gewicht">{tt("Gewicht im Gesamtziel")}: {eineQuelleAn() ? anteil(gew.gewicht) : `${Math.round(gew.gewicht * 100)} %`}{gew.geschaetzt ? ` (${tt("geschätzt")})` : ""}</ZpChip> : null}
          {gew && gew.soll_h > 0 ? <ZpChip>{tt("Soll aus dem Gesamtziel")}: {zpStunden(gew.soll_h)} {STD}</ZpChip> : null}
        </ZpChips>
        {erst ? (
          <ZpErst ueber={erst.nurSehen ? "Zur Kenntnis" : undefined} titel={`${tt(erst.text)}${erst.anzahl > 1 ? ` (${erst.anzahl})` : ""}`} anker="zwilling.regelkreis.zuerst"
            grund={`${erst.wo ? `${erst.wo} · ` : ""}${erst.stunden != null ? `${ungefaehr(erst.stundenArt)}${zpStunden(erst.stunden)} ${STD} ${tt("hängen daran")}${chiffresLageAn() ? tt(ZIEL_FENSTER) : ""}` : `${erst.anzahl} ${tt(erst.anzahl === 1 ? "Fall" : "Fälle")}`}${erst.nurSehen ? werEntscheidet(erst, tt) : grundOrdnung(erst)}`}
            knopf={erst.aktion && erst.aktion.view && !geh(erst, 0) ? <span className="zp-zeile-meta" data-wer="">{werErledigt(erst.regel)}</span> : <ZpAktion data-geste="regelkreis-aktion" data-regel={erst.regel} onClick={geh(erst, 0)} disabled={!geh(erst, 0)} title={ohne(erst, 0)}>{tt(erst.nurSehen ? "Ansehen" : "Jetzt öffnen")}</ZpAktion>} />
        ) : r.alleWahr ? <ZpLeer titel={tt("Alles erledigt — dein Glied hält.")} anker="zwilling.regelkreis.ruhe" />
          : <ZpLeer neutral titel={tt(r.gelesen ? "Keine Aktion offen." : "Deine Liste wird gelesen …")} text={r.gelesen ? tt(r.messung ? ruheText(r) : "Einige Ziele sind noch nicht gemessen.") : ""} />}
        <div className="zp-raster" data-drei="">
          <ZpAbschnitt titel={tt("Meine Ziele")} zahl={offen ? `${offen} ${tt(offen === 1 ? "Abweichung" : "Abweichungen")}` : null}>
            <ZpListe label={tt("Meine Ziele")}>
              {r.ziele.map((x) => (
                <ZpZeile key={x.id} titel={tt(x.text)} meta={meta(x)} data-ziel={x.id} data-stand={x.stand}
                  rechts={<ZpStatus stand={ZIEL[x.stand]}>{x.stand === "abweichung" ? menge(x) : tt(ZIEL_WORT[x.stand])}</ZpStatus>} mehr={gesten ? gesten(x) : null} />
              ))}
            </ZpListe>
          </ZpAbschnitt>
          <ZpAbschnitt titel={tt("Danach")} zahl={tt(r.ordnungRegel ? (r.messung ? "nach Dringlichkeit, dann nach Stunden" : "nach Stunden, die daran hängen") : "nach Stunden, die daran hängen")}>
            {r.ordnungRegel ? <p className="zp-zeile-meta" data-ordnung-regel="">{tt(r.ordnungRegel)}</p> : null}
            {weiter.length ? (
              <ZpListe als="ol" label={tt("Danach")}>
                {weiter.map((a, i) => (
                  <ZpZeile key={a.id} rang={i + 2} titel={`${tt(a.text)}${a.anzahl > 1 ? ` (${a.anzahl})` : ""}`}
                    meta={`${a.wo ? `${a.wo} · ` : ""}${a.stunden != null ? `${ungefaehr(a.stundenArt)}${zpStunden(a.stunden)} ${STD} ${tt("hängen daran")}${chiffresLageAn() ? tt(ZIEL_FENSTER) : ""}` : `${a.anzahl} ${tt(a.anzahl === 1 ? "Fall" : "Fälle")}`}${a.nurSehen ? werEntscheidet(a, tt) : grundOrdnung(a)}`}
                    rechts={a.aktion && a.aktion.view && !geh(a, i + 1) ? <span className="zp-zeile-meta" data-wer="">{werErledigt(a.regel)}</span> : <ZpAktion art="leise" data-geste="regelkreis-aktion" data-regel={a.regel} onClick={geh(a, i + 1)} disabled={!geh(a, i + 1)} title={ohne(a, i + 1)}>{tt("Öffnen")}</ZpAktion>} />
                ))}
              </ZpListe>
            ) : <ZpLeer neutral titel={tt(erst ? "Danach nichts weiter offen." : r.gelesen ? "Nichts weiter offen." : "Noch nicht gelesen.")} />}
          </ZpAbschnitt>
          <ZpAbschnitt titel={tt("Deine Hebel")} anker="zwilling.regelkreis.hebel">
            <ZpChips label={tt("Deine Hebel")}>
              {r.hebel.map((x) => { const z = hebelKlickAn() ? hebelZiel(x.katalog, drole) : null; return z ? <ZpAktion key={x.text} art="leise" data-geste="hebel-oeffnen" data-view={z.view} data-katalog={x.katalog} onClick={hebelGeh(x, drole, geh)} disabled={!z.darf} title={z.darf ? `${tt("Öffnen")}: ${tt(x.text)}` : tt(HEBEL_OHNE_MENUE)}>{tt(x.text)}</ZpAktion> : <ZpChip key={x.text} data-katalog={x.katalog || ""} {...(x.katalog ? {} : { "data-ohne": "" })} title={x.katalog ? `${tt("Katalog")} ${x.katalog}` : tt("Im Katalog ohne eigene Zeile")}>{tt(x.text)}</ZpChip>; })}
            </ZpChips>
          </ZpAbschnitt>
        </div>
        {r.stundenArt === "geschaetzt" ? <ZpFuss>{tt("„geschätzt“: ein Fall ohne Schicht im Plan zählt als 8 Std.")}</ZpFuss> : null}
      </ZpKarte>
    </Zp>
  );
}
import { werEntscheidet } from "../../../lib/nurSehen.js"; import { chiffresLageAn, ZIEL_FENSTER } from "../../../lib/hotfixChiffresLage1215.js"; import { chiffres1216An } from "../../../lib/hotfixChiffres1216.js"; import { eineQuelleAn } from "../quelle/zahlenQuelle1216.js"; import { anteil } from "./zahlen.js";   // REPRISE 15.12 hotfix:chiffres_lage_1215 (L10) — la base des heures libérées
