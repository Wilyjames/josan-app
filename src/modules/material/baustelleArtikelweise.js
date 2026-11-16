// ============================================================
//  HOTFIX material-artikelweise (Inhaber 02.11.2026) — AUSGABE UND RÜCKGABE
//  JE BAUSTELLE, ARTIKEL FÜR ARTIKEL.
//
//  Inhaber, wörtlich : « Le QR code est uniquement pour les articles. Et
//  l'Ausgabe et la Rückgabe se font uniquement par rapport au chantier. […]
//  Pour l'Ausgabe, il regarde le chantier, il voit tous les articles qui
//  doivent partir et au retour, il voit tous les articles qui doivent
//  rentrer. » — « il les sort article par article ».
//
//  Rein (kein React, kein Magasin). Liest nur, was der Schirm schon hat :
//   · die Plan-Liste der Baustelle (`radarPlan.planListeFuer`),
//   · die Gruppe der Baustelle (`baustellenSicht.baustellenGruppen`),
//   · den freien Lagerbestand je Artikel.
//  Gebucht wird weiter über die bestehende Tür `bewegungBuchen`
//  (`sammelAusgabePlan` / `sammelRueckgabePlan` mit EINER Position).
// ============================================================
import { clean } from "../../lib/format.js";
import { normName } from "./logic.js";

const R2 = (x) => Math.round((Number(x) || 0) * 100) / 100;

/**
 * Was auf die Baustelle MUSS : je geplantem Artikel
 *   { artikelId, name, einheit, geplant, draussen, noch, imLager, vorschlag, geplantJa: true, imBestand }
 *  · draussen  = was heute offen auf dieser Baustelle ist (Gruppe, sonst 0)
 *  · noch      = max(0, geplant − draussen)
 *  · vorschlag = min(noch, imLager) — die Menge, die der Knopf vorschlägt
 * Dazu, auf Wunsch (Scan oder Auswahl), ein NICHT geplanter Artikel
 * (`extra`: [artikelId]) mit geplant 0.
 * Reihenfolge : was noch fehlt zuerst, dann nach Name.
 */
export function ausgabeListe({ planZeilen = [], gruppe = null, frei = new Map(), inventar = [], extra = [] } = {}) {
  const offen = new Map(((gruppe && gruppe.positionen) || []).map((p) => [p.artikelId, p]));
  const out = [];
  const gesehen = new Set();
  for (const z of planZeilen || []) {
    const id = z.artikelId || null;
    if (id) gesehen.add(id);
    const draussen = id && offen.has(id) ? R2(offen.get(id).menge) : 0;
    const imLager = id ? R2(frei.get(id) || 0) : 0;
    const noch = R2(Math.max(0, (Number(z.menge) || 0) - draussen));
    out.push({ artikelId: id, name: z.name, einheit: z.einheit || "Stück", geplant: R2(z.menge), draussen, noch, imLager,
      vorschlag: R2(Math.min(noch, imLager)), geplantJa: true, imBestand: !!z.imBestand && !!id });
  }
  const artById = new Map((inventar || []).map((a) => [a.id, a]));
  for (const id of extra || []) {
    if (!id || gesehen.has(id) || !artById.has(id)) continue;
    gesehen.add(id);
    const a = artById.get(id);
    const draussen = offen.has(id) ? R2(offen.get(id).menge) : 0;
    const imLager = R2(frei.get(id) || 0);
    out.push({ artikelId: id, name: a.name, einheit: a.einheit || "Stück", geplant: 0, draussen, noch: 0, imLager,
      vorschlag: imLager > 0 ? 1 : 0, geplantJa: false, imBestand: true });
  }
  return out.sort((x, y) => ((y.noch > 0) - (x.noch > 0)) || String(x.name).localeCompare(String(y.name), "de"));
}

/** Zähler der Ausgabe-Liste : wie viele Artikel noch fehlen, wie viele schon ganz draußen sind. */
export function ausgabeStand(liste = []) {
  const geplant = liste.filter((z) => z.geplantJa);
  return { artikel: geplant.length, fehlen: geplant.filter((z) => z.noch > 0).length,
    komplett: geplant.filter((z) => z.noch <= 0).length };
}

/**
 * Die Baustellen der Ansicht : die mit Material draußen (Gruppen) und die
 * AKTIVEN Baustellen mit Plan, auf denen noch nichts ist (leere Gruppe,
 * damit der Lagerist sie öffnen und die Ausgabe beginnen kann).
 * Ein Filter auf Stand « offen/zurück/überfällig » zeigt nur echte Gruppen.
 */
export function baustellenMitPlan(gruppen = [], planListe = new Map(), aktive = [], { status = "", baustelle = "", suche = "" } = {}) {
  if (clean(status)) return gruppen;
  const da = new Set((gruppen || []).map((g) => normName(g.baustelle)));
  const bsListe = (Array.isArray(baustelle) ? baustelle : [baustelle]).filter((b) => clean(b)).map(normName);
  const q = normName(suche);
  const extra = [];
  for (const b of aktive || []) {
    const k = normName(b);
    if (!clean(b) || da.has(k)) continue;
    const zeilen = (planListe && planListe.get(k)) || [];
    if (!zeilen.length) continue;
    if (bsListe.length && !bsListe.includes(k)) continue;
    if (q && !k.includes(q) && !zeilen.some((z) => normName(z.name).includes(q))) continue;
    da.add(k);
    extra.push({ baustelle: clean(b), positionen: [], zurueck: [], positionenOffen: 0, mengeOffen: 0,
      ueberfaellig: 0, aeltesteTage: null, personen: [], nurPlan: true });
  }
  extra.sort((x, y) => x.baustelle.localeCompare(y.baustelle, "de"));
  return [...gruppen, ...extra];
}

/** Ein gescannter Artikel auf dieser Baustelle : in welcher Liste steht er ? */
export function scanZiel(artikelId, { ausgabe = [], gruppe = null } = {}) {
  const imPlan = ausgabe.some((z) => z.artikelId === artikelId && z.geplantJa);
  const draussen = ((gruppe && gruppe.positionen) || []).some((p) => p.artikelId === artikelId);
  return { imPlan, draussen };
}

// ============================================================
//  DIE BILANZ EINER BAUSTELLE (Inhaber 02.11. : « il doit savoir ce qui doit
//  être donné, ce qui doit être retourné, ce qui manque, ce qui est
//  défectueux, ce qui est problématique »).
//
//  Nichts Neues gespeichert : gelesen wird, was das Magazin schon trägt —
//  Plan-Liste, offene Positionen, Rückgabe-Buchungen mit Zustand, Verlust-
//  und Schaden-Buchungen, offene « Nicht erhalten »-Meldungen (`offeneMeldungen`,
//  der einzige Richter). Rein, ohne Datum implizit.
// ============================================================
const echt = (b) => b && !b.storniert && !b.fehlgeschlagen && b.quelle !== "storno" && b.quelle !== "fehlschlag"
  && !b.stornoVon && !b.fehlschlagVon;
/** Rückgabe-Zustände, die ein Problem sind (gebraucht ist keins). */
export const ZUSTAND_DEFEKT = Object.freeze(["defekt", "beschaedigt", "unvollstaendig"]);
export const ZUSTAND_WORT = Object.freeze({ defekt: "defekt", beschaedigt: "beschädigt", unvollstaendig: "unvollständig" }); export const zustandWort = (z) => ZUSTAND_WORT[z] || z;   // P074-F2 : le mot, pas le code

/**
 * @returns {{ zuGeben, zurueck, fehlt, defekt, probleme, zaehler }}
 *  zuGeben  : Ausgabe-Zeilen mit noch > 0
 *  zurueck  : offene Positionen (draußen)
 *  fehlt    : [{ art, name, menge?, text }] — Lager reicht nicht, nicht im Bestand,
 *             « nicht erhalten » gemeldet, als Verlust gebucht
 *  defekt   : [{ name, menge, zustand, text, ts }] — Rückgabe defekt/beschädigt/unvollständig, Schaden
 *  probleme : [{ art, name, text }] — überfällig, Rückgabe in Prüfung
 */
export function baustelleBilanz({ baustelle, ausgabe = [], gruppe = null, bewegungen = [], meldungen = [], inventar = [] } = {}) {
  const k = normName(baustelle);
  const name = new Map((inventar || []).map((a) => [a.id, a.name]));
  const nameVon = (id, fallback) => name.get(id) || fallback || id || "—";
  const zuGeben = ausgabe.filter((z) => z.geplantJa && z.noch > 0);
  const zurueck = ((gruppe && gruppe.positionen) || []).slice();
  const fehlt = [], defekt = [], probleme = [];
  for (const z of ausgabe) {
    if (!z.geplantJa || !(z.noch > 0)) continue;
    if (!z.imBestand) fehlt.push({ art: "bestand", name: z.name, menge: z.noch, text: "nicht im Lagerbestand" });
    else if (z.imLager < z.noch) fehlt.push({ art: "lager", name: z.name, menge: R2(z.noch - z.imLager), text: `im Lager nur ${z.imLager} von ${z.noch}` });
  }
  for (const m of meldungen || []) {
    if (!m || normName(m.baustelle) !== k) continue;
    fehlt.push({ art: "nichtErhalten", name: nameVon(m.artikelId, m.artikel), text: `nicht erhalten — gemeldet${m.person ? " von " + m.person : ""}` });
  }
  for (const b of bewegungen || []) {
    if (!echt(b) || normName(b.baustelle) !== k) continue;
    if (b.typ === "verlust") fehlt.push({ art: "verlust", name: nameVon(b.artikelId), menge: R2(b.menge), text: "als Verlust gebucht", ts: b.ts || null });
    else if (b.typ === "schaden") defekt.push({ name: nameVon(b.artikelId), menge: R2(b.menge), zustand: "schaden", text: "Schaden gebucht", ts: b.ts || null });
    else if (b.typ === "rueckgabe" && ZUSTAND_DEFEKT.includes(b.zustand))
      defekt.push({ name: nameVon(b.artikelId), menge: R2(b.menge), zustand: b.zustand, text: `zurück ${ZUSTAND_WORT[b.zustand]}${b.einheitNr != null ? " #" + b.einheitNr : ""}`, ts: b.ts || null });
  }
  for (const p of zurueck) {
    if (p.ueberfaellig) probleme.push({ art: "ueberfaellig", name: p.name, text: `Rückgabe überfällig${p.alterTage != null ? ` (seit ${p.alterTage} Tagen draußen)` : ""}` });
    if (p.inPruefung > 0) probleme.push({ art: "pruefung", name: p.name, text: `${p.inPruefung} vom Mitarbeiter zurückgemeldet — wartet auf Prüfung` });
  }
  defekt.sort((x, y) => String(y.ts || "").localeCompare(String(x.ts || "")));
  return { zuGeben, zurueck, fehlt, defekt, probleme,
    zaehler: { zuGeben: zuGeben.length, zurueck: zurueck.length, fehlt: fehlt.length, defekt: defekt.length, probleme: probleme.length } };
}
