// ============================================================
//  05.11.2026 · DATEV-PNr. ÜBERNEHMEN — décision du propriétaire
//  (« oui remplis les numéros DATEV »).
//
//  Le Lohnmanager colle la liste « Name;PNr » tirée des Abrechnungen DATEV
//  (ou « PNr;Name », tabulation / point-virgule / virgule, en-tête permis ;
//  DATEV écrit « Nachname, Vorname » et coupe parfois le prénom). Ce module
//  est PUR : il lit la liste, rapproche chaque ligne d'UNE fiche active des
//  Stammdaten, et dit ce qu'il ferait. Il n'écrit RIEN de lui-même :
//  `datevPnrUebernehmen` ne rend qu'un nouvel `sd` pour les SEULES lignes
//  cochées, chacune passée par la garde du champ (`datevPnrSpeichern`), et
//  la liste des traces à laisser — l'écran les pose par le MÊME chemin que
//  la colonne « DATEV-PNr. » (setStammdaten + journal
//  « datev_personalnr_geaendert »). Aucun numéro n'est attribué ni deviné :
//  une ligne sans fiche unique n'écrit jamais.
// ============================================================
import { gleicherName } from "../../lib/format.js";
import { heuteIso } from "../../lib/dates.js";
import { datevPnr, datevPnrGueltig, datevPnrSpeichern, datevPnrSperre } from "../../lib/datevPersonalnr.js";

export const STATUS = Object.freeze({
  eindeutig: "eindeutig",
  mehrdeutig: "mehrdeutig",
  nichtGefunden: "nicht gefunden",
  ungueltig: "PNr ungültig",
  vergeben: "PNr schon vergeben",
  unveraendert: "unverändert",
  ueberschreiben: "würde überschreiben",
  doppeltListe: "doppelt in der Liste",
});

/** Kleinbuchstaben, ohne Akzente (é→e, ß→ss), Bindestriche/Kommas/Punkte → Leerzeichen. */
export const normName = (s) => String(s || "").normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/ß/g, "ss")
  .toLowerCase().replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();
const tokens = (s) => [...new Set(normName(s).split(" ").filter((t) => t.length > 1))];
// identisch, oder das eine ist der Anfang des anderen (≥ 4 Buchstaben — DATEV kürzt Vornamen)
const tokGleich = (a, b) => a === b || (Math.min(a.length, b.length) >= 4 && (a.startsWith(b) || b.startsWith(a)));

/** Namensvergleich → 3 (gleicherName), 2 (gleiche Wortmenge, Reihenfolge egal), 1 (alle Wörter des kürzeren
 *  Namens, ≥ 2, auch als Anfang ≥ 4 Buchstaben), 0 (kein Kandidat). */
export function namensRang(datei, stamm) {
  if (gleicherName(datei, stamm)) return 3;
  const A = tokens(datei), B = tokens(stamm);
  if (!A.length || !B.length) return 0;
  if ([...A].sort().join(" ") === [...B].sort().join(" ")) return 2;
  const [kurz, lang] = A.length <= B.length ? [A, B] : [B, A];
  if (kurz.length < 2) return 0;
  const frei = [...lang];
  for (const t of kurz) { const i = frei.findIndex((u) => tokGleich(t, u)); if (i < 0) return 0; frei.splice(i, 1); }
  return 1;
}

const nurZiffern = (s) => /^\d+$/.test(String(s).trim());
const hatZiffer = (s) => /\d/.test(String(s));

/** Die eingefügte Liste → [{ nr, roh, name, pnr }] (nr = Zeile 1…). Leere Zeilen und eine Kopfzeile
 *  (erste Zeile ohne Ziffer) und Kommentarzeilen (« # … ») fallen weg. Trenner je Zeile : Tab, sonst « ; », sonst « , » — das Komma von
 *  « Nachname, Vorname » bleibt im Namen. */
export function pnrListeLesen(text) {
  const out = [];
  let erste = true;
  String(text ?? "").replace(/^\uFEFF/, "").split(/\r?\n/).forEach((zeile, i) => {
    const roh = zeile.trim();
    if (!roh || roh.startsWith("#")) return;   // Kommentarzeile (« # mehrdeutig: … » aus --pnr-liste)
    const kopf = erste && !hatZiffer(roh) && /name|pnr|personal|nummer|nr\b/i.test(roh);   // S8 (c-lohn1, 11.11) : une 1re ligne de données sans PNr n'est pas un en-tête
    erste = false;
    if (kopf) return;
    const trenner = roh.includes("\t") ? "\t" : roh.includes(";") ? ";" : ",";
    const teile = roh.split(trenner).map((t) => t.trim()).filter(Boolean);
    const kleben = (xs) => xs.filter(Boolean).join(trenner === "," ? ", " : " ").trim();
    let name, pnr;
    if (teile.length >= 2 && nurZiffern(teile[teile.length - 1])) { pnr = teile[teile.length - 1]; name = kleben(teile.slice(0, -1)); }
    else if (teile.length >= 2 && nurZiffern(teile[0])) { pnr = teile[0]; name = kleben(teile.slice(1)); }
    else if (teile.length >= 2 && hatZiffer(teile[teile.length - 1])) { pnr = teile[teile.length - 1]; name = kleben(teile.slice(0, -1)); }
    else if (teile.length >= 2 && hatZiffer(teile[0])) { pnr = teile[0]; name = kleben(teile.slice(1)); }
    else { pnr = ""; name = kleben(teile); }
    out.push({ nr: i + 1, roh, name, pnr: String(pnr).trim() });
  });
  return out;
}

/** Die AKTIVEN Fiches der Stammdaten : nicht gelöscht, kein Austritt vor heute. */
export function aktiveFiches(sd, heute = heuteIso()) {
  return ((sd && sd.mitarbeiter) || []).filter((m) => m && m.id != null && m.name && !m.geloescht
    && !(m.austritt && String(m.austritt) < heute));
}

/** Die Kandidaten eines Namens : nur die mit dem besten Rang. */
export function kandidaten(name, fiches) {
  let best = 0; let k = [];
  for (const m of fiches) {
    const r = namensRang(name, m.name);
    if (!r || r < best) continue;
    if (r > best) { best = r; k = []; }
    k.push(m);
  }
  return k;
}

/** Der Status einer Zeile für EINE Person (Wahl oder eindeutiger Treffer). */
export function statusFuer(sd, ma, pnr) {
  const r = datevPnrSpeichern(sd, ma.id, pnr);
  if (!r.ok) return r.grund === "doppelt" ? { status: STATUS.vergeben, mit: r.mit } : { status: STATUS.ungueltig };
  const alt = String(ma.datevPersonalnr ?? "").trim();
  if (alt && Number(alt) === Number(pnr) && datevPnr(ma)) return { status: STATUS.unveraendert, alt };
  if (datevPnr(ma)) return { status: STATUS.ueberschreiben, alt };
  return { status: STATUS.eindeutig, alt };
}

/** Die Vorschau : [{ nr, roh, name, pnr, kandidaten[], maId, status, alt?, mit?, an }]. `an` = vorgekreuzt
 *  (nur « eindeutig » — eine mehrdeutige Zeile erst, wenn der Nutzer die Person gewählt hat). `wahl` = { [nr]: maId } — die Person, die der Nutzer für eine mehrdeutige Zeile wählt. */
export function pnrVorschau(sd, text, { wahl = {}, heute } = {}) {
  const fiches = aktiveFiches(sd, heute);
  const zeilen = pnrListeLesen(text).map((z) => {
    const k = kandidaten(z.name, fiches);
    const basis = { ...z, kandidaten: k.map((m) => ({ id: m.id, name: m.name })), maId: null };
    if (!datevPnrGueltig(z.pnr)) return { ...basis, status: STATUS.ungueltig };
    if (!k.length) return { ...basis, status: STATUS.nichtGefunden };
    let ma = k.length === 1 ? k[0] : null;
    if (!ma) {
      const w = wahl[z.nr];
      ma = w != null && w !== "" ? k.find((m) => String(m.id) === String(w)) || null : null;
      if (!ma) return { ...basis, status: STATUS.mehrdeutig };
    }
    return { ...basis, maId: ma.id, person: ma.name, gewaehlt: k.length > 1, ...statusFuer(sd, ma, z.pnr) };
  });
  // in der Liste selbst : dieselbe PNr für zwei Personen, oder eine Person zweimal → keine von beiden vorgekreuzt
  const schreibbar = (z) => z.maId != null && [STATUS.eindeutig, STATUS.ueberschreiben].includes(z.status);
  const kollisionen = zeilen.map((z) => schreibbar(z) && zeilen.find((y) => y !== z && schreibbar(y)
    && ((Number(y.pnr) === Number(z.pnr) && y.maId !== z.maId) || (y.maId === z.maId && Number(y.pnr) !== Number(z.pnr)))));
  zeilen.forEach((z, i) => { if (kollisionen[i]) { z.status = STATUS.doppeltListe; z.mit = kollisionen[i].person; } });
  return zeilen.map((z) => ({ ...z, an: z.status === STATUS.eindeutig }));
}

/** Darf dieser Schirm schreiben ? `null` = ja, sonst der Grund. Dieselbe Frage wie die Spalte « DATEV-PNr. » :
 *  die Schreibwache des Schirms (`gesperrt`) UND das Recht `lohn.write` (datevPnrSperre). */
export function uebernahmeSperre({ gesperrt = null, drole } = {}) {
  if (gesperrt) return typeof gesperrt === "string" ? gesperrt : "Nur lesen";
  return drole === undefined ? datevPnrSperre() : datevPnrSperre(drole);
}

/** Schreibt NUR die angekreuzten Zeilen (`an`), jede durch `datevPnrSpeichern` gegen das schon fortgeschriebene
 *  `sd` — eine zweite Zeile mit derselben PNr wird so abgelehnt. → { sd, geschrieben[{maId,name,vorher,nachher}],
 *  abgelehnt[{nr,name,grund}] }. Ohne Recht : nichts geschrieben, alle angekreuzten abgelehnt. */
export function datevPnrUebernehmen(sd, zeilen, opt = {}) {
  const gewaehlt = (zeilen || []).filter((z) => z && z.an);
  const sperre = uebernahmeSperre(opt);
  if (sperre) return { sd, geschrieben: [], abgelehnt: gewaehlt.map((z) => ({ nr: z.nr, name: z.name, grund: sperre })) };
  let neu = sd;
  const geschrieben = []; const abgelehnt = []; const schon = new Set();
  for (const z of gewaehlt) {
    const ma = ((neu && neu.mitarbeiter) || []).find((m) => m && z.maId != null && m.id === z.maId);
    if (!ma) { abgelehnt.push({ nr: z.nr, name: z.name, grund: "keine eindeutige Person" }); continue; }
    if (schon.has(ma.id)) { abgelehnt.push({ nr: z.nr, name: z.name, grund: "Person doppelt in der Liste" }); continue; }
    const r = datevPnrSpeichern(neu, ma.id, z.pnr);
    if (!r.ok) { abgelehnt.push({ nr: z.nr, name: z.name, grund: r.hinweis }); continue; }
    schon.add(ma.id);
    const vorher = ma.datevPersonalnr;
    if (String(vorher ?? "") === r.wert) continue;   // unverändert : keine Trace
    // dieselbe Form wie setMa der Spalte : { datevPersonalnr: w || undefined }
    neu = { ...neu, mitarbeiter: neu.mitarbeiter.map((x) => (x.id === ma.id ? { ...x, datevPersonalnr: r.wert || undefined } : x)) };
    geschrieben.push({ maId: ma.id, name: ma.name, vorher, nachher: r.wert });
  }
  return { sd: neu, geschrieben, abgelehnt };
}

/** Der Klick « Übernehmen (n) » : rechnet (`datevPnrUebernehmen`) und schreibt dann durch den Weg der Spalte
 *  « DATEV-PNr. » — EIN setStammdaten mit allen Fiches, und je Person EINE Trace
 *  journal("datev_personalnr_geaendert", { mitarbeiter }, vorher, nachher). → das Ergebnis. */
export function uebernahmeAusfuehren({ sd, zeilen, gesperrt = null, drole, setStammdaten, journal = null }) {
  const r = datevPnrUebernehmen(sd, zeilen, { gesperrt, drole });
  if (r.geschrieben.length && typeof setStammdaten === "function") {
    const zusage = setStammdaten(r.sd);
    const spuren = () => { if (typeof journal === "function")
      for (const g of r.geschrieben) journal("datev_personalnr_geaendert", { mitarbeiter: g.name }, g.vorher, g.nachher); };
    // 23.12 : la trace et « n übernommen » attendent l'écriture (`false` = refusée) ; sans promesse (banc) : comme avant.
    if (zusage && typeof zusage.then === "function") return { ...r, fertig: zusage.then((ok) => { if (ok === false) return false; spuren(); return true; }, () => false) };
    spuren();
  }
  return r;
}
