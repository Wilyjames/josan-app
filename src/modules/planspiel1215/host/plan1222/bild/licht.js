// PLANSPIEL 1222 · bild/ — CE QUE LA VILLE ALLUME pour un choix (pur). Une Schicht allume ensemble ses maillons, ses conditions, ses
// profils (T1) ; les morceaux ajoutent leurs lignes (dinge/ : Abläufe). Les ids sont ceux de la ville : g1..g7, bed.<key>, prof.<key>…
import { KREIS } from "./modell.js";
import { GLIEDER, BEDINGUNGEN } from "../stunde/_vertrag.js";

export const stadtOrt = (id) => { const k = KREIS.find((x) => x.id === id); return k ? k.ziel : id; };
const profVon = (key) => `prof.${key}`;

function schichtLinien(s) {
  const L = [], bis = s.verlorenAn || s.offenAn || 7;
  for (let n = 1; n < bis; n += 1) L.push({ von: `g${n}`, nach: `g${n + 1}`, text: "", art: "dossier" });
  const halt = GLIEDER.find((g) => g.nr === bis);
  for (const b of BEDINGUNGEN) if (s.bedingungen && s.bedingungen[b.key] === "blockiert") L.push({ von: `bed.${b.key}`, nach: `g${bis}`, text: "blockiert", art: "fehlt" }, { von: profVon(b.profil), nach: `bed.${b.key}`, text: "löst", art: "handelt" });
  if (halt && (s.verlorenAn || s.offenAn)) L.push({ von: profVon(halt.profil), nach: `g${bis}`, text: s.verlorenAn ? "hier verloren" : "noch offen", art: "haelt" });
  return L;
}

/** { ids, linien } ou null (rien à allumer : la ville garde son état). */
export function lichtVon(stand, zoom, linien = [], wahl = null) {
  let L = [];
  if (zoom.stufe === "schicht") { const s = ((stand && stand.schichten) || []).find((x) => x.id === zoom.id); if (s) L = schichtLinien(s); }
  else if (zoom.stufe === "projekt") { const alle = ((stand && stand.schichten) || []).filter((x) => x.projekt === zoom.id); const m = new Map(); alle.flatMap(schichtLinien).forEach((l) => m.set(`${l.von}|${l.nach}`, l)); L = [...m.values()]; }
  else if (!wahl) return null;
  const mein = linien.map((l) => ({ ...l, von: stadtOrt(l.von), nach: stadtOrt(l.nach) })).filter((l) => l.von && l.nach && l.von !== l.nach);
  L = [...L, ...mein]; if (!L.length) return null;
  return { ids: [...new Set([...(wahl ? [wahl] : []), ...L.flatMap((l) => [l.von, l.nach])])], linien: L.map((l) => ({ von: l.von, nach: l.nach, text: l.text || "", art: l.art || "bezug" })) };
}
