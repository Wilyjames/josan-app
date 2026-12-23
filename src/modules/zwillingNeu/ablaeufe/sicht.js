// ZWILLING NACH PLANSPIEL 1223 · Z4-ABLAEUFE : ce que l'écran montre. PUR (ni lecture ni horloge).
//  UNE source : `ablaeufeLesen`, la fonction du Planspiel (Teil `ablaeufe`) : mêmes dossiers, même étape « jetzt », même état. Les noms passent
//  par `ablaufNamen.js`, comme le catalogue du Planspiel. Un mot non lu dit « nicht gelesen ».
import { ablaeufeLesen } from "../../planspiel1215/host/plan1222/ablaeufe/index.js";
import { katalogHeute } from "../../planspiel1215/host/plan1222/ablaeufe/katalog700.js";
import { tagVon, werktageZwischen } from "../../planspiel1215/host/plan1222/ablaeufe/zeit.js";
import { ablaufName, katalogLesbar } from "../../planspielFassung/direkt/ablaufNamen.js";
import { weitergabePruefen, weitergebenText } from "../../tagesbericht/ablauf.js";
import { rollenVon } from "../../tagesbericht/profilEmpfang.js";
import { anlassText } from "../../tagesbericht/ablaufSicht.js";
import { gesteFuer } from "./gesten.js";
import { traegerVon } from "../../planspiel1215/host/plan1222/ablaeufe/traeger.js";

const L = (x) => (Array.isArray(x) ? x : []);
const de = (iso) => (/^\d{4}-\d{2}-\d{2}/.test(String(iso || "")) ? String(iso).slice(0, 10).split("-").reverse().join(".") : null);
export const ZUSTAND = Object.freeze({ rot: "Hängt", orange: "In Verzug", gruen: "Läuft" });
const NIEMAND = { je: new Map() }, wer = (s) => { const t = traegerVon(s, NIEMAND); return t.key ? t.name : null; };
const satz = (t) => (/[.!?]$/.test(t) ? t : `${t}.`);

/** « seit » : le jour où l'étape a été donnée ; elle attend encore : le jour où la précédente s'est finie. */
export function seitWann(schritte, i, heute) {
  const tag = schritte[i].seit || (i > 0 ? schritte[i - 1].erledigt || schritte[i - 1].seit : null);
  if (!tag) return null;
  const n = heute ? werktageZwischen(tag, heute) : null;
  return { tag, text: tag === heute ? "heute" : n ? `${n} ${n === 1 ? "Werktag" : "Werktagen"} (${de(tag)})` : de(tag) };
}

/** D'abord ce qui est à moi, puis ce qui est arrêté ou en retard (le plus ancien d'abord, sans date : après), puis ce qui tourne. À égalité : l'ordre du Planspiel. */
export const GRUPPEN = Object.freeze([["mir", "Bei dir"], ["haengt", "Es hängt"], ["laeuft", "Läuft gut"]]);
export const gruppeVon = (e) => (e.beiMir ? "mir" : e.zustand !== "gruen" ? "haengt" : "laeuft");
function ordnen(liste) {
  const g = (e) => (e.beiMir ? 0 : 2) + (e.zustand !== "gruen" ? 0 : 1), seit = (e) => (e.zustand === "gruen" ? "" : (e.seit && e.seit.tag) || "9999");
  return liste.map((e, i) => [e, i]).sort(([a, i], [b, j]) => g(a) - g(b) || (seit(a) < seit(b) ? -1 : seit(a) > seit(b) ? 1 : i - j)).map(([e]) => e);
}

/** INFO-STANDARD : ce que la carte répond de plus, seulement d'après l'Ablauf lu. `warum` : la cause, pas le retard ; `bis` : la Frist ; `sonst` : ce qui attend derrière ;
 *  une étape de la paie se compte, son titre ne se dit pas ici. */
const istLohn = (s) => s.funktion === "personal_lohn" || L(s.profile).includes("lohn");
export function antwortenVon(p, i, ohneJa) {
  const nach = p.schritte.slice(i + 1).filter((s) => !["erledigt", "storniert"].includes(s.stand)), n = nach[0], w = n ? wer(n) : null, wo = n && !istLohn(n) ? `: ${ablaufName(n.titel)}${w ? ` (${w})` : ""}` : "";
  const grund = p.motive.find((m) => m.text !== p.frist.text);
  return {
    warum: p.schritt.stand === "blockiert" && p.blockGrund && !p.lohn ? satz(`Blockiert: ${p.blockGrund}`) : grund ? satz(grund.text) : ohneJa ? "Das Ja für diesen Schritt fehlt." : null,
    bis: p.frist.tag || p.frist.text !== "Ohne Frist" ? p.frist.text : "keine Frist eingetragen",
    sonst: !n ? "Der Ablauf bleibt offen, es ist der letzte Schritt." : nach.length === 1 ? `1 Schritt wartet${wo}.` : `${nach.length} Schritte warten${wo ? `, zuerst${wo}` : ""}.`,
    woher: p.kettenCode ? "aus der vorbereiteten Kette" : "aus dem Ablauf und seinen Aufgaben",
  };
}

function eintrag(p, kontext, heute, drole, hand) {
  const i = p.schritt.position - 1, schritte = p.schritte.map((s, k) => ({ nr: s.nr, titel: ablaufName(s.titel), wer: wer(s),
    stand: s.stand === "erledigt" ? "fertig" : k === i ? "jetzt" : s.stand === "storniert" ? "storniert" : "offen", fertigAm: s.stand === "erledigt" ? de(s.erledigt) : null, frist: de(s.frist) }));
  const katalog = p.heute && p.heute.id ? katalogLesbar(katalogHeute()).je.get(p.heute.id) : null;
  // une chaîne préparée : son étape est « offen » et personne n'a encore dit oui ; elle n'est donc pas en travail, elle attend un Ja (« zu_genehmigen » le dit déjà dans `haengt`)
  const da = p.schritte[i] || {}, ohneJa = !!p.kettenCode && !p.lohn && p.schritt.stand === "offen" && !da.freigegeben;
  const begonnen = p.schritte.some((s) => s.freigegeben || ["erledigt", "fehlgeschlagen", "blockiert"].includes(s.stand));   // la règle de ketteAbbrechbar (modules/ketten/steuerung.js)
  const e = {
    id: p.id, name: ablaufName(p.name), anlass: kontext, zustand: p.zustand, zustandText: ZUSTAND[p.zustand], beiMir: p.duBistDran,
    jetzt: ablaufName(p.schritt.titel), nr: p.schritt.nr, schritt: p.schritt.position, von: p.schritt.von, wer: p.traeger.name, niemand: p.traeger.besetzt === false,
    seit: seitWann(p.schritte, i, heute), frist: p.frist.tag && !p.motive.some((m) => m.text === p.frist.text) ? p.frist.text : null, haengt: p.motive.map((m) => satz(m.text)), endet: p.schritt.ende && p.schritt.ende.text ? p.schritt.ende.text : null,
    wartet: p.schritt.stand === "wartet", stand: p.schritt.stand, kette: !!p.kettenCode, hand: p.kettenCode && !p.lohn ? { id: p.id, schritt: (p.schritte[i] || {}).code || "", recht: hand ? hand(p.kettenCode, p.schritte[i], p.schritt.stand) : false, nein: !!(hand && hand.nein && begonnen) } : null, ohneJa, wartetJa: ohneJa || (!!p.kettenCode && p.schritt.stand === "zu_genehmigen"), lohn: !!p.lohn, funktion: p.schritt.funktion, profile: p.schritt.profile, fertig: schritte.filter((s) => s.stand === "fertig").length, schritte, danach: katalog ? katalog.folgt.map((x) => katalogLesbar(katalogHeute()).je.get(x)).filter((a) => a && !a.lohn).map((a) => ({ id: a.id, name: a.name })) : [],
  };
  // la raison écrite par la personne qui a bloqué : le texte de la tâche, déjà ouvert à la Leitung dans « Alle Aufgaben » ; jamais pour une étape de la paie
  if (p.blockGrund && e.stand === "blockiert" && !e.lohn) e.haengt = [satz(`Blockiert: ${p.blockGrund}`), ...e.haengt.slice(1)];
  return { ...e, antworten: antwortenVon(p, i, ohneJa), geste: e.beiMir || e.zustand !== "gruen" || (ohneJa && e.hand && e.hand.recht) ? gesteFuer(e, drole, !!hand) : null };
}

/** @param hand (kettenCode, schritt, stand) → ce profil peut-il donner son oui à ce pas ? (handRecht.js) ; null : pas de oui d'ici.
 *  → { gelesen, zahl, eintraege, haengt, laeuft, beiMir, nichtGelesen } ; `gelesen` faux : aucun nombre (null), jamais 0. */
export function ablaeufeSicht(quellen, { heute, profil = null, darf = false, hand = null } = {}) {
  const A = ablaeufeLesen(quellen || {}, null, { heute, profil, freitext: darf, jaHaengt: true });
  const kontext = new Map(L(quellen && quellen.dossiers && quellen.dossiers.ketten).map((e) => [String(e.kette.id), anlassText(e.kette)]));
  for (const k of L(quellen && quellen.kettenDossiers)) kontext.set(String(k.id), String((k.kontext && k.kontext.baustelle) || ""));
  // seulement ce que CETTE lecture devait rendre ; la Besetzung, lue après, manque sans rien fausser et se dit au détail
  const nichtGelesen = A.nichtGelesen.filter((n) => ["Laufende Abläufe", "Ketten"].includes(n.quelle)).map((n) => n.text);
  if (!A.punkte) return { gelesen: false, zahl: null, eintraege: [], haengt: null, laeuft: null, beiMir: null, nichtGelesen, fertig: null };
  const eintraege = ordnen(A.punkte.map((p) => eintrag(p, kontext.get(p.id) || "", heute, darf ? profil : null, hand))), n = (f) => eintraege.filter(f).length;
  return { gelesen: true, zahl: eintraege.length, eintraege, haengt: n((e) => e.zustand !== "gruen"), laeuft: n((e) => e.zustand === "gruen"), beiMir: n((e) => e.beiMir), nichtGelesen, fertig: fertigHeute(quellen, heute) };
}

/** Les Abläufe finis aujourd'hui : ils ne comptent plus dans « Laufend », ils restent visibles ici. null = pas lu. */
export function fertigHeute(quellen, heute) {
  const D = quellen && quellen.dossiers; if (!D || !Array.isArray(D.ketten) || quellen.fertigGelesen === false) return null;
  return D.ketten.filter((d) => d && d.kette && !d.kette.abgebrochen && L(d.lage).length && d.lage.every((z) => z && z.stand === "erledigt"))
    .map((d) => ({ id: String(d.kette.id), name: ablaufName(((((d.kette.kontext || {}).folge || {}).modell || {}).name) || "Ablauf ohne Namen"), anlass: anlassText(d.kette), schritte: d.lage.length,
      am: d.lage.flatMap((z) => [z.aufgabe, ...L(z.teile).map((x) => x && x.aufgabe)]).map((a) => tagVon(a && a.erledigtAm)).filter(Boolean).sort().pop() || null }))
    .filter((x) => x.am === heute);
}

/** « Erledigt melden » : la tâche de l'étape de maintenant, si l'app dit qu'elle est à cette personne (weitergabePruefen, la règle d'aujourd'hui) ; sinon null. */
export function meinSchritt(quellen, id, nr, ich) {
  const d = L(quellen && quellen.dossiers && quellen.dossiers.ketten).find((x) => String(x.kette.id) === id), z = d && L(d.lage).find((x) => x && Number(x.nr) === nr);
  if (!z || !ich) return null;
  for (const a of [z.aufgabe, ...L(z.teile).filter((t) => t && t.stand !== "erledigt").map((t) => t.aufgabe)].filter((x) => x && !["erledigt", "geprueft"].includes(x.status))) {
    const p = weitergabePruefen({ kette: d.kette, aufgabe: a, kontoId: ich.kontoId, rollen: rollenVon(ich) });
    if (!p.refus) return { aufgabeId: a.id, weiter: p.naechster ? weitergebenText(p.naechster) : null };
  }
  return null;
}

/** Le catalogue et les modèles, préparés en deux pauses pendant que la lecture est en route : la liste arrive sans un long calcul d'un bloc. → arrêt */
export function vorbereiten(heute, spaeter = (f) => setTimeout(f, 0), weg = clearTimeout) {
  let t = spaeter(() => { katalogLesbar(katalogHeute()); t = spaeter(() => { ablaeufeSicht({ dossiers: { ketten: [] }, kettenDossiers: [] }, { heute }); }); });
  return () => weg(t);
}
/** Le catalogue d'aujourd'hui, par domaine ; Lohn : le nom du domaine et le nombre, jamais une étape. */
export const katalogSicht = () => katalogLesbar(katalogHeute()).bereiche.filter((b) => b.ablaeufe.length);
/** Chercher par mots dans les noms, les domaines et les étapes. */
export function katalogSuchen(wort) {
  const w = String(wort || "").toLowerCase().split(/\s+/).filter(Boolean);
  if (w.join("").length < 2) return null;
  return katalogLesbar(katalogHeute()).ablaeufe.filter((a) => { if (a.lohn) return false; const t = `${a.name} ${a.bereichName} ${a.schritte.map((s) => s.titel).join(" ")}`.toLowerCase(); return w.every((x) => t.includes(x)); });
}
export const katalogEiner = (id) => katalogLesbar(katalogHeute()).je.get(id) || null;
