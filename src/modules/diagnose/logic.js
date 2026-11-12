// ============================================================
//  Diagnose — logique PURE (CORRECTION 3, Cockpit Santé de l'app).
//  Alimente l'écran « System-Health / Diagnose » (nur Administrator) :
//    (b) Zusammenfassung der Bereichs-Warnungen (Belege/Dok/LN/Bestätigung),
//    (c) Speicher/Quota (Größe, app_state-Einträge, „nahe Limit“),
//    (e) Zusammenfassung des Fehler-Journals.
//  Aucune I/O, aucune dépendance React → testable sans DOM.
// ============================================================

// Niveaux d'état (feux tricolores) — worst-wins pour l'agrégat global.
export const STUFE = { OK: "ok", WARN: "warn", KRITISCH: "kritisch" };
const RANG = { ok: 0, warn: 1, kritisch: 2 };

/** Pire des niveaux (agrégat global des cartes). */
export function schlimmsteStufe(stufen) {
  let s = STUFE.OK;
  for (const x of stufen || []) if ((RANG[x] || 0) > (RANG[s] || 0)) s = x;
  return s;
}

// Limite pragmatique du stockage navigateur (localStorage ≈ 5 Mo / origine).
export const SPEICHER_LIMIT = 5 * 1024 * 1024;
// Préfixes considérés comme « app_state » (miroir front du KV app_state).
const APP_STATE_RE = /^(state:|app:|plan:|v2:)/i;

/** Taille (octets) d'une valeur déjà sérialisée en chaîne. */
function bytes(str) {
  const s = String(str == null ? "" : str);
  // Approx UTF-8 : la plupart des clés/valeurs sont ASCII ; borne suffisante.
  return s.length;
}

/** Statistiques mémoire à partir d'un snapshot { clé: valeurSérialisée }.
 *  Renvoie octets totaux, nb d'entrées, nb d'entrées app_state, % du limit
 *  et le niveau (ok < 70 % ≤ warn < 90 % ≤ kritisch). */
export function speicherStatistik(snapshot, { limit = SPEICHER_LIMIT } = {}) {
  const eintraege = snapshot ? Object.keys(snapshot) : [];
  let total = 0;
  let appState = 0;
  for (const k of eintraege) {
    total += bytes(k) + bytes(snapshot[k]);
    if (APP_STATE_RE.test(k)) appState += 1;
  }
  const prozent = limit > 0 ? Math.min(100, Math.round((total / limit) * 100)) : 0;
  const stufe = prozent >= 90 ? STUFE.KRITISCH : prozent >= 70 ? STUFE.WARN : STUFE.OK;
  return { bytes: total, eintraege: eintraege.length, appStateEintraege: appState, limit, prozent, stufe };
}

/** Normalise les compteurs renvoyés par l'agrégat Supabase administrateur. */
export function supabaseSpeicherStatistik(raw = {}) {
  const zahl = (wert) => {
    const n = Number(wert);
    return Number.isFinite(n) && n >= 0 ? n : 0;
  };
  return {
    appStateEintraege: zahl(raw.appStateEintraege),
    appStateBytes: zahl(raw.appStateBytes),
    dateien: zahl(raw.dateien),
    dateiBytes: zahl(raw.dateiBytes),
    dateiindexEintraege: zahl(raw.dateiindexEintraege),
    storageObjekte: zahl(raw.storageObjekte),
    storageBytes: zahl(raw.storageBytes),
    dokumentBytes: zahl(raw.dokumentBytes),
    datenbankBytes: zahl(raw.datenbankBytes),
  };
}

/** Octets → libellé lisible (KB/MB). */
export function fmtBytes(b) {
  const n = Number(b) || 0;
  if (Math.round(n / 1024) >= 1024) return (n / 1048576).toFixed(1) + " MB";   // 11.11.2026 : 1 048 575 o s'écrivait « 1024 KB »
  if (n >= 1024) return Math.round(n / 1024) + " KB";
  return n + " B";
}

/** (b) Cartes d'anomalies des Bereiche à partir des compteurs déjà calculés
 *  ailleurs (mêmes sources que le coin todo / cockpit Teamleiter).
 *  Chaque anomalie ouverte → warn ; on n'invente aucun seuil au-delà. */
export function anomalienKarten({ belegeFehlen = 0, dokAblauf = 0, dokAbgelaufen = 0, lnOffen = 0, schichtUnbestaetigt = 0, antraegeOffen = 0 } = {}) {
  const karte = (key, label, anzahl, kritisch = false) => ({
    key, label, anzahl,
    stufe: anzahl <= 0 ? STUFE.OK : (kritisch ? STUFE.KRITISCH : STUFE.WARN),
  });
  return [
    karte("belege", "Fehlende Belege (Kraftstoff)", belegeFehlen),
    karte("dokumente", "Dokumente/Scheine laufen ab", dokAblauf),
    karte("dokAbgelaufen", "Abgelaufene Dokumente", dokAbgelaufen, true),
    karte("ln", "Leistungsnachweise offen", lnOffen),
    karte("bestaetigung", "Schichten nicht bestätigt", schichtUnbestaetigt),
    karte("antraege", "Anträge offen", antraegeOffen),
  ];
}

/** Somme des anomalies ouvertes (badge global de la carte Warnungen). */
export function anomalienGesamt(karten) {
  return (karten || []).reduce((s, k) => s + (k.anzahl > 0 ? k.anzahl : 0), 0);
}

// ============================================================
//  TEST 12 · DÉFAUT n°172 — LE COMPTE NE DISAIT PAS CE QUI FAISAIT LE ROUGE.
//
//  Mesuré à l'écran le 16.08, dans le MÊME encadré :
//      🔴 « Kritische Punkte vorhanden »
//         « 0 Fehler · 7 Warnungen · Speicher 7% »
//
//  Zéro erreur, sept avertissements — et pourtant rouge. Les deux lignes
//  sont vraies séparément et se contredisent ensemble : le rouge vient d'UNE
//  anomalie classée KRITISCH (« Abgelaufene Dokumente », 1), et la ligne du
//  dessous la range parmi les « Warnungen ». Le lecteur ne peut pas savoir
//  laquelle des sept l'a déclenché — ni qu'il y en a une de nature
//  différente.
//
//  CAUSE, famille (ii) — une valeur que personne ne lit : le `stufe` de
//  chaque carte existe, il décide de la COULEUR, et le COMPTE l'ignore.
//
//  On sépare donc le compte par niveau. Le rouge et sa phrase disent enfin
//  la même chose, et l'on sait quoi aller regarder.
// ============================================================

/** Anomalies ouvertes, comptées PAR NIVEAU. `kritisch + warn === gesamt`. */
export function anomalienNachStufe(karten) {
  const offen = (karten || []).filter((k) => k && k.anzahl > 0);
  const summe = (s) => offen.filter((k) => k.stufe === s).reduce((n, k) => n + k.anzahl, 0);
  const kritisch = summe(STUFE.KRITISCH);
  const warn = summe(STUFE.WARN);
  return { kritisch, warn, gesamt: kritisch + warn };
}

/** (e) Résumé du journal d'erreurs : totaux, par catégorie, dernier horodatage. */
export function fehlerZusammenfassung(entries) {
  const list = entries || [];
  const nachKategorie = {};
  let fehler = 0;
  let warnungen = 0;
  let letzterTs = null;
  for (const e of list) {
    if (e.typ === "warnung") warnungen += 1; else fehler += 1;
    const kat = e.kategorie || "sonstige";
    nachKategorie[kat] = (nachKategorie[kat] || 0) + 1;
    if (!letzterTs || (e.ts && e.ts > letzterTs)) letzterTs = e.ts || letzterTs;
  }
  const stufe = fehler > 0 ? STUFE.KRITISCH : warnungen > 0 ? STUFE.WARN : STUFE.OK;
  return { gesamt: list.length, fehler, warnungen, nachKategorie, letzterTs, stufe };
}

/** Y a-t-il une alerte mémoire seedée dans le journal (démo / wächter) ? */
export function hatSpeicherWarnung(entries) {
  return (entries || []).some((e) => e.kategorie === "speicher");
}

/** (d) État synchro/temps réel — dérive un niveau lisible du mode courant. */
//
//  10.10.2026 · Wortlaut 531 — LA CARTE « Synchronisation / Echtzeit » NE
//  LISAIT PAS LE CANAL. Elle disait le mode et la source, jamais si le temps
//  réel vivait : un canal refusé et un canal vivant donnaient la même carte
//  verte. `kanal` est l'état que `lib/kanalstatus.js` tient depuis le n°342
//  ({ status, seit, wiederholungen }) ; sans lui (démo, mode local, bancs
//  d'avant), la carte rend exactement ce qu'elle rendait.
export function synchroStatus({ mode = "lokal", demo = false, backend = "kv", letzteMessung = null, kanal } = {}) {
  // La démo est un banc de recette : jamais « kritisch », mais signalée.
  let stufe = demo ? STUFE.WARN : STUFE.OK;
  const aus = {
    mode, demo, backend, letzteMessung, stufe,
    modeLabel: demo ? "Demo (Bench)" : mode === "team" ? "Team-Modus" : "Lokal",
    backendLabel: backend === "tables" ? "Tabellen (v2)"
      : backend === "dual" ? "KV + Tabellen (Doppelschreiben)" : "KV (app_state)",
  };
  if (kanal === undefined || demo || mode !== "team") return aus;
  const st = kanal && kanal.status;
  const vivant = st === "SUBSCRIBED";
  // Un canal pas encore annoncé n'est pas un canal mort : l'app démarre.
  const unterbrochen = !!st && !vivant;
  if (unterbrochen) stufe = STUFE.WARN;
  return {
    ...aus, stufe,
    kanalStatus: st || null,
    kanalLabel: vivant ? "verbunden" : unterbrochen ? "unterbrochen" : "noch nicht verbunden",
    kanalSeit: (kanal && kanal.seit) || null,
    kanalVersuche: (kanal && kanal.wiederholungen) || 0,
    // Ce qui porte les données quand le canal ne les porte pas (App.jsx).
    abgleichLabel: vivant ? "nicht nötig (Echtzeit)" : "alle 20 s, nur geänderte Einträge",
  };
}

// ============================================================
//  04.09.2026, ronde ABC — LES TROIS LECTURES SANS APPELANT (liste A, point 6).
//
//  Trois organes de la maison SAVENT dire ce qui ne va pas, et aucun ecran ne
//  les interrogeait : `lib/sentinelle.js` (le journal des constats, dont la
//  divergence au centime sur la paie), `lib/fileindex.js` (l'invariant du R21 :
//  aucune ligne sans fichier, aucun fichier sans ligne) et la file d'attente
//  de `lib/storage.js` (ce qui n'est pas parti, ce qui attend une confirmation,
//  ce qui a ete jete au Papierkorb). Ce sont des LECTURES : elles ne corrigent
//  rien, elles ne suppriment rien, elles n'ecrivent rien — le temoin n'est pas
//  un acteur (sentinelle.js, en-tete). D'ou : aucune garde de role au-dela de
//  l'ecran lui-meme (Diagnose = master), aucune ligne de Verlauf, aucune cloche.
//  Ce qui suit est la part PURE de ces trois lectures, testable sans DOM.
// ============================================================

/** Les constats de la Sentinelle, ranges par nature, le plus recent d'abord.
 *  `lohn_cent` (la divergence au centime sur la paie) est le seul qui compte
 *  comme CRITIQUE : c'est de l'argent qui ne se recolle pas. `alle_gesperrt`
 *  (plus personne de planifiable) est un avertissement — un etat d'exploitation
 *  peut le produire ; `schreiben_beim_laden` en est un aussi (famille i). */
export const KONSTAT_STUFE = { lohn_cent: STUFE.KRITISCH, alle_gesperrt: STUFE.WARN, schreiben_beim_laden: STUFE.WARN };

export function konstateUebersicht(konstate) {
  const liste = (Array.isArray(konstate) ? konstate : []).filter((k) => k && k.art);
  const nachArt = {};
  for (const k of liste) nachArt[k.art] = (nachArt[k.art] || 0) + 1;
  const neueste = liste.slice().sort((a, b) => String(b.am || "").localeCompare(String(a.am || "")));
  const stufe = schlimmsteStufe(liste.map((k) => KONSTAT_STUFE[k.art] || STUFE.WARN));
  // La somme des ecarts de paie — le chiffre que le propriétaire demande en premier.
  const centSumme = Math.round(liste.filter((k) => k.art === "lohn_cent")
    .reduce((s, k) => s + Math.abs(+k.diff || 0), 0) * 100) / 100;
  return { gesamt: liste.length, nachArt, neueste, stufe, centSumme,
    lohnCent: liste.filter((k) => k.art === "lohn_cent").length };
}

/** L'AUTRE SENS de l'invariant R21, mesurable depuis un ecran : un binaire
 *  `file:<id>` que PLUS AUCUN magasin ne nomme. `schnappschuss` = { cle → JSON
 *  brut } (celui que la Diagnose prend deja pour le Speicher). On ne regarde
 *  ni le blob lui-meme, ni l'index — sinon tout id serait « revendique » par
 *  la ligne qui le porte. Aucune suppression : un orphelin se CONSTATE
 *  (fileindex.js `verwaisteDateien`), il se purge sur decision. */
export function verwaisteAusSchnappschuss(indexIds, schnappschuss) {
  const ids = [...new Set((indexIds || []).map((x) => String(x || "")).filter(Boolean))];
  const texte = Object.entries(schnappschuss || {})
    .filter(([k]) => !String(k).startsWith("file:") && !String(k).endsWith("state:fileindex"))
    .map(([, v]) => String(v == null ? "" : v));
  const verwaist = ids.filter((id) => !texte.some((t) => t.includes(id)));
  return { alle: ids.length, verwaist,
    text: verwaist.length ? `${verwaist.length} verwaiste Datei(en)` : "keine verwaisten Dateien",
    stufe: verwaist.length ? STUFE.WARN : STUFE.OK };
}

/** L'etat de la file d'attente, dit en une carte. `wartend` = ce qui attend
 *  d'etre envoye, `fremd` = ce qui appartient a un AUTRE compte (garé, jamais
 *  envoye), `verworfen` = le Papierkorb de la file. Ce qui attend une
 *  CONFIRMATION (`wartetAufBestaetigung`) ne repart pas tout seul : c'est le
 *  seul etat qui merite le rouge, parce qu'il attend quelqu'un. */
export function warteschlangeUebersicht({ wartend = [], fremd = [], verworfen = [] } = {}) {
  const w = Array.isArray(wartend) ? wartend : [];
  const bestaetigung = w.filter((e) => e && e.wartetAufBestaetigung);
  const nurSpeicher = w.filter((e) => e && e.nurImSpeicher);
  const fremdAnzahl = (Array.isArray(fremd) ? fremd : []).reduce((s, f) => s + (+(f && f.anzahl) || 0), 0);
  const stufe = bestaetigung.length ? STUFE.KRITISCH
    : (w.length || nurSpeicher.length) ? STUFE.WARN : STUFE.OK;
  return { wartend: w.length, bestaetigung: bestaetigung.length, nurImSpeicher: nurSpeicher.length,
    fremdKonten: (Array.isArray(fremd) ? fremd : []).length, fremdAnzahl,
    verworfen: (Array.isArray(verworfen) ? verworfen : []).length, stufe,
    text: w.length ? `${w.length} Schreibung(en) warten` : "Warteschlange leer" };
}
