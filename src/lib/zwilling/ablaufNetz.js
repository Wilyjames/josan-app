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

import { NETZ_QUELLEN, KNOTEN, KANTE, VERKNUEPFUNG_ARTEN, netzBauen as netzBauenKern } from "./netzBasis.js";   // ADAPT-JUMEAU-2 lot 4 : le noyau reste sans import ; la porte du jumeau est ici
import { katalogKette } from "./katalog.js"; import { istProfilTraeger, jumeauNetzErgaenzen, jumeauAn } from "./katalogTor.js";   // M9 (01.12) : étape 3, la chaîne exécutante d'un Ablauf (lecture seule)

export { NETZ_QUELLEN, KNOTEN, KANTE, VERKNUEPFUNG_ARTEN };

/**
 * ADAPT-JUMEAU-2 lot 4 — le réseau que lit le jumeau (Was wäre, Funktion einstellen, Verteilung, contrôle, simulation).
 * Clé concept:jumeau_ablaeufe_1216 AUS (défaut) : le noyau tel quel, à l'octet. AN : le noyau sur les sources complétées par
 * la porte (katalogTor.jumeauNetzErgaenzen : Abläufe du nouveau catalogue, porteur = profil ; signaux SIGNALE sous leur clé),
 * et chaque pas porté par un profil garde `profil` et `frist_gemessen` (sans Frist : « nicht gemessen », jamais 0 affiché).
 * `an` (option, pour le banc) : porte `(clé) => bool` ou carte `{ clé: "an" }` ; absent → la carte read_from.
 */
export function netzBauen(quellen = {}, { an = undefined, ...opt } = {}) {
  const tor = an === undefined ? [] : [an];
  if (!jumeauAn(...tor)) return netzBauenKern(quellen, opt);
  const q = jumeauNetzErgaenzen(quellen, ...tor);
  const n = netzBauenKern(q, opt);
  if (q === quellen || !n.ablaeufe) return n;
  const extra = new Map(liste(q.ablaeufe).filter((a) => liste(a.schritte).some((s) => istProfilTraeger(s.funktion_id))).map((a) => [a.id, a]));
  return Object.freeze({ ...n, ablaeufe: n.ablaeufe.map((a) => (extra.has(a.id) ? { ...a, schritte: a.schritte.map((s, i) => {
    const o = liste(extra.get(a.id).schritte)[i] || {};
    return istProfilTraeger(s.funktion_id) ? { ...s, profil: text(o.profil), frist_gemessen: o.frist_gemessen !== false } : s;
  }) } : a)) });
}

const text = (v) => (v == null ? "" : String(v).trim());
const liste = (v) => (Array.isArray(v) ? v.filter(Boolean) : []);
const istObjekt = (v) => !!v && typeof v === "object" && !Array.isArray(v);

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
      if (!aktivFn(s.funktion_id) && !istProfilTraeger(s.funktion_id)) out.push(befund("schritt_funktion_fehlt", { ablauf: a.id, nr: s.nr, funktion: s.funktion_id }));
  }
  if (netz.funktionen && netz.signalRegeln) {
    for (const r of netz.signalRegeln) {
      if (!r.funktion_id || (!aktivFn(r.funktion_id) && !istProfilTraeger(r.funktion_id))) { out.push(befund("signal_funktion_fehlt", { signal: r.typ, funktion: r.funktion_id })); continue; }
      if (!r.aufgabe && !istProfilTraeger(r.funktion_id)) { out.push(befund("signal_ohne_aufgabe", { signal: r.typ, funktion: r.funktion_id })); continue; }
      if (netz.aufgaben && !istProfilTraeger(r.funktion_id) && !netz.aufgaben.some((a) => !a.archiviert && a.funktion_id === r.funktion_id && a.titel === r.aufgabe))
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
export function simuliereSignal(netz, { signal, am, ausfall = [], tiefe = SIM_MAX_TIEFE, maxZeilen = Infinity,
  dauer = null, verfuegbar = null, unter = false, folgeBlockiert = false, kapazitaet = null } = {}) {   // M9 (03.12) W-2 R4 : `maxZeilen` (défaut : sans plafond, comme hier) — la cascade s'arrête net au plafond, `gekappt` le dit
  // M10 (04.12) lot T9 « Was wäre komplett » (clé client zwilling:was_waere_komplett_1204 ; seuls ses appelants passent ces options) :
  //  · `dauer(schritt, ablaufId)` → jours ouvrés de l'étape (absente : son délai, comme hier) ;
  //  · `verfuegbar(funktionId, beginn, faellig)` → { ab, grund?, vertreten? } : `ab` = le jour où l'étape peut commencer (plus tard :
  //    elle attend, `blockiert` le dit avec `bis`) ; `ab` null : bloquée pour de bon (la suite de l'Ablauf attend, aucune fin) ;
  //  · `unter` : une étape ouverte démarre ses sous-Abläufe (lien « startet » depuis `schritt:<ablauf>#<nr>`) ; elle finit avec eux ;
  //  · `folgeBlockiert` : les étapes derrière une étape bloquée sont listées (stand « wartet ») ;
  //  · `kapazitaet` { funktionId: n } : au plus n débuts d'étape par jour ouvré et par fonction ; au-delà, l'étape attend (file).
  //  Toutes absentes : le calcul d'hier, à l'octet (mêmes lignes, mêmes champs, même ordre).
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
  const max = Number.isFinite(Number(maxZeilen)) && Number(maxZeilen) >= 0 ? Math.floor(Number(maxZeilen)) : Infinity;
  let gekappt = false;
  const maxTiefe = Math.max(1, Number(tiefe) || SIM_MAX_TIEFE);
  const frist = typeof dauer === "function" ? (s, id) => Math.max(0, Math.floor(Number(dauer(s, id)) || 0)) : (s) => s.frist_werktage;
  const kap = istObjekt(kapazitaet) ? kapazitaet : null;
  const belegt = new Map();
  const platz = (fid, tag) => {   // T9 : la file d'une fonction plafonnée (jamais appelée sans `kapazitaet`)
    const n = Math.floor(Number(kap[fid]));
    if (!Number.isFinite(n) || n < 1) return tag;
    let t = tag;
    for (let i = 0; i < 400 && (belegt.get(`${fid}|${t}`) || 0) >= n; i += 1) t = werktagePlus(t, 1);
    belegt.set(`${fid}|${t}`, (belegt.get(`${fid}|${t}`) || 0) + 1);
    return t;
  };
  const dahinter = (a, i, id, beginn, ebene, nr) => {   // T9 : les étapes qui attendent une étape bloquée
    if (!folgeBlockiert) return;
    for (const s of a.schritte.slice(i + 1)) {
      if (zeitlinie.length >= max) { gekappt = true; return; }
      zeitlinie.push({ tag: beginn, ablauf: id, nr: s.nr, funktion_id: s.funktion_id, titel: s.titel, stand: "wartet", wartetAuf: nr, ebene });
    }
  };

  // Un Ablauf démarré le jour `tag` : ses étapes, puis (s'il finit) les signaux de sa fin. → le jour de fin, ou null (bloqué, plafond).
  const ablaufLaufen = (id, a, tag, ebene, pfad) => {
    let d = werktagePlus(tag, 0);
    for (let i = 0; i < a.schritte.length; i += 1) {
      const s = a.schritte[i];
      if (zeitlinie.length >= max) { gekappt = true; return null; }
      let beginn = d;
      if (aus.has(s.funktion_id)) {
        blockiert.push({ ablauf: id, nr: s.nr, funktion_id: s.funktion_id, ab: beginn, ebene });
        zeitlinie.push({ tag: beginn, ablauf: id, nr: s.nr, funktion_id: s.funktion_id, titel: s.titel, stand: "blockiert", ebene });
        dahinter(a, i, id, beginn, ebene, s.nr);
        return null;
      }
      let vertreten = false; let wartete = false;
      if (typeof verfuegbar === "function") {
        const v = verfuegbar(s.funktion_id, beginn, werktagePlus(beginn, frist(s, id))) || {};
        const ab = text(v.ab);
        if (!ab) {
          blockiert.push({ ablauf: id, nr: s.nr, funktion_id: s.funktion_id, ab: beginn, ebene, bis: null, grund: text(v.grund) || "unbesetzt" });
          zeitlinie.push({ tag: beginn, ablauf: id, nr: s.nr, funktion_id: s.funktion_id, titel: s.titel, stand: "blockiert", grund: text(v.grund) || "unbesetzt", ebene });
          dahinter(a, i, id, beginn, ebene, s.nr);
          return null;
        }
        if (ab > beginn) { blockiert.push({ ablauf: id, nr: s.nr, funktion_id: s.funktion_id, ab: beginn, ebene, bis: ab, grund: text(v.grund) || "ausfall" }); beginn = ab; wartete = true; }
        vertreten = v.vertreten === true;
      }
      if (kap) beginn = platz(s.funktion_id, beginn);
      d = werktagePlus(beginn, frist(s, id));
      const zeile = { tag: beginn, faellig: d, ablauf: id, nr: s.nr, funktion_id: s.funktion_id, titel: s.titel, stand: "geplant", ebene };
      if (vertreten) zeile.vertreten = true;
      if (wartete) zeile.wartetBis = beginn;
      zeitlinie.push(zeile);
      if (unter) {   // T9 : l'étape EST un ou des sous-Abläufe ; elle finit quand ils ont fini
        const subs = startetVon(netz, `schritt:${id}#${s.nr}`);
        if (subs.length) zeile.unter = [];
        for (const b of subs) {
          const sa = ablaeufe.get(b);
          if (!sa || sa.archiviert) continue;
          if (b === id || pfad.includes(b)) { kreise.push([...pfad, id, b]); continue; }
          if (ebene + 1 >= maxTiefe) continue;
          zeile.unter.push(b);
          signale.push({ signal: `schritt:${id}#${s.nr}`, am: beginn, ebene: ebene + 1, aus: id });
          const e = ablaufLaufen(b, sa, beginn, ebene + 1, [...pfad, id]);
          if (gekappt) return null;
          if (e === null) {   // le sous-Ablauf est bloqué : l'étape l'attend, la suite aussi
            zeile.stand = "wartet"; zeile.wartetAufUnter = b; delete zeile.faellig;
            dahinter(a, i, id, beginn, ebene, s.nr);
            return null;
          }
          if (e > d) d = e;
        }
        if (zeile.faellig !== d) zeile.faellig = d;
      }
    }
    for (const folge of meldetVon(netz, id)) {
      signale.push({ signal: folge, am: d, ebene: ebene + 1, aus: id });
      laufe(folge, d, ebene + 1, [...pfad, id]);
    }
    return d;
  };
  const laufe = (sig, tag, ebene, pfad) => {
    if (ebene >= maxTiefe) return;
    for (const id of startetVon(netz, sig)) {
      if (gekappt) return;
      const a = ablaeufe.get(id);
      if (!a || a.archiviert) continue;
      if (pfad.includes(id)) { kreise.push([...pfad, id]); continue; }
      ablaufLaufen(id, a, tag, ebene, pfad);
      if (gekappt) return;
    }
  };
  laufe(typ, start, 0, []);

  zeitlinie.sort((x, y) => x.tag.localeCompare(y.tag) || x.ebene - y.ebene || x.ablauf.localeCompare(y.ablauf) || x.nr - y.nr);
  const last = {};
  for (const z of zeitlinie) if (z.stand === "geplant") last[z.funktion_id] = (last[z.funktion_id] || 0) + 1;
  const ende = zeitlinie.reduce((m, z) => ((z.faellig || z.tag) > m ? z.faellig || z.tag : m), start);
  return {
    gueltig: true, signal: typ, am: start, regel, zeitlinie, signale, blockiert, kreise, last,
    ende, schreibt: false, ...(gekappt ? { gekappt: true } : {}),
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

// M9 (01.12) : étape 3 (catalogue unifié, Q-F) — pour un Ablauf, la chaîne du code qui l'EXÉCUTE. Lecture seule.
// Un lien « ergaenzt » déclaré dans le réseau l'emporte ; sinon le catalogue (katalog.js) répond. Quand le réseau a lu
// ses chaînes, `bekannt` dit lesquelles il connaît ; sans lecture, `bekannt` vaut null (« nicht gelesen »), jamais [].
export function ausfuehrendeKette(netz, ablaufId) {
  const id = text(ablaufId);
  const deklariert = liste(netz && netz.verknuepfungen).filter((v) => v.art === KANTE.ERGAENZT && v.von === id).map((v) => v.nach);
  const kat = katalogKette(id);
  const ketten = deklariert.length ? deklariert : kat.ketten;
  const quelle = deklariert.length ? "verknuepfung" : kat.ketten ? "katalog" : null;
  const codes = netz && Array.isArray(netz.ketten) ? new Set(netz.ketten.map((k) => k.code)) : null;
  return { ablauf: id, ketten, quelle, motiv: ketten ? null : kat.motiv,
    bekannt: codes && ketten ? ketten.filter((k) => codes.has(k)) : null };
}
