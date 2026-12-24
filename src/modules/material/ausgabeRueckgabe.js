// ============================================================
//  MATERIAL · AUSGABE UND RÜCKGABE, je Baustelle und KW.
//
//  Inhaber, 31.10.2026 (~09:12Z, laut Auftrag des Koordinators) : « Même pour
//  le matériel, on doit bien diviser. Ausgabe d'un côté, Rückgabe de l'autre.
//  Ce n'est pas bien facile de savoir. »
//
//  WAS HIER AUSGABE UND RÜCKGABE IST (ENTSCHIEDEN, K1-AUSGABE-RUECKGABE) :
//   · AUSGABE  = jede echte Ausgabe-Buchung (`typ: "ausgabe"`, nicht
//                storniert, nicht fehlgeschlagen) an eine Baustelle/Person.
//                « noch draußen », solange der Artikel auf dieser Baustelle
//                noch offen ist (`offeneRueckgaben`, dieselbe Regel wie
//                « Material je Baustelle ») — sonst, wie sie ging : « zurück »
//                nur nach einer gebuchten Rückgabe, « Verlust » / « Schaden »
//                nach einem solchen Abgang (s. AUSGABE_WEG).
//   · RÜCKGABE = jede echte Rückgabe-Buchung (`typ: "rueckgabe"`,
//                mit seinem Zustand, s. ZUSTAND) und jede eingereichte
//                MA-Rückgabe, die noch geprüft wird (`rueckgaben`,
//                Status « pruefung »).
//
//  DER STAND, EIN WORTSCHATZ FÜR BEIDE SEITEN (DELTA K1-BAU-AR2, ROT #43
//  6542440050 ①) — derselbe wie im Kraftstoff (`KRAFTSTOFF_AR_STAND`) :
//    offen     — Ausgabe noch draußen, keine Rückgabe in Prüfung ;
//    zurueck   — zurück, zu prüfen : die eingereichte MA-Rückgabe (`pruefung`)
//                und die Ausgabe, deren ganze offene Menge in Prüfung liegt ;
//    erledigt  — die gebuchte Rückgabe und die Ausgabe, die nicht mehr draußen ist.
//  Ein Filter trifft beide Spalten, also tragen beide Seiten diesen Wortschatz.
//  ZUSTAND (ROT ②) : die Rückgabe-Tür (`MaterialAktionSheet`, `MaterialMaBereich`)
//  schreibt fünf Zustände ; jeder hat seine Marke, nur « einsatzbereit » ist « ok ».
//  Gelesen wird der Stand, den der Schirm schon hat (`mat`) ; geschrieben
//  wird nichts. Die Dateien von fix/material-rueckgabe-pruefung
//  (MaterialMaBereich, hooks, repository, rueckgabeTuer) werden nicht berührt.
// ============================================================
import { clean } from "../../lib/format.js"; import { leerSatz, QUELLE } from "../../lib/planUngelesen.js";
import { offeneRueckgaben, normName, MAT_ABGANG } from "./logic.js";

const echt = (b) => b && !b.storniert && !b.fehlgeschlagen && b.quelle !== "storno" && b.quelle !== "fehlschlag"
  && !b.stornoVon && !b.fehlschlagVon;
const mengeText = (m, e) => `${String(Math.round((Number(m) || 0) * 100) / 100).replace(".", ",")} ${e || "Stück"}`;
export const ZUSTAND = Object.freeze({
  einsatzbereit: { text: "zurück · ok", ton: "green" },
  gebraucht: { text: "zurück · gebraucht", ton: "gold" },
  beschaedigt: { text: "zurück · beschädigt", ton: "amber" },
  unvollstaendig: { text: "zurück · unvollständig", ton: "amber" },
  defekt: { text: "zurück · defekt", ton: "red" },
  fehlt: { text: "fehlt", ton: "red" },
});
/** Die Ausgabe, die nicht mehr draußen ist, sagt, WIE sie ging (Auflage K1-PRÜFER-R20,
 *  #43 6542775765) : nur eine gebuchte Rückgabe ist grünes « zurück ». Verlust und
 *  Schaden soldieren die offene Menge (`MAT_ABGANG`, `logic.js` `artikelStand`),
 *  zurückgekommen ist aber nichts. Ohne Abgangsbuchung wird nichts behauptet. */
export const AUSGABE_WEG = Object.freeze({
  rueckgabe: Object.freeze({ text: "zurück", ton: "green" }),
  verlust: Object.freeze({ text: "Verlust", ton: "red" }),
  schaden: Object.freeze({ text: "Schaden", ton: "red" }),
  ohne: Object.freeze({ text: "nicht mehr draußen", ton: "gold" }),
});
/** Derselbe Schlüssel wie `artikelStand` (leere Baustelle = "—"), beide Seiten mit `normName`. */
const paarKey = (baustelle, artikelId) => `${normName(clean(baustelle) || "—")}|${artikelId}`;
/** Ohne Zustand (alte Buchungen) « ok » wie bisher ; ein unbekannter Zustand wird genannt, nie « ok ». */
const zustandMarke = (z) => (!clean(z) ? ZUSTAND.einsatzbereit : ZUSTAND[z] || { text: `zurück · ${clean(z)}`, ton: "gold" });

/** Reliquat déclaré manquant, interrupteur `material_teilannahme_fehlt` AN : gesperrt, jamais « ok ». */
export const FEHLT_LAUT_MA = Object.freeze({ text: "fehlt laut MA · gesperrt", ton: "red" });
const zahlText = (m) => String(Math.round((Number(m) || 0) * 100) / 100).replace(".", ",");
/** Le motif d'une réponse non totale du MA, sur la sortie comme sur la contre-écriture :
 *  « 1 fehlt laut MA: fehlt im Container » / « abgelehnt laut MA: … ». "" pour une acceptation totale. */
export function annahmeWort(ausgabe, menge = null) {
  if (!ausgabe || (ausgabe.annahme !== "teilweise" && ausgabe.annahme !== "abgelehnt")) return "";
  const grund = clean(ausgabe.empfangNotiz);
  if (ausgabe.annahme === "abgelehnt") return `abgelehnt laut MA${grund ? ": " + grund : ""}`;
  const n = menge != null ? Number(menge) : (Number(ausgabe.menge) || 0) - (Number(ausgabe.mengeErhalten) || 0);
  return `${zahlText(n)} fehlt laut MA${grund ? ": " + grund : ""}`;
}

/** Die Stand-Knöpfe der Ordnungsleiste, derselbe Wortschatz für beide Spalten (wie Kraftstoff). */
export const MATERIAL_AR_STAND = Object.freeze({ id: "status", label: "Stand", optionen: Object.freeze([
  Object.freeze({ wert: "offen", label: "offen" }),
  Object.freeze({ wert: "zurueck", label: "zurück · zu prüfen" }),
  Object.freeze({ wert: "erledigt", label: "erledigt" }),
]) });

/** Die Worte des Reiters. Unter einem Stand- oder Baustellenfilter behauptet
 *  der Leertext keine Wochen-Tatsache (ROT #43 6542440050, Auflage 1). */
export function materialArWorte(filter = {}) {
  const gefiltert = !!(filter && (String(filter.status || "").trim() || String(filter.baustelle || "").trim()));
  return {
    ausgabeUnter: "Ausgabe-Buchungen an Baustelle oder Person.",
    rueckgabeUnter: "Rückgabe-Buchungen (mit Zustand) und eingereichte Rückgaben in Prüfung.",
    leerAusgabe: gefiltert ? "Keine Ausgabe passt zu dieser Auswahl." : leerSatz("In dieser Woche wurde nichts ausgegeben.", QUELLE.material),
    leerRueckgabe: gefiltert ? "Keine Rückgabe passt zu dieser Auswahl." : leerSatz("In dieser Woche ist nichts zurückgekommen.", QUELLE.material),
  };
}

/** Ausgabe-, Rückgabe- und MA-Liste. `undefined`, solange `bewegungen` nicht gelesen ist. */
export function materialAusgabeRueckgabe({ inventar = [], bewegungen, rueckgaben = [], weeks = [], now = new Date() } = {}) {
  if (!Array.isArray(bewegungen)) return undefined;
  const art = new Map((inventar || []).map((a) => [a.id, a]));
  const offen = new Map((offeneRueckgaben(inventar, bewegungen, weeks, now, rueckgaben) || [])
    .filter((o) => o && o.menge > 0).map((o) => [paarKey(o.baustelle, o.artikelId), o]));
  // Die letzte echte Abgangsbuchung (Rückgabe, Verlust, Schaden) je Artikel × Baustelle.
  const zeit = (b) => { const t = Date.parse(b && b.ts); return Number.isFinite(t) ? t : -Infinity; };
  const letzterAbgang = new Map();
  for (const b of bewegungen) {
    if (!echt(b) || !MAT_ABGANG.has(b.typ)) continue;
    const k = paarKey(b.baustelle, b.artikelId), vor = letzterAbgang.get(k);
    if (!vor || zeit(b) >= zeit(vor)) letzterAbgang.set(k, b);
  }
  // DÉCISION M1 (12.11.2026, « Teilannahme fehlt ») : le motif du MA se LIT des deux côtés.
  const byId = new Map(bewegungen.filter(Boolean).map((b) => [b.id, b]));
  const ausgabe = [], rueckgabe = [], maAnfragen = [];
  for (const b of bewegungen) {
    if (!echt(b) || (b.typ !== "ausgabe" && b.typ !== "rueckgabe")) continue;
    const a = art.get(b.artikelId) || {};
    const basis = { baustelle: clean(b.baustelle), datum: b.ts || null, titel: a.name || b.artikelId || "Artikel", bewegung: b };
    // BA-05 · C5 : sur une Ausgabe, `wer` est le Lager qui sort ; c'est le receveur (`empfaenger`) que la liste doit nommer
    const wer = b.typ === "ausgabe" ? clean(b.empfaenger || b.wer || b.person) : clean(b.wer || b.empfaenger || b.person);
    const meta = [mengeText(b.menge, a.einheit), b.einheitNr != null ? `Nr. ${b.einheitNr}` : "", wer].filter(Boolean);
    if (b.typ === "ausgabe") {
      const k = paarKey(b.baustelle, b.artikelId);
      const o = offen.get(k);
      const stand = !o ? "erledigt" : (Number(o.inPruefung) || 0) >= o.menge ? "zurueck" : "offen";
      const nichtAn = annahmeWort(b);
      if (nichtAn) meta.push(nichtAn);
      ausgabe.push({ ...basis, id: `a:${b.id}`, meta, offen: stand === "offen",
        marke: stand === "offen" ? { text: "noch draußen", ton: "amber" } : stand === "zurueck" ? { text: "Rückgabe in Prüfung", ton: "blue" } : AUSGABE_WEG[(letzterAbgang.get(k) || {}).typ] || AUSGABE_WEG.ohne,
        status: stand });
    } else {
      const ursprung = b.annahmeVon ? byId.get(b.annahmeVon) : null;
      const nichtAn = ursprung && (b.quelle === "teilannahme" || b.quelle === "annahme_abgelehnt") ? annahmeWort(ursprung, b.menge) : "";
      if (nichtAn) meta.push(nichtAn);
      rueckgabe.push({ ...basis, id: `r:${b.id}`, meta,
        marke: b.fehltLautMa ? FEHLT_LAUT_MA : zustandMarke(b.zustand),
        status: "erledigt", typ: b.zustand || "einsatzbereit" });
    }
  }
  for (const r of rueckgaben || []) {
    if (!r || r.status !== "pruefung") continue;
    const a = art.get(r.artikelId) || {};
    const e = { baustelle: clean(r.baustelle), datum: r.createdAt || null, titel: a.name || r.artikelId || "Artikel",
      meta: [mengeText(r.menge, a.einheit), clean(r.maName)].filter(Boolean),
      marke: { text: "in Prüfung", ton: "blue" }, status: "zurueck", typ: "pruefung", einreichung: r };
    rueckgabe.push({ ...e, id: `rp:${r.id}` });
    maAnfragen.push({ ...e, id: `m:${r.id}`, meta: [...e.meta, "Rückgabe eingereicht"] });
  }
  return { ausgabe, rueckgabe, maAnfragen };
}
