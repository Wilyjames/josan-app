// ============================================================
//  Z1 · F5b (13.12.2026) — MONAT et QUARTAL « gemessen und vorhergesagt » (concept ch. 6). Clé zwilling:modul_verhalten_1213.
//  Logique PURE, aucune écriture, AUCUN montant (des heures et des Schichten seulement).
//   · gemessen : les Schichten passées de la période dont le statut est posé (Erfolgreich / Ausfallschicht…), leurs heures
//     nettes (`net` de weekEinsaetze, pause du plan comprise) ;
//   · vorhergesagt : gemessen + les Schichten encore au plan jusqu'à la fin de la période (statut vide, non storniert) ;
//   · nicht gemessen : une Schicht passée SANS statut ne compte ni comme faite ni comme perdue — elle est dite à part ;
//   · repère : la période précédente, gemessen, si le plan la porte.
// ============================================================
import { weekEinsaetze } from "../../../lib/woche.js"; import { vorhersageZahl } from "../../../lib/hotfixChiffresZwilling1215.js";
import { dayDate, isoDay } from "../../../lib/dates.js"; /* C4 (17.12, hotfix:du_std_1216, audit 3.3) : « h geleistet » écrit « Std. geleistet » ; AUS : stdTief rend l'objet reçu, à l'identique. */ import { stdTief } from "../../../lib/kohaerenz1216.js"; export const periodeBefund = (a) => stdTief(periodeBefundRoh(a));

const h1 = (min) => Math.round((+min || 0) / 6) / 10;
const zahl = (n) => vorhersageZahl(String(n).replace(".", ","), n);   // « 5.917,5 », comme Vorhersage gegen Ist
const MONATE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];

/** Les bornes [von, bis] (ISO, inclus) de la période contenant `heute`, et de la précédente. */
export function periodeGrenzen(heute, art = "monat") {
  const [y, m] = String(heute).slice(0, 7).split("-").map(Number);
  const laenge = art === "quartal" ? 3 : 1;
  const start = art === "quartal" ? Math.floor((m - 1) / 3) * 3 + 1 : m;
  const iso = (yy, mm, dd) => `${yy}-${String(mm).padStart(2, "0")}-${String(dd).padStart(2, "0")}`;
  const ende = (yy, mm) => new Date(Date.UTC(yy, mm, 0)).getUTCDate();
  const norm = (yy, mm) => (mm < 1 ? [yy - 1, mm + 12] : [yy, mm]);
  const [ey, em] = [y, start + laenge - 1];   // un trimestre commence en 1, 4, 7 ou 10 : sa fin reste dans l'année
  const [py, pm] = norm(y, start - laenge);
  const [pey, pem] = norm(y, start - 1);
  const name = art === "quartal" ? `Q${Math.floor((m - 1) / 3) + 1} ${y}` : `${MONATE[m - 1]} ${y}`;
  return { von: iso(y, start, 1), bis: iso(ey, em, ende(ey, em)), vorVon: iso(py, pm, 1), vorBis: iso(pey, pem, ende(pey, pem)), name };
}

/** Les Schichten de toutes les semaines, datées (ISO local). */
export function datierteSchichten(weeks = []) {
  const out = [];
  for (const w of Array.isArray(weeks) ? weeks : []) {
    if (!w || !w.monday) continue;
    for (const e of weekEinsaetze(w)) {
      const d = dayDate(w.monday, e.tag);
      if (d) out.push({ ...e, datum: isoDay(d) });
    }
  }
  return out;
}

const GELAUFEN = new Set(["Erfolgreich", "Ausfallschicht bezahlt", "Ausfallschicht unbezahlt", "Problem"]);

function periodeBefundRoh({ weeks = [], heute, art = "monat", oeffnen = null } = {}) {
  const g = periodeGrenzen(heute, art);
  const alle = datierteSchichten(weeks);
  const inP = alle.filter((e) => e.datum >= g.von && e.datum <= g.bis && e.status !== "Storniert");
  let gemessenMin = 0, offenMin = 0, nOhne = 0, ohneMin = 0;
  const jeBst = new Map();
  const ohne = [];
  for (const e of inP) {
    const b = jeBst.get(e.baustelle) || { baustelle: e.baustelle, gemessen: 0, offen: 0, ohne: 0 };
    if (e.datum < heute) {
      if (GELAUFEN.has(e.status)) { gemessenMin += e.net; b.gemessen += e.net; }
      else { nOhne++; ohneMin += e.net; b.ohne++; ohne.push(e); }
    } else { offenMin += e.net; b.offen += e.net; }
    jeBst.set(e.baustelle, b);
  }
  const vor = alle.filter((e) => e.datum >= g.vorVon && e.datum <= g.vorBis && GELAUFEN.has(e.status)).reduce((s, e) => s + e.net, 0);
  const prognoseMin = gemessenMin + offenMin;
  const pz = vor > 0 ? Math.round(((prognoseMin - vor) / vor) * 100) : null;
  const zeilen = [];
  if (nOhne) {
    const tage = [...new Set(ohne.map((e) => e.datum))].sort();
    zeilen.push({ key: "ohne", tag: "nicht gemessen", klein: `${nOhne} ${nOhne === 1 ? "Schicht" : "Schichten"}`, wer: "Status fehlt", was: tage.slice(0, 4).map((t) => `${t.slice(8, 10)}.${t.slice(5, 7)}.`).join(", ") + (tage.length > 4 ? " …" : ""),
      grund: `${zahl(h1(ohneMin))} Std. vergangener Schichten ohne Status — weder als geleistet noch als ausgefallen gezählt`,
      warum: ["Gemessen zählt nur eine Schicht mit gesetztem Status (Erfolgreich, Ausfallschicht, Problem).", "Sobald der Status im Plan steht, rechnet die Vorhersage neu."], ton: "orange" });
  }
  for (const b of [...jeBst.values()].sort((x, y) => (y.gemessen + y.offen) - (x.gemessen + x.offen)).slice(0, 5)) {
    zeilen.push({ key: `b|${b.baustelle}`, tag: `${zahl(h1(b.gemessen + b.offen))} Std.`, klein: "Prognose", wer: b.baustelle, was: "",
      grund: `${zahl(h1(b.gemessen))}\u00a0h geleistet, ${zahl(h1(b.offen))} Std. noch geplant${b.ohne ? `, ${b.ohne} ohne Status` : ""}`, ton: "info" });
  }
  const leer = !inP.length;
  return {
    titel: leer ? `${g.name}: keine Schicht im Plan` : `${g.name}: ${zahl(h1(prognoseMin))} Std. vorhergesagt${pz != null ? ` (${pz > 0 ? "+" : pz < 0 ? "−" : ""}${Math.abs(pz)}\u00a0% zum Vor${art === "quartal" ? "quartal" : "monat"})` : ""}`,
    sub: "Gemessen aus dem Status der Schichten, vorhergesagt aus dem Plan bis zum Ende des Zeitraums. Stunden, keine Beträge.",
    ruhig: leer, ruhigText: `${g.name}: keine Schicht im Plan`, ruhigSub: "Sobald Schichten geplant sind, steht hier die Vorhersage.",
    zahlen: [
      { n: `${zahl(h1(gemessenMin))} Std.`, text: "geleistet", ton: "ok" },
      { n: `${zahl(h1(offenMin))} Std.`, text: "noch geplant", ton: "info" },
      { n: nOhne, text: "ohne Status", ton: nOhne ? "orange" : "ok" },
    ],
    zeilen, listeLabel: "Baustellen nach Stunden",
    aktion: nOhne && typeof oeffnen === "function" ? { text: "Status im Plan nachtragen →", anker: "zwilling.periode-plan", los: () => oeffnen(ohne[0]) } : null,
  };
}
