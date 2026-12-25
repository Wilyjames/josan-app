// ============================================================
//  ZIEL → PLAN · LE BUT DIT DANS LA VILLE (ZWILLING-SMART-4, 25.12.2026, clé zwilling:drei_plaene_stadt_1225) — « Mach mir einen Plan für 3 Mann in Hanau, KW 2 » dans le champ de Wily de la ville.
//  La phrase est lue par la même lecture que chez Wily (wily.js#zielAusSatz) ; la page des trois plans s'ouvre au-dessus de la ville avec ce but. Rien n'est calculé ni écrit ici.
//  Une autre phrase : null, et la ville répond comme avant.
// ============================================================
import { zielAusSatz } from "../wily.js";
import { montagAb } from "../montag.js";
import { dreiStadtAn, RUF } from "./schalter.js";

const heuteVon = (d) => new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
const orteJetzt = async () => { try { const s = (await import("../../v2/anschluss/appStand.js")).appStand(); return [...new Set(((s && s.weeks) || []).flatMap((w) => ((w && w.blocks) || []).flatMap((b) => (b && b.titles) || [])).map((t) => String(t || "").trim()).filter(Boolean))].sort((a, b) => b.length - a.length); } catch { return []; } };
const antwort = (titel, saetze, jetzt) => ({ titel, saetze, karten: [], grenzen: [], knoepfe: [], fragen: [], quelle: "Wochenplan", gelesen: jetzt.toISOString(), alt: false });

/** Le but de la phrase → le but de la page (dreiPlaene.js#ziel). */
export function zielFuerSeite(z, heute) {
  return { baustelle: z.baustelle, anzahl: z.anzahl, ...(z.kw ? { kw: z.kw } : z.woche ? { montag: montagAb(heute, z.woche === "diese" ? 0 : 1) } : {}), ...(z.zusaetzlich ? { zusaetzlich: true } : {}), ...(z.tage ? { tage: z.tage } : {}), ...(z.von ? { von: z.von, bis: z.bis } : {}) };
}
/** @returns la réponse de la ville (josanStadt/vertrag.js#ANTWORT), ou null : ce n'est pas un but, ou la clé est éteinte, ou personne n'écoute. */
export async function zielSatzAntwort(text, { fenster = window, jetzt = new Date(), an = dreiStadtAn, orte = orteJetzt } = {}) {
  if (!an() || !zielAusSatz(text)) return null;
  const z = zielAusSatz(text, { orte: await orte() });
  if (z.fehlt.length) return antwort(`Es fehlt noch: ${z.fehlt.join(", ")}.`, ["Zum Beispiel: Mach mir einen Plan für 3 Mann in Hanau, KW 2."], jetzt);
  const ruf = { ziel: zielFuerSeite(z, heuteVon(jetzt)), stand: "" }; fenster.dispatchEvent(new CustomEvent(RUF, { detail: ruf }));   // l'oreille répond tout de suite, dans `stand`
  if (ruf.stand === "wartet") return antwort("Dein letzter Plan ist gerade eingetragen und liegt wieder offen.", ["Nimm ihn dort zurück oder rechne dort das neue Ziel."], jetzt);
  return ruf.stand === "auf" ? antwort(`Drei Pläne für ${z.baustelle} sind offen.`, ["Es ist noch nichts eingetragen. Erst dein Ja schreibt in den Wochenplan."], jetzt) : null;
}
