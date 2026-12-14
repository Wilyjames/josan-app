// ============================================================
//  Z1 · F5b (13.12.2026) — KOMMUNIKATION & SMART · DIE GESUNDHEIT DES ZWILLINGS (concept ch. 6 : « Frische der
//  Messungen, Fehler, Vorhersage gegen Ist »). Clé zwilling:modul_verhalten_1213. Logique PURE, aucune lecture.
//
//  Matière : ce que l'écran Diagnose a DÉJÀ mesuré — les douze auto-contrôles (`diagnose()` : befunde + nichtGeprueft),
//  le journal des erreurs du navigateur (getFehler), l'état du canal temps réel (synchroStatus) et la statistique du
//  serveur. Rien n'est relu ici.
//   · FRISCHE DER MESSUNGEN : un contrôle dont la source n'a pas été lue est « nicht gemessen » (jamais vert) ; le
//     canal interrompu et la statistique du serveur tombée le sont aussi ;
//   · FEHLER : les erreurs des dernières 24 h, regroupées par message (une même panne n'est dite qu'une fois) ;
//   · VORHERSAGE GEGEN IST : l'app ne garde aucune prévision passée à laquelle comparer l'Ist → dit « nicht gemessen »,
//     jamais un écart inventé. Tour 2 (13.12) : les Vorhersagen se figent désormais par semaine (vorhersageZwilling.js,
//     second panneau) ; `vorhersage` = { verglichen, mittel } de ce panneau — sans semaine comparée, la phrase d'hier.
// ============================================================
const TAG_MS = 24 * 3600 * 1000;
const kurzTs = (ts) => { const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(String(ts || "")); return m ? `${m[3]}.${m[2]}. ${m[4]}:${m[5]}` : ""; };
const kuerzen = (s, n = 72) => { const t = String(s || "").replace(/\s+/g, " ").trim(); return t.length > n ? `${t.slice(0, n - 1)}…` : t; };
export const VORHERSAGE_SATZ = "Vorhersage gegen Ist: nicht gemessen — noch keine abgeschlossene Woche mit festgehaltener Vorhersage, gegen die das Ist gelegt werden kann.";

/** Le Befund de la Diagnose. `jetzt` : ms ou Date. */
export function diagnoseBefund({ pruefung = null, fehler = [], sync = null, serverSpeicher = null, jetzt = Date.now(), vorhersage = null } = {}) {
  const vh = vorhersage && vorhersage.verglichen > 0 ? vorhersage : null;
  const vSatz = vh ? `Vorhersage gegen Ist: ${vh.verglichen} ${vh.verglichen === 1 ? "Woche" : "Wochen"} gemessen, im Mittel ${vh.mittel} Abweichung (siehe unten).` : VORHERSAGE_SATZ;
  const j = jetzt instanceof Date ? jetzt.getTime() : Number(jetzt);
  const befunde = pruefung && Array.isArray(pruefung.befunde) ? pruefung.befunde : [];
  const ungeprueft = pruefung && Array.isArray(pruefung.nichtGeprueft) ? pruefung.nichtGeprueft : null;
  const zeilen = [];
  // Fehler (24 h), regroupées
  const frisch = (Array.isArray(fehler) ? fehler : []).filter((e) => e && e.typ !== "warnung" && Number.isFinite(Date.parse(e.ts)) && j - Date.parse(e.ts) <= TAG_MS);
  const gruppen = new Map();
  for (const e of frisch) {
    const k = `${e.kategorie || "sonstige"}|${kuerzen(e.message, 120)}`;
    const g = gruppen.get(k) || { n: 0, e, letzte: e.ts };
    g.n++; if (String(e.ts) > String(g.letzte)) g.letzte = e.ts;
    gruppen.set(k, g);
  }
  for (const [k, g] of [...gruppen.entries()].sort((a, b) => (b[1].n - a[1].n) || String(b[1].letzte).localeCompare(String(a[1].letzte)))) {
    zeilen.push({ key: `f|${k}`, tag: `${g.n}×`, klein: "Fehler", wer: kuerzen(g.e.message) || "Fehler ohne Text", was: g.e.kategorie || "", grund: `zuletzt ${kurzTs(g.letzte)}`, warum: [g.e.quelle ? `Quelle: ${kuerzen(g.e.quelle, 60)}` : "", "Aus dem Fehler-Journal dieses Geräts (letzte 24 Stunden)."].filter(Boolean), ton: "rot" });
  }
  // Frische
  const nichtGemessen = [];
  if (ungeprueft === null) nichtGemessen.push({ name: "Auto-Prüfung", grund: "Die zwölf Kontrollen liegen nicht vor" });
  else for (const n of ungeprueft) nichtGemessen.push({ name: String(n), grund: "Quelle in diesem Durchlauf nicht gelesen — nichts wird angenommen" });
  if (serverSpeicher && serverSpeicher.status === "fehler") nichtGemessen.push({ name: "Server-Speicher", grund: "Statistik des Servers nicht gelesen" });
  if (sync && sync.kanalStatus && sync.kanalStatus !== "SUBSCRIBED") nichtGemessen.push({ name: "Echtzeit-Kanal", grund: `unterbrochen${sync.kanalSeit ? ` seit ${kurzTs(sync.kanalSeit)}` : ""} — Abgleich ${sync.abgleichLabel || "alle 20 s"}` });
  for (const x of nichtGemessen) zeilen.push({ key: `n|${x.name}`, tag: "—", klein: "nicht gemessen", wer: x.name, grund: x.grund, ton: "orange" });
  const gemessen = befunde.length;
  const gesamt = gemessen + (ungeprueft ? ungeprueft.length : 0);
  const titel = gruppen.size ? `${frisch.length} Fehler in 24 Stunden${nichtGemessen.length ? `, ${nichtGemessen.length} Messung${nichtGemessen.length === 1 ? "" : "en"} nicht frisch` : ""}`
    : `${nichtGemessen.length} Messung${nichtGemessen.length === 1 ? "" : "en"} nicht frisch`;
  return {
    titel,
    sub: `${gemessen} von ${gesamt || "—"} Kontrollen gemessen. ${vSatz}`,
    ruhig: !zeilen.length,
    ruhigText: "Alle Messungen frisch, kein Fehler in 24 Stunden",
    ruhigSub: vSatz,
    zahlen: [
      { n: `${gemessen}/${gesamt || "—"}`, text: "Kontrollen gemessen", ton: nichtGemessen.length ? "orange" : "ok" },
      { n: frisch.length, text: "Fehler 24 Std.", ton: frisch.length ? "rot" : "ok" },
      vh ? { n: vh.mittel, text: "Abweichung Vorhersage", ton: "info" } : { n: "—", text: "Vorhersage nicht gemessen", ton: "info" },
    ],
    zeilen,
    listeLabel: "Gesundheit des Zwillings",
    aktion: null,
  };
}
