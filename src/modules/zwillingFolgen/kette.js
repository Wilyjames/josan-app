// ============================================================
//  24.12.2026 · T2 — DIE FOLGEN VOR JEDER GESTE · LA CHAÎNE : le geste d'abord, sa solution ensuite, d'un seul bouton.
//  « Genehmigen und Ersatz übernehmen » appuie sur le bouton du geste (le même chemin, ses mêmes questions), attend que le geste soit
//  vraiment dans l'app, puis ouvre la feuille de la solution (elle relit, demande Ja, garde « Rückgängig »). Rien n'est écrit ici.
//  Le geste n'arrive pas (refusé dans sa boîte, écran quitté, délai passé) : rien ne s'ouvre, le plan reste comme il est.
// ============================================================
import { alsGetan } from "../planspielFassung/vorschlagWort.js";
import { alsVorschlag } from "../../lib/zwilling/alsVorschlag1226.js";
let LAUF = 0;
/**
 * @param o.istDa  () => true (ou une promesse) quand le geste est dans l'app
 * @param o.dann   async () => ouvre la suite ; son retour est rendu
 * @param o.bleibt () => false quand l'écran a été quitté (la suite ne s'ouvre plus)
 * @returns Promise<{ art: "offen", wert } | { art: "nicht", grund: "zeit" | "weg" | "neu" }>
 */
export function nachGeste({ istDa, dann, bleibt = () => true, bis = 90000, takt = 400, uhr = () => Date.now(), warten = (ms) => new Promise((ok) => setTimeout(ok, ms)) }) {
  const nr = ++LAUF, ende = uhr() + bis;
  return (async () => {
    for (;;) {
      if (nr !== LAUF) return { art: "nicht", grund: "neu" };
      if (!bleibt()) return { art: "nicht", grund: "weg" };
      let da = false; try { da = (await istDa()) === true; } catch { da = false; }
      if (da) return { art: "offen", wert: await dann() };
      if (uhr() >= ende) return { art: "nicht", grund: "zeit" };
      await warten(takt);
    }
  })();
}
/** Banc : arrête la chaîne en cours. */
export function _ketteHalt() { LAUF += 1; }

/** Où se trouve le bouton du geste, par geste : la rangée de l'écran et son bouton. */
const REIHE = { tausch: [".kf-item", '[data-geste="antrag-genehmigen"]'], urlaub: [".antrag-btns", "button.ok"], krank: [".antrag-btns", "button.ok"], bestaetigung: [".ub-erf", "button.bst-nein.solid"] };
/** @returns { knopf } prêt | { gesperrt: phrase } la rangée est là, son bouton est éteint (ou parti) : la chaîne ne part pas | null pas de rangée ici */
export function gesteStelle(el, geste) {
  const [r, b] = REIHE[geste] || []; if (!r) return null;
  let reihe = null; try { reihe = el && el.closest ? el.closest(r) : null; } catch { reihe = null; }
  if (!reihe) return null;
  const k = reihe.querySelector(b);
  return k && !k.disabled ? { knopf: k } : { gesperrt: (k && String(k.title || "").trim()) || (geste === "bestaetigung" ? "Bitte zuerst den Grund angeben." : "Diese Entscheidung ist hier gerade nicht möglich.") };
}
/** Les Schichten de la personne que la solution remplace (`ids` : « semaine|bloc|jour »). « Ganze Woche abgelehnt » ne vaut que pour les Schichten à venir : attendre
 *  aussi les jours passés n'aboutirait jamais. Aucune en commun : toutes. */
export function ersetzteEinsaetze(einsaetze, ids) {
  const l = Array.isArray(einsaetze) ? einsaetze : [], M = new Set((ids || []).map(String)), t = l.filter((e) => e && M.has(`${e.weekTag}|${e.block}|${e.tag}`));
  return t.length ? t : l;
}
/** Le refus est-il inscrit pour TOUTES ces Schichten ? `status` : la carte de l'app (bestaetigung/logic.js#wochenStatus), relue au serveur. */
export function alleAbgelehnt(status, einsaetze) {
  const l = (Array.isArray(einsaetze) ? einsaetze : []).filter((e) => e && String(e.status || "") !== "Storniert");
  return !!status && typeof status.get === "function" && l.length > 0 && l.every((e) => (status.get(e.id) || {}).st === "abgelehnt");
}
/** La demande est-elle accordée ? `stand.antraege` : la liste relue là où l'app l'écrit (state:antraege), pas une copie en mémoire. */
export function antragGenehmigt(stand, id) {
  const l = stand && Array.isArray(stand.antraege) ? stand.antraege : [];
  return id != null && l.some((a) => a && String(a.id) === String(id) && String(a.status) === "genehmigt");
}
/** Le jour d'une Schicht (« semaine|bloc|jour »), « JJJJ-MM-TT » à Berlin ; "" si la semaine manque. PUR. */
export function tagDerSchicht(id, weeks = []) {
  const [, tag, d] = /^(.+)\|\d+\|([0-6])$/.exec(String(id || "")) || [], w = tag && weeks.find((x) => x && String(x.tag) === tag), t = w ? new Date(w.monday).getTime() + Number(d) * 864e5 : NaN;
  return Number.isFinite(t) ? new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(t)) : "";
}
/** Quelqu'un laisse sa place sans absence enregistrée (il a refusé, il n'est pas venu, la nouvelle heure ne lui va pas) : la feuille doit savoir QUI, sinon elle ne trouve pas la place
 *  (vu au banc le 24.12.2026). Le moteur le dit, Schicht par Schicht (`schichten[].verloren`). Nom ou semaine inconnus : rien n'est ajouté. PUR. */
export function mitAusfall(g, r, nameVon, weeks = []) {
  if (!g || !Array.isArray(g.schichten)) return g;
  const aus = [];
  for (const s of g.schichten) {
    const iso = tagDerSchicht(s && s.id, weeks); if (!iso) continue;
    const x = (Array.isArray(r && r.schichten) ? r.schichten : []).find((y) => y && y.schichtId === s.id);
    for (const id of (x && x.verloren) || []) { const name = nameVon(id); if (name && !aus.some((a) => a.name === name && a.von === iso)) aus.push({ name, id: String(id).startsWith("name:") ? "" : String(id), von: iso, bis: iso }); }
  }
  return aus.length ? { ...g, faelltAus: [...(g.faelltAus || []), ...aus] } : g;
}
/** Le message de la feuille, une fois le geste fait : « Zuerst die Abwesenheit eintragen » n'est plus à faire, la chaîne vient de l'inscrire. */
// 25.12. (vu au banc) : « Im Wochenplan eintragen: … » aussi. Le geste vient d'y mettre la personne ; l'Einsatzleitung recevait une Aufgabe pour du travail déjà fait. Ce qui n'a pas pu entrer est dit à part (`selbst`).
export function ohneAbwesenheitSchritt(g) {
  return g && Array.isArray(g.offen) ? { ...g, offen: g.offen.filter((x) => !(x && /^(Zuerst die Abwesenheit|Im Wochenplan eintragen:)/.test(String(x.text || "")))) } : g;
}

/**
 * « An die Einsatzleitung geben » : le profil qui voit la suite n'écrit pas au plan (Fuhrpark, Unterkunft …). La solution du moteur part
 * comme Aufgabe à la Einsatzleitung, par le chemin des Aufgaben de l'app (ses règles et ses droits jugent, rien n'est changé ici).
 * @param o.sicht  la ligne (sicht.js) ; o.plan : ses pas (besterPlan/sicht.js) ; o.fall : le geste en clair ; o.wer : { name, drole }
 * @returns Promise<{ ok: true, id } | { ok: false, grund }>
 */
export function aufgabeAus({ sicht, plan, fall = "", wer = {}, schluessel = "", frist = "" }) {
  const t = (x) => (x == null ? "" : String(x)).trim(), zeilen = Array.isArray(plan && plan.zeilen) ? plan.zeilen : [];
  if (!sicht || !sicht.loesung || !sicht.loesung.da || !t(plan && plan.titel)) return null;
  let h = 0; for (const c of `${schluessel}|${alsGetan(plan.titel)}`) h = (h * 31 + c.charCodeAt(0)) | 0;
  return { clientRequestId: `folgen-${(h >>> 0).toString(36)}`, besitzerRolle: "einsatzleiter", titel: `Ersatz: ${t(plan.titel)}`.slice(0, 120), prioritaet: "wichtig", deadline: /^\d{4}-\d{2}-\d{2}$/.test(frist) ? frist : null, quelle: "zugewiesen",
    zugewiesenVon: t(wer.name), gesetztVon: t(wer.drole),
    beschreibung: ["Aus dem Digitalen Zwilling.", [t(fall), t(sicht.satz)].filter(Boolean).join(": "), ...zeilen.map((z) => `- ${[[z.tag, z.zeit].filter(Boolean).join(" · "), z.ort, `${t(z.wer)} ${(z.tut || []).map(alsVorschlag).join(" · ")}`.trim()].filter(Boolean).join(" · ")}`)].filter(Boolean).join("\n") };
}
/** La Frist est-elle exigée pour cette Aufgabe ? La MÊME fonction que la porte des Aufgaben (K23.9) — rien n'est recopié ici. */
export async function fristNoetig(aufgabe, pflicht = null) {
  if (!aufgabe || aufgabe.deadline) return false;
  try { return !!(pflicht || (await import("../koordination/logic.js")).fristPflichtFuerAuftrag)(aufgabe); } catch { return false; }
}
export async function anEinsatzleitung(aufgabe, repo = null) {
  if (!aufgabe) return { ok: false, grund: "Hier gibt es keinen Vorschlag zum Weitergeben." };
  try {
    const K = repo || (await import("../koordination/repository.js")).koordinationRepository, r = await K.todoSpeichern(aufgabe);
    return r && r.id ? { ok: true, id: r.id } : { ok: false, grund: "Die Aufgabe ist nicht angelegt." };
  } catch (e) { return { ok: false, grund: e && e.message ? e.message : String(e) }; }
}
