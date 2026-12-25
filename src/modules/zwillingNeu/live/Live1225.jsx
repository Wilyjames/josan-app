// ============================================================
//  LIVE · 25.12.2026 (ZWILLING-SMART-2) — das Band auf « Mein digitaler Zwilling » : eine Zeile je Aktion, sobald sie geschieht. Clé zwilling:live_1225.
//   · oben die jüngsten vier ; « Alles live » : Filter (Profil, Modul, Person), der Tag und der Zeiger der Zeit ;
//   · Anhalten, Zurückziehen und Abspielen bewegen nur den Zeiger : gelesen wird weiter, und was danach kam, steht als Zahl auf « Jetzt » ;
//   · eine Zeile antippen : ihre Metadaten ; « Öffnen » führt zum Schirm, « In der Stadt » zum Haus ;
//   · gelesen wird nur, wenn etwas geschehen ist, und nur, solange das Band zu sehen ist. Nichts wird geschrieben.
// ============================================================
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import { ansichtenVon } from "../../../lib/roles.js";
import { berlinTag, berlinTagPlus, berlinTeile, berlinInstant } from "../../../lib/dates.js";
import { adresseBauen } from "../../../lib/navigation/adresse.js";
import { gesteOeffnen } from "../../planspielFassung/direkt/gesten/anschluss.js";
import { stadtOeffnen, stadtZeigen } from "../../planspielFassung/josan/oeffnen.js";
import DatumFeld from "../../../components/DatumFeld.jsx"; import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { buendeln, dazu, LEER, liveAn, metadaten, ORT, sicht, wahlen, zeileVon } from "./strom.js";
import { RAND_MS, rechtVon, VERLAUF } from "./quelle.js";
import "./live1225.css";

const VORN = 4, SEITE = 40, SCHRITT_MS = 100, TEMPO = 60, WIEDER_MS = 3000, RUHE_MS = 60000, GANZ_MS = 600000;   // GANZ_MS : so oft der ganze Tag, für Zeilen eines Geräts, das ohne Netz war ; WIEDER_MS : nach einer Panne, dann immer seltener ; Abspielen : eine Minute je Sekunde
const zwei = (n) => String(n).padStart(2, "0"), uhr = (ms) => { const t = berlinTeile(new Date(ms)); return `${zwei(t.stunde)}:${zwei(t.minute)}:${zwei(t.sekunde)}`; };
const tagVon = (iso, plus = 0) => { const [j, m, t] = berlinTagPlus(iso, plus).split("-").map(Number); return +berlinInstant(j, m, t); };
const PORTEN = {
  quelle: VERLAUF, jetzt: () => Date.now(), sieht: (view, profil) => { try { return (ansichtenVon(profil) || []).includes(view); } catch { return false; } },
  oeffnen: (view, montag) => gesteOeffnen({ pfad: adresseBauen({ view, montag }) }, window), stadt: (haus) => stadtOeffnen({ haus }), stadtDa: stadtZeigen,
};

const NICHTS = Object.freeze({ fuer: null, liste: Object.freeze([]), stand: null });
/** Liest, solange `an` : zuerst den Tag, dann nur das Neue, sobald es klingelt (klingel.js). `stand` : null = noch nichts, sonst { am, fehlt, mehr }. */
function useStrom({ profil, tag, heute, an, porten }) {
  const [d, setD] = useState(NICHTS), alt = useRef(NICHTS), fuer = `${profil}|${tag}`;
  const lies = useCallback(async (ganz) => {
    const l = alt.current.liste, von = ganz || !l.length ? tagVon(tag) : l[0].am - RAND_MS, r = await porten.quelle.lesen({ von: new Date(von).toISOString(), ...(heute ? {} : { bis: new Date(tagVon(tag, 1)).toISOString() }), profil });
    return { zeilen: r.eintraege.map((e) => zeileVon(e, tt)).filter(Boolean), mehr: r.abgeschnitten };
  }, [profil, tag, heute, porten]);
  useEffect(() => {
    if (!an) return undefined; if (alt.current.fuer !== fuer) alt.current = { ...NICHTS, fuer }; const merke = (x) => { alt.current = x; setD(x); }; let da = true, uhrwerk = 0, laeuft = false, wieder = false, faelle = 0, ganzAm = -Infinity;
    const lauf = async (ganz) => {
      if (laeuft) { wieder = true; return; } laeuft = true; clearTimeout(uhrwerk); const jetzt = porten.jetzt(), alles = ganz || jetzt - ganzAm >= GANZ_MS;
      try { const r = await lies(alles); if (!da) return; faelle = 0; if (alles) ganzAm = jetzt; const a = alt.current; merke({ fuer, liste: dazu(a.liste, r.zeilen), stand: { am: porten.jetzt(), fehlt: false, mehr: r.mehr || !!(a.stand && a.stand.mehr) } }); }
      catch (e) { console.warn("[live]", e && e.message); if (!da) return; faelle += 1; const s = alt.current.stand; merke({ ...alt.current, stand: { am: s ? s.am : null, fehlt: true, mehr: !!(s && s.mehr) } }); }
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

function Zeile({ z, auf, onAuf, profil, porten }) {
  const [nein, setNein] = useState(""), [view, haus] = ORT[z.modul] || [], schirm = view && porten.sieht(view, profil), stadt = haus && porten.stadtDa(profil);
  const oeffne = (f, wort) => { let g; try { g = f(); } catch (e) { console.warn("[live]", e && e.message); g = "fehler"; } setNein(g === false || (typeof g === "string" && g) ? tt(wort) : ""); };
  return <li className="zlv-zeile" data-live={z.id} data-ok={z.ok ? undefined : "nein"}>
    <button type="button" className="zlv-text" aria-expanded={auf} onClick={onAuf}>
      <time dateTime={new Date(z.am).toISOString()}>{uhr(z.am)}</time>
      <span><strong>{z.was}{z.weitere.length ? <em>{z.weitere.length + 1}×</em> : null}</strong>{z.sache ? <span className="zlv-sache">{z.sache}</span> : null}
        {z.vorher || z.nachher ? <span className="zlv-wandel">{z.vorher ? <><s>{z.vorher}</s> <i aria-label={tt("wird zu")}>→</i> </> : null}<b>{z.nachher || tt("entfernt")}</b></span> : null}
        {z.folgen.length ? <span className="zlv-folge">{tt("Löst aus")}: {z.folgen.join(" · ")}</span> : null}
        <small>{[...new Set([z.konto, z.profil, z.modulWort])].filter(Boolean).join(" · ")}{z.ok ? "" : ` · ${tt("abgewiesen")}`}</small></span>
    </button>
    {schirm ? <button type="button" className="zlv-knopf" data-geste="live-oeffnen" aria-label={`${tt("Öffnen")}: ${z.modulWort}`} onClick={() => oeffne(() => porten.oeffnen(view, z.montag || null), "Der Bildschirm ließ sich nicht öffnen.")}>{tt("Öffnen")}</button> : null}
    {nein ? <p className="zlv-nein" role="status">{nein}</p> : null}
    {auf ? <div className="zlv-mehr">{z.grund ? <p>{tt("Grund")}: {z.grund}</p> : null}{z.weitere.length ? <ul>{z.weitere.map((x) => <li key={x.id}><time>{uhr(x.am)}</time><span>{[x.sache, x.nachher].filter(Boolean).join(" · ") || x.was}</span></li>)}</ul> : null}<dl>{metadaten(z).map(([k, v], i) => <div key={i}><dt>{tt(k)}</dt><dd>{v}</dd></div>)}</dl>
      {stadt ? <button type="button" className="zlv-knopf" data-geste="live-stadt" onClick={() => oeffne(() => porten.stadt(haus), "Der Zwilling ließ sich gerade nicht öffnen.")}>{tt("In der Stadt ansehen")}</button> : null}</div> : null}
  </li>;
}
const Wahl = ({ wort, wert, liste, setzen }) => <label className="zlv-wahl"><span>{tt(wort)}</span><JosanWahl value={wert} onChange={(e) => setzen(e.target.value)} aria-label={tt(wort)}><option value="">{tt("Alle")}</option>{liste.map(([k, w]) => <option key={k} value={k}>{w}</option>)}</JosanWahl></label>;

export function LiveBand({ profil, porten = PORTEN }) {
  const wurzel = useRef(null), sieht = useSichtbar(wurzel), [nun, setNun] = useState(() => porten.jetzt()), [gross, setGross] = useState(false), [f, setF] = useState(LEER), [kopf, setKopf] = useState(null), [spielt, setSpielt] = useState(false), [auf, setAuf] = useState(null), [n, setN] = useState(SEITE), [wahlTag, setWahlTag] = useState("");
  const heuteTag = berlinTag(new Date(nun)), tag = wahlTag || heuteTag, heute = tag === heuteTag, { liste, stand } = useStrom({ profil, tag, heute, an: sieht, porten });
  useEffect(() => { if (!sieht) return undefined; const t = setInterval(() => setNun(porten.jetzt()), 1000); return () => clearInterval(t); }, [sieht, porten]);
  const anfang = tagVon(tag), ende = heute ? nun : tagVon(tag, 1) - 1000, zeiger = kopf === null ? ende : Math.min(kopf, ende), an = heute && kopf === null;
  const grenze = useRef({ ende, zeiger }); useEffect(() => { grenze.current = { ende, zeiger }; });
  useEffect(() => { if (!spielt) return undefined; let vor = performance.now(); const t = setInterval(() => { const j = performance.now(), k = grenze.current.zeiger + (j - vor) * TEMPO; vor = j; if (k < grenze.current.ende) setKopf(k); else { setSpielt(false); setKopf(heute ? null : grenze.current.ende); } }, SCHRITT_MS); return () => clearInterval(t); }, [spielt, heute]);
  const amEnde = kopf === null || kopf >= ende, erste = liste.length ? Math.max(anfang, liste[liste.length - 1].am - 5000) : anfang;
  const { bund, danach } = useMemo(() => { const s = sicht(liste, f, kopf); return { bund: buendeln(s.zeilen), danach: s.danach }; }, [liste, f, kopf]), w = useMemo(() => wahlen(liste), [liste]), zeig = bund.slice(0, gross ? n : VORN);
  const jetzt = () => { setSpielt(false); setKopf(null); setWahlTag(""); }, setze = (k) => (x) => { setN(SEITE); setF((y) => ({ ...y, [k]: x })); };
  const wort = !stand ? tt("wird gelesen …") : stand.fehlt ? `${tt("Nicht gelesen")}${stand.am ? `, ${tt("Stand")} ${uhr(stand.am)}` : ""}` : an ? uhr(nun) : `${heute ? "" : `${tag.split("-").reverse().join(".")}, `}${uhr(zeiger)}`;
  return <section ref={wurzel} className="zlv" data-anker="zwilling.live" data-stand={!stand ? "liest" : stand.fehlt ? "ungelesen" : an ? "jetzt" : "zeiger"} data-zahl={liste.length}>
    <header><h3><i aria-hidden="true" />{tt("Live")}</h3><span className="zlv-uhr">{wort}</span>
      {an ? <button type="button" className="zlv-knopf" data-geste="live-halt" onClick={() => setKopf(porten.jetzt())}>{tt("Anhalten")}</button> : <button type="button" className="zlv-knopf" data-art="voll" data-geste="live-jetzt" onClick={jetzt}>{tt("Jetzt")}{heute && danach ? ` · ${danach} ${tt("neu")}` : ""}</button>}</header>
    {gross ? <div className="zlv-steuer"><div className="zlv-filter"><Wahl wort="Profil" wert={f.rolle} liste={w.rolle} setzen={setze("rolle")} /><Wahl wort="Modul" wert={f.modul} liste={w.modul} setzen={setze("modul")} /><Wahl wort="Person" wert={f.konto} liste={w.konto} setzen={setze("konto")} />
      <label className="zlv-wahl"><span>{tt("Tag")}</span><DatumFeld value={tag} max={heuteTag} aria-label={tt("Tag")} onChange={(e) => { const v = e.target.value; if (!v || v > heuteTag) return; setSpielt(false); setKopf(null); setWahlTag(v === heuteTag ? "" : v); }} /></label></div>
      <div className="zlv-zeit"><button type="button" className="zlv-knopf" data-geste="live-abspielen" onClick={() => { if (spielt) setSpielt(false); else { setKopf(amEnde ? erste : kopf); setSpielt(true); } }}>{tt(spielt ? "Anhalten" : "Abspielen")}</button>
        <input type="range" min={anfang} max={Math.max(ende, anfang + 1000)} step={1000} value={zeiger} aria-label={tt("Zeiger der Zeit")} aria-valuetext={uhr(zeiger)} style={{ "--zlv-p": `${((zeiger - anfang) / Math.max(1, ende - anfang)) * 100}%` }} onChange={(e) => { setSpielt(false); const v = Number(e.target.value); setKopf(heute && v >= ende - 1000 ? null : v); }} /></div></div> : null}
    {zeig.length ? <ol aria-label={tt("Live")}>{zeig.map((z) => <Zeile key={z.id} z={z} auf={auf === z.id} onAuf={() => setAuf(auf === z.id ? null : z.id)} profil={profil} porten={porten} />)}</ol>
      : <p className="zlv-leer" role="status">{!stand ? tt("wird gelesen …") : stand.fehlt && !liste.length ? tt("Der Verlauf ließ sich nicht lesen. Der nächste Versuch läuft von selbst.") : liste.length ? tt("Bis hierher gab es nichts, das dazu passt.") : heute ? tt("Heute ist noch nichts geschehen.") : tt("An diesem Tag ist nichts geschehen.")}</p>}
    {gross && stand && stand.mehr ? <p className="zlv-leer">{tt("Gezeigt sind die jüngsten 2 000 Aktionen dieses Tages.")}</p> : null}
    <footer>{gross && bund.length > n ? <button type="button" className="zlv-knopf" onClick={() => setN(n + SEITE)}>{tt("Mehr zeigen")}</button> : null}<button type="button" className="zlv-knopf" data-geste="live-gross" aria-expanded={gross} onClick={() => { if (gross) { setF(LEER); setN(SEITE); jetzt(); } setGross(!gross); }}>{tt(gross ? "Weniger zeigen" : "Alles live")}</button></footer>
  </section>;
}
export default function Live({ profil, porten = PORTEN }) { return liveAn() && porten.quelle.da() && rechtVon(profil) ? <LiveBand key={profil} profil={profil} porten={porten} /> : null; }
