// C2-PS-INTERIEURS-3 · 22.12.2026 — scènes INVENTÉES des lieux sans fichier à eux.
import { lesenInnenAblauf } from "../../ablauf.js";
import KATALOG from "../../../ablaeufeKatalog1217.gen.json";
const o = (id, art, titel, zustandText, werte = {}) => ({ id, art, titel, zustand: zustandText, zustandText, stand: null, werte, innen: null }), stand = { heute: "2026-12-22", kw: "2026-W52", quellen: {} };
const innen = (id, titel, objekte, nichtGelesen = []) => ({ domaene: id, titel, stand, objekte, links: [], ablaeufe: [], signale: [], gesten: [], nichtGelesen });
const B = (id, titel, st) => o(`bereich:${id}`, "bereich", titel, `Stopp: ${st}`, { selbststaendigkeit: "Stufe 4 · Allein mit Einspruch", ablaeufe: 60, gestoppt: "0 von 60" });
export const AUTOPILOT = { domaene: "zentrale", titel: "Autopilot / Vernetzung", stand, quartiere: [
  { id: "quartier:eingestellt", titel: "Eingestellt", darf: true, innen: innen("quartier:eingestellt", "Eingestellt", [B("komm", "Kommunikation", "läuft"), B("verw", "Verwaltung", "läuft"), B("plan", "Planung", "gestoppt"), B("geld", "Geld", "teilweise gestoppt"), o("bereich:lohn", "bereich", "Lohn", "Lohn: manuell")]) },
  { id: "quartier:getan", titel: "Getan", darf: true, innen: innen("quartier:getan", "Getan", [o("auftrag:1", "auftrag", "Erinnern", "wartet auf Ja"), o("auftrag:2", "auftrag", "Glocke senden", "ausgeführt")]) }] };
export const QUARTIERE = { domaene: "quartiere", titel: "Quartiere", stand, quartiere: [
  { id: "quartier:garage", titel: "Garage", darf: true, innen: innen("quartier:garage", "Garage", [o("fahrzeug:1", "fahrzeug", "XX-TE 1", "frei"), o("fahrzeug:2", "fahrzeug", "XX-TE 2", "in der Werkstatt")]) },
  { id: "quartier:lager", titel: "Lager", darf: true, fehlt: "Daten fehlen", innen: innen("quartier:lager", "Lager", [], [{ id: "material", text: "Lager: nicht gelesen." }]) }, { id: "quartier:katalog", titel: "Katalog", darf: false, innen: { verweigert: true } }] };
/** Un vrai Ablauf du Katalog à cinq pas, avec un Auftrag inventé à son deuxième pas. */
export function ablaufInnen() {
  for (const a of KATALOG.ablaeufe) if (a.schritte.length === 5 && a.profil !== "lohn" && a.schritte[1].gesteId && a.schritte[1].gesteId !== a.schritte[0].gesteId) {
    const r = lesenInnenAblauf({ auftraege: [{ id: "x1", ablauf: a.id, schritt: a.schritte[1].gesteId, status: "wartet_ja", stufe: 3, erstellt_am: "2026-12-22T08:00:00Z" }] }, { profil: "chefin", heute: "2026-12-22", ziel: a.id, rechte: ["lage", "plan"] });
    if (r.objekte && r.objekte.filter((x) => x.art === "schritt").length === 5 && r.objekte.some((x) => x.art === "auftrag")) return r;
  }
  throw new Error("kein Ablauf");
}
