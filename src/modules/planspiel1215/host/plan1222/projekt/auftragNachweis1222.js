// ============================================================
//  PLANSPIEL · plan1222/projekt/auftragNachweis1222.js (C2-KONZEPT-RECHTE P3, 22.12.2026) — concept V2 §7.7 et §7.9 : le justificatif de
//  faisabilité d'un « Neuer Auftrag » joué dans « Wenn? », et sa remise à la Disposition. Clé planspiel:wenn_neues_projekt_1222.
//  Aucun calcul neuf : tout vient du résultat de wennEinsModell1222.js (la combinaison entière, sur une copie) ; « anderer Tag » rejoue
//  la même combinaison avec ce seul jour changé. Remise : la Glocke de l'app (dispo:einsatzleiter), au geste, sans aucun nom.
// ============================================================
import * as M from "../../wennEinsModell1222.js";
import { funktionText } from "../../../../v2/ansicht/szenarienEcht/modell.js";
import { schichtSegment, stundenText } from "../../../../v2/kern/zeit.js";
import { kuerzel } from "./nachweisBlatt1222.js";

const liste = (x) => (Array.isArray(x) ? x : []);
const personenVon = (e) => liste(e.posten).reduce((s, p) => s + (Number(p.anzahl) || 0), 0);
const minutenVon = (e) => { try { const s = schichtSegment(e.tag, e.uhr.von, e.uhr.bis); return s.bis - s.von; } catch { return 0; } };
const schlechter = (z) => z.vorher !== "neu" && z.nachher !== "entfaellt" && (M.RANG[z.nachher] ?? 0) > (M.RANG[z.vorher] ?? 0);

/** Une ligne par Auftrag joué. `r` : le résultat de la combinaison E ; `null` si rien à justifier. */
export function nachweiseAus(E, r, jetztMs) {
  if (!r || r.fehler || !Array.isArray(r.zeilen)) return [];
  const auftraege = liste(E).filter((e) => e.art === "auftrag");
  return auftraege.map((e) => {
    const Z = r.zeilen.filter((x) => x.auftrag === e.id); if (!Z.length) return null;   // plusieurs jours : le plus difficile dit le résultat
    const tage = M.auftragTage(e), z = Z.reduce((a, x) => ((M.RANG[x.nachher] ?? 99) > (M.RANG[a.nachher] ?? 99) ? x : a)), alle = (f) => [...new Set(Z.flatMap((x) => liste(f(x))))], reserven = Z.map((x) => x.reserve ?? null);
    const mit = r.zeilen.filter(schlechter);
    const risiko = [...Z.filter((x) => x.nachher !== "bereit"), ...mit].sort((a, b) => a.von - b.von)[0] || null;
    return { e, id: e.id, tage: tage.length, tag: tage.map(M.tagText).join(", "), uhr: `${e.uhr.von}–${e.uhr.bis} Uhr`, posten: e.posten.map((p) => `${p.anzahl} × ${funktionText(p.funktion)}`).join(", ") + (e.fahrzeug ? ", mit Fahrzeug" : ""),
      stunden: stundenText(Z.reduce((s, x) => s + x.minuten, 0)), ergebnis: z.nachher, gebraucht: personenVon(e) * tage.length, besetzt: Z.reduce((s, x) => s + Math.min(personenVon(e), liste(x.ersatz).length), 0), team: alle((x) => x.ersatz), vorbehalt: alle((x) => x.vorbehalt), fehlt: alle((x) => x.fehlt), reserve: reserven.some((x) => x == null) ? null : Math.min(...reserven),
      schlechter: mit.map((x) => ({ wo: x.wo, wann: x.wann, nachher: x.nachher })), risiko: risiko ? { wo: risiko.wo, wann: risiko.wann } : null,
      zusammen: liste(E).length > 1, nichtGelesen: liste(r.nichtGelesen), stand: M.uhrText(Math.floor(jetztMs / 60000)) };
  }).filter(Boolean);
}

/** Ce qui compte dans un justificatif remis : s'il change, il est à revoir (§7.9). L'heure du contrôle n'en fait pas partie. */
export const kern = (n) => JSON.stringify([n.ergebnis, n.besetzt, n.team, n.vorbehalt, n.fehlt, n.reserve, n.schlechter, n.risiko, n.nichtGelesen, n.zusammen]);

/** La Probe pour « Neues Projekt ». */
export const probeAusAuftrag = (e) => ({ von: M.auftragTage(e)[0], tage: M.auftragTage(e).length, personen: personenVon(e), stundenJeTag: minutenVon(e) / 60 });

/** Date négociable (§7.7) : la même combinaison, cet Auftrag à un autre jour. → [{ tag, id, ergebnis, schlechter, fehlt }] dans l'ordre des jours. */
export async function andereTage(b, E, e, rechnen, { weiter = () => true } = {}) {
  const aus = [];
  for (const t of M.auftragVorgaben(b).tage) {
    if (M.auftragTage(e).includes(t.id) || !weiter()) continue;
    const f = { ...e, tag: t.id, ...(e.tage ? { tage: [t.id] } : {}) };
    if (!M.auftragMoeglich(b, f)) continue;
    const r = await M.durchspielenAsync(b, liste(E).map((x) => (x.id === e.id ? f : x)), rechnen);
    const z = r && !r.fehler ? r.zeilen.find((x) => x.auftrag === e.id) : null;
    aus.push({ id: t.id, tag: t.name, ergebnis: z ? z.nachher : null, schlechter: z ? r.zeilen.filter(schlechter).length : null, fehlt: z ? z.fehlt : [] });
  }
  return aus;
}

const kurz = (l, n = 3) => (l.length > n ? `${l.slice(0, n).join("; ")} und ${l.length - n} weitere` : l.join("; "));
/** La Glocke pour l'Einsatzleitung : jamais un nom de personne ni une Baustelle (seulement comptées) ; `blatt` : le justificatif entier. */
export function meldungAus(n, blatt = null) {
  const satz = [`${n.uhr}, ${n.posten} (${n.stunden}).`, `Ergebnis: ${M.zustandText(n.ergebnis)}.`,
    `Team: ${n.besetzt} von ${n.gebraucht} ${n.tage > 1 ? `Plätzen an ${n.tage} Tagen besetzt` : "gefunden"}${n.reserve == null ? "" : `, ${n.reserve} weitere frei`}.`,
    n.vorbehalt.length ? `Noch zu prüfen bei ${n.vorbehalt.length} ${n.vorbehalt.length === 1 ? "Person" : "Personen"}.` : "",
    n.fehlt.length ? `Es fehlt: ${kurz(n.fehlt)}.` : "", n.schlechter.length ? `Dadurch ${n.schlechter.length === 1 ? "wird 1 geplante Schicht" : `werden ${n.schlechter.length} geplante Schichten`} schwieriger.` : "Keine geplante Schicht wird schwieriger.",
    n.zusammen ? "Zusammen mit weiteren angenommenen Ereignissen gerechnet." : "", n.nichtGelesen.length ? `Nicht gelesen: ${n.nichtGelesen.join(", ")}.` : "",
    `Stand: ${n.stand}. Nur durchgespielt, nichts ist geplant. Ändert sich der Plan, neu prüfen.`,
    blatt ? "Der ganze Nachweis liegt in der Stadt im Gebäude Einsatzleiter." : ""];
  return { id: `machbarkeit-nachweis:${kuerzel(n.id)}`.slice(0, 160), an: "dispo:einsatzleiter", typ: "mitteilung", prioritaet: "wichtig",
    titel: `Machbarkeit: Neuer Auftrag ${n.tag}`, text: satz.filter(Boolean).join(" "), ziel: { view: "mein_zwilling", ...(blatt ? { nachweis: blatt } : {}) } };   // AU-6.22 : l'enregistrement entier (des ids, aucun nom)
}
const glocke = async (m) => (await import("../../../../notifications/repository.js")).notificationsRepository.sende(m);
/** Le geste « An die Disposition geben ». → { ok, grund } */
export async function anDisposition(n, { senden = glocke, blatt = null } = {}) {
  try { await senden(meldungAus(n, blatt)); return { ok: true, grund: null }; } catch { return { ok: false, grund: "Nicht gesendet. Versuch es noch einmal." }; }
}

/** Le refus de la Disposition : la raison est gardée sur la Mitteilung et au Verlauf, et revient au profil qui a joué l'Auftrag. Rien
 *  d'autre n'est exécuté. `wer` : { art, drole } ; `m` : l'id de la Mitteilung ; `n` : l'enregistrement. → { ok, grund } */
export async function nachweisAblehnen({ wer, m, n, grund }, { repo = null } = {}) {
  const g = String(grund || "").trim(); if (!g) return { ok: false, grund: "Bitte einen Grund angeben." };
  const R = repo || (await import("../../../../notifications/repository.js")).notificationsRepository;
  try { await R.ablehnen(wer, m, g); } catch (e) { return { ok: false, grund: /Bereits bestätigt/.test(String(e && e.message)) ? "In der Glocke ist der Eingang schon bestätigt. Danach lässt sich der Nachweis nicht mehr ablehnen." : "Nicht gespeichert. Versuch es noch einmal." }; }
  if (!n.rolle || n.rolle === wer.drole) return { ok: true, grund: null };
  try { await R.sende({ id: `machbarkeit-antwort:${n.kennung}:${n.id}`.slice(0, 160), an: `dispo:${n.rolle}`, typ: "mitteilung", prioritaet: "wichtig", titel: `Machbarkeit abgelehnt: Neuer Auftrag ${n.auftrag.tage.map(M.tagText).join(", ")}`, text: `Grund: ${g} Im Plan wurde nichts geändert.`, ziel: { view: "mein_zwilling" } }); }
  catch { return { ok: true, grund: "Abgelehnt. Die Rückmeldung an den Absender ging nicht raus." }; }
  return { ok: true, grund: null };
}
