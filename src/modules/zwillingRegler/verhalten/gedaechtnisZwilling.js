// ============================================================
//  Z1 · F5b (13.12.2026) — VERWALTUNG · DAS GEDÄCHTNIS DES ZWILLINGS (concept ch. 6 : « nachspielen, belegen,
//  rückgängig machen »). Clé zwilling:modul_verhalten_1213. Logique PURE, aucune lecture, AUCUNE écriture.
//
//  VERLAUF — matière : les entrées que l'écran a DÉJÀ lues (`quelle` de VerlaufView, période et masque compris).
//   · NACHSPIELEN : les objets (référence de l'entrée, le même texte que la recherche de l'écran) qui portent au moins
//     3 entrées → leur suite, du premier au dernier geste ; le geste « nachspielen » pose ce texte dans la recherche de
//     l'écran (un filtre, rien n'est écrit) ;
//   · BELEGEN : une entrée sans auteur ni rôle n'est pas belegt → rouge ;
//   · RÜCKGÄNGIG : le journal ne revient sur rien (une Richtigstellung est une entrée de plus). Seule porte existante
//     qui rend un objet effacé : le Papierkorb de la Verwaltung — dit sur la ligne de chaque Löschung, sans promettre
//     que l'objet y est encore (rien n'est lu ici).
//
//  SPEICHER — matière : `lnState` que l'écran tient déjà. Une Woche dont des LN ne sont pas « geprüft » : « Freigeben »
//  effacerait le Beleg avant sa Prüfung (et la Freigabe est endgültig — aucun retour) → orange ; une Woche entièrement
//  geprüft : prête, Status, Namen et Nachweise restent. Aucune action proposée : l'effacement reste le geste de l'écran.
//  Tour 2 (13.12) : AUCUNE porte de restauration n'existe pour une Datei freigegeben (sSet file:… à null ; le Papierkorb
//  serveur ne dépose que les fiches de liste, pas les binaires ; aucun *Wiederherstellen* ne vise state:fileindex) → dit.
// ============================================================
import { nachWoche } from "../../../lib/dates.js";
import { refText, istKorrektur } from "../../../lib/konsequenzen.js";
import { aktionLabel } from "../../verlauf/aktionen.js";
import { werName } from "../../verlauf/wer.js";

const SPUR_AB = 3;
const LOESCHUNG = /(geloescht|gelöscht|entfernt|loeschen|löschen)/i;
const kurzTs = (ts) => { const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(String(ts || "")); return m ? `${m[3]}.${m[2]}. ${m[4]}:${m[5]}` : ""; };
const kurzTag = (ts) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(ts || "")); return m ? `${m[3]}.${m[2]}.` : ""; };
const text = (v) => (v == null ? "" : typeof v === "string" ? v : typeof v === "object" ? String(v.name || v.email || "") : String(v)).trim();
const wer = (e) => werName(text(e && e.akteur)) || text(e && e.akteur);
const kuerzen = (s, n = 70) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

/** Le texte d'objet d'une entrée — celui que la recherche de l'écran retrouve (refText). "" : pas d'objet. */
export function objektText(e) {
  if (!e || e.ref == null || e.ref === "") return "";
  try { return String(refText(e.ref) || "").trim(); } catch { return ""; }
}

/** Le Befund du Verlauf. */
export function verlaufBefund({ eintraege = [], nachspielen = null } = {}) {
  const liste = (Array.isArray(eintraege) ? eintraege : []).filter((e) => e && e.ts);
  const gruppen = new Map();
  const ohneUrheber = [], loeschungen = [];
  let richtig = 0;
  for (const e of liste) {
    const k = istKorrektur(e);
    if (k.korrektur || (e.korrigiertDurch && e.korrigiertDurch.length)) richtig++;
    if (!text(e.akteur) && !text(e.rolle)) ohneUrheber.push(e);
    if (!k.korrektur && LOESCHUNG.test(String(e.aktion || ""))) loeschungen.push(e);
    const o = objektText(e);
    if (o) { if (!gruppen.has(o)) gruppen.set(o, []); gruppen.get(o).push(e); }
  }
  const spuren = [...gruppen.entries()].filter(([, l]) => l.length >= SPUR_AB)
    .map(([o, l]) => ({ o, l: [...l].sort((a, b) => String(a.ts).localeCompare(String(b.ts))) }))
    .sort((a, b) => (b.l.length - a.l.length) || String(b.l[b.l.length - 1].ts).localeCompare(String(a.l[a.l.length - 1].ts)));
  const zeilen = [
    ...ohneUrheber.map((e) => ({ key: `u|${e.id || e.ts}`, tag: kurzTag(e.ts), klein: "ohne Urheber", wer: aktionLabel(e.aktion) || "Eintrag", was: kuerzen(objektText(e)), grund: "Nicht belegt: kein Auftraggeber und keine Rolle im Eintrag", warum: ["Ein Eintrag belegt, wer was wann getan hat — hier fehlt das Wer.", kurzTs(e.ts)].filter(Boolean), ton: "rot" })),
    ...loeschungen.map((e) => ({ key: `l|${e.id || e.ts}`, tag: kurzTag(e.ts), klein: "Löschung", wer: wer(e) || "ohne Urheber", was: kuerzen(objektText(e) || aktionLabel(e.aktion)), grund: "Rückgängig nur über den Papierkorb der Verwaltung, solange der Eintrag dort liegt", warum: [`${aktionLabel(e.aktion)} · ${kurzTs(e.ts)}`, "Der Verlauf selbst macht nichts rückgängig: eine Richtigstellung ist ein Eintrag mehr."], ton: "orange" })),
    ...spuren.map(({ o, l }) => ({ key: `s|${o}`, tag: `${l.length}×`, klein: "Einträge", wer: kuerzen(o, 60), was: `${kurzTag(l[0].ts)} – ${kurzTag(l[l.length - 1].ts)}`, grund: `Zuletzt: ${aktionLabel(l[l.length - 1].aktion)}${wer(l[l.length - 1]) ? ` · ${wer(l[l.length - 1])}` : ""}`, warum: l.slice(-6).map((e) => [kurzTs(e.ts), aktionLabel(e.aktion), wer(e)].filter(Boolean).join(" · ")), ton: "info", objekt: o })),
  ];
  const erste = spuren[0];
  return {
    titel: ohneUrheber.length ? `${ohneUrheber.length} Eintr${ohneUrheber.length === 1 ? "ag" : "äge"} ohne Beleg des Urhebers`
      : spuren.length ? `${spuren.length} Objekt${spuren.length === 1 ? "" : "e"} mit nachspielbarer Spur` : `${loeschungen.length} Löschung${loeschungen.length === 1 ? "" : "en"} im gezeigten Zeitraum`,
    sub: `Aus den ${liste.length} gelesenen Einträgen dieses Zeitraums${richtig ? `, davon ${richtig} richtiggestellt` : ""}. Nachspielen filtert die Liste auf ein Objekt — geschrieben wird nichts.`,
    ruhig: !zeilen.length,
    ruhigText: liste.length ? "Jeder Eintrag des Zeitraums ist belegt, keine Löschung, keine lange Spur" : "Im gezeigten Zeitraum steht kein Eintrag",
    zahlen: [
      { n: spuren.length, text: "Spuren", ton: spuren.length ? "info" : "ok" },
      { n: ohneUrheber.length, text: "ohne Urheber", ton: ohneUrheber.length ? "rot" : "ok" },
      { n: loeschungen.length, text: "Löschungen", ton: loeschungen.length ? "orange" : "ok" },
    ],
    zeilen,
    listeLabel: "Gedächtnis des Zeitraums",
    aktion: erste && typeof nachspielen === "function" ? { text: "Längste Spur nachspielen", anker: "zwilling.verlauf-nachspielen", los: () => nachspielen(erste.o) } : null,
  };
}

/** Le Befund du Speicher (Freigabe der LN-Dateien). `lnState` : { "tag|bloc|jour": { fileId, freigegeben, st } }. */
export function speicherBefund({ lnState = {} } = {}) {
  const wochen = new Map();
  for (const [k, rec] of Object.entries(lnState && typeof lnState === "object" ? lnState : {})) {
    if (!rec || !rec.fileId || rec.freigegeben) continue;
    const tag = String(k).split("|")[0];
    if (!wochen.has(tag)) wochen.set(tag, { tag, alle: 0, offen: 0 });
    const w = wochen.get(tag); w.alle++; if (rec.st !== "geprueft") w.offen++;
  }
  const l = [...wochen.values()].sort((a, b) => (b.offen - a.offen) || nachWoche(a.tag, b.tag));
  const offen = l.filter((w) => w.offen), bereit = l.filter((w) => !w.offen);
  const ungeprueft = offen.reduce((s, w) => s + w.offen, 0);
  const zeilen = [
    ...offen.map((w) => ({ key: `o|${w.tag}`, tag: w.tag, klein: `${w.alle} Datei${w.alle === 1 ? "" : "en"}`, wer: `${w.offen} von ${w.alle} LN ungeprüft`, grund: "Freigeben löscht den Beleg vor der Prüfung — endgültig, ohne Rückweg", warum: ["Die Datei ist der Beleg, gegen den geprüft wird.", "Status, Namen und wer/wann bleiben, die Datei nicht.", "Kein Wiederherstellen: der Papierkorb nimmt Dateien nicht auf, und die App hat für eine freigegebene Datei keine andere Tür zurück."], ton: "orange" })),
    ...bereit.map((w) => ({ key: `b|${w.tag}`, tag: w.tag, klein: `${w.alle} Datei${w.alle === 1 ? "" : "en"}`, wer: "alle LN geprüft", grund: "Bereit: Status, Namen und Nachweise bleiben belegt", ton: "ok" })),
  ];
  return {
    titel: offen.length ? `${ungeprueft} LN-Datei${ungeprueft === 1 ? "" : "en"} noch ungeprüft — erst prüfen, dann freigeben` : `${bereit.length} Woche${bereit.length === 1 ? "" : "n"} bereit zur Freigabe`,
    sub: "Freigeben ist endgültig: die App hat keine Tür zurück — auch der Papierkorb nimmt Dateien nicht auf. Belegt bleibt, wer was wann geprüft hat.",
    ruhig: !zeilen.length,
    ruhigText: "Keine LN-Datei wartet auf Freigabe",
    zahlen: [
      { n: ungeprueft, text: "LN ungeprüft", ton: ungeprueft ? "orange" : "ok" },
      { n: offen.length, text: "Wochen offen", ton: offen.length ? "orange" : "ok" },
      { n: bereit.length, text: "Wochen bereit", ton: "ok" },
    ],
    zeilen,
    listeLabel: "LN-Dateien je Woche",
    aktion: null,
  };
}
