// ============================================================
//  V2 · ANSCHLUSS · assistent.js (plan 1217, V2-RACCORD LOT 5) — CONCEPT 15.3 : JOSAN-ASSISTENT COMME ACCÈS EN LECTURE
//  AU MODÈLE V2. Un DOMAINE au contrat de lib/assistent/wissen/vertrag.js ({ id, titel, ansicht, objekte, beispiel,
//  quelle, leser(p, welt) → Antwort }), ajouté à la porte des domaines (wissen/stellen.js `aktiveDomaenen`, ligne
//  complétée) seulement sous concept:v2_assistent_1218 (AUS : la liste d'hier, même objet). AssistentFrage.jsx intouché.
//  Le lecteur lit `welt` (ce que l'hôte de l'Assistent a déjà chargé : data.weeks, data.stammdaten, verfuegbarkeit,
//  antraege, qualis) et répond par les moteurs V2 (echt.js) dans le CADRE de T-D (gedaechtnis/assistent.js
//  `antwortRahmen`) : date, périmètre, source, calcul, données manquantes ; une demande d'action reçoit
//  `anwendungPruefen` — Josan n'exécute rien (ausgefuehrt: false). Aucun nom inventé, aucun montant, aucune paie.
//  PUR (l'heure vient de welt.jetzt).
// ============================================================
import { echteDoppelbelegungen, echterVergleich, NICHT_GEPRUEFT, lauf, wocheWaehlen } from "./echt.js";   // NICHT_GEPRUEFT : avant tout calcul (semaine non lue)
import { v2Lage } from "./lage.js";
import { antwortRahmen, absichtErkennen, frageTyp } from "../gedaechtnis/assistent.js";
import { berlinTeile } from "../kern/index.js";
import { istEinstellenFrage, einstellenAntwort, ZIEL_GEMEINSAM, ZIEL_UEBUNG } from "../gedaechtnis/einstellen.js"; import { v2EchteDatenAn as ohneKopieWort } from "./schalter.js"; import { schalterAn as zielSchalterAn } from "../../../lib/schalterKarte.js";   /* HOTFIX7 : clé echte_daten AN → aucun mot « Kopie » */   // R9.1 « Personal einstellen? »
import { aktuellerLeser, lageSicht, doppeltSicht, vergleichSicht, verweigertText } from "./sicht.js"; import { kanalSicht, v2SichtKanalAn } from "../propagation/kanal1220.js";   // LOT 4e : filtre de droits du profil courant
import { folgewochenLesen, deckungMit, gewaehlteWoche } from "./assistentDeckung1220.js";   // 15-30 et 15-32 : la semaine dans le geste, les Folgewochen lues (clé concept:v2_assistent_deckung_1220, AUS : même objet, folgewochen: null)
import { kontextMit } from "../gedaechtnis/kontext1220.js";   // 15-28 : le contexte ne garde que les objets encore autorisés (clé concept:v2_assistent_kontext_1220, AUS : même objet)
import { deckungFunktionLesen, fehlendMit } from "./assistentDeckungFunktion1220.js";   // 15-29 : la Deckung par fonction de la semaine montrée, prise dans un calcul déjà fait (clé concept:v2_assistent_deckung_funktion_1220, AUS : null, welt.deckung comme avant)
import { mitAnwendung } from "./assistentAnwendung1220.js";   // 15-26 : avant tout geste réel, le contrôle de l'écran métier (anwendungPruefen) ; rien exécuté (clé concept:v2_assistent_anwendung_1220, AUS : même objet)
import { mitUebung } from "./assistentUebung1220.js";   // 15-24 : l'assistant prépare un exercice pour les cinq types calculés (clé concept:v2_assistent_typen_1220, AUS : même objet)
import { mitOption } from "./assistentOption1220.js";   // 15-21 : coût et validité de l'option (clé concept:v2_assistent_option_gueltig_1220, AUS : même objet)
import { mitRahmenLeser } from "../gedaechtnis/rahmenLeser.js";   // A5 (C2-APPELANTS-A) : le cadre 15.3 affiché sous concept:v2_audit_14_15_1219 (AUS : même réponse)
import { nachDossierDomaenen } from "./nachDossier1220.js";   // LOT concept:v2_assistent_dossier_1220 : AUS = []

const liste = (x) => (Array.isArray(x) ? x : []);
const PLAN = { view: "plan" };

/** L'état « déjà chargé » de l'Assistent, à la forme du relais du Wochenplan. */
export function standAusWelt(welt) {
  const w = welt || {};
  const d = w.data || {};
  if (!Array.isArray(d.weeks)) return null;
  return { weeks: d.weeks, sd: d.stammdaten || null, verf: w.verfuegbarkeit || null, antraege: Array.isArray(w.antraege) ? w.antraege : null,
    qualis: Array.isArray(w.qualis) ? w.qualis : null, week: null };
}

const jetztMin = (welt) => { const j = welt && welt.jetzt; const t = j instanceof Date ? j.getTime() : typeof j === "number" ? j : null; return t == null || Number.isNaN(t) ? null : Math.floor(t / 60000); };

/** Kein Urteil heißt nicht « keine Schicht » : steht jemand im Wochenplan dieser Woche, sagt der Satz es ; gezählt wird hier nichts (dieser Leser kennt woche.js nicht). */
function ohneUrteil(stand, heute) {
  const w = wocheWaehlen(stand, heute).week, da = liste(w && w.blocks).some((b) => liste(b && b.pers).some((p) => Object.values((p && p.perDay) || {}).some((d) => d && String(d.abgerechnet || d.gemeldet || "").trim())));
  return da ? "Für diese Woche hat der Zwilling noch kein Urteil. Die geplanten Schichten stehen im Wochenplan." : "Diese Woche ist keine Schicht geplant.";
}

/** La réponse au contrat Antwort (+ `rahmen`, le cadre T-D). */
export function v2Antworten(p = {}, welt = {}) { const a = v2AntwortenRoh(p, welt); return v2SichtKanalAn() ? kanalSicht(a, (welt && welt.leser) || aktuellerLeser(), "assistent") : a; } function v2AntwortenRoh(p = {}, welt = {}) {   // concept:v2_sicht_kanal_1220 : la réponse passe la MÊME règle par chantier (AUS : le même objet) ; AssistentFrage* (épinglé) n'est pas touché : filtre en amont
  const stand = standAusWelt(welt);
  const jm = jetztMin(welt);
  const heute = jm != null ? berlinTeile(jm).tag : "";
  const absicht = absichtErkennen(p.text || "");
  const grenzeMit = (offen, nicht = NICHT_GEPRUEFT) => `Nur lesen: Josan führt nichts aus. ${nicht}${offen.length ? ` Nicht gelesen: ${offen.join(", ")} — solange ist kein Verdikt „bereit“.` : ""}`;
  let grenze = grenzeMit([]);
  if (!stand) {
    return { gemessen: false, kopf: "Verdikte des Zwillings: der Wochenplan ist nicht gelesen.", zeilen: [], grenze, ziel: PLAN,
      rahmen: antwortRahmen({ datum: jm, umfang: "Wochenplan", quelle: "", rechnung: "", fehlendeDaten: ["Wochenplan nicht gelesen"] }) };
  }
  const L = (welt && welt.leser) || aktuellerLeser();   // LOT 4e : `welt.leser` pour les bancs ; sinon le profil de la session
  if (!L.darf.plan) {
    return { gemessen: false, kopf: verweigertText(L), zeilen: [], grenze, ziel: PLAN, verweigert: true,
      rahmen: antwortRahmen({ datum: jm, umfang: "Wochenplan", quelle: "", rechnung: "", fehlendeDaten: [verweigertText(L)] }) };
  }
  const lage = lageSicht(v2Lage(stand, { heute }), L);   // LOT 6 : la même enveloppe (même calcul) que les écrans et Meine Signale
  const v = lage.verdikte;
  const ungelesen = [...new Set(v.flatMap((x) => Object.entries(x.quellen || {}).filter(([, z]) => z !== "gelesen").map(([q]) => q)))].sort();   // LOT 4b : calculé, jamais écrit en dur
  grenze = grenzeMit(ungelesen, lage.kopf.nichtGeprueft);   // LOT 4f : ce qui n'est pas jugé CETTE semaine
  const doppelt = doppeltSicht(echteDoppelbelegungen(stand, { heute }), L).faelle;
  const offen = v.filter((x) => x.zustand === "nicht_moeglich");
  const zuBest = v.filter((x) => x.zustand === "zu_bestaetigen");
  const zeilen = [
    ...offen.map((x) => ({ text: `Nicht möglich: ${x.baustelle} · ${x.tag}${x.fehlend.length ? ` · fehlt ${x.fehlend.join(", ")}` : ""}`, ziel: PLAN })),
    ...doppelt.map((d) => ({ text: `Zweimal eingeplant: ${d.person} · ${d.zeit} (${d.baustellen.join(" und ")})`, ziel: PLAN })),
  ];
  const typ = frageTyp(p.text || "");
  if (!typ && istEinstellenFrage(p.text || "")) return einstellenV2({ welt, stand, heute, jm, absicht, lage, v, L, grenze });   // les six types du tableau 15.3 d'abord
  if (typ && typ.typ === "investition") {
    const [p0, p1] = vergleichSicht(echterVergleich(stand, { heute }), L).varianten;
    zeilen.push({ text: `Mit Verstärkung je offenem Posten: Posten besetzt ${p0.posten} → ${p1.posten} ${ohneKopieWort() ? "(angenommen, nichts gespeichert, Kosten nicht gemessen)" : "(Kopie, Kosten nicht gemessen)"}`, ziel: PLAN });   // HOTFIX7b : même règle que l'einstellen
  }
  const kopf = v.length
    ? `Diese Woche: ${v.length} Schichten · ${offen.length} nicht möglich · ${zuBest.length} zu bestätigen · ${doppelt.length} Doppelbelegung${doppelt.length === 1 ? "" : "en"}.`
    : ohneUrteil(stand, heute);
  const rahmen = antwortRahmen({
    datum: jm, umfang: "Wochenplan dieser Woche", quelle: "Wochenplan, Stammdaten, Verfügbarkeit (gelesen)", rechnung: "V2 personal: gemeinsame Besetzung aller Schichten",
    fehlendeDaten: ungelesen.map((q) => `${q} nicht gelesen`), aktion: { text: "Im Wochenplan ansehen", geste: null },
    zahlen: [{ name: "Schichten", wert: v.length, einheit: "", quelle: "motor" }, { name: "nicht möglich", wert: offen.length, einheit: "", quelle: "motor" }],
  });
  return kontextMit(mitAnwendung(mitUebung(mitOption({
    gemessen: true, kopf: absicht === "anwendung" ? `${kopf} Ausführen kann ich das nicht: du entscheidest im Wochenplan.` : kopf,
    zeilen: [...(zeilen.length ? zeilen : v.length ? [{ text: "Keine Schicht ist nicht möglich, niemand doppelt eingeplant.", ziel: PLAN }] : []),
      ...(lage.kopf.v1 ? [{ text: lage.kopf.v1, ziel: PLAN, v1: true }] : [])],   // LOT 4f : la réponse V1 (Machbarkeit) à côté
    grenze, ziel: PLAN, rahmen, lage: lage.kopf,
  }, typ, welt), typ, absicht), absicht, typ, { welt, L, ungelesen }), { profil: L.profil || "", erlaubt: v.map((x) => x.baustelle),
    genannt: [...offen.map((x) => x.baustelle), ...doppelt.flatMap((d) => d.baustellen || [])] });
}

/** R9.1 : « Personal einstellen? » (concept 15.3, E2-273…277) — chiffres du moteur seulement, droits du lecteur appliqués. */
function einstellenV2({ welt, stand, heute, jm, absicht, lage, v, L, grenze }) {
  const l = lauf(stand, { heute });
  const woche = gewaehlteWoche(stand, heute, l.von), fw = folgewochenLesen(stand, woche, L);   // AUS : fw = null, folgewochen: null comme avant
  let vergleich = null;
  try { const [p0, p1] = vergleichSicht(echterVergleich(stand, { heute }), L).varianten; if (p0 && p1) vergleich = { vorher: p0.posten, nachher: p1.posten }; } catch { vergleich = null; }
  const df = deckungFunktionLesen(welt, woche);   // AUS : null
  const a = einstellenAntwort({ deckung: (df && df.deckung) || (welt && welt.deckung) || null, v1: l.v1 || null, verdikte: v, vergleich, folgewochen: fw ? fw.gelesen : null }); if (ohneKopieWort()) { a.zeilen = a.zeilen.map((z) => ({ ...z, text: String(z.text).replace("Schon geprüft (Kopie)", "Schon geprüft (angenommen, nichts gespeichert)") })); a.aktionen = a.aktionen.map((x) => ({ ...x, text: String(x.text).replace(" (Kopie)", "") })); const erreichbar = (z) => z === ZIEL_UEBUNG ? zielSchalterAn("concept:v2_ecran_vergleich_1217") === true : z !== ZIEL_GEMEINSAM; a.aktionen = a.aktionen.filter((x) => erreichbar(x.ziel)); a.zeilen = a.zeilen.map((z) => (z.ziel && !erreichbar(z.ziel) ? { text: z.text } : z)); }   // R2 R-5 (19.12) : sous echte AN, un lien qui ne mène nulle part ne s'affiche pas — « Gemeinsame Prüfung » (ancre v2.dossier.172 : klick-r2, le clic reste sur /assistent) jamais ; « Als Übung » (v2.vergleich, R3) seulement si vergleich AN
  const ziel = absicht === "uebung" ? ZIEL_UEBUNG : ZIEL_GEMEINSAM;
  return deckungMit({
    gemessen: true,
    kopf: absicht === "anwendung" ? `${a.kopf} Einstellen kann ich nicht: du entscheidest.` : a.kopf,
    zeilen: [...a.zeilen, ...(df ? df.zeilen : []), ...(fw ? fw.zeilen : []), { text: a.schluss, ...(!ohneKopieWort() || a.aktionen.some((x) => x.ziel === ZIEL_GEMEINSAM) ? { ziel: ZIEL_GEMEINSAM } : {}) }, ...a.aktionen.map((x) => ({ text: x.text, ziel: x.ziel }))],
    grenze, ziel, lage: lage.kopf, offen: a.offen,
    rahmen: antwortRahmen({ datum: jm, umfang: "Wochenplan dieser Woche", quelle: "Wochenplan, Stammdaten, Verfügbarkeit (gelesen); V1 Machbarkeit; Deckung je Funktion",
      rechnung: "Deckung je Funktion · V1 einzeln je Block · V2 gemeinsame Besetzung aller Schichten", fehlendeDaten: fehlendMit(a.fehlendeDaten, df),
      aktion: a.aktionen[0] ? { text: a.aktionen[0].text, geste: null } : null, zahlen: a.zahlen }),
  }, woche);
}

/** Le domaine, au contrat des domaines de Josan. Droit : la vue « plan » (Wochenplan) du profil. */
export const V2_DOMAENE = Object.freeze({
  id: "v2_verdikte",
  titel: "Verdikte des Zwillings (V2)",
  ansicht: "plan",
  objekte: Object.freeze({
    de: ["verdikt", "verdikte", "zwilling v2", "nicht besetzbar", "doppelt eingeplant", "zweimal eingeplant", "doppelbelegung", "nicht möglich", "besetzbar", "einstellen", "einstellung", "rekrutieren", "neue mitarbeiter", "mehr personal"],
    fr: ["verdict", "verdicts", "double affectation", "pas possible"],
    en: ["verdict", "verdicts", "double booked", "not possible"],
    tr: ["karar"], pl: ["werdykt"], ro: ["verdict"],
  }),
  beispiel: "Welche Schichten sind diese Woche nicht möglich?",
  quelle: "V2 · Personal (nur lesen)",
  leser: mitRahmenLeser(v2Antworten),   // A5 : AUS → la réponse de v2Antworten, même objet
});

/** La porte des domaines (stellen.js) : clé AN → le domaine V2 devant ; AUS → la MÊME liste (même objet). */
export function v2DomaeneDazu(domaenen, an) {
  try { return an() ? [V2_DOMAENE, ...nachDossierDomaenen(), ...domaenen] : domaenen; } catch { return domaenen; }
}
