// A4, 25.12.2026 — DAS « RÜCKGÄNGIG » EINER ABLEHNUNG. `ablehnungAufheben` (repository.js) macht aus der Ablehnung eine BESTÄTIGTE Fahrt ; wer sich nur vertan hat, will den offenen Vorschlag zurück.
// Zuerst liegt der Vorschlag wieder da, dann geht die Ablehnung : ein Abbruch dazwischen verliert nichts. Dieselbe Wache wie jede Fahrt.
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js";
import { torWache } from "../../lib/torwache.js";
import { clean } from "../../lib/format.js";
import { logEreignis } from "../../lib/verlauf.js";
import { queryClient } from "../../data/queryClient.js";
import { FAHRG_VORSCHLAG_KEY, FAHRGN_KEY, fgVorschlagRepository, monatSperrePruefen, vorschlagBereich, vorschlagWert } from "./repository.js";

const arr = (x) => (Array.isArray(x) ? x : []);
const legen = seriellesRepository(FAHRG_VORSCHLAG_KEY, {
  async zurueck(v) { const roh = await fgVorschlagRepository.roh(), alt = arr(roh.vorschlaege); if (!alt.some((x) => x && x.id === v.id)) await sSet(FAHRG_VORSCHLAG_KEY, vorschlagWert(roh, [...alt, v], vorschlagBereich(v.datum, v.baustelle))); },
}, { wache: torWache("fahrgemeinschaft") });
const nehmen = seriellesRepository(FAHRGN_KEY, {
  async weg(id) { const s = (await sGet(FAHRGN_KEY, {})) || {}; await sSet(FAHRGN_KEY, { ...s, fahrgemeinschaften: arr(s.fahrgemeinschaften).filter((x) => !(x && x.id === id && x.status === "Abgelehnt")) }); },
}, { wache: torWache("fahrgemeinschaft") });

export async function ablehnungZuruecknehmen(id, grund, akteur) {
  if (!clean(grund)) throw new Error("Grund ist Pflicht.");
  const f = arr(((await sGet(FAHRGN_KEY, {})) || {}).fahrgemeinschaften).find((x) => x && x.id === id);
  if (!f || f.status !== "Abgelehnt" || !f.quelleVorschlagId) throw new Error("Diese Ablehnung wurde inzwischen geändert. Es wird nichts zurückgenommen.");
  await monatSperrePruefen(f.datum, "Ablehnung zurücknehmen");
  const { ablehnGrund, abgelehntVon, quelleVorschlagId, ...rest } = f; void ablehnGrund; void abgelehntVon;
  await legen.zurueck({ ...rest, id: quelleVorschlagId, status: "Vorschlag", ts: new Date().toISOString() });
  await nehmen.weg(id);
  await logEreignis({ domaene: "fahrgemeinschaft", aktion: "ablehnung_aufgehoben", akteur, grund: clean(grund), ref: id, vorher: "Abgelehnt", nachher: "Vorschlag", details: { datum: f.datum, baustelle: f.baustelle } });
  try { queryClient.invalidateQueries({ queryKey: ["fahrgemeinschaft"] }); } catch { /* hors React */ }
  return true;
}
