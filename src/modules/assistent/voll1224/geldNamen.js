// JOSAN HANDELN 12 (24.12.2026) — « Bereinige die unbekannten Namen eines Imports. » : un import Excel laisse au plan des noms sans fiche. Josan propose la
// fiche qui correspond et pose nom et numéro dans ces cases après le « Ja », par la porte du plan. À partir d'aujourd'hui seulement ; rien d'autre ne bouge.
import { txt, klein, maVon, nein, darf } from "../handelnBueroHilfe.js";
import { kurz, tagWort, wer } from "./geldHilfe.js";
import { berlinTag, dayDate } from "../../../lib/dates.js";
import { isX, namensSchluessel } from "../../../lib/format.js";

export const NAMEN_TUER = Object.freeze({ ZUORDNEN: "importNamenZuordnen" });
const NICHT = "Der Plan ist nicht ganz gelesen. Es wird nichts geändert.";
const RE = /^(?:bitte\s+)?(?:bereinige?|korrigiere?|berichtige?|ordne|kläre?)\b.*\bnamen?\b|^["„“”»«][^"„“”»«]+["„“”»«]\s+ist\s+\p{Lu}/iu;
const worte = (n) => klein(n).normalize("NFD").replace(/\p{M}/gu, "").replace(/ß/g, "ss").split(/[^a-z0-9]+/u).filter(Boolean);
/** Combien de lettres séparent deux noms (2 au plus nous intéressent). */
function abstand(a, b) { let v = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i += 1) { const n = [i]; for (let j = 1; j <= b.length; j += 1) n[j] = Math.min(v[j] + 1, n[j - 1] + 1, v[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); v = n; } return v[b.length]; }
/** Les fiches qui ressemblent à ce nom : mêmes mots, puis initiale et nom, puis une ou deux lettres. Une seule : proposée ; plusieurs : à dire. */
export function aehnliche(name, leute) {
  const a = worte(name); if (!a.length) return []; const s = [...a].sort().join(" "); const l = leute.filter((m) => m && txt(m.name) && !m.deletedAt).map((m) => ({ m, w: worte(m.name) }));
  const stufen = [(x) => [...x.w].sort().join(" ") === s, (x) => a.length > 1 && a.length === x.w.length && a.some((y) => y.length === 1) && a.some((y) => y.length > 2) && a.every((y) => x.w.some((z) => (y.length === 1 ? z.startsWith(y) : z === y))), (x) => { const t = [...x.w].sort().join(" "); return s.length >= 6 && abstand(s, t) <= (s.length >= 10 ? 2 : 1); }];
  for (const f of stufen) { const r = l.filter(f).map((x) => x.m); if (r.length) return r; } return [];
}
/** Les cases d'aujourd'hui et d'après qui portent un nom sans fiche. */
export function unbekannteZellen(wochen, leute, heute) {
  const ids = new Set(leute.map((m) => txt(m && m.id)).filter(Boolean)); const namen = new Set(leute.map((m) => namensSchluessel(m && m.name)).filter(Boolean)); const out = [];
  for (const w of wochen) (w.blocks || []).forEach((b, bi) => ((b && b.pers) || []).forEach((p, pi) => ((p && p.perDay) || []).forEach((z, d) => {
    const alt = txt(z && z.gemeldet); if (!alt || isX(alt) || !/\p{L}{2}/u.test(alt) || (txt(z.maId) && ids.has(txt(z.maId))) || namen.has(namensSchluessel(alt))) return;
    const datum = berlinTag(dayDate(w.monday, d)); if (datum >= heute) out.push({ tag: w.tag, b: bi, p: pi, d, alt, datum, ort: txt((b.titles || [])[d]) });
  })));
  return out;
}
const lesenWochen = async (tags) => { const { wochenLesen } = await import("../../../data/repositories/planung.js"); const l = await wochenLesen(tags, { basis: false }); return Array.isArray(l) && l.length === tags.length && l.every(Boolean) ? l : null; };

async function namenLesen(o) {
  if (!darf(["plan"], o.kontext)) return { halt: "Das gehört nicht zu deinem Bereich." }; const weeks = ((o.welt && o.welt.data) || {}).weeks; const leute = maVon(o.welt); if (!Array.isArray(weeks) || !leute.length) return { halt: NICHT };
  const heute = berlinTag(o.jetzt); const tags = weeks.filter((w) => w && berlinTag(dayDate(w.monday, 6)) >= heute).map((w) => w.tag); const wochen = tags.length ? await (o.lesen.wochen || lesenWochen)(tags) : []; if (!wochen) return { halt: NICHT };
  const zellen = unbekannteZellen(wochen, leute, heute); if (!zellen.length) return { halt: "Ab heute steht kein unbekannter Name im Plan." }; const je = new Map(); for (const z of zellen) { const k = namensSchluessel(z.alt); if (!je.has(k)) je.set(k, []); je.get(k).push(z); }
  const zitat = (/["„“”»«]([^"„“”»«]+)["„“”»«]/u.exec(o.satz) || [])[1]; const genannt = zitat ? txt(zitat) : [...je.values()].map((l) => l[0].alt).filter((n) => klein(o.satz).includes(klein(n))).sort((a, b) => b.length - a.length)[0] || null;
  if (genannt && !je.has(namensSchluessel(genannt))) return { halt: `„${genannt}“ steht ab heute nicht als unbekannter Name im Plan.`, zeilen: [["Unbekannte Namen", kurz([...je.values()].map((l) => l[0].alt))]] };
  const rest = genannt ? klein(o.satz).split(klein(genannt)).join(" ") : ""; const ziel = genannt ? leute.filter((m) => m && txt(m.name) && ` ${worte(rest).join(" ")} `.includes(` ${worte(m.name).join(" ")} `)) : []; if (ziel.length > 1) return { halt: "Bitte nur eine Person nennen. Tragen zwei denselben Namen, ordne es bitte im Plan selbst zu." };
  if (genannt && !ziel.length && /["„“”»«]\s+(?:ist\s+|(?:zu\s+)?)\p{Lu}/u.test(o.satz)) return { halt: "Diese Person kennt Josan nicht. Schreib den Namen bitte so wie bei den Personen." };
  const zuordnen = []; const offen = []; const zeilen = []; const { schonEingeplantAmTag } = await import("../../antraege/logic.js");
  for (const [k, l] of je) {
    if (genannt && k !== namensSchluessel(genannt)) continue; const treffer = ziel.length ? ziel : aehnliche(l[0].alt, leute);
    if (treffer.length !== 1) { offen.push(treffer.length ? `${l[0].alt}: könnte ${treffer.map((m) => txt(m.name)).join(" oder ")} sein` : `${l[0].alt}: niemand passt`); continue; }
    const m = treffer[0]; const doppelt = l.filter((z) => schonEingeplantAmTag(wochen.find((w) => w.tag === z.tag), { block: z.b, tag: z.d, pi: z.p }, txt(m.name))); const gut = l.filter((z) => !doppelt.includes(z)); if (doppelt.length) offen.push(`${l[0].alt}: ${txt(m.name)} ist am ${kurz([...new Set(doppelt.map((z) => tagWort(z.datum)))])} schon eingeplant, das bleibt offen`);
    if (gut.length) { zeilen.push([l[0].alt, `${txt(m.name)}, ${gut.length === 1 ? "1 Schicht" : `${gut.length} Schichten`} (${kurz([...new Set(gut.map((z) => tagWort(z.datum)))], 4)})`]); zuordnen.push(...gut.map(({ tag, b, p, d, alt, datum }) => ({ tag, b, p, d, alt, datum, neu: txt(m.name), maId: txt(m.id) }))); }
  }
  const bsp = "Zum Beispiel: Ordne den Namen „Mustr Max“ Max Muster zu"; if (!zuordnen.length) return { halt: `Josan rät nicht. Sag bitte, wer gemeint ist. ${bsp}`, zeilen: [["Unbekannte Namen", kurz([...je.values()].map((l) => l[0].alt))]], offen };
  return { zeilen, offen: [...(offen.length ? [`Bleibt offen: ${offen.join(" · ")}`] : []), "Bitte prüf jeden Namen. Nur Schichten ab heute ändern sich, frühere bleiben.", "Es geht keine Nachricht hinaus. Den Plan sendest du danach selbst."], schritt: { porte: NAMEN_TUER.ZUORDNEN, args: { zellen: zuordnen, ...wer(o) }, text: `${zeilen.length === 1 ? "Diesen Namen" : `Diese ${zeilen.length} Namen`} im Plan der richtigen Person geben` } };
}
export const NAMEN_GESTEN = Object.freeze([{ id: "import-namen", titel: "Unbekannte Namen zuordnen", auftrag: "plan-schreiben", ansichten: ["stamm", "plan"], recht: ["plan"], re: RE, lesen: namenLesen }]);

const gruppen = (l) => [...new Set(l.map((z) => z.tag))].map((tag) => [tag, l.filter((z) => z.tag === tag)]);
/** Écrit les cases d'une semaine sur la semaine relue au serveur ; `pruefe` dit si la case est encore celle de la carte. */
async function schreiben(zellen, pruefe, setze) {
  const [{ planungRepository }, { ersterGesperrterMonat }, { abschlussRepository }] = await Promise.all([import("../../../data/repositories/planung.js"), import("../../../lib/bugs947/monatsgarde.js"), import("../../abschluss/repository.js")]);
  const zu = await ersterGesperrterMonat([...new Set(zellen.map((z) => z.datum.slice(0, 7)))], (m) => abschlussRepository.istGeschlossen(m)); if (zu) return { zu, getan: [], weg: [] }; const getan = []; const weg = []; let grund = null;
  for (const [tag, l] of gruppen(zellen)) { let jetzt = []; let nicht = [];
    try { await planungRepository.writeWeekZusammengefuehrt(tag, null, { ausServer: (server) => { jetzt = []; nicht = []; if (!server) { nicht = l; return null; } const w = JSON.parse(JSON.stringify(server)); for (const z of l) { const c = ((((w.blocks || [])[z.b] || {}).pers || [])[z.p] || {}).perDay; if (c && c[z.d] && pruefe(c[z.d], z, w)) { jetzt.push({ ...z, vorher: { ...c[z.d] } }); setze(c[z.d], z); } else nicht.push(z); } return w; } }); getan.push(...jetzt); weg.push(...nicht); }
    catch (e) { grund = txt(e && e.message) || "Der Plan wurde nicht gespeichert."; weg.push(...l); break; } }
  return { getan, weg, grund };
}
export const namenTueren = () => ({
  [NAMEN_TUER.ZUORDNEN]: async ({ zellen = [] } = {}) => {
    const { schonEingeplantAmTag } = await import("../../antraege/logic.js"); let fertig = 0;
    const r = await schreiben(zellen, (c, z, w) => { if (txt(c.maId) === z.maId && txt(c.gemeldet) === z.neu) { fertig += 1; return false; } return txt(c.gemeldet) === z.alt && !schonEingeplantAmTag(w, { block: z.b, tag: z.d, pi: z.p }, z.neu); }, (c, z) => { if (!txt(c.abgerechnet) || namensSchluessel(c.abgerechnet) === namensSchluessel(z.alt)) { if (txt(c.abgerechnet)) { c.abgerechnet = z.neu; c.abMaId = z.maId; } } c.gemeldet = z.neu; c.maId = z.maId; });
    if (r.zu) return nein("monat_zu", `Der Monat ${r.zu.slice(5)}/${r.zu.slice(0, 4)} ist abgeschlossen. Es wurde nichts geändert.`); if (!r.getan.length) return fertig ? { ok: true, zellen: [], hinweis: "Diese Namen sind schon zugeordnet." } : nein("geaendert", r.grund || "Der Plan hat sich seit der Karte geändert. Es wurde nichts geändert.");
    const hinweis = [`Geändert: ${r.getan.length === 1 ? "1 Schicht" : `${r.getan.length} Schichten`}`, r.weg.length ? `Nicht geändert: ${r.weg.length}${r.grund ? ` (${r.grund})` : ""}` : ""].filter(Boolean).join(" · "); return r.grund ? { ...nein("teilweise", hinweis), zellen: r.getan, teil: true } : { ok: true, zellen: r.getan, hinweis };
  },
  importNamenZurueck: async ({ ergebnis } = {}) => {
    const l = (ergebnis && ergebnis.zellen) || []; if (!l.length) return nein("nichts", "Hier ist nichts zurückzunehmen: die Namen waren schon zugeordnet."); const F = ["gemeldet", "maId", "abgerechnet", "abMaId"];
    const r = await schreiben(l, (c, z) => txt(c.gemeldet) === z.neu && txt(c.maId) === z.maId && txt(c.status) === txt(z.vorher.status), (c, z) => { for (const f of F) { if (z.vorher[f] === undefined) delete c[f]; else c[f] = z.vorher[f]; } });
    if (r.zu) return nein("monat_zu", "Der Monat ist inzwischen abgeschlossen. Es wird nichts geändert."); return r.getan.length === l.length ? { ok: true } : nein(r.getan.length ? "teilweise" : "geaendert", r.grund || (r.getan.length ? `${r.weg.length} von ${l.length} Schichten wurden inzwischen geändert und bleiben.` : "Der Plan wurde inzwischen geändert. Es wird nichts überschrieben."));
  },
});
