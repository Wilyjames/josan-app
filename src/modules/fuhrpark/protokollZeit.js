// ============================================================
//  T08 (12.11.2026) · M1.ba-13 — LE PROTOCOLE VÉHICULE DATÉ APRÈS COUP.
//
//  Besoin (concept T08, validé par le propriétaire) : Übernahme et Rückgabe
//  étaient toujours horodatées « maintenant » (FahrzeugProtokollSheet → `ts`
//  posé par fuhrpark/repository.js protokollAnlegen). Une remise faite hier
//  soir et signée ce matin portait l'heure de ce matin.
//
//  CE QUI EST AJOUTÉ (interrupteur read_from["fuhrpark:protokoll_datum"] = "an") :
//    · `zeitpunkt` : l'heure DÉCLARÉE (défaut : maintenant — alors rien n'est
//      envoyé et le protocole est celui d'aujourd'hui, mot pour mot) ;
//    · `zeitpunktGrund` : le motif, obligatoire dès que l'heure déclarée a plus
//      de 15 minutes ; le futur est refusé (5 minutes de marge d'horloge) ;
//    · aucun chevauchement avec un autre détenteur ;
//    · `ts` reste l'heure de SAISIE : le Verlauf garde les deux.
//  La même règle est jugée au serveur (migration T08, déclencheur sur
//  state:fuhrpark) : ce fichier en est le jumeau client, il refuse tôt et
//  dit pourquoi, le serveur refuse pour de bon.
//
//  LE CHEVAUCHEMENT, tel qu'il se lit dans les protocoles du véhicule (non
//  révoqués), chacun à son heure (`zeitpunkt`, sinon `ts`) :
//    · le DÉTENTEUR à l'heure T = le dernier protocole avant T : Übernahme de X
//      → X ; Rückgabe → personne ;
//    · Rückgabe de M à T : refusée si le détenteur à T est un AUTRE ; refusée si
//      le protocole suivant est une Rückgabe (quelqu'un tenait encore la
//      voiture après T) ;
//    · Übernahme de M à T : refusée si le protocole suivant est la Rückgabe d'un
//      AUTRE (il la tenait encore après T). Une Übernahme sur un détenteur dont
//      aucune Rückgabe ne suit reste une remise de main en main — exactement ce
//      que l'app accepte aujourd'hui « maintenant » (R33 : la remise ne bloque
//      jamais).
//    · le kilométrage se range entre le protocole d'avant et celui d'après.
//  Pur, sauf `protokollDatumAn` (lecture du Schalter).
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const PROTOKOLL_DATUM_SCHALTER = "fuhrpark:protokoll_datum";
export const ZUKUNFT_MARGE_MIN = 5;
export const NACHTRAG_AB_MIN = 15;
export const GRUND_MIN = 5;

export function protokollDatumAn() {
  try { return schalterAn(PROTOKOLL_DATUM_SCHALTER); } catch { return false; }
}

const ms = (iso) => { const t = Date.parse(String(iso || "")); return Number.isFinite(t) ? t : null; };
/** L'heure d'un protocole : déclarée, sinon saisie. */
export const protokollWann = (p) => (p ? ms(p.zeitpunkt) ?? ms(p.ts) : null);
const wer = (p) => (p && p.maId ? "id:" + p.maId : "n:" + String((p && p.maName) || "").trim().toLowerCase());
const zeit = (t) => new Date(t).toLocaleString("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });

/** « 2026-11-11T18:30 » (champ datetime-local, heure de Berlin) → ISO UTC ; sinon null. */
export function lokalNachIso(lokal) {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(String(lokal || ""));
  if (!m) return null;
  const [, J, Mo, T, H, Mi] = m.map(Number);
  let utc = Date.UTC(J, Mo - 1, T, H, Mi);
  for (let i = 0; i < 2; i++) {   // décalage de Berlin à cet instant (heure d'été comprise)
    const teile = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Berlin", hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" })
      .formatToParts(new Date(utc)).map((x) => [x.type, x.value]));
    const gesehen = Date.UTC(+teile.year, +teile.month - 1, +teile.day, +teile.hour, +teile.minute);
    utc += Date.UTC(J, Mo - 1, T, H, Mi) - gesehen;
  }
  const d = new Date(utc);
  return isNaN(d) ? null : d.toISOString();
}
/** L'inverse, pour pré-remplir le champ : ISO → « YYYY-MM-DDTHH:MM » à Berlin. */
export function isoNachLokal(iso) {
  const t = ms(iso); if (t == null) return "";
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Berlin", hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" })
    .formatToParts(new Date(t)).map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}

/** Les protocoles du véhicule qui comptent, triés par heure (sans `ohneId`). */
function zeitleiste(protokolle, fahrzeugId, ohneId) {
  return (protokolle || []).filter((x) => x && x.fahrzeugId === fahrzeugId && !x.widerrufen && x.id !== ohneId && protokollWann(x) != null)
    .sort((a, b) => protokollWann(a) - protokollWann(b));
}
/** Les protocoles d'AVANT l'heure T (pour le contrôle du kilométrage existant). */
export function protokolleVor(protokolle, fahrzeugId, iso) {
  const T = ms(iso); if (T == null) return protokolle || [];
  return (protokolle || []).filter((x) => !x || x.fahrzeugId !== fahrzeugId || (protokollWann(x) != null && protokollWann(x) < T));
}

/** Le refus (allemand, une phrase) ou null. `p` : { fahrzeugId, art, maId, maName, km, zeitpunkt, zeitpunktGrund, id? }.
 *  Sans `zeitpunkt` : null (le protocole « maintenant » d'aujourd'hui, jugé comme avant). */
export function protokollZeitFehler(p, protokolle, jetzt = Date.now()) {
  if (!p || p.zeitpunkt == null || p.zeitpunkt === "") return null;
  const T = ms(p.zeitpunkt);
  if (T == null) return "Ungültiger Zeitpunkt für das Protokoll";
  if (T > jetzt + ZUKUNFT_MARGE_MIN * 60000) return "Ein Protokoll kann nicht in der Zukunft liegen";
  if (T < jetzt - NACHTRAG_AB_MIN * 60000 && String(p.zeitpunktGrund || "").trim().length < GRUND_MIN)
    return "Bitte begründen, warum das Protokoll nachträglich erfasst wird";
  const l = zeitleiste(protokolle, p.fahrzeugId, p.id);
  const vor = l.filter((x) => protokollWann(x) < T), nach = l.filter((x) => protokollWann(x) > T);
  const davor = vor[vor.length - 1] || null, danach = nach[0] || null;
  const ich = wer(p);
  const halter = davor && davor.art === "uebernahme" ? davor : null;
  if (p.art === "rueckgabe") {
    if (halter && wer(halter) !== ich) return `Zu diesem Zeitpunkt hatte ${halter.maName || "ein anderer Fahrer"} das Fahrzeug (Übernahme ${zeit(protokollWann(halter))})`;
    if (danach && danach.art === "rueckgabe") return `Nach diesem Zeitpunkt wurde das Fahrzeug noch zurückgegeben (${danach.maName || "—"}, ${zeit(protokollWann(danach))}) — Überschneidung`;
  } else if (p.art === "uebernahme") {
    if (danach && danach.art === "rueckgabe" && wer(danach) !== ich) return `${danach.maName || "Ein anderer Fahrer"} hatte das Fahrzeug bis ${zeit(protokollWann(danach))} — Überschneidung`;
  }
  const km = Number(p.km);
  if (danach && Number.isFinite(km) && Number(danach.km) >= 0 && km > Number(danach.km))
    return `Kilometerstand passt nicht: das spätere Protokoll (${zeit(protokollWann(danach))}) hat ${danach.km} km`;
  return null;
}
