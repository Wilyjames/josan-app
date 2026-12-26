// ============================================================
//  LIVE · 25.12.2026 (ZWILLING-SMART-2) — das Band auf « Mein digitaler Zwilling » : eine Zeile je Aktion, sobald sie geschieht. Clé zwilling:live_1225.
//   · oben die jüngsten vier ; « Alles live » : Filter (Profil, Modul, Person), der Tag und der Zeiger der Zeit ;
//   · Anhalten, Zurückziehen und Abspielen bewegen nur den Zeiger : gelesen wird weiter, und was danach kam, steht als Zahl auf « Jetzt » ;
//   · « Letzte 5 Stunden » (Chef, 25.12.) : der Zeiger geht fünf Stunden zurück, auch über Mitternacht ; « Abspielen » überspringt dort die Leere und sagt es, « Echtzeit » nicht ;
//   · geschieht nichts, steht da, seit wann, und darunter bleiben die letzten Zeilen mit ihrem Alter ;
//   · eine Zeile antippen : ihre Metadaten ; « Öffnen » führt zum Schirm, « In der Stadt » zum Haus ;
//   · gelesen wird nur, wenn etwas geschehen ist, und nur, solange das Band zu sehen ist. Nichts wird geschrieben.
// ============================================================
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import { ansichtenVon } from "../../../lib/roles.js";
import { berlinTag, berlinTagPlus, berlinTeile, berlinInstant } from "../../../lib/dates.js";
import { adresseBauen } from "../../../lib/navigation/adresse.js";
import { gesteOeffnen } from "../../planspielFassung/direkt/gesten/anschluss.js";
import { stadtZeigen } from "../../planspielFassung/josan/oeffnen.js";
import DatumFeld from "../../../components/DatumFeld.jsx"; import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { buendeln, dazu, FUENF_MS, LEER, liveAn, metadaten, MIN, ORT, passt, sicht, spielSchritt, vorWann, wahlen, zeileVon } from "./strom.js";
import { RAND_MS, rechtVon, VERLAUF } from "./quelle.js";
import { inDieStadt } from "./stadt.js";
import "./live1225.css";

const VORN = 4, SEITE = 40, SCHRITT_MS = 100, TEMPO = 60, WIEDER_MS = 3000, RUHE_MS = 60000, GANZ_MS = 600000;   // GANZ_MS : so oft der ganze Tag, für Zeilen eines Geräts, das ohne Netz war ; WIEDER_MS : nach einer Panne, dann immer seltener ; Abspielen : eine Minute je Sekunde
const zwei = (n) => String(n).padStart(2, "0"), uhr = (ms) => { const t = berlinTeile(new Date(ms)); return `${zwei(t.stunde)}:${zwei(t.minute)}:${zwei(t.sekunde)}`; };
const mitZahl = (wort, n) => tt(wort).replace("{n}", String(n)), alter = (am, jetzt) => { const [w, n] = vorWann(am, jetzt); return mitZahl(w, n); }, hm = (ms) => uhr(ms).slice(0, 5);
const dauer = (ms) => { const m = Math.round(ms / MIN), h = Math.floor(m / 60); return [h ? `${h} ${tt("Std.")}` : "", m % 60 || !h ? `${m % 60} ${tt("Min.")}` : ""].filter(Boolean).join(" "); };
const tagVon = (iso, plus = 0) => { const [j, m, t] = berlinTagPlus(iso, plus).split("-").map(Number); return +berlinInstant(j, m, t); };
const PORTEN = {
  quelle: VERLAUF, jetzt: () => Date.now(), sieht: (view, profil) => { try { return (ansichtenVon(profil) || []).includes(view); } catch { return false; } },
  oeffnen: (view, montag) => gesteOeffnen({ pfad: adresseBauen({ view, montag }) }, window), stadt: inDieStadt, stadtDa: stadtZeigen,
};

const NICHTS = Object.freeze({ fuer: null, liste: Object.freeze([]), stand: null });
/** Liest, solange `an` : zuerst den Tag, dann nur das Neue, sobald es klingelt (klingel.js). `stand` : null = noch nichts, sonst { am, fehlt, mehr }. */
function useStrom({ profil, tag, heute, an, porten }) {
  const [d, setD] = useState(NICHTS), alt = useRef(NICHTS), fuer = `${profil}|${tag}`;
  const lies = useCallback(async (ganz) => {
    const l = alt.current.liste, von = ganz || !l.length ? (heute ? Math.min(tagVon(tag), porten.jetzt() - FUENF_MS - RAND_MS) : tagVon(tag)) : l[0].am - RAND_MS, r = await porten.quelle.lesen({ von: new Date(von).toISOString(), ...(heute ? {} : { bis: new Date(tagVon(tag, 1)).toISOString() }), profil });
    return { zeilen: r.eintraege.map((e) => zeileVon(e, tt)).filter(Boolean), mehr: r.abgeschnitten, abAm: r.abAm ?? null };
  }, [profil, tag, heute, porten]);
  useEffect(() => {
    if (!an) return undefined; if (alt.current.fuer !== fuer) alt.current = { ...NICHTS, fuer }; const merke = (x) => { alt.current = x; setD(x); }; let da = true, uhrwerk = 0, laeuft = false, wieder = false, faelle = 0, ganzAm = -Infinity;
    const lauf = async (ganz) => {
      if (laeuft) { wieder = true; return; } laeuft = true; clearTimeout(uhrwerk); const jetzt = porten.jetzt(), alles = ganz || jetzt - ganzAm >= GANZ_MS;
      try { const r = await lies(alles); if (!da) return; faelle = 0; if (alles) ganzAm = jetzt; const a = alt.current; merke({ fuer, liste: dazu(a.liste, r.zeilen), stand: { am: porten.jetzt(), fehlt: false, mehr: r.mehr || !!(a.stand && a.stand.mehr), abAm: alles ? r.abAm : (a.stand && a.stand.abAm) ?? r.abAm } }); }
      catch (e) { console.warn("[live]", e && e.message); if (!da) return; faelle += 1; const s = alt.current.stand; merke({ ...alt.current, stand: { am: s ? s.am : null, fehlt: true, mehr: !!(s && s.mehr), abAm: s ? s.abAm : null } }); }
      finally { laeuft = false; }
      if (!da) return; if (wieder) { wieder = false; lauf(false); } else if (faelle) uhrwerk = setTimeout(() => lauf(false), Math.min(RUHE_MS, WIEDER_MS * 2 ** (faelle - 1)));
    };
    lauf(false); const ab = heute ? porten.quelle.horchen(() => { if (da) lauf(false); }) : null; return () => { da = false; clearTimeout(uhrwerk); if (ab) ab(); };
  }, [an, lies, fuer, heute, porten]);
  return d.fuer === fuer ? d : NICHTS;   // ein anderer Tag : nie die Zeilen von vorhin
}
/** Nur lesen, was jemand sieht : das Band im Bild und die App im Vordergrund. */
function useSichtbar(ref) {
  const [im, setIm] = useState(false), [vorn, setVorn] = useState(() => document.visibilityState !== "hidden");
  useEffect(() => { const f = () => setVorn(document.visibilityState !== "hidden"); document.addEventListener("visibilitychange", f); return () => document.removeEventListener("visibilitychange", f); }, []);
  useEffect(() => { if (!ref.current || typeof IntersectionObserver !== "function") { setIm(true); return undefined; } const o = new IntersectionObserver((l) => setIm(l[l.length - 1].isIntersecting)); o.observe(ref.current); return () => o.disconnect(); }, [ref]);
  return im && vorn;
}

function Zeile({ z, alt, auf, onAuf, profil, porten }) {
  const [nein, setNein] = useState(""), [view, haus] = ORT[z.modul] || [], schirm = view && porten.sieht(view, profil), stadt = haus && porten.stadtDa(profil);
  const oeffne = (f, wort) => { let g; try { g = f(); } catch (e) { console.warn("[live]", e && e.message); g = "fehler"; } setNein(g === false || (typeof g === "string" && g) ? tt(wort) : ""); };
  return <li className="zlv-zeile" data-live={z.id} data-ok={z.ok ? undefined : "nein"}>
    <button type="button" className="zlv-text" aria-expanded={auf} onClick={onAuf}>
      <time dateTime={new Date(z.am).toISOString()}>{uhr(z.am)}{alt ? <small>{alt}</small> : null}</time>
      <span><strong>{z.was}{z.weitere.length ? <em>{z.weitere.length + 1}×</em> : null}</strong>{z.sache ? <span className="zlv-sache">{z.sache}</span> : null}
        {z.vorher || z.nachher ? <span className="zlv-wandel">{z.vorher ? <><s>{z.vorher}</s> <i aria-label={tt("wird zu")}>→</i> </> : null}<b>{z.nachher || tt("entfernt")}</b></span> : null}
        {z.folgen.length ? <span className="zlv-folge">{tt("Löst aus")}: {z.folgen.join(" · ")}</span> : null}
        <small>{[...new Set([z.konto, z.profil, z.modulWort])].filter(Boolean).join(" · ")}{z.ok ? "" : ` · ${tt("abgewiesen")}`}</small></span>
    </button>
    {schirm ? <button type="button" className="zlv-taste" data-geste="live-oeffnen" aria-label={`${tt("Öffnen")}: ${z.modulWort}`} onClick={() => oeffne(() => porten.oeffnen(view, z.montag || null), "Der Bildschirm ließ sich nicht öffnen.")}>{tt("Öffnen")}</button> : null}
    {nein ? <p className="zlv-nein" role="status">{nein}</p> : null}
    {auf ? <div className="zlv-mehr">{z.grund ? <p>{tt("Grund")}: {z.grund}</p> : null}{z.weitere.length ? <ul>{z.weitere.map((x) => <li key={x.id}><time>{uhr(x.am)}</time><span>{[x.sache, x.nachher].filter(Boolean).join(" · ") || x.was}</span></li>)}</ul> : null}<dl>{metadaten(z).map(([k, v], i) => <div key={i}><dt>{tt(k)}</dt><dd>{v}</dd></div>)}</dl>
      {stadt ? <button type="button" className="zlv-taste" data-geste="live-stadt" onClick={() => oeffne(() => porten.stadt(haus, z.am), "Der Zwilling ließ sich gerade nicht öffnen.")}>{tt("In der Stadt ansehen")}</button> : null}</div> : null}
  </li>;
}
const Wahl = ({ wort, wert, liste, setzen }) => <label className="zlv-wahl"><span>{tt(wort)}</span><JosanWahl value={wert} onChange={(e) => setzen(e.target.value)} aria-label={tt(wort)}><option value="">{tt("Alle")}</option>{liste.map(([k, w]) => <option key={k} value={k}>{w}</option>)}</JosanWahl></label>;

export function LiveBand({ profil, porten = PORTEN }) {
  const wurzel = useRef(null), sieht = useSichtbar(wurzel), [nun, setNun] = useState(() => porten.jetzt()), [gross, setGross] = useState(false), [f, setF] = useState(LEER), [kopf, setKopf] = useState(null), [spielt, setSpielt] = useState(false), [auf, setAuf] = useState(null), [n, setN] = useState(SEITE), [wahlTag, setWahlTag] = useState(""), [fuenf, setFuenf] = useState(false), [echt, setEcht] = useState(false), [leer, setLeer] = useState(0);
  const heuteTag = berlinTag(new Date(nun)), tag = wahlTag || heuteTag, heute = tag === heuteTag, { liste, stand } = useStrom({ profil, tag, heute, an: sieht, porten });
  useEffect(() => { if (!sieht) return undefined; const t = setInterval(() => setNun(porten.jetzt()), 1000); return () => clearInterval(t); }, [sieht, porten]);
  // auf die Minute : das Bild rechnet nicht jede Sekunde neu
  const ab5 = Math.floor((nun - FUENF_MS) / MIN) * MIN, anfang = !heute ? tagVon(tag) : fuenf ? ab5 : Math.min(tagVon(tag), ab5), ende = heute ? nun : tagVon(tag, 1) - 1000, zeiger = kopf === null ? ende : Math.max(anfang, Math.min(kopf, ende)), an = heute && kopf === null;
  const amEnde = kopf === null || kopf >= ende, erste = liste.length ? Math.max(anfang, liste[liste.length - 1].am - 5000) : anfang;
  const { bund, danach } = useMemo(() => { const s = sicht(liste, f, kopf, anfang); return { bund: buendeln(s.zeilen), danach: s.danach }; }, [liste, f, kopf, anfang]), w = useMemo(() => wahlen(liste), [liste]);
  const zahl5 = useMemo(() => (heute ? liste.filter((z) => z.am >= ab5 && passt(z, f)).length : 0), [liste, f, ab5, heute]), alle = useMemo(() => buendeln(sicht(liste, f, null, anfang).zeilen).reverse(), [liste, f, anfang]);
  const zeiten = useMemo(() => alle.map((z) => z.am), [alle]), folgt = kopf === null ? [] : alle.filter((z) => z.am > zeiger), vorschau = fuenf && !spielt && !bund.length && folgt.length > 0, zeig = vorschau ? folgt.slice(0, gross ? n : VORN) : bund.slice(0, gross ? n : VORN);
  const grenze = useRef({ ende, zeiger, zeiten }); useEffect(() => { grenze.current = { ende, zeiger, zeiten }; });
  useEffect(() => {
    if (!spielt) return undefined; let vor = performance.now(), s = { k: grenze.current.zeiger, halt: 0 };
    const t = setInterval(() => { const j = performance.now(), dt = j - vor, g = grenze.current; vor = j; if (fuenf && !echt) { s = spielSchritt({ ...s, k: Math.max(s.k, g.zeiger) }, dt, g.zeiten, g.ende); setLeer(s.leer || 0); } else s = { k: g.zeiger + dt * (fuenf ? 1 : TEMPO) };
      if (s.k < g.ende) setKopf(s.k); else { setSpielt(false); setLeer(0); setKopf(heute ? null : g.ende); } }, SCHRITT_MS); return () => clearInterval(t);
  }, [spielt, heute, fuenf, echt]);
  const letzte = zeiten[zeiten.length - 1], still = an && stand && !stand.fehlt && zeiten.length > 0 && nun - letzte >= MIN, zurueck5 = () => { setWahlTag(""); setLeer(0); setN(SEITE); setFuenf(true); setSpielt(false); setKopf(porten.jetzt() - FUENF_MS); };
  const spielen = () => { setLeer(0); if (spielt) setSpielt(false); else { setKopf(amEnde ? (fuenf ? anfang : erste) : zeiger); setSpielt(true); } };
  const jetzt = () => { setSpielt(false); setFuenf(false); setLeer(0); setKopf(null); setWahlTag(""); }, setze = (k) => (x) => { setN(SEITE); setF((y) => ({ ...y, [k]: x })); };
  const wort = !stand ? tt("wird gelesen …") : stand.fehlt ? `${tt("Nicht gelesen")}${stand.am ? `, ${tt("Stand")} ${uhr(stand.am)}` : ""}` : an ? uhr(nun) : `${!heute ? `${tag.split("-").reverse().join(".")}, ` : zeiger < tagVon(heuteTag) ? `${tt("gestern")}, ` : ""}${uhr(zeiger)}`;
  return <section ref={wurzel} className="zlv" data-anker="zwilling.live" data-stand={!stand ? "liest" : stand.fehlt ? "ungelesen" : an ? "jetzt" : "zeiger"} data-zahl={liste.length} data-fuenf={fuenf ? "" : undefined}>
    <header><h3><i aria-hidden="true" />{tt("Live")}</h3><span className="zlv-uhr">{wort}</span>
      {an ? <button type="button" className="zlv-taste" data-geste="live-halt" onClick={() => setKopf(porten.jetzt())}>{tt("Anhalten")}</button> : <button type="button" className="zlv-taste" data-art="voll" data-geste="live-jetzt" onClick={jetzt}>{tt("Jetzt")}{heute && !fuenf && danach ? ` · ${danach} ${tt("neu")}` : ""}</button>}
      {fuenf && !an ? null : <button type="button" className="zlv-taste" data-geste="live-fuenf" onClick={zurueck5}>{tt("Letzte 5 Stunden")}</button>}</header>
    {heute && stand && !(stand.fehlt && !liste.length) ? <p className="zlv-lage" data-anker="zwilling.live.lage">{still ? <><b>{tt("Seit {n} nichts Neues").replace("{n}", hm(letzte))}</b> · </> : null}<span>{stand.abAm != null && stand.abAm > ab5 ? `${tt("Mindestens")} ` : ""}{zahl5.toLocaleString("de-DE")} {tt(zahl5 === 1 ? "Vorgang" : "Vorgänge")} {tt("in 5 Stunden")}</span></p> : null}
    {gross ? <div className="zlv-steuer"><div className="zlv-filter"><Wahl wort="Profil" wert={f.rolle} liste={w.rolle} setzen={setze("rolle")} /><Wahl wort="Modul" wert={f.modul} liste={w.modul} setzen={setze("modul")} /><Wahl wort="Person" wert={f.konto} liste={w.konto} setzen={setze("konto")} />
      <label className="zlv-wahl"><span>{tt("Tag")}</span><DatumFeld value={tag} max={heuteTag} aria-label={tt("Tag")} onChange={(e) => { const v = e.target.value; if (!v || v > heuteTag) return; setSpielt(false); setFuenf(false); setLeer(0); setKopf(null); setWahlTag(v === heuteTag ? "" : v); }} /></label></div></div> : null}
    {gross || fuenf ? <div className="zlv-lauf"><div className="zlv-schieber"><button type="button" className="zlv-taste" data-geste="live-abspielen" onClick={spielen}>{tt(spielt ? "Anhalten" : "Abspielen")}</button>
        <input type="range" min={anfang} max={Math.max(ende, anfang + 1000)} step={1000} value={zeiger} aria-label={tt("Zeiger der Zeit")} aria-valuetext={uhr(zeiger)} style={{ "--zlv-p": `${((zeiger - anfang) / Math.max(1, ende - anfang)) * 100}%` }} onChange={(e) => { setSpielt(false); setLeer(0); const v = Number(e.target.value); setKopf(heute && v >= ende - 1000 ? null : v); }} /></div>
      {fuenf ? <div className="zlv-tempo"><span role="group" aria-label={tt("Tempo")}>{[[false, "Zeitraffer"], [true, "Echtzeit"]].map(([v, x]) => <button key={x} type="button" className="zlv-taste" aria-pressed={echt === v} data-geste={v ? "live-echt" : "live-raffer"} onClick={() => { setLeer(0); setEcht(v); }}>{tt(x)}</button>)}</span>
        <p className="zlv-nichts" data-anker="zwilling.live.tempo">{spielt && leer ? `${tt("Übersprungen")}: ${dauer(leer)} ${tt("ohne Vorgang")}` : kopf !== null && folgt.length ? (echt ? `${tt("Eine Sekunde ist eine Sekunde")}. ${tt("Nächster Vorgang um {n}").replace("{n}", hm(folgt[0].am))}` : tt("Leere Zeit wird übersprungen.")) : kopf !== null ? tt("Danach ist nichts mehr geschehen.") : ""}</p></div> : null}</div> : null}
    {vorschau ? <p className="zlv-nichts">{tt("Als Nächstes")}</p> : null}
    {zeig.length ? <ol aria-label={tt("Live")} data-vorschau={vorschau ? "" : undefined}>{zeig.map((z) => <Zeile key={z.id} z={z} alt={heute ? alter(z.am, nun) : ""} auf={auf === z.id} onAuf={() => setAuf(auf === z.id ? null : z.id)} profil={profil} porten={porten} />)}</ol>
      : <p className="zlv-nichts" role="status">{!stand ? tt("wird gelesen …") : stand.fehlt && !liste.length ? tt("Der Verlauf ließ sich nicht lesen. Der nächste Versuch läuft von selbst.") : liste.length ? tt("Bis hierher gab es nichts, das dazu passt.") : heute ? tt(fuenf || tagVon(tag) > ab5 ? "In den letzten 5 Stunden ist nichts geschehen." : "Heute ist noch nichts geschehen.") : tt("An diesem Tag ist nichts geschehen.")}</p>}
    {gross && stand && stand.mehr ? <p className="zlv-nichts">{tt("Gezeigt sind die jüngsten 2 000 Aktionen dieses Tages.")}</p> : null}
    <footer>{gross && bund.length > n ? <button type="button" className="zlv-taste" onClick={() => setN(n + SEITE)}>{tt("Mehr zeigen")}</button> : null}<button type="button" className="zlv-taste" data-geste="live-gross" aria-expanded={gross} onClick={() => { if (gross) { setF(LEER); setN(SEITE); jetzt(); } setGross(!gross); }}>{tt(gross ? "Weniger zeigen" : "Alles live")}</button></footer>
  </section>;
}
export default function Live({ profil, porten = PORTEN }) { return liveAn() && porten.quelle.da() && rechtVon(profil) ? <LiveBand key={profil} profil={profil} porten={porten} /> : null; }
