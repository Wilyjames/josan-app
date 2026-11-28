// ============================================================
//  ZWILLING · LE RÉSEAU DES ABLÄUFE — « UN ABLAUF, UN SIGNAL » POUR TOUTE LA MAISON.
//
//  Ordre du propriétaire (28.11.2026) : relier TOUS les Abläufe aux Signale et aux Aufgaben de chaque
//  fonction, pour qu'on puisse démarrer l'entreprise et savoir qui fait quoi, quand, comment, ce qui
//  avance, ce qui bloque et à quel niveau — puis simuler.
//
//  CE FICHIER EST PUR : ni React, ni I/O, ni `Date.now()` implicite, ni écriture. Il ne possède aucune
//  donnée métier : il RELIE ce que les domaines tiennent déjà.
//   · les fonctions et leurs Aufgaben (Stamm du Tagesbericht) ;
//   · les modèles d'Ablauf (`tagesbericht_ablaeufe`, étapes FERMÉES { nr, funktion_id, titel, frist_werktage }) ;
//   · les règles signal → fonction → Aufgabe (`SIGNAL_VORSCHLAEGE`, jamais une règle de paie) ;
//   · les chaînes du code (`KETTEN_DEFINITIONEN`) ;
//   · les LIENS entre eux (`verknuepfungen`), déclarés À CÔTÉ des modèles.
//
//  P5 RESTE ENTIER. Un modèle d'Ablauf ne porte ni lien, ni retour, ni Ablauf dans l'Ablauf, et une tâche née
//  d'une chaîne n'en démarre jamais une autre (`folgeKontextFehler` → « rekursion »). Les liens de ce fichier
//  ne changent RIEN à cela : ils servent à LIRE (la carte, l'état) et à SIMULER. Dans le réel, un lien ne fait
//  que PROPOSER l'Ablauf suivant ; le démarrer reste un geste humain (« Starten »).
//
//  TROIS ÉTATS, PARTOUT. Une source `null` n'a pas été lue ; un tableau vide a été lu et il est vide. Un
//  contrôle qui n'a pas pu lire sa source ne dit pas « en ordre » : il dit `nicht_gelesen` et nomme la source.
//
//  AUCUN NOMBRE DANS UN TEXTE, AUCUN NOM DE PERSONNE. Les textes sont des clés allemandes traduisibles ; les
//  nombres, ids et dates voyagent à côté.
// ============================================================
import { werktagePlus, istWerktag, folgeLage } from "../../modules/tagesbericht/ablauf.js";

const text = (v) => (v == null ? "" : String(v).trim());
const liste = (v) => (Array.isArray(v) ? v.filter(Boolean) : []);
const istObjekt = (v) => !!v && typeof v === "object" && !Array.isArray(v);

/** Les sources que le réseau lit. Chacune peut manquer (`null`) : elle est alors nommée, jamais devinée. */
export const NETZ_QUELLEN = Object.freeze(["funktionen", "aufgaben", "ablaeufe", "signalRegeln", "ketten", "verknuepfungen"]);

/** Les sortes de nœuds. */
export const KNOTEN = Object.freeze({
  FUNKTION: "funktion", AUFGABE: "aufgabe", ABLAUF: "ablauf", SCHRITT: "schritt", SIGNAL: "signal", KETTE: "kette",
});

/**
 * Les sortes de liens. Les trois premiers sont LUS dans les sources ; les deux derniers sont DÉCLARÉS
 * (`verknuepfungen`) et ne servent qu'à lire et simuler (P5).
 *  · traegt     funktion → aufgabe          la fonction porte cette Aufgabe (Stamm)
 *  · fuehrt     signal → funktion/aufgabe   la règle du signal (SIGNAL_VORSCHLAEGE)
 *  · schritt    ablauf → schritt → funktion l'étape n de l'Ablauf, portée par la fonction
 *  · startet    signal → ablauf             ce signal PROPOSE de démarrer cet Ablauf
 *  · meldet     ablauf (fin) → signal       la fin de cet Ablauf produit ce signal
 *  · ergaenzt   ablauf → kette              l'Ablauf complète une chaîne du code (« Ergänzung zur Kette »)
 */
export const KANTE = Object.freeze({
  TRAEGT: "traegt", FUEHRT: "fuehrt", SCHRITT: "schritt", STARTET: "startet", MELDET: "meldet", ERGAENZT: "ergaenzt",
});
export const VERKNUEPFUNG_ARTEN = Object.freeze([KANTE.STARTET, KANTE.MELDET, KANTE.ERGAENZT]);

/** Ce que le contrôle du réseau peut trouver. Liste FERMÉE ; chaque code a son texte et sa gravité. */
export const BEFUND = Object.freeze({
  nicht_gelesen: { schwere: "hinweis", text: "Quelle nicht gelesen" },
  schritt_funktion_fehlt: { schwere: "fehler", text: "Schritt einer unbekannten oder archivierten Funktion" },
  signal_funktion_fehlt: { schwere: "fehler", text: "Signal führt zu einer unbekannten Funktion" },
  signal_aufgabe_fehlt: { schwere: "luecke", text: "Signal führt zu einer Aufgabe, die die Funktion nicht trägt" },
  signal_ohne_aufgabe: { schwere: "hinweis", text: "Signal ohne feste Aufgabe" },
  signal_ohne_ablauf: { schwere: "hinweis", text: "Signal startet keinen Ablauf" },
  ablauf_ohne_ausloeser: { schwere: "luecke", text: "Ablauf wird von keinem Signal vorgeschlagen" },
  ablauf_ohne_folge: { schwere: "hinweis", text: "Ablauf meldet am Ende kein Signal" },
  verknuepfung_ungueltig: { schwere: "fehler", text: "Verknüpfung mit unbekanntem Ziel" },
  kreislauf: { schwere: "fehler", text: "Abläufe lösen sich im Kreis aus" },
  funktion_ohne_aufgabe: { schwere: "hinweis", text: "Funktion ohne Aufgabe" },
  funktion_ungenutzt: { schwere: "hinweis", text: "Funktion in keinem Ablauf und von keinem Signal erreicht" },
});

const befund = (code, ref = {}) => Object.freeze({ code, schwere: BEFUND[code].schwere, text: BEFUND[code].text, ...ref });

// ------------------------------------------------------------
//  1. LE RÉSEAU
// ------------------------------------------------------------

function normFunktion(f) {
  if (!istObjekt(f) || !text(f.id)) return null;
  return { id: text(f.id), name: text(f.name) || text(f.id), abteilung: text(f.abteilung_id || f.abteilung) || null,
    position: Number.isFinite(Number(f.position)) ? Number(f.position) : null,
    archiviert: !!(f.archiviert || f.archiviert_am) };
}
const TAG_RE = /^\d{4}-\d{2}-\d{2}$/;
/**
 * Une Aufgabe est INACTIVE au jour `stichtag` si elle est archivée, si son `gueltig_bis` est PASSÉ (strictement
 * avant le jour : elle vaut encore le jour même, comme le filtre du serveur « gueltig_bis null ou ≥ aujourd'hui »)
 * ou si son `gueltig_ab` n'est pas encore atteint. Sans `stichtag`, les bornes de validité ne sont PAS jugées
 * (aucune horloge ici) : seule l'archive compte, et `gueltigkeit_beurteilt` le dit.
 * (Coordinateur zwab, 28.11 : 6 Aufgaben de la prod ont un `gueltig_bis` futur — des fins programmées, pas des archives.)
 */
function normAufgabe(a, stichtag) {
  if (!istObjekt(a) || !text(a.funktion_id) || !text(a.titel)) return null;
  const bis = text(a.gueltig_bis).slice(0, 10);
  const ab = text(a.gueltig_ab).slice(0, 10);
  const tag = TAG_RE.test(text(stichtag)) ? text(stichtag) : null;
  const vorbei = !!tag && TAG_RE.test(bis) && bis < tag;
  const nochNicht = !!tag && TAG_RE.test(ab) && ab > tag;
  return { id: text(a.id) || `${text(a.funktion_id)}|${text(a.titel)}`, funktion_id: text(a.funktion_id), titel: text(a.titel),
    gueltig_ab: ab || null, gueltig_bis: bis || null, gueltigkeit_beurteilt: !!tag,
    archiviert: !!(a.archiviert || a.archiviert_am) || vorbei || nochNicht };
}
function normAblauf(a) {
  if (!istObjekt(a) || !text(a.id)) return null;
  const schritte = liste(a.schritte).map((s, i) => ({ nr: Number(s.nr) || i + 1, funktion_id: text(s.funktion_id),
    titel: text(s.titel), frist_werktage: Math.max(0, Math.floor(Number(s.frist_werktage) || 0)),
    aufgabe_id: text(s.aufgabe_id) || null }));   // l'ancre de l'étape (verdrahtung.js) ; absente aujourd'hui en prod
  return { id: text(a.id), name: text(a.name) || text(a.id), version: Number(a.version) || 1, schritte,
    archiviert: !!(a.archiviert || a.archiviert_am) };
}
function normRegel(r) {
  if (!istObjekt(r) || !text(r.typ)) return null;
  return { typ: text(r.typ), funktion_id: text(r.funktion_id) || null, aufgabe: text(r.aufgabe) || null, quelle: text(r.quelle) || null };
}
function normKette(k) {
  if (!istObjekt(k) || !text(k.code)) return null;
  return { code: text(k.code), schritte: liste(k.schritte).map((s) => text(s.code || s)).filter(Boolean) };
}
function normVerknuepfung(v) {
  if (!istObjekt(v) || !VERKNUEPFUNG_ARTEN.includes(text(v.art))) return null;
  return { art: text(v.art), von: text(v.von), nach: text(v.nach), notiz: text(v.notiz) || null };
}

const lesen = (q, name, norm) => (Array.isArray(q && q[name]) ? q[name].map(norm).filter(Boolean) : null);

/**
 * Le réseau à partir des sources. Rien n'est inventé : une source absente reste `null` et entre dans
 * `nichtGelesen`. Les objets archivés sont gardés (marqués) : on doit pouvoir dire « étape d'une fonction
 * archivée » au lieu de la taire. `stichtag` (AAAA-MM-JJ, Berlin) est le jour auquel on juge la validité des
 * Aufgaben ; il est toujours PASSÉ par l'appelant, jamais lu ici.
 */
export function netzBauen(quellen = {}, { stichtag = null } = {}) {
  const q = istObjekt(quellen) ? quellen : {};
  const tag = TAG_RE.test(text(stichtag)) ? text(stichtag) : null;
  const funktionen = lesen(q, "funktionen", normFunktion);
  const aufgaben = Array.isArray(q.aufgaben) ? q.aufgaben.map((a) => normAufgabe(a, tag)).filter(Boolean) : null;
  const ablaeufe = lesen(q, "ablaeufe", normAblauf);
  const signalRegeln = lesen(q, "signalRegeln", normRegel);
  const ketten = lesen(q, "ketten", normKette);
  const verknuepfungen = lesen(q, "verknuepfungen", normVerknuepfung);
  const nichtGelesen = NETZ_QUELLEN.filter((n) => !Array.isArray(q[n]));

  const kanten = [];
  for (const a of aufgaben || []) kanten.push({ art: KANTE.TRAEGT, von: a.funktion_id, nach: a.id });
  for (const r of signalRegeln || []) if (r.funktion_id) kanten.push({ art: KANTE.FUEHRT, von: r.typ, nach: r.funktion_id, aufgabe: r.aufgabe });
  for (const a of ablaeufe || []) for (const s of a.schritte) kanten.push({ art: KANTE.SCHRITT, von: a.id, nach: s.funktion_id, nr: s.nr });
  for (const v of verknuepfungen || []) kanten.push({ ...v });

  return Object.freeze({ funktionen, aufgaben, ablaeufe, signalRegeln, ketten, verknuepfungen, kanten, nichtGelesen, stichtag: tag });
}

const nachId = (xs) => new Map((xs || []).map((x) => [x.id, x]));
const startetVon = (netz, signalTyp) => liste(netz.verknuepfungen).filter((v) => v.art === KANTE.STARTET && v.von === signalTyp).map((v) => v.nach);
const meldetVon = (netz, ablaufId) => liste(netz.verknuepfungen).filter((v) => v.art === KANTE.MELDET && v.von === ablaufId).map((v) => v.nach);

// ------------------------------------------------------------
//  2. LE CONTRÔLE DU RÉSEAU : CE QUI N'EST PAS RELIÉ
// ------------------------------------------------------------

/** Les cycles du graphe Ablauf → (meldet) signal → (startet) Ablauf. Chaque cycle une fois, en partant du plus petit id. */
function kreislaeufe(netz) {
  const ids = (netz.ablaeufe || []).filter((a) => !a.archiviert).map((a) => a.id).sort();
  const folge = (id) => [...new Set(meldetVon(netz, id).flatMap((sig) => startetVon(netz, sig)))].sort();
  const gefunden = new Map();
  const tief = (start, id, pfad) => {
    for (const n of folge(id)) {
      if (n === start) { const k = [...pfad]; const key = [...k].sort().join(">"); if (!gefunden.has(key)) gefunden.set(key, k); }
      else if (!pfad.includes(n) && n > start) tief(start, n, [...pfad, n]);
    }
  };
  for (const id of ids) tief(id, id, [id]);
  return [...gefunden.values()];
}

/**
 * Tout ce qui n'est pas relié, dans un ordre stable : erreurs, puis lacunes, puis indications.
 * `verknuepfungen` absente : les contrôles de liens disent `nicht_gelesen`, ils ne disent pas « aucun lien ».
 */
export function netzPruefen(netz) {
  const out = [];
  for (const q of netz.nichtGelesen) out.push(befund("nicht_gelesen", { quelle: q }));
  const fn = nachId(netz.funktionen);
  const aktivFn = (id) => fn.has(id) && !fn.get(id).archiviert;
  const ablaufIds = new Set((netz.ablaeufe || []).map((a) => a.id));
  const signalTypen = new Set((netz.signalRegeln || []).map((r) => r.typ));
  const kettenCodes = new Set((netz.ketten || []).map((k) => k.code));

  if (netz.funktionen && netz.ablaeufe) {
    for (const a of netz.ablaeufe) if (!a.archiviert) for (const s of a.schritte)
      if (!aktivFn(s.funktion_id)) out.push(befund("schritt_funktion_fehlt", { ablauf: a.id, nr: s.nr, funktion: s.funktion_id }));
  }
  if (netz.funktionen && netz.signalRegeln) {
    for (const r of netz.signalRegeln) {
      if (!r.funktion_id || !aktivFn(r.funktion_id)) { out.push(befund("signal_funktion_fehlt", { signal: r.typ, funktion: r.funktion_id })); continue; }
      if (!r.aufgabe) { out.push(befund("signal_ohne_aufgabe", { signal: r.typ, funktion: r.funktion_id })); continue; }
      if (netz.aufgaben && !netz.aufgaben.some((a) => !a.archiviert && a.funktion_id === r.funktion_id && a.titel === r.aufgabe))
        out.push(befund("signal_aufgabe_fehlt", { signal: r.typ, funktion: r.funktion_id, aufgabe: r.aufgabe }));
    }
  }
  if (netz.verknuepfungen) {
    for (const v of netz.verknuepfungen) {
      const ok = v.art === KANTE.STARTET ? signalTypen.has(v.von) && ablaufIds.has(v.nach)
        : v.art === KANTE.MELDET ? ablaufIds.has(v.von) && signalTypen.has(v.nach)
          : ablaufIds.has(v.von) && (netz.ketten ? kettenCodes.has(v.nach) : true);
      if (!ok) out.push(befund("verknuepfung_ungueltig", { art: v.art, von: v.von, nach: v.nach }));
    }
    for (const a of netz.ablaeufe || []) if (!a.archiviert) {
      if (!netz.verknuepfungen.some((v) => v.art === KANTE.STARTET && v.nach === a.id)) out.push(befund("ablauf_ohne_ausloeser", { ablauf: a.id }));
      if (!meldetVon(netz, a.id).length) out.push(befund("ablauf_ohne_folge", { ablauf: a.id }));
    }
    for (const r of netz.signalRegeln || []) if (!startetVon(netz, r.typ).length) out.push(befund("signal_ohne_ablauf", { signal: r.typ }));
    for (const k of kreislaeufe(netz)) out.push(befund("kreislauf", { ablaeufe: k }));
  }
  if (netz.funktionen && netz.aufgaben && netz.ablaeufe && netz.signalRegeln) {
    for (const f of netz.funktionen) if (!f.archiviert) {
      if (!netz.aufgaben.some((a) => !a.archiviert && a.funktion_id === f.id)) out.push(befund("funktion_ohne_aufgabe", { funktion: f.id }));
      const imAblauf = netz.ablaeufe.some((a) => !a.archiviert && a.schritte.some((s) => s.funktion_id === f.id));
      const vomSignal = netz.signalRegeln.some((r) => r.funktion_id === f.id);
      if (!imAblauf && !vomSignal) out.push(befund("funktion_ungenutzt", { funktion: f.id }));
    }
  }
  const rang = { fehler: 0, luecke: 1, hinweis: 2 };
  return out.map((b, i) => [b, i]).sort((x, y) => rang[x[0].schwere] - rang[y[0].schwere] || x[1] - y[1]).map((x) => x[0]);
}

// ------------------------------------------------------------
//  3. L'ÉTAT EN COURS : QUI FAIT QUOI, CE QUI AVANCE, CE QUI BLOQUE
// ------------------------------------------------------------

/** L'état d'un Ablauf en cours, dérivé — jamais saisi. */
export const LAUF_STAND = Object.freeze(["laeuft", "wartet", "ueberfaellig", "erledigt", "abgebrochen"]);

/**
 * L'état de chaque Ablauf en cours et la charge de chaque fonction.
 *  · `dossiers` : les dossiers `funktion_folge` de state:ketten (null = non lu) ;
 *  · `todos`    : les tâches de state:koordination (null = non lu : aucun état d'étape n'est alors affirmé) ;
 *  · `heute`    : la date du jour (Berlin, AAAA-MM-JJ), toujours passée — jamais lue ici.
 * L'état d'étape vient de `folgeLage` (le juge de l'écran Abläufe) : une seule réponse par question.
 */
export function netzStand(netz, { dossiers = null, todos = null, heute } = {}) {
  if (!Array.isArray(dossiers) || !Array.isArray(todos)) {
    return { gelesen: false, quelle: !Array.isArray(dossiers) ? "dossiers" : "todos", laeufe: [], jeFunktion: {} };
  }
  const tag = text(heute);
  const fn = nachId(netz.funktionen);
  const laeufe = [];
  const jeFunktion = {};
  const zaehle = (fid, feld) => {
    const z = (jeFunktion[fid] = jeFunktion[fid] || { offen: 0, ueberfaellig: 0, wartet: 0 });
    z[feld] += 1;
  };
  for (const k of dossiers) {
    if (!istObjekt(k) || !istObjekt(k.kontext) || !istObjekt(k.kontext.folge)) continue;
    const zeilen = folgeLage(k, todos);
    const aktuell = zeilen.find((z) => z.stand !== "erledigt" && z.stand !== "storniert") || null;
    let stand;
    if (k.abgebrochen || zeilen.some((z) => z.stand === "storniert")) stand = "abgebrochen";
    else if (!aktuell) stand = "erledigt";
    else if (aktuell.stand === "wartet") stand = "wartet";
    else {
      const frist = text(aktuell.aufgabe && aktuell.aufgabe.deadline).slice(0, 10);
      stand = frist && tag && frist < tag ? "ueberfaellig" : "laeuft";
    }
    if (aktuell && stand !== "abgebrochen") zaehle(aktuell.funktion_id, stand === "ueberfaellig" ? "ueberfaellig" : stand === "wartet" ? "wartet" : "offen");
    laeufe.push({
      dossier: text(k.id), ablauf: text(k.kontext.folge.modell && k.kontext.folge.modell.id), anlass: text(k.kontext.anlass) || null,
      stand, aktuell: aktuell ? { nr: aktuell.nr, funktion_id: aktuell.funktion_id,
        funktion_bekannt: fn.has(aktuell.funktion_id), titel: aktuell.titel,
        frist: text(aktuell.aufgabe && aktuell.aufgabe.deadline).slice(0, 10) || null } : null,
      schritte: zeilen.map((z) => ({ nr: z.nr, funktion_id: z.funktion_id, stand: z.stand })),
    });
  }
  const ordnung = { ueberfaellig: 0, wartet: 1, laeuft: 2, erledigt: 3, abgebrochen: 4 };
  laeufe.sort((a, b) => ordnung[a.stand] - ordnung[b.stand] || a.dossier.localeCompare(b.dossier));
  return { gelesen: true, laeufe, jeFunktion };
}

// ------------------------------------------------------------
//  4. LA SIMULATION : « UN SIGNAL ARRIVE — QUE SE PASSE-T-IL DANS LA MAISON ? »
// ------------------------------------------------------------

export const SIM_MAX_TIEFE = 6;

/**
 * La cascade qu'un signal déclencherait si chaque proposition était acceptée et chaque étape tenue dans son
 * délai. N'écrit RIEN ; ne lit aucun magasin. Hypothèses (rendues avec le résultat) :
 *  · chaque Ablauf proposé est démarré le jour du signal (ou le jour où l'Ablauf précédent finit) ;
 *  · chaque étape prend exactement son délai en jours ouvrés (RP) ;
 *  · une fonction de `ausfall` ne porte rien sur la période : son étape BLOQUE, la suite de l'Ablauf attend ;
 *  · un cycle n'est jamais rejoué (P5) : il est nommé et la branche s'arrête.
 */
export function simuliereSignal(netz, { signal, am, ausfall = [], tiefe = SIM_MAX_TIEFE } = {}) {
  const start = text(am);
  const typ = text(signal);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(start) || !typ) return { gueltig: false, grund: "signal_oder_datum_fehlt" };
  if (!netz.ablaeufe || !netz.verknuepfungen) {
    return { gueltig: false, grund: "nicht_gelesen", quelle: !netz.ablaeufe ? "ablaeufe" : "verknuepfungen" };
  }
  const ablaeufe = nachId(netz.ablaeufe);
  const regel = (netz.signalRegeln || []).find((r) => r.typ === typ) || null;
  const aus = new Set(liste(ausfall).map(text));
  const zeitlinie = [];
  const blockiert = [];
  const kreise = [];
  const signale = [{ signal: typ, am: start, ebene: 0, regel }];

  const laufe = (sig, tag, ebene, pfad) => {
    if (ebene >= Math.max(1, Number(tiefe) || SIM_MAX_TIEFE)) return;
    for (const id of startetVon(netz, sig)) {
      const a = ablaeufe.get(id);
      if (!a || a.archiviert) continue;
      if (pfad.includes(id)) { kreise.push([...pfad, id]); continue; }
      let d = werktagePlus(tag, 0);
      let gestoppt = false;
      for (const s of a.schritte) {
        const beginn = d;
        if (aus.has(s.funktion_id)) {
          blockiert.push({ ablauf: id, nr: s.nr, funktion_id: s.funktion_id, ab: beginn, ebene });
          zeitlinie.push({ tag: beginn, ablauf: id, nr: s.nr, funktion_id: s.funktion_id, titel: s.titel, stand: "blockiert", ebene });
          gestoppt = true;
          break;
        }
        d = werktagePlus(beginn, s.frist_werktage);
        zeitlinie.push({ tag: beginn, faellig: d, ablauf: id, nr: s.nr, funktion_id: s.funktion_id, titel: s.titel, stand: "geplant", ebene });
      }
      if (gestoppt) continue;
      for (const folge of meldetVon(netz, id)) {
        signale.push({ signal: folge, am: d, ebene: ebene + 1, aus: id });
        laufe(folge, d, ebene + 1, [...pfad, id]);
      }
    }
  };
  laufe(typ, start, 0, []);

  zeitlinie.sort((x, y) => x.tag.localeCompare(y.tag) || x.ebene - y.ebene || x.ablauf.localeCompare(y.ablauf) || x.nr - y.nr);
  const last = {};
  for (const z of zeitlinie) if (z.stand === "geplant") last[z.funktion_id] = (last[z.funktion_id] || 0) + 1;
  const ende = zeitlinie.reduce((m, z) => ((z.faellig || z.tag) > m ? z.faellig || z.tag : m), start);
  return {
    gueltig: true, signal: typ, am: start, regel, zeitlinie, signale, blockiert, kreise, last,
    ende, schreibt: false,
    annahmen: ["vorschlag_angenommen", "frist_eingehalten", "ausfall_ganzer_zeitraum", "kein_kreis_wiederholt"],
  };
}

/**
 * « Que se passe-t-il si cette fonction manque ? » : pour chaque Ablauf actif, l'étape qui bloquerait la
 * première et ce qu'elle retient derrière elle. Lecture seule du réseau ; aucune date n'est nécessaire.
 */
export function ausfallWirkung(netz, funktionId) {
  const fid = text(funktionId);
  if (!netz.ablaeufe) return { gelesen: false, quelle: "ablaeufe", betroffen: [] };
  const betroffen = [];
  for (const a of netz.ablaeufe) {
    if (a.archiviert) continue;
    const i = a.schritte.findIndex((s) => s.funktion_id === fid);
    if (i < 0) continue;
    betroffen.push({ ablauf: a.id, nr: a.schritte[i].nr, dahinter: a.schritte.length - i - 1,
      folgeSignale: netz.verknuepfungen ? meldetVon(netz, a.id) : null });
  }
  const signale = (netz.signalRegeln || []).filter((r) => r.funktion_id === fid).map((r) => r.typ);
  return { gelesen: true, funktion: fid, betroffen, signale };
}

export { istWerktag };
