// ============================================================
//  ZWILLING NEU · Z1 — LE BRANCHEMENT de l'onglet « Mein Zwilling » (clé zwilling:nach_planspiel_1223).
//  AUS, ou compte sans profil du bureau : l'écran d'hier, le même élément. AN, posé dans la Lage (`eingebettet`) : la petite carte. AN, sur sa page : le nouvel écran remplace
//  toute la pile d'hier (l'écran ET ses enveloppes : une seule liste dit s'il y a quelque chose) ; elle reste sous « Alle Funktionen und Abläufe ».
//  Lit avec la session de la personne ; n'écrit que par ses gestes (Ja, Nein, Rückgängig : lib/vernetzung/ausfuehren.js). Les ordres échus partent
//  par laufTakt1221.js ; ouvrir cet écran n'exécute rien.
// ============================================================
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { verlaufAkteur } from "../../../lib/verlauf.js";
import { gesteVon } from "../../../lib/vernetzung/gesten.js";
import { AUFTRAG_PORTEN, jaSagen, neinSagen, rueckgaengigMachen } from "../../../lib/vernetzung/ausfuehren.js";
import { wirkungLaden } from "../../../lib/vernetzung/lauf.js";
import { gesteOeffnen } from "../../planspielFassung/direkt/gesten/anschluss.js";
import { BUERO_PROFILE } from "../../zwillingRegler/stand.js";
import { zwillingNeuAn } from "../kern/schalter.js";
import { useListe } from "../kern/useListe.js";
import { schirmLesen, spiegelnDanach, WEIL_TEXT } from "../server/schirm.js";
import { zustandStand, zustandAbonnieren } from "../../zwillingZustand/zustand.js";
import { zustandNeuLesen } from "../../zwillingZustand/laden.js";
import { berlinJetzt, deTag } from "../kern/zeit.js";
import { faul } from "../../../components/FaulerBildschirm.jsx";
import { entscheidungDazu } from "../../v2/ansicht/entscheidung/EntscheidungAnlegen.jsx";
import { auftraegeGruppieren, fuerAlle, getanAusServer, getanHeute, gruppenAusServer, LESE_GRENZE, OFFEN } from "./auftraege.js";
import MeinZwillingNeu, { MeinZwillingKarte } from "./MeinZwillingNeu.jsx";

// le détail d'un Ablauf (Z4) apporte le catalogue : seulement au clic
const AblaufEinzeln = faul(() => import("../ablaeufe/AblaeufeHost.jsx").then((m) => ({ default: m.AblaufEinzelnHost })));
const PORTEN = {
  ablauf: (id, zu) => <AblaufEinzeln id={id} onSchliessen={zu} />, entscheidung: () => entscheidungDazu(),
  // gesteOeffnen refuse cette adresse (« schon da » : il est écrit pour le Planspiel) ; même geste que son repli
  seite: () => { window.history.pushState(window.history.state, "", "/mein_zwilling"); window.dispatchEvent(new PopStateEvent("popstate", { state: null })); },
  useListe, stand: zustandStand, abonnieren: zustandAbonnieren, standLesen: () => zustandNeuLesen({ an: () => true }),
  schirm: () => schirmLesen("mein"), spiegeln: () => spiegelnDanach(),
  auftraege: AUFTRAG_PORTEN, gestenLaden: wirkungLaden, oeffnen: (pfad) => gesteOeffnen({ pfad }, window), jetzt: () => Date.now(),
};
/** Une file plus vieille que cela dit son heure. */
const ALT_MS = 6 * 60 * 1000;
const GRUND = { nicht_offen: "Dieser Bildschirm ist für dein Profil nicht offen.", schon_da: "Du bist schon auf diesem Bildschirm." };
const KOMMT = new Set(["Laufende Abläufe", "Aufgaben", "Berechnete Fälle der Woche"]);

const OHNE = new Set(["PGRST202", "42883", "55000"]);
/** Les ordres : la lecture unique de Z5 ; pas encore posée ou éteinte : les deux lectures d'aujourd'hui, à la même forme. */
async function auftraegeHolen(porten, ohne) {
  const [r] = await Promise.all([ohne.current ? { fehler: true } : porten.schirm(), porten.gestenLaden()]);
  if (OHNE.has(r.code)) ohne.current = true;   // la fonction n'est pas là ou éteinte : cet écran ne la redemande pas
  if (!r.fehler) return { server: true, auftraege: r.teile.auftraege || null, getan: r.teile.getan || null, entscheidungen: r.teile.entscheidungen || null, ich: r.ich || {}, weil: Object.fromEntries(r.nichtGelesen.filter((x) => x.weil !== "fehler").map((x) => [x.teil, WEIL_TEXT[x.weil]])) };
  const [offen, getan] = await Promise.all([porten.auftraege.lesen({ p_status: [...OFFEN] }), porten.auftraege.lesen({ p_status: ["ausgefuehrt"] })]);
  return { server: false, auftraege: Array.isArray(offen) ? offen : null, getan: Array.isArray(getan) ? getan : null, weil: null };
}

/** Les ordres du Zwilling et leurs gestes : pour la page, et pour la carte de la Lage. */
function useAuftraege(profil, porten, gelesenAm) {
  const [auf, setAuf] = useState(undefined), [laeuft, setLaeuft] = useState(false), [meldung, setMeldung] = useState(null);
  const lauf = useRef(Promise.resolve()), da = useRef(true), gespiegelt = useRef(false), ohne = useRef(false), vorher = useRef(gelesenAm);
  // une lecture à la fois ; tombée : null, et l'écran le nomme. Le miroir de la file part après, sans que l'image l'attende.
  const lesen = useCallback(() => (lauf.current = lauf.current.then(async () => {
    let x; try { x = await auftraegeHolen(porten, ohne); } catch { x = { server: false, auftraege: null, getan: null, weil: null }; }
    if (!da.current) return;
    setAuf(x);
    if (x.server && !gespiegelt.current) { gespiegelt.current = true; porten.spiegeln(); }
  })), [porten]);
  useEffect(() => { da.current = true; Promise.resolve().then(() => { if (da.current) lesen(); }); return () => { da.current = false; }; }, [lesen]);
  // la coque relit la file au signal du serveur (canal « zwilling ») et toutes les 2 minutes : les ordres suivent, sans deuxième abonnement
  useEffect(() => { const alt = vorher.current; vorher.current = gelesenAm; if (alt && gelesenAm && alt !== gelesenAm) lesen(); }, [gelesenAm, lesen]);
  const heute = berlinJetzt(porten.jetzt()).tag, leitung = !!(auf && auf.ich && auf.ich.leitung);
  const vorschlaege = useMemo(() => (!auf ? undefined : auf.server ? gruppenAusServer(auf.auftraege, gesteVon, { profil, leitung }) : auftraegeGruppieren(auf.auftraege, gesteVon)), [auf, profil, leitung]);
  const getan = useMemo(() => {
    if (!auf) return undefined; if (auf.server) return getanAusServer(auf.getan, heute, gesteVon, { profil, leitung });
    const zeilen = getanHeute(auf.getan, heute, gesteVon); return zeilen && { zeilen, andere: null, mehr: 0, luecke: auf.getan.length >= LESE_GRENZE };
  }, [auf, heute, profil, leitung]);
  const tun = async (f, gut) => {
    setLaeuft(true);
    try { const r = await f(); setMeldung(r && r.lief ? { text: r.text || gut } : { fehler: true, text: (r && r.text) || "Nicht ausgeführt. Bitte noch einmal versuchen." }); await lesen(); } finally { setLaeuft(false); }
  };
  const einer = (art, a) => (art === "ja" ? jaSagen(a, {}, porten.auftraege) : neinSagen(a, "", porten.auftraege));
  const gruppeLaden = async (g) => { try { const l = await porten.auftraege.lesen({ p_status: [g.status] }); return Array.isArray(l) ? l.filter((a) => a.geste === g.geste) : null; } catch { return null; } };
  const onAlle = (g, l, weiter) => tun(async () => {
    const r = await fuerAlle(l, (a) => einer(g.sammel === "ja" ? "ja" : "nein", a), { gleichzeitig: g.sammel === "ja" ? 1 : 4, weiter });
    return r.gestoppt ? { lief: false, text: `${r.fertig} erledigt, dann angehalten. ${r.offen} noch offen.` } : { lief: true, text: `${r.fertig} ${g.sammel === "ja" ? "ausgeführt" : g.sammel === "nein" ? "verworfen" : "gestoppt"}.` };
  });
  const oeffnen = (ziel) => { const g = porten.oeffnen(ziel && ziel.pfad); setMeldung(g ? { fehler: true, text: GRUND[g] || "Der Bildschirm ließ sich nicht öffnen." } : null); };
  return { offeneEntscheidungen: (auf && auf.entscheidungen && auf.entscheidungen.offen) || 0, vorschlaege, getan, weil: auf && auf.weil, jeProfil: !!(auf && auf.server), leitung, laeuft, meldung, gruppeLaden, onAlle, onZiel: oeffnen,
    onEiner: (art, a) => tun(() => einer(art, a), art === "ja" ? "Ausgeführt." : a.status === "einspruch_frist" ? "Einspruch eingelegt." : "Verworfen."), onRueck: (a) => tun(() => rueckgaengigMachen(a, {}, porten.auftraege), "Rückgängig gemacht.") };
}

export function MeinZwillingLive({ profil, Alt, props = {}, porten = PORTEN }) {
  const useL = porten.useListe, roh = useL(profil), stand = useSyncExternalStore(porten.abonnieren, porten.stand, porten.stand), gelesenAm = (stand && stand.gelesenAm) || null;
  const A = useAuftraege(profil, porten, gelesenAm), [standFehlt, setStandFehlt] = useState(false);
  useEffect(() => {
    let da = true;
    Promise.resolve().then(() => (!da || porten.stand() ? true : porten.standLesen())).then((x) => { if (da && !x) setStandFehlt(true); }, () => { if (da) setStandFehlt(true); });
    return () => { da = false; };
  }, [porten]);
  // tant que la file n'est ni lue ni tombée : « wird gelesen », jamais « nichts offen ». Ce qui se calcule encore n'est pas dit « nicht gelesen ».
  const liste = useMemo(() => {
    if (!stand && !standFehlt && !roh.eintraege.length) return null;
    return roh.stand && roh.stand.rechnet && roh.stand.gelesen == null ? { ...roh, kommtNoch: true, nichtGelesen: roh.nichtGelesen.filter((w) => !KOMMT.has(w)) } : roh;
  }, [stand, standFehlt, roh]);
  const alt = gelesenAm && porten.jetzt() - Date.parse(gelesenAm) > ALT_MS ? berlinJetzt(Date.parse(gelesenAm)) : null;
  const zeigen = porten.entscheidung ? porten.entscheidung() : null;   // droit vérifié là-bas ; null : rien
  return <MeinZwillingNeu {...A} liste={liste} ablauf={porten.ablauf || null} entscheidungen={zeigen ? { offen: A.offeneEntscheidungen, zeigen: () => zeigen } : null} von={alt ? `${deTag(alt.tag)}, ${alt.uhr}` : null} weiteres={Alt ? () => <Alt {...props} /> : null} />;
}
/** Dans la Lage : la Lage montre déjà ce qui attend. La carte ne dit que ce que le Zwilling a fait, combien d'ordres attendent, et ouvre la page. */
export function MeinZwillingKarteLive({ profil, porten = PORTEN }) {
  const stand = useSyncExternalStore(porten.abonnieren, porten.stand, porten.stand), A = useAuftraege(profil, porten, (stand && stand.gelesenAm) || null);
  return <MeinZwillingKarte {...A} onSeite={porten.seite} />;
}

const profilVon = (akteur) => { try { const a = akteur(); return (a && a.drole) || null; } catch { return null; } };
// eslint-disable-next-line react-refresh/only-export-components
export function mitZwillingNeu(Alt, { an = zwillingNeuAn, akteur = verlaufAkteur, porten = PORTEN } = {}) {
  return function MeinZwillingWahl(props) {
    if (!an()) return <Alt {...props} />;
    const profil = profilVon(akteur);
    if (!BUERO_PROFILE.includes(profil)) return <Alt {...props} />;
    if (props && props.eingebettet) return <MeinZwillingKarteLive key={profil} profil={profil} porten={porten} />;
    return <MeinZwillingLive key={profil} profil={profil} Alt={Alt} props={props} porten={porten} />;
  };
}
