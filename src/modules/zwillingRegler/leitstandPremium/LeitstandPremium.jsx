// ============================================================
//  Z1 · Leitstand ULTRA PREMIUM (13.12.2026) — clé zwilling:leitstand_premium_1213 (AUS : le Leitstand de fix2, à l'octet).
//  Même lecture, mêmes calculs, mêmes gestes (Soll d'un maillon, options d'une exception, historique d'autonomie) ; un
//  autre écran, dans le kit commun (<Zp>, ZpStatus, ZpAktion) et les pièces du Regler premium (héros, chiffres, barres) :
//   ① le héros : la part des heures beauftragées qui atteignent la Bilanz, le goulot et ce qu'il coûte, la période
//      (Vorwoche · Diese Woche · Nächste Woche) et la fraîcheur de la mesure ;
//   ② quatre chiffres : Lücke, Engpass, Bedingungen, Ausnahmen ;
//   ③ la chaîne en flux : 7 maillons, Ist contre la base, perte entre maillons, Soll ; un clic ouvre les pertes par
//      projet / profil / cause et le Soll (origine, atteignable, gestes de la Leitung) ;
//   ④ les exceptions par heures : profils, âge du plus ancien cas, une action principale et une ou deux autres ;
//   ⑤ le poids de chaque profil et les huit conditions.
//  Sur l'écran large (2560 × 1080, 1920 × 1080) : trois colonnes, l'essentiel tient dans 1080 px. 390 : une colonne.
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import { SOLL_QUELLEN, sollJeGlied, frische, frischeText } from "../stundenKette.js";
import { REGEL_ANKER } from "../anker.js"; import GliedHerkunft from "../leitstand/GliedHerkunft.jsx"; import { parcoursAn } from "../../../lib/parcours1222.js";   // V2 §4.2 [T11] concept:v2_parcours_1222 (AUS : rien)
import { verlusteJeGlied } from "../leitstand/kette.js"; import { ProjektFaden, fadenPremiumAn } from "../conceptReste/FadenPremium.jsx";
import { ZEITRAEUME } from "../leitstand/ausnahmen.js"; import WocheNachspielen from "../q2/WocheNachspielen.jsx"; import { useZeitraumLage } from "./zeitraumLage.js"; import WochenWahl from "./WochenWahl.jsx"; import { freiZeitraum } from "../q2/wocheNachspielen.js"; import { q2An } from "../q2/schalter.js"; import { hauptursache, hauptursacheText } from "../q2/hauptursache.js"; import { sollDatum, sollDatumText } from "../q2/sollDatum.js";   // Z1 Q2 ligne 80 (AUS : rien) · Z1 Q2 ligne 63 (AUS : rien)
import { leitstandPorten, refusText } from "../leitstand/laden.js";
import { PremiumStil, Held, Kennzahl, Teil, Balken, Marke, Filter, Leer, Skelett } from "../premium/leitstandBausteine.jsx";
import { Zp, ZpStatus, ZpAktion } from "../premium/Teile.jsx";
import { NF, std, anteil } from "../premium/zahlen.js"; import { leerSatz, QUELLE } from "../../../lib/planUngelesen.js";
import { hotfixAnzeigeAn, satzEnde, zrHotfix, zeitraumHotfix, vorwocheZu, vorwocheSatz } from "../../../lib/hotfixAnzeige1214.js"; import { LEITSTAND_CSS } from "./stil.js";   // HOTFIX 14.12 ④
import { leitstandRechnen, heldSatz } from "./modell.js";
import { q6An } from "../q6/schalter.js"; import { lesbarAn, basisText, kwText, beauftragtQuelle } from "../../../lib/hotfixLesbar1215.js"; import { gewichtBasis } from "./lesbarHf1215.js"; import EntlastenFalte from "../../../components/EntlastenFalte.jsx"; import { leitstandDetailKurz } from "../../../lib/hotfixEntlasten1215.js"; import { lageRahmen } from "../../../lib/lesbarZahlen1215.js";   // HOTFIX 15.12 hotfix:lesbar_1215 (AUS : rien)
import { faktenPrognose } from "../q6/prognose.js"; import { leitstandSchnellAn } from "../leitstand/schnell.js"; /* HOTFIX 14.12 hotfix:leitstand_schnell_1214 (AUS : rien) */
import { FaktenPrognoseKarte } from "../q6/FaktenPrognose.jsx";
import { BilanzSchluss } from "../q1Konzept/BilanzSchluss.jsx";   // Q1 #33
import { Zeitregler } from "../q6/Zeitregler.jsx";
import { zeitraumSatz } from "../q6/zeitraum.js";
import { ErsatzOptionenKarte } from "../q6/ErsatzOptionen.jsx";
import { FaktenVorausblickKarte } from "../q6/FaktenVorausblick.jsx";

const profilName = (p) => tt(DROLE_LABEL[p] || p);
const gueltig = (s) => { const n = Number(String(s || "").replace(",", ".")); return s !== "" && Number.isFinite(n) && n >= 0 && n <= 100; };

function Huelle({ children }) {
  return (
    <section className="tb-modul zls" data-design="ja" data-anker="zwilling.leitstand" aria-label={tt("Leitstand")}>
      <Zp data-leitstand=""><div className="zpl" data-anker="zwilling.leitstand.premium"><PremiumStil /><style>{LEITSTAND_CSS}</style>{hfTexteAn() ? <style>{KACHEL_CSS}</style> : null}{children}</div></Zp>
    </section>
  );
}

function GliedDetail({ g, s, basis, verl, darf, P, neu, hist = [], faelle = null, heute = "", onGehZu = null }) {
  const [entwurf, setEntwurf] = useState("");
  const [laeuft, setLaeuft] = useState(false);
  const [meldung, setMeldung] = useState(null);
  const geste = async (art, wert) => {
    setLaeuft(true); setMeldung(null);
    try {
      const x = await P.sollSetzen({ ziel: `glied:${g.nr}`, geste: art, wert, einheit: wert == null ? null : "anteil", abgeleitet: s ? { wert: s.wert, quelle: s.quelle } : null });
      if (x && x.fehler) setMeldung({ fehler: true, text: tt(refusText(x)) });
      else { setMeldung({ fehler: false, text: tt(art === "zuruecksetzen" ? "Wieder der abgeleitete Wert." : "Soll gespeichert.") }); setEntwurf(""); neu(); }
    } finally { setLaeuft(false); }
  };
  const quelle = s ? (SOLL_QUELLEN.find((q) => q.key === s.quelle) || { label: s.quelle }).label : null;
  const spalte = (titel, liste, leer) => (
    <div className="zls-spalte">
      <b>{tt(titel)}</b>
      {liste && liste.length ? <ul>{liste.map((x) => [<li key={x.k}><span>{x.t}</span><b>{pw("− ")}{std(x.h)}</b></li>, x.mehr ? <li key={`${x.k}:faden`}>{x.mehr}</li> : null])}</ul> : <p className="zpl-leise">{tt(leer)}</p>}
    </div>
  );
  return (
    <div className="zls-detail" data-anker="zwilling.leitstand.detail" data-glied={g.key}>
      {!g.gemessen ? <p className="zpl-leise">{tt((gliedKlar(g, std) || {}).satz || "Für diesen Schritt gibt es in diesem Zeitraum noch keine Stunden.")}</p> : null}
      {g.gemessen && g.nr > 1 ? (
        <div className="zls-drei">
          {spalte(pw("Verlust je Projekt"), (g.jeProjekt || []).slice(0, 5).map((p) => ({ k: p.projekt, t: p.projekt, h: p.verlust, ...(fadenPremiumAn() ? { mehr: <ProjektFaden projekt={p.projekt} faelle={faelle} heute={heute} onGehZu={onGehZu} /> } : {}) })), pw("Kein Verlust an diesem Glied."))}
          {spalte(pw("Verlust je Profil"), verl ? verl.jeProfil.slice(0, 5).map((p) => ({ k: p.profil, t: profilName(p.profil), h: p.stunden })) : null, verl ? pw("Kein Verlust an diesem Glied.") : "Keine Zuordnung je Schicht.")}
          {spalte(pw("Verlust je Ursache"), verl ? verl.jeRegel.slice(0, 5).map((x) => ({ k: x.regel, t: tt(x.text), h: x.stunden })) : null, verl ? pw("Kein Verlust an diesem Glied.") : "Keine Zuordnung je Schicht.")}
        </div>
      ) : null}
      {g.nr === 1 ? <p className="zpl-leise">{tt("Das Soll der beauftragten Stunden kommt aus dem Vertrag (LV-Hülle des Projekts), sonst aus dem Plan.")}</p> : null}
      {s && g.nr > 1 ? (
        <div className="zls-soll">
          <div className="zls-soll-text">
            <b>{tt("Soll")} {anteil(s.wert)}{basis != null ? ` · ${std(sollJeGlied(basis, s.wert))}` : ""}</b>
            <small>{tt(quelle)}{q2An() ? <span data-zwilling="zwilling.leitstand.soll-datum"> · {sollDatumText(sollDatum(s, { zeilen: hist, nr: g.nr }), tt)}</span> : null}{s.erreichbar != null ? ` · ${tt("erreichbar")} ${anteil(s.erreichbar)}${s.wochen >= 2 && s.wochen < 4 ? ` (${tt("aus")} ${s.wochen} ${tt("Wochen")})` : ""}` : ` · ${tt("erreichbar: noch zu wenig Verlauf")}`}</small>
            {s.nieErreicht ? <Marke ton="warn">{tt(s.wochen >= 2 && s.wochen < 8 ? `In den letzten ${s.wochen} Wochen nie erreicht` : "In den letzten Wochen nie erreicht")}</Marke> : null}{q2An() && s.nieErreicht ? <small data-zwilling="zwilling.leitstand.hauptursache">{hauptursacheText(hauptursache(s, verl), { fmt: std, tt })}</small> : null}
            {s.vorschlag != null ? <Marke ton="ok">{tt(`${["", "", "Zwei", "Drei"][s.gehaltenWochen] || "Vier"} Wochen gehalten — enger möglich`)}: {anteil(s.vorschlag)}</Marke> : null}
          </div>
          {darf ? (
            <div className="zls-soll-gesten">
              {s.vorschlag != null ? <button type="button" className="zpl-knopf" data-geste="soll-enger" title={!s.messbar ? tt("Dieses Glied wird noch nicht gemessen.") : undefined} disabled={laeuft || !s.messbar} onClick={() => geste("ersetzen", s.vorschlag)}>{tt("Vorschlag übernehmen")}</button> : null}
              {s.quelle !== "leitung"
                ? <button type="button" className="zpl-knopf" data-geste="soll-bestaetigen" title={!s.messbar ? tt("Dieses Glied wird noch nicht gemessen.") : undefined} disabled={laeuft || !s.messbar} onClick={() => geste("bestaetigen", s.wert)}>{tt("Übernehmen")}</button>
                : <button type="button" className="zpl-knopf" data-geste="soll-zuruecksetzen" disabled={laeuft} onClick={() => geste("zuruecksetzen", null)}>{tt("Abgeleiteten Wert nehmen")}</button>}
              <span className="zls-feld"><input type="text" inputMode="decimal" value={entwurf} aria-label={tt("Neues Soll in Prozent")} placeholder={NF.format(s.wert * 100)} onChange={(e) => setEntwurf(e.target.value.replace(/[^0-9.,]/g, ""))} />%</span>
              <button type="button" className="zpl-knopf" data-haupt="" data-geste="soll-ersetzen" title={!s.messbar ? tt("Dieses Glied wird noch nicht gemessen.") : !gueltig(entwurf) ? tt("Bitte einen Wert zwischen 0 und 100 % eingeben.") : undefined} disabled={laeuft || !gueltig(entwurf) || !s.messbar} onClick={() => geste("ersetzen", Number(entwurf.replace(",", ".")) / 100)}>{tt("Soll setzen")}</button>
            </div>
          ) : null}
          {darf && !s.messbar ? <p className="zpl-leise">{tt("Ein Soll lässt sich setzen, sobald hier die ersten Stunden stehen.")}</p> : null}
          {meldung ? <p className="zpl-leise" role={meldung.fehler ? "alert" : "status"} {...(meldung.fehler ? { "data-ton": "fehler" } : {})}>{meldung.text}</p> : null}
        </div>
      ) : null}
    </div>
  );
}

/** La vue pure (bancs, scène) — mêmes props que LeitstandAnsicht. */
export function LeitstandPremiumAnsicht({ daten, faelle = [], heute, jetzt = new Date(), darf = false, porten = null, neu = () => {}, onGehZu = null, zeitraumStart = "woche", offenStart = null, teil = null, zuerst = null }) {
  const P = useMemo(() => porten || leitstandPorten(), [porten]);
  const [zeitraum, setZeitraum] = useZeitraumLage(teil, () => zeitraumHotfix(zeitraumStart, heute));
  const [offen, setOffen] = useState(offenStart);
  const r = useMemo(() => leitstandRechnen(daten, faelle, heute, zeitraum), [daten, faelle, heute, zeitraum]); const schnell = leitstandSchnellAn(); const rWoche = zeitraum === "woche" ? r : null; const fpMemo = useMemo(() => (schnell && daten && q6An() ? faktenPrognose(daten, faelle, heute, rWoche) : null), [schnell, daten, faelle, heute, rWoche]);
  if (!daten) return <Huelle>{zuerst ? <KetteZuerst da={zuerst} heute={heute} zeitraumStart={zeitraumStart} sonst={<Skelett zeilen={5} />} /> : <Skelett zeilen={5} />}</Huelle>;
  if (!r) return <Huelle><Leer ton="fehler" ikon="fehler" role="alert" titel={tt("Der Wochenplan ist nicht gelesen")} text={tt("Keine Zahl wird geschätzt, solange der Plan fehlt.")} aktion={<button type="button" className="zpl-knopf" onClick={neu}>{tt("Erneut lesen")}</button>} /></Huelle>;

  const { kette, bed, soll, aus, gewichte, kacheln, einsaetze, gemessen } = r;
  const h = heldSatz(r); const ph = pruefenAn() ? heldPruefen(kette, { kw: kwText(r.fenster ? r.fenster.montag : null) }) : null;
  const basis = h.basis;
  const f = frische(daten.stand, jetzt);
  const ZR = vorwocheZu(zeitraum, heute) ? { satz: vorwocheSatz(heute) } : q6An() ? { satz: zeitraumSatz(zeitraum, ZEITRAEUME) } : zrHotfix(ZEITRAEUME.find((z) => z.key === zeitraum) || freiZeitraum(zeitraum, heute) || ZEITRAEUME[1]);
  const option = (a, o, i) => {
    const anker = REGEL_ANKER[a.regel];
    if (anker && a.erste && a.erste.id != null && autonomieKlickMelden()) { try { P.autonomieMelden(anker.id, String(a.erste.id), i === 0 ? "ausgefuehrt" : "korrigiert"); } catch { /* la mesure n'empêche jamais le geste */ } }
    if (onGehZu) onGehZu({ view: o.view, anker: o.anker || null });
  };
  const gewListe = Object.entries(gewichte).map(([p, g]) => ({ p, ...g })).filter((g) => g.gewicht > 0).sort((a, b) => b.gewicht - a.gewicht);
  const bedOffen = bed.filter((b) => b.faelle > 0);
  const schonOben = teil === "rest" /* la Kette, ses tuiles et le choix de la semaine sont en haut de la Lage ; les deux morceaux montrent la même semaine (zeitraumLage.js) */; const bedRuhig = bed.filter((b) => !b.faelle); const kopf = ketteKopfAn(); const gliedAuf = (g) => { const s = soll[g.nr]; return <><GliedDetail g={g} s={s} basis={basis} verl={verlusteJeGlied(g.nr, einsaetze, faelle, gemessen)} darf={darf} P={P} neu={neu} hist={daten && daten.historie ? daten.historie.zeilen : []} faelle={faelle} heute={heute} onGehZu={onGehZu} />{leitstandResteAn() ? <PremiumDrill g={g} daten={daten} faelle={faelle} heute={heute} von={r.fenster ? r.fenster.montag : ""} wahr={!!daten.wahr} jetzt={jetzt} onGehZu={onGehZu} /> : null}{ketteImLeitstandAn() ? <KetteImLeitstand g={g} daten={daten} faelle={faelle} heute={heute} einsaetze={einsaetze} gemessen={gemessen} /> : null}</>; };   /* hotfix:kette_kopf_1215 : le détail d'un maillon ouvert, le même en tête et dans la colonne */

  return (
    <Huelle>
      {teil === "oben" ? null : <><Held auge={`${tt("Leitstand")} · ${tt("Gesamter Regelkreis")}`} anker="zwilling.leitstand.held"
        satz={ph ? ph.satz : h.art === "engpass" && h.unterSoll != null ? <>„{tt(h.eng.label)}“ {tt("liegt am weitesten unter seinem Soll")}: {"\u2212\u00a0"}{hotfixAnzeigeAn() ? satzEnde(std(h.unterSoll)) : <>{std(h.unterSoll)}.</>}</>
          : h.art === "engpass" ? <>„{tt(h.eng.label)}“ {tt("verliert die meisten Stunden")}: − {hotfixAnzeigeAn() ? satzEnde(std(h.eng.verlust)) : <>{std(h.eng.verlust)}.</>}</>
          : h.art === "ok" && h.nachSoll ? tt("Kein Glied liegt unter seinem Soll.")
          : h.art === "ok" ? tt("Die Kette hält: keine Stunde geht verloren.")
            : h.art === "offen" ? tt("Bisher kein Verlust festgestellt — ein Teil ist noch nicht erfasst.") : tt(leerSatz("Noch keine Schicht ist zu Ende.", QUELLE.plan))}
        text={ph ? <>{tt(ZR.satz)} {ph.text}{chiffresLageAn() ? tt(ohneUhrzeitSatz(r.ohneUhrzeit)) : null}</> : <>{tt(ZR.satz)} {chiffresLageAn() && r.ohneUhrzeit ? <>{tt(ohneUhrzeitSatz(r.ohneUhrzeit).trim())} </> : null}{basis != null ? <>{tt("Von")} <b>{std(basis)}</b> {tt("beauftragt")} {h.luecke > 0 ? <>{tt("erreichen")} <b>{std(h.luecke)}</b> {tt("das Ende der Kette nicht")}{h.offen > 0 ? <>; <b>{std(h.offen)}</b> {tt("sind noch nicht erfasst")}</> : null}.</> : h.offen > 0 ? <>{tt("sind")} <b>{std(h.offen)}</b> {tt("noch nicht erfasst — sie zählen weder als Verlust noch als angekommen.")}</> : tt("erreichen alle das Ende der Kette.")}</> : null}</>}
        zahl={ph ? ph.zahl : h.anteil == null ? null : anteil(h.anteil)} zahlText={ph ? ph.zahlText : h.offen > 0 ? tt("nachgewiesen am Ende der Kette") : tt("bis zum Ende der Kette")}
        zahlFuss={ph ? [ph.fuss, `${tt("Stand")} ${tt(frischeText(f))}`].join(" · ") : lesbarAn() && h.anteil != null ? <>{[basisText(h.anteil * basis, basis, kwText(r.fenster ? r.fenster.montag : null)), `${tt("Stand")} ${tt(frischeText(f))}`].filter(Boolean).join(" · ")}{lageRahmen(r, basis) ? <small data-lesbar="rahmen" style={{ display: "block", maxWidth: "24rem" }}>{lageRahmen(r, basis)}</small> : null}</> : `${tt("Stand")} ${tt(frischeText(f))}`} fussTon={f.stufe === "veraltet" ? "gefahr" : null}
        chips={teil ? null : q6An() ? <Zeitregler wert={zeitraum} heute={heute} zu={vorwocheZu(zeitraum, heute)} setzen={(k) => { setZeitraum(k); setOffen(null); }} />   /* Q6 15.6 : le curseur libre */
          : <Filter label="Zeitraum" wert={zeitraum} setzen={(k) => { setZeitraum(k); setOffen(null); }} optionen={ZEITRAEUME.map((z) => [z.key, z.label])} />} />{teil ? null : <WocheNachspielen zeitraum={zeitraum} heute={heute} daten={daten} kette={kette} zu={vorwocheZu(zeitraum, heute)} waehlen={(k) => { setZeitraum(k); setOffen(null); }} />}</>}{teil === "oben" ? <WochenWahl zeitraum={zeitraum} heute={heute} daten={daten} kette={kette} setzen={(k) => { setZeitraum(k); setOffen(null); }} /> : null}{kopf && !schonOben ? <KetteKopf kette={kette} soll={soll} basis={basis} offen={offen} setOffen={setOffen} detail={gliedAuf} leer={r.leer} ganz={r.ganz} onGehZu={onGehZu} /> : null}

      {schonOben ? null : <ul className="zpl-zahlen zls-kacheln" aria-label={tt("Zustand")}>
        {kacheln.filter((k) => !(r.leer && k.wert == null)).map((k) => hfTexteAn() ? <Kennzahl key={k.key} anker={k.key} {...(teil ? kachelGeste(kachelWorte(k)) : kachelWorte(k))} ton={k.wert == null && hotfixAnzeigeAn() ? null : k.ton === "gefahr" ? "gefahr" : k.ton === "ok" ? "ok" : null} ziel={kachelZiel(k, { kette, aus, bedOffen, onGehZu, oeffnen: setOffen })} /> : <Kennzahl key={k.key} anker={k.key} label={k.titel} ton={k.wert == null && hotfixAnzeigeAn() ? null : k.ton === "gefahr" ? "gefahr" : k.ton === "ok" ? "ok" : null}
          wert={k.wert == null ? (hotfixAnzeigeAn() ? "—" : tt("nicht gemessen")) : k.einheit ? std(k.wert) : tt(k.wert)} fuss={tt(k.wert == null && hotfixAnzeigeAn() ? "nicht gemessen" : k.unter)} />)}
      </ul>}{teil === "oben" ? null : <EntlastenFalte id="leitstand.detail" titel={tt("Leitstand im Detail")} kurz={leitstandDetailKurz({ ausnahmen: aus.length, blockaden: bedOffen.length, woche: kwText(r.fenster ? r.fenster.montag : null) })}>{/* hotfix:entlasten_1215 : sous la Kette et les tuiles, le reste replié sur une ligne (AUS : rien) */}

      {r.bilanz ? <BilanzSchluss bilanz={r.bilanz} onGehZu={onGehZu} /> : null}{/* Q1 #33 (zwilling:q1_konzept_1213) — AUS : rien */}{r.bilanz ? <RegelSchleife kette={kette} aus={aus} onGehZu={onGehZu} jetzt={jetzt} /> : null}{/* Q1 #3 : la boucle agit jusqu'à écart 0 — AUS : rien */}
      {q6An() ? <FaktenPrognoseKarte fp={schnell ? fpMemo : faktenPrognose(daten, faelle, heute)} option={option} onGehZu={onGehZu} /> : null}{/* Q6 (16.4 / 16.6) : du fait à la prévision — AUS : rien */}
      {q6An() ? <ErsatzOptionenKarte ersatz={daten.ersatz} onGehZu={onGehZu} /> : null}{/* Q6 16.3 : trois remplaçants calculés par le serveur — AUS : rien */}
      {q6An() ? <FaktenVorausblickKarte vb={daten.vorausblick} /> : null}{/* Q6 16.6 : la prévision tirée des faits — AUS : rien */}

      <div className="zls-raster"{...(kopf ? { "data-kopf": "" } : {})}>
        {!kopf ? <section className="zpl-karte zls-kette-karte" aria-label={tt("Die sieben Glieder")} data-anker="zwilling.leitstand.kette">
          <Teil auge="Kette der Stunde" titel={tt("Jede beauftragte Stunde bis in die Bilanz")}
            rechts={<p className="zpl-legende" aria-hidden="true"><span><i className="zpl-b-ist" />{tt("Ist")}</span><span><i className="zpl-l-soll" />{tt("Soll")}</span></p>} />
          <ol className="zls-kette">
            {kette.glieder.map((g) => {
              const s = soll[g.nr];
              const eng = kette.engpass === g.nr;
              const auf = offen === g.nr;
              return (
                <li key={g.nr}>
                  {g.nr > 1 && g.gemessen ? <span className="zls-drop" data-ton={eng ? "engpass" : g.verlust ? "verlust" : "null"}>{g.verlust ? `${pruefenAn() ? verlustText(g, std, kette.glieder[g.nr - 2]) : `− ${std(g.verlust)}`}${eng ? ` · ${tt("Engpass")}` : ""}` : tt(pw("ohne Verlust"))}{g.offen > 0 ? ` · ${std(g.offen)} ${tt("noch nicht erfasst")}` : ""}</span> : g.nr > 1 ? <span className="zls-drop" data-ton="leer" /> : null}
                  <button type="button" className="zls-glied" aria-expanded={auf} data-glied={g.key} {...(eng ? { "data-engpass": "" } : {})} {...(!g.gemessen ? { "data-leer": "" } : {})}
                    onClick={() => setOffen(auf ? null : g.nr)}>
                    <span className="zls-name"><span className="zls-nr" aria-hidden="true">{g.nr}</span><span><b>{tt(g.label)}</b><small>{profilName(g.profil)}</small></span></span>
                    {/* ligne 44 (fix:stundenkette_wahrheit_1213, repris par MESURE) : la valeur PROUVÉE (Ist), l'offen hachuré à part — comme premium/LeitstandPremium (gliedAnzeige) ; sans offen : comme hier */}
                    <Balken basis={basis || 1} ist={g.gemessen ? (g.offen > 0 ? g.ist : g.wirksam) : 0} offen={g.gemessen && g.offen > 0 ? g.offen : 0} leer={!g.gemessen} soll={s && basis != null && g.nr > 1 ? sollJeGlied(basis, s.wert) : null}
                      istTon={eng ? "gefahr" : "ist"} label={g.gemessen ? `${tt("Ist")} ${std(g.offen > 0 ? g.ist : g.wirksam)}` : tt((gliedKlar(g, std) || {}).satz || "nicht gemessen")} />
                    <span className="zls-zahl"><b>{g.gemessen ? std(g.offen > 0 ? g.ist : g.wirksam) : tt((gliedKlar(g, std) || {}).wert || "—")}</b>
                      <small>{!g.gemessen ? tt((gliedKlar(g, std) || { kurz: "nicht gemessen" }).kurz) : g.geschaetzt ? tt("geschätzt") : s && g.nr > 1 ? `${tt("Soll")} ${anteil(s.wert)}` : lesbarAn() && g.nr === 1 ? beauftragtQuelle(g) : basis ? (lesbarAn() ? `${anteil(g.wirksam / basis)} · ${basisText(g.wirksam, basis)}` : anteil(g.wirksam / basis)) : ""}</small></span>
                  </button>
                  {auf ? gliedAuf(g) : null}
                </li>
              );
            })}
          </ol>{parcoursAn() ? <GliedHerkunft offen={offen} setOffen={setOffen} zeitraum={zeitraum} setZeitraum={setZeitraum} glieder={kette.glieder} zeitraumName={(k) => (ZEITRAEUME.find((x) => x.key === k) || freiZeitraum(k, heute) || { label: "anderer Zeitraum" }).label} /> : null}
        </section> : null}

        <section className="zpl-karte zls-aus-karte" aria-label={tt("Ausnahmen")} data-anker="zwilling.leitstand.ausnahmen">
          <Teil auge="Ausnahmen" titel={tt("Was Stunden kostet — und eine Handlung hat")} rechts={aus.length ? <Marke ton="gefahr-leise">{(aus.alle || aus).length} {tt("offen")}</Marke> : null} />
          {aus.length ? (
            <ul className="zls-aus">
              {aus.map((a, n) => (
                <li key={a.regel} data-regel={a.regel} {...(n === 0 ? { "data-erst": "" } : {})}>
                  <div className="zls-aus-kopf">
                    <span className="zls-aus-text"><b>{tt(a.text)}{a.faelle > 1 ? ` · ${a.faelle} ${tt("Fälle")}` : ""}</b>
                      <span className="zls-aus-meta">{a.profile.map((p) => <span key={p}>{profilName(p)}</span>)}{a.alter ? <Marke ton={a.seit && a.alter !== "seit heute" && a.alter !== "seit gestern" ? "warn" : null} data-alter="">{tt(a.alter)}</Marke> : null}</span></span>
                    <span className="zls-aus-h">{a.stunden != null ? <><b>{a.gedeckelt ? "≤ " : a.stundenArt === "geschaetzt" ? "≈ " : ""}{std(a.stunden)}</b><small>{tt("in Gefahr")}</small></> : <><b>{a.faelle}</b><small>{tt(a.faelle === 1 ? "Fall" : "Fälle")}</small></>}</span>
                  </div>
                  <div className="zls-aus-optionen">
                    {a.optionen.map((o, i) => i === 0
                      ? <ZpAktion key={`${o.text}:${i}`} data-geste="leitstand-option" disabled={!onGehZu} onClick={() => option(a, o, i)}>{tt(o.text)}</ZpAktion>
                      : <button key={`${o.text}:${i}`} type="button" className="zpl-knopf" data-geste="leitstand-option" title={onGehZu ? undefined : tt("Von hier aus lässt sich kein Bildschirm öffnen.")} disabled={!onGehZu} onClick={() => option(a, o, i)}>{tt(o.text)}</button>)}
                  </div>{ketteResteAn() ? <WirkungZeilen optionen={a.optionen} /> : null}{/* AUTO-LN #48 (concept:leitstand_kette_reste_1214) : AUS → rien */}
                </li>
              ))}
            </ul>
          ) : <Leer ikon="leer" titel={tt(faelle == null ? "Die Fälle sind nicht gelesen — keine Ausnahme wird geschätzt." : "Keine Ausnahme mit Handlung offen")} text={tt("Was Stunden kostet, erscheint hier — nach Stunden geordnet, mit der Handlung dazu.")} />}
          {!onGehZu && aus.length ? <p className="zpl-leise">{tt("Für diese Schritte gibt es kein Ziel-Fenster in deinem Menü.")}</p> : null}{ausnahmenWeitere(aus) ? <p className="zpl-leise" data-fix1216="weitere">{tt(ausnahmenWeitere(aus))}</p> : null}{/* FIX-CHIFFRES 16.12 B5 : aus.alle n'existe que clé AN (hotfix:chiffres_1216) — AUS : "" , rien */}
        </section>

        <div className="zls-rechts">
          <section className="zpl-karte" aria-label={tt("Gewicht der Profile")} data-anker="zwilling.leitstand.gewichte">
            <Teil auge="Gewicht der Profile" titel={tt("Wer trägt wie viel der Lücke")} />
            {gewListe.length ? (
              <ul className="zls-gewichte">
                {gewListe.slice(0, 6).map((g) => (
                  <li key={g.p} data-profil={g.p}>
                    <span className="zls-gew-kopf"><span>{profilName(g.p)}</span><b>{anteil(g.gewicht)}</b></span>{lesbarAn() ? <small data-lesbar="basis">{gewichtBasis(g, gewListe, r.fenster ? r.fenster.montag : null, chiffresLageAn() ? { ab: zeitraum === "vorwoche" ? "" : "ab heute", bisGestern: !!(r.fenster && !r.fenster.vorschau && r.fenster.bis && r.fenster.bis < isoPlus(r.fenster.montag, 6)) } : undefined)}</small> : null}
                    <span className="zls-gew-balken" aria-hidden="true"><i style={{ width: `${Math.round(g.gewicht * 100)}%` }} /></span>
                    <small>{[g.soll_h ? `${tt("Soll")} ${std(g.soll_h)}` : "", g.verlust_h ? (pruefenAn() ? tt(gewichtText(g, kette, std)) : `${tt(pw("Verlust"))} ${std(g.verlust_h)}${g.geschaetzt ? ` (${tt("geschätzt")})` : ""}`) : "", g.blockiert_h ? `${tt("blockiert")} ${std(g.blockiert_h)}${g.blockiert_soll_quelle === "leitung" ? (g.blockiert_soll_tage ? ` (${tt(erlaubtText(g.blockiert_soll_h, g.blockiert_soll_tage, g.blockiert_soll_woche_h, std))})` : ` (${tt("erlaubt")} ${std(g.blockiert_soll_h)})`) : ""}` : ""].filter(Boolean).join(" · ")}</small>
                  </li>
                ))}
              </ul>
            ) : <p className="zpl-leise">{tt(leerSatz("Noch kein Verlust zu verteilen."))}</p>}
          </section>
          <section className="zpl-karte" aria-label={tt("Bedingungen")} data-anker="zwilling.leitstand.bedingungen">
            <Teil auge="Bedingungen" titel={bedOffen.length ? `${bedOffen.length} ${tt("offen")}` : tt(faelle == null ? "nicht gelesen" : "Alle in Ordnung")} />
            <ul className="zls-bed">
              {bedOffen.map((b) => (
                <li key={b.key} data-bedingung={b.key}><ZpStatus stand="gefahr">{tt(b.label)}</ZpStatus>
                  <b>{b.stunden != null ? `${std(b.stunden)} ${tt("blockiert")}` : `${b.faelle} ${tt(b.faelle === 1 ? "Fall" : "Fälle")}`}</b></li>
              ))}
            </ul>
            {bedRuhig.length && faelle != null ? (
              <p className="zls-bed-ruhig">{bedRuhig.map((b) => (
                <span key={b.key} data-bedingung={b.key}><ZpStatus stand={b.key === "system" ? "ungemessen" : "ok"}>{tt(b.label)}</ZpStatus></span>
              ))}</p>
            ) : null}
          </section>
        </div>
      </div>{ketteResteAn() ? <KetteResteKarte onGehZu={hfTexteAn() ? onGehZu : undefined} daten={daten} faelle={faelle} heute={heute} jetzt={jetzt} kette={kette} soll={soll} kw={kwText(r.fenster ? r.fenster.montag : null, r.fenster ? r.fenster.bis : null)} /> : null}{/* AUTO-LN #15 #26 #30 #54 #24 : AUS → rien */}
    {leitstandResteAn() ? <PremiumSeite onGehZu={hfTexteAn() ? onGehZu : undefined} daten={daten} heute={heute} von={r.fenster ? r.fenster.montag : ""} wahr={!!daten.wahr} jetzt={jetzt} /> : null}</EntlastenFalte>}</Huelle>
  );
}
import { RegelSchleife } from "../q1Konzept/RegelSchleife.jsx"; import { ketteResteAn } from "../ketteReste1214/schalter.js"; import KetteResteKarte, { WirkungZeilen } from "../ketteReste1214/KetteResteKarte.jsx";   // Q1 #3 (zwilling:q1_konzept_1213) · AUTO-LN groupe 2 (14.12, concept:leitstand_kette_reste_1214)
import { leitstandResteAn } from "./resteSchalter.js"; import { PremiumDrill, PremiumSeite } from "../conceptReste/PremiumReste.jsx"; import { ketteImLeitstandAn } from "./ketteImLeitstand.js"; import { KetteImLeitstand } from "./KetteImLeitstand.jsx"; import { hfTexteAn } from "../../../lib/hotfixTexte1214.js"; import { KACHEL_CSS, kachelWorte, kachelZiel } from "../premium/kachelHf1214.jsx"; import { kachelGeste } from "./kachelGeste1223.js"; import { ketteKopfAn } from "./ketteKopf.js"; import { KetteKopf } from "./KetteKopf.jsx"; import { KetteZuerst } from "./KetteZuerst.jsx"; import { gliedKlar } from "../leitstand/lageKlar1223.js"; import { autonomieKlickMelden } from "../leitstand/autonomieBeleg.js"; import { pruefenAn, pw, heldPruefen, verlustText, gewichtText } from "../../../lib/hotfixPruefenStattVerlust1215.js"; import { chiffresLageAn, ohneUhrzeitSatz } from "../../../lib/hotfixChiffresLage1215.js"; const isoPlus = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };   /* REPRISE 15.12 hotfix:chiffres_lage_1215 (L3, L5) — AUS : rien */ import { ausnahmenWeitere } from "../../../lib/hotfixChiffres1216.js";   /* FIX-CHIFFRES 16.12 B5 */ import { erlaubtText } from "../../../lib/hotfixFensterSoll1216.js";   /* FIX-CHIFFRES 16.12 G9 */
