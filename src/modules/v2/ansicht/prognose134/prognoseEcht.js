// ============================================================
//  V2 · ANSICHT · prognose134/prognoseEcht.js (compte 2, I166b, 19.12.2026 ; déplacé depuis gedaechtnis/lesen/prognose134/ : aucun fichier hors v2 n'importe le lot gedaechtnis, banc gedaechtnis/reinheit) — concept §13.4 « Prévisions
//  vérifiables » sur les VRAIES données. Modèle : lesen/repli22/ (I166) et le lecteur réel des factures (R25).
//  Source réelle : la table `public.n3_prognose_ist` (20261213660000_n3_prognose_ist.sql) — la photographie de la prévision
//  du Vorausblick pour une KW, prise un jour donné (date d'émission posée par le serveur), écrite par la porte EXISTANTE
//  n3_prognose_ist_merken (clé n3:q2_reste_1213). Droits déjà posés : `revoke all … from public, anon, authenticated` puis
//  `grant select … to authenticated`, RLS + policy `n3_prognose_ist_lesen` (compte du bureau actif, profil principal).
//  Ici : un SELECT seul. Aucune écriture, aucune migration, aucune porte neuve, aucun appel RPC.
//  Ce qui est rendu (13.4 / 13.5 « premier démarrage ») : par KW et genre, la date d'émission, l'horizon (montag − genommen_am),
//  le périmètre (KW, genre), la date de première comparaison possible ; par horizon : émis, échus, évaluables. Le réalisé (Ist)
//  n'est PAS fixé dans la table (aucune colonne « Ist défini à l'avance », ni version de règle, ni données utilisées) : une
//  semaine échue est « Ergebnis unvollständig: Ist nicht gelesen » ; l'erreur, le biais = « nicht gemessen ». Jamais inventé.
//  La révision entre deux photographies d'une même KW (13.5 : « mesurer sa révision ») est réelle : Defizit erste → letzte.
//  I166c (19.12) : lit aussi ist_art, regel_version, quellen (colonnes PROPOSÉES, docs/plan-1217/compte2/besoins/I166c/migration/,
//  pose C1). Base sans ces colonnes → la lecture d'origine, « Ist-Definition: nicht gelesen » ; colonnes nulles → idem.
//  Clé `concept:v2_prognose_echt_1219`, AUS. Fiche docs/schalter/concept-v2-prognose-echt-1219.md.
//  Profils : droit sonder.vollzugriff (repli : chefin, master). Mitarbeiter, sans profil, lohn : rien n'est lu.
//  Aucun nom, aucun montant, aucun motif (la table n'en porte pas). Aucun fichier de paie importé (banc : graphe parcouru).
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { rechtOderListe1219 } from "../../../../lib/rollenRecht1219.js";

export const V2_PROGNOSE_ECHT = "concept:v2_prognose_echt_1219";
export const ECHTE_DATEN = "concept:v2_echte_daten_1217";
export const NICHT_GELESEN = "nicht gelesen";
export const NICHT_GEMESSEN = "nicht gemessen";
export const KEIN_RECHT = "Keine Berechtigung für diese Ansicht: hier wird nichts angezeigt.";
export const TABELLE = "n3_prognose_ist";
/** Les porteurs du droit sonder.vollzugriff (repli). Nom propre : le banc rechte/rollen-recht-1219 ⑤ (I166d) lit le nom de la liste
 *  passée à rechtOderListe1219 ; « PROFILE » y désigne déjà la liste du Planspiel. `PROFILE` reste exporté, même objet. */
export const VOLLZUGRIFF_PROFILE = Object.freeze(["chefin", "master"]);
export const PROFILE = VOLLZUGRIFF_PROFILE;
export const WOCHEN_ZURUECK = 12;
export const MAX_ZEILEN = 500;

const an = (k) => { try { return schalterAn(k) === true; } catch { return false; } };
/** AN seulement si la clé est « an » strict ET concept:v2_echte_daten_1217 « an » strict. */
export const prognoseEchtAn = () => an(V2_PROGNOSE_ECHT) && an(ECHTE_DATEN);

export function darf(profil) {
  const p = String(profil || "").trim();
  if (!p || p === "mitarbeiter") return false;
  try { return rechtOderListe1219("sonder.vollzugriff", p, VOLLZUGRIFF_PROFILE); } catch { return false; }
}

const ISO_TAG = /^\d{4}-\d{2}-\d{2}$/;
const txt = (v) => (v == null ? "" : String(v)).trim();
const tagAus = (v) => { const s = txt(v).slice(0, 10); return ISO_TAG.test(s) ? s : null; };
/** Un instant → le jour de Berlin « AAAA-MM-JJ » (indépendant du fuseau de la machine). */
export function berlinTag(jetzt) {
  const d = jetzt instanceof Date ? jetzt : new Date(jetzt);
  if (Number.isNaN(d.getTime())) return null;
  const t = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
  return ISO_TAG.test(t) ? t : null;
}
const ms = (t) => Date.parse(`${t}T12:00:00Z`);
export const tagePlus = (t, n) => { const d = new Date(ms(t)); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
export const tageZwischen = (a, b) => Math.round((ms(b) - ms(a)) / 86400000);
export const tagDe = (t) => (t && ISO_TAG.test(t) ? `${t.slice(8, 10)}.${t.slice(5, 7)}.${t.slice(0, 4)}` : "—");
const montagVon = (t) => { const w = new Date(ms(t)).getUTCDay(); return tagePlus(t, -((w + 6) % 7)); };
const zahl = (v) => (v == null || v === "" || !Number.isFinite(Number(v)) ? null : Number(v));
const tageWort = (n) => (n === 1 ? "1 Tag" : `${n} Tage`);
const ART_WORT = Object.freeze({ abdeckung: "Abdeckung", abwesenheit: "Abwesenheit" });
/** I166c · §13.5 : l'Ist nommé au moment de la sauvegarde (colonne ist_art proposée). */
export const IST_WORT = Object.freeze({ plan: "Plan nach der Woche", ausfuehrung: "festgestellte Ausführung", nachweis: "angenommene Leistungsnachweise" });
const QUELLE_NAME = /^[A-Za-z0-9_:.-]{1,60}$/;
export const SPALTEN = "iso_jahr,kw,art,genommen_am,montag,werte";
export const SPALTEN_IST = `${SPALTEN},ist_art,regel_version,quellen`;
/** PUR : la définition de l'Ist d'une KW (toutes ses photographies doivent la porter, la même) → texte. */
export function istDefinition(liste) {
  const arten = new Set(liste.map((p) => p.istArt));
  if (arten.has(null) || arten.size !== 1) return `Ist-Definition: ${NICHT_GELESEN}`;
  const l = liste[liste.length - 1];
  return `Ist festgelegt: ${IST_WORT[l.istArt]} (Regel ${l.regel || NICHT_GELESEN}, Quellen: ${l.quellen && l.quellen.length ? l.quellen.join(", ") : NICHT_GELESEN})`;
}

/** L'horizon d'une prévision (jours entre émission et lundi de la KW visée), sur les mots de zeit/audit13 (HZ_WORT). */
export const HORIZONTE = Object.freeze([
  { key: "24h", name: "24 Std.", bis: 1 }, { key: "7t", name: "7 Tage", bis: 7 },
  { key: "30t", name: "30 Tage", bis: 30 }, { key: "90t", name: "90 Tage", bis: 90 },
]);
export const horizontVon = (tage) => (HORIZONTE.find((h) => tage <= h.bis) || { key: "jenseits", name: "über 90 Tage" });

/** PUR : une ligne brute de la table → la photographie, ou null (illisible). */
export function zeileLesen(z) {
  if (!z || typeof z !== "object") return null;
  const art = txt(z.art), montag = tagAus(z.montag), am = tagAus(z.genommen_am);
  const kw = Number(z.kw), jahr = Number(z.iso_jahr);
  if (!ART_WORT[art] || !montag || !am || !Number.isInteger(kw) || !Number.isInteger(jahr) || am > montag) return null;
  const w = z.werte && typeof z.werte === "object" && !Array.isArray(z.werte) ? z.werte : {};
  // I166c : les colonnes proposées (besoins/I166c/migration) ; absentes ou nulles → null (« Ist-Definition: nicht gelesen »).
  const istArt = IST_WORT[txt(z.ist_art)] ? txt(z.ist_art) : null;
  const regel = txt(z.regel_version).slice(0, 80) || null;
  const quellen = Array.isArray(z.quellen) ? z.quellen.map(txt).filter((q) => QUELLE_NAME.test(q)).slice(0, 5) : null;
  return { art, montag, am, kw, jahr, defizit: art === "abdeckung" ? zahl(w.defizit) : null, istArt, regel, quellen };
}

/**
 * PUR : les lignes lues + le jour de Berlin → ce que l'écran dit. Une KW est échue quand sa semaine est close
 * (dimanche passé) : première comparaison possible le lundi suivant (montag + 7).
 */
export function prognosenBewerten(zeilen, heute) {
  const gut = [], verworfen = [];
  for (const z of zeilen) { const p = zeileLesen(z); (p ? gut : verworfen).push(p || z); }
  if (!gut.length) {
    return { leer: true, text: `Für diesen Zeitraum ist keine Prognose gespeichert${verworfen.length ? ` (${verworfen.length} unlesbare Zeile(n) verworfen)` : ""}. Erster Vergleich: ${NICHT_GEMESSEN}.`, zeilen: [], horizonte: [] };
  }
  const gruppen = new Map();
  for (const p of gut) {
    const k = `${p.jahr}-${String(p.kw).padStart(2, "0")}|${p.art}`;
    if (!gruppen.has(k)) gruppen.set(k, []);
    gruppen.get(k).push(p);
  }
  const hz = new Map([...HORIZONTE.map((h) => h.key), "jenseits"].map((k) => [k, { ausgegeben: 0, faellig: 0 }]));
  const zeilenAus = [];
  let faellig = 0, festgelegt = 0;
  for (const [k, liste] of [...gruppen.entries()].sort((a, b) => (a[0] < b[0] ? -1 : 1))) {
    liste.sort((a, b) => (a.am < b.am ? -1 : a.am > b.am ? 1 : 0));
    const erste = liste[0], letzte = liste[liste.length - 1];
    const vergleich = tagePlus(erste.montag, 7);
    const reif = vergleich <= heute;
    if (reif) faellig += liste.length;
    for (const p of liste) { const h = hz.get(horizontVon(tageZwischen(p.am, p.montag)).key); h.ausgegeben += 1; if (reif) h.faellig += 1; }
    const hErste = tageZwischen(erste.am, erste.montag), hLetzte = tageZwischen(letzte.am, letzte.montag);
    const ausgabe = liste.length === 1
      ? `1 Prognose, ausgegeben am ${tagDe(erste.am)} (Horizont ${tageWort(hErste)})`
      : `${liste.length} Prognosen, ausgegeben vom ${tagDe(erste.am)} (Horizont ${tageWort(hErste)}) bis ${tagDe(letzte.am)} (Horizont ${tageWort(hLetzte)})`;
    let revision = "";
    if (erste.art === "abdeckung") {
      if (liste.length < 2) revision = "";
      else if (erste.defizit == null || letzte.defizit == null) revision = ` · Revision: ${NICHT_GEMESSEN}`;
      else { const d = letzte.defizit - erste.defizit; revision = ` · Defizit ${erste.defizit} → ${letzte.defizit} Schichten (Revision ${d > 0 ? "+" : d < 0 ? "−" : "±"}${Math.abs(d)} Schichten)`; }
    }
    const stand = reif ? "Ergebnis unvollständig: Ist nicht gelesen" : `erster Vergleich möglich am ${tagDe(vergleich)}`;
    zeilenAus.push({ code: reif ? "ERGEBNIS_UNVOLLSTAENDIG" : "PROGNOSE_OFFEN",
      text: `KW ${erste.kw}/${erste.jahr} (${tagDe(erste.montag)}–${tagDe(tagePlus(erste.montag, 6))}) · ${ART_WORT[erste.art]}: ${ausgabe}${revision} · ${stand} · ${istDefinition(liste)}` });
    if (!istDefinition(liste).startsWith("Ist-Definition")) festgelegt += liste.length;
  }
  const horizonte = [...hz.entries()].filter(([, v]) => v.ausgegeben > 0).map(([key, v]) => {
    const name = (HORIZONTE.find((h) => h.key === key) || { name: "über 90 Tage" }).name;
    return { horizont: key, ...v, auswertbar: 0, text: `Horizont ${name}: ${v.ausgegeben} ausgegeben · ${v.faellig} fällig · 0 auswertbar · mittlerer Fehler und Bias: ${NICHT_GEMESSEN}` };
  });
  const arten = Object.keys(ART_WORT).map((a) => [a, gut.filter((p) => p.art === a).length]).filter(([, n]) => n).map(([a, n]) => `${ART_WORT[a]} ${n}`).join(", ");
  const text = `Prognosen gespeichert: ${gut.length} für ${new Set(gut.map((p) => `${p.jahr}-${p.kw}`)).size} KW (${arten}) · fällig: ${faellig} · auswertbar: 0 von ${faellig} (${festgelegt ? `Ist im Voraus festgelegt: ${festgelegt} von ${gut.length}; Ist-Wert: ${NICHT_GELESEN}` : `Ist nicht im Voraus festgelegt: ${NICHT_GEMESSEN}`})${verworfen.length ? ` · ${verworfen.length} unlesbare Zeile(n) verworfen` : ""}`;
  return { leer: false, text, zeilen: zeilenAus, horizonte };
}

/**
 * @returns { aus: true } | { aus: false, recht: false, text } | { aus: false, recht: true, gelesen: false, quellen, text }
 *   | { aus: false, recht: true, gelesen: true, quellen, text, zeilen, horizonte }
 */
export async function prognoseEchtLesen(client, { profil = "", jetzt = new Date() } = {}) {
  if (!prognoseEchtAn()) return { aus: true };
  if (!darf(profil)) return { aus: false, recht: false, text: KEIN_RECHT };
  const heute = berlinTag(jetzt);
  const nicht = { aus: false, recht: true, gelesen: false, quellen: { [TABELLE]: NICHT_GELESEN }, text: `Gespeicherte Prognosen: ${NICHT_GELESEN}` };
  if (!heute) return nicht;
  const von = tagePlus(montagVon(heute), -7 * WOCHEN_ZURUECK);
  const holen = async (spalten) => {
    try {
      const { data, error } = await client.from(TABELLE).select(spalten).gte("montag", von).order("montag", { ascending: true }).limit(MAX_ZEILEN);
      return error || !Array.isArray(data) ? null : data;
    } catch { return null; }
  };
  // I166c : d'abord avec les colonnes de l'Ist (migration proposée) ; si la base ne les a pas encore → la lecture d'origine,
  // et « Ist-Definition: nicht gelesen ». Aucune écriture.
  let daten = await holen(SPALTEN_IST), mitIst = true;
  if (!daten) { daten = await holen(SPALTEN); mitIst = false; }
  if (!daten) return nicht;
  const b = prognosenBewerten(daten, heute);
  return { aus: false, recht: true, gelesen: true, quellen: { [TABELLE]: "gelesen", ...(mitIst ? {} : { "ist_art, regel_version, quellen": NICHT_GELESEN }) }, text: b.text, zeilen: b.zeilen,
    horizonte: b.horizonte.map((h) => h.text) };
}
