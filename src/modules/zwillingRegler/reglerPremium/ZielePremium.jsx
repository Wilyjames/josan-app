// ============================================================
//  Z1 · HOTFIX 3 (13.12.2026) — ONGLET « ZIELE » PREMIUM (clé zwilling:regler_premium_1213 ; AUS : l'onglet d'aujourd'hui).
//   ① En tête : l'objectif général et où l'on en est — une phrase et un chiffre fort (part des heures beauftragées sans
//      perte, écart au Soll en heures), la période et l'heure de la mesure.
//   ② La chaîne en un flux continu (KettenZielBand) : Ist vs Soll par maillon, écart en heures, goulot mis en forme.
//      Mesure commune (ketteBerechnen, HF1) ; un maillon non mesuré n'est jamais un 0 % ni un goulot.
//   ③ Les objectifs d'Ablauf triés par écart (le pire d'abord) : Ist, Soll, tendance de 12 semaines, « Was hilft? »
//      (la variante de Frist dont le rejeu gagne le plus) et le lien vers les Stellschrauben. Ceux SANS activité :
//      une seule ligne repliée « 23 Abläufe ohne Schritte in den letzten 4 Wochen », dépliable — jamais une grille vide.
// ============================================================
import { useEffect, useMemo, useState } from "react"; import { lesbarAn, basisText } from "../../../lib/hotfixLesbar1215.js"; import { rahmenText } from "../../../lib/lesbarZahlen1215.js";
import { tt } from "../../../i18n.js";
import { stundenKetteAn } from "../stundenKette.js";
import { useStundenKetteDaten, sollSetzen as echtesSollSetzen } from "../stundenKetteLaden.js"; import { useLeitstandDaten } from "../leitstand/laden.js"; import { leitstandAn } from "../leitstand/schalter.js"; import { einFensterAn } from "../../../lib/einFenster1222.js"; import { sollGemeinsam } from "../quelle/sollGemeinsam1222.js";
import { sollJeGlieder } from "../components/StundenKette.jsx";
import { ketteBerechnen, standText, vorwocheText } from "../kettePremium/wahrheit.js";
import { PremiumStil, Held, Teil, Balken, Marke, Trend, Aufklapper, Leer } from "../premium/leitstandBausteine.jsx";
import { prozent, anteil, std, signiert, STD } from "../premium/zahlen.js";
import { REGLER_CSS } from "./stil.js";
import { farbeAn, ZP_FARBE_TOKENS } from "../farbePremium.js";
import { REGLER_FARBE_CSS } from "./farbeStil.js";
import { Zp } from "../premium/Teile.jsx";
import { ketteZiele, ablaufZiele, gesamtziel, ruhigText } from "./modell.js";
import KettenZielBand from "./KettenZielBand.jsx";
import ZielDetailPremium from "./ZielDetailPremium.jsx";

const berlinHeute = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });
const NICHTS_LESEN = async () => null;   // clé AUS ou banc : aucune lecture de plus
const DETAILS_MAX = 12;   // les objectifs actifs dont on lit la tendance et le levier (les pires d'abord)

/** Le cadre commun : la racine `.zp` du kit D1 (langage partagé avec HF4 et D1), puis `.zpl` (pièces du Leitstand/Regler). */
export function ReglerHuelle({ children, anker }) {
  const farbe = farbeAn();   // Z1 FARBE-R (13.12) : zwilling:farbe_premium_1213 — AUS : ni attribut ni feuille, le rendu d'hier à l'octet
  return <Zp data-regler=""><div className="zpl" data-anker={anker} {...(farbe ? { "data-zp-farbe": "" } : {})}><PremiumStil /><style>{REGLER_CSS}</style>{farbe ? <style>{ZP_FARBE_TOKENS + REGLER_FARBE_CSS}</style> : null}{children}</div></Zp>;
}

function ZielZeile({ z, oeffnen }) {
  const unter = z.gap < 0;
  return (
    <li>
      <button type="button" className="zr-ziel" data-ziel={z.modell} {...(unter ? { "data-unter": "" } : {})} onClick={() => oeffnen(z.modell)}>
        <span className="zr-ziel-name"><b>{z.name}</b><small>{z.anzahl} {tt(z.anzahl === 1 ? "Schritt" : "Schritte")} · {z.spaet} {tt("zu spät")} · {tt("letzte 4 Wochen")}</small></span>
        <Balken basis={100} ist={z.ist} soll={z.soll} istTon={unter ? (z.gap < -10 ? "gefahr" : "warn") : "gut"} label={`${tt("Ist")} ${prozent(z.ist)}, ${tt("Soll")} ${prozent(z.soll)}`} />
        <span className="zr-ziel-zahl"><b>{prozent(z.ist)}</b><small {...(unter ? { "data-ton": "gefahr" } : {})}>{signiert(z.gap, tt("Pkt."))} · {tt("Soll")} {prozent(z.soll)}</small></span>
        <span className="zr-ziel-trend">{z.trend ? <Trend werte={z.trend.werte} delta={z.trend.delta} /> : <span className="zpl-leise">{tt(z.geladen ? "zu wenig Verlauf" : "")}</span>}</span>
        <span className="zr-ziel-hilft">
          <span>{z.hebel ? <><b>{tt("Was hilft?")}</b> {z.hebel.text}</> : unter ? tt("Die Fristen der Schritte ansehen und durchspielen.") : tt("Im Soll — die Fristen halten.")}</span>
          <i>{tt("Stellschrauben")} →</i>
        </span>
      </button>
    </li>
  );
}

/** `details` : bancs (sinon lu par P.ziel pour les objectifs actifs). `kette` : { lesen, heute, setzen } (bancs, scène). */
export default function ZielePremium({ daten, P, melden, neu, zielStart = null, kette = null, details: detailsStart = null }) {
  const [modell, setModell] = useState(zielStart ? zielStart.modell : null);
  const [ruhigAuf, setRuhigAuf] = useState(false);
  const [details, setDetails] = useState(detailsStart || {});
  const heute = (kette && kette.heute) || berlinHeute();
  const an = stundenKetteAn();
  const { daten: kd, neu: kdNeu } = useStundenKetteDaten(heute, kette && kette.lesen ? { lesen: kette.lesen } : {});
  const gemeinsam = einFensterAn() && leitstandAn() && (!kette || !kette.lesen || !!kette.leitstand);   // PLAN 1222 : le Soll du Leitstand (la lecture de « Glieder », partagée)
  const { daten: ls, neu: lsNeu } = useLeitstandDaten(heute, gemeinsam ? { profil: "regler", ...(kette && kette.leitstand ? { lesen: kette.leitstand } : {}) } : { lesen: NICHTS_LESEN });
  const kNeu = gemeinsam ? () => { kdNeu(); lsNeu(); } : kdNeu;
  const km = useMemo(() => (an && kd ? ketteZiele(ketteBerechnen(kd, [], heute), (gemeinsam ? sollGemeinsam(ls, heute) : null) || sollJeGlieder(kd.soll ? kd.soll.soll : [])) : null), [an, kd, heute, gemeinsam, ls]);
  const vorwoche = useMemo(() => (an && kd ? vorwocheText(kd, heute) : null), [an, kd, heute]);   // PLAN 1222 (§ 13.5, fix:ein_fenster_1222) ; AUS : null
  const ziele = useMemo(() => daten.ziele || [], [daten]);
  useEffect(() => {
    if (detailsStart || !P || typeof P.ziel !== "function") return undefined;
    const vorab = ablaufZiele(ziele, {}).aktiv.slice(0, DETAILS_MAX);
    if (!vorab.length) return undefined;
    let lebt = true;
    Promise.all(vorab.map((z) => Promise.resolve(P.ziel(z.modell)).then((r) => [z.modell, r], () => [z.modell, null])))
      .then((e) => { if (lebt) setDetails(Object.fromEntries(e.filter(([, r]) => r && !r.fehler))); });
    return () => { lebt = false; };
  }, [ziele, P, detailsStart]);
  const ab = useMemo(() => ablaufZiele(ziele, details), [ziele, details]);

  if (modell) {
    return (
      <ReglerHuelle anker="zwilling.regler.premium.ziel">
        <ZielDetailPremium modell={modell} P={P} darf={daten.darf_regeln === true} melden={melden} neu={neu} zurueck={() => setModell(null)}
          start={zielStart && zielStart.modell === modell ? zielStart : details[modell] || null} />
      </ReglerHuelle>
    );
  }
  const g = gesamtziel(km, ab);
  const eng = km && km.engpass ? km.ziele.find((z) => z.nr === km.engpass) : null;
  const letzte = km && km.letzte ? km.ziele.find((z) => z.nr === km.letzte) : null;
  const offenG = km ? km.ziele.filter((z) => z.status === "nicht_erfasst") : [];
  const ohneQuelle = km ? km.ziele.filter((z) => z.status === "nicht_gemessen") : [];
  const liste = (a) => { const n = a.map((z) => `„${tt(z.label)}“`); return n.length > 1 ? `${n.slice(0, -1).join(", ")} ${tt("und")} ${n[n.length - 1]}` : n[0]; };
  const chips = [];
  if (km && km.zeitraum) chips.push(<Marke key="z">{tt("Zeitraum")}: {km.zeitraum.text}</Marke>);
  if (kd && kd.stand) chips.push(<Marke key="s" ton="ok">{tt(standText(kd.stand))}</Marke>);

  return (
    <ReglerHuelle anker="zwilling.regler.premium.ziele">
      {g && g.art === "kette" ? (
        <Held auge="Gesamtziel" anker="zwilling.regler.gesamtziel"
          satz={tt("Jede beauftragte Stunde bis zur Bilanz bringen.")}
          text={<>
            {tt("Gemessen bis")} „{tt(letzte.label)}“: {tt("von")} {std(g.basis)} {tt("beauftragt")} {g.luecke > 0 ? <>{tt("sind")} <b>{std(g.luecke)}</b> {tt("verloren gegangen")}</> : tt("ist keine Stunde verloren gegangen")}.
            {eng ? <> {tt("Engpass ist")} „{tt(eng.label)}“ (− {std(eng.verlustH)}).</> : null}
            {offenG.length ? <> {liste(offenG)} {tt(offenG.length === 1 ? "ist noch nicht erfasst" : "sind noch nicht erfasst")}{ohneQuelle.length ? "" : "."}</> : null}
            {ohneQuelle.length ? <>{offenG.length ? "; " : " "}{liste(ohneQuelle)} {tt(ohneQuelle.length === 1 ? "hat noch keine Messquelle." : "haben noch keine Messquelle.")}</> : null}
            {offenG.length || ohneQuelle.length ? <> {tt("Das zählt weder als Verlust noch als Erfolg.")}</> : null}
          </>}
          zahl={anteil(g.zahl)} zahlText={lesbarAn() ? <>{[`${tt("der Stunden ohne Verlust")}, ${tt("bis")} „${tt(g.label)}“`, basisText(g.ohneVerlustH != null ? g.ohneVerlustH : g.basis - (g.luecke || 0), g.basis, km && km.zeitraum ? km.zeitraum.kw : "")].filter(Boolean).join(" · ")}<small data-lesbar="rahmen" style={{ display: "block", maxWidth: "24rem" }}>{rahmenText({ von: km && km.zeitraum ? km.zeitraum.von : null, bis: km && km.zeitraum ? km.zeitraum.bis : null, basis: g.basis, letzte: letzte ? { nr: letzte.nr, label: letzte.label } : null })}</small></> : tt("der Stunden ohne Verlust")}
          zahlFuss={g.deltaH == null ? null : g.deltaH < 0 ? `${signiert(g.deltaH, STD)} ${tt("unter Soll")}` : `${signiert(g.deltaH, STD)} ${tt("über Soll")}`}
          fussTon={g.deltaH == null ? null : g.deltaH < 0 ? "gefahr" : "ok"} chips={chips.length ? chips : null} />
      ) : g && g.art === "ablauf" ? (
        <Held auge="Gesamtziel" anker="zwilling.regler.gesamtziel" satz={tt("Jeder Ablaufschritt in seiner Frist.")}
          text={<>{g.schritte} {tt("Schritte in den letzten 4 Wochen")}, {g.spaet} {tt("zu spät")}. {g.unterSoll ? `${g.unterSoll} ${tt(g.unterSoll === 1 ? "Ablauf liegt unter Soll." : "Abläufe liegen unter Soll.")}` : tt("Alle Abläufe im Soll.")}</>}
          zahl={anteil(g.zahl)} zahlText={tt("fristgerecht")} />
      ) : (
        <Leer ikon="ziel" titel={tt("Noch kein Ziel messbar")} text={tt("Sobald der Wochenplan oder ein Ablauf läuft, erscheint hier das Gesamtziel mit Ist und Soll.")} />
      )}

      {an ? (
        <section className="zpl-karte" aria-label={tt("Kette der Stunde")}>
          <Teil auge="Kette der Stunde" titel={tt("Ist gegen Soll, Glied für Glied")}
            rechts={<p className="zpl-legende" aria-hidden="true"><span><i className="zpl-b-ist" />{tt("Ist")}</span><span><i className="zpl-b-offen" />{tt("noch nicht erfasst")}</span><span><i className="zpl-b-verlust" />{tt("Verlust")}</span><span><i className="zpl-l-soll" />{tt("Soll")}</span></p>} />
          {!kd ? <p className="zpl-leise" role="status">{tt("Die Kette wird gemessen …")}</p>
            : !km ? <Leer ton="fehler" ikon="fehler" role="alert" titel={tt("Der Wochenplan konnte nicht gelesen werden")} text={tt("Keine Zahl wird geschätzt, solange der Plan fehlt.")} aktion={<button type="button" className="zpl-knopf" onClick={kNeu}>{tt("Erneut messen")}</button>} />
              : <KettenZielBand modell={km} darf={!!(kd.soll && kd.soll.darf_regeln === true)} setzen={(kette && kette.setzen) || echtesSollSetzen} neu={kNeu} />}
          {km && vorwoche ? <p className="zpl-leise" data-vorwoche="">{tt(vorwoche)}</p> : null}
          {km ? <p className="zpl-leise">{tt("Ein Glied antippen: was hilft, wo man es erledigt, und das Soll mit seiner Herkunft.")}</p> : null}
        </section>
      ) : null}

      <section className="zpl-karte" aria-label={tt("Abläufe")} data-anker="zwilling.regler.ablaeufe">
        <Teil auge="Abläufe" titel={tt("Schritte in ihrer Frist — die größte Lücke zuerst")}
          rechts={ab.aktiv.length ? <Marke ton={ab.unterSoll ? "gefahr-leise" : "ok"}>{ab.unterSoll ? `${ab.unterSoll} ${tt("unter Soll")}` : tt("alle im Soll")}</Marke> : null} />
        {ab.aktiv.length ? <ul className="zr-ziele">{ab.aktiv.map((z) => <ZielZeile key={z.modell} z={z} oeffnen={setModell} />)}</ul>
          : ziele.length ? <Leer ikon="leer" titel={tt("In den letzten 4 Wochen lief kein Ablaufschritt")} text={tt("Sobald ein Schritt erledigt wird, erscheint sein Ablauf hier mit Ist, Soll und dem besten Hebel.")} />
            : <Leer ikon="leer" titel={tt("Noch kein Ablauf-Modell")} text={tt("Sobald ein Ablauf läuft, erscheint hier sein Ziel.")} />}
        {ab.ruhig.length ? (
          <Aufklapper offen={ruhigAuf} setzen={setRuhigAuf} anker="zwilling.regler.ablaeufe.ruhig" titel={tt(ruhigText(ab.ruhig.length))}
            unter={ab.ruhig.slice(0, 4).map((z) => z.name).join(" · ") + (ab.ruhig.length > 4 ? " …" : "")}>
            <ul className="zpl-wolke" aria-label={tt("Abläufe ohne Schritte")}>
              {ab.ruhig.map((z) => <li key={z.modell}><button type="button" data-ziel={z.modell} title={z.name} onClick={() => setModell(z.modell)}>{z.name}</button></li>)}
            </ul>
          </Aufklapper>
        ) : null}
      </section>
    </ReglerHuelle>
  );
}
