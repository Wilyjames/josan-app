// ============================================================
//  Z1 · F5b (13.12.2026) — LEITUNG · BERICHTE ET COCKPIT (concept ch. 6). Clé zwilling:modul_verhalten_1213.
//  Logique PURE, aucune lecture, aucune écriture.
//
//  BERICHTE — « Kritische Berichte mit ihrer Ursachenkette » (la seconde moitié, le Tagesbericht vorbelegt, vit dans
//  le module Tagesbericht et n'est PAS faite ici). Matière : `ko.berichte` et `ko.todos` que l'écran tient déjà.
//   · KRITISCH : un rapport ouvert (ni erledigt ni archiviert) auquel est rattachée une Aufgabe (refTabelle
//     « berichte ») qui est kritisch, blockiert ou überfällig → la chaîne : Bericht → Aufgabe → ce qui la bloque
//     (Priorität, Status, Frist) → wer sie trägt ;
//   · UNGELESEN : un rapport « neu » depuis plus de 3 jours → orange (il attend sa première lecture).
//   Le geste : ouvrir le rapport dans son lecteur (le geste d'hier de l'écran).
//
//  GFCOCKPIT — « Die Kette der Stunde und ihre Ausnahmen ». Matière : la semaine du plan et `lnState` que le cockpit
//  reçoit déjà, la file (entscheidungenFuer, même monde que le Kompass). La mesure est celle de la Stundenkette
//  (wocheMessen / ketteSumme / bedingungenMessen, réutilisées telles quelles) sur les jours échus :
//   · la chaîne Beauftragt → … → Bilanz, sa lücke et son goulot ; un maillon non mesuré est dit « nicht gemessen » ;
//   · les AUSNAHMEN : chaque perte d'un chantier à un maillon, puis chaque condition de la file qui bloque des heures.
// ============================================================
import { gliedKlar } from "../leitstand/lageKlar1223.js";
import { tageText } from "../../../lib/einFenster1222.js"; import { DROLE_LABEL } from "../../../lib/roles.js"; import { vorhersageZahl } from "../../../lib/hotfixChiffresZwilling1215.js";
import { ketteSumme, wocheMessen, bedingungenMessen, BEDINGUNGEN, GLIEDER } from "../stundenKette.js";
import { istUeberfaellig, massgeblicheFrist, istArchiviert, berichtStatus } from "../../koordination/logic.js";

const TAG_MS = 86400000;
const kurz = (t) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(t || "")); return m ? `${m[3]}.${m[2]}.` : ""; };
const OFFEN = new Set(["offen", "zugewiesen", "in_arbeit", "blockiert", "unzureichend"]);
const fmtH = (h) => { const n = Math.round((Number(h) || 0) * 10) / 10; return vorhersageZahl(String(n).replace(".", ","), n); };

/** Ce qui rend une Aufgabe bloquante, en mots ; [] si rien. */
export function aufgabeHemmnis(t, jetzt = new Date()) {
  if (!t || !OFFEN.has(t.status)) return [];
  const g = [];
  if (t.status === "blockiert") g.push("blockiert");
  if (t.prioritaet === "kritisch") g.push("kritisch");
  if (istUeberfaellig(t, jetzt)) g.push(`Frist ${kurz(massgeblicheFrist(t))} überschritten`);
  return g;
}

/** Le Befund des Berichte. `jetzt` : Date. */
export function berichteBefund({ berichte = [], todos = [], jetzt = new Date(), oeffnen = null } = {}) {
  const j = jetzt instanceof Date ? jetzt : new Date(jetzt);
  const zeilen = [];
  let kritisch = 0, ungelesen = 0, offenZahl = 0;
  for (const b of Array.isArray(berichte) ? berichte : []) {
    if (!b || istArchiviert(b)) continue;
    const st = berichtStatus(b);
    if (st === "erledigt") continue;
    offenZahl++;
    const aufgaben = (Array.isArray(todos) ? todos : []).filter((t) => t && t.refTabelle === "berichte" && t.refId === b.id)
      .map((t) => ({ t, h: aufgabeHemmnis(t, j) })).filter((x) => x.h.length);
    const kopf = [b.abteilung, b.datum ? kurz(b.datum) : ""].filter(Boolean).join(" · ");
    if (aufgaben.length) {
      kritisch++;
      const rot = aufgaben.some((x) => x.h.includes("kritisch") || x.h.includes("blockiert"));
      const a = aufgaben[0];
      zeilen.push({ key: b.id, tag: kurz(b.datum || b.createdAt), klein: b.abteilung || "Bericht", wer: b.titel || "Bericht", was: b.baustelle || "",
        grund: `Aufgabe „${a.t.titel || "ohne Titel"}“: ${a.h.join(", ")}`,
        warum: [`Bericht${kopf ? ` (${kopf})` : ""}`, ...aufgaben.flatMap((x) => [`→ Aufgabe „${x.t.titel || "ohne Titel"}“ (${x.h.join(", ")})`, x.t.besitzerRolle ? `→ getragen von ${x.t.besitzerRolle}` : ""]).filter(Boolean)],
        ton: rot ? "rot" : "orange", rang: rot ? 0 : 1, b });
      continue;
    }
    const seit = Date.parse(b.createdAt || b.datum || "");
    if (st === "neu" && Number.isFinite(seit) && j.getTime() - seit > 3 * TAG_MS) {
      ungelesen++;
      const tage = Math.floor((j.getTime() - seit) / TAG_MS);
      zeilen.push({ key: b.id, tag: kurz(b.datum || b.createdAt), klein: b.abteilung || "Bericht", wer: b.titel || "Bericht", was: b.baustelle || "", grund: `seit ${tage} Tagen ungelesen`, ton: "orange", rang: 2, b });
    }
  }
  zeilen.sort((a, b) => a.rang - b.rang);
  const erste = zeilen[0];
  return {
    titel: kritisch ? `${kritisch} kritische${kritisch === 1 ? "r" : ""} Bericht${kritisch === 1 ? "" : "e"} mit Ursachenkette` : `${ungelesen} Bericht${ungelesen === 1 ? "" : "e"} seit über 3 Tagen ungelesen`,
    sub: "Kritisch heißt: am Bericht hängt eine Aufgabe, die blockiert, kritisch oder überfällig ist. „Warum?“ zeigt die Kette vom Bericht bis zur Aufgabe.",
    ruhig: !zeilen.length,
    ruhigText: "Kein offener Bericht hängt an einer blockierten oder überfälligen Aufgabe",
    zahlen: [
      { n: kritisch, text: "kritisch", ton: kritisch ? "rot" : "ok" },
      { n: ungelesen, text: "ungelesen > 3 Tage", ton: ungelesen ? "orange" : "ok" },
      { n: offenZahl, text: "offene Berichte", ton: "info" },
    ],
    zeilen,
    listeLabel: "Kritische Berichte",
    aktion: erste && typeof oeffnen === "function" ? { text: "Bericht öffnen", anker: "zwilling.berichte-oeffnen", los: () => oeffnen(erste.b) } : null,
  };
}

/** Un fait de cette condition nomme une Schicht d'aujourd'hui ou plus tard : la Kette ne compte que les Schichten finies, elle n'a donc pas d'heures à en dire. « Ohne Bezug » serait faux (24.12.). */
const kommend = (faelle, key, heute) => { const regeln = (BEDINGUNGEN.find((b) => b.key === key) || {}).regeln || []; return !!heute && (Array.isArray(faelle) ? faelle : []).some((f) => f && !f.nichtGemessen && regeln.includes(f.regel) && f.tag && String(f.tag).slice(0, 10) >= heute); };

/** Le Befund du GF-Cockpit : la chaîne de la semaine et ses exceptions. `heute` : ISO (Berlin), `stand` : ISO. */
export function kettenBefund({ week = null, lnState = null, faelle = [], heute = "", stand = null, zuEntscheidungen = null, quelle = null } = {}) {
  // PLAN 1222 (fix:ein_fenster_1222) : `quelle` = wocheQuelle(...) du Leitstand — la même mesure que la Lage, le Planspiel et la Zwilling-Steuerung ; AUS : null, le calcul d'hier
  if (quelle === false) return { titel: "Kette der Stunde: nicht gelesen", ruhig: true, ruhigText: "Kette der Stunde: nicht gelesen", ruhigSub: "Der Plan dieser Woche konnte nicht gelesen werden — nichts wird angenommen.", zahlen: [], zeilen: [] };
  if (!quelle && (!week || !Array.isArray(week.blocks))) {
    return { titel: "Kette der Stunde: nicht gemessen", ruhig: true, ruhigText: "Kette der Stunde: nicht gemessen", ruhigSub: "Für diese Woche liegt kein Plan vor — nichts wird angenommen.", zahlen: [], zeilen: [] };
  }
  const m = quelle ? { einsaetze: quelle.modell.einsaetze } : wocheMessen(week, { lnState, bis: heute, stand }), tage = tageText(heute);   // PLAN 1222 (fix:ein_fenster_1222) : les jours comptés, écrits ; AUS : ""
  const k = quelle ? quelle.modell.kette : ketteSumme(m.jeProjekt), eng = quelle ? quelle.engpass : null, engNr = quelle ? (eng ? eng.nr : null) : k.engpass;
  const zeilen = [];
  for (const g of k.glieder) {
    if (!(g.verlust > 0)) continue;
    const vor = [...k.glieder.slice(0, g.nr - 1)].reverse().find((x) => x.gemessen);
    for (const p of g.jeProjekt) {
      zeilen.push({ key: `g${g.nr}|${p.projekt}`, tag: g.label, klein: `Glied ${g.nr}/7`, wer: p.projekt, grund: `−${fmtH(p.verlust)} Std. zwischen ${vor ? vor.label : "Start"} und ${g.label}`,
        warum: [g.quelle ? `Quelle: ${g.quelle}` : "", `Verantwortlich: ${DROLE_LABEL[g.profil] || g.profil}`, tage ? `Gezählt: ${tage}. Eine Schicht zählt, sobald sie beendet ist.` : "Gemessen auf den vergangenen Tagen der Woche — kommende Tage verlieren noch nichts."].filter(Boolean),
        ton: engNr === g.nr ? "rot" : "orange", rang: engNr === g.nr ? 0 : 1, verlust: p.verlust });
    }
  }
  for (const b of quelle ? quelle.modell.bed : bedingungenMessen(Array.isArray(faelle) ? faelle : [], m.einsaetze)) {
    if (!b.faelle) continue;
    zeilen.push({ key: `b|${b.key}`, tag: b.label, klein: "Bedingung", wer: `${b.faelle} ${b.faelle === 1 ? "Fall" : quelle ? "Fälle" : "Falle"}`, grund: b.stunden ? `${fmtH(b.stunden)} Std. im Plan blockiert` : kommend(faelle, b.key, heute) ? "betrifft Schichten, die noch kommen — in Fällen gezählt" : "ohne Bezug zu einer Schicht — in Fällen gezählt",
      warum: [`Verantwortlich: ${DROLE_LABEL[b.profil] || b.profil}`], ton: b.stunden ? "orange" : "info", rang: b.stunden ? 2 : 3, verlust: b.stunden || 0 });
  }
  zeilen.sort((a, b) => (a.rang - b.rang) || (b.verlust - a.verlust));
  const engpass = engNr ? k.glieder[engNr - 1] : null;
  const ungemessen = k.glieder.filter((g) => !g.gemessen).map((g) => { const x = gliedKlar(g, (n) => `${fmtH(n)} Std.`); return x ? `${g.label}: ${x.kurz || x.wert}` : `${g.label}: noch keine beendete Schicht`; });   // N6 24.12 : der Grund statt « nicht gemessen »
  const basis = k.glieder.find((g) => g.gemessen);
  return {
    titel: k.luecke ? `${fmtH(k.luecke)} Std. fehlen in der Kette dieser Woche${engpass ? ` — Engpass: ${engpass.label}` : ""}` : basis ? "Die Kette dieser Woche hält bis zum letzten gemessenen Glied" : "Kette der Stunde: noch nichts fällig",
    sub: `${GLIEDER.map((g) => g.label).join(" → ")}. ${basis ? `${fmtH(basis.wirksam)} Std. beauftragt${tage ? ` (${tage})` : " auf den vergangenen Tagen"}.` : ""}${ungemessen.length ? ` ${ungemessen.join(" · ")}.` : ""}${quelle ? " Die Kachel „Netto-h Woche“ zählt anders: die ganze Woche, nur bestätigte Schichten." : ""}`,
    ruhig: !zeilen.length,
    ruhigText: basis ? "Die Kette dieser Woche hält, keine Ausnahme" : "Kette der Stunde: noch kein vergangener Tag in dieser Woche",
    ruhigSub: ungemessen.length ? `${ungemessen.join(" · ")}.` : "",
    zahlen: [
      { n: `${fmtH(k.luecke || 0)} Std.`, text: "Lücke", ton: k.luecke ? "rot" : "ok" },
      { n: engpass ? `${fmtH(eng ? eng.stunden : engpass.verlust)} Std.` : "0 Std.", text: engpass ? (eng && eng.regel === "unter_soll" ? "am Engpass unter dem Ziel" : "am Engpass") : "kein Engpass", ton: engpass ? "orange" : "ok" },
      { n: zeilen.length, text: "Ausnahmen", ton: zeilen.length ? "orange" : "ok" },
    ],
    zeilen,
    listeLabel: "Ausnahmen der Kette",
    aktion: zeilen.some((z) => z.key.startsWith("b|")) && typeof zuEntscheidungen === "function" ? { text: "Zu den Entscheidungen", anker: "zwilling.kette-entscheidungen", los: zuEntscheidungen } : null,
  };
}
