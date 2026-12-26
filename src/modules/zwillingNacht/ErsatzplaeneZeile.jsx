// ============================================================
//  24.12.2026 · T3 (ORDRE DU CHEF, 15:47 ; SMART-ZWILLING-TIEF-1224) — « Für morgen liegen 3 Ersatzpläne bereit. »
//  Une ligne calme sous « Bei dir » : le Zwilling a joué chaque panne de demain et garde un plan de rechange.
//   · le calcul part après l'affichage (imLeerlauf), dans un Worker ; son code n'est chargé qu'alors ;
//   · en attendant, la phrase du dernier calcul de cet appareil (sans nom, merken.js), avec son heure ;
//   · « Ansehen » : une ligne par panne qui ouvre des heures : qui tombe, ce que cela ouvre, ce que le plan fait, son état.
//  Rien n'est écrit, aucun message ne part. Clé éteinte, ou profil sans le Wochenplan : ce composant ne rend rien et ne lit rien.
// ============================================================
import { useEffect, useMemo, useState, useSyncExternalStore } from "react"; import { useWerDaZeichen } from "../../lib/verfuegbarkeit/zeichen1226.js";
import VorschlagMarke from "../gemeinsam/VorschlagMarke1226.jsx"; import { alsVorschlag, NICHT_EINGETRAGEN } from "../../lib/zwilling/alsVorschlag1226.js"; import { tt } from "../../i18n.js";
import LinienIcon from "../gemeinsam/LinienIcon.jsx";
import { imLeerlauf } from "../../lib/imLeerlauf.js";
import { verlaufAkteur } from "../../lib/akteurKarte.js";
import { aktuellerLeser } from "../v2/anschluss/sicht.js";
import { namenAus, fahrzeugeAus, ohneNachweise } from "../einsatzsteuerung/besterPlan/sicht.js";
import { nachtProbeAn, nachtWocheAn, schonAn, nachtTeilenAn } from "./schalter.js";
import { merkAus, merkLesen, merkSchreiben, umWort, morgenVon } from "./merken.js";
import { merkWer } from "../einsatzsteuerung/besterPlan/schalter.js";
import { probeSicht, wocheSicht, schonSicht, haeuserAus } from "./sicht.js";
import { schonSatz } from "./schon.js";
import { eiltGetan, eiltGetanAbonnieren } from "./eilt.js";

// Habillage : la carte de la maison (celle de « Plan senden », besterPlan), une ligne de haut tant qu'on n'ouvre pas. Aucune couleur en dur.
const CSS = `.zep{margin:12px 0 0;padding:10px 16px;border:1px solid var(--linie-weich);border-radius:14px;background:var(--flaeche);color:var(--tinte);min-width:0}
.zep-kopf{display:flex;flex-wrap:wrap;align-items:center;gap:6px 16px;min-width:0}
.zep-kopf>svg{flex:none;color:var(--akzent-tx)}
.zep-satz{flex:1 1 16rem;min-width:0;margin:0;font-size:var(--fs-md);line-height:1.4;overflow-wrap:anywhere}
.zep-um{display:block;font-size:var(--fs-sm);color:var(--tx-muted)}
.zep-kopf button{flex:none;min-height:36px;margin:0;white-space:nowrap}
.zep-liste{margin:10px 0 0;padding:0;list-style:none;border-top:1px solid var(--linie-weich)}
.zep-liste li{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 12px;padding:10px 0;min-width:0;font-size:var(--fs-md);line-height:1.4}
.zep-liste li+li{border-top:1px solid var(--linie-weich)}
.zep-wer{flex:1 1 12rem;min-width:0;font-weight:650;overflow-wrap:anywhere}
.zep-offen{flex:none;color:var(--tx-muted);font-variant-numeric:tabular-nums;white-space:nowrap}
.zep-weg{flex:1 1 100%;min-width:0;color:var(--tx-body);overflow-wrap:anywhere}
.zep-wort{flex:none;font-size:var(--fs-sm);font-weight:650;color:var(--tx-muted)}
.zep-liste li[data-zustand=bereit] .zep-wort{color:var(--akzent-tx)}
.zep-liste li[data-zustand=ohne] .zep-wort{color:var(--zn-rot)}
.zep-woche{display:block;margin-top:2px}
.zep-schon{display:block;margin-bottom:4px;font-weight:650}
.zep-sblock{margin:10px 0 0;padding:10px 0 0;border-top:1px solid var(--linie-weich)}
.zep-sblock h4{margin:0 0 2px;font-size:var(--fs-sm);font-weight:650;color:var(--zn-rot)}
.zep-sblock .zep-liste{margin:0;border-top:0}
.zep-wann{flex:none;color:var(--tx-muted);white-space:nowrap}
.zep-liste li button{flex:none;min-height:36px;margin:4px 0 0}
.zep-wtage{margin:0;padding:10px 0 0;border-top:1px solid var(--linie-weich)}
.zep-wtage h4{margin:0 0 4px;font-size:var(--fs-sm);font-weight:650;color:var(--tx-muted)}
.zep-wtage ul{margin:0;padding:0;list-style:none}
.zep-wtage li{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 12px;padding:6px 0;min-width:0;font-size:var(--fs-md);line-height:1.4}
.zep-wtag{flex:0 0 6.5rem;font-variant-numeric:tabular-nums;color:var(--tx-muted)}
.zep-wtext{flex:1 1 10rem;min-width:0}
.zep-wtage li[data-ton=offen] .zep-wtext{font-weight:650}
.zep-wschwer{flex:1 1 100%;min-width:0;color:var(--tx-body);overflow-wrap:anywhere}
.zep-wschwer b{color:var(--zn-rot);font-weight:650}
.zep-fuss{margin:0;padding:10px 0 2px;border-top:1px solid var(--linie-weich);font-size:var(--fs-sm);line-height:1.4;color:var(--tx-muted)}
@media (max-width:620px){.zep{padding:12px 14px}.zep-kopf button{flex:1 1 100%;min-height:44px;justify-content:center}}`;

/** Ce qui se voit, sans état. `sicht` : probeSicht(…) | null ; `merk` : le souvenir de l'appareil | null. */
export function ErsatzplaeneBild({ sicht, merk = null, um = null, jetzt = 0, auf = false, onAuf = null, woche = null, schon = null, onPlan = null, laeuft = true, ungeprueft = "" }) {
  const satz = sicht ? sicht.satz : merk ? merk.satz : "";
  if (!satz) return null;
  const alt = !sicht && merk, zeilen = sicht ? sicht.zeilen : [];
  return (<>
    <style>{CSS}</style>
    <section className="zep no-print" data-anker="lage.ersatzplaene" data-vorschlag={zeilen.length ? "" : undefined} aria-label={tt("Ersatzpläne")}>
      {zeilen.length ? <VorschlagMarke noch={NICHT_EINGETRAGEN} /> : null}
      <div className="zep-kopf">
        <LinienIcon name="schild" size={18} />
        <p className="zep-satz" role="status">{sicht && schon ? <span className="zep-schon" data-anker="lage.ersatzplaene-schon">{tt(schonSatz(schon.zeilen))}</span> : null}{tt(satz)}{woche ? <span className="zep-woche" data-anker="lage.ersatzplaene-woche">{tt(woche.satz)}</span> : null}{sicht && ungeprueft ? <span className="zep-woche" data-anker="lage.ersatzplaene-ungeprueft">{tt(ungeprueft)}</span> : null}
          <span className="zep-um">{alt ? `${tt("Gerechnet")} ${tt(umWort(merk.um, jetzt))}.${laeuft ? ` ${tt("Wird gerade neu gerechnet.")}` : ""}` : um ? `${tt("Gerechnet")} ${tt(umWort(um, jetzt))}.` : ""}</span></p>
        {sicht && (zeilen.length > 0 || sicht.fuss) && onAuf ? <button type="button" className="btn-ghost" aria-expanded={auf} data-geste="ersatzplaene-ansehen" onClick={onAuf}>{auf ? tt("Schließen") : tt(zeilen.length === 1 ? "Ersatzplan ansehen" : "Ersatzpläne ansehen")}</button> : null}
      </div>
      {sicht && auf ? <>
        {schon ? <div className="zep-sblock" data-anker="lage.ersatzplaene-schon-liste"><h4>{tt("Schon ausgefallen")}</h4>
          <ul className="zep-liste">{schon.zeilen.map((z) => (
            <li key={z.key} data-zustand={z.zustand}>
              <span className="zep-wer">{z.wer}</span><span className="zep-wann">{z.wann}</span><span className="zep-offen">{z.offen}</span><span className="zep-wort">{tt(z.wort)}</span>
              <span className="zep-weg">{tt(alsVorschlag(z.weg))}</span>
              {onPlan ? <button type="button" className="btn-ghost" data-geste="ersatzplan-oeffnen" onClick={() => onPlan(z.plan)}>{tt("Ersatzplan öffnen")}</button> : null}
            </li>))}</ul></div> : null}
        {zeilen.length > 0 ? <ul className="zep-liste" data-anker="lage.ersatzplaene-liste">{zeilen.map((z) => (
          <li key={z.key} data-zustand={z.zustand}>
            <span className="zep-wer">{tt("Fällt aus")}: {z.wer}</span><span className="zep-offen">{z.offen}</span><span className="zep-wort">{tt(z.wort)}</span>
            <span className="zep-weg">{tt(alsVorschlag(z.weg))}</span>
          </li>))}</ul> : null}
        {woche ? <div className="zep-wtage" data-anker="lage.ersatzplaene-wochentage"><h4>{tt("Die Tage danach")}</h4>
          <ul>{woche.tage.map((t) => (
            <li key={t.tag} data-ton={t.ton}><span className="zep-wtag">{t.wort}</span><span className="zep-wtext">{tt(t.text)}</span>
              {t.schwer.map((x) => <span key={x.key} className="zep-wschwer"><b>{tt(x.wort)}</b>: {x.wer}, {x.offen}. {tt(alsVorschlag(x.weg))}</span>)}</li>))}</ul></div> : null}
        {sicht.fuss ? <p className="zep-fuss">{tt(sicht.fuss)}</p> : null}
      </> : null}
    </section>
  </>);
}

/** Les semaines de la coque (hand/leihe.js), une demi-seconde après le geste : elle s'est redessinée. null : pas de coque ici. */
async function frischePlan() { await new Promise((ok) => setTimeout(ok, 500)); const f = (await import("../planspiel1215/host/plan1222/hand/leihe.js")).handLeihe(); return f && Array.isArray(f.weeks) ? f.weeks : null; }
/**
 * @param holen   porte de banc : () => Promise<{ probe, stand } | null> (défaut : rechnen.js, chargé à la demande)
 * @param holenWoche  porte de banc du lot 3 : () => Promise<{ woche, stand } | null>
 * @param teilen  porte de banc du lot 4a : { lesen(tag), schreiben(merk, { schon }), woche(ms)? } (défaut : teilen.js, chargé seulement clé allumée)
 * @param darf    porte de banc : le profil voit le Wochenplan (défaut : le lecteur des droits de l'app)
 */
export default function ErsatzplaeneZeile({ jetzt = null, holen = null, darf = null, offen = false, holenWoche = null, holenSchon = null, zeigen = null, teilen = null }) {
  const an = nachtProbeAn() && (darf == null ? !!aktuellerLeser().darf.plan : !!darf);
  const wer = useMemo(() => { const a = verlaufAkteur() || {}; return `${a.drole || ""}|${a.email || a.id || a.name || ""}`; }, []);
  // le souvenir de l'appareil, lu une fois à l'ouverture, avec l'heure de cette ouverture
  const [start] = useState(() => { const ms = jetzt == null ? Date.now() : jetzt; return { ms, merk: an ? merkLesen(merkWer(wer), morgenVon(ms)) : null }; });
  const [geteilt, setGeteilt] = useState(null), [laeuft, setLaeuft] = useState(true);   // laeuft : faux quand cet appareil ne peut pas calculer (l'état du plan n'y est pas)   // lot 4a : le résultat qu'un autre bureau a déjà calculé
  const wd = useWerDaZeichen(), giltNoch = (x) => (x && x.wd === wd ? x : null);   // « Wer ist da? » : eine Antwort ändert sich, die Pläne von vorher verschwinden und werden neu gerechnet
  const [ergRoh, setErg] = useState(null), erg = giltNoch(ergRoh), [auf, setAuf] = useState(offen), [woRoh, setWo] = useState(null), wo = giltNoch(woRoh), mitWoche = an && nachtWocheAn(), [woNacht, setWoNacht] = useState(null), [scRoh, setSc] = useState(null), sc = giltNoch(scRoh), mitSchon = an && schonAn();
  useEffect(() => {
    if (!an) return undefined;
    let lebt = true;
    let halt2 = null;
    // un passage : → true si le calcul a rendu un résultat lu
    const rechne = async (T, schon) => {
      const f = holen || (await import("./rechnen.js")).probeHolen, r = await f(jetzt == null ? {} : { jetzt });
      if (!lebt || !r || !r.probe || !r.probe.gelesen) return false;
      const um = Date.now(), merk = merkAus(r.probe, um); setErg({ ...r, um, wd }); merkSchreiben(merkWer(wer), merk);
      if (T) T.schreiben(merk, { schon }).catch(() => {});   // seulement s'il dit autre chose que le résultat partagé
      return true;
    };
    const los = async () => {
      try {
        // lot 4a : d'abord ce que le serveur garde (une lecture) : la phrase est là avant le calcul de cet appareil
        const T = teilen || (nachtTeilenAn() ? await import("./teilen.js").then((m) => ({ lesen: m.geteiltLesen, schreiben: m.geteiltSchreiben, woche: m.geteilteWoche })) : null);
        const schon = T ? await T.lesen(morgenVon(start.ms)).catch(() => null) : null;
        if (lebt && schon) setGeteilt(schon);
        if (T && T.woche && nachtWocheAn()) T.woche(start.ms).then((x) => { if (lebt && x) setWoNacht(x); }, () => {});   // la semaine jouée cette nuit par le serveur : là avant le calcul de cet appareil
        // l'état du plan peut ne pas être encore là : on réessaie quand l'app l'annonce (wiederholen.js)
        const [AS, W] = await Promise.all([import("../v2/anschluss/appStand.js"), import("./wiederholen.js")]);
        const w = await W.mitWiederholung(() => rechne(T, schon), { abonnieren: AS.appStandAbonnieren, bereit: () => { const st = AS.appStand(); return !!st && Array.isArray(st.weeks); }, lebt: () => lebt });
        halt2 = w.halt;
        if (!lebt) w.halt(); else if (!w.erster) setLaeuft(false);   // la phrase gardée reste, sans promettre un calcul qui ne vient pas
      } catch (e) { console.warn("[nacht-probe] nicht gerechnet", e); if (lebt) setLaeuft(false); }
    };
    const halt = imLeerlauf(los, 4000);
    return () => { lebt = false; if (typeof halt === "function") halt(); if (halt2) halt2(); };
  }, [an, wer, holen, jetzt, teilen, start.ms, wd]);
  // lot 3 : la semaine part seulement quand demain est à l'écran, de nouveau au repos
  const da = !!erg;
  useEffect(() => {
    if (!mitWoche || !da) return undefined;
    let lebt = true;
    const los = async () => {
      try { const f = holenWoche || (await import("./rechnen.js")).wocheHolen, r = await f(jetzt == null ? {} : { jetzt }); if (lebt && r && r.woche && r.woche.gelesen) setWo({ ...r, wd }); } catch (e) { console.warn("[nacht-probe] Woche nicht gerechnet", e); }
    };
    const halt = imLeerlauf(los, 4000);
    return () => { lebt = false; if (typeof halt === "function") halt(); };
  }, [mitWoche, da, holenWoche, jetzt, wd]);
  // lot 2c : ce qui est déjà tombé, dès que demain est à l'écran ; relu quand la carte « Ersatz jetzt entscheiden » vient de changer le plan (lot 6f)
  const getan = useSyncExternalStore(eiltGetanAbonnieren, eiltGetan, eiltGetan);
  useEffect(() => {
    if (!mitSchon || !da) return undefined;
    let lebt = true;
    (async () => { try {
      // après un geste : le plan que la coque tient à cet instant ; l'état commun de la Lage n'est relu que toutes les cinq minutes
      const weeks = getan ? await frischePlan() : null; if (!lebt) return;
      const f = holenSchon || (await import("./rechnen.js")).schonHolen, r = await f({ ...(jetzt == null ? {} : { jetzt }), ...(weeks ? { weeks } : {}) }); if (lebt && r && r.gelesen) setSc({ ...r, wd });
    } catch (e) { console.warn("[nacht-probe] Schon ausgefallen nicht gerechnet", e); } })();
    return () => { lebt = false; };
  }, [mitSchon, da, holenSchon, jetzt, getan, wd]);
  // lot 6c : au niveau 4, ce que Wily ne peut plus annoncer à temps monte devant « Bei dir » ; relu chaque minute, l'heure avance
  useEffect(() => {
    if (!sc) return undefined;
    let lebt = true;
    const los = async () => { try { const [ST, E] = await Promise.all([import("./sofortStufe.js"), import("./eilt.js")]); const l = ST.ersatzStufeAn() ? await ST.eiltLesen(sc) : []; if (lebt) E.eiltSetzen(l); } catch (e) { console.warn("[ersatz] Eiliges nicht gelesen", e); } };
    los(); const t = setInterval(los, 60000);
    return () => { lebt = false; clearInterval(t); import("./eilt.js").then((E) => E.eiltSetzen([])).catch(() => {}); };
  }, [sc]);
  const schon = useMemo(() => (sc ? schonSicht(sc, { name: namenAus(sc.stand), fahrzeug: fahrzeugeAus(sc.stand) }) : null), [sc]);
  const onPlan = (panne) => { (zeigen ? Promise.resolve(zeigen) : import("./sofortZeigen.jsx").then((m) => m.sofortZeigen))
    .then((f) => f({ panne })).catch((e) => console.warn("[nacht-probe] Ersatzplan nicht gezeigt", e)); };
  const woche = useMemo(() => (wo ? wocheSicht(wo.woche, { name: namenAus(wo.stand), fahrzeug: fahrzeugeAus(wo.stand), haus: haeuserAus(wo.stand) }) : wocheSicht(woNacht)), [wo, woNacht]);
  const sicht = useMemo(() => (erg ? probeSicht(erg.probe, { name: namenAus(erg.stand), fahrzeug: fahrzeugeAus(erg.stand), haus: haeuserAus(erg.stand) }) : null), [erg]);
  if (!an) return null;
  return <ErsatzplaeneBild sicht={sicht} merk={start.merk || geteilt} um={erg ? erg.um : null} jetzt={erg ? Math.max(start.ms, erg.um) : start.ms} auf={auf} onAuf={() => setAuf(!auf)} woche={woche} schon={schon} onPlan={onPlan} laeuft={laeuft} ungeprueft={erg ? ohneNachweise(erg.probe) : ""} />;
}
