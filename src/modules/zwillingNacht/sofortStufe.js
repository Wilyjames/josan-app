// ============================================================
//  24.12.2026 · T5, lot 6 — LE PLAN B SUIT LE NIVEAU RÉGLÉ PAR LE CHEF. Le niveau est LU, jamais écrit.
//   · niveau effectif < 4 (ou clé éteinte, exécuteurs éteints) : la carte d'aujourd'hui, « Übernehmen » puis « Ja » ;
//   · niveau 4 : l'ordre est posé par la porte commune (lib/vernetzung/ausfuehren.js, stufeHandeln) → annoncé, Einspruch possible
//     jusqu'à l'heure dite, puis fait par l'app, puis rendu compte dans la même liste, avec Rückgängig. Aucun message avant.
//  Un ordre par remplaçant du plan (action plan.ersatz). Le reste du plan (lit, trajet, « Plan senden ») reste à la personne.
//  Lot 6c (COORD, 20:15) : le délai suit le début de la Schicht (24 h, sinon fini 2 h avant, 1 h au moins). Trop court : aucun ordre (`eilt`), la
//  carte « Übernehmen » reste et l'Einsatzleitung reçoit UNE cloche par Schicht (ersatzEiltMelden, id fixe : la rappeler ne sonne pas deux fois).
//  Niveau effectif = le niveau réglé, rabattu par ce que le geste permet : le même compte que stufeHandeln et que le serveur.
//  25.12.2026, ORDRE DU CHEF (13:18) : « Tout ce qui touche la planification […] jamais automatiquement. » Clé planung:nur_einsatzleitung_1225 allumée : aucun ordre n'est posé d'ici,
//  aucune annonce, aucun délai. Ce qui presse se montre toujours (niveau 3 suffit) et attend l'Einsatzleitung.
// ============================================================
import { ERSATZ_GESTE_ID, ERSATZ_STUFE_SCHALTER } from "../../lib/vernetzung/wirkung/planErsatz1224.js";
import { schalterAn } from "../../lib/schalterKarte.js";
import { darfEinsetzen } from "./eiltTun.js"; import { planungNurAn } from "../../lib/zwilling/planungNur1225.js";
import { einspruchStundenFuer, schichtBeginn, schichtWoUndWann, wannWort } from "./frist.js"; import { schonAn } from "./schalter.js";

const L = (v) => (Array.isArray(v) ? v : []), txt = (v) => (v == null ? "" : String(v).trim());
export const ersatzStufeAn = () => { try { return schalterAn(ERSATZ_STUFE_SCHALTER) === true; } catch { return false; } };

/** Les remplaçants du plan que l'app sait poser seule : [{ schluessel, ctx }] ; `weeks` : ctx.beginn = le début de la Schicht (ms) et mitUhr, seulement pour le délai. Sans id du remplaçant : pas d'ordre (jamais par le nom). */
export function ersatzAuftraege(plan, weeks = null) {
  const beginn = (w) => { const b = weeks ? schichtBeginn(L(weeks).find((x) => x && x.tag === txt(w.weekTag)), w) : null; return b ? { beginn: b.ms, mitUhr: b.mitUhr } : {}; };
  if (!plan || plan.art !== "person" || !plan.option) return [];
  return L(plan.option.aktionen).filter((a) => a && a.art === "plan.ersatz" && a.werte && txt(a.werte.ersatzMaId) && txt(a.werte.weekTag)
    && [a.werte.block, a.werte.tag, a.werte.pi].every((n) => Number.isInteger(Number(n)) && txt(n) !== ""))
    .map((a) => ({ schluessel: `ersatz:${a.werte.weekTag}:${a.werte.block}:${a.werte.tag}:${a.werte.pi}:${a.werte.ersatzMaId}`,
      ctx: { weekTag: txt(a.werte.weekTag), block: Number(a.werte.block), tag: Number(a.werte.tag), pi: Number(a.werte.pi), ersatzMaId: txt(a.werte.ersatzMaId), abwesenderMaId: txt(plan.id), ...beginn(a.werte) } }));
}

async function teileEcht() {
  const [A, LF, G, S] = await Promise.all([import("../../lib/vernetzung/ausfuehren.js"), import("../../lib/vernetzung/lauf.js"), import("../../lib/vernetzung/gesten.js"), import("../../lib/vernetzung/stufe.js")]);
  return { stufeHandeln: A.stufeHandeln, neinSagen: A.neinSagen, laden: LF.wirkungLaden, quellen: LF.anfrageQuellen, gesteVon: G.gesteVon, gesteDeckel: G.gesteDeckel, stufeFuer: S.stufeFuer, offene: () => A.AUFTRAG_PORTEN.lesen({ p_status: ["einspruch_frist", "faellig"] }) };
}

/**
 * @returns { stufe: 0–4 | null, angekuendigt: [{ auftrag, bis }], eilt: [{ schluessel, ctx }], grund } — stufe null : clé éteinte, exécuteurs éteints, geste sans exécuteur.
 *  eilt : la Schicht commence trop tôt pour un délai d'une heure ; une personne décide.
 *  angekuendigt non vide : les ordres sont posés (niveau 4), l'app les fera après l'heure `bis` si personne ne dit non.
 */
export async function ersatzAnkuendigen(plan, { an = ersatzStufeAn, teile = teileEcht, weeks = null, jetzt = Date.now() } = {}) {
  const nichts = (grund, stufe = null) => ({ stufe, angekuendigt: [], eilt: [], grund });
  const l = ersatzAuftraege(plan, weeks);
  if (!an() || !l.length) return nichts(an() ? "kein_ersatz" : "aus");
  try {
    const T = await teile(); await T.laden();
    const g = T.gesteVon(ERSATZ_GESTE_ID);
    if (!g || !g.ausfuehren || !g.rueckgaengig) return nichts("ohne_ausfuehrer");
    const r = T.stufeFuer({ ablauf: g.ablauf, schritt: g.schritt }, T.quellen()), stufe = Math.max(0, Math.min(Number(r && r.wirksam) || 0, T.gesteDeckel(g), 4));
    if (planungNurAn()) { const eilt = stufe < 3 ? [] : l.filter((x) => einspruchStundenFuer(x.ctx.beginn, jetzt) == null); return { ...nichts("vorschlag", stufe), eilt }; }
    if (stufe < 4) return nichts("stufe", stufe);
    const angekuendigt = [], knapp = l.filter((x) => einspruchStundenFuer(x.ctx.beginn, jetzt) == null);
    // trop tard pour un nouvel ordre ; un ordre déjà annoncé (à temps) court toujours
    const schonDa = new Map(knapp.length ? L(await T.offene()).filter((a) => a && a.schluessel).map((a) => [a.schluessel, a]) : []);
    const eilt = knapp.filter((x) => !schonDa.has(x.schluessel));
    if (eilt.length) return { ...nichts("eilt", stufe), eilt };   // une seule Schicht trop proche : la personne décide de TOUT le plan, rien n'est annoncé à moitié
    for (const x of l) {
      const da = schonDa.get(x.schluessel); if (da) { angekuendigt.push({ auftrag: da, bis: da.einspruch_bis || null }); continue; }
      const h = await T.stufeHandeln({ geste: ERSATZ_GESTE_ID, ctx: x.ctx, schluessel: x.schluessel });
      if (h && h.lief && h.stufe === 4 && h.auftrag && h.auftrag.status === "einspruch_frist") angekuendigt.push({ auftrag: h.auftrag, bis: h.auftrag.einspruch_bis || null });
    }
    return { stufe, angekuendigt, eilt: [], grund: angekuendigt.length ? null : "server" };
  } catch (e) { console.warn("[nacht-probe] Stufe nicht gelesen", e); return nichts("fehler"); }
}

/** La Lage : ce qui eilt parmi les pannes déjà là, seulement si le niveau réglé est 4 (planification en proposition : 3). Chaque ligne avec la personne et la phrase. */
export async function eiltLesen(schon, { jetzt = Date.now(), teile = teileEcht } = {}) {
  const E = await import("./eilt.js"), roh = E.eiltAus(schon, { jetzt }); if (!roh.length) return [];
  const T = await teile(); await T.laden(); const g = T.gesteVon(ERSATZ_GESTE_ID); if (!g || !g.ausfuehren) return [];
  const r = T.stufeFuer({ ablauf: g.ablauf, schritt: g.schritt }, T.quellen()); if (Math.min(Number(r && r.wirksam) || 0, T.gesteDeckel(g)) < (planungNurAn() ? 3 : 4)) return [];
  const o = planungNurAn() ? [] : await T.offene(), { namenAus } = await import("../einsatzsteuerung/besterPlan/sicht.js"), name = namenAus(schon.stand);
  return E.eiltAus(schon, { jetzt, offen: L(o).map((a) => a && a.schluessel) }).map((x) => ({ ...x, wer: name(x.panne.id) || "Eine Person", satz: eiltSatz(x.eilt, jetzt, { nurLesen: !darfEinsetzen() }), ersatz: ersatzZeilen(x.eilt, schon.stand && schon.stand.weeks, name), ersatzName: einName(x.eilt, name), andere: L(x.andere).map((o) => ({ eilt: o.eilt, ersatzName: einName(o.eilt, name), ersatz: ersatzZeilen(o.eilt, schon.stand && schon.stand.weeks, name) })).filter((o) => o.ersatzName) }));
}
/** Le remplaçant, s'il n'y en a qu'un : le bouton le nomme. */
export const einName = (eilt, name) => { const n = [...new Set(L(eilt).map((x) => txt(name(x.ctx.ersatzMaId))))]; return n.length === 1 ? n[0] : ""; };
/** Qui vient à la place, où et quand : « Hanno Scheinbar springt ein · Musterstadt Gbf, 07–15 Uhr » ; à plusieurs jours, le jour est dit aussi. Personne inconnue : pas de ligne. */
export function ersatzZeilen(eilt, weeks, name) {
  const l = L(eilt), tage = new Set(l.map((x) => `${x.ctx.weekTag}|${x.ctx.tag}`)).size;
  return l.map(({ ctx: c }) => { const s = schichtWoUndWann(L(weeks).find((w) => w && w.tag === c.weekTag), c), wer = txt(name(c.ersatzMaId)); if (!wer) return "";
    const wo = [tage > 1 ? s.tag : "", s.ort, s.zeit].filter(Boolean).join(", "); return `${wer} springt ein${wo ? ` · ${wo}` : ""}`; }).filter(Boolean);
}

/** « Nicht einsetzen » : l'Einspruch sur chaque ordre annoncé, par la porte commune. → true : tous retirés. */
export async function ersatzAbsagen(angekuendigt, { teile = teileEcht } = {}) {
  const T = await teile(); let ok = true;
  for (const x of L(angekuendigt)) { const r = await T.neinSagen(x.auftrag, "Vom Menschen abgesagt"); if (!r || !r.lief) ok = false; }
  return ok;
}

/** La phrase de l'annonce. `bis` : la fin de l'Einspruch (ISO). Des Schichten de jours différents ont chacune leur heure : toutes sont dites. */
export function ankuendigungSatz(angekuendigt, jetzt = Date.now()) {
  const n = L(angekuendigt).length; if (!n) return "";
  const zeiten = [...new Set(L(angekuendigt).map((x) => Date.parse(x.bis)).filter(Number.isFinite).map((t) => Math.floor(t / 60000) * 60000))].sort((a, b) => a - b);
  const w = zeiten.map((t) => wannWort(t, jetzt)), wann = !w.length ? "nach der Einspruchsfrist" : w.length === 1 ? w[0] : `${w.slice(0, -1).join(", ")} und ${w[w.length - 1]}`;
  return `Angekündigt: Wily setzt ${n === 1 ? "den Ersatz" : `die ${n} Ersatzleute`} ${wann} ein, wenn niemand widerspricht. Bis dahin geht keine Nachricht hinaus.`;
}
/** La phrase quand il est trop tard pour agir seul. `eilt` : la liste de ersatzAnkuendigen. */
export function eiltSatz(eilt, jetzt = Date.now(), { nurLesen = false } = {}) {
  const l = L(eilt); if (!l.length) return "";
  const b = l.map((x) => x.ctx).filter((c) => Number.isFinite(c.beginn)).sort((x, y) => x.beginn - y.beginn)[0];
  const wann = !b ? "" : b.beginn <= jetzt && b.mitUhr ? `Die Schicht hat ${wannWort(b.beginn, jetzt)} begonnen. ` : `Die Schicht beginnt ${wannWort(b.beginn, jetzt, { mitUhr: b.mitUhr })}. `;
  if (planungNurAn()) return nurLesen ? wann.trim() : `${wann}Bitte jetzt entscheiden.`;
  return `${wann}Für eine Einspruchsfrist ist es zu spät: Wily setzt hier niemanden allein ein. Bitte jetzt entscheiden.`;
}
/** Une cloche par Schicht à l'Einsatzleitung, sans nom. Même id : la même Schicht ne sonne pas deux fois. → les cloches envoyées. */
export function eiltGlocken(eilt, jetzt = Date.now(), { lage = schonAn() } = {}) {
  return L(eilt).map((x) => ({ id: `ersatz-eilt:${x.ctx.weekTag}:${x.ctx.block}:${x.ctx.tag}:${x.ctx.pi}`, an: "dispo:einsatzleiter", typ: "ersatz_eilt", prioritaet: "kritisch",
    titel: "Ersatz jetzt entscheiden", text: `${eiltSatz([x], jetzt)} Der Ersatzplan liegt bereit.`, daten: { weg: x.ctx.abwesenderMaId },
    ziel: lage ? { view: "lage" } : { view: "plan", weekTag: x.ctx.weekTag, bi: x.ctx.block } }));
}
export async function ersatzEiltMelden(eilt, { jetzt = Date.now(), senden = null } = {}) {
  const l = eiltGlocken(eilt, jetzt); if (!l.length) return [];
  await (senden ? senden(l) : (await import("../notifications/repository.js")).notificationsRepository.sendeAlle(l)); return l;
}
