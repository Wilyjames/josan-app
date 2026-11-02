// ============================================================
//  VT10F · LA MESURE DU MONDE — les lecteurs que le banc maître
//  (vt10f-welt.test.js) et la dérivation de l'oracle (_orakel-ableiten.test.js)
//  PARTAGENT. Un seul code interroge les moteurs : ce que la dérivation écrit
//  dans orakel.json est donc, par construction, ce que le banc relira — le
//  même `berechneLohnMonat`, le même `rentabilitaetJeBaustelle`, la même
//  `baustellenBasis` que les écrans.
//
//  À BLANC : rien ici ne touche une base, un réseau ou un navigateur. Le monde
//  vit dans MEM (welt.js), le calendrier se rejoue par les portes (kalender.js)
//  et le temps est piloté par le banc appelant (`vi.useFakeTimers`).
// ============================================================
import { sGet } from "../../../lib/storage.js";
import { allEinsaetze } from "../../../lib/woche.js";
import { dayDate } from "../../../lib/dates.js";
import { normFin, buildGeld } from "../../../lib/geld.js";
import { planungRepository } from "../../../data/repositories/planung.js";
import { berechneLohnMonat, mitAbzuegen, abzuegeJeMitarbeiter } from "../../../modules/lohn/logic.js";
import { kategorienAusDaten } from "../../../modules/lohn/nachweis.js";
import { bueroRepository } from "../../../modules/lohn/buero.js";
import { kraftstoffRepository } from "../../../modules/kraftstoff/repository.js";
import { sonstigeAntraegeRepository } from "../../../modules/antraege/repository.js";
import { verwaltungRepository } from "../../../modules/verwaltung/repository.js";
import { statistikRepository } from "../../../modules/statistik/repository.js";
import { baustellenBasis, rentabilitaetJeBaustelle } from "../../../modules/statistik/logic.js";
import { abgeleiteteKosten } from "../../../modules/statistik/sammler.js";
import { weltBauen, stammdatenLesenNorm, DATENSATZ, baustelleName } from "./welt.js";
import { kalenderSpielen } from "./kalender.js";

export const KEYS = ["B01", "B02", "B03", "B04"];
export const MONATE = DATENSATZ.periode.monate;
/** L'ancre de la période : « jahr » 2026 couvre les deux mois du monde. */
export const ANKER = new Date(2026, 9, 15);
export const E2 = (x) => Math.round((+x || 0) * 100) / 100;

/** Bâtit le monde, joue le calendrier jusqu'à `bis`, et rend l'état que
 *  l'écran composerait — exactement le geste de VT-LNS. */
export async function mondeJusqua(bis) {
  await weltBauen();
  await kalenderSpielen(bis);
  const index = await planungRepository.listWeeks();
  const weeks = [];
  for (const tag of index || []) weeks.push(await planungRepository.readWeek(tag));
  const sd = await stammdatenLesenNorm();
  const data = { weeks, stammdaten: sd };
  const einsaetze = allEinsaetze(data)
    .map((e) => ({ ...e, date: dayDate(e.monday, e.tag) })).filter((e) => e.date);
  const u = await verwaltungRepository.uebersicht();
  const stat = await statistikRepository.uebersicht();
  const W = {
    weeks, sd, data, einsaetze, uebersichtV: u, stat,
    ist: await sGet("state:ist", {}),
    konfig: await sGet("state:lohnkonfig", {}),
    merk: await sGet("state:nachweis", {}),
    antraege: await sGet("state:antraege", []),
    sonstige: (await sonstigeAntraegeRepository.uebersicht()).antraege || [],
    schulungen: u.schulungen || [],
    buero: await bueroRepository.liste(),
    fin: normFin(await sGet("state:finanzen", null)),
  };
  W.geld = buildGeld(data, W.fin, { ist: W.ist, fuelwk: {} });
  W.kostenPositionen = [
    ...abgeleiteteKosten({
      material: await sGet("state:material", {}),
      fuelreq: await sGet("state:fuelreq", {}),
      verwaltung: u,
      fuhrpark: await sGet("state:fuhrpark", {}),
      unterkunft: await sGet("state:unterkunft", {}),
      bisMonat: MONATE[MONATE.length - 1],
      mitarbeiter: sd.mitarbeiter,
    }),
    ...(u.kostenPositionen || []),
    ...(stat.eigeneKosten || []),
  ];
  W.rent = rentabilitaetJeBaustelle({
    einsaetze: W.geld.all, lohnBy: W.geld.lohnBy, fuelBy: {}, erloes: W.geld.erloes,
    lohnTeile: W.geld.lohnTeileBy, kostenPositionen: W.kostenPositionen,
    decisions: stat.zuordnungen, periode: "jahr", ankerIso: ANKER,
    einstellungen: stat.einstellungen,
  });
  return W;
}

/** Le Lohn-Monat de la surface CHANTIER, tel que l'écran de la paie le
 *  construit : les Einsätze, les catégories payées, puis les retenues. */
export async function lohnMonat(W, monat) {
  const kats = new Map();
  for (const m of DATENSATZ.mitarbeiter) {
    const ma = W.sd.mitarbeiter.find((x) => x.id === m.id);
    kats.set(ma.name, kategorienAusDaten({ monat, ma, antraege: W.antraege,
      schulungen: W.schulungen, einsaetze: W.einsaetze,
      feiertage: W.sd.zuschlaege.feiertage }));
  }
  const res = berechneLohnMonat({ einsaetze: W.einsaetze, sd: W.sd, konfig: W.konfig,
    ist: W.ist, monat, kategorienJeMa: kats });
  const kraftstoff = await kraftstoffRepository.lohnabzuege(monat);
  return mitAbzuegen(res, abzuegeJeMitarbeiter({ antraege: W.sonstige, kraftstoff, monat }));
}

/** Le monde complet avec ses deux Lohn-Monate — le geste du `beforeAll`. */
export async function mondeMitLohn(bis = DATENSATZ.periode.bis) {
  const W = await mondeJusqua(bis);
  W.monat = {};
  for (const m of MONATE) W.monat[m] = await lohnMonat(W, m);
  return W;
}

/** Le Lohn agrégé PAR BAUSTELLE, tel que le Statistiker le reçoit. */
export const basis = (W) => baustellenBasis({ einsaetze: W.geld.all, lohnBy: W.geld.lohnBy,
  fuelBy: {}, erloes: W.geld.erloes, lohnTeile: W.geld.lohnTeileBy,
  periode: "jahr", ankerIso: ANKER });
export const zeile = (W, key) => W.rent.zeilen.find((z) => z.baustelle === baustelleName(key));
