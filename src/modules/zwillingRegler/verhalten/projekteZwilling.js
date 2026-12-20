// ============================================================
//  Z1 · F5b (13.12.2026) — LN & PROJEKTE · PROJEKTE et PROJEKTIERUNG (concept ch. 6 : « Enveloppe LV prévue jusqu'à la
//  fin du chantier. Nachtrag proposé à temps. Fonction hors LV signalée au moment de planifier, pas après. » ;
//  Projektierung : « Le Sicherungsplan lu donne le besoin en personnes, fonctions et matériel, puis une
//  pré-planification. »). Clé zwilling:modul_verhalten_1213. Logique PURE, aucune écriture.
//
//  UNE AUTORITÉ : les règles des Projekte (projekte/logic.js : `gehoertZuProjekt`, `projektIst` ; projektPremium.js :
//  `stundenStand` — la prévision au prorata du temps écoulé —, `sollStundenVon`, `nachtragSummen`).
//   · ENVELOPPE : heures mesurées vs Soll ; prévision à la fin du Zeitraum ; dépassement prévu → orange, dépassé → rouge ;
//   · NACHTRAG À TEMPS : dépassement prévu ou constaté ET aucun Nachtrag ouvert → « Nachtrag jetzt vorbereiten » ;
//   · FONCTION HORS LV : une Schicht PLANIFIÉE (aujourd'hui et 28 jours) d'un projet dont le LV fixe des heures par
//     fonction, avec une fonction qui n'y figure pas → signalée maintenant, avant qu'elle soit faite.
//  Projektierung : le besoin du Sicherungsplan (besetzung.js#bedarfVon, bedarf.js) est déjà calculé par l'écran ; le
//  Zwilling le compare au plan existant du dossier (Schichten déjà posées) — ce qui manque encore à pré-planifier.
//  Heures seulement : aucun montant n'est lu ni dit.
// ============================================================
import { gehoertZuProjekt, projektIst, fnCode } from "../../projekte/logic.js"; import { lvHuelleBefund1215 } from "../../../lib/hotfixLvHuelleGemessen1215.js";   // hotfix:lv_huelle_gemessen_1215
import { stundenStand, sollStundenVon, nachtragSummen } from "../../projekte/projektPremium.js";
import { weekEinsaetze } from "../../../lib/woche.js";
import { dayDate, isoDay } from "../../../lib/dates.js"; import { projekteBefund1215 } from "../../../lib/hotfixChiffresRessourcen1215.js";   // hotfix:chiffres_ressourcen_1215 R7

const TAG = 86400000;
const VORLAUF = 28;
const h = (n) => `${(Math.round((+n || 0) * 10) / 10).toLocaleString("de-DE")} Std.`;
const kurz = (t) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(t || "")); return m ? `${m[3]}.${m[2]}.` : ""; };

/** Les Schichten planifiées d'un projet entre heute et heute + 28 jours, dont la fonction n'est pas au LV. */
export function funktionAusserhalbLv({ weeks = [], projekt, heute = "" } = {}) {
  const lv = lvCodesFuer(projekt, new Set(Object.keys((projekt && projekt.sollStunden) || {}).map((c) => String(c).trim()).filter(Boolean)));
  if (!lv.size) return [];
  const von = Date.parse(`${heute}T00:00:00Z`), bis = von + VORLAUF * TAG;
  const out = new Map();
  for (const w of Array.isArray(weeks) ? weeks : []) {
    let l;
    try { l = weekEinsaetze(w); } catch { l = []; }
    for (const e of l) {
      const d = dayDate(w.monday, e.tag);
      const t = d ? Date.parse(`${isoDay(d)}T00:00:00Z`) : NaN;
      if (!Number.isFinite(t) || t < von || t > bis || !gehoertZuProjekt(projekt, e) || !lvSchichtZaehlt(e)) continue;
      const c = fnCode(e.funktion);
      if (!c || lv.has(c)) continue;
      const k = c;
      const x = out.get(k) || { code: c, erste: isoDay(d), n: 0, personen: new Set() };
      x.n++; if (e.name) x.personen.add(e.name);
      if (isoDay(d) < x.erste) x.erste = isoDay(d);
      out.set(k, x);
    }
  }
  return [...out.values()].map((x) => ({ ...x, personen: [...x.personen] }));
}

/** Le Befund de la liste des Projekte (tous les projets actifs). */
export function projekteBefund({ projekte = [], nachtraege = [], weeks = [], kataloge = {}, heute = "", oeffnen = null } = {}) {
  const zeilen = [];
  let huelle = 0, nachtrag = 0, ausserhalb = 0, ohneProg = 0, mitSoll = 0, sch = 0;   // mitSoll, sch : hotfix:lv_huelle_gemessen_1215
  for (const p of (Array.isArray(projekte) ? projekte : []).filter((x) => x && !x.archiviert && !x.geloescht)) {
    const name = p.titel || p.pnr || "Projekt";
    let ist;
    try { ist = projektIst({ weeks, projekt: p, katalogKunde: kataloge[p.kunde] || {}, heute }); } catch { ist = null; }
    const soll = sollStundenVon(p);
    const st = ist ? stundenStand({ ist: ist.gesamtStunden, soll, zeitraum: p.zeitraum || null, heute }) : null;
    const nt = nachtragSummen(nachtraege, p.id); if (st && st.soll != null) mitSoll++; if (st && st.soll != null && !st.ueber && st.prognose == null && !(p.zeitraum && p.zeitraum.bis && String(p.zeitraum.bis) < String(heute))) ohneProg++;
    if (st && (st.ueber || st.prognoseUeber)) {
      huelle++;
      const ohneNt = !nt.nOffen;
      if (ohneNt) nachtrag++;
      zeilen.push({
        key: `${p.id}|h`, tag: st.ueber ? "jetzt" : p.zeitraum && p.zeitraum.bis ? `bis ${kurz(p.zeitraum.bis)}` : "Prognose", klein: st.ueber ? "überschritten" : "Prognose",
        wer: name, was: p.kunde || "",
        grund: st.ueber ? `LV-Hülle um ${h(st.mehr)} überschritten${ohneNt ? " — Nachtrag jetzt vorbereiten" : ""}` : `Prognose ${h(st.prognose)} bei ${h(st.soll)} Soll${ohneNt ? " — Nachtrag jetzt vorbereiten" : ""}`,
        warum: [`${h(st.ist)} gemessen (Plan und Durchführung).`, st.prognose != null ? "Prognose = gemessene Stunden hochgerechnet auf den ganzen Zeitraum." : "", nt.nOffen ? `${nt.nOffen} Nachtrag offen.` : "Kein Nachtrag offen."].filter(Boolean),
        ton: st.ueber ? "rot" : "orange", rang: st.ueber ? 0 : 1, projekt: p,
      });
    }
    for (const a of funktionAusserhalbLv({ weeks, projekt: p, heute })) {
      ausserhalb++; sch += +a.n || 0;
      zeilen.push({
        key: `${p.id}|f|${a.code}`, tag: kurz(a.erste), klein: "geplant", wer: name, was: p.kunde || "",
        grund: `Funktion ${a.code} geplant, steht nicht im LV (${a.n} Schicht${a.n === 1 ? "" : "en"})`,
        warum: [`Eingeplant: ${a.personen.slice(0, 4).join(", ")}${a.personen.length > 4 ? " …" : ""}`, "Vor der Ausführung klären: Nachtrag oder andere Besetzung."],
        ton: "orange", rang: 2, projekt: p,
      });
    }
  }
  zeilen.sort((a, b) => a.rang - b.rang);
  const erst = zeilen[0];
  return lvHuelleBefund1215(projekteBefund1215({
    titel: zeilen.length ? (huelle ? `${huelle} ${huelle === 1 ? "Projekt reicht" : "Projekte reichen"} mit der LV-Hülle nicht bis zum Ende` : `${ausserhalb} geplante ${ausserhalb === 1 ? "Funktion steht" : "Funktionen stehen"} nicht im LV`) : "Alle Projekte bleiben in ihrer LV-Hülle",
    ruhig: !zeilen.length,
    ruhigText: "Alle Projekte bleiben bis zum Ende in ihrer LV-Hülle, keine geplante Funktion außerhalb des LV",
    sub: "LV-Hülle bis zum Ende der Baustelle vorhergesagt (gemessene Stunden, hochgerechnet), Nachtrag rechtzeitig, Funktionen außerhalb des LV schon beim Planen (nächste 4 Wochen).",
    zahlen: [
      { n: huelle, text: "Hülle reicht nicht", ton: huelle ? "orange" : "ok" },
      { n: nachtrag, text: "Nachtrag vorbereiten", ton: nachtrag ? "orange" : "ok" },
      { n: ausserhalb, text: "Funktion außerhalb LV", ton: ausserhalb ? "orange" : "ok" },
    ],
    zeilen,
    listeLabel: "Projekte nach Dringlichkeit",
    aktion: erst && typeof oeffnen === "function" ? { text: `${erst.wer} öffnen`, anker: "zwilling.projekt-oeffnen", los: () => oeffnen(erst.projekt.id) } : null,
  }, ohneProg), { mitSoll, ohneProg, huelle, nachtrag, ausserhalb, schichten: sch });   // hotfix:lv_huelle_gemessen_1215 (AUS : l'entrée)
}

/** Projektierung : le besoin du Sicherungsplan (calculé par l'écran) contre les Schichten déjà posées au plan. */
export function projektierungBefund({ bedarf = null, schichten = [], titel = "" } = {}) {
  if (!bedarf || !bedarf.personal) return { titel: "Kein Sicherungsplan gelesen", ruhig: true, ruhigText: "Noch kein Sicherungsplan gelesen — der Bedarf erscheint, sobald ein Dossier offen ist", zahlen: [], zeilen: [] };
  const rollen = (bedarf.personal.rollen || []).filter((r) => r && (r.anzahl || r.mindestens));
  const nSchichten = Array.isArray(schichten) ? schichten.length : 0;
  const zeilen = rollen.map((r) => {
    const soll = +r.anzahl || +r.mindestens || 0;
    return { key: r.rolle, tag: `${soll}×`, klein: r.anzahl ? "laut Plan" : "mindestens", wer: ROLLE[r.rolle] || r.rolle, was: (r.codes || []).join(" / "), grund: nSchichten ? `je Schicht ${soll} Person${soll === 1 ? "" : "en"} — ${nSchichten} Schicht${nSchichten === 1 ? "" : "en"} vorgeplant` : `je Schicht ${soll} Person${soll === 1 ? "" : "en"} — noch keine Schicht im Plan`, ton: nSchichten ? "info" : "orange" };
  });
  const mat = bedarf.material && bedarf.material.summe ? bedarf.material.summe : null;
  const personen = rollen.reduce((s, r) => s + (+r.anzahl || +r.mindestens || 0), 0);
  return {
    titel: `${personen} Person${personen === 1 ? "" : "en"} je Schicht aus dem Sicherungsplan${titel ? ` · ${titel}` : ""}`,
    sub: "Der gelesene Sicherungsplan ergibt Personen, Funktionen und Material; die Vorplanung übernimmt diesen Bedarf.",
    zahlen: [
      { n: personen, text: "Personen je Schicht", ton: "info" },
      { n: mat ? mat.positionen || 0 : 0, text: "Material­positionen", ton: "info" },
      { n: nSchichten, text: "Schichten vorgeplant", ton: nSchichten ? "ok" : "orange" },
    ],
    zeilen,
    listeLabel: "Bedarf aus dem Sicherungsplan",
  };
}
const ROLLE = Object.freeze({ sicherungsaufsicht: "Sicherungsaufsicht", bediener_warnsystem: "Bediener Warnsystem", posten_handschalter: "Posten am Handschalter", sicherungsposten: "Sicherungsposten", absperrposten: "Absperrposten", bahnerder: "Bahnerder" }); import { lvCodesFuer, lvSchichtZaehlt } from "./projekteLvZuordnung.js";
