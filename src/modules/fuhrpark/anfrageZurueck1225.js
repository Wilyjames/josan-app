// ============================================================
//  JUMEAU-3 (25.12.2026) — deux gestes du Fuhrpark ont leur retour : « Fahrzeug-Anfrage erledigen » et « Protokoll widerrufen ».
//  Anfrage : elle est de nouveau ouverte (ou garde la réponse d'avant), la réponse et sa cloche chez la personne s'en vont.
//  Protokoll : il vaut de nouveau, et le véhicule revient à la main que le protocole signé lui donne — seulement si rien n'a bougé.
//  `am` : l'heure posée par CE pas. Une autre heure → rien n'est écrit. Fichier à part : repository.js est cité par numéro de ligne.
// ============================================================
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js";
import { torWache } from "../../lib/torwache.js";
import { zuFehler } from "../../lib/monatUngelesen1224.js";
import { clean, uid } from "../../lib/format.js";
import { berlinTag } from "../../lib/dates.js";
import { herkunftFelder } from "../../lib/herkunft.js";
import { logEreignis } from "../../lib/verlauf.js";
import { queryClient } from "../../data/queryClient.js";
import { abschlussRepository } from "../abschluss/repository.js";
import { notificationsRepository } from "../notifications/repository.js";
import { zuordnungenAktualisiert } from "./logic.js";

const KV = "state:fuhrpark";   // = repository.js#FUHRPARK_KEY
const arr = (x) => (Array.isArray(x) ? x : []);
const GEAENDERT = "Inzwischen geändert: nichts zurückgenommen.";
const ANTWORT = ["status", "antwort", "erledigtAm", "entscheidung"];
const ohne = (o, felder) => Object.fromEntries(Object.entries(o).filter(([k]) => !felder.includes(k)));
export const anfrageStand = (a) => Object.fromEntries(ANTWORT.filter((k) => a && a[k] !== undefined).map((k) => [k, a[k]]));
const glockeWeg = (...ids) => { for (const id of ids) void Promise.resolve().then(() => notificationsRepository.zurueckziehen(id)).catch(() => {}); };
const frisch = () => { try { queryClient.invalidateQueries({ queryKey: ["fuhrpark"] }); } catch { /* hors React */ } };

export const fuhrparkRueckweg = seriellesRepository(KV, {
  async stand() { const S = (await sGet(KV, null)) || {}; return { anfragen: arr(S.fahrzeugAnfragen), protokolle: arr(S.protokolle), fahrzeuge: arr(S.fahrzeuge) }; },
  async anfrageZurueck({ id, am, stand, grund, akteur = "" } = {}) {
    if (!clean(grund)) throw new Error("Grund ist Pflicht");
    if (!stand) throw new Error("Der Stand von vorher ist nicht bekannt: nichts zurückgenommen.");
    const S = (await sGet(KV, null)) || {}, l = arr(S.fahrzeugAnfragen), a = l.find((x) => x && x.id === id);
    if (!a || !am || a.erledigtAm !== am) throw new Error(GEAENDERT);
    const neu = { ...ohne(a, ANTWORT), ...anfrageStand(stand) };
    await sSet(KV, { ...S, fahrzeugAnfragen: l.map((x) => (x && x.id === id ? neu : x)) });
    await logEreignis({ domaene: "fuhrpark", aktion: "fahrzeug_anfrage_wieder_offen", akteur: clean(akteur) || "Fuhrpark", grund: clean(grund), ref: id,
      vorher: a.status, nachher: neu.status || "offen", details: { maId: a.maId || null, maName: a.maName || null } });
    glockeWeg(`fz-anfrage-antwort:${id}`); frisch(); return neu;
  },
  async protokollWiederGueltig({ id, am, haltVorher, grund, akteur = "" } = {}) {
    if (!clean(grund)) throw new Error("Grund ist Pflicht");
    const S = (await sGet(KV, null)) || {}, l = arr(S.protokolle), i = l.findIndex((x) => x && x.id === id), p = l[i], fz = p && arr(S.fahrzeuge).find((f) => f && f.id === p.fahrzeugId);
    if (!p || !p.widerrufen || !am || p.widerrufTs !== am) throw new Error(GEAENDERT);
    if (!fz) throw new Error("Dieses Fahrzeug gibt es nicht mehr: nichts zurückgenommen.");
    const nachWiderruf = p.mitarbeiterIdVorher !== undefined ? (p.mitarbeiterIdVorher || null) : (p.art === "rueckgabe" ? (p.maId || null) : null);
    if ((fz.mitarbeiterId || null) !== nachWiderruf || l.some((x, j) => j > i && x && !x.widerrufen && x.fahrzeugId === p.fahrzeugId)) throw new Error("Das Fahrzeug hat inzwischen gewechselt: nichts zurückgenommen.");
    const monat = String(berlinTag(p.ts) || p.ts || "").slice(0, 7);
    if (/^\d{4}-\d{2}$/.test(monat) && await abschlussRepository.istGeschlossen(monat)) throw zuFehler(`Monat ${monat} ist geschlossen — Rückgängig nicht mehr möglich. Erst den Monatsabschluss öffnen.`);
    const ts = new Date().toISOString(), an = haltVorher || null;
    await sSet(KV, { ...S, protokolle: l.map((x) => (x && x.id === id ? ohne(x, ["widerrufen", "widerrufGrund", "widerrufVon", "widerrufTs"]) : x)),
      fahrzeuge: S.fahrzeuge.map((f) => (f && f.id === fz.id ? { ...f, mitarbeiterId: an } : f)),
      ...((an || null) === nachWiderruf ? {} : { zuordnungen: zuordnungenAktualisiert(S.zuordnungen, { id: uid(), fahrzeugId: fz.id, mitarbeiterId: an, mitarbeiterName: an && an === p.maId ? p.maName || null : null, ...herkunftFelder(clean(akteur) || "Fuhrpark") }, ts) }) });
    await logEreignis({ domaene: "fuhrpark", aktion: "fahrzeug_protokoll_wieder_gueltig", akteur: clean(akteur) || "Fuhrpark", grund: clean(grund), ref: id,
      vorher: "widerrufen", nachher: "gültig", details: { fahrzeugId: fz.id, kennzeichen: fz.kennzeichen, art: p.art, maId: p.maId || null, maName: p.maName || null } });
    glockeWeg(`fz-protokoll-widerruf:${id}`, `fz-protokoll-widerruf-ma:${id}`); frisch(); return { id };
  },
}, { nurLesen: ["stand"], wache: torWache("fuhrpark") });
