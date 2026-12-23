// ============================================================
//  K4 · 22.12.2026 — LE BÂTIMENT DES BELEGE (contrat lesen/innen/modell1222/_vertrag.js). PUR : aucune lecture, aucune horloge.
//  Quatre pièces, dans l'ordre du travail : Eingang (erhalten) → Zuordnung (zugeordnet) → Prüfung (geprüft) → Ablage (angenommen, ou la fin de son chemin).
//  Une pièce déposée se tient là où elle ATTEND : au guichet tant qu'elle n'est rattachée à rien, à la table de contrôle tant que personne
//  n'a décidé. L'étape atteinte vient du moteur de l'app (par sa porte belegSicht, concept:v2_beleg_stand_1220) ; il ne saute aucune étape.
//  Peu de pièces d'un chemin : une à une. Beaucoup : un paquet avec son nombre. Jamais de nom de personne, ni montant, ni nom de fichier.
//  stueck = { id, weg, am, zugeordnet: true|false|null, geprueft: true|false|null, angenommen: true|null, an?: "Baustelle …", geraet?, korrektur?: refus d'avant cette pièce (l'app les compte) }
//  gelesen = { <weg>: [stueck] | null (nicht gelesen) } ; un chemin absent de la carte : l'app ne sait pas le compter.
// ============================================================
import { belegSicht } from "../../../../v2/ansicht/ressourcen/belegSicht.js";
import { DROLE_LABEL } from "../../../../../lib/roles.js";

export const RAEUME = Object.freeze([
  { id: "eingang", name: "Eingang", schritt: "Erhalten", moebel: "fach", text: "Hier kommt jeder Beleg an, vom Handy oder aus dem Büro.", leer: "Kein Beleg wartet auf eine Zuordnung." },
  { id: "zuordnung", name: "Zuordnung", schritt: "Zugeordnet", moebel: "akten", text: "Hier hängt der Beleg an seiner Baustelle, Person oder seinem Fahrzeug und wartet auf die Prüfung.", leer: "Kein Beleg wartet auf die Prüfung." },
  { id: "pruefung", name: "Prüfung", schritt: "Geprüft", moebel: "pult", text: "Hier liegt, was geprüft, aber noch nicht angenommen ist, und was abgelehnt wurde.", leer: "Nichts ist abgelehnt, nichts wartet auf die Annahme." },
  { id: "ablage", name: "Ablage", schritt: "Am Ziel", moebel: "tresor", text: "Hier ist der Weg zu Ende: angenommen, geprüft oder abgelegt, so weit die App diesen Beleg führt.", leer: "Noch kein Beleg ist angekommen." },
].map(Object.freeze));
/** Autant de pièces d'un même chemin et d'une même attente montrées une à une ; au-delà, un paquet. */
export const EINZELN = 2;
/** Autant de pièces nommées dans la fiche d'un paquet, les plus anciennes d'abord ; le reste est compté. */
export const IN_FICHE = 12;

const txt = (v) => (v == null ? "" : String(v).trim());
const tag = (v) => (/^\d{4}-\d{2}-\d{2}/.test(txt(v)) ? txt(v).slice(0, 10) : null);
export const deDatum = (v) => { const t = tag(v); return t ? `${t.slice(8, 10)}.${t.slice(5, 7)}.${t.slice(0, 4)}` : null; };
const zahl = (n) => n.toLocaleString("de-DE");
const tageBis = (von, bis) => (tag(von) && tag(bis) ? Math.round((Date.parse(`${tag(bis)}T12:00:00Z`) - Date.parse(`${tag(von)}T12:00:00Z`)) / 86400000) : null);
const seit = (n) => (n > 0 ? `seit ${n === 1 ? "1 Tag" : `${zahl(n)} Tagen`}` : n === 0 ? "seit heute" : null);
const und = (l) => (l.length < 2 ? l.join("") : `${l.slice(0, -1).join(", ")} und ${l[l.length - 1]}`);
export const prueferVon = (w) => und(w.prueft.map((p) => DROLE_LABEL[p]).filter(Boolean)) || null;
const VON = { mitarbeiter: "Mitarbeiter", buero: "Büro", extern: "Auftraggeber" };
const vonWem = (w) => und([...new Set(w.wer.length > 3 ? ["Büro"] : w.wer.map((p) => VON[p] || DROLE_LABEL[p] || "Büro"))]);
const geraetText = (w, s = null) => ({ Handy: "vom Handy", Büro: "aus dem Büro", beide: "vom Handy oder aus dem Büro" }[(s && s.geraet) || w.geraet] || "vom Handy oder aus dem Büro");

/** Où en est une pièce : la pièce du bâtiment, son état, ce qui manque. `w.stufen` dit quelles étapes ce chemin a dans l'app. */
export function lageVon(w, s) {
  const hat = (k) => w.stufen.includes(k), pruefer = prueferVon(w);
  const st = belegSicht([{ erhalten: true, zuordnung: s.zugeordnet === false ? null : { engagementId: s.id, bestaetigt: true },
    pruefung: s.angenommen === true ? true : s.geprueft === undefined ? null : s.geprueft, annahme: s.angenommen === true ? true : null }]).zeilen[0];
  if (st.stufe === "abgelehnt") return { raum: "pruefung", zustand: "blockiert", kurz: "Abgelehnt", grund: "Abgelehnt, ein neuer Beleg fehlt", fehlt: "Ein neuer Beleg", tuer: true, wer: vonWem(w) };
  if (st.stufe === "erhalten") return { raum: "eingang", zustand: "offen", kurz: "Zuordnung fehlt", grund: "Erhalten, noch nicht zugeordnet", fehlt: "Zuordnung", wer: pruefer };
  if (st.stufe === "akzeptiert") return { raum: "ablage", zustand: "ok", kurz: "Angenommen", grund: "Angenommen", fehlt: null, wer: null };
  if (st.stufe === "geprueft") return hat("a") ? { raum: "pruefung", zustand: "offen", kurz: "Annahme fehlt", grund: "Geprüft, Annahme fehlt", fehlt: "Annahme", wer: pruefer }
    : { raum: "ablage", zustand: "ok", kurz: "Geprüft", grund: "Geprüft. Mehr Schritte hat dieser Beleg in der App nicht.", fehlt: null, wer: null };
  // zugeordnet : quelqu'un doit-il décider ? sinon la pièce est au bout de son chemin
  if (hat("p") || hat("a")) return s.geprueft === undefined ? { raum: "zuordnung", zustand: "ohne", kurz: "Prüfstand nicht gelesen", grund: "Zugeordnet, Prüfstand nicht gelesen", fehlt: null, wer: null }
    : s.korrektur > 0 ? { raum: "zuordnung", zustand: "offen", kurz: "Neu nach Ablehnung", grund: `Neue Datei nach ${s.korrektur === 1 ? "1 Ablehnung" : `${zahl(s.korrektur)} Ablehnungen`}, Prüfung fehlt`, fehlt: "Prüfung", wer: pruefer }
    : { raum: "zuordnung", zustand: "offen", kurz: "Prüfung fehlt", grund: "Zugeordnet, Prüfung fehlt", fehlt: "Prüfung", wer: pruefer };
  return { raum: "ablage", zustand: "ok", kurz: "Abgelegt", grund: pruefer ? "Abgelegt. Die App hält für diese Datei kein eigenes Prüfergebnis fest." : "Abgelegt. Niemand prüft diese Datei in der App.", fehlt: null, wer: null };
}

/** Le chemin d'une pièce, du téléphone au bureau : fait, ici, à venir. Une étape que l'app n'a pas pour ce chemin est dite, pas cachée. */
function wegVon(w, L, { am = null, geraet = null } = {}) {
  const bis = RAEUME.findIndex((r) => r.id === L.raum), abgelehnt = L.zustand === "blockiert";
  const schritt = (name, k, i) => {
    if (k && !w.stufen.includes(k)) return { name, zustand: "entfaellt", text: "gibt es für diesen Beleg nicht" };
    if (abgelehnt && i >= 2) return { name, zustand: "nein", text: i === 2 ? "abgelehnt" : "erst mit einem neuen Beleg möglich" };
    if (i <= bis) return { name, zustand: "ja", text: "erledigt" };
    return L.zustand === "ohne" ? { name, zustand: "ng", text: "nicht gelesen" } : { name, zustand: "offen", text: `fehlt${prueferVon(w) ? `: ${prueferVon(w)}` : ""}` };
  };
  return [{ name: "Abgeschickt", zustand: "ja", text: `${vonWem(w)}, ${geraetText(w, { geraet })}` }, { name: "Erhalten", zustand: "ja", text: deDatum(am) ? `am ${deDatum(am)}` : "Datum nicht gelesen" },
    schritt("Zugeordnet", "z", 1), schritt("Geprüft", "p", 2), schritt("Angenommen", "a", 3)];
}

const ART = (w) => (/rechnung/.test(w.id) ? "rechnung" : /beleg|mietschein|au-|tankung/.test(w.id) ? "beleg" : "dokument");
const bedingungen = (weg) => weg.slice(1).filter((s) => s.zustand !== "entfaellt").map((s) => ({ id: s.name, name: s.name, zustand: { ja: "ok", offen: "offen", nein: "blockiert", ng: "ohne" }[s.zustand] }));

function objekt(w, L, l, heute, geste) {
  const einer = l.length === 1 ? l[0] : null, alt = l.map((s) => tag(s.am)).filter(Boolean).sort()[0] || null, tage = tageBis(alt, heute), wartet = L.zustand !== "ok";
  const weg = wegVon(w, L, { am: einer && einer.am, geraet: einer && einer.geraet });
  const name = einer ? w.name : `${zahl(l.length)} × ${w.name}`, dauer = wartet && tage != null ? (einer ? seit(tage) : `der älteste ${seit(tage)}`) : null;
  const heuteNeu = tag(heute) ? l.filter((s) => tag(s.am) === tag(heute)).length : 0;
  return {
    id: einer ? `beleg:${w.id}:${einer.id}` : `belege:${w.id}:${L.raum}:${L.kurz}`, art: ART(w), name, schild: name, stufe: L.raum, zustand: L.zustand,
    kurz: [L.kurz, einer && einer.an, wartet && tage != null && (tage === 0 ? "heute" : tage === 1 ? "1 Tag" : `${zahl(tage)} Tage`)].filter(Boolean).join(" · "),
    unter: [einer && einer.an, L.kurz].filter(Boolean).join(" · "), grund: [L.grund, dauer].filter(Boolean).join(", "), verantwortlich: L.wer, frist: null, stunden: null, links: [],
    tuer: L.tuer ? { name: "Ablage", wer: L.wer } : null, bild: {}, anzahl: l.length, weg, bedingungen: bedingungen(weg),
    fuenf: { geplant: `${w.name}, ${geraetText(w, einer)}`, getan: einer ? (deDatum(einer.am) ? `Erhalten am ${deDatum(einer.am)}` : null) : `${zahl(l.length)} erhalten${alt ? `, der älteste am ${deDatum(alt)}` : ""}${heuteNeu ? `, heute ${zahl(heuteNeu)}` : ""}`,
      beweise: l.some((s) => s.dateiGelesen === false) ? "Die Datei wurde hier nicht gelesen" : einer ? "Die Datei liegt vor" : "Die Dateien liegen vor", fehlt: L.fehlt || (L.zustand === "ohne" ? null : "Nichts") },
    gesten: wartet && geste ? [geste] : [],
    // un paquet dit ses pièces les plus anciennes ; le reste est compté, jamais tu
    inhalte: einer ? [] : l.slice().sort((a, b) => (tag(a.am) || "9999").localeCompare(tag(b.am) || "9999")).slice(0, IN_FICHE).map((s) => ({ id: s.id, art: "sonst", name: s.an || w.name, stand: deDatum(s.am) ? `erhalten am ${deDatum(s.am)}` : "Datum nicht gelesen" }))
      .concat(l.length > IN_FICHE ? [{ id: "mehr", art: "sonst", name: `und ${zahl(l.length - IN_FICHE)} weitere`, stand: null }] : []),
  };
}

/** L'état d'un chemin en une ligne (fiche de l'Eingang) : jamais 0 pour « nicht gelesen ». */
export function wegStand(w, l, grund = null) {
  if (!w.bleibt) return "Die Datei wird gelesen und nicht aufbewahrt";
  if (l === undefined) return grund || "in der App nicht zählbar";
  if (l === null) return "nicht gelesen";
  if (!l.length) return "noch nichts erfasst";
  const je = {}; for (const s of l) { const k = lageVon(w, s).kurz; je[k] = (je[k] || 0) + 1; }
  return Object.entries(je).map(([k, n]) => `${zahl(n)} ${k}`).join(", ");
}

/**
 * @param wege     les chemins de CE bâtiment (belege/wege.js)
 * @param gelesen  { wegId: [stueck] | null }
 * @param geste    (weg) => { id, name, ziel } | null : l'écran où on décide, si le profil l'ouvre
 */
export function belegeModell({ wege, gelesen = {}, heute = null, geste = () => null, titel = null, keinRecht = [], ohneListe = [], nichtFrei = [] }) {
  const objekte = [], nicht = [], ohneZahl = [], warum = new Map([...ohneListe.map((x) => [x.name, x.grund]), ...keinRecht.map((n) => [n, "dein Profil öffnet diesen Bildschirm nicht"]), ...nichtFrei.map((n) => [n, "nicht freigegeben für dein Profil"])]);
  let wartet = 0, abgelehnt = 0, gesamt = 0, gelesenZahl = 0, neu = 0; const jeWeg = {};
  for (const w of wege) {
    const l = gelesen[w.id];
    if (!w.bleibt || nichtFrei.includes(w.name)) continue;
    if (l === undefined) { ohneZahl.push({ name: w.name, grund: warum.get(w.name) || "die App führt darüber keine Liste" }); continue; }
    if (l === null) { nicht.push(w.name); continue; }
    gelesenZahl += 1; jeWeg[w.id] = new Map(l.map((s) => [s.id, lageVon(w, s)]));
    const je = new Map();
    for (const s of l) { const L = lageVon(w, s), k = `${L.raum}|${L.kurz}`; if (!je.has(k)) je.set(k, { L, l: [] }); je.get(k).l.push(s); gesamt += 1; if (L.zustand === "offen") wartet += 1; if (L.zustand === "blockiert") abgelehnt += 1; if (tag(s.am) && tag(s.am) === tag(heute)) neu += 1; }
    for (const { L, l: g } of je.values()) for (const teil of g.length <= EINZELN && L.zustand !== "ok" ? g.map((s) => [s]) : [g]) objekte.push(objekt(w, L, teil, heute, geste(w)));
  }
  const stufen = RAEUME.map((r) => {
    const da = objekte.some((o) => o.stufe === r.id);
    return { ...r, leer: da ? null : gelesenZahl ? "gerade leer" : nicht.length ? "nicht gelesen" : "nicht gezählt", leerSatz: da ? null : gelesenZahl ? r.leer : nicht.length ? "Die Belege wurden nicht gelesen." : "Diese Belege sind hier nicht zählbar.",
      inhalte: r.id !== "eingang" ? [] : wege.map((w) => ({ id: w.id, art: "sonst", name: w.name, stand: `${vonWem(w)}, ${geraetText(w)}: ${wegStand(w, gelesen[w.id], warum.get(w.name))}` })) };
  });
  const b = (n) => (n === 1 ? "1 Beleg" : `${zahl(n)} Belege`);
  const teile = [abgelehnt && `${zahl(abgelehnt)} abgelehnt`, wartet && `${b(wartet)} ${wartet === 1 ? "wartet" : "warten"}`].filter(Boolean);
  const antwort = !gelesenZahl ? (nicht.length ? "Die Belege sind nicht gelesen" : "Diese Belege sind hier nicht zählbar") : teile.length ? teile.join(", ") : gesamt ? "Kein Beleg wartet" : nicht.length || ohneListe.length || keinRecht.length || nichtFrei.length ? "Hier liegt kein Beleg, nicht alles ist gezählt" : "Noch kein Beleg erfasst";
  return { frage: "Wo sind die Belege?", antwort, detail: gelesenZahl && gesamt ? `${b(gesamt)} gesamt${neu ? `, heute ${zahl(neu)} neu` : ""}` : null, titel, achse: { art: "fluss", stufen }, objekte, nichtGelesen: nicht, nichtFrei, ohneZahl: [...ohneZahl, ...ohneListe.filter((x) => !ohneZahl.some((y) => y.name === x.name))], zahlen: { gesamt, wartet, abgelehnt, neu }, jeWeg };
}

/**
 * Ce qui a bougé depuis la lecture d'avant, en une phrase : arrivé, corrigé après un refus, décidé. Une source qui n'était pas lue n'est
 * pas « neuve ». Une pièce corrigée garde sa place (même Schicht, même dossier) : son nombre ne monte pas, c'est son état qui change.
 */
export function neuAngekommen(alt, jetzt, wege) {
  if (!alt || !jetzt) return null;
  const da = [], neu = new Map(), sag = (k, w) => { const x = neu.get(k) || neu.set(k, new Map()).get(k); x.set(w, (x.get(w) || 0) + 1); };
  for (const w of wege) {
    const a = alt.jeWeg[w.id], j = jetzt.jeWeg[w.id]; if (!a || !j) continue;
    for (const [id, L] of j) { const v = a.get(id); if (!v) sag("Gerade angekommen", w.name); else if (v.zustand === "blockiert" && L.zustand === "offen") sag("Neue Datei nach der Ablehnung", w.name); else if (v.kurz !== L.kurz) sag(`Gerade geändert, jetzt „${L.kurz}“`, w.name); }
  }
  for (const [k, x] of neu) da.push(`${k}: ${[...x].map(([n, z]) => (z === 1 ? n : `${zahl(z)} × ${n}`)).join(", ")}`);
  return da.length ? da.join(" · ") : null;
}
