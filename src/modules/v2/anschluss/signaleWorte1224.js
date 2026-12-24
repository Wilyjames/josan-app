// A1 (24.12.2026) — « Signale » de la page de démarrage : le lieu dit en court, une même alerte une seule fois. PUR.
const txt = (v) => (v == null ? "" : String(v)).trim();
/** wo = [{ baustelle, zeit: « Mo 21.12., 7–15 Uhr » }] → « Musterstadt Gbf · 6 Schichten ab Mo 21.12., 7–15 Uhr » ; une seule Schicht : comme avant. */
export function ortKurz(wo = []) {
  const je = new Map();
  for (const x of Array.isArray(wo) ? wo : []) { const b = txt(x && x.baustelle) || "—"; je.set(b, [...(je.get(b) || []), txt(x && x.zeit)]); }
  return [...je].map(([b, z]) => (z.length === 1 ? `${b} · ${z[0]}` : `${b} · ${z.length} Schichten ab ${z[0]}`)).join("; ");
}
/** Les escalades au même titre (même chose, même lieu) : UNE ligne, avec la plus ancienne échéance et le nombre de délais dépassés. */
export function eskalationenBuendeln(out = []) {
  const je = new Map();
  for (const z of out) if (z && z.eskalationAb !== undefined) je.set(z.signalName, [...(je.get(z.signalName) || []), z]);
  return out.flatMap((z) => {
    if (!z || z.eskalationAb === undefined) return [z];
    const l = je.get(z.signalName), erste = l.reduce((a, b) => (Number.isInteger(b.eskalationAb) && !(a.eskalationAb <= b.eskalationAb) ? b : a));
    if (z !== erste) return [];
    const { eskalationAb, ...rest } = z; void eskalationAb;
    return [l.length > 1 ? { ...rest, funktion: `${rest.funktion} · ${l.length} Fristen vorbei` } : rest];
  });
}
