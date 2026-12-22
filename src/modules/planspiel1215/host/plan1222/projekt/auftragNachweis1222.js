// ============================================================
//  PLANSPIEL · plan1222/projekt/auftragNachweis1222.js (C2-KONZEPT-RECHTE P3, 22.12.2026) — concept V2 §7.7 et §7.9 : le justificatif de
//  faisabilité d'un « Neuer Auftrag » joué dans « Wenn? », et sa remise à la Disposition. Clé planspiel:wenn_neues_projekt_1222.
//  Aucun calcul neuf : tout vient du résultat de wennEinsModell1222.js (la combinaison entière, sur une copie) ; « anderer Tag » rejoue
//  la même combinaison avec ce seul jour changé. Remise : la Glocke de l'app (dispo:einsatzleiter), au geste, sans aucun nom.
// ============================================================
import * as M from "../../wennEinsModell1222.js";
import { funktionText } from "../../../../v2/ansicht/szenarienEcht/modell.js";
import { schichtSegment, stundenText } from "../../../../v2/kern/zeit.js";

const liste = (x) => (Array.isArray(x) ? x : []);
const personenVon = (e) => liste(e.posten).reduce((s, p) => s + (Number(p.anzahl) || 0), 0);
const minutenVon = (e) => { try { const s = schichtSegment(e.tag, e.uhr.von, e.uhr.bis); return s.bis - s.von; } catch { return 0; } };
const schlechter = (z) => z.vorher !== "neu" && z.nachher !== "entfaellt" && (M.RANG[z.nachher] ?? 0) > (M.RANG[z.vorher] ?? 0);

/** Une ligne par Auftrag joué. `r` : le résultat de la combinaison E ; `null` si rien à justifier. */
export function nachweiseAus(E, r, jetztMs) {
  if (!r || r.fehler || !Array.isArray(r.zeilen)) return [];
  const auftraege = liste(E).filter((e) => e.art === "auftrag");
  return auftraege.map((e) => {
    const z = r.zeilen.find((x) => x.auftrag === e.id); if (!z) return null;
    const mit = r.zeilen.filter(schlechter);
    const risiko = [...(z.nachher === "bereit" ? [] : [z]), ...mit].sort((a, b) => a.von - b.von)[0] || null;
    return { e, id: e.id, tag: M.tagText(e.tag), uhr: `${e.uhr.von}–${e.uhr.bis} Uhr`, posten: e.posten.map((p) => `${p.anzahl} × ${funktionText(p.funktion)}`).join(", ") + (e.fahrzeug ? ", mit Fahrzeug" : ""),
      stunden: stundenText(z.minuten), ergebnis: z.nachher, gebraucht: personenVon(e), team: z.ersatz, vorbehalt: z.vorbehalt, fehlt: z.fehlt, reserve: z.reserve ?? null,
      schlechter: mit.map((x) => ({ wo: x.wo, wann: x.wann, nachher: x.nachher })), risiko: risiko ? { wo: risiko.wo, wann: risiko.wann } : null,
      zusammen: liste(E).length > 1, nichtGelesen: liste(r.nichtGelesen), stand: M.uhrText(Math.floor(jetztMs / 60000)) };
  }).filter(Boolean);
}

/** Ce qui compte dans un justificatif remis : s'il change, il est à revoir (§7.9). L'heure du contrôle n'en fait pas partie. */
export const kern = (n) => JSON.stringify([n.ergebnis, n.team, n.vorbehalt, n.fehlt, n.reserve, n.schlechter, n.risiko, n.nichtGelesen, n.zusammen]);

/** La Probe pour « Neues Projekt ». */
export const probeAusAuftrag = (e) => ({ von: e.tag, tage: 1, personen: personenVon(e), stundenJeTag: minutenVon(e) / 60 });

/** Date négociable (§7.7) : la même combinaison, cet Auftrag à un autre jour. → [{ tag, id, ergebnis, schlechter, fehlt }] dans l'ordre des jours. */
export async function andereTage(b, E, e, rechnen, { weiter = () => true } = {}) {
  const aus = [];
  for (const t of M.auftragVorgaben(b).tage) {
    if (t.id === e.tag || !weiter()) continue;
    const f = { ...e, tag: t.id };
    if (!M.auftragMoeglich(b, f)) continue;
    const r = await M.durchspielenAsync(b, liste(E).map((x) => (x.id === e.id ? f : x)), rechnen);
    const z = r && !r.fehler ? r.zeilen.find((x) => x.auftrag === e.id) : null;
    aus.push({ id: t.id, tag: t.name, ergebnis: z ? z.nachher : null, schlechter: z ? r.zeilen.filter(schlechter).length : null, fehlt: z ? z.fehlt : [] });
  }
  return aus;
}

const kurz = (l, n = 3) => (l.length > n ? `${l.slice(0, n).join("; ")} und ${l.length - n} weitere` : l.join("; "));
/** La Glocke pour l'Einsatzleitung : jamais un nom de personne (les réserves en portent : seulement comptées). */
export function meldungAus(n) {
  const satz = [`${n.uhr}, ${n.posten} (${n.stunden}).`, `Ergebnis: ${M.zustandText(n.ergebnis)}.`,
    `Team: ${n.team.length} von ${n.gebraucht} gefunden${n.reserve == null ? "" : `, ${n.reserve} weitere frei`}.`,
    n.vorbehalt.length ? `Noch zu prüfen bei ${n.vorbehalt.length} ${n.vorbehalt.length === 1 ? "Person" : "Personen"}.` : "",
    n.fehlt.length ? `Es fehlt: ${kurz(n.fehlt)}.` : "", n.schlechter.length ? `Dadurch schwieriger: ${kurz(n.schlechter.map((x) => `${x.wo}, ${x.wann}`))}.` : "Keine geplante Schicht wird schwieriger.",
    n.zusammen ? "Zusammen mit weiteren angenommenen Ereignissen gerechnet." : "", n.nichtGelesen.length ? `Nicht gelesen: ${n.nichtGelesen.join(", ")}.` : "",
    `Stand: ${n.stand}. Nur durchgespielt, nichts ist geplant. Ändert sich der Plan, neu prüfen.`];
  return { id: `machbarkeit-nachweis:${n.id}`.slice(0, 160), an: "dispo:einsatzleiter", typ: "mitteilung", prioritaet: "wichtig",
    titel: `Machbarkeit: Neuer Auftrag ${n.tag}`, text: satz.filter(Boolean).join(" "), ziel: { view: "mein_zwilling" } };
}
const glocke = async (m) => (await import("../../../../notifications/repository.js")).notificationsRepository.sende(m);
/** Le geste « An die Disposition geben ». → { ok, grund } */
export async function anDisposition(n, { senden = glocke } = {}) {
  try { await senden(meldungAus(n)); return { ok: true, grund: null }; } catch { return { ok: false, grund: "Nicht gesendet. Versuch es noch einmal." }; }
}
