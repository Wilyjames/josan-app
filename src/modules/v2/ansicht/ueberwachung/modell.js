// ============================================================
//  V2 · ÜBERWACHUNG · modell.js (plan 1217, V2-TERRAIN LOT R8) — l'image de la surveillance, depuis le registre et la lecture
//  serveur (zwilling_ueberwachung_stand) : par Bereich, « läuft am Server » / « nur mit offenem Browser » ; la dernière
//  publication d'un navigateur ; « nicht mehr gemeldet » compté À PART de « geschlossen », jamais comme résolu (13.3, R23).
//  Une lecture absente → « nicht gelesen », jamais 0 ni « läuft ». PUR.
// ============================================================
import { SERVER_JOBS, BROWSER, DURCH, bereichVonJob } from "./register.js";

const TAG = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
/** « Mo 14.12., 18:00 » en heure de Berlin ; illisible → null.
 *  I163d, `neu` (clé fix:v2_ueberwachung_datum_1219 AN) = anzeigeDatum, passé par l'écran : « Mo 14.12.2026, 18:00 » (TT.MM.JJJJ). */
export function zeitText(iso, neu = null) {
  const t = Date.parse(iso || "");
  if (!Number.isFinite(t)) return null;
  const f = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", weekday: "short", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  const p = Object.fromEntries(f.formatToParts(new Date(t)).map((x) => [x.type, x.value]));
  const wd = TAG[new Date(new Date(t).toLocaleString("en-US", { timeZone: "Europe/Berlin" })).getDay()];
  if (typeof neu === "function") return `${wd} ${neu(new Date(t).toISOString())}`;
  return `${wd} ${p.day}.${p.month}., ${p.hour}:${p.minute}`;
}

const zahl = (n) => (Number.isInteger(n) && n >= 0 ? n : 0);
const STATUS = { succeeded: "erfolgreich", failed: "fehlgeschlagen", running: "läuft", starting: "startet" };

export function ueberwachungBild(stand, neu = null, dazu = null) {   // I163d : `neu` = le format TT.MM.JJJJ sous la clé AN ; null = comme avant ; K-R8 1219 : `dazu` = jobs de server1219.js sous la clé écran AN ; null = registre d'hier
  const gelesen = !!(stand && Array.isArray(stand.quellen));
  const jobsGelesen = !!(stand && Array.isArray(stand.jobs));
  const jobDaten = new Map(jobsGelesen ? stand.jobs.map((j) => [j.name, j]) : []);
  const server = (Array.isArray(dazu) && dazu.length ? [...SERVER_JOBS, ...dazu] : SERVER_JOBS).map((name) => {
    const eigen = jobDaten.get(name);
    const durch = !eigen && DURCH[name] ? DURCH[name].job : null;   // enquête cron 18.12 : sans job propre, mené par un autre job
    const j = eigen || (durch ? jobDaten.get(durch) : undefined);
    return { name, bereich: bereichVonJob(name), laeuft: "am Server", durch: durch && j ? durch : null,
      zustand: !jobsGelesen ? "nicht gelesen" : !j ? "nicht eingeplant" : j.aktiv === false ? (durch ? `durch ${durch} · ausgeschaltet` : "ausgeschaltet") : durch ? `durch ${durch}` : "eingeplant",
      zeitplan: j ? j.zeitplan : null, zuletzt: j ? zeitText(j.zuletzt, neu) : null, status: j && j.status ? STATUS[j.status] || j.status : null };
  });
  const quellen = gelesen ? stand.quellen : [];
  const browser = BROWSER.map((b) => {
    const qs = b.quelle ? quellen.filter((q) => q.quelle === b.quelle) : [];
    const puls = qs.map((q) => Date.parse(q.zuletzt || "")).filter(Number.isFinite);
    return { ...b, laeuft: "nur mit offenem Browser",
      zuletzt: !b.quelle ? null : !gelesen ? "nicht gelesen" : puls.length ? zeitText(new Date(Math.max(...puls)).toISOString(), neu) : "noch keine Meldung seit dem Einschalten" };
  });
  const sum = (k) => quellen.reduce((n, q) => n + zahl(q[k]), 0);
  const faelle = gelesen ? { offen: sum("offen"), nichtMehrGemeldet: sum("nicht_mehr_gemeldet"), geschlossen: sum("geschlossen"), ohneGrund: sum("ohne_grund") } : null;
  const bereiche = [...new Set([...server.map((s) => s.bereich), ...browser.map((b) => b.bereich)])].sort((a, b) => a.localeCompare(b, "de"));
  const kompass = browser.find((b) => b.id === "kompass");
  const band = !gelesen
    ? "Überwachung nicht gelesen: ob ohne offenen Browser etwas geprüft wird, ist nicht bekannt."
    : `Nur mit offenem Browser: Kompass-Prüfungen, Assistenten, fällige Vernetzungs-Aufträge. Letzte Meldung eines Browsers: ${kompass.zuletzt}. Ob seither ein Browser offen war, ist nicht gemessen.`;
  return {
    gelesen, jobsGelesen, stand: gelesen ? zeitText(stand.stand, neu) : null, band,
    bereiche: bereiche.map((b) => ({ bereich: b, server: server.filter((s) => s.bereich === b), browser: browser.filter((x) => x.bereich === b) })),
    faelle, faelleText: faelle
      ? `${faelle.nichtMehrGemeldet} nicht mehr gemeldet · ${faelle.geschlossen} von einer Person geschlossen${faelle.ohneGrund ? ` · ${faelle.ohneGrund} geschlossen vor dem Einschalten (Grund nicht erfasst)` : ""} · ${faelle.offen} offen`
      : "nicht gelesen",
    nichtMehrGemeldetSatz: "„Nicht mehr gemeldet“ heißt nicht „erledigt“: niemand hat den Befund zuletzt gemessen.",
    schreibt: false,
  };
}

const FEHLT = new Set(["42883", "PGRST202"]);
/** La porte de lecture : `rpc` injecté par l'écran (jamais importé ici : keine-paie). Refus / absence → { fehler, code, text }. */
export async function standLesen(rpc) {
  if (typeof rpc !== "function") return { fehler: true, code: "", text: "nicht gelesen" };
  try { const d = await rpc("zwilling_ueberwachung_stand", {}); return d && Array.isArray(d.quellen) ? d : { fehler: true, code: "", text: "nicht gelesen" }; }
  catch (e) {
    const code = String((e && e.code) || "");
    return { fehler: true, code, text: code === "55000" ? "Die Überwachung ist am Server aus." : code === "42501" ? "Nur die Geschäftsführung sieht die Überwachung."
      : FEHLT.has(code) ? "Die Lesefunktion fehlt am Server (Migration nicht gesetzt): nicht gelesen." : "nicht gelesen" };
  }
}
