// ============================================================
//  PLANSPIEL-FASSUNG · GESTE — UN CAS, UNE SEULE DÉCISION (24.12.2026). Deux personnes ouvrent le même Fall : le premier Ja compte, l'autre voit
//  lequel, et par qui. Sans migration : le Verlauf refuse déjà au serveur deux lignes de la même id (verlauf_anhaengen, event_idempotenz).
//    · « uebernahme_begonnen », id ueb-<Fall>-<n> : écrite juste avant le premier pas. Une seule personne reçoit { neu: 1 } pour ce n.
//    · « uebernahme_fertig »,   id uef-<Fall>-<n> : ce qui est fait. ganz et teilweise ferment le Fall pour qui l'avait lu avant ; nichts et zurueck le rouvrent.
//    · Pas de « fertig » après cinq minutes (téléphone mort en route) : le n suivant est libre, et la feuille relit d'abord le plan.
//  Sans Fall (la page du Planspiel ne le dit pas), ou Verlauf éteint : null, la feuille d'hier.
//  Au Verlauf : un hachage du Fall et le titre du Weg sans nom de personne (vertrag.js#wegFuerVerlauf), jamais celui du Fall : il peut nommer un
//  document qu'un autre profil n'a pas à lire. « gleich » : le hachage du Weg, pour dire à l'autre si c'est le même que le sien. Le serveur pose lui-même qui et quand.
// ============================================================
import { alsGetan } from "../vorschlagWort.js";
export const BEGONNEN = "uebernahme_begonnen", FERTIG = "uebernahme_fertig", ABLAUF_MS = 5 * 60000, WARTE_MS = 12000;
const txt = (x) => String(x ?? "").trim(), n1 = (n) => (n === 1 ? "1 Schritt" : `${n} Schritten`);
export const STUMM = "Der Server sagt gerade nicht, ob jemand anderes diesen Fall übernimmt. Es wurde nichts geändert. Bitte noch einmal versuchen.";
const FREMD = "Jemand anderes hat diesen Fall eben übernommen. Es wurde nichts geändert.";

/** Le Fall en 16 signes, toujours les mêmes ; ni Baustelle ni Kennzeichen dans l'id. */
export function kennungVon(fall) {
  const h = (saat) => { let x = saat >>> 0; for (const c of txt(fall)) { x ^= c.codePointAt(0); x = Math.imul(x, 0x01000193) >>> 0; x = (x ^ (x >>> 15)) >>> 0; } return x.toString(16).padStart(8, "0"); };
  return h(0x811c9dc5) + h(0x1b873593);
}
/** Les lignes du Verlauf de ce Fall → la dernière prise : { nr, marke, von, profil, weg, seit, stand, um, fertig, alle } ; null : personne encore. PUR. */
export function standVon(zeilen, k) {
  let b = null; const L = Array.isArray(zeilen) ? zeilen : [], nrVon = (z, art) => { const m = new RegExp(`^${art}-${k}-(\\d{1,6})$`).exec(txt(z && z.id)); return m ? Number(m[1]) : 0; };
  for (const z of L) { const nr = z && z.aktion === BEGONNEN ? nrVon(z, "ueb") : 0; if (nr && (!b || nr > b.nr)) { const d = z.details || {}; b = { nr, marke: txt(d.marke), von: txt(z.akteur), profil: txt(d.profil), weg: txt(d.weg), gleich: txt(d.gleich), seit: Date.parse(z.ts), stand: "" }; } }
  if (!b) return null;
  const f = L.find((z) => z && z.aktion === FERTIG && nrVon(z, "uef") === b.nr);
  return f ? { ...b, stand: txt(f.nachher) || "teilweise", um: Date.parse(f.ts), fertig: Number((f.details || {}).fertig) || 0, alle: Number((f.details || {}).alle) || 0, wartet: Number((f.details || {}).wartet) || 0 } : b;
}
const uhr = (ms) => (Number.isFinite(ms) ? new Date(ms).toLocaleString("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "");
/** Qui a la main, si ce n'est pas moi → { art: "laeuft"|"entschieden"|"teilweise", titel, satz } ; null : libre. `basis` : jusqu'où ma liste a lu (ms). PUR. */
export function sperreVon(s, { marke, basis, jetzt, eigen = "" }) {
  if (!s || s.marke === marke) return null;
  const name = s.von.includes("@") ? "" : s.von, wer = name ? `${name}${s.profil && s.profil !== name ? ` (${s.profil})` : ""}` : s.profil || "jemand anderem", weg = s.weg ? `„${s.weg}“, ` : "", dazu = `${eigen && eigen === s.gleich ? "Das ist derselbe Weg wie deiner. " : ""}Hier wurde nichts geändert.`;   // nur das Sichere: die Seite und « Entscheidungen » können denselben Weg anders nennen
  if (!s.stand) return jetzt - s.seit < ABLAUF_MS ? { art: "laeuft", nr: s.nr, titel: "Wird gerade übernommen", satz: `${weg}von ${wer}, seit ${uhr(s.seit)} Uhr. ${dazu}` } : null;
  if (!["ganz", "teilweise"].includes(s.stand) || !(s.um > basis)) return null;
  const rest = s.alle ? `${s.fertig} von ${n1(s.alle)} ${s.fertig === 1 ? "ist" : "sind"} erledigt` : "";
  if (s.stand === "teilweise" && s.wartet && s.fertig + s.wartet >= s.alle) return { art: "entschieden", nr: s.nr, titel: "Schon entschieden", satz: `${weg}von ${wer}, ${uhr(s.um)} Uhr. ${rest}, ${s.wartet === 1 ? "einer wartet" : `${s.wartet} warten`} dort noch auf Netz. ${dazu}` };   // der Rest geht von dort hinaus: niemand macht ihn ein zweites Mal
  return s.stand === "ganz" ? { art: "entschieden", nr: s.nr, titel: "Schon entschieden", satz: `${weg}von ${wer}, ${uhr(s.um)} Uhr. Alles davon ist erledigt. ${dazu}` }
    : { art: "teilweise", nr: s.nr, titel: "Schon entschieden, noch nicht fertig", satz: `${weg}von ${wer}, ${uhr(s.um)} Uhr. ${rest ? `${rest}. ` : ""}${dazu}` };
}

/** Le Verlauf du serveur. null : éteint, ou pas en table ; rien ne peut réserver, la feuille reste celle d'hier. */
export async function echteTuer() {
  const [T, { verlaufGanzAus }] = await Promise.all([import("../../../lib/verlaufTabelle.js"), import("../../../lib/verlaufGanzAus.js")]);
  if (verlaufGanzAus() || !["tables", "dual"].includes(T.verlaufModus())) return null;
  return { lesen: async (ref) => (await T.tabelleLesen({ ref, max: 200 })).eintraege, schreiben: (e) => T.tabelleAnhaengen(e) };
}
const frist = (p) => { let t; return Promise.race([p, new Promise((_, nein) => { t = setTimeout(() => nein(new Error("keine Antwort")), WARTE_MS); })]).finally(() => clearTimeout(t)); };

/**
 * La main sur UN Fall. `stand` : l'heure de la lecture qui montre ce Fall ; décidé après elle par quelqu'un d'autre → fermé.
 * lage() → sperre | null ; nehmen() → "" (à moi) ou la phrase ; fertig(erg) → ce qui est fait ; weiter() → la personne a vu, elle regarde le reste.
 */
export function einmalNeu({ fall, stand = "", weg = "", wegRoh = "", wer = () => ({}), tuer = echteTuer, jetzt = () => Date.now(), warten = (ms) => new Promise((r) => { setTimeout(r, ms); }) }) {
  const k = kennungVon(fall), ref = `uebernahme:${k}`, gleich = txt(wegRoh) ? kennungVon(alsGetan(wegRoh)) : "", marke = `${jetzt().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
  let basis = Date.parse(stand), meins = 0, letzte = null, sperre = null, bisher = null, T;
  if (!Number.isFinite(basis)) basis = jetzt();
  const tor = async () => (T === undefined ? (T = await tuer()) : T);
  const spur = (id, aktion, z) => frist(T.schreiben({ id, domaene: "planung", aktion, ref, ...z }));
  const lesen = async () => { letzte = standVon(await frist(T.lesen(ref)), k); sperre = sperreVon(letzte, { marke, basis, jetzt: jetzt(), eigen: gleich }); return sperre; };
  return {
    lage: async () => ((await tor()) ? lesen() : null),
    sperre: () => sperre,
    async nehmen() {
      try {
        if (!(await tor())) return "";
        if (await lesen()) return `${sperre.titel}: ${sperre.satz}`;
        if (letzte && letzte.marke === marke && !letzte.stand && jetzt() - letzte.seit < ABLAUF_MS) { meins = letzte.nr; return ""; }   // ma prise d'avant court encore (réponse perdue, ou fin pas encore notée)
        const w = wer();
        for (let nr = (letzte ? letzte.nr : 0) + 1, i = 0; i < 40; i += 1, nr = Math.max(nr, letzte ? letzte.nr : 0) + 1) {   // un n pris et plus lisible (Verlauf archivé) : le suivant
          const r = await spur(`ueb-${k}-${nr}`, "uebernahme_begonnen", { akteur: w.name || null, details: { marke, ...(gleich ? { gleich } : null), ...(w.profil ? { profil: w.profil } : null), ...(weg ? { weg: weg.slice(0, 160) } : null) } }).catch((e) => ({ fehler: e }));
          if (!r.fehler && Number(r.neu) > 0 && !Number(r.konflikt)) { meins = nr; return ""; }
          await lesen();   // pas la première, ou pas de réponse : le serveur sait à qui est ce n
          if (letzte && letzte.nr === nr && letzte.marke === marke) { meins = nr; return ""; }
          if (sperre) return `${sperre.titel}: ${sperre.satz}`;
          if (r.fehler) return STUMM;
        }
        return FREMD;
      } catch (e) { console.warn("[einmal]", e && e.message); return STUMM; }
    },
    /** Rejoué tant que le réseau manque (cinq minutes au plus) : sans cette ligne, le Fall resterait « wird gerade übernommen » jusqu'à la fin du délai. */
    async fertig(erg) {
      if (!meins) return false;
      const nr = meins, S = (erg && erg.schritte) || [], zahl = (w) => S.filter((s) => s.stand === w).length, davor = bisher && S.length < bisher.alle ? bisher : null; meins = 0;
      let st = erg && ["ganz", "teilweise", "nichts", "zurueck"].includes(erg.stand) ? erg.stand : "teilweise";
      if (davor && st === "nichts") st = "teilweise";   // der Rest ging nicht: was davor geschah, bleibt geschehen
      if (S.some((s) => s.stand === "zurueckgenommen" && !/aufgabe/.test(s.art || ""))) st = "zurueck";   // auch nur zum Teil zurück: der Fall ist wieder offen, alle sehen den wahren Stand
      const alle = davor ? davor.alle : S.length, fertig = st === "ganz" ? alle : Math.min(alle, (davor ? davor.fertig : 0) + zahl("erledigt")), wartet = zahl("wartet");
      bisher = st === "teilweise" ? { alle, fertig } : null;
      const zeile = () => spur(`uef-${k}-${nr}`, "uebernahme_fertig", { akteur: wer().name || null, nachher: st, details: { marke, fertig, alle, ...(wartet ? { wartet } : null), ...(weg ? { weg: weg.slice(0, 160) } : null) } });
      for (let i = 0, bis = jetzt() + ABLAUF_MS; ; i += 1) {
        try { await zeile(); return true; } catch (e) { console.warn("[einmal]", e && e.message); }
        if (jetzt() > bis) return false;
        await warten(Math.min(20000, 1000 * 2 ** i));
      }
    },
    weiter() { if (letzte && Number.isFinite(letzte.um)) basis = Math.max(basis, letzte.um); sperre = null; },
  };
}
