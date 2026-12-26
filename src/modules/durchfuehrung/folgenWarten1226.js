// ============================================================
//  Z3 · 26.12.2026 (netz:nicht_warten_1226) — LA SUITE D'UN « NICHT DURCHGEFÜHRT » NE SE PERD PAS.
//  Lu, puis prouvé en essai unitaire (pas vu au banc) : tunnel, app fermée, le constat arrivait, la note du Mitarbeiter non. Cette suite relit d'abord sa
//  propre liste ; un appareil qui ne l'a jamais lue doit attendre le serveur (on n'écrit jamais une liste vide par-dessus), et l'app fermée pendant ce temps, plus
//  personne ne la reprenait. Même risque pour la Krankmeldung ouverte par « Krank gemeldet » et pour « Fahrer fehlt ».
//  Ici (lib/warteliste.js) : rangée dès que le constat est posé, faite à sa place habituelle, retirée quand elle est finie, reprise à la prochaine ouverture.
//  Chaque étape reconnaît ce qui est déjà fait ; une reprise ne fait rien si le constat a été retiré ou changé entre-temps. AUS : le chemin d'hier (repository.js).
// ============================================================
import { warteliste } from "../../lib/warteliste.js";
import { schalterWertGemerkt } from "../../lib/schalterKarte.js";
import { ausstehendeSchreibungen, netzStummJetzt, sGet } from "../../lib/storage.js";
import { istNetzAusfall, istPanne } from "../../lib/netzAusfall.js";
import { notationRepository } from "../notation/repository.js";
import { DURCH_KEY, dwKey } from "./logic.js";

export const folgenWartenAn = () => { try { return schalterWertGemerkt("netz:nicht_warten_1226") === "an"; } catch { return false; } };
const kurz = (s) => { let h = 5381; for (const c of String(s)) h = ((h * 33) ^ c.codePointAt(0)) >>> 0; return h.toString(36); };
export const nichtsEntschieden = (e) => istNetzAusfall(e) || istPanne(e) || !!(e && (e.frist || e.kollision)) || /^Kollision|dynamically imported module|Importing a module script failed/.test(String((e && e.message) || "")) || netzStummJetzt() || (typeof navigator !== "undefined" && navigator.onLine === false);
/** Un refus se note comme avant (console) ; sans réponse, la suite entière attend. */
async function schritt(was, f) {
  try { return await f(); }
  catch (e) { if (nichtsEntschieden(e)) throw Object.assign(new Error("Failed to fetch"), { cause: e }); console.warn("[durchfuehrung] " + was, e); return { fehler: e }; }
}
/** Le constat tient-il encore ? `null` : il est lui-même encore en route. */
async function steht({ tag, name, schichtKey, ts }) {
  const s = await sGet(DURCH_KEY, {}), e = (((s && s[dwKey(tag, name)]) || {}).schichten || {})[schichtKey];
  if (e && e.st === "nicht_durchgefuehrt" && e.ts === ts) return true;
  return ausstehendeSchreibungen().some((x) => String(x.key).endsWith(DURCH_KEY)) ? null : false;
}
/** Une écriture de la suite attend encore dans la file (storage.js) : une reprise ne la verrait pas et la ferait une seconde fois. Mesuré, machine chargée : deux notes. */
const TEILE = /state:(durchfuehrung|notation|fahrgemeinschaft|fahrgemeinschaften|abw|abwesenheit|abwesenheiten|antraege)$/;
const nochInDerFile = () => ausstehendeSchreibungen().some((x) => !x.wartetAufBestaetigung && TEILE.test(String(x.key)));
const START = new Map();   // les suites de cette page : elles attendent leur tour dans le geste (après la ligne du Verlauf)
async function machen(e, wie = {}) {
  const start = START.get(e.id); if (start && start.ts === e.ts) await start.p;
  if (wie.nachgeholt) { const da = nochInDerFile() ? null : await steht(e); if (da === null) throw new Error("Failed to fetch"); if (!da) return { weg: true }; }
  const aus = {};
  if (e.krank) {
    const kr = await schritt("Krankmeldung", async () => (await import("../abwesenheit/ausDurchfuehrung.js")).krankAusDurchfuehrung({ ...e.krank, id: "krank-df-" + kurz(e.id + "|" + e.ts) }));
    aus.krankmeldung = kr && !kr.fehler ? { angelegt: !!kr.angelegt, ...(kr.grund ? { grund: kr.grund } : {}), ...(kr.benachrichtigt === false ? { benachrichtigt: false } : {}) } : { angelegt: false, grund: String((kr && kr.fehler && kr.fehler.message) || "") };
  }
  if (e.note) await schritt("Bewertung", () => notationRepository.bewertungEinmalig(e.note));
  if (e.fahrer) {
    const r = await schritt("Fahrgemeinschaft", async () => (await import("../fahrgemeinschaft/repository.js")).fahrerAusgefallen(e.fahrer.maId, e.fahrer.tag, { grund: e.fahrer.grund, akteur: e.fahrer.akteur, hintergrund: true }));
    if (r && r.fehler) (await import("../fahrgemeinschaft/kaskadeRefus.js")).fgKaskadeRefusMelden(r.fehler, "ausfall");
  }
  return aus;
}
export const folgenWarten = warteliste({ vor: "josan:durchfuehrung:folgen:warten:", takt: true, senden: machen });
const folgenId = ({ tag, name, schichtKey }) => `${dwKey(tag, name)}|${schichtKey}`;

/** Range la suite tout de suite. `los()` : c'est son tour ; `ende` : fini, ou { wartet: true } au bout de 3 s (elle continue derrière). */
export function folgenVorlegen({ tag, name, schichtKey, ts, krank = null, note = null, fahrer = null }) {
  const id = folgenId({ tag, name, schichtKey }); let los; const start = { ts, p: new Promise((ok) => { los = ok; }) }; START.set(id, start);
  const ende = folgenWarten.sendenOderWarten({ id, tag, name, schichtKey, ts, krank, note, fahrer })
    .catch((e) => { console.warn("[durchfuehrung] Folgen", e); return {}; });
  return { los: () => { los(); ende.finally(() => { if (START.get(id) === start) START.delete(id); }); return ende; } };
}
/** Le constat est retiré ou retourné : sa suite en attente n'a plus lieu d'être. */
export const folgenVerwerfen = (wo) => folgenWarten.verwerfen(folgenId(wo)).catch(() => {});
