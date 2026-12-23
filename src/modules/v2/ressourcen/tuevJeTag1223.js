// V2 · TÜV jour par jour (compte 4, 23.12.2026) — la clé `fix:v2_tuev_je_tag_1223`, livrée AUS. Hier : le TÜV est jugé une seule fois, à la fin
// de l'horizon ; un véhicule dont le TÜV finit le jeudi manque dès le lundi. AN → il sert jusqu'au premier jour refusé, plus après.
// La règle reste celle de l'app (`fahrzeugNutzungssperre`), jugée à midi de chaque jour de Berlin. Fiche : docs/schalter/fix-v2-tuev-je-tag-1223.md.
import { schalterAn } from "../../../lib/schalterKarte.js";
import { berlinMinuten, istIsoTag, plusTage, tagVon } from "../kern/zeit.js";

export const TUEV_JE_TAG_SCHALTER = "fix:v2_tuev_je_tag_1223";
export function tuevJeTagAn() {
  try { return schalterAn(TUEV_JE_TAG_SCHALTER) === true; } catch { return false; }
}

/** Le premier jour refusé, de `von` au jour de `pruefBis` compris → { ab (minute de 00:00), text } ou null (jamais refusé dans l'horizon). */
export function sperreAbTag(f, regel, von, pruefBis) {
  const ende = tagVon(pruefBis);
  for (let t = von; t <= ende; t = plusTage(t, 1)) {
    const s = regel(f, new Date(berlinMinuten(t, "12:00") * 60000));
    if (s) return { ab: berlinMinuten(t, "00:00"), text: s };
  }
  return null;
}

/** Les Ressourcen « fahrzeug » avec la fin de leur TÜV au bon jour. Refusé dès le premier jour, ou horizon illisible : rien ne change. */
export function tuevJeTag(ressourcen, { fahrzeuge = [], von = "", pruefBis = null } = {}, regel) {
  if (typeof regel !== "function" || !istIsoTag(von) || pruefBis == null) return ressourcen;
  const roh = new Map((fahrzeuge || []).filter((f) => f && f.id).map((f) => [f.id, f]));
  return ressourcen.map((r) => {
    if (!r.eigenschaften.sperre) return r;
    const s = sperreAbTag(roh.get(r.id), regel, von, pruefBis);
    if (!s || s.ab <= berlinMinuten(von, "00:00")) return r;
    return { ...r, verfuegbar: [{ von: 0, bis: s.ab }], eigenschaften: { ...r.eigenschaften, sperre: null, sperreAb: s } };
  });
}
