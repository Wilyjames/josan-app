// ============================================================
//  Z2-STEUERUNG — L'HÔTE : lit une fois, se relit au signal du serveur (« zwilling »), au retour sur la page et chaque minute ; porte les gestes.
//  Un geste à la fois ; après chaque geste, relecture. L'écran d'origine (`bisher` : ses onze onglets, Ziele, Glieder, Fristen, Szenarien …) est EN HAUT,
//  entier et ouvert, sans un clic (ordre du Chef, 25.12.2026, ECRANS-REVENIR-1225.md, cause 4) ; l'état, « Alles anhalten » et les Bereiche sont dessous.
// ============================================================
import { useCallback, useEffect, useRef, useState } from "react"; import { useTabellenRunde } from "../../../lib/useTabellenRunde.js";
import { pultPorten } from "../../zwillingRegler/vernetzung/pultPorten.js";
import { zwillingEchtzeit } from "../../zwillingZustand/echtzeit.js";
import { gesteVon, rueckMoeglich } from "../../../lib/vernetzung/gesten.js";
import { rueckgaengigMachen } from "../../../lib/vernetzung/ausfuehren.js";
import { steuerungLesen } from "./lesen.js"; import { einstellungAbonnieren } from "../../zwillingRegler/leitstand/einstellungSofort1225.js";
import { uebernehmen, zurueck, alles, vonAllem, gesteMitNachlesen } from "./tun.js";
import { STOPP_BEREICHE } from "../../planspiel1215/host/pupitre/stopp.js";
import Steuerung from "./Steuerung.jsx";
import { simAbsichtDa } from "../../zwillingRegler/q6/simAbsicht.js";
import { verlaufAkteur } from "../../../lib/verlauf.js";
import { stauAn, stauZeilen, STAU_PORTEN, STAU_TABELLEN } from "../../zwillingRegler/stau/stau.js";   // JUMEAU-3 24.12 (COORD 18:13) : la page calme dit combien de points ne vont pas plus loin, et y mène
import { stauAbsichtNehmen } from "./stauAbsicht1224.js";
import AngekuendigtHier from "./AngekuendigtHier.jsx";
import { stelleAnmelden, stelleHolen } from "./stelle1224.js";

export const NEU_MS = 60000;
const RUECK = Object.freeze({ kein_recht: "Das darfst du nicht zurücknehmen.", vergeben: "Jemand nimmt das gerade zurück.", ohne_rueckweg: "Dieser Schritt lässt sich nicht zurücknehmen.", nicht_ausgefuehrt: "Das ist schon zurückgenommen." });
const AUFTRAEGE = Object.freeze({ laden: () => import("../../../lib/vernetzung/lauf.js").then((m) => m.wirkungLaden()),   // les gestes ne sont enregistrés que là : sans eux, on ne sait pas encore
  kann: (a) => { const g = a && gesteVon(a.geste); return g ? rueckMoeglich(g, a) : null; }, zurueck: (a) => rueckgaengigMachen(a) });
/** Le profil de cet onglet : la page montre ce qui est à lui (fuerWen.js). */
const profilEcht = () => { try { const a = verlaufAkteur(); return (a && a.drole) || null; } catch { return null; } };
const tabVerlangt = () => { try { return simAbsichtDa(); } catch { return false; } };
const hoerenEcht = (f) => { const a = zwillingEchtzeit(f, { an: () => true }), b = einstellungAbonnieren(f); return () => { a(); b(); }; };   // REGLER-100 (25.12.) : une Stufe réglée ailleurs

export const STAU_ZIEL = '[data-anker="warum-stau"]';
/** Combien de points ne vont pas plus loin (la somme que la cloche annonce) ; illisible ou refusé → null, jamais un faux 0. */
export async function stauZahl(porten = STAU_PORTEN) {
  try { const z = stauZeilen(await porten.lesen()); return z ? z.reduce((n, x) => n + x.anzahl, 0) : null; } catch { return null; }
}

export default function Host({ lesen = steuerungLesen, porten = null, hoeren = hoerenEcht, auftraege = AUFTRAEGE, jetzt = () => new Date().toISOString(), meinsAuf = null, bisher = null, profil = profilEcht, stauPorten = STAU_PORTEN }) {
  const [P] = useState(() => porten || pultPorten()), [d, setD] = useState(null), [laeuft, setLaeuft] = useState(false), [meldung, setMeldung] = useState(null), unten = useRef(null);
  const lauf = useRef(0), besetzt = useRef(false);
  const frisch = useCallback(async () => {
    const n = ++lauf.current; let r; try { r = await lesen(); } catch { r = { fehler: true, code: "" }; }
    if (r && !r.fehler && r.stopp) r.stopp = { ...r.stopp, vonAllem: STOPP_BEREICHE.some((id) => r.stopp.gestoppt.has(id) && vonAllem(r.stoppRoh, id)) };
    if (n === lauf.current) setD(r); return r;
  }, [lesen]);
  useEffect(() => {
    const neu = () => { if (!besetzt.current && !document.hidden) frisch(); };
    frisch(); const ab = hoeren(neu), t = setInterval(neu, NEU_MS); document.addEventListener("visibilitychange", neu);
    return () => { ab(); clearInterval(t); document.removeEventListener("visibilitychange", neu); lauf.current += 1; };
  }, [frisch, hoeren]);
  const getan = !!(d && d.heute && Array.isArray(d.heute.liste) && d.heute.liste.some((a) => a.status === "ausgefuehrt")), [, gestenDa] = useState(false);
  useEffect(() => { let lebt = true; if (getan && auftraege.laden) auftraege.laden().then(() => { if (lebt) gestenDa(true); }, () => {}); return () => { lebt = false; }; }, [getan, auftraege]);
  const geste = async (f) => {
    if (besetzt.current) return false;
    besetzt.current = true; setLaeuft(true); setMeldung(null);
    const r = await gesteMitNachlesen(f, frisch); besetzt.current = false; setLaeuft(false); setMeldung(r); return r.ok;
  };
  // « Was wäre, wenn? » d'un autre écran demande un onglet des pages d'hier : on y va
  const [ziel] = useState(tabVerlangt), da = !!bisher;
  useEffect(() => { if (da && ziel && unten.current) unten.current.scrollIntoView({ block: "start" }); }, [da, ziel]);
  const [vonGlocke] = useState(() => stauAbsichtNehmen());   // la cloche « Punkte gehen nicht weiter » vient d'être cliquée : la carte des raisons vient sous les yeux
  // Wily hat eine Zeile dieser Seite geöffnet (« Zuletzt umgestellt », ein Bereich) : aufklappen und hinbringen, nichts einstellen
  const gelesen = d !== null && !d.fehler; useEffect(stelleAnmelden, []); useEffect(() => (gelesen ? stelleHolen() : undefined), [gelesen]);
  // « N Punkte gehen nicht weiter » : la cloche renvoie ici ; les raisons sont dans l'écran du haut → une ligne y mène
  const [stauN, setStauN] = useState(null), zumStau = useRef(vonGlocke), stauDa = da && stauAn(), stauRunde = useTabellenRunde(STAU_TABELLEN);
  useEffect(() => { if (!stauDa) return undefined; let lebt = true; stauZahl(stauPorten).then((n) => { if (lebt) setStauN(n); }); return () => { lebt = false; }; }, [stauDa, stauPorten, stauRunde]);
  const zuDenGruenden = () => { const e = unten.current && unten.current.querySelector(STAU_ZIEL); (e || unten.current)?.scrollIntoView({ block: "start", behavior: "smooth" }); };
  // l'écran du haut se charge : on attend la carte des raisons (8 s au plus), puis on y va une fois
  useEffect(() => { if (!da || !zumStau.current) return undefined; let n = 0; const t = setInterval(() => { n += 1; const e = unten.current && unten.current.querySelector(STAU_ZIEL); if (!e && n < 40) return; clearInterval(t); zumStau.current = false; if (e) e.scrollIntoView({ block: "start", behavior: "smooth" }); }, 200); return () => clearInterval(t); }, [da]);
  const stau = stauDa && stauN ? { n: stauN, auf: zuDenGruenden } : null;
  return <><AngekuendigtHier profil={profil()} onEinspruch={frisch} />{da ? <div ref={unten} data-zst-seiten="">{bisher}</div> : null}<Steuerung d={d} jetzt={jetzt()} profil={profil()} laeuft={laeuft} meldung={meldung} meinsAuf={meinsAuf} onNeu={frisch} kannZurueck={auftraege.kann} stau={stau}
    onUebernehmen={(p, grund) => geste((spaeter) => uebernehmen(p, { porten: P, frisch, grund, spaeter }))} onAlles={(tun) => geste(() => alles(tun, { porten: P }))} onZurueck={(z) => geste((spaeter) => zurueck(z, { porten: P, frisch, spaeter }))}
    onAuftragZurueck={(a) => geste(async () => { const r = await auftraege.zurueck(a); return r && r.lief ? { ok: true, text: "Zurückgenommen." } : { ok: false, text: RUECK[r && r.grund] || (r && r.text) || "Nicht zurückgenommen. Bitte noch einmal versuchen." }; })} /></>;
}
