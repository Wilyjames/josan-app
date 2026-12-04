// ============================================================
//  ZWILLING · « WAS WÄRE, WENN? » DANS LE COCKPIT (M9, 03.12, lot W ; ordre de la propriétaire via M3 : « Exécute et
//  mets l'écran » — concept du jumeau numérique, docs/KONZEPT-JOSAN-NETZ-2026-11-28.md §10). Clé client
//  zwilling:was_waere_1203 (AUS : la carte n'existe pas, le Cockpit d'hier à l'octet).
//
//  TROIS SCÉNARIOS, en mots simples, pour la GF et la Leitung :
//   ① « Jemand fällt aus » : une FONCTION manque de J+a à J+b → les étapes des Abläufe EN COURS qui tombent dans
//      la période, la Vertretung (oui / non / nicht gelesen), les fins repoussées ; et combien de modèles ont une
//      étape chez elle (ausfallWirkung du jumeau) ;
//   ② « Ein Ereignis passiert » : un fait du câblage (DRAHT_VORSCHLAEGE, lignes « startet ») à J+a → la cascade datée
//      en jours ouvrés RP (simuliereSignal du jumeau), la charge par fonction, la fin ;
//   ③ « Mehr Arbeit » : N Abläufe de plus d'un type → la charge par fonction (aujourd'hui + en plus) et le goulot.
//
//  CE FICHIER EST PUR : ni React, ni I/O, ni horloge (le jour est PASSÉ), ni écriture. Il ne lit que ce que le
//  Cockpit a déjà : modèles, fonctions, Abläufe en cours, affectations du Stamm (pour la Vertretung : on COMPTE,
//  on ne nomme jamais). Une source absente = « nicht gelesen », jamais « en ordre ». Aucun nom de personne :
//  on parle en fonctions. Aucune paie : un fait qui touche la paie (schutz « paie ») n'est pas proposé.
//  PLAFONDS : 60 jours, 500 étapes, 50 Abläufe en plus.
// ============================================================
import { werktagePlus } from "./ablauf.js";
import { berlinTagPlus } from "../../lib/dates.js";
import { netzBauen, simuliereSignal, ausfallWirkung } from "../../lib/zwilling/ablaufNetz.js";
import { DRAHT_VORSCHLAEGE, T2_STARTER } from "../../lib/zwilling/drahtVorschlaege.js";   // M10 (04.12) lot T2 : + T2_STARTER (hier : sans)

export const WAS_WAERE_MAX_TAGE = 60;
export const WAS_WAERE_MAX_SCHRITTE = 500;
export const WAS_WAERE_MAX_MEHR = 50;
export const WAS_WAERE_LISTE = 12;   // lignes montrées sous la phrase ; le reste : « und n weitere »
export const WAS_WAERE_MAX_FRIST = 365;   // W-2 R5 (M3) : une Frist hors bornes (1e6) gelait le clic ~8 s dans werktagePlus

const text = (v) => (v == null ? "" : String(v).trim());
const liste = (v) => (Array.isArray(v) ? v.filter(Boolean) : []);
const TAG = /^\d{4}-\d{2}-\d{2}$/;
const FERTIG = new Set(["erledigt", "storniert"]);
const zahl = (v, min, max) => { const n = Math.floor(Number(v)); return Number.isFinite(n) && n >= min && n <= max ? n : null; };
/** « 18.12. » */
export const kurzDatum = (tag) => (TAG.test(text(tag)) ? `${tag.slice(8, 10)}.${tag.slice(5, 7)}.` : "");
const fname = (funktionen, id) => (liste(funktionen).find((f) => f.id === id) || {}).name || id;
const aname = (modelle, id) => (liste(modelle).find((m) => m.id === id) || {}).name || "ein Ablauf";
const mehrzahl = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;
/** W-2 R5 : la Frist d'une étape, bornée 0..365 jours ouvrés (vide, négatif, texte : 0). */
export const fristBegrenzt = (v) => { const n = Math.floor(Number(v)); return Number.isFinite(n) && n > 0 ? Math.min(n, WAS_WAERE_MAX_FRIST) : 0; };
/** W-2 R5 : les modèles avec des Fristen bornées (copie ; l'original n'est pas touché). */
const modelleBegrenzt = (modelle) => liste(modelle).map((m) => (m && Array.isArray(m.schritte)
  ? { ...m, schritte: m.schritte.map((s) => (s ? { ...s, frist_werktage: fristBegrenzt(s.frist_werktage) } : s)) } : m));

export const WAS_WAERE_TEXT = Object.freeze({
  titel: "Was wäre, wenn?",
  was: "Spielt eine Lage durch, ohne etwas zu ändern. Nichts wird gespeichert oder gestartet.",
  ausfall: { ic: "🤒", text: "Jemand fällt aus", unter: "Eine Funktion ist für ein paar Tage nicht da." },
  ereignis: { ic: "⚡", text: "Ein Ereignis passiert", unter: "Zum Beispiel ein Unfall oder ein Termin, der fällig wird." },
  mehr: { ic: "📈", text: "Mehr Arbeit", unter: "Mehrere Abläufe kommen dazu." },
  rechnen: "Durchspielen",
  zu: "Schließen",
  nicht_gelesen: "nicht gelesen",
  kein_ereignis: "Für diese Abläufe ist noch kein Ereignis verdrahtet.",
  weitere: "und weitere",
  annahme: "Annahme: jeder Schritt dauert so lange wie seine Frist (Werktage, Feiertage RP).",
});

// ------------------------------------------------------------
//  ① JEMAND FÄLLT AUS
// ------------------------------------------------------------

/** Vertretungen d'une fonction sur la période, COMPTÉES (jamais nommées). null = affectations non lues. */
export function vertretungZahl(zuordnungen, funktionId, von, bis) {
  if (!Array.isArray(zuordnungen)) return null;
  return zuordnungen.filter((z) => z && z.funktion_id === funktionId && z.art === "vertretung" && !z.archiviert
    && (!z.gueltig_ab || text(z.gueltig_ab).slice(0, 10) <= bis) && (!z.gueltig_bis || text(z.gueltig_bis).slice(0, 10) >= von)).length;
}

/** Le plan restant d'un dossier en cours, étape par étape (jours ouvrés RP), avec ou sans l'absence. */
function planDossier(lage, heute, aus) {
  const zeilen = liste(lage);
  const i0 = zeilen.findIndex((z) => !FERTIG.has(z.stand));
  if (i0 < 0) return null;
  let d = werktagePlus(heute, 0);
  const betroffen = [];
  for (let i = i0; i < zeilen.length; i += 1) {
    const s = zeilen[i];
    if (i > i0 && FERTIG.has(s.stand)) continue;   // W-2 R2 : une étape déjà faite (ou stornée) après la première ouverte ne coûte rien
    const frist = fristBegrenzt(s.frist_werktage);
    let beginn = d;
    const termin = i === i0 ? text(s.aufgabe && s.aufgabe.deadline).slice(0, 10) : "";
    let faellig = TAG.test(termin) && termin >= heute ? werktagePlus(termin, 0) : werktagePlus(beginn, frist);
    if (aus && s.funktion_id === aus.funktion && beginn <= aus.bis && faellig >= aus.von) {
      betroffen.push({ nr: s.nr, titel: text(s.titel), funktion_id: s.funktion_id });
      if (!aus.gedeckt) { beginn = werktagePlus(berlinTagPlus(aus.bis, 1), 0); faellig = werktagePlus(beginn, frist); }
    }
    d = faellig;
  }
  return { ende: d, betroffen };
}

/**
 * → { gueltig, satz, zeilen: [{ text }], nichtGelesen: [quelle], ende, schritte, ablaeufe, gedeckt, modelleMit }
 *   ou { gueltig: false, grund }.
 */
export function ausfallSzenario({ modelle = null, funktionen = null, laufend = null, zuordnungen = null, funktionId, abTag = 0, tage = 10, heute } = {}) {
  const fid = text(funktionId);
  const ab = zahl(abTag, 0, WAS_WAERE_MAX_TAGE);
  const dauer = zahl(tage, 1, WAS_WAERE_MAX_TAGE);
  if (!fid || !TAG.test(text(heute)) || ab === null || dauer === null) return { gueltig: false, grund: "eingabe" };
  const von = berlinTagPlus(heute, ab);
  const bis = berlinTagPlus(von, dauer - 1);
  const nichtGelesen = [];
  if (!Array.isArray(laufend)) nichtGelesen.push("laufende Abläufe");
  const vertretung = vertretungZahl(zuordnungen, fid, von, bis);
  if (vertretung === null) nichtGelesen.push("Vertretungen");
  const gedeckt = vertretung !== null && vertretung > 0;
  const aus = { funktion: fid, von, bis, gedeckt };
  const fn = fname(funktionen, fid);

  const zeilen = [];
  let schritte = 0; let ablaeufe = 0; let ende = null; let gezaehlt = 0; let gekappt = false;
  for (const { kette, lage } of liste(laufend)) {
    if (!kette || kette.abgebrochen) continue;
    // W-2 R3 : le plafond coupe à 500 étapes EXACTEMENT (hier : contrôlé avant d'ajouter un dossier entier → jusqu'à 499 + n)
    const rest = WAS_WAERE_MAX_SCHRITTE - gezaehlt;
    if (rest <= 0) { gekappt = true; break; }
    const teil = liste(lage).slice(0, rest);
    if (teil.length < liste(lage).length) gekappt = true;
    gezaehlt += teil.length;
    const ohne = planDossier(teil, heute, null);
    const mit = planDossier(teil, heute, aus);
    if (!ohne || !mit || !mit.betroffen.length) continue;
    schritte += mit.betroffen.length; ablaeufe += 1;
    if (!ende || mit.ende > ende) ende = mit.ende;
    const name = text(kette.kontext && kette.kontext.folge && kette.kontext.folge.modell && kette.kontext.folge.modell.name) || "ein Ablauf";
    const was = mit.betroffen.map((b) => b.titel || `Schritt ${b.nr}`).join(", ");
    zeilen.push({ text: gedeckt
      ? `${name}: ${was} — die Vertretung übernimmt, Ende bleibt ${kurzDatum(ohne.ende)}`
      : `${name}: ${was} — Ende ${kurzDatum(ohne.ende)} → ${kurzDatum(mit.ende)}` });
  }
  const wirkung = Array.isArray(modelle) && modelle.length ? ausfallWirkung(netzBauen({ ablaeufe: modelleBegrenzt(modelle) }), fid) : null;
  if (!wirkung) nichtGelesen.push("Abläufe");
  const modelleMit = wirkung ? wirkung.betroffen.length : null;

  const zeit = dauer === 1 ? "einen Tag" : `${dauer} Tage`;
  let satz;
  if (!Array.isArray(laufend)) satz = `Wenn ${fn} ${zeit} fehlt: die laufenden Abläufe sind ${WAS_WAERE_TEXT.nicht_gelesen}.`;
  else if (!schritte) satz = `Wenn ${fn} vom ${kurzDatum(von)} bis ${kurzDatum(bis)} fehlt, bleibt in den laufenden Abläufen nichts liegen.`;
  else if (gedeckt) satz = `Wenn ${fn} vom ${kurzDatum(von)} bis ${kurzDatum(bis)} fehlt, übernimmt die Vertretung ${mehrzahl(schritte, "Schritt", "Schritte")} in ${mehrzahl(ablaeufe, "Ablauf", "Abläufen")}; nichts verschiebt sich.`;
  else satz = `Wenn ${fn} vom ${kurzDatum(von)} bis ${kurzDatum(bis)} fehlt, ${schritte === 1 ? "bleibt" : "bleiben"} ${mehrzahl(schritte, "Schritt", "Schritte")} in ${mehrzahl(ablaeufe, "Ablauf", "Abläufen")} liegen; spätestes Ende: ${kurzDatum(ende)}`;
  const zusatz = [];
  zusatz.push({ text: vertretung === null ? `Vertretung: ${WAS_WAERE_TEXT.nicht_gelesen}`
    : vertretung > 0 ? `Vertretung für ${fn}: ja (${vertretung})` : `Vertretung für ${fn}: keine eingetragen` });
  if (modelleMit !== null) zusatz.push({ text: `${mehrzahl(modelleMit, "Ablauf hat", "Abläufe haben")} einen Schritt bei ${fn} (auch künftige Starts warten dann).` });
  return { gueltig: true, satz, zeilen: [...zeilen, ...zusatz], nichtGelesen, von, bis, ende, schritte, ablaeufe, gedeckt, vertretung, modelleMit, gekappt, gelesen: gezaehlt };
}

// ------------------------------------------------------------
//  ② EIN EREIGNIS PASSIERT
// ------------------------------------------------------------

const QUELLEN_EREIGNIS = ["glocke", "ereignis", "regel", "frist"];
// M10 (04.12) lot T2 : le départ d'une Kette du code devenu fait serveur (netz:kette_start_d2_1204) — SEULEMENT les `kette:` du
// registre T2 (aufnahme, erneuerung_nachweis), SEULEMENT si l'appelant le demande (ketteStart === true ; hier : jamais)
const T2_KETTE_VON = new Set(T2_STARTER.filter((s) => s.quelle.startsWith("kette:")).map((s) => s.quelle));
const istEreignis = (von, ketteStart) => QUELLEN_EREIGNIS.includes(von.split(":")[0]) || (ketteStart === true && T2_KETTE_VON.has(von));

/** Les faits proposables : une ligne « startet » du câblage, d'un fait réel (pas un calendrier, une fin, une étape), vers un
 *  Ablauf existant et actif ; jamais un lien de paie ; un Ablauf une fois (même cascade). → [{ id, text }] trié par texte. */
export function ereignisListe(modelle, draehte = DRAHT_VORSCHLAEGE, { ketteStart = false } = {}) {   // M10 (04.12) lot T2 : + ketteStart (hier : sans)
  if (!Array.isArray(modelle)) return null;
  const aktiv = new Map(modelle.filter((m) => m && m.id && !m.archiviert && !m.archiviert_am).map((m) => [m.id, m]));
  return liste(draehte)
    .filter((d) => d.wirkung === "startet" && istEreignis(text(d.von), ketteStart) && aktiv.has(d.nach)
      && !liste(d.schutz).includes("paie"))
    .filter((d, i, alle) => alle.findIndex((x) => x.nach === d.nach) === i)   // un Ablauf = une entrée (même cascade)
    .map((d) => ({ id: d.id, text: aktiv.get(d.nach).name }))
    .sort((a, b) => a.text.localeCompare(b.text, "de") || a.id.localeCompare(b.id));
}

/** Le réseau de simulation : un fait choisi démarre SON Ablauf seulement (« draht:<id> ») ; la fin d'un Ablauf démarre la suite
 *  du câblage (« ende:<ablauf> ») ; aucun lien de paie. Fristen bornées (R5). Exporté pour le banc (W-2 B1). */
export function simNetz(modelle, draehte = DRAHT_VORSCHLAEGE, { unter = false, ketteStart = false } = {}) {   // M10 (04.12) T9 : `unter` (clé zwilling:was_waere_komplett_1204 seule) — les sous-Abläufe « schritt:<ablauf>#<nr> » (hier : ignorés) ; lot T2 : + ketteStart (hier : sans)
  const v = [];
  const gemeldet = new Set();   // W-2 B1 (M3) : UNE arête « meldet » par ende:X — hier une par fil, d'où une cascade comptée 2 ou 3 fois
  for (const d of liste(draehte)) {
    if (d.wirkung !== "startet" || liste(d.schutz).includes("paie")) continue;
    const von = text(d.von);
    if (istEreignis(von, ketteStart)) v.push({ art: "startet", von: `draht:${d.id}`, nach: d.nach });
    else if (von.startsWith("ende:")) {
      if (!gemeldet.has(von)) { gemeldet.add(von); v.push({ art: "meldet", von: von.slice(5), nach: von }); }
      v.push({ art: "startet", von, nach: d.nach });
    } else if (unter === true && /^schritt:[a-z0-9_]+#\d+$/.test(von)) v.push({ art: "startet", von, nach: d.nach });
  }
  return netzBauen({ ablaeufe: modelleBegrenzt(modelle), verknuepfungen: v });
}

export function ereignisSzenario({ modelle = null, funktionen = null, draehte = DRAHT_VORSCHLAEGE, ereignisId, abTag = 0, heute, ereignisse = null, ketteStart = false } = {}) {   // M10 (04.12) lot T2 : + ketteStart
  const ab = zahl(abTag, 0, WAS_WAERE_MAX_TAGE);
  if (!TAG.test(text(heute)) || ab === null || !text(ereignisId)) return { gueltig: false, grund: "eingabe" };
  if (!Array.isArray(modelle) || !modelle.length) {
    return { gueltig: true, satz: `Die Abläufe sind ${WAS_WAERE_TEXT.nicht_gelesen}.`, zeilen: [], nichtGelesen: ["Abläufe"] };
  }
  const wahl = (Array.isArray(ereignisse) ? ereignisse : ereignisListe(modelle, draehte, { ketteStart }) || []).find((e) => e.id === text(ereignisId));   // W-2 R6 : la liste déjà faite à l'ouverture
  if (!wahl) return { gueltig: false, grund: "eingabe" };
  const am = werktagePlus(berlinTagPlus(heute, ab), 0);
  // W-2 R4 (M3) : le plafond est DANS le calcul (maxZeilen : la cascade s'arrête à 500) ; charge et fin se lisent sur ces 500
  const r = simuliereSignal(simNetz(modelle, draehte, { ketteStart }), { signal: `draht:${wahl.id}`, am, maxZeilen: WAS_WAERE_MAX_SCHRITTE });
  if (!r.gueltig) return { gueltig: false, grund: r.grund };
  const schritte = r.zeitlinie.slice(0, WAS_WAERE_MAX_SCHRITTE);
  const ablaeufe = new Set(schritte.map((z) => z.ablauf)).size;
  const lastMap = {};
  for (const z of schritte) if (z.stand === "geplant") lastMap[z.funktion_id] = (lastMap[z.funktion_id] || 0) + 1;
  const endeTag = schritte.reduce((m, z) => ((z.faellig || z.tag) > m ? z.faellig || z.tag : m), am);
  const last = Object.entries(lastMap).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const meist = last.length ? `${fname(funktionen, last[0][0])} (${mehrzahl(last[0][1], "Schritt", "Schritte")})` : "";
  const satz = !schritte.length ? `Wenn am ${kurzDatum(am)} «${wahl.text}» passiert, startet kein Ablauf.`
    : `Wenn am ${kurzDatum(am)} «${wahl.text}» passiert, laufen ${mehrzahl(ablaeufe, "Ablauf", "Abläufe")} mit ${mehrzahl(schritte.length, "Schritt", "Schritten")}; fertig am ${kurzDatum(endeTag)}${meist ? ` Am meisten Arbeit: ${meist}.` : ""}`;
  const zeilen = schritte.map((z) => ({ text: `${kurzDatum(z.tag)} ${fname(funktionen, z.funktion_id)}: ${z.titel || `Schritt ${z.nr}`} (${aname(modelle, z.ablauf)})` }));
  return { gueltig: true, satz, zeilen, nichtGelesen: [], am, ende: endeTag, schritte: schritte.length, ablaeufe,
    last: Object.fromEntries(last), gekappt: !!r.gekappt || r.zeitlinie.length > schritte.length };
}

// ------------------------------------------------------------
//  ③ MEHR ARBEIT
// ------------------------------------------------------------

/** Les étapes encore à faire aujourd'hui, par fonction (dossiers en cours). null = non lus. */
export function offeneJeFunktion(laufend) {
  if (!Array.isArray(laufend)) return null;
  const n = {};
  let gezaehlt = 0;
  for (const { kette, lage } of liste(laufend)) {
    if (!kette || kette.abgebrochen) continue;
    for (const z of liste(lage)) {
      if (gezaehlt >= WAS_WAERE_MAX_SCHRITTE) return n;
      gezaehlt += 1;
      if (!FERTIG.has(z.stand) && z.funktion_id) n[z.funktion_id] = (n[z.funktion_id] || 0) + 1;
    }
  }
  return n;
}

export function mehrSzenario({ modelle = null, funktionen = null, laufend = null, ablaufId, anzahl = 1 } = {}) {
  const n = zahl(anzahl, 1, WAS_WAERE_MAX_MEHR);
  if (n === null || !text(ablaufId)) return { gueltig: false, grund: "eingabe" };
  if (!Array.isArray(modelle) || !modelle.length) {
    return { gueltig: true, satz: `Die Abläufe sind ${WAS_WAERE_TEXT.nicht_gelesen}.`, zeilen: [], nichtGelesen: ["Abläufe"] };
  }
  const m = modelle.find((x) => x && x.id === text(ablaufId) && !x.archiviert && !x.archiviert_am);
  if (!m) return { gueltig: false, grund: "eingabe" };
  const heute = offeneJeFunktion(laufend);
  const nichtGelesen = heute === null ? ["laufende Abläufe"] : [];
  const dazu = {};
  for (const s of liste(m.schritte)) if (s.funktion_id) dazu[s.funktion_id] = (dazu[s.funktion_id] || 0) + n;
  const reihen = Object.keys(dazu).map((fid) => ({ fid, dazu: dazu[fid], heute: heute === null ? null : heute[fid] || 0 }))
    .map((r) => ({ ...r, zusammen: r.dazu + (r.heute || 0) }))
    .sort((a, b) => b.zusammen - a.zusammen || a.fid.localeCompare(b.fid));
  const summe = reihen.reduce((s, r) => s + r.dazu, 0);
  const eng = reihen[0];
  const satz = !eng ? `«${m.name}» hat keine Schritte.`
    : `Mit ${n} weiteren «${m.name}» kommen ${mehrzahl(summe, "Schritt", "Schritte")} dazu; am stärksten belastet: ${fname(funktionen, eng.fid)} `
      + (eng.heute === null ? `(${eng.dazu} neu, heute ${WAS_WAERE_TEXT.nicht_gelesen}).` : `(${eng.zusammen} offene Schritte, heute ${eng.heute}).`);
  const zeilen = reihen.map((r) => ({ text: `${fname(funktionen, r.fid)}: +${r.dazu}` + (r.heute === null ? ` (heute ${WAS_WAERE_TEXT.nicht_gelesen})` : ` → ${r.zusammen} (heute ${r.heute})`) }));
  return { gueltig: true, satz, zeilen, nichtGelesen, engpass: eng ? eng.fid : null, summe, reihen };
}
