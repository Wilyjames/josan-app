// ============================================================
//  Z2-STEUERUNG — L'HÔTE : lit une fois, se relit au signal du serveur (« zwilling »), au retour sur la page et chaque minute ; porte les gestes.
//  Un geste à la fois ; après chaque geste, relecture. Les pages d'hier restent entières, un clic plus loin (`bisher`).
// ============================================================
import { useCallback, useEffect, useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import { pultPorten } from "../../zwillingRegler/vernetzung/pultPorten.js";
import { zwillingEchtzeit } from "../../zwillingZustand/echtzeit.js";
import { gesteVon } from "../../../lib/vernetzung/gesten.js";
import { rueckgaengigMachen } from "../../../lib/vernetzung/ausfuehren.js";
import { steuerungLesen } from "./lesen.js";
import { uebernehmen, zurueck, alles, vonAllem } from "./tun.js";
import { STOPP_BEREICHE } from "../../planspiel1215/host/pupitre/stopp.js";
import { Zn, ZnKnopf } from "../kern/Karten.jsx";
import Steuerung from "./Steuerung.jsx";
import { verlaufAkteur } from "../../../lib/verlauf.js";

export const NEU_MS = 60000;
const RUECK = Object.freeze({ kein_recht: "Das darfst du nicht zurücknehmen.", vergeben: "Jemand nimmt das gerade zurück.", ohne_rueckweg: "Dieser Schritt lässt sich nicht zurücknehmen.", nicht_ausgefuehrt: "Das ist schon zurückgenommen." });
const AUFTRAEGE = Object.freeze({ laden: () => import("../../../lib/vernetzung/lauf.js").then((m) => m.wirkungLaden()),   // les gestes ne sont enregistrés que là : sans eux, on ne sait pas encore
  kann: (a) => { const g = a && gesteVon(a.geste); return g ? !!g.rueckgaengig : null; }, zurueck: (a) => rueckgaengigMachen(a) });
/** Le profil de cet onglet : la page montre ce qui est à lui (fuerWen.js). */
const profilEcht = () => { try { const a = verlaufAkteur(); return (a && a.drole) || null; } catch { return null; } };
const hoerenEcht = (f) => zwillingEchtzeit(f, { an: () => true });

export default function Host({ lesen = steuerungLesen, porten = null, hoeren = hoerenEcht, auftraege = AUFTRAEGE, jetzt = () => new Date().toISOString(), meinsAuf = null, bisher = null, profil = profilEcht }) {
  const [P] = useState(() => porten || pultPorten()), [d, setD] = useState(null), [laeuft, setLaeuft] = useState(false), [meldung, setMeldung] = useState(null), [alt, setAlt] = useState(false);
  const lauf = useRef(0), besetzt = useRef(false);
  const frisch = useCallback(async () => {
    const n = ++lauf.current; let r; try { r = await lesen(); } catch { r = { fehler: true, code: "" }; }
    if (r && !r.fehler && r.stopp) r.stopp = { ...r.stopp, vonAllem: STOPP_BEREICHE.some((id) => r.stopp.gestoppt.has(id) && vonAllem(r.stoppRoh, id)) };
    if (n === lauf.current) setD(r); return r;
  }, [lesen]);
  useEffect(() => {
    if (alt) return undefined;
    const neu = () => { if (!besetzt.current && !document.hidden) frisch(); };
    frisch(); const ab = hoeren(neu), t = setInterval(neu, NEU_MS); document.addEventListener("visibilitychange", neu);
    return () => { ab(); clearInterval(t); document.removeEventListener("visibilitychange", neu); lauf.current += 1; };
  }, [frisch, hoeren, alt]);
  const getan = !!(d && d.heute && Array.isArray(d.heute.liste) && d.heute.liste.some((a) => a.status === "ausgefuehrt")), [, gestenDa] = useState(false);
  useEffect(() => { let lebt = true; if (getan && auftraege.laden) auftraege.laden().then(() => { if (lebt) gestenDa(true); }, () => {}); return () => { lebt = false; }; }, [getan, auftraege]);
  const geste = async (f) => {
    if (besetzt.current) return false;
    besetzt.current = true; setLaeuft(true); setMeldung(null);
    let r; try { r = await f(); } catch { r = { ok: false, text: "Nicht gespeichert. Bitte noch einmal versuchen." }; }
    await frisch(); besetzt.current = false; setLaeuft(false); setMeldung(r); return r.ok;
  };
  if (alt) return <><Zn className="zn zst"><ZnKnopf onClick={() => setAlt(false)}>{tt("Zurück zur Zwilling-Steuerung")}</ZnKnopf></Zn>{bisher}</>;
  return <Steuerung d={d} jetzt={jetzt()} profil={profil()} laeuft={laeuft} meldung={meldung} meinsAuf={meinsAuf} onNeu={frisch} onMehr={bisher ? () => setAlt(true) : null} kannZurueck={auftraege.kann}
    onUebernehmen={(p, grund) => geste(() => uebernehmen(p, { porten: P, frisch, grund }))} onAlles={(tun) => geste(() => alles(tun, { porten: P }))} onZurueck={(z) => geste(() => zurueck(z, { porten: P, frisch }))}
    onAuftragZurueck={(a) => geste(async () => { const r = await auftraege.zurueck(a); return r && r.lief ? { ok: true, text: "Zurückgenommen." } : { ok: false, text: RUECK[r && r.grund] || "Nicht zurückgenommen. Bitte noch einmal versuchen." }; })} />;
}
