// ============================================================
//  EINSTELLUNGEN NACH THEMEN — LIRE ET ÉCRIRE. Aucune porte à elle : le catalogue de la ville (plan1222/regler), la même réserve
//  (einfach1222/lage.js), le même droit relu au serveur avant d'écrire (planspielFassung/regeln/vorbereiten.js#mitRecht).
//  Les cinq prix et quantités standard : la table que lit aussi « Einstellungen: was fehlt » (standardwerte/repository.js).
//  Les autres valeurs de l'entreprise se lisent ici (le même bauer que la ville) et se changent à leur place : un seul endroit chacune.
//  Après chaque enregistrement, l'événement EINGESTELLT part : la ville et les autres écrans relisent.
// ============================================================
import * as REGLER from "../../planspiel1215/host/plan1222/regler/index.js";
import { portenBauen } from "../../planspiel1215/host/einstellen/einfach1222/anschluss.js";
import { gleich, lageBauen } from "../../planspiel1215/host/einstellen/einfach1222/lage.js";
import { stundeAnlegen, stundeAbbauen } from "../../planspiel1215/host/plan1222/stunde/anschluss.js";
import { mitRecht } from "../../planspielFassung/regeln/vorbereiten.js";
import { darfPlanspiel, istTief, NUR_ADMIN } from "../../planspielFassung/rechte/planspielRechte.js";
import { berlin, kontextNeu } from "../../planspielFassung/direkt/kontext.js";
import { STANDARDWERTE } from "../../standardwerte/katalog.js";
import { wertText as standardWort } from "../../standardwerte/wasFehltRein.js";
import { BETRIEBSWERTE, betriebswerteMerken } from "../../../lib/betriebswerte1225.js";
import { FRIST_WORT, FRIST_PORTEN, FRIST_NEIN } from "./fristen1225.js";
import { themaVomHaus } from "./themen1225.js"; import { GEMESSEN_PORTEN, messungKarte, mitMessung, spurKarte } from "./gemessen1225.js"; import { einstellungSofortAn } from "../leitstand/einstellungSofort1225.js";

export const EINGESTELLT = "josan:einstellung-gespeichert";
const melden = (id) => { try { window.dispatchEvent(new CustomEvent(EINGESTELLT, { detail: { id } })); } catch { /* sans fenêtre */ } };

// ---------- les cinq valeurs standard, à la forme d'un réglage du catalogue ----------
const WERT_HAUS = { nacht: "unterkunft", kilometer: "fuhrpark", fahrzeug: "fuhrpark", material: "material", mindest: "material" };
const WERT_SCHRITT = { nacht: 1, kilometer: 0.05, fahrzeug: 5, material: 1, mindest: 1 };
/** `stand` : l'état de useStandardwerte() ; null (clé éteinte) : aucune ligne. */
export function wertRegler(stand) {
  if (!stand) return [];
  return STANDARDWERTE.map((d) => {
    const s = stand.satz[d.key], n = stand.fehler || !stand.gelesen;
    const warum = n ? "Der heutige Wert ist gerade nicht lesbar." : stand.darf ? "" : "Das stellen nur die Geschäftsführung und der Administrator ein.";
    return { id: `wert.${d.key}`, art: "wert", form: "zahl", name: d.name, satz: `${d.wirkung}.`, thema: themaVomHaus(WERT_HAUS[d.key]), ganz: d.key === "mindest", quelle: d.quelle,
      grenzen: { min: d.key === "mindest" ? 1 : 0.01, max: d.max, schritt: WERT_SCHRITT[d.key], einheit: d.einheit, einheitText: d.einheit, optionen: null },
      heute: { wert: n ? null : s.wert, text: n ? "nicht gelesen" : standardWort(d, s.wert), herkunft: { key: s.eigen ? "leitung" : "standard", text: "" }, ...(n ? { nichtGelesen: true } : {}) },
      standard: { wert: d.wert, text: standardWort(d, d.wert) }, darf: { ja: !warum, warum }, empfohlen: null, wirktAuf: [], orte: [], zurueck: { moeglich: true, text: "" }, grundNoetig: false };
  });
}

// ---------- les délais de l'entreprise (app_config, portes de 20261224019400) ----------
/** `stand` : { werte: [{ schluessel, wert }], darf_regeln } de betriebswerte_lesen() ; null : pas lu (ou portes pas posées) → lignes fermées, la raison dite. */
export function fristRegler(stand) {
  const da = new Map(((stand && stand.werte) || []).map((w) => [w.schluessel, Number(w.wert)]));
  return Object.keys(FRIST_WORT).map((key) => {
    const d = BETRIEBSWERTE.find((x) => x.key === key), [name, satz, haus, einheit] = FRIST_WORT[key], wert = da.has(key) ? da.get(key) : null, n = wert == null;
    const warum = n ? "Der heutige Wert ist gerade nicht lesbar." : stand.darf_regeln ? "" : "Dafür fehlt dir das Recht in der App.";
    return { id: `betriebswert.${key}`, art: "wert", form: "zahl", name, satz, thema: themaVomHaus(haus), grenzen: { min: d.min, max: d.max, schritt: 1, einheit: "stueck", einheitText: einheit, optionen: null },
      heute: { wert, text: n ? "nicht gelesen" : `${wert} ${einheit}`, herkunft: { key: !n && wert !== d.standard ? "leitung" : "standard", text: "" }, ...(n ? { nichtGelesen: true } : {}) },
      standard: { wert: d.standard, text: `${d.standard} ${einheit}` }, darf: { ja: !warum, warum }, empfohlen: null, wirktAuf: [], orte: [], zurueck: { moeglich: true, text: "" }, grundNoetig: false };
  });
}
export { FRIST_PORTEN };

// ---------- les autres valeurs de l'entreprise : lues, avec leur place ----------
const FELD = [[/^uk\./, "unterkunft", "Unterkunft"], [/^kr\.(verbrauch|preis|wegToleranz|fuelBudget)/, "fuel", "Kraftstoff"], [/^geld\./, "finanzen", "Finanzen"], [/^zeit\.dokumentRegel/, "stamm", "Stammdaten"], [/^bew\.regeln/, "notation", "Bewertung"], [/^lohn\./, "loehne", "Lohn"]];
/** Ce que l'app ne laisse pas régler, et pourquoi. */
const FEST = [[/^zeit\.(ruhezeit_h|max_stunden_tag)$/, "Das legt das Arbeitszeitgesetz fest. Hier nur ansehen."], [/^zeit\.(pausen|urlaubVerfall|ziel_stunden_woche|urlaubTage|istToleranz)$/, "Gehört zum Lohn. Hier nur ansehen."]];
/** Deux lignes de la répétition disent « fehlt » : l'app a ces valeurs depuis (« Preis einer Nacht je Person », « Ersatzfahrzeug je Tag »). */
const DOPPELT = new Set(["probe.bett", "probe.wechsel", "best.deadline", "best.intervall", "best.lnAblehnungen",   // les trois dernières se règlent ici même (fristRegler)
  "bew.start", "bew.delta"]);   // les règles de la Bewertung ont leur écran : « Eigene Regeln der Bewertung »
/** Les lignes du bauer (betr.js) → { id, name, haus, wert, standard, hinweis, eigen, leer, ziel: { view, name } | null }. */
export function betriebZeilen(b) {
  return ((b && b.w) || []).filter((w) => !DOPPELT.has(w[0])).map(([id, g, name, wert, std, zust, folge]) => {
    const f = FELD.find(([re]) => re.test(id)), fest = (FEST.find(([re]) => re.test(id)) || [])[1] || "";
    return { id: `betrieb.${id}`, name, haus: b.gr[g][2], wert: String(wert), hinweis: [folge, fest].filter(Boolean).join(" "), eigen: [1, 3, 4].includes(zust), leer: zust === 2, auffaellig: zust === 3 || zust === 4,
      standard: zust === 7 ? "nicht gelesen" : zust === 5 ? "" : zust === 6 ? "Annahme des Digitalen Zwillings" : zust === 0 ? "Standard" : zust === 2 ? "In der App leer" : std ? `Von der Leitung · Standard: ${std}` : "Von der Leitung", ziel: f ? { view: f[1], name: f[2] } : null };
  });
}
export const BETRIEB_PORTEN = Object.freeze({
  async lesen({ profil }) {
    const [{ supabase }, { teil }] = await Promise.all([import("../../../supabase.js"), import("../../planspielFassung/direkt/bauer/betr.js")]);
    return (await teil.rechne(kontextNeu({ sb: supabase, profil }))).Z_betr;
  },
});

/** Les lectures courtes qui portent les nombres : Fristen et Vertretung, Ziele, Ziele der Profile, Selbstständigkeit. */
const ZUERST = Object.freeze(["regler", "soll", "profilziel", "selbst"]);
/**
 * La source de l'écran. `R`, `recht`, `standard`, `betrieb` : les portes des bancs.
 * → { fehler } | { lage, app, betrieb(): lignes | null, neu(): relire, ab() }
 */
export async function quelleBauen({ profil, jetzt = Date.now(), R = REGLER, recht, standard = null, fristen = FRIST_PORTEN, betrieb = BETRIEB_PORTEN, gemessen = GEMESSEN_PORTEN, darf = (was) => darfPlanspiel(was, profil), geaendert = () => {} }) {
  const heute = berlin(jetzt).tag, q = await R.reglerLesen({ profil, heute });
  if (!q || !q.regler) return { fehler: true };
  const app = { _q: q, _heute: heute, _profil: profil }; let lebt = true, betr = null, betrFehlt = false, fr = await fristen.lesen().catch(() => null);
  try { stundeAnlegen(app, { lebt: () => lebt, malen: () => { if (lebt) geaendert(); } }); } catch (e) { console.warn("[einstellungen]", e && e.message); }   // sans les heures de la semaine, l'effet dit « nicht berechenbar »
  const kern = mitRecht(portenBauen(app, R, { geaendert }), recht), fristVon = () => fristRegler(fr), wertVon = (id) => (String(id).startsWith("betriebswert.") ? fristVon().find((r) => r.id === id) || null : String(id).startsWith("wert.") ? wertRegler(standard && standard.stand()).find((r) => r.id === id) || null : null);
  const verschlossen = (r) => (r && r.darf.ja && !r.fest && istTief(r.id) && !darf("tief") ? { ...r, darf: { ja: false, warum: NUR_ADMIN } } : r);
  const fristSetzen = async (key, wert, erwartet) => {
    try { await fristen.setzen(key, wert, erwartet); } catch (e) { if (e && e.code === "PT409") fr = await fristen.lesen().catch(() => fr); return { ok: false, text: FRIST_NEIN(e) }; }
    fr = { ...fr, werte: fr.werte.map((x) => (x.schluessel === key ? { ...x, wert } : x)) }; betriebswerteMerken([{ key, value: wert }]); melden(`betriebswert.${key}`); return { ok: true };
  };
  let kat = null, katVon = null, mess = null, spurRoh = null, spur = null;
  // was gemessen ist und wer zuletzt geändert hat : nach dem ersten Bild, ohne darauf zu warten
  const gemessenLesen = (o) => Promise.resolve().then(() => gemessen.lesen(o)).then((x) => { if (!lebt || !x) return; if (x.messung) { mess = messungKarte(x.messung) || mess; katVon = null; } if (x.spuren) spurRoh = x.spuren; spur = null; geaendert(); }, () => { /* rien lu : rien dit */ });
  const porten = { ...kern,
    katalog: () => { const k = kern.katalog(); if (k !== katVon) { katVon = k; kat = { ...k, regler: k.regler.map((r) => mitMessung(verschlossen(r), mess)) }; } return kat; },
    nach: (id) => { const w = wertVon(id); if (w) return w; const r = verschlossen(kern.nach(id)); return r ? mitMessung(r, mess) : r; },
    wirkung: async (r, w) => (r.id.startsWith("betriebswert.") ? { berechenbar: true, satz: `Gilt ab dem Speichern: ${w} ${r.grenzen.einheitText} statt ${r.heute.text}.`, saetze: [einstellungSofortAn() ? "Andere geöffnete Geräte übernehmen es sofort." : "Andere geöffnete Geräte übernehmen es in höchstens fünf Minuten."], andere: [], stunden: null } : r.art === "wert" ? { berechenbar: true, satz: `Ab dann rechnet die App hier mit ${standardWort(STANDARDWERTE.find((d) => `wert.${d.key}` === r.id), w)}.`, saetze: [], andere: [], stunden: null } : kern.wirkung(r, w)),
    async uebernehmen(r, w, o) { const e = await porten._uebernehmen(r, w, o); if (e && e.ok) gemessenLesen({ nurSpuren: true }); return e; },
    async _uebernehmen(r, w, o) {
      if (r.id.startsWith("betriebswert.")) { const e = await fristSetzen(r.id.slice(13), w, r.heute.wert); return e.ok ? { ok: true, beleg: { id: r.id, art: "betriebswert", vorher: r.heute.wert, nachher: w } } : e; }
      if (r.art === "wert") {
        const alt = r.heute.herkunft.key === "leitung" ? r.heute.wert : null;
        try { await standard.speichern(r.id.slice(5), gleich(w, r.standard.wert) ? null : w); } catch (e) { return { ok: false, text: e && e.code === "42501" ? "Das darf nur die Geschäftsführung oder der Administrator ändern." : "Nicht gespeichert. Bitte noch einmal versuchen." }; }
        melden(r.id); return { ok: true, beleg: { id: r.id, art: "wert", vorher: alt } };
      }
      const e = await kern.uebernehmen(r, w, o); if (e && e.ok) melden(r.id); return e;
    },
    async zurueck(b) { const e = await porten._zurueck(b); if (e && e.ok) gemessenLesen({ nurSpuren: true }); return e; },
    async _zurueck(b) {
      if (b && b.art === "betriebswert") return fristSetzen(b.id.slice(13), b.vorher, b.nachher);
      if (b && b.art === "wert") { try { await standard.speichern(b.id.slice(5), b.vorher); } catch { return { ok: false, text: "Nicht gespeichert. Bitte noch einmal versuchen." }; } melden(b.id); return { ok: true }; }
      const e = await kern.zurueck(b); if (e && e.ok) melden(b.id); return e;
    },
  };
  const lage = lageBauen(porten);
  const betriebLesen = () => Promise.resolve().then(() => betrieb.lesen({ profil })).then((b) => { betr = betriebZeilen(b); betrFehlt = false; }, () => { betrFehlt = !betr; }).then(() => { if (lebt) geaendert(); });
  betriebLesen();
  gemessenLesen();
  return { lage, app, messung: () => mess, spuren: () => (spurRoh ? (spur ||= spurKarte(spurRoh, porten.katalog(), porten.nach)) : null), fristen: fristVon, betrieb: () => betr, betriebFehlt: () => betrFehlt,
    async neu() {
      // ein anderes Gerät hat etwas geändert : zuerst die kurzen Lesungen mit den Werten, sofort sichtbar ; dann alles, wie bisher
      const vorab = async () => { const [n, f] = await Promise.all([R.reglerLesen({ profil, heute: berlin(Date.now()).tag, quellen: app._q, nur: ZUERST }).catch(() => null), fristen.lesen().catch(() => null)]);
        if (!lebt || lage.stand().laeuft || Object.keys(lage.stand().entwurf).length) return; if (f) fr = f; if (n) app._q = { ...app._q, ...Object.fromEntries(ZUERST.filter((x) => n[x] != null).map((x) => [x, n[x]])) }; lage.gelesen(); geaendert(); };
      await vorab(); if (!lebt) return false;
      const n = await R.reglerLesen({ profil, heute: berlin(Date.now()).tag }).catch(() => null); if (!lebt || !n || !n.regler || lage.stand().laeuft) return false; app._q = n; lage.gelesen(); betriebLesen(); gemessenLesen(); return true; },
    ab() { lebt = false; try { stundeAbbauen(app); } catch { /* rien */ } } };
}
