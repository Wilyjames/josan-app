// ============================================================
//  24.12.2026 · T5, lot 6 — LE PLAN B SUIT LE NIVEAU RÉGLÉ PAR LE CHEF. Le niveau est LU, jamais écrit.
//   · niveau effectif < 4 (ou clé éteinte, exécuteurs éteints) : la carte d'aujourd'hui, « Übernehmen » puis « Ja » ;
//   · niveau 4 : l'ordre est posé par la porte commune (lib/vernetzung/ausfuehren.js, stufeHandeln) → annoncé, Einspruch possible
//     jusqu'à l'heure dite, puis fait par l'app, puis rendu compte dans la même liste, avec Rückgängig. Aucun message avant.
//  Un ordre par remplaçant du plan (action plan.ersatz). Le reste du plan (lit, trajet, « Plan senden ») reste à la personne.
//  Niveau effectif = le niveau réglé, rabattu par ce que le geste permet : le même compte que stufeHandeln et que le serveur.
// ============================================================
import { ERSATZ_GESTE_ID, ERSATZ_STUFE_SCHALTER } from "../../lib/vernetzung/wirkung/planErsatz1224.js";
import { schalterAn } from "../../lib/schalterKarte.js";

const L = (v) => (Array.isArray(v) ? v : []), txt = (v) => (v == null ? "" : String(v).trim());
export const ersatzStufeAn = () => { try { return schalterAn(ERSATZ_STUFE_SCHALTER) === true; } catch { return false; } };

/** Les remplaçants du plan que l'app sait poser seule : [{ schluessel, ctx }]. Sans id du remplaçant : pas d'ordre (jamais par le nom). */
export function ersatzAuftraege(plan) {
  if (!plan || plan.art !== "person" || !plan.option) return [];
  return L(plan.option.aktionen).filter((a) => a && a.art === "plan.ersatz" && a.werte && txt(a.werte.ersatzMaId) && txt(a.werte.weekTag)
    && [a.werte.block, a.werte.tag, a.werte.pi].every((n) => Number.isInteger(Number(n)) && txt(n) !== ""))
    .map((a) => ({ schluessel: `ersatz:${a.werte.weekTag}:${a.werte.block}:${a.werte.tag}:${a.werte.pi}:${a.werte.ersatzMaId}`,
      ctx: { weekTag: txt(a.werte.weekTag), block: Number(a.werte.block), tag: Number(a.werte.tag), pi: Number(a.werte.pi), ersatzMaId: txt(a.werte.ersatzMaId), abwesenderMaId: txt(plan.id) } }));
}

async function teileEcht() {
  const [A, LF, G, S] = await Promise.all([import("../../lib/vernetzung/ausfuehren.js"), import("../../lib/vernetzung/lauf.js"), import("../../lib/vernetzung/gesten.js"), import("../../lib/vernetzung/stufe.js")]);
  return { stufeHandeln: A.stufeHandeln, neinSagen: A.neinSagen, laden: LF.wirkungLaden, quellen: LF.anfrageQuellen, gesteVon: G.gesteVon, gesteDeckel: G.gesteDeckel, stufeFuer: S.stufeFuer };
}

/**
 * @returns { stufe: 0–4 | null, angekuendigt: [{ auftrag, bis }], grund } — stufe null : clé éteinte, exécuteurs éteints, geste sans exécuteur.
 *  angekuendigt non vide : les ordres sont posés (niveau 4), l'app les fera après l'heure `bis` si personne ne dit non.
 */
export async function ersatzAnkuendigen(plan, { an = ersatzStufeAn, teile = teileEcht } = {}) {
  const nichts = (grund, stufe = null) => ({ stufe, angekuendigt: [], grund });
  const l = ersatzAuftraege(plan);
  if (!an() || !l.length) return nichts(an() ? "kein_ersatz" : "aus");
  try {
    const T = await teile(); await T.laden();
    const g = T.gesteVon(ERSATZ_GESTE_ID);
    if (!g || !g.ausfuehren || !g.rueckgaengig) return nichts("ohne_ausfuehrer");
    const r = T.stufeFuer({ ablauf: g.ablauf, schritt: g.schritt }, T.quellen()), stufe = Math.max(0, Math.min(Number(r && r.wirksam) || 0, T.gesteDeckel(g), 4));
    if (stufe < 4) return nichts("stufe", stufe);
    const angekuendigt = [];
    for (const x of l) {
      const h = await T.stufeHandeln({ geste: ERSATZ_GESTE_ID, ctx: x.ctx, schluessel: x.schluessel });
      if (h && h.lief && h.stufe === 4 && h.auftrag && h.auftrag.status === "einspruch_frist") angekuendigt.push({ auftrag: h.auftrag, bis: h.auftrag.einspruch_bis || null });
    }
    return { stufe, angekuendigt, grund: angekuendigt.length ? null : "server" };
  } catch (e) { console.warn("[nacht-probe] Stufe nicht gelesen", e); return nichts("fehler"); }
}

/** « Nicht einsetzen » : l'Einspruch sur chaque ordre annoncé, par la porte commune. → true : tous retirés. */
export async function ersatzAbsagen(angekuendigt, { teile = teileEcht } = {}) {
  const T = await teile(); let ok = true;
  for (const x of L(angekuendigt)) { const r = await T.neinSagen(x.auftrag, "Vom Menschen abgesagt"); if (!r || !r.lief) ok = false; }
  return ok;
}

/** La phrase de l'annonce. `bis` : la fin de l'Einspruch (ISO). */
export function ankuendigungSatz(angekuendigt, jetzt = Date.now()) {
  const n = L(angekuendigt).length; if (!n) return "";
  const ms = Math.min(...angekuendigt.map((x) => Date.parse(x.bis)).filter(Number.isFinite));
  const f = (o) => new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", ...o }).format(new Date(ms));
  const wann = !Number.isFinite(ms) ? "nach der Einspruchsfrist" : f({ day: "2-digit", month: "2-digit" }) === new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit" }).format(new Date(jetzt))
    ? `heute um ${f({ hour: "2-digit", minute: "2-digit" })} Uhr` : `am ${f({ day: "2-digit", month: "2-digit" })} um ${f({ hour: "2-digit", minute: "2-digit" })} Uhr`;
  return `Angekündigt: Wily setzt ${n === 1 ? "den Ersatz" : `die ${n} Ersatzleute`} ${wann} ein, wenn niemand widerspricht. Bis dahin geht keine Nachricht hinaus.`;
}
