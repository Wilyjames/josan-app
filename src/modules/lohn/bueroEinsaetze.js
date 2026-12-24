// ============================================================
//  17.11.2026 · LOHN B1e — DIE EINSÄTZE FÜR DIE BÜRO-PHOTO, AUS DEM MAGAZIN GELESEN.
//  Der Büro-Schirm bekommt die Einsätze von LohnBereich gereicht ; die Photo beim Schließen
//  (buero.js#bueroKategorienGelesen) liest alles selbst. Unter lohn:buero_arbeit_vor_urlaub_1117 liest sie
//  auch den Plan — dieselbe Liste wie der Schirm (lohnEinsaetzeAus + lohnZaehltMarkiert) und das Ist.
//  AUS : `{}`, keine Lesung — die Photo von heute. Fällt eine Lesung (sGetStand : `gefallen`), wirft die
//  Funktion : es wird nichts geschlossen (Regel von bueroKategorienGelesen) — eine leere Liste hieße « kein
//  Arbeitstag » und zahlte den Urlaub doch.
// ============================================================
import { sGetStand } from "../../lib/storage.js";
import { bueroArbeitVorUrlaubAn } from "../../lib/lohnSchalter1117b1e.js";
import { abwesendSofortAn, statusMapOhneAbwesende } from "./abwesendSofort1224.js"; import { statusMapMitIst, statusMapMitAbrechnung, abrechnungGiltAn } from "./istGilt.js";

/** `{ einsaetze, ist }` für bueroKategorienJeMa, oder `{}` (Schalter AUS). */
export async function bueroEinsaetzeGelesen(sd, lies = sGetStand) {
  if (!bueroArbeitVorUrlaubAn()) return {};
  const sGet = async (key, fb) => { const { wert, gefallen } = await lies(key, fb); if (gefallen) throw new Error("Lesung gefallen : " + key); return wert; };
  const [{ wochenLesen }, { lohnEinsaetzeAus, lohnMonatKonfig, lohnZaehltMarkiert }, { statusMapAlle }] = await Promise.all([
    import("../../data/repositories/planung.js"), import("./lohnMonatQuelle.js"), import("./logic.js")]);
  const [index, konfigRoh, conf, conf2, ist] = await Promise.all([
    sGet("plan:index", []), sGet("state:lohnkonfig", {}), sGet("state:conf", {}), sGet("state:conf2", {}), sGet("state:ist", {})]);
  const weeks = (await wochenLesen(Array.isArray(index) ? index : [], { werfen: true })).filter(Boolean);
  const data = { weeks, stammdaten: sd };
  const konfig = lohnMonatKonfig(konfigRoh || {});
  const weg = konfig.nurBestaetigt && abwesendSofortAn() ? await Promise.all([sGet("state:antraege", []), sGet("state:verwaltung", {}), sGet("state:monatsabschluss", {}), sGet("state:durchfuehrung", {})]).then(([antraege, v, abschluesse, durchfuehrung]) => ({ antraege, freigaben: v && v.urlaubFreigaben, abschluesse, durchfuehrung, ist })) : {};
  const statusMap = konfig.nurBestaetigt ? statusMapMitAbrechnung(statusMapMitIst(statusMapOhneAbwesende(statusMapAlle(data, conf || {}, conf2 || {}), data, weg), ist), abrechnungGiltAn() ? await sGet("state:zeitbefunde", {}) : null, data) : null;   // 17.11 : unter lohn:ist_gilt_bestaetigt_1117
  return { einsaetze: lohnZaehltMarkiert(lohnEinsaetzeAus(data), konfig, statusMap), ist: ist && typeof ist === "object" ? ist : {} };
}
