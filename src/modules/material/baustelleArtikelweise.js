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
