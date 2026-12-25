// ============================================================
//  ZWILLING-SMART-3 · 25.12.2026 (COORD, 08:55) — « ANGEKÜNDIGT », avec « Einspruch » EN UN APPUI. Une seule pièce pour trois endroits :
//  l'onglet « Smart », la page « Mein Zwilling », la Lage. Clé zwilling:angekuendigt_1225 ; éteinte : rien n'est lu, rien ne se montre.
//   · lit la même porte que « Aufträge des Zwillings » ; les noms sont ceux de MeinZwillingTor.jsx (auftraegeNennen) ;
//   · « Einspruch » : une écriture (neinSagen), puis l'ordre est relu, et la réponse s'écrit dans la ligne touchée (angekuendigt1225.js#einspruchEinlegen) ;
//   · rien d'annoncé : la pièce ne se montre pas ; pas lu : elle le dit.
//   · FONCTIONS-1 (25.12., COORD 12:47) : aussi sur la première page de « Mein digitaler Zwilling » et dans la cloche ; la ligne dit quand ça part, puis « Erledigt bei …: gestoppt ».
// ============================================================
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import { imLeerlauf } from "../../../lib/imLeerlauf.js";
import { rechtOderListe1219 } from "../../../lib/rollenRecht1219.js";
import { AUFTRAG_PORTEN, neinSagen } from "../../../lib/vernetzung/ausfuehren.js";
import { ABLAUF_DOMAENE } from "../../../lib/vernetzung/domaenen.gen.js";
import { gesteVon } from "../../../lib/vernetzung/gesten.js";
import { wirkungLaden } from "../../../lib/vernetzung/lauf.js"; import { darfLohn } from "../../../lib/vernetzung/wirkung/paieMonat1223.js";
import { WORTE } from "../../../lib/vernetzung/wirkung/tuerenWorte1225.js";
import { PLANSPIEL_LEITUNG } from "../../planspiel1215/host/schalter.js";
import { zustandAbonnieren } from "../../zwillingZustand/zustand.js";
import { berlinJetzt, deTag } from "../kern/zeit.js";
import { gestopptAus } from "./auftraege.js";
import { angekuendigtAn, angekuendigtVon, ANTWORT, einspruchEinlegen, naechstesEnde, VORN } from "./angekuendigt1225.js";
import "./angekuendigt1225.css";

const FRAGE = { p_status: ["einspruch_frist"] }, DANACH_MS = 1500;
const PORTEN = {
  lesen: () => AUFTRAG_PORTEN.lesen(FRAGE), nein: (a) => neinSagen(a), stopp: () => AUFTRAG_PORTEN.stopp(), gestenLaden: wirkungLaden, abonnieren: zustandAbonnieren, jetzt: () => Date.now(),
  zustaendig: () => import("./zustaendig.gen.json").then((m) => m.default),
  nennen: (l) => import("./MeinZwillingTor.jsx").then((m) => m.auftraegeNennen(l)),
};
const leitungVon = (profil) => { try { return !!rechtOderListe1219("sonder.vollzugriff", profil, PLANSPIEL_LEITUNG); } catch { return false; } };
const domaeneVon = (id) => (Object.hasOwn(ABLAUF_DOMAENE, id) ? ABLAUF_DOMAENE[id] : null);
const plusTag = (tag) => new Date(Date.parse(`${tag}T12:00:00Z`) + 864e5).toISOString().slice(0, 10);
/** « heute um 21:15 Uhr », « morgen um 08:12 Uhr », sinon « am 27.12.2026 um … » : un délai de 24 h finit presque toujours un autre jour. */
function bisWort(ms, jetzt) { const b = berlinJetzt(ms), h = berlinJetzt(jetzt).tag; return `${b.tag === h ? tt("heute") : b.tag === plusTag(h) ? tt("morgen") : `${tt("am")} ${deTag(b.tag)}`} ${tt("um")} ${b.uhr} ${tt("Uhr")}`; }
/** Trop long pour la phrase, ou « Nicht mehr offen » : la ligne au-dessus le dit déjà. */
const kurz = (w) => { const t = String(w || "").trim(); return t.length <= 60 && !Object.values(WORTE).includes(t) ? t : ""; };
const antwortWort = (antwort, z) => (antwort === "ok" ? `${kurz(z.worauf) ? `${tt("Erledigt bei")} ${kurz(z.worauf)}` : tt("Erledigt")}: ${tt("gestoppt")}.` : tt(ANTWORT[antwort]));

/** Ce qui se voit, sans lecture. `antworten` : { id: "ok" | "nein" | "vorbei" | "offen" }. */
export function AngekuendigtBild({ zeilen, jetzt, laeuft = null, antworten = {}, onEinspruch, alle = false, onAlle, vorn = VORN }) {
  const zeig = alle ? zeilen : zeilen.slice(0, vorn);
  return <>
    <ul className="zan">{zeig.map((z) => {
      const antwort = antworten[z.id], zu = antwort === "ok" || antwort === "offen" || antwort === "vorbei";
      return <li key={z.id} className="zan-zeile" data-angekuendigt={z.id} data-stand={antwort}>
        <div><strong>{tt(z.was)}</strong>{z.worauf ? <small data-worauf="">{z.worauf}</small> : null}
          {zu ? null : <small>{z.angehalten ? `${tt("Angehalten, bis der Bereich wieder startet.")} ${tt("Einspruch bis")} ${bisWort(z.bis, jetzt)}` : `${tt("Geht")} ${bisWort(z.bis, jetzt)} ${tt("von selbst los.")}`}{z.entscheidet ? ` · ${tt(z.entscheidet)}` : ""}</small>}
          {antwort ? <small data-antwort={antwort} role={antwort === "nein" ? "alert" : "status"}>{antwortWort(antwort, z)}</small> : null}</div>
        {zu || z.entscheidet ? null : <button type="button" className="zan-knopf" data-geste="zwilling-einspruch" disabled={!!laeuft} aria-label={[tt("Einspruch"), tt(z.was), z.worauf].filter(Boolean).join(": ")} onClick={() => onEinspruch(z)}>{tt("Einspruch")}</button>}
      </li>; })}</ul>
    {zeilen.length > vorn ? <button type="button" className="zan-mehr" data-geste="zwilling-angekuendigt-alle" aria-expanded={alle} onClick={onAlle}>{alle ? tt("Weniger zeigen") : `${tt("Alle")} ${zeilen.length} ${tt("zeigen")}`}</button> : null}
  </>;
}

/** @param huelle (inhalt, zahl) => élément : le titre de l'endroit · onStand(zahl) : combien de lignes, pour qui montre un nombre à côté · onEinspruch() : après un Einspruch relu · vorn : combien de lignes d'abord */
function Live({ profil, huelle, onStand = null, onEinspruch = null, vorn = VORN, porten = PORTEN }) {
  const [roh, setRoh] = useState(undefined), [neben, setNeben] = useState({ zustaendig: null, gestoppt: null, namen: {} }), [nun, setNun] = useState(() => porten.jetzt()), [laeuft, setLaeuft] = useState(null), [antworten, setAntworten] = useState({}), [alle, setAlle] = useState(false);
  const da = useRef(true), lauf = useRef(Promise.resolve());   // `antworten` : { id: { stand, z } } ; une ligne réglée ici garde sa place et sa réponse jusqu'au départ de l'écran
  const nehmen = useCallback(async (l) => {
    if (!Array.isArray(l)) { if (da.current) { setNun(porten.jetzt()); setRoh(null); } return; }
    const [zustaendig, gestoppt, namen] = l.length ? await Promise.all([porten.zustaendig().catch(() => null), Promise.resolve().then(porten.stopp).then(gestopptAus, () => null), Promise.resolve(porten.nennen(l)).catch(() => ({})), porten.gestenLaden()]) : [null, null, {}];
    if (!da.current) return; setNeben((x) => ({ zustaendig: zustaendig || x.zustaendig, gestoppt, namen: { ...x.namen, ...(namen || {}) } })); setNun(porten.jetzt()); setRoh(l);
  }, [porten]);
  const lesen = useCallback(() => (lauf.current = lauf.current.then(async () => { let l; try { l = await porten.lesen(); } catch { l = null; } await nehmen(l); }, () => {})), [porten, nehmen]);
  useEffect(() => { da.current = true; const halt = imLeerlauf(() => { if (da.current) lesen(); }); return () => { da.current = false; if (typeof halt === "function") halt(); }; }, [lesen]);
  useEffect(() => { let t = null; const ab = porten.abonnieren(() => { clearTimeout(t); t = setTimeout(() => { if (da.current) lesen(); }, DANACH_MS); }); return () => { clearTimeout(t); ab(); }; }, [porten, lesen]);
  const leitung = leitungVon(profil), offen = useMemo(() => (roh == null ? roh : angekuendigtVon(roh, { profil, leitung, jetzt: nun, gesteVon, domaeneVon, lohn: darfLohn(), ...neben })), [roh, neben, nun, profil, leitung]);
  const fertig = useMemo(() => Object.values(antworten).filter((x) => x.stand !== "nein").map((x) => x.z), [antworten]), staende = useMemo(() => Object.fromEntries(Object.entries(antworten).map(([id, x]) => [id, x.stand])), [antworten]);
  const zeilen = useMemo(() => (offen == null && !fertig.length ? offen : [...(offen || []).filter((z) => !fertig.some((f) => f.id === z.id)), ...fertig].sort((a, b) => a.bis - b.bis || String(a.id).localeCompare(String(b.id)))), [offen, fertig]);
  const ende = naechstesEnde(offen);
  useEffect(() => { if (ende === null) return undefined; const t = setTimeout(() => { if (da.current) { setNun(porten.jetzt()); lesen(); } }, Math.min(Math.max(0, ende - porten.jetzt()) + 50, 2 ** 31 - 1)); return () => clearTimeout(t); }, [ende, porten, lesen]);
  const n = zeilen ? zeilen.length : 0; useEffect(() => { if (onStand) onStand(n); }, [n, onStand]);
  const einspruch = async (z) => {
    if (laeuft) return; setLaeuft(z.id);
    try {
      const r = await einspruchEinlegen(z.auftrag, { nein: porten.nein, lesen: porten.lesen }); if (!da.current) return;
      setAntworten((x) => ({ ...x, [z.id]: { stand: r.stand, z } })); if (r.liste) await nehmen(r.liste); if (r.stand === "ok" && onEinspruch) onEinspruch();
    } finally { if (da.current) setLaeuft(null); }
  };
  if (zeilen === undefined) return null;
  if (zeilen === null) return huelle(<p className="zan-leer" data-anker="zwilling.angekuendigt" data-stand="ungelesen">{tt("Nicht gelesen")}: {tt("Aufträge des Zwillings")}</p>, null);
  return n ? huelle(<div data-anker="zwilling.angekuendigt" data-zahl={n}><AngekuendigtBild zeilen={zeilen} jetzt={nun} laeuft={laeuft} antworten={staende} onEinspruch={einspruch} alle={alle} vorn={vorn} onAlle={() => setAlle(!alle)} /></div>, n) : null;
}
export default function Angekuendigt(p) { return angekuendigtAn() && p.profil ? <Live {...p} /> : null; }
