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
import { AUFTRAG_PORTEN, auftragAusfuehren, fehlerKlaeren, jaSagen, neinSagen, rueckgaengigMachen, vorschlagAnnehmen } from "../../../lib/vernetzung/ausfuehren.js";
import { getanKlartext, klartext, klartextAn, klartextLaden } from "../../zwillingRegler/vernetzung/auftragKlartext.js";
import { wirkungLaden } from "../../../lib/vernetzung/lauf.js";
import { ABLAUF_DOMAENE } from "../../../lib/vernetzung/domaenen.gen.js";
import { gesteOeffnen } from "../../planspielFassung/direkt/gesten/anschluss.js";
import { BUERO_PROFILE } from "../../zwillingRegler/stand.js";
import { tt } from "../../../i18n.js"; import { ZnAbschnitt } from "../kern/Karten.jsx"; import { angekuendigtAn } from "./angekuendigt1225.js"; import { liveAn } from "../live/strom.js"; import { zwillingEinsAn } from "../../planspielFassung/josan/schalter.js";
import { zwillingNeuAn } from "../kern/schalter.js";
import { fassungGesteAn } from "../../planspielFassung/geste/schalter.js";
import { useListe } from "../kern/useListe.js";
import { schirmLesen, spiegelnDanach, WEIL_TEXT } from "../server/schirm.js";
import { zustandStand, zustandAbonnieren } from "../../zwillingZustand/zustand.js";
import { zustandNeuLesen } from "../../zwillingZustand/laden.js";
import { berlinJetzt, deTag } from "../kern/zeit.js";
import { faul } from "../../../components/FaulerBildschirm.jsx";
import GanzUnten from "../../gemeinsam/GanzUnten.jsx"; import { EntscheidungenNeu } from "../entscheidung/tor.jsx";
import { hatRecht } from "../../../lib/rechte.js";
import { auftraegeGruppieren, dokumentWorte, fuerAlle, getanAusServer, getanHeute, gestopptAus, gruppenAusServer, inhaltVon, LESE_GRENZE, mitStopp, OFFEN, PARTENT, unklareVon, zahl, NICHT_DU } from "./auftraege.js";
import { lohnSatz, monatWort, useLohnStand } from "../../zwillingZustand/lohnStand1223.js";
import { ansichtenVon } from "../../../lib/roles.js";
import { lohnBeiDir } from "../ablaeufe/lohnSchalter.js";
import { useLohnMonat } from "../ablaeufe/lohnSicht.js";
import { qmInfoAn } from "../../audit/qmInfo.js";
import { stadtVerlangt } from "../../planspielFassung/vorbereiten/stadtDateien.js";
import MeinZwillingNeu, { MeinZwillingKarte } from "./MeinZwillingNeu.jsx";
import HinterStadt from "../../planspielFassung/host/hinterStadt.jsx";   // la ville couvre l'écran : il dort derrière elle (clé planspiel:app_ruht_1223)

const Angekuendigt = faul(() => import("./Angekuendigt1225.jsx"), { still: true });   // clé zwilling:angekuendigt_1225 : ce qui part seul, avec « Einspruch » en un appui
const Live = faul(() => import("../live/Live1225.jsx"), { still: true });   // clé zwilling:live_1225 : ce qui se passe dans l'app, à la seconde
const inMein = (x) => <ZnAbschnitt data-anker="zn.angekuendigt" titel={tt("Angekündigt")}>{x}</ZnAbschnitt>, inLage = (x) => <section className="zn" data-schirm="mein-angekuendigt">{inMein(x)}</section>;
const QmTafel = faul(() => import("../../audit/components/QmTafel.jsx"));   // A2 1223 : seulement chez le Quality Manager, sous sa clé

// le détail d'un Ablauf (Z4) apporte le catalogue : seulement au clic
const AblaufEinzeln = faul(() => import("../ablaeufe/AblaeufeHost.jsx").then((m) => ({ default: m.AblaufEinzelnHost })));
// le mois de paie (Z4, zwilling:lohn_kette_1223) : seulement chez qui il est au travail
const LohnKarte = faul(() => import("../ablaeufe/LohnMonat.jsx").then((m) => ({ default: m.LohnKarte }))), LohnBlatt = faul(() => import("../ablaeufe/LohnMonat.jsx").then((m) => ({ default: m.LohnBlatt })));
// le dossier d'une décision (Z3) : seulement au clic, et seulement si l'app sait inscrire le choix
const dossierLaden = () => import("./DossierEinzeln.jsx"), DossierEinzeln = faul(dossierLaden);
async function rpc(name, args) {
  try { const { supabase } = await import("../../../supabase.js"), { data, error } = await supabase.rpc(name, args); return error || data == null ? { fehler: true, code: String((error && error.code) || "") } : data; } catch { return { fehler: true, code: "" }; }
}
const PORTEN = {
  unklarLesen: () => rpc("zwilling_auftrag_unklar_lesen", {}), unklarKlaeren: (id, wie) => rpc("zwilling_auftrag_unklar_klaeren", { p_id: id, p_wie: wie }),
  ablauf: (id, zu) => <AblaufEinzeln id={id} onSchliessen={zu} nachGeste={() => { zustandNeuLesen(); }} />, entscheidung: (profil) => (hatRecht("ansicht.entscheidungen", profil) ? <EntscheidungenNeu profil={profil} /> : null),   // dieselbe Liste wie der Schirm « Entscheidungen » ; das alte Formular bleibt unter « Alle Funktionen und Abläufe »
 
  dossier: { an: () => fassungGesteAn(), hat: (e, profil) => dossierLaden().then((m) => m.istEntscheidung(e.id, profil)), zeigen: (id, profil, zu) => <DossierEinzeln id={id} profil={profil} onSchliessen={zu} /> },
  // gesteOeffnen refuse cette adresse (« schon da » : il est écrit pour le Planspiel) ; même geste que son repli
  seite: () => { window.history.pushState(window.history.state, "", "/mein_zwilling"); window.dispatchEvent(new PopStateEvent("popstate", { state: null })); },
  useListe, stand: zustandStand, abonnieren: zustandAbonnieren, standLesen: () => zustandNeuLesen({ an: () => true }),
  schirm: () => schirmLesen("mein"), spiegeln: () => spiegelnDanach(),
  zustaendig: () => import("./zustaendig.gen.json").then((m) => m.default),
  aufgaben: async () => (await (await import("../../koordination/repository.js")).koordinationRepository.uebersicht()).todos,
  // 24.12 : nur Nummer und Zeitraum, dafür genügen die Köpfe, und die hat das Menü schon ; die ganze Ablage waren 2,6 MB
  dokumente: async () => { const [{ koepfeAktiv }, { koepfeFuerPlanFolger }] = await Promise.all([import("../../../lib/dokument/listenLeser.js"), import("../../../lib/dokument/koepfe.js")]); return koepfeAktiv() ? koepfeFuerPlanFolger() : (await import("../../../lib/dokument/ablage.js")).dokumentAblage.liste(); },
  auftraege: AUFTRAG_PORTEN, gestenLaden: wirkungLaden, oeffnen: (pfad, unteransicht = null) => gesteOeffnen({ pfad, unteransicht }, window), jetzt: () => Date.now(),
};
// « Abbrechen » dans la question d'avant le Ja ; un Bereich arrêté (le Ja est gardé) ; un ordre qui attend une autre personne, ou pris par un autre poste
const NEUTRAL = new Set(["abgebrochen", "stopp", "andere_person", "laeuft", "schon"]);
const ANDERSWO = { laeuft: "Das wird gerade an einem anderen Gerät ausgeführt.", schon: "Das ist schon erledigt." };
/** Le Lohn sur cette page. Seulement pour qui a l'écran « Lohn (automatisch) » ; pas encore contrôlé : dit à la Lohnbuchhaltung seule, avec le geste qui le contrôle. */
function lohnZeile(profil, x) {
  if (!ansichtenVon(profil).includes("lohnauto")) return null; const ziel = { pfad: "/lohnauto" }, eigen = profil === "lohn";
  if (!x) return profil === "lohn" ? { was: "Ob sich der Monat abschließen lässt, ist noch nicht geprüft", unter: "Der Prüfassistent rechnet, sobald du den Lohn öffnest.", geste: "Lohn prüfen", ziel, eigen } : null;
  const was = lohnSatz(x); if (was) return { was, unter: "Sonst verschiebt sich der Abschluss des Monats. Aus dem Prüfassistenten.", geste: "Punkte ansehen", ziel, eigen, punkte: x.punkte };
  return profil === "lohn" ? { was: `${monatWort(x.monat)}: ${x.geschlossen ? "Der Monat ist abgeschlossen" : "Nichts verhindert den Abschluss"}`, unter: "Aus dem Prüfassistenten.", geste: "Lohn öffnen", ziel, eigen, punkte: 0 } : null;
}
/** 24.12 : le calme après une relecture de la file avant de relire les ordres. */
const GLEICH_DANACH_MS = 400;
/** Une file plus vieille que cela dit son heure. */
const ALT_MS = 6 * 60 * 1000;
const GRUND = { nicht_offen: "Dieser Bildschirm ist für dein Profil nicht offen.", schon_da: "Du bist schon auf diesem Bildschirm." };

const OHNE = new Set(["PGRST202", "42883", "55000"]);
/** Les ordres : la lecture unique de Z5 ; pas encore posée ou éteinte : les deux lectures d'aujourd'hui, à la même forme. */
async function auftraegeHolen(porten, ohne) {
  const [r, , zustaendig] = await Promise.all([ohne.current ? { fehler: true } : porten.schirm(), porten.gestenLaden(), porten.zustaendig ? porten.zustaendig().catch(() => null) : null]);
  let unklar, gestoppt;
  if (OHNE.has(r.code)) ohne.current = true;   // la fonction n'est pas là ou éteinte : cet écran ne la redemande pas
  // les « unklar » sont des ordres « fehler » : une lecture de plus, seulement s'il y en a ; fonction pas posée : il n'en existe pas encore
  if (!r.fehler && r.teile.auftraege && (r.teile.auftraege.gruppen || []).some((g) => g.status === "fehler")) { const u = await porten.unklarLesen(); unklar = u.fehler ? (OHNE.has(u.code) ? undefined : null) : u; }
  // ce qui part seul est-il retenu par un Stopp ? Une lecture de plus, seulement s'il y a de tels ordres
  if (!r.fehler && r.teile.auftraege && (r.teile.auftraege.gruppen || []).some((g) => PARTENT.includes(g.status))) gestoppt = await Promise.resolve().then(() => porten.auftraege.stopp()).then(gestopptAus, () => null);
  if (!r.fehler) return { server: true, zustaendig, unklar, auftraege: mitStopp(r.teile.auftraege || null, gestoppt, (id) => (Object.hasOwn(ABLAUF_DOMAENE, id) ? ABLAUF_DOMAENE[id] : null)), getan: r.teile.getan || null, entscheidungen: r.teile.entscheidungen || null, ich: r.ich || {}, weil: Object.fromEntries(r.nichtGelesen.filter((x) => x.weil !== "fehler").map((x) => [x.teil, WEIL_TEXT[x.weil]])) };
  const [offen, getan] = await Promise.all([porten.auftraege.lesen({ p_status: [...OFFEN] }), porten.auftraege.lesen({ p_status: ["ausgefuehrt"] })]);
  return { server: false, auftraege: Array.isArray(offen) ? offen : null, getan: Array.isArray(getan) ? getan : null, weil: null };
}

/** Un ordre qui ne porte qu'un numéro interne de document (libérer un LN) : son numéro et sa période, lus au clic. Pas lu : la ligne reste, sans mot inventé. */
async function mitDokument(l, porten) {
  if (!porten.dokumente || !l.some((a) => /^te\.phasec\./.test(a.geste) && a.entwurf && a.entwurf.id)) return l;
  let d; try { d = await porten.dokumente(); } catch { d = null; }
  return Array.isArray(d) ? l.map((a) => ({ ...a, worauf: dokumentWorte(d.find((x) => x && a.entwurf && x.id === a.entwurf.id)) })) : l;
}
/** De même une Aufgabe : son titre, sinon la personne dirait Ja sans savoir à quoi. */
async function mitAufgabe(l, porten) {
  const stumm = (a) => /\.aufgabe\w+$/.test(a.geste) && a.entwurf && a.entwurf.id && !a.worauf && !inhaltVon(a.entwurf);
  if (!porten.aufgaben || !l.some(stumm)) return l;
  let t; try { t = await porten.aufgaben(); } catch { t = null; }
  return Array.isArray(t) ? l.map((a) => { const x = stumm(a) && t.find((y) => y && y.id === a.entwurf.id); return x && x.titel ? { ...a, worauf: String(x.titel) } : a; }) : l;
}
/** Un ordre de la paie ne nomme personne : le geste dit qui et combien (`worauf`, gesten.js), lu ici, par qui a l'écran Lohn. Pas lu : la ligne reste. */
async function mitWorauf(l) {
  return Promise.all(l.map(async (a) => { const g = gesteVon(a.geste); if (!g || !g.worauf) return a; try { const t = await g.worauf(a.entwurf || {}); return t ? { ...a, worauf: t } : a; } catch { return a; } }));
}
/** Le vrai nom de ce que l'ordre cite (personne, document, date), comme dans « Aufträge des Zwillings » (zwilling:auftrag_klartext_1223). Rien à nommer, ou lecture tombée : la ligne d'avant. */
async function mitKlartext(l, porten) {
  if (!l.length || !klartextAn()) return l;
  let k; try { k = await (porten.klartext || klartextLaden)(l); } catch { k = null; }
  return k ? l.map((a) => (a.worauf || !Object.keys(a.entwurf || {}).length ? a : { ...a, worauf: klartext(a.entwurf, k) })) : l;
}
/** « Heute getan » : { id de l'ordre : sur quoi il portait }, lu quand la case s'ouvre. */
async function getanNamen(l, porten) {
  if (!klartextAn()) return {}; const mit = await mitWorauf(await mitDokument(l, porten)), k = await (porten.klartext || klartextLaden)(mit).catch(() => null);
  return Object.fromEntries(mit.map((a) => [a.id, a.worauf || (k ? getanKlartext(a, k) : "")]));
}
/** « Angekündigt » (Angekuendigt1225.jsx) : { id de l'ordre : sur quoi il porte }, les mêmes mots que dans la liste des ordres. */
// eslint-disable-next-line react-refresh/only-export-components
export async function auftraegeNennen(l, porten = PORTEN) {
  const x = await mitKlartext(await mitWorauf(await mitAufgabe(await mitDokument(l, porten), porten)), porten);
  return Object.fromEntries(x.filter((a) => a.worauf).map((a) => [a.id, a.worauf]));
}
/** Un ordre « unklar » a sa carte en haut : il ne compte pas une deuxième fois parmi les « nicht gelungen ». */
function ohneUnklare({ auftraege: t, unklar: u }) {
  if (!t || !u) return t;
  return { ...t, gruppen: (t.gruppen || []).map((g) => (g.status === "fehler" ? { ...g, anzahl: g.anzahl - u.zeilen.filter((a) => a.geste === g.geste).length } : g)).filter((g) => g.anzahl > 0) };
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
  useEffect(() => { const alt = vorher.current; vorher.current = gelesenAm; if (!alt || !gelesenAm || alt === gelesenAm) return undefined; const t = setTimeout(() => { if (da.current) lesen(); }, GLEICH_DANACH_MS); return () => clearTimeout(t); }, [gelesenAm, lesen]);   // deux relectures de la file coup sur coup (deux publications au démarrage) : les ordres se relisent une fois, derrière la dernière
  const heute = berlinJetzt(porten.jetzt()).tag, leitung = !!(auf && auf.ich && auf.ich.leitung);
  const vorschlaege = useMemo(() => (!auf ? undefined : auf.server ? gruppenAusServer(ohneUnklare(auf), gesteVon, { profil, leitung, zustaendig: auf.zustaendig }) : auftraegeGruppieren(auf.auftraege, gesteVon)), [auf, profil, leitung]);
  const getan = useMemo(() => {
    if (!auf) return undefined; if (auf.server) return getanAusServer(auf.getan, heute, gesteVon, { profil, leitung, zustaendig: auf.zustaendig });
    const zeilen = getanHeute(auf.getan, heute, gesteVon); return zeilen && { zeilen, andere: null, mehr: 0, luecke: auf.getan.length >= LESE_GRENZE };
  }, [auf, heute, profil, leitung]);
  // la réponse s'écrit à côté du bouton touché (`wo`, Reihe.jsx) ; ce qui n'est pas une erreur (NEUTRAL) a un ton neutre
  const tun = async (f, gut, wo) => {
    setLaeuft(true);
    try { const r = await f(); setMeldung(r && r.lief ? { wo, text: r.text || gut } : { wo, fehler: !(r && NEUTRAL.has(r.grund)), text: r && ANDERSWO[r.grund] ? ANDERSWO[r.grund] : r && r.grund === "kein_recht" ? "Keine Berechtigung für diesen Schritt." : r && r.grund === "server" && r.code === "42501" && !r.text ? NICHT_DU : r && r.grund === "fehler" && !r.text ? "Nicht gelungen. Bitte selbst erledigen; der Zwilling versucht es nicht noch einmal." : (r && r.text) || "Nicht ausgeführt. Bitte noch einmal versuchen." }); await lesen(); } finally { setLaeuft(false); }
  };
  const unklar = useMemo(() => (auf && auf.unklar !== undefined ? unklareVon(auf.unklar, gesteVon) : undefined), [auf]);
  const onKlaeren = (a, wie, wo) => tun(async () => {
    const r = await porten.unklarKlaeren(a.id, wie);
    if (!r || r.fehler) return { lief: false, text: r && r.code === "22023" ? "Das hat schon jemand beantwortet." : "Nicht gespeichert. Bitte noch einmal versuchen." };
    if (wie === "erledigt") return { lief: true, text: "Als erledigt gespeichert." };
    const x = await auftragAusfuehren(r, { mensch: true }, porten.auftraege); return x.lief ? { lief: true, text: "Ausgeführt." } : x.grund === "stopp" ? { lief: false, grund: "stopp", text: "Wieder freigegeben. Der Bereich ist gestoppt: Ausgeführt wird erst nach „Wieder starten“." } : { lief: false, text: "Wieder freigegeben, aber noch nicht ausgeführt." };
  }, "", wo);
  // un Vorschlag se prend, un ordre raté se refait ou se retire (zwilling:vorschlag_ja_1223) : les mêmes portes que « Aufträge des Zwillings »
  const einer = (art, a) => (art === "ja" ? jaSagen(a, {}, porten.auftraege) : art === "vorschlag_ja" ? vorschlagAnnehmen(a, {}, porten.auftraege) : art === "noch_einmal" || art === "verwerfen" ? fehlerKlaeren(a, art, {}, porten.auftraege) : neinSagen(a, "", porten.auftraege));
  const gruppeLaden = async (g) => { try { const l = await porten.auftraege.lesen({ p_status: [g.status] }); return Array.isArray(l) ? await mitKlartext(await mitWorauf(await mitAufgabe(await mitDokument(l.filter((a) => a.geste === g.geste && !(auf && auf.unklar && a.status === "fehler" && a.ergebnis && a.ergebnis.fehler === "unklar")), porten), porten)), porten) : null; } catch { return null; } };
  const onAlle = (g, l, weiter, wo) => tun(async () => {
    const r = await fuerAlle(l, (a) => einer(g.sammel === "ja" ? "ja" : "nein", a), { gleichzeitig: g.sammel === "ja" ? 1 : 4, weiter });
    const n = (x) => (g.status === "vorschlag" ? zahl(x, "Vorschlag", "Vorschläge") : zahl(x, "Auftrag", "Aufträge"));
    const halt = r.gehalten ? ` ${n(r.gehalten)}: Dein Ja ist gespeichert, angehalten, bis der Bereich wieder startet.` : "";
    return r.gestoppt ? { lief: false, text: `${n(r.fertig)} erledigt, dann abgebrochen.${halt} ${n(r.offen)} noch offen.` } : { lief: true, text: `${r.fertig || !halt ? `${n(r.fertig)} ${g.sammel === "ja" ? "ausgeführt" : g.sammel === "nein" ? "verworfen" : "gestoppt"}.` : ""}${halt}`.trim() };
  }, "", wo);
  const nennen = useCallback((l) => getanNamen(l, porten), [porten]);
  const oeffnen = (ziel, e, wo) => { const g = porten.oeffnen(ziel && ziel.pfad, (ziel && ziel.unteransicht) || null);   /* l'onglet du LN-Management */ setMeldung(g ? { wo, fehler: true, text: GRUND[g] || "Der Bildschirm ließ sich nicht öffnen." } : null); return g; };
  return { unklar, onKlaeren, offeneEntscheidungen: (auf && auf.entscheidungen && auf.entscheidungen.offen) || 0, vorschlaege, getan, weil: auf && auf.weil, jeProfil: !!(auf && auf.server), leitung, laeuft, meldung, gruppeLaden, nennen, onAlle, onZiel: oeffnen,
    onEiner: (art, a, wo) => { const was = a.worauf || inhaltVon(a.entwurf); return tun(() => einer(art, a), `${art === "ja" || art === "vorschlag_ja" || art === "noch_einmal" ? "Ausgeführt" : a.status === "einspruch_frist" ? "Einspruch eingelegt" : "Verworfen"}${was ? `: ${was}` : ""}.`, wo); }, onRueck: (a, wo) => { const g = gesteVon(a.geste); return tun(() => rueckgaengigMachen(a, {}, porten.auftraege), g && g.text ? `Rückgängig gemacht: ${g.text}.` : "Rückgängig gemacht.", wo); } };
}

export function MeinZwillingLive({ profil, Alt, props = {}, porten = PORTEN }) {
  useEffect(() => stadtVerlangt(profil), [profil]);
  const lohnS = useLohnStand(), useL = porten.useListe, roh = useL(profil), stand = useSyncExternalStore(porten.abonnieren, porten.stand, porten.stand), gelesenAm = (stand && stand.gelesenAm) || null;
  const A = useAuftraege(profil, porten, gelesenAm), [standFehlt, setStandFehlt] = useState(false);
  useEffect(() => {
    let da = true;
    Promise.resolve().then(() => (!da || porten.stand() ? true : porten.standLesen())).then((x) => { if (da && !x) setStandFehlt(true); }, () => { if (da) setStandFehlt(true); });
    return () => { da = false; };
  }, [porten]);
  // tant que la file n'est ni lue ni tombée : « wird gelesen », jamais « nichts offen ». Ce qui est encore en route : `laedt`, dit « wird geladen » par le socle.
  const liste = useMemo(() => {
    if (!stand && !standFehlt && !roh.eintraege.length) return null;
    return roh;
  }, [stand, standFehlt, roh]);
  const alt = gelesenAm && porten.jetzt() - Date.parse(gelesenAm) > ALT_MS ? berlinJetzt(Date.parse(gelesenAm)) : null;
  const dossier = useMemo(() => (porten.dossier && porten.dossier.an() ? { hat: (e) => porten.dossier.hat(e, profil), zeigen: (id, zu) => porten.dossier.zeigen(id, profil, zu) } : null), [porten, profil]);
  const zeigen = porten.entscheidung ? porten.entscheidung(profil) : null;   // droit vérifié là-bas ; null : rien
  const lohnAn = lohnBeiDir(profil), lohnZ = useLohnMonat(profil, { an: lohnAn, bereit: !!liste }), lohnMonat = lohnAn ? { z: lohnZ, profil, Karte: LohnKarte, Blatt: LohnBlatt } : null;   // sous sa clé, le mois entier remplace la ligne « Lohn » : jamais deux fois le Lohn
  return <><MeinZwillingNeu {...A} angekuendigt={angekuendigtAn() || liveAn() ? <>{angekuendigtAn() ? <Angekuendigt key={profil} profil={profil} huelle={inMein} /> : null}{liveAn() ? <Live profil={profil} /> : null}</> : null} liste={liste} heute={berlinJetzt(porten.jetzt()).tag} lohn={lohnMonat ? null : lohnZeile(profil, lohnS)} lohnMonat={lohnMonat} ablauf={porten.ablauf || null} dossier={dossier} entscheidungen={zeigen ? { zeigen: () => zeigen } : null} von={alt ? `${deTag(alt.tag)}, ${alt.uhr}` : null} weiteres={Alt ? () => <Alt {...props} /> : null} />{profil === "qm" && qmInfoAn() ? <QmTafel /> : null}</>;   // QM : ses cas tout en bas, fermés (GanzUnten)
}
/** Dans la Lage : la Lage montre déjà ce qui attend. La carte ne dit que ce que le Zwilling a fait, combien d'ordres attendent, et ouvre la page. */
export function MeinZwillingKarteLive({ profil, porten = PORTEN }) {
  const stand = useSyncExternalStore(porten.abonnieren, porten.stand, porten.stand), A = useAuftraege(profil, porten, (stand && stand.gelesenAm) || null);
  return <MeinZwillingKarte {...A} onSeite={porten.seite} />;
}

/** Z1 25.12 : fermée, cette ligne ne lit plus « Mein Zwilling » (cinq fois 18 Ko à chaque ouverture de la Lage, sans que personne ne le voie). Le miroir de la file, lui,
 *  part toujours une fois, derrière la première lecture de la file. */
function SpiegelEinmal({ porten }) {
  const da = !!useSyncExternalStore(porten.abonnieren, porten.stand, porten.stand), war = useRef(false);
  useEffect(() => { if (da && !war.current) { war.current = true; porten.spiegeln(); } }, [da, porten]);
  return null;
}

const profilVon = (akteur) => { try { const a = akteur(); return (a && a.drole) || null; } catch { return null; } };
// eslint-disable-next-line react-refresh/only-export-components
export function mitZwillingNeu(Alt, { an = zwillingNeuAn, akteur = verlaufAkteur, porten = PORTEN } = {}) {
  return function MeinZwillingWahl(props) {
    if (!an()) return <Alt {...props} />;
    const profil = profilVon(akteur);
    if (!BUERO_PROFILE.includes(profil)) return <Alt {...props} />;
    if (props && props.eingebettet) return <><Alt {...props} /><SpiegelEinmal porten={porten} />{angekuendigtAn() && !zwillingEinsAn() /* la Lage neuve la montre en haut : LageAngekuendigt.jsx */ ? <Angekuendigt key={`an-${profil}`} profil={profil} huelle={inLage} /> : null}<GanzUnten hier erstOffen anker="lage.zwilling-karte" titel="Was dein Zwilling getan hat"><MeinZwillingKarteLive key={profil} profil={profil} porten={porten} /></GanzUnten></>;   // Ordre du Chef, 24.12. : « Was bei dir liegt » (Signale, Vertretung) comme avant ; la carte neuve n'est qu'information, sur une ligne dessous
    return <HinterStadt><MeinZwillingLive key={profil} profil={profil} Alt={Alt} props={props} porten={porten} /></HinterStadt>;
  };
}
