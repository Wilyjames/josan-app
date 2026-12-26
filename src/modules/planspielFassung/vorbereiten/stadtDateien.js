// ============================================================
//  DIE DATEIEN DER STADT IM VORAUS (Z1, 24.12.2026) : Seite, Code und die zwei Bilder, gut 2 MB. Bisher holte der Rahmen sie erst, NACHDEM die aufgehobene Lesung da war.
//  Sie tragen ihren Fingerabdruck im Namen (public/_headers: ein Jahr haltbar): einmal geholt, liegen sie im Speicher des Browsers, der Rahmen nimmt sie von dort.
//  Nur Code und Bilder, keine Daten. Ein Fehler kostet nichts: der Rahmen holt sie dann selbst, wie bisher.
// ============================================================
import { zwillingModulAn, teilHoeren, teilLesen, STADT } from "../../../lib/zwillingModul1224.js";
import { fassungFuer } from "../../planspiel1215/host/fassungRecht1223.js";

const SEITEN = ["/planspiel-fassung/stadt.html", "/planspiel-fassung/direkt.html"];
/** Die Dateien mit Fingerabdruck, die diese Seite nennt ; [] : es ist nicht die Seite der Stadt (ohne sie gibt der Server die App). */
const schmal = () => typeof matchMedia === "function" && matchMedia("(max-width:620px)").matches;
/** Am Telefon nennt ein Bild zwei Dateien (srcset, direkt-bauen.py): geholt wird die kleine, dieselbe, die der Rahmen nimmt. Die große holt die Seite nach. */
export const dateienAus = (html, klein = schmal()) => [...new Set([...String(html).replace(/src="[^"]+" srcset="(\S+) /g, (g, k) => (klein ? `src="${k}" ` : g)).matchAll(/(?:src|href)="(\/planspiel-fassung\/[a-z]+-[0-9a-f]{8}\.(?:js|css|webp))"/g)].map((m) => m[1]))];
const BILD = /\.webp$/;   // zuerst der Code, dann die Bilder: ohne ihn steht nichts
let P = null;
export const _dateienVergessen = () => { P = null; };
/** Einmal je Sitzung ; ein Fehlschlag darf wiederholt werden. → wie viele Dateien da sind. */
export function stadtDateien({ hole = (u) => fetch(u) } = {}) {
  const eine = async (u) => { const r = await hole(u); if (!r.ok) throw new Error(`${u}: ${r.status}`); return r; };
  P = P || Promise.all(SEITEN.map(async (s) => { const l = dateienAus(await (await eine(s)).text()); for (const teil of [l.filter((u) => !BILD.test(u)), l.filter((u) => BILD.test(u))]) await Promise.all(teil.map(async (u) => (await eine(u)).arrayBuffer())); return l.length; })).then((n) => n.reduce((a, b) => a + b, 0)).catch(() => { P = null; return 0; });
  return P;
}
/** Ab dem Tippen auf « Digitaler Zwilling » (nav:zwilling_modul_1224) : zugleich mit der aufgehobenen Lesung, nicht nach ihr. Rückgabe: nicht mehr zuhören. */
export function stadtVerlangt(profil, { holen = stadtDateien } = {}) {
  if (!zwillingModulAn() || !fassungFuer(profil)) return undefined;
  const f = () => { if (teilLesen() === STADT) holen(); }; f(); return teilHoeren(f);
}
/** Datensparen am Gerät eingeschaltet: nichts auf Vorrat. */
const sparen = () => { try { return !!(navigator.connection && navigator.connection.saveData); } catch { return false; } };
/** K7 25.12.2026 : « Mein digitaler Zwilling » ist offen und die Lesung unterwegs (einstieg/Direkt.jsx). Dieselben Dateien holt die Vorbereitung ohnehin für jedes Konto des Büros (anstoss.js), nur später. */
export function dateienVorDemTippen(profil, { holen = stadtDateien, spart = sparen } = {}) { return fassungFuer(profil) && !spart() ? holen() : Promise.resolve(0); }
