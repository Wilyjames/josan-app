// ============================================================
//  Z1 · HOTFIX 3 (13.12.2026) — LA CHAÎNE DE L'HEURE COMME OBJECTIFS, EN UN FLUX CONTINU (clé zwilling:regler_premium_1213).
//  Le même langage que la « Kette der Stunde » premium (HF1) : une ligne par maillon, la barre Ist (noire) / offen
//  (hachurée) / Verlust (rouge) sur l'échelle des heures beauftragées, le repère Soll doré, la perte en heures ENTRE deux
//  maillons, le goulot encadré de rouge. À droite : Ist et Soll en %, l'écart au Soll en heures.
//  Un maillon non mesuré ou pas encore saisi se dit — sans barre, sans zéro, sans goulot, sans écart.
//  Un clic : « Was hilft? », l'écran où agir, l'origine du Soll et les gestes de la Leitung (porte de l'étape 3).
//  Le modèle vient de reglerPremium/modell.js#ketteZiele (mesure commune ketteBerechnen, HF1).
// ============================================================
import { useState } from "react"; import { lesbarAn, basisText } from "../../../lib/hotfixLesbar1215.js"; import { messungAn } from "../messung/schalter.js"; import { fensterText } from "../../../lib/lesbarZahlen1215.js";
import { tt } from "../../../i18n.js";
import { profilName } from "../components/VerteilungRegler.jsx";
import { SOLL_QUELLEN } from "../stundenKette.js";
import { refusText } from "../stundenKetteLaden.js";
import { zuAnsicht } from "./navigation.js";
import { Balken, Marke } from "../premium/leitstandBausteine.jsx";
import { std, anteil, signiert, STD } from "../premium/zahlen.js";

const gueltig = (s) => { const n = Number(String(s || "").replace(",", ".")); return s !== "" && Number.isFinite(n) && n >= 0 && n <= 100; };
const quelleText = (q) => (SOLL_QUELLEN.find((x) => x.key === q) || {}).label || "";

function GliedDetail({ z, basis, darf, setzen, neu }) {
  const [entwurf, setEntwurf] = useState("");
  const [meldung, setMeldung] = useState(null);
  const [laeuft, setLaeuft] = useState(false);
  const geste = async (g, wert) => {
    setLaeuft(true); setMeldung(null);
    try {
      const r = await setzen({ ziel: `glied:${z.nr}`, geste: g, wert, einheit: wert == null ? null : "anteil", abgeleitet: z.sollAnteil != null ? { wert: z.sollAnteil, quelle: z.sollQuelle } : null });
      if (r && r.fehler) setMeldung({ fehler: true, text: tt(refusText(r)) });
      else { setMeldung({ fehler: false, text: tt(g === "zuruecksetzen" ? "Wieder der abgeleitete Wert." : "Soll gespeichert.") }); setEntwurf(""); neu(); }
    } finally { setLaeuft(false); }
  };
  return (
    <div className="zr-detail" data-anker="zwilling.regler.kette.ziel" data-kettenziel={z.key} {...(z.engpass ? { "data-engpass": "" } : {})}>
      <div className="zr-hilft">
        <span aria-hidden="true">?</span>
        <div><b>{tt("Was hilft?")}</b><p>{tt(z.hebel.text)}</p></div>
      </div>
      <p className="zpl-text">
        {z.status === "gemessen"
          ? <>{tt("Ist")} <b>{std(z.istH)}</b> {tt("von")} {std(basis)}{z.offenH > 0 ? <> · <b>{std(z.offenH)}</b> {tt("noch nicht erfasst")}</> : null}{z.verlustH > 0 ? <> · {tt("an diesem Glied verloren")}: <b>{std(z.verlustH)}</b></> : null}.</>
          : z.status === "nicht_erfasst"
            ? <>{tt("Für diesen Zeitraum ist hier noch nichts erfasst")} ({std(z.offenH)} {tt("offen")}). {tt("Das zählt weder als Verlust noch als erfüllt.")}</>
            : <>{tt("Dieses Glied hat noch keine Messquelle. Es zählt weder als Verlust noch als erfüllt.")}</>}
        {z.sollAnteil != null ? <> {tt("Soll")}: <b>{anteil(z.sollAnteil)}</b>{z.sollH != null ? ` (${std(z.sollH)})` : ""} · {tt(quelleText(z.sollQuelle))}.</> : null}
      </p>
      <div className="zpl-reihe">
        {z.hebel.view ? <button type="button" className="zpl-knopf" data-haupt="" data-geste="kette-hebel" data-view={z.hebel.view} onClick={() => zuAnsicht(z.hebel.view)}>{tt(z.hebel.knopf)} →</button> : null}
        {darf && z.sollAnteil != null ? (
          <div className="zr-soll">
            {z.sollQuelle !== "leitung"
              ? <button type="button" className="zpl-knopf" data-geste="kette-soll-bestaetigen" disabled={laeuft} onClick={() => geste("bestaetigen", z.sollAnteil)}>{tt("Soll übernehmen")}</button>
              : <button type="button" className="zpl-knopf" data-geste="kette-soll-zuruecksetzen" disabled={laeuft} onClick={() => geste("zuruecksetzen", null)}>{tt("Wieder ableiten")}</button>}
            <label className="zr-feld">{tt("Neues Soll")}<input type="text" inputMode="decimal" value={entwurf} placeholder={String(Math.round(z.sollAnteil * 1000) / 10).replace(".", ",")} aria-label={tt("Neues Soll in Prozent")}
              onChange={(e) => setEntwurf(e.target.value.replace(/[^0-9.,]/g, ""))} />%</label>
            <button type="button" className="zpl-knopf" data-geste="kette-soll-ersetzen" disabled={laeuft || !gueltig(entwurf)} title={!laeuft && !gueltig(entwurf) ? tt("Bitte einen Wert zwischen 0 und 100 % eingeben.") : undefined}
              onClick={() => geste("ersetzen", Number(entwurf.replace(",", ".")) / 100)}>{tt("Ersetzen")}</button>
          </div>
        ) : null}
      </div>
      {meldung ? <p className="zpl-meldung" data-ton={meldung.fehler ? "fehler" : "ok"} role={meldung.fehler ? "alert" : "status"}>{meldung.text}</p> : null}
    </div>
  );
}

/** Le flux : `modell` = ketteZiele(...). */
export default function KettenZielBand({ modell, darf = false, setzen, neu = () => {} }) {
  const [offen, setOffen] = useState(null);
  const { basis, ziele } = modell;
  return (
    <ol className="zr-kette" aria-label={tt("Ziele der Kette")} data-anker="zwilling.regler.kette">
      <li>
        <div className="zr-glied" data-glied="beauftragt" style={{ cursor: "default" }}>
          <span className="zr-name"><span className="zr-nr">1</span><span><b>{tt("Beauftragt")}</b><small>{tt(profilName("projektmanager"))}</small></span></span>
          <Balken basis={basis} ist={basis || 0} label={`${tt("Beauftragt")}: ${std(basis)}`} />
          <span className="zr-zahl"><b>{std(basis)}</b><small>{lesbarAn() ? [tt(messungAn() ? "aus Wochenplan" : "aus Vertrag, sonst Wochenplan"), modell.zeitraum && modell.zeitraum.kw ? modell.zeitraum.kw : "", modell.zeitraum ? fensterText(modell.zeitraum.von, modell.zeitraum.bis) : ""].filter(Boolean).join(" · ") : "100 %"}</small></span>
          <span className="zr-delta"><b data-ton="leer">{tt("Basis")}</b><small>{tt("jede Stunde zählt")}</small></span>
        </div>
      </li>
      {ziele.map((z) => {
        const leer = z.status !== "gemessen";
        const dropTon = z.engpass ? "engpass" : leer ? "leer" : z.verlustH > 0 ? "verlust" : null;
        return (
          <li key={z.nr}>
            <span className="zr-drop" {...(dropTon ? { "data-ton": dropTon } : {})} aria-hidden="true">
              {leer ? "" : z.verlustH > 0 ? `− ${std(z.verlustH)}${z.engpass ? ` · ${tt("Engpass")}` : ""}` : tt("kein Verlust")}
            </span>
            <button type="button" className="zr-glied" aria-expanded={offen === z.nr} data-kettenziel={z.key} data-status={z.status}
              {...(z.engpass ? { "data-engpass": "" } : {})} {...(leer ? { "data-leer": "" } : {})} onClick={() => setOffen(offen === z.nr ? null : z.nr)}>
              <span className="zr-name"><span className="zr-nr">{z.nr}</span><span><b>{tt(z.label)}</b><small>{tt(profilName(z.profil))}</small></span></span>
              <Balken basis={basis} ist={leer ? 0 : z.istH} offen={leer ? 0 : z.offenH} verlust={leer ? 0 : z.verlustH} soll={z.sollH} leer={leer}
                label={`${tt(z.label)}: ${leer ? tt(z.status === "nicht_erfasst" ? "noch nicht erfasst" : "nicht gemessen") : anteil(z.istAnteil)}`} />
              <span className="zr-zahl">
                <b>{leer ? tt(z.status === "nicht_erfasst" ? "noch nicht erfasst" : "nicht gemessen") : anteil(z.istAnteil)}</b>
                <small>{z.sollAnteil != null ? `${tt("Soll")} ${anteil(z.sollAnteil)}` : tt("ohne Soll")}</small>{lesbarAn() && !leer ? <small data-lesbar="basis">{basisText(z.istH, basis)}</small> : null}
              </span>
              <span className="zr-delta">
                {z.deltaH == null ? <b data-ton="leer">—</b> : <b {...(z.deltaH < 0 ? { "data-ton": "gefahr" } : {})}>{signiert(z.deltaH, STD)}</b>}
                <small>{z.deltaH == null ? tt("kein Vergleich") : z.deltaH < 0 ? tt("unter Soll") : tt("im Soll")}</small>
              </span>
              <span className="zr-fuss">
                {z.engpass ? <Marke ton="gefahr">{tt("Engpass")}</Marke> : null}
                {z.deltaH != null ? <span className="zr-nur-schmal"><Marke ton={z.deltaH < 0 ? "gefahr-leise" : "ok"}>{signiert(z.deltaH, STD)} {tt(z.deltaH < 0 ? "unter Soll" : "im Soll")}</Marke></span> : null}
                {!leer && z.offenH > 0 ? <Marke ton="warn">{std(z.offenH)} {tt("noch nicht erfasst")}</Marke> : null}
                {leer ? <Marke ton="leer">{tt(z.status === "nicht_erfasst" ? "Einträge stehen noch aus" : "noch keine Messquelle")}</Marke> : null}
                {z.sollQuelle === "leitung" ? <Marke ton="gold">{tt("Soll von der Leitung")}</Marke> : null}
              </span>
            </button>
            {offen === z.nr ? <GliedDetail z={z} basis={basis} darf={darf} setzen={setzen} neu={neu} /> : null}
          </li>
        );
      })}
    </ol>
  );
}
