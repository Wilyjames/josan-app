// WILY · PANNE, SCHADEN, WARTUNG IN IHRER FESTEN FORM (Z1, 25.12.2026) : fuhrWort1225.js hat Fahrzeug, Tag und Text schon getrennt ; hier liest sie dieselbe Karte wie sonst.
// Ein anderer Satz mit derselben Karte geht unverändert an ihren Leser.
// Nur diese eine Form (« Wartung eintragen bei Kombi 3 am 20.12.2026: Bremsen erledigt ») ; Türen, Recht und « Ja » bleiben die der Karte.
import { kaputtLesen } from "./rsFuhrpark.js"; import { arbeitLesen, schadenLesen } from "./fuhrpark1225.js";
export const FESTE_FORM = /^(?:Panne eintragen für|Schaden eintragen an|Wartung eintragen bei) ([^:]{3,60}): (\S.*)$/su;
const FUHR = (k) => !!k && ["fuhrpark", "chefin", "master"].includes(k.drole), FZ = { auftrag: "fahrzeug-zuweisen", recht: ["fuhrpark"] };
const teile = (lesen) => (o) => { const m = FESTE_FORM.exec(String(o.satz || "").trim()); return m ? lesen({ ...o, satz: m[1], sache: m[2].trim() }) : lesen(o); };
const karte = (id, titel, wort, ansichten, lesen) => ({ id, titel, ...FZ, ansichten, re: new RegExp(`^${wort} [^:]{3,60}: \\S`, "u"), passt: (s, w, k) => FUHR(k), lesen: teile(lesen) });
export const FESTE_KARTEN = Object.freeze([karte("fz_kaputt", "Panne eintragen", "Panne eintragen für", ["fzereignis"], kaputtLesen), karte("fz_schaden", "Schaden eintragen", "Schaden eintragen an", ["fzereignis"], schadenLesen), karte("fz_arbeit", "Wartung eintragen", "Wartung eintragen bei", ["fzwartung", "fzliste"], arbeitLesen)]);
const FEST = { fm_permis: /^Trag den Führerschein von [^,:]+ ein, .*bis \d/u };
/** Chefin und Administrator : in der Form des Fuhrparks gilt die Karte des Fuhrparks (Nummer und Klasse bleiben), nicht der allgemeine Nachweis. */
export const festeFormen = (gesten) => gesten.filter((g) => FEST[g.id]).map((g) => ({ ...g, re: FEST[g.id], passt: (s, w, k) => FUHR(k) }));
