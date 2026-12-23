// ZWILLING NACH PLANSPIEL 1223 · Z4-ABLAEUFE : ce que l'écran montre. PUR (ni lecture ni horloge).
//  UNE source : `ablaeufeLesen`, la fonction du Planspiel (Teil `ablaeufe`) : mêmes dossiers, même étape « jetzt », même état. Les noms passent
//  par `ablaufNamen.js`, comme le catalogue du Planspiel. Un mot non lu dit « nicht gelesen ».
import { ablaeufeLesen } from "../../planspiel1215/host/plan1222/ablaeufe/index.js";
import { katalogHeute } from "../../planspiel1215/host/plan1222/ablaeufe/katalog700.js";
import { tagVon, werktageZwischen } from "../../planspiel1215/host/plan1222/ablaeufe/zeit.js";
import { ablaufName, katalogLesbar } from "../../planspielFassung/direkt/ablaufNamen.js";
import { weitergabePruefen, weitergebenText } from "../../tagesbericht/ablauf.js";
import { rollenVon } from "../../tagesbericht/profilEmpfang.js";
import { anlassText } from "../../tagesbericht/ablaufSicht.js"; import { anlassKlar } from "../../tagesbericht/anlassName.js";
import { gesteFuer } from "./gesten.js";
import { textOhne } from "../entscheidung/privat.js";
import { tagKurz } from "../entscheidung/worte.js";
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

/** D'où l'app le sait. */
function woherVon(p, i) {
  const s = p.schritte[i] || {}, vor = p.schritte[i - 1];
  if (p.schritt.stand === "wartet" && vor) return vor.erledigt ? `Schritt ${vor.nr} wurde am ${de(vor.erledigt)} als erledigt gemeldet.` : `Schritt ${vor.nr} ist als erledigt gemeldet, der Tag ist nicht eingetragen.`;
  if (p.kettenCode) return "Aus dem Ablauf, den die App vorbereitet hat.";
  return s.seit ? `Aus der Aufgabe zu diesem Schritt, gegeben am ${de(s.seit)}.` : "Aus der Aufgabe zu diesem Schritt, der Tag ist nicht eingetragen.";
}

/** UNE CAUSE = UNE LIGNE : la même cause chez le même porteur → { key, text } ; un blocage propre à un Ablauf : null, il garde sa ligne. */
export function ursacheVon(e) {
  if (e.niemand) return { key: `niemand:${e.wer}`, text: `heute niemand da bei ${e.wer}` };
  if (e.wartetJa) return { key: "ja", text: "das Ja fehlt" };
  if (e.wartet) return { key: "weitergeben", text: "fertig, aber nicht weitergegeben" };
  if (e.stand === "fehlgeschlagen") return { key: "fehl", text: "der Schritt ist fehlgeschlagen" };
  return e.zustand === "orange" ? { key: `meldung:${e.wer}`, text: `Frist vorbei, es fehlt die Meldung „erledigt“ von ${e.wer}` } : null;
}
/** Une liste déjà ordonnée → ses lignes : `{ e }` ou `{ key, text, liste }` (au moins `ab` Abläufe pour la même cause, à la place du plus pressé). */
export function buendeln(liste, ab = 3) {
  const je = new Map(); for (const e of liste) { const u = ursacheVon(e); if (u) { if (!je.has(u.key)) je.set(u.key, { ...u, liste: [] }); je.get(u.key).liste.push(e); } }
  const aus = [], da = new Set();
  for (const e of liste) { const u = ursacheVon(e), b = u && je.get(u.key); if (!b || b.liste.length < ab) aus.push({ e }); else if (!da.has(u.key)) { da.add(u.key); aus.push(b); } }
  return aus;
}
/** La situation en une phrase, puis le cas qui attend depuis le plus longtemps. */
export function lageSatz(s) {
  if (!s || !s.gelesen || !s.zahl) return null;
  const n = s.haengt, kopf = n ? `${n} von ${s.zahl} ${s.zahl === 1 ? "Ablauf" : "Abläufen"} ${n === 1 ? "hängt" : "hängen"}${s.beiMir ? `, ${s.beiMir} ${s.beiMir === 1 ? "liegt" : "liegen"} bei dir` : ""}.` : s.zahl === 1 ? "Der eine Ablauf läuft gut." : `Alle ${s.zahl} Abläufe laufen gut.`;
  const alt = s.eintraege.filter((e) => e.zustand !== "gruen" && e.seit && e.seit.tag).sort((a, b) => (a.seit.tag < b.seit.tag ? -1 : a.seit.tag > b.seit.tag ? 1 : 0))[0];
  return { kopf, alt: alt ? { id: alt.id, text: `Am längsten wartet „${alt.name}“${alt.anlass ? `, ${alt.anlass}` : ""}: ${alt.seit.text === "heute" ? "seit heute" : `seit ${alt.seit.text}`} bei ${alt.wer}.` } : null };
}
/** Ce qui court en ce moment, par Ablauf du catalogue → Map(id → { laeuft, haengt, liste }). Pas lu : null (aucun nombre, jamais 0). */
export function laufendJe(s) {
  if (!s || !s.gelesen) return null;
  const je = new Map(); for (const e of s.eintraege) if (e.katalogId) { const z = je.get(e.katalogId) || { zahl: 0, haengt: 0, liste: [] }; z.zahl += 1; if (e.zustand !== "gruen") z.haengt += 1; z.liste.push(e); je.set(e.katalogId, z); }
  return je;
}

/** D'abord ce qui est à moi, puis ce qui est arrêté ou en retard, puis ce qui tourne. Dans ce qui est arrêté : la Frist passée ou d'aujourd'hui d'abord
 *  (la plus ancienne en tête), puis ce qui attend depuis le plus longtemps, sans date : après. À égalité : l'ordre du Planspiel. */
export const GRUPPEN = Object.freeze([["mir", "Bei dir"], ["haengt", "Es hängt"], ["laeuft", "Läuft gut"]]);
export const gruppeVon = (e) => (e.beiMir ? "mir" : e.zustand !== "gruen" ? "haengt" : "laeuft");
function ordnen(liste, heute) {
  const g = (e) => (e.beiMir ? 0 : 2) + (e.zustand !== "gruen" ? 0 : 1), eilig = (e) => (e.fristTag && e.fristTag <= heute ? e.fristTag : "9999"), seit = (e) => (e.zustand === "gruen" ? "" : (e.seit && e.seit.tag) || "9999"), vor = (x, y) => (x < y ? -1 : x > y ? 1 : 0);
  return liste.map((e, i) => [e, i]).sort(([a, i], [b, j]) => g(a) - g(b) || vor(eilig(a), eilig(b)) || vor(seit(a), seit(b)) || i - j).map(([e]) => e);
}

/** INFO-STANDARD : ce que la carte répond de plus, seulement d'après l'Ablauf lu. `warum` : la cause, pas le retard ; `bis` : la Frist ; `sonst` : ce qui attend derrière ;
 *  une étape de la paie se compte, son titre ne se dit pas ici. */
const istLohn = (s) => s.funktion === "personal_lohn" || L(s.profile).includes("lohn");
export function antwortenVon(p, i, ohneJa) {
  const nach = p.schritte.slice(i + 1).filter((s) => !["erledigt", "storniert"].includes(s.stand)), n = nach[0], w = n ? wer(n) : null, wo = n && !istLohn(n) ? `: ${ablaufName(n.titel)}${w ? ` (${w})` : ""}` : "";
  const grund = p.motive.find((m) => m.text !== p.frist.text);
  const gibt = p.schritt.stand === "wartet" && i > 0 && !p.lohn && grund ? /^Schritt \S+ ist fertig\. (.+) muss an /.exec(grund.text) : null, vor = p.schritte[i - 1];
  return {
    warum: gibt ? `${istLohn(vor) ? "Der Schritt davor" : `„${ablaufName(vor.titel)}“`} ist ${vor.erledigt ? `seit ${de(vor.erledigt)} ` : ""}fertig, aber nicht weitergegeben. Dran: ${gibt[1]}.` : p.schritt.stand === "blockiert" && p.blockGrund && !p.lohn ? satz(`Blockiert: ${p.blockGrund}`) : grund ? satz(grund.text) : ohneJa ? "Das Ja für diesen Schritt fehlt." : null,
    bis: p.frist.tag || p.frist.text !== "Ohne Frist" ? p.frist.text : "keine Frist eingetragen",
    sonst: !n ? "Der Ablauf bleibt offen, es ist der letzte Schritt." : nach.length === 1 ? `1 Schritt wartet${wo}.` : `${nach.length} Schritte warten${wo ? `, zuerst${wo}` : ""}.`,
    woher: woherVon(p, i),
  };
}

function eintrag(p, kontext, heute, drole, hand, leser) {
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
  e.katalogId = p.heute && p.heute.id ? p.heute.id : null; e.fristTag = p.frist.tag || null;
  e.dahinter = schritte.slice(i + 1).filter((s) => s.stand === "offen").length;
  // la raison écrite par la personne qui a bloqué : le texte de la tâche, déjà ouvert à la Leitung dans « Alle Aufgaben » ; jamais pour une étape de la paie
  if (p.blockGrund && e.stand === "blockiert" && !e.lohn) e.haengt = [satz(`Blockiert: ${p.blockGrund}`), ...e.haengt.slice(1)];
  // le jour de la ligne : la Frist, sinon depuis quand ; l'occasion et la raison sont du texte libre : ni examen médical ni papier personnel pour qui n'en a pas le droit
  e.tag = e.fristTag ? `${e.fristTag < heute ? "seit" : "bis"} ${tagKurz(e.fristTag)}` : e.seit && e.seit.tag ? `seit ${tagKurz(e.seit.tag)}` : "";
  e.anlass = textOhne(e.anlass, leser); e.haengt = e.haengt.map((t) => textOhne(t, leser));
  const roh = antwortenVon(p, i, ohneJa), antworten = { ...roh, warum: textOhne(roh.warum, leser) };
  if (e.wartet && antworten.warum) e.haengt = [antworten.warum, ...e.haengt.slice(1)];   // le détail dit la même cause que la carte
  return { ...e, antworten, geste: e.beiMir || e.zustand !== "gruen" || (ohneJa && e.hand && e.hand.recht) ? gesteFuer(e, drole, !!hand) : null };
}

/** Pour quel chantier, quel client : le texte écrit, ou le nom retrouvé d'un événement (M5) ; pas encore lu : sa sorte en clair. */
const anlassVon = (kette, quellen) => anlassKlar(kette.kontext && kette.kontext.anlass, quellen && quellen.anlassNamen) || anlassText(kette);
/** Pas lu reste pas lu (null) ; l'occasion passe la même règle que dans la liste. */
const fertigOhne = (q, heute, leser) => { const l = fertigHeute(q, heute); return l && l.map((x) => ({ ...x, anlass: textOhne(x.anlass, leser) })); };
/** @param hand (kettenCode, schritt, stand) → ce profil peut-il donner son oui à ce pas ? (handRecht.js) ; null : pas de oui d'ici.
 *  → { gelesen, zahl, eintraege, haengt, laeuft, beiMir, nichtGelesen } ; `gelesen` faux : aucun nombre (null), jamais 0. */
export function ablaeufeSicht(quellen, { heute, profil = null, darf = false, hand = null } = {}) {
  const A = ablaeufeLesen(quellen || {}, null, { heute, profil, freitext: darf, jaHaengt: true });
  const kontext = new Map(L(quellen && quellen.dossiers && quellen.dossiers.ketten).map((e) => [String(e.kette.id), anlassVon(e.kette, quellen)]));
  for (const k of L(quellen && quellen.kettenDossiers)) kontext.set(String(k.id), String((k.kontext && k.kontext.baustelle) || ""));
  // seulement ce que CETTE lecture devait rendre ; la Besetzung, lue après, manque sans rien fausser et se dit au détail
  const nichtGelesen = A.nichtGelesen.filter((n) => ["Laufende Abläufe", "Ketten"].includes(n.quelle)).map((n) => n.text);
  if (!A.punkte) return { gelesen: false, zahl: null, eintraege: [], haengt: null, laeuft: null, beiMir: null, nichtGelesen, fertig: null };
  const eintraege = ordnen(A.punkte.map((p) => eintrag(p, kontext.get(p.id) || "", heute, darf ? profil : null, hand, profil)), heute), n = (f) => eintraege.filter(f).length;
  return { gelesen: true, zahl: eintraege.length, eintraege, haengt: n((e) => e.zustand !== "gruen"), laeuft: n((e) => e.zustand === "gruen"), beiMir: n((e) => e.beiMir), nichtGelesen, fertig: fertigOhne(quellen, heute, profil) };
}

/** Les Abläufe finis aujourd'hui : ils ne comptent plus dans « Laufend », ils restent visibles ici. null = pas lu. */
export function fertigHeute(quellen, heute) {
  const D = quellen && quellen.dossiers; if (!D || !Array.isArray(D.ketten) || quellen.fertigGelesen === false) return null;
  return D.ketten.filter((d) => d && d.kette && !d.kette.abgebrochen && L(d.lage).length && d.lage.every((z) => z && z.stand === "erledigt"))
    .map((d) => ({ id: String(d.kette.id), name: ablaufName(((((d.kette.kontext || {}).folge || {}).modell || {}).name) || "Ablauf ohne Namen"), anlass: anlassVon(d.kette, quellen), schritte: d.lage.length,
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
