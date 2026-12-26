// ============================================================
//  DER ZWILLING LÖST · DER APPUI (JUMEAU-1, 24.12.2026) — une solution, sur exactement les choses reçues. Contrat : vertrag.js.
//  Ici : le droit relu, la porte trouvée, le résultat mis en forme, le retour gardé dans l'app (la page ne reçoit que « il y a un retour »).
//  La porte écrit par le repository de l'écran : mêmes contrôles, même trace au Verlauf. Un appui en cours n'est pas rejoué.
// ============================================================
import { alleLoesungen, darf, loesungMit, loesungenFuer } from "./register.js";
import { dingeRein, felder, ids, nichts, uhr } from "./vertrag.js";
import { wortDanach } from "./danach.js";
import { dossierAn } from "./beweis-lauf.js";
import { jedeEinmal, meldungLesen, zurMeldung } from "./meldung.js";
import { loestWirklich, relaisVon } from "./relais.js";
import { schreibRechteAktuell } from "../../roles.js";
import { verlaufAkteur } from "../../akteurKarte.js";

let TUEREN = null;
/** Toutes les portes, chargées au premier appui, en un seul morceau (tueren.js) ; un échec de réseau n'est pas gardé. */
async function tueren() { if (TUEREN) return TUEREN; try { TUEREN = (await import("./tueren.js")).ALLE_TUEREN; return TUEREN; } catch (e) { console.warn("[zwilling-loesen]", e && e.message); return {}; } }
/** Pour les bancs. */
export const tuerenSetzen = (t) => { TUEREN = t; };

const txt = (v) => String(v ?? "").trim();
/** Qui appuie : la session, jamais la page. */
export function werJetzt(jetzt = new Date()) { const a = verlaufAkteur() || {}; return { drole: a.drole || null, name: txt(a.name || a.akteur), id: a.id || a.userId || null, schreibRechte: schreibRechteAktuell(), jetzt }; }

/** « 2 Urlaubstag(e) gezählt » : die Sätze der Schirme tragen beide Formen, der Knopf kennt die Zahl. */
export const ohneKlammer = (t) => txt(t).replace(/(\d+)( (?:[^\s\d()]+ )?[^\s\d()]+)\((e|en|n|s|er)\)/gu, (_g, n, w, e) => `${n}${w}${n === "1" ? "" : e}`);
/** Ein Schlüssel der Datenbank steht nie auf dem Bildschirm (« Kollision: state:… »). */
const rein = (t) => { const s = ohneKlammer(t); if (/keine berechtigung/iu.test(s) && /\bstate:[a-z]/iu.test(s)) return "Dein Profil darf das nicht schreiben. Gib es als Aufgabe weiter."; return /^\s*kollision(?:\s*\([^)]*\))?(?::\s*\S+)?\s*$/iu.test(s) || /\bstate:[a-z]/iu.test(s) ? "Jemand hat das gerade gleichzeitig geändert. Bitte noch einmal versuchen." : s; };
const paare = (l) => (Array.isArray(l) ? l : []).filter((x) => Array.isArray(x) && x[0]).map(([d, g]) => [String(d), rein(g) || "Nicht geändert."]);
export function ergebnisRein(r, dinge) {
  const da = new Set(ids(dinge)), getan = [...new Set((Array.isArray(r && r.getan) ? r.getan : []).map(String))].filter((x) => da.has(x)), nicht = paare(r && r.nicht).filter(([d]) => da.has(d) && !getan.includes(d));
  if (r && r.angesehen === true && !getan.length && !nicht.length) return { ok: false, angesehen: true, getan, nicht, text: "", namen: [], hinweis: "", zurueck: null };   // nur angesehen : nichts ist getan, nichts ist schiefgegangen, die Knöpfe bleiben stehen (JUMEAU-3, 25.12.)
  for (const d of da) if (!getan.includes(d) && !nicht.some(([x]) => x === d)) nicht.push([d, "Nicht geändert."]);   // une chose dont la porte ne dit rien n'est jamais comptée comme faite
  return { ok: getan.length > 0, getan, nicht, text: rein(r && r.text) || (getan.length ? `Geschrieben, ${uhr()}` : (nicht[0] || [])[1] || "Nichts geändert."), namen: (Array.isArray(r && r.namen) ? r.namen : []).map(txt).filter(Boolean), hinweis: ohneKlammer(r && r.hinweis), ...(r && r.neu === true ? { neu: true } : {}), ...(r && r.rest === true ? { rest: true } : {}), zurueck: (getan.length && r && r.zurueck && r.zurueck.porte && r.zurueck) || null, ...(r && r.oeffnen && txt(r.oeffnen.view) && txt(r.oeffnen.text) ? { oeffnen: r.oeffnen } : {}), ...(r && r.weiter && txt(r.weiter.ursache) && dingeRein(r.weiter.dinge).length ? { weiter: { ursache: txt(r.weiter.ursache), dinge: dingeRein(r.weiter.dinge) } } : {}) };
}
const wort = (e) => { const t = txt(e && e.message); return !t || /fetch|network|timeout/iu.test(t) ? "Keine Verbindung. Ob es geschrieben ist, steht nach dem Neuladen hier." : t; };
/** Gelöst : die neue Messung geht in Sekunden an den gemeinsamen Zustand, sonst steht die gelöste Sache noch eine Minute im Band und in der Liste. */
const sofortMessen = async () => { try { (await import("../../../modules/zwillingZustand/zustand.js")).zustandNachGeste(); } catch { /* ohne sie : nach einer Minute, wie bisher */ } };
async function rufen(name, args, wer, dinge, merken = (r) => r) {
  const f = (await tueren())[name]; if (typeof f !== "function") return ergebnisRein(nichts(dinge, "Dieser Schritt ist gerade nicht erreichbar. Es wurde nichts geändert."), dinge);
  try { const roh = merken(await f(args, wer)); if (roh && (roh.neu === true || (Array.isArray(roh.getan) && roh.getan.length))) await sofortMessen(); return ergebnisRein(roh, dinge); } catch (e) { console.warn("[zwilling-loesen]", name, e && e.message); return ergebnisRein(nichts(dinge, wort(e)), dinge); }
}

const LAEUFT = new Set();
/** Le mot de chaque chose faite : celui de la porte, sinon celui du bouton (danach.js). */
const mitWorten = (r, dinge, l, eingabe, wer, tuer) => ({ ...r, worte: Object.fromEntries(dinge.filter((d) => r.getan.includes(d.id)).map((d) => [d.id, txt((tuer || {})[d.id]) || wortDanach(l, d, { eingabe, wer })]).filter(([, w]) => w)) });
/** Der Knopf stand noch da, aber es gibt den Weg nicht mehr : das Recht ist nur schuld, wenn es wirklich fehlt (FONCTIONS-1, 25.12.). */
const keinWeg = (id, wer) => { const l = alleLoesungen().find((x) => x.id === id); return l && darf(l, wer) ? "Das hat sich inzwischen geändert, dieser Weg geht nicht mehr. Es wurde nichts geändert." : "Dein Profil darf das nicht schreiben. Gib es als Aufgabe weiter."; };
/** V7 : die Sache ist gelöst, dann geht auch die Aufgabe zu, die nur darum gebeten hat (relais.js). Fällt das aus, bleibt die Lösung stehen. `rest` : nur ein Teil ist gelöst, die Aufgabe bleibt offen. */
async function mitAufgabe(r, l, ursache, dinge, wer) {
  if (!r.getan.length || r.rest || !dossierAn() || !loestWirklich(l.porte, l.id)) return r; const f = (await tueren()).relaisSchliessen, da = new Set(r.getan); if (typeof f !== "function") return r;
  try { const x = await f({ geloest: relaisVon(ursache, dinge.filter((d) => da.has(d.id))), davor: r.zurueck }, wer); return x ? { ...r, zurueck: x.zurueck, hinweis: [r.hinweis, x.hinweis].filter(Boolean).join(" ") } : r; } catch (e) { console.warn("[zwilling-loesen] Relais", e && e.message); return r; }
}
/** Während die Stadt fragt, ob das Netz trägt : die Türen holen, und was die Tür « <porte>Vorab » schon lesen kann (Z4, 25.12.2026). Schreibt nichts, urteilt nichts, wirft nie. */
export async function vorab({ ursache, loesung, dinge: roh, wer = werJetzt() }) {
  try { const dinge = dingeRein(roh), q = wer.drole && dinge.length ? loesungMit(loesung, ursache, dinge, wer) : null; if (!q || !darf(q.loesung, wer)) return; const f = (await tueren())[`${q.loesung.porte}Vorab`]; if (typeof f === "function") await f({ dinge: ids(q.dinge) }, wer); } catch (e) { console.warn("[zwilling-loesen] vorab", e && e.message); }
}
/** Die Knöpfe stehen da : was ihre Türen « <porte>Vorab » lesen können, wird schon geholt. Schreibt nichts, wirft nie. */
export async function vorabZeigen({ ursache, dinge: roh, wer = werJetzt() }) {
  try { const dinge = dingeRein(roh); if (!wer.drole || !dinge.length) return; const t = await tueren(); await Promise.all(loesungenFuer(ursache, dinge, wer).filter(({ loesung: l }) => typeof t[`${l.porte}Vorab`] === "function").map(({ loesung: l, dinge: d }) => t[`${l.porte}Vorab`]({ dinge: ids(d) }, wer))); } catch (e) { console.warn("[zwilling-loesen] vorab", e && e.message); }
}
/** L'appui. → { ok, getan, nicht, text, namen, worte: { [ding.id]: mot }, zurueck: { porte, args } | null } ; `zurueck` reste dans l'app. */
export async function ausfuehren({ ursache, loesung, dinge: roh, eingabe = "", wer = werJetzt() }) {
  const dinge = dingeRein(roh); if (!dinge.length) return ergebnisRein({ text: "Es ist keine Sache gewählt." }, []);
  if (!wer.drole) return ergebnisRein(nichts(dinge, "Du bist nicht angemeldet. Es wurde nichts geändert."), dinge);
  await meldungLesen(ursache, dinge, { jetzt: wer.jetzt || new Date(), wer }); const q = loesungMit(loesung, ursache, dinge, wer); if (!q || !darf(q.loesung, wer)) return ergebnisRein(nichts(dinge, keinWeg(loesung, wer)), dinge);
  const l = q.loesung, F = felder(l), leer = F.find((f, i) => !f.frei && !txt(Array.isArray(l.eingabe) ? (eingabe || {})[f.id || `f${i}`] : eingabe)); if (leer) return ergebnisRein(nichts(dinge, `Es fehlt: ${leer.wort}.`), dinge);
  const k = `${l.id}|${ids(q.dinge).sort().join("|")}`; if (LAEUFT.has(k)) return ergebnisRein(nichts(dinge, "Das läuft schon."), dinge);
  LAEUFT.add(k); let worte = null; try { const r = await rufen(l.porte, l.args ? l.args(q.dinge, { eingabe }) : { dinge: ids(q.dinge), eingabe }, dossierAn() ? { ...wer, relais: relaisVon(ursache, q.dinge) } : wer, q.dinge, (x) => { worte = x && x.worte; return x; }).then((x) => mitAufgabe(x, l, ursache, q.dinge, wer));
    const f = mitWorten(ergebnisRein(q.dinge.some((d) => d.von) ? zurMeldung(r, q.dinge) : r, dinge), dinge, l, eingabe, wer, worte), da = new Set(r.getan);
    return dossierAn() && da.size ? { ...f, nachlesen: { ursache: l.ursache, porte: l.porte, dinge: q.dinge.filter((d) => da.has(d.id)).map((d) => (f.namen && f.namen.length && ["person", "absage", "niemand"].includes(l.ursache) ? { ...d, leute: f.namen } : d.id.startsWith("planungsfall:") ? { ...d, porte: l.porte } : d)) } } : f; } finally { LAEUFT.delete(k); }
}
/** Le retour d'un appui : `zurueck` tel que ausfuehren l'a rendu, `getan` ses choses. */
export async function zuruecknehmen(zurueck, getan, wer = werJetzt()) {
  const dinge = dingeRein(getan), da = new Set(getan.map(String)); let roh = null; const merken = (r) => { roh = r; return r; };
  const r = await rufen(zurueck.porte, zurueck.args, wer, dinge, merken), alles = roh && Array.isArray(roh.getan) && roh.getan.length && !roh.getan.some((x) => da.has(String(x))) && !(roh.nicht || []).length;
  return { ...(alles ? { ...r, ok: true, getan: ids(dinge), nicht: [], text: txt(roh.text) || r.text } : r), zurueckgenommen: true };   // une porte peut compter ses propres pièces (cinq Kosten d'une ligne) : si tout est revenu, la ligne aussi
}
/** Geht es noch zurück ? Die Tür « <porte>Kann » liest nach, bevor jemand drückt. → { geht, text } ; ohne solche Tür oder ungelesen : der Knopf bleibt, und der Druck prüft selbst. */
export async function kannZurueck(zurueck, wer = werJetzt()) {
  const f = zurueck && (await tueren())[`${zurueck.porte}Kann`]; if (typeof f !== "function") return { geht: true };
  try { const r = await f(zurueck.args, wer); return r && r.geht === false ? { geht: false, text: rein(r.text) } : { geht: true }; } catch (e) { console.warn("[zwilling-loesen]", zurueck.porte, e && e.message); return { geht: true }; }
}
/** Les choix d'un FELD « wahl » : [[valeur, mot, raison?]] */
export async function wahlLesen({ ursache, loesung, feld = 0, dinge: roh, wer = werJetzt() }) {
  const dinge = dingeRein(roh), q = loesungMit(loesung, ursache, dinge, wer), l = q && felder(q.loesung), f = l && (l.find((x, i) => (x.id || `f${i}`) === feld) || l[0]); if (!f) return [];
  if (f.wahl) return f.wahl(q.dinge); const t = (await tueren())[f.quelle]; if (typeof t !== "function") return [];
  try { const r = await t({ dinge: ids(q.dinge), namen: Object.fromEntries(q.dinge.filter((d) => d.name).map((d) => [d.id, d.name])) }, wer); return Array.isArray(r) ? r : (r && r.wahl) || []; } catch (e) { console.warn("[zwilling-loesen]", f.quelle, e && e.message); return []; }
}
/** Was eine Lösung vorher rechnen lässt, damit ihr Knopf Namen nennt (LOESUNG.wissen = eine Tür, die nur liest ; SMART-2). Zuerst die Knöpfe zeigen, dann dies, dann die Knöpfe neu bauen. → true : es gibt Neues. */
export async function wissenLesen({ ursache, dinge: roh, wer = werJetzt() }) {
  const dinge = dingeRein(roh); if (!wer.drole || !dinge.length) return false; let neu = await meldungLesen(ursache, dinge, { jetzt: wer.jetzt || new Date(), wer });   // zuerst: welche Sache eine Meldung meint
  // JUMEAU-2 25.12. : sagt die erste Rechnung « Hier fehlt niemand mehr », kommen die Knöpfe einer anderen Ursache dazu (absage → zusage) ; auch die werden vor dem Zeigen gelesen, sonst steht « Jetzt erinnern » da und tut nichts
  const gelesen = new Set(), t = await tueren();
  for (let runde = 0; runde < 3; runde += 1) {
    const je = new Map(), alle = [...loesungenFuer(ursache, dinge, wer), ...(dinge.length > 1 ? dinge.flatMap((d) => loesungenFuer(ursache, [d], wer, { zeile: true })) : [])];   // auch was nur an seiner Zeile steht (« Anderes Fahrzeug zuteilen ») : sonst blieb nach « Rückgängig » die Antwort von vorhin stehen
    for (const { loesung: l, dinge: d } of alle) if (l.wissen) { const k = `${l.wissen}|${l.ursache}`; if (!gelesen.has(k)) je.set(k, [l.wissen, l.ursache, jedeEinmal([...((je.get(k) || [])[2] || dinge), ...d])]); } if (!je.size) break;
    for (const [k, [n, u, l]] of je) { gelesen.add(k); if (typeof t[n] === "function") try { await t[n]({ ursache: u, dinge: l }, wer); neu = true; } catch (e) { console.warn("[zwilling-loesen]", n, e && e.message); } }
  }
  return neu;
}
/** Welche Knöpfe hier nichts ausrichten könnten (LOESUNG.kann, oder eine leere Auswahl). Liest nur. → geht(loesung, ding, zeile) oder null: nichts fällt weg. Was nicht gelesen ist, bleibt stehen. */
export async function machbarLesen({ ursache, dinge: roh, wer = werJetzt() }) {
  const dinge = dingeRein(roh); if (!wer.drole || !dinge.length) return null; const t = await tueren(), nein = new Set(), leer = new Set(), arg = (l) => ({ dinge: ids(l), namen: Object.fromEntries(l.filter((d) => d.name).map((d) => [d.id, d.name])), auch: Object.fromEntries(l.filter((d) => d.auch).map((d) => [d.id, d.auch])) });
  const L = new Map(); for (const x of loesungenFuer(ursache, dinge, wer)) L.set(x.loesung.id, x); for (const d of dinge) for (const x of loesungenFuer(ursache, [d], wer, { zeile: true })) { const y = L.get(x.loesung.id); if (!y) L.set(x.loesung.id, { ...x, nurZeile: true }); else if (y.nurZeile) y.dinge = [...y.dinge, ...x.dinge]; }
  const lese = async (n, l) => { if (typeof t[n] !== "function") return null; try { return await t[n](arg(l), wer); } catch (e) { console.warn("[zwilling-loesen]", n, e && e.message); return null; } };
  await Promise.all([...L.values()].map(async ({ loesung: l, dinge: d, nurZeile }) => {
    if (l.kann) { const r = await lese(l.kann, d); if (Array.isArray(r)) { const da = new Set(r.map(String)); d.forEach((x) => { if (!da.has(x.id)) nein.add(`${l.id}|${x.id}`); }); } }
    if (!nurZeile || dinge.length === 1) { for (const f of felder(l)) if (f.art === "wahl" && f.quelle && !f.frei) { const r = await lese(f.quelle, d), w = Array.isArray(r) ? r : r && r.wahl; if (Array.isArray(w) && !w.length) leer.add(l.id); } }
    else if (d.length <= 12) for (const f of felder(l)) if (f.art === "wahl" && f.quelle && !f.frei) await Promise.all(d.map(async (x) => { const r = await lese(f.quelle, [x]), w = Array.isArray(r) ? r : r && r.wahl; if (Array.isArray(w) && !w.length) nein.add(`${l.id}|${x.id}`); }));   // A1 25.12 : steht der Knopf nur an seiner Zeile, zählt die Auswahl dieser Zeile (« Schichttausch offen », der Kollege hat noch nicht zugestimmt)
  }));
  return nein.size || leer.size ? (l, d, zeile) => !nein.has(`${l.id}|${d.id}`) && !(leer.has(l.id) && (!zeile || dinge.length === 1)) : null;
}
