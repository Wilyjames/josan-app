// ============================================================
//  V2 · L5 RÉSILIENCE (T-C) · lesen/unterkunft.js — LECTEUR : les maisons DÉJÀ ENREGISTRÉES → buchungen de betten.js.
//  Forme de l'app (unterkunft/logic.js:43 `deckt`) : belegung { id, maId|name, bett?, von, bis } avec `bis` INCLUS
//  (la dernière nuit couverte) et `bis` vide = ouvert. Forme V2 : anreise incluse, abreise EXCLUE → abreise = bis + 1 jour.
//  Un séjour ouvert n'a pas de fin connue : il est lu jusqu'à `horizontBis` (exclu) et marqué `offen`.
//  Pur en pratique (aucun import) ; placé dans lesen/ parce qu'il lit la forme de stockage.
// ============================================================
const plus1 = (iso) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + 1); return d.toISOString().slice(0, 10); };

export function buchungenAusUnterkuenften(unterkuenfte = [], { horizontBis } = {}) {
  const out = [];
  for (const u of Array.isArray(unterkuenfte) ? unterkuenfte : []) {
    if (!u || u.geloescht) continue;
    for (const b of Array.isArray(u.belegungen) ? u.belegungen : []) {
      if (!b || !b.von) continue;
      const bis = b.bis ? plus1(String(b.bis).slice(0, 10)) : horizontBis || null;
      if (!bis) continue;
      out.push({ id: String(b.id ?? `${u.id}:${b.von}`), hausId: String(u.id), bettId: b.bett ? `${u.id}:${b.bett}` : null,
        person: b.maId ? String(b.maId) : null, anreise: String(b.von).slice(0, 10), abreise: bis, storniert: !!b.storniert, offen: !b.bis });
    }
  }
  return out;
}
