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
//                « Material je Baustelle ») — sonst « zurück ».
//   · RÜCKGABE = jede echte Rückgabe-Buchung (`typ: "rueckgabe"`, Zustand
//                einsatzbereit/defekt/fehlt) und jede eingereichte
//                MA-Rückgabe, die noch geprüft wird (`rueckgaben`,
//                Status « pruefung »).
//  Gelesen wird der Stand, den der Schirm schon hat (`mat`) ; geschrieben
//  wird nichts. Die Dateien von fix/material-rueckgabe-pruefung
//  (MaterialMaBereich, hooks, repository, rueckgabeTuer) werden nicht berührt.
// ============================================================
import { clean } from "../../lib/format.js";
import { offeneRueckgaben, normName } from "./logic.js";

const echt = (b) => b && !b.storniert && !b.fehlgeschlagen && b.quelle !== "storno" && b.quelle !== "fehlschlag"
  && !b.stornoVon && !b.fehlschlagVon;
const mengeText = (m, e) => `${String(Math.round((Number(m) || 0) * 100) / 100).replace(".", ",")} ${e || "Stück"}`;
const ZUSTAND = {
  einsatzbereit: { text: "zurück · ok", ton: "green" },
  defekt: { text: "zurück · defekt", ton: "red" },
  fehlt: { text: "fehlt", ton: "red" },
};

/** Ausgabe-, Rückgabe- und MA-Liste. `undefined`, solange `bewegungen` nicht gelesen ist. */
export function materialAusgabeRueckgabe({ inventar = [], bewegungen, rueckgaben = [], weeks = [], now = new Date() } = {}) {
  if (!Array.isArray(bewegungen)) return undefined;
  const art = new Map((inventar || []).map((a) => [a.id, a]));
  const offen = new Set((offeneRueckgaben(inventar, bewegungen, weeks, now, rueckgaben) || [])
    .filter((o) => o && o.menge > 0).map((o) => `${normName(o.baustelle)}|${o.artikelId}`));
  const ausgabe = [], rueckgabe = [], maAnfragen = [];
  for (const b of bewegungen) {
    if (!echt(b) || (b.typ !== "ausgabe" && b.typ !== "rueckgabe")) continue;
    const a = art.get(b.artikelId) || {};
    const basis = { baustelle: clean(b.baustelle), datum: b.ts || null, titel: a.name || b.artikelId || "Artikel", bewegung: b };
    const wer = clean(b.wer || b.empfaenger || b.person);
    const meta = [mengeText(b.menge, a.einheit), b.einheitNr != null ? `Nr. ${b.einheitNr}` : "", wer].filter(Boolean);
    if (b.typ === "ausgabe") {
      const draussen = offen.has(`${normName(b.baustelle)}|${b.artikelId}`);
      ausgabe.push({ ...basis, id: `a:${b.id}`, meta, offen: draussen,
        marke: draussen ? { text: "noch draußen", ton: "amber" } : { text: "zurück", ton: "green" },
        status: draussen ? "offen" : "zurueck" });
    } else {
      rueckgabe.push({ ...basis, id: `r:${b.id}`, meta, marke: ZUSTAND[b.zustand] || ZUSTAND.einsatzbereit,
        status: "erledigt", typ: b.zustand || "einsatzbereit" });
    }
  }
  for (const r of rueckgaben || []) {
    if (!r || r.status !== "pruefung") continue;
    const a = art.get(r.artikelId) || {};
    const e = { baustelle: clean(r.baustelle), datum: r.createdAt || null, titel: a.name || r.artikelId || "Artikel",
      meta: [mengeText(r.menge, a.einheit), clean(r.maName)].filter(Boolean),
      marke: { text: "in Prüfung", ton: "blue" }, status: "offen", typ: "pruefung", einreichung: r };
    rueckgabe.push({ ...e, id: `rp:${r.id}` });
    maAnfragen.push({ ...e, id: `m:${r.id}`, meta: [...e.meta, "Rückgabe eingereicht"] });
  }
  return { ausgabe, rueckgabe, maAnfragen };
}
