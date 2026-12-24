// ============================================================
//  Z1 · D1 (13.12.2026) — LE LEITSTAND en premium (clé zwilling:premium_ueberall_1213, avec zwilling:leitstand_voll_1213).
//  Mêmes données, mêmes gestes que leitstand/Leitstand.jsx (LeitstandAnsicht lui passe son état) ; seul le rendu change :
//   · un en-tête, le sélecteur de période à droite ; la Lücke en premier chiffre, les trois autres tuiles en retrait ;
//   · la chaîne des sept maillons, cliquable (forme + couleur : Engpass, perte, sans perte, nicht gemessen) ;
//   · dessous, trois colonnes sur grand écran (2560/1920) : Ausnahmen par heures (UNE action principale, au rang 1),
//     poids des profils, conditions (celles « in Ordnung » repliées).
//  Un maillon non mesuré dit « nicht gemessen », jamais 0. Aucun <select>, aucun champ date.
// ============================================================
import { zrHotfix } from "../../../lib/hotfixAnzeige1214.js"; import { tt } from "../../../i18n.js";   // HOTFIX 14.12 ③
import { DROLE_LABEL } from "../../../lib/roles.js";
import { SOLL_QUELLEN, sollJeGlied, frische, frischeText } from "../stundenKette.js";
import { REGEL_ANKER } from "../anker.js"; import { lesbarAn } from "../../../lib/hotfixLesbar1215.js"; import GliedHerkunft from "../leitstand/GliedHerkunft.jsx"; import { parcoursAn } from "../../../lib/parcours1222.js";   // V2 §4.2 [T11] concept:v2_parcours_1222 (AUS : rien)
import { verlusteJeGlied, gliedAnzeige } from "../leitstand/kette.js";
import { wahrheitAn } from "../kettePremium/wahrheit.js";
import { ZEITRAEUME } from "../leitstand/ausnahmen.js"; import WocheNachspielen from "../q2/WocheNachspielen.jsx"; import { freiZeitraum } from "../q2/wocheNachspielen.js"; import { q2An } from "../q2/schalter.js"; import { hauptursache, hauptursacheText } from "../q2/hauptursache.js"; import { sollDatum, sollDatumText } from "../q2/sollDatum.js";   // Z1 Q2 ligne 80 (AUS : rien) · Z1 Q2 ligne 63 (AUS : rien)
import { refusText } from "../leitstand/laden.js"; import { ProjektFaden, fadenPremiumAn } from "../conceptReste/FadenPremium.jsx";
import { Zp, ZpKarte, ZpKopf, ZpZahlen, ZpZahl, ZpKette, ZpUmschalter, ZpAbschnitt, ZpListe, ZpZeile, ZpStatus, ZpAktion, ZpBalken, ZpRuhig, ZpLeer, ZpFehler, ZpMeldung } from "./Teile.jsx"; import { std } from "./zahlen.js";
import { BilanzSchluss } from "../q1Konzept/BilanzSchluss.jsx";   // Q1 #33
import { wirkungText } from "../q1Konzept/wirkung.js";   // Q1 #48 (zwilling:q1_konzept_1213) : AUS → aucune option ne porte d'effet

const nf = (x, d = 1) => new Intl.NumberFormat("de-DE", { maximumFractionDigits: d }).format(x);
const fmt = (h) => std(h);   // PORTE-3 13.12 : durées en « Std. »
const pz = (a) => `${nf(a * 100)} %`;
const profilName = (p) => DROLE_LABEL[p] || p;
const gueltig = (s) => { const n = Number(String(s || "").replace(",", ".")); return s !== "" && Number.isFinite(n) && n >= 0 && n <= 100; };

function Huelle({ marke, children }) {
  return (
    <Zp anker="zwilling.leitstand">
      <ZpKarte held label={tt("Leitstand")}>
        <ZpKopf marke={marke} titel={tt("Leitstand")} />
        {children}
      </ZpKarte>
    </Zp>
  );
}

/** s : l'état de LeitstandAnsicht (daten, r, faelle, jetzt, darf, P, neu, onGehZu, zeitraum…, offen…, entwurf…, laeuft…, meldung…). */
export default function LeitstandPremium({ s }) {
  const { daten, r, faelle, jetzt, darf, P, neu, onGehZu, heute = "", zeitraum, setZeitraum, offen, setOffen, entwurf, setEntwurf, laeuft, setLaeuft, meldung, setMeldung } = s;
  if (!daten) return <Huelle marke={tt("Gesamter Regelkreis")}><ZpLeer neutral titel={tt("Der Leitstand wird gemessen …")} /></Huelle>;
  if (!r) return <Huelle marke={tt("Gesamter Regelkreis")}><ZpFehler titel="Der Wochenplan ist nicht gelesen." text={tt("Keine Zahl wird geschätzt, solange der Plan fehlt.")} /></Huelle>;

  const { kette, bed, soll, aus, gewichte, kacheln, einsaetze, gemessen } = r;
  const basis = kette.glieder[0].gemessen ? kette.glieder[0].wirksam : null;
  const f = frische(daten.stand, jetzt);
  const sel = offen ? kette.glieder[offen - 1] : null;
  const selSoll = offen ? soll[offen] : null;
  const verl = offen ? (s.verl1216 !== undefined ? s.verl1216 : verlusteJeGlied(offen, einsaetze, faelle, gemessen)) : null;   // FIX-VITESSE 1216 : mémoïsé par LeitstandAnsicht sous perf:zwilling_schnell_1216 ; AUS : absent, le calcul d'hier
  const ZR = zrHotfix(ZEITRAEUME.find((z) => z.key === zeitraum) || freiZeitraum(zeitraum, heute) || ZEITRAEUME[1]);   // HOTFIX 14.12 ③
  const geste = async (ziel, g, wert) => {
    setLaeuft(true); setMeldung(null);
    try {
      const x = await P.sollSetzen({ ziel, geste: g, wert, einheit: wert == null ? null : "anteil", abgeleitet: selSoll ? { wert: selSoll.wert, quelle: selSoll.quelle } : null });
      if (x && x.fehler) setMeldung({ fehler: true, text: tt(refusText(x)) });
      else { setMeldung({ fehler: false, text: tt(g === "zuruecksetzen" ? "Wieder der abgeleitete Wert." : "Soll gespeichert.") }); setEntwurf(""); neu(); }
    } finally { setLaeuft(false); }
  };
  const option = (a, o, i) => {
    const anker = REGEL_ANKER[a.regel];
    if (anker && a.erste && a.erste.id != null && !lesbarAn()) { try { P.autonomieMelden(anker.id, String(a.erste.id), i === 0 ? "ausgefuehrt" : "korrigiert"); } catch { /* la mesure n'empêche jamais le geste */ } }
    if (onGehZu) onGehZu({ view: o.view, anker: o.anker || null, ...(i === 0 && a.erste ? { fall: a.erste } : {}) });
  };
  const gewListe = Object.entries(gewichte).map(([p, g]) => ({ p, ...g })).filter((g) => g.gewicht > 0).sort((a, b) => b.gewicht - a.gewicht);
  const bedOffen = bed.filter((b) => b.faelle);
  const ungemessen = (b) => b.key === "system" || b.ungelesen === true;   // ungelesen : la file pas lue (fix:stundenkette_wahrheit_1213)
  const bedSystem = bed.filter((b) => !b.faelle && ungemessen(b));
  const bedRuhig = bed.filter((b) => !b.faelle && !ungemessen(b));
  const engpass = kette.engpass ? kette.glieder[kette.engpass - 1] : null;
  const ohneZiel = !onGehZu ? tt("Für diesen Schritt gibt es kein Ziel-Fenster in deinem Menü.") : undefined;
  const nichtMessbar = selSoll && !selSoll.messbar ? tt("Dieses Glied wird noch nicht gemessen.") : undefined;

  const glieder = kette.glieder.map((g) => {
    const so = soll[g.nr];
    const stand = !g.gemessen ? "ungemessen" : kette.engpass === g.nr ? "gefahr" : g.nr > 1 && g.verlust ? "warn" : "ok";
    const oa = g.offen > 0 ? gliedAnzeige(g, fmt) : null;   // fix:stundenkette_wahrheit_1213 : la part encore offen, jamais comptée comme livrée ni perdue
    const fuss = !g.gemessen ? "" : g.nr === 1 ? (g.geschaetzt ? tt("geschätzt") : "") : oa ? tt(oa.fuss) : g.verlust ? `− ${fmt(g.verlust)}` : tt("ohne Verlust");
    return {
      id: g.key, nr: g.nr, name: tt(g.label), stand, gross: oa ? fmt(oa.wert) : g.gemessen ? fmt(g.wirksam) : null, fuss, fussTon: oa && g.nr > 1 ? oa.ton : g.gemessen && g.nr > 1 ? (g.verlust ? "gefahr" : "ok") : undefined,
      offen: offen === g.nr, onClick: () => { setOffen(offen === g.nr ? null : g.nr); setEntwurf(""); setMeldung(null); },
      aria: `${g.nr}. ${tt(g.label)}: ${oa ? `${fmt(oa.wert)} · ${tt(oa.fuss)}` : g.gemessen ? fmt(g.wirksam) : tt("nicht gemessen")}${so && so.nieErreicht && g.gemessen ? ` · ${tt("nie erreicht")}` : ""}`,
    };
  });

  return (
    <Zp anker="zwilling.leitstand" data-zeitraum={zeitraum}>
      <ZpKarte held label={tt("Leitstand")}>
        <ZpKopf marke={`${tt("Gesamter Regelkreis")} · ${tt(frischeText(f))}`} titel={tt("Leitstand")}
          satz={`${tt(ZR.satz)} ${tt("Jede beauftragte Stunde bis in die Bilanz — gemessen, nie eingetippt.")}`}
          rechts={<ZpUmschalter label={tt("Zeitraum")} wert={zeitraum} optionen={ZEITRAEUME.map((z) => ({ key: z.key, label: tt(z.label) }))}
            onWahl={(k) => { setZeitraum(k); setOffen(null); setMeldung(null); }} />} /><WocheNachspielen zeitraum={zeitraum} heute={heute} daten={daten} kette={kette} waehlen={(k) => { setZeitraum(k); setOffen(null); setMeldung(null); }} />
        <ZpZahlen label={tt("Zustand")}>
          {kacheln.map((k) => (
            <ZpZahl key={k.key} anker={`zwilling.leitstand.${k.key}`} label={tt(k.titel)} wert={k.wert == null ? null : k.einheit ? nf(k.wert) : tt(k.wert)} einheit={k.einheit}
              ton={k.key === "luecke" || k.key === "engpass" ? (k.ton === "ok" ? undefined : k.ton) : undefined} fuss={tt(k.unter)} />
          ))}
        </ZpZahlen>
        {r.bilanz ? <BilanzSchluss bilanz={r.bilanz} /> : null}{/* Q1 #33 (zwilling:q1_konzept_1213) — AUS : rien */}{r.bilanz ? <RegelSchleife kette={kette} aus={aus} onGehZu={onGehZu} jetzt={jetzt} /> : null}{/* Q1 #3 : la boucle agit jusqu'à écart 0 — AUS : rien */}
        <ZpKette label={tt("Die sieben Glieder")} glieder={glieder}
          legende={engpass ? `${tt("Engpass")}: ${engpass.nr}. ${tt(engpass.label)} · − ${fmt(kette.engpassLuecke != null ? kette.engpassLuecke : engpass.verlust)}${kette.engpassLuecke != null ? ` ${tt("unter Soll")}` : ""}` : tt("engpassLuecke" in kette ? "Kein Glied liegt unter seinem Soll." : "Kein Glied verliert Stunden.")} />
        {parcoursAn() ? <GliedHerkunft offen={offen} setOffen={setOffen} zeitraum={zeitraum} setZeitraum={setZeitraum} glieder={kette.glieder} zeitraumName={(k) => (ZEITRAEUME.find((x) => x.key === k) || freiZeitraum(k, heute) || { label: "anderer Zeitraum" }).label} /> : null}{sel ? (
          <div className="zp-detail" data-anker="zwilling.leitstand.detail" data-glied={sel.key}>
            <h3>{sel.nr}. {tt(sel.label)} · {tt(sel.modul)} · {tt(profilName(sel.profil))}</h3>
            {sel.gemessen
              ? <p>{tt("Ist")}: <b>{fmt(sel.offen > 0 ? sel.ist : sel.wirksam)}</b>{sel.offen > 0 ? ` · ${tt("noch offen")}: ${fmt(sel.offen)}` : ""}{sel.quelle ? ` · ${tt("Quelle")}: ${tt(sel.quelle)}` : ""}{sel.nr > 1 ? ` · ${tt("Verlust")}: ${fmt(sel.verlust)}` : ""}</p>
              : <p>{tt("Dieses Glied wird in diesem Zeitraum nicht gemessen — es zählt weder als Verlust noch als erfüllt.")}</p>}
            <div className="zp-raster" data-drei="">
              <ZpAbschnitt titel={tt("Verlust je Projekt")}>
                {sel.jeProjekt && sel.jeProjekt.length
                  ? <ZpListe>{sel.jeProjekt.slice(0, 8).map((p) => <ZpZeile key={p.projekt} titel={p.projekt} rechts={<b>− {fmt(p.verlust)}</b>} {...(fadenPremiumAn() ? { mehr: <ProjektFaden projekt={p.projekt} faelle={faelle} heute={heute} onGehZu={onGehZu} /> } : {})} />)}</ZpListe>
                  : <ZpLeer titel={tt("Kein Verlust an diesem Glied.")} />}
              </ZpAbschnitt>
              <ZpAbschnitt titel={tt("Verlust je Profil")}>
                {verl && verl.jeProfil.length
                  ? <ZpListe>{verl.jeProfil.slice(0, 6).map((p) => <ZpZeile key={p.profil} titel={tt(profilName(p.profil))} rechts={<b>− {fmt(p.stunden)}</b>} />)}</ZpListe>
                  : <ZpLeer neutral={!verl} titel={tt(verl ? "Kein Verlust an diesem Glied." : "Für dieses Glied gibt es keine Zuordnung je Schicht.")} />}
              </ZpAbschnitt>
              <ZpAbschnitt titel={tt("Verlust je Ursache")}>
                {verl && verl.jeRegel.length
                  ? <ZpListe>{verl.jeRegel.slice(0, 6).map((x) => <ZpZeile key={x.regel} titel={tt(x.text)} rechts={<b>− {fmt(x.stunden)}</b>} />)}</ZpListe>
                  : <ZpLeer neutral={!verl} titel={tt(verl ? "Kein Verlust an diesem Glied." : "Für dieses Glied gibt es keine Zuordnung je Schicht.")} />}
              </ZpAbschnitt>
            </div>
            {selSoll && sel.nr > 1 ? (
              <>
                <p><b>{tt("Soll")}</b> {pz(selSoll.wert)} {tt("der beauftragten Stunden")} · {tt(SOLL_QUELLEN.find((q) => q.key === selSoll.quelle).label)}{q2An() ? <span data-zwilling="zwilling.leitstand.soll-datum"> · {sollDatumText(sollDatum(selSoll, { zeilen: daten && daten.historie ? daten.historie.zeilen : [], nr: sel.nr }), tt)}</span> : null}
                  {basis != null ? ` · ${fmt(sollJeGlied(basis, selSoll.wert))}` : ""}
                  {selSoll.erreichbar != null ? ` · ${tt("erreichbar")}: ${pz(selSoll.erreichbar)}${selSoll.wochen >= 2 && selSoll.wochen < 4 ? ` (${tt("aus")} ${selSoll.wochen} ${tt("Wochen")})` : ""}` : ` · ${tt("erreichbar: noch zu wenig Verlauf")}`}</p>
                {selSoll.nieErreicht ? <ZpStatus stand="warn">{tt(selSoll.wochen >= 2 && selSoll.wochen < 8 ? `In den letzten ${selSoll.wochen} Wochen nie erreicht — Soll prüfen oder die Ursache beheben.` : "In den letzten Wochen nie erreicht — Soll prüfen oder die Ursache beheben.")}</ZpStatus> : null}{q2An() && selSoll.nieErreicht ? <ZpStatus stand="warn"><span data-zwilling="zwilling.leitstand.hauptursache">{hauptursacheText(hauptursache(selSoll, verl), { fmt, tt })}</span></ZpStatus> : null}
                {selSoll.vorschlag != null ? <ZpStatus stand="info">{tt(`${["", "", "Zwei", "Drei"][selSoll.gehaltenWochen] || "Vier"} Wochen gehalten — Vorschlag: enger stellen auf`)} {pz(selSoll.vorschlag)}.</ZpStatus> : null}
                {darf ? (
                  <div className="zp-reihe">
                    {selSoll.vorschlag != null ? <ZpAktion art="sek" data-geste="soll-enger" disabled={laeuft || !selSoll.messbar} title={nichtMessbar} onClick={() => geste(`glied:${sel.nr}`, "ersetzen", selSoll.vorschlag)}>{tt("Vorschlag übernehmen")}</ZpAktion> : null}
                    {selSoll.quelle !== "leitung"
                      ? <ZpAktion art="sek" data-geste="soll-bestaetigen" disabled={laeuft || !selSoll.messbar} title={nichtMessbar} onClick={() => geste(`glied:${sel.nr}`, "bestaetigen", selSoll.wert)}>{tt("Übernehmen")}</ZpAktion>
                      : <ZpAktion art="sek" data-geste="soll-zuruecksetzen" disabled={laeuft} onClick={() => geste(`glied:${sel.nr}`, "zuruecksetzen", null)}>{tt("Abgeleiteten Wert nehmen")}</ZpAktion>}
                    <label className="zp-feld">{tt("Neues Soll")}<input type="text" inputMode="decimal" value={entwurf} aria-label={tt("Neues Soll in Prozent")} placeholder={nf(selSoll.wert * 100)} onChange={(e) => setEntwurf(e.target.value.replace(/[^0-9.,]/g, ""))} />%</label>
                    <ZpAktion data-geste="soll-ersetzen" disabled={laeuft || !gueltig(entwurf) || !selSoll.messbar}
                      title={nichtMessbar || (!laeuft && !gueltig(entwurf) ? tt("Bitte einen Wert zwischen 0 und 100 % eingeben.") : undefined)}
                      onClick={() => geste(`glied:${sel.nr}`, "ersetzen", Number(entwurf.replace(",", ".")) / 100)}>{tt("Ersetzen")}</ZpAktion>
                  </div>
                ) : null}
              </>
            ) : sel.nr === 1 ? <p>{tt("Das Soll der beauftragten Stunden kommt aus dem Vertrag (LV-Hülle des Projekts), sonst aus dem Plan.")}</p> : null}
            {meldung ? <ZpMeldung fehler={meldung.fehler}>{meldung.text}</ZpMeldung> : null}
          </div>
        ) : null}
      </ZpKarte>
      <div className="zp-raster" data-drei="" data-stapel="">
        <ZpKarte label={tt("Ausnahmen")}>
          <ZpAbschnitt titel={`${tt("Ausnahmen")} · ${tt("nach Stunden")}`} zahl={aus.length ? `${aus.length}` : null}>
            {aus.length ? (
              <ZpListe label={tt("Ausnahmen")}>
                {aus.map((a, i) => (
                  <ZpZeile key={a.regel} rang={i + 1} erst={i === 0} data-regel={a.regel} anker={i === 0 ? "zwilling.leitstand.ausnahmen" : undefined}
                    titel={`${tt(a.text)}${a.faelle > 1 ? ` (${a.faelle})` : ""}`} meta={a.profile.map((p) => tt(profilName(p))).join(" · ")}
                    rechts={a.stunden != null
                      ? <ZpStatus stand="gefahr">{a.gedeckelt ? "≤ " : a.stundenArt === "geschaetzt" ? "≈ " : ""}{fmt(a.stunden)}</ZpStatus>
                      : <ZpStatus stand="offen">{a.faelle} {tt(a.faelle === 1 ? "Fall" : "Fälle")}</ZpStatus>}
                    mehr={<div className="zp-reihe">{a.optionen.map((o, j) => (
                      <ZpAktion key={`${o.text}:${j}`} art={i > 0 ? "leise" : j === 0 ? "prim" : "sek"} data-geste="leitstand-option" disabled={!onGehZu} title={ohneZiel} onClick={() => option(a, o, j)}>{tt(o.text)}</ZpAktion>
                    ))}{a.optionen.slice(1).filter((o) => o.wirkung).map((o) => <span key={`w:${o.text}`} className="zp-zeile-meta" data-wirkung="" style={{ flexBasis: "100%" }}>{tt(o.text)} — {wirkungText(o.wirkung)}</span>)}</div>} />
                ))}
              </ZpListe>
            ) : <ZpLeer titel={tt(faelle == null && wahrheitAn() ? "Die Fälle sind nicht gelesen — keine Ausnahme wird geschätzt." : "Keine Ausnahme mit Handlung offen.")} />}
          </ZpAbschnitt>
        </ZpKarte>
        <ZpKarte label={tt("Gewicht der Profile")}>
          <ZpAbschnitt titel={tt("Gewicht der Profile")} anker="zwilling.leitstand.gewichte">
            {gewListe.length ? (
              <ZpListe>
                {gewListe.slice(0, 8).map((g) => (
                  <ZpZeile key={g.p} data-profil={g.p} titel={tt(profilName(g.p))} rechts={<b>{pz(g.gewicht)}</b>}
                    meta={[g.soll_h ? `${tt("Soll")} ${fmt(g.soll_h)}` : "", g.verlust_h ? `${tt("Verlust")} ${fmt(g.verlust_h)}${g.geschaetzt ? ` (${tt("geschätzt")})` : ""}` : "", g.blockiert_h ? `${tt("blockiert")} ${fmt(g.blockiert_h)}${g.blockiert_soll_quelle === "leitung" ? ` (${tt("erlaubt")} ${fmt(g.blockiert_soll_h)})` : ""}` : ""].filter(Boolean).join(" · ")}
                    mehr={<ZpBalken anteil={Math.round(g.gewicht * 100)} label={tt(profilName(g.p))} />} />
                ))}
              </ZpListe>
            ) : <ZpLeer neutral titel={tt("Noch kein Verlust zu verteilen.")} />}
          </ZpAbschnitt>
        </ZpKarte>
        <ZpKarte label={tt("Bedingungen")}>
          <ZpAbschnitt titel={tt("Bedingungen")} zahl={bedOffen.length ? `${bedOffen.length} ${tt("offen")}` : null}>
            {bedOffen.length || bedSystem.length ? (
              <ZpListe label={tt("Bedingungen")}>
                {[...bedOffen, ...bedSystem].map((b) => (
                  <ZpZeile key={b.key} data-bedingung={b.key} titel={tt(b.label)} meta={tt(profilName(b.profil)) !== tt(b.label) ? tt(profilName(b.profil)) : ""}
                    rechts={b.faelle
                      ? <ZpStatus stand="gefahr">{b.stunden != null ? `${fmt(b.stunden)} ${tt("blockiert")}` : `${b.faelle} ${tt(b.faelle === 1 ? "Fall" : "Fälle")}`}</ZpStatus>
                      : <ZpStatus stand="ungemessen">{tt("nicht gemessen")}</ZpStatus>} />
                ))}
              </ZpListe>
            ) : <ZpLeer titel={tt("Alle Bedingungen in Ordnung.")} />}
            <ZpRuhig anzahl={bedRuhig.length} wort="in Ordnung">
              <ZpListe>{bedRuhig.map((b) => <ZpZeile key={b.key} data-bedingung={b.key} titel={tt(b.label)} meta={tt(profilName(b.profil)) !== tt(b.label) ? tt(profilName(b.profil)) : ""} rechts={<ZpStatus stand="ok">{tt("in Ordnung")}</ZpStatus>} />)}</ZpListe>
            </ZpRuhig>
          </ZpAbschnitt>
        </ZpKarte>
      </div>
    </Zp>
  );
}
import { RegelSchleife } from "../q1Konzept/RegelSchleife.jsx";   // Q1 #3 (zwilling:q1_konzept_1213)
