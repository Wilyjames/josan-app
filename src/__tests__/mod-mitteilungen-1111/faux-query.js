// 11.11.2026 · audit mod-mitteilungen — le faux useQuery des bancs. SANS import : la fabrique vi.mock de react-query le
// charge, et un module qui importerait react-query à son tour s'attendrait lui-même (banc figé).
export const RUHT = Object.freeze({ data: undefined, isSuccess: false, isError: false, isPending: true });
export const LAEDT = RUHT;
export const fertig = (data) => Object.freeze({ data, isSuccess: true, isError: false, isPending: false });
export const KAPUTT = Object.freeze({ data: undefined, isSuccess: false, isError: true, isPending: false });

/** Le nom d'une lecture, d'après sa clef react-query. */
export function quelleVon(queryKey) {
  const k = (queryKey || []).join("/");
  if (k.startsWith("chat-abt-buero")) return "posteingang";
  if (k.startsWith("sonstige_antraege")) return "sonstige";
  if (k.startsWith("kraftstoff")) return "kraftstoff";
  if (k.startsWith("material")) return "material";
  if (k === "unterkunft") return "unterkunft";
  if (k === "unterkunft/regeln") return "unterkunftRegeln";
  if (k.startsWith("notation")) return "stellungnahmen";
  return "dokumente";
}

/** Le faux useQuery : `antworten[quelle]` pour une lecture ouverte, RUHT pour une lecture fermée (`enabled: false`). */
export function machUseQuery(welt) {
  return (opts) => {
    const quelle = quelleVon(opts.queryKey);
    welt.erfasst.push({ quelle, enabled: opts.enabled !== false });
    if (opts.enabled === false) return RUHT;
    return welt.antworten[quelle] || LAEDT;
  };
}

