// WILY UND DIE KETTEN (Z3, 25.12.2026 ; ordre du Chef : tout bouton de l'app peut être dit). Clé `josan:zwilling_eins_1223`, appelé par projekt.js (QM_VOR).
// Abschluss einer Baustelle, neue Baustelle aus dem Auftrag, Aufnahme einer Person, Audit-Probe als Kette : vorbereiten, den nächsten oder einen genannten Schritt machen, zurückziehen, abbrechen.
// Un « Ja » = UN pas, comme sur l'écran (ErsatzKetteHost `einSchritt`) ; la chaîne relit elle-même le droit et l'état avant d'agir. Ein Schritt gibt einer Abteilung eine Aufgabe ; er macht die Sache nicht selbst.
import { txt, klein, nein, RUECKNAHME, maVon, homonym } from "../handelnBueroHilfe.js"; import { DROLE_LABEL } from "../../../lib/roles.js"; import { ablaufName } from "../../planspielFassung/direkt/ablaufNamen.js"; import { personenImSatz } from "../handelnEmpfaenger.js";
import { teilen, ohneEnde, enthaelt, lies, eineBaustelle, einProjekt, bundVon, nummern, projektName, PLAN_FEHLT, planWochen } from "./projektHilfe.js";

export const KT_TUER = Object.freeze({ START: "ketteVorbereiten", SCHRITT: "ketteSchrittMachen", FEST: "ketteSchrittFest", ZURUECK: "ketteSchrittZurueck", AB: "ketteAbbrechen" });
const L = (x) => (Array.isArray(x) ? x : []), ungelesen = { halt: "Die Ketten sind nicht gelesen. Es wird nichts geändert." }, S = (porte, args, text) => ({ porte, args, text });
const repoM = () => import("../../../lib/ketten/repository.js"), worteM = () => import("../../ketten/wortlaut.js");
export const KETTEN_LESEN = Object.freeze({ ktKetten: async () => { const l = await lies("state:ketten", []); return l && L(l); } });
const PLAN = "plan_ersetzen", KUNDE = "kundeninformation";

/** Les chaînes que la voix ouvre : leur mot, leur objet. */
const ARTEN = [
  { kette: "audit_probe", name: "Audit-Probe", re: /\baudit-?\s?probe\b/iu },
  { kette: "neuer_auftrag", name: "Neue Baustelle aus dem Auftrag", re: /\bneuen?r?\s+(?:baustelle\s+aus\s+(?:dem\s+)?auftrag|auftrag)\b|\bauftrag\b/iu },
  { kette: "aufnahme", name: "Aufnahme", re: /\baufnahme\b|\bonboarding\b/iu },
  { kette: "baustellenende", name: "Abschluss der Baustelle", re: /\babschluss(?:es)?\b|\bbaustellen-?\s?(?:abschluss|ende)\b/iu },
  { kette: "abwesenheit", name: "Ersatz", re: /\bersatz(?:-?\s?kette)?\b/iu },
];
const artIm = (s) => ARTEN.find((a) => a.re.test(s)) || null;
const NAME = Object.freeze({ erneuerung_nachweis: "Erneuerung eines Nachweises", erneuerung_tuev: "TÜV-Erneuerung", erneuerung_fuehrerschein: "Führerschein-Erneuerung", erneuerung_material: "Material zurück oder Ersatz", ersatz_schichten: "Ersatz für die betroffenen Schichten", funktion_folge: "Ablauf" });
const ablauf = (k) => txt((((k.kontext || {}).folge || {}).modell || {}).name);
const nameVon = (k) => (k.kette === "funktion_folge" && ablauf(k) ? ablaufName(ablauf(k)) : null) || (ARTEN.find((a) => a.kette === k.kette) || {}).name || NAME[k.kette] || "Kette";
const zielVon = (k) => { const x = k.kontext || {}; return k.kette === "aufnahme" ? txt(x.name) : k.kette === "abwesenheit" ? [txt(x.abwesender), txt(x.baustelle)].filter(Boolean).join(", ") : [txt(x.baustelle) || txt(x.name) || txt(x.objekt) || txt(((x.folge || {}).modell || {}).name), txt(x.anr) || txt(x.akte)].filter((w) => w && !/\|/u.test(w)).join(", "); };
const LEER = /^(?:die|der|das|den|dem|des|ein|eine|einen|einer|für|zum|zur|von|vom|mit|bei|beim|auf|aus|und|ist|bitte|kette|ketten|schritt|schritte|nächst\p{L}*|baustelle|person|neue\p{L}*|mach\p{L}*|start\p{L}*|bereite|vor|brich|stopp\p{L}*|beend\p{L}*|zieh\p{L}*|nimm|zurück|weiter|jetzt|herr\p{L}*|frau|in|im|an|ab|als)$/u;
const worte = (s) => klein(s).split(/[^\p{L}\p{N}-]+/u).filter((w) => w.length >= 2 && !LEER.test(w));
const offen = (k) => k && !k.abgebrochen && L(k.schritte).some((s) => s && s.stand !== "erledigt");

/** Une seule chaîne ouverte. Un nom dit et inconnu ne tombe jamais sur la seule qui reste. */
function eineKette(ziel, liste, bsp, leer) {
  const art = artIm(ziel), l = art ? liste.filter((k) => k.kette === art.kette) : liste; if (!l.length) return { halt: leer };
  const w = worte(art ? ziel.replace(art.re, " ") : ziel), wort = (k) => `${nameVon(k)}: ${zielVon(k)}`, t = w.length ? l.filter((k) => w.some((y) => enthaelt(wort(k), y))) : l;
  if (t.length === 1) return { k: t[0] }; const zeig = (t.length ? t : l).filter((k) => zielVon(k));
  return { halt: `${t.length ? "Mehrere Ketten passen." : "Diese Kette ist nicht offen."} ${bsp}`, zeilen: zeig.slice(0, 5).map((k) => [nameVon(k), zielVon(k) || "offen"]) };
}
async function schritte(k, drole) { const [m, w] = await Promise.all([repoM(), worteM()]), def = m.definitionVon(k.kette, k.kontext), darf = m.darfBereichFuer(drole); return L(def && def.schritte).map((d) => ({ d, code: d.code, name: w.SCHRITT_WORT[d.label] || d.label, darf: darf(d.bereich), s: L(k.schritte).find((x) => x && x.code === d.code) || { stand: "offen" } })); }
const wer = (d) => [d.traeger, ...L(d.mitTraeger)].map((r) => DROLE_LABEL[r]).filter(Boolean).join(" und ");
/** Le pas nommé : « Schritt Material ». Deux pas qui passent : aucun n'est deviné. */
function schrittIm(wort, l) { const w = worte(wort), z = l.map((x) => ({ x, n: w.filter((y) => klein(x.name).split(/[^\p{L}\p{N}-]+/u).some((n) => n === y || (y.length >= 4 && n.startsWith(y)))).length })), max = Math.max(0, ...z.map((y) => y.n)), t = z.filter((y) => max && y.n === max); return t.length === 1 ? t[0].x : null; }
const kopfZeilen = (k) => [["Kette", nameVon(k)], ["Für", zielVon(k) || "ohne Namen"]];
const rest = (l, code) => { const r = l.filter((x) => x.code !== code && x.s.stand !== "erledigt"); return r.length ? [["Danach offen", r.map((x) => x.name).join(" · ")]] : []; };

function schrittKarte(k, x, l, o, { neu = null } = {}) {
  const zeilen = [...kopfZeilen(k), ["Schritt", x.name], ...(x.d.zugewiesen ? [["Aufgabe geht an", wer(x.d)]] : []), ...rest(l, x.code)];
  if (!x.darf) return { halt: "Dein Profil darf diesen Schritt nicht freigeben.", zeilen };
  if (x.code === PLAN) return { halt: "Diesen Schritt machst du im Wochenplan: Öffne die Schicht und setz den Ersatz dort ein.", zeilen };
  const hinweis = [...(x.d.zugewiesen ? ["Die Abteilung bekommt die Aufgabe. Die Sache selbst ist damit noch nicht erledigt."] : []), ...(x.d.umkehrbar ? [] : ["Das lässt sich nicht zurückholen."])];
  return { zeilen, ...(hinweis.length ? { offen: hinweis } : {}), schritt: neu ? S(KT_TUER.START, { kette: k.kette, kontext: k.kontext, schritt: x.code, drole: o.kontext.drole }, `${nameVon(k)} vorbereiten und den ersten Schritt machen`) : S(x.d.umkehrbar ? KT_TUER.SCHRITT : KT_TUER.FEST, { ketteId: k.id, weekTag: k.kette === "abwesenheit" ? txt((k.kontext || {}).weekTag) : "", schritt: x.code, drole: o.kontext.drole }, `Den Schritt „${x.name}“ machen`) };
}
// ---- 1. ouvrir -------------------------------------------------------------------------------------------------------------
async function objekt(art, o) {
  const satz = teilen(o.satz).kopf, B = { baustellenende: "Zum Beispiel: Bereite den Abschluss der Baustelle Hanau vor", audit_probe: "Zum Beispiel: Bereite die Audit-Probe für Hanau als Kette vor", neuer_auftrag: "Zum Beispiel: Bereite die neue Baustelle aus dem Auftrag A-1234 vor", aufnahme: "Zum Beispiel: Starte die Aufnahme von Max Muster" }[art.kette];
  if (art.kette === "aufnahme") {
    const { personen, mehrdeutig } = personenImSatz(satz, maVon(o.welt)); if (mehrdeutig.length) return { halt: homonym(mehrdeutig) }; if (personen.length !== 1) return { halt: `${personen.length ? "Bitte nur eine Person nennen." : "Wily findet die Person nicht in den Stammdaten."} ${B}` };
    const p = personen[0]; return { kontext: { ...(txt(p.maId || p.id) ? { maId: txt(p.maId || p.id) } : {}), name: p.name }, gleich: (x) => (txt(x.maId) && txt(p.maId || p.id) ? txt(x.maId) === txt(p.maId || p.id) : klein(x.name) === klein(p.name)) };
  }
  if (art.kette === "neuer_auftrag") {
    const pr = await o.lesen.pjProjekte(); if (!pr) return { halt: "Die Projekte sind nicht gelesen. Es wird nichts geändert." }; const r = einProjekt(satz, pr, B); if (!r.projekt) return r; const p = r.projekt, anr = L(p.anrs).map(txt).filter(Boolean).find((n) => enthaelt(satz, n)) || L(p.anrs).map(txt).filter(Boolean)[0] || "";
    if (!anr) return { halt: "An diesem Projekt steht noch keine A-Nummer. Ohne sie lässt sich keine Baustelle vorbereiten.", zeilen: [["Projekt", projektName(p)], ["Nummern", nummern(p) || "keine"]] };
    return { kontext: { anr, baustelle: L(p.baustellen).map(txt).filter(Boolean)[0] || projektName(p), projekt: txt(p.id) }, gleich: (x) => klein(x.anr) === klein(anr) };
  }
  const weeks = await planWochen(o); if (!weeks) return { halt: PLAN_FEHLT }; const b = await eineBaustelle(satz, weeks, B); if (!b.gruppe) return b; const { kaesten } = await bundVon(weeks, b.gruppe, null), keys = kaesten.map((x) => x.key), anr = L(b.gruppe.anrs).map(txt).filter(Boolean);
  if (!keys.length) return { halt: PLAN_FEHLT }; const dieselbe = (x) => keys.includes(txt(x.baustelleKey)) || keys.includes(txt(x.akte)) || (txt(x.akte) && anr.includes(txt(x.akte))) || klein(x.baustelle) === klein(b.name);
  if (art.kette === "baustellenende") return { kontext: { baustelleKey: keys.at(-1), baustelle: b.name }, gleich: dieselbe };
  const [akten, { checklisteAbgleich }] = await Promise.all([o.lesen.pjAkten(), import("../../../lib/checkliste.js")]), pr = await o.lesen.pjProjekte(); if (!akten || !pr) return { halt: "Die Akten sind nicht gelesen. Es wird nichts geändert." }; const a = checklisteAbgleich(akten, b.gruppe, pr).akte;
  return { kontext: { akte: (a && txt(a.nummer)) || keys.at(-1), baustelle: b.name }, gleich: (x) => dieselbe(x) || (a && txt(x.akte) === txt(a.nummer)) };
}
async function startLesen(o) {
  const art = artIm(o.satz), l = await o.lesen.ktKetten(); if (!l) return ungelesen; const z = await objekt(art, o); if (z.halt) return z;
  const da = l.find((k) => k.kette === art.kette && z.gleich(k.kontext || {})); if (da && da.abgebrochen) return { halt: "Diese Kette wurde abgebrochen. Sie läuft nicht weiter.", zeilen: [...kopfZeilen(da), ["Grund", txt(da.abgebrochen.grund) || "nicht eingetragen"]] };
  const k = da || { kette: art.kette, kontext: z.kontext, schritte: [] }, alle = await schritte(k, o.kontext.drole), x = alle.find((y) => y.s.stand !== "erledigt"); if (!x) return { halt: "Alle Schritte dieser Kette sind schon gemacht.", zeilen: kopfZeilen(k) };
  return schrittKarte(k, da ? x : alle.find((y) => y.d.kern) || x, alle, o, { neu: !da });
}
// ---- 2. un pas : le prochain, ou celui qui est nommé -------------------------------------------------------------------------
const TEIL = /\bschritt\b\s*(.*?)\s*\b(?:im|in\s+der|beim|bei\s+der|für|von|der\s+kette)\s+(.+)$/iu;
async function schrittLesen(o) {
  const bsp = "Zum Beispiel: Mach den nächsten Schritt im Abschluss Hanau", kopf = teilen(o.satz).kopf, l = await o.lesen.ktKetten(); if (!l) return ungelesen; const m = TEIL.exec(kopf), r = eineKette(m ? m[2] : kopf.replace(/.*?\bschritt\b/iu, ""), l.filter(offen), bsp, "Es ist keine passende Kette offen. Zum Beispiel: Bereite den Abschluss der Baustelle Hanau vor"); if (r.halt) return r;
  const alle = await schritte(r.k, o.kontext.drole), auf = alle.filter((x) => x.s.stand !== "erledigt"); let x = auf.find((y) => y.darf) || auf[0];
  if (m && worte(m[1]).length) { x = schrittIm(m[1], alle); if (!x) return { halt: `Diesen Schritt gibt es in der Kette nicht. ${bsp}`, zeilen: [...kopfZeilen(r.k), ["Offene Schritte", auf.map((y) => y.name).join(" · ")]] }; if (x.s.stand === "erledigt") return { halt: "Dieser Schritt ist schon gemacht.", zeilen: [...kopfZeilen(r.k), ["Schritt", x.name], ...rest(alle, x.code)] }; }
  return schrittKarte(r.k, x, alle, o);
}
async function zurueckLesen(o) {
  const bsp = "Zum Beispiel: Zieh den Schritt Material im Abschluss Hanau zurück: Lager hat keine Zeit", { kopf, text } = teilen(o.satz), l = await o.lesen.ktKetten(); if (!l) return ungelesen; const m = TEIL.exec(kopf.replace(/\s+zurück\b.*$/iu, "")), mit = l.filter((k) => !k.abgebrochen && L(k.schritte).some((s) => s && s.stand === "erledigt"));
  const r = eineKette(m ? m[2] : kopf.replace(/.*?\bschritt\b/iu, ""), mit, bsp, "In keiner offenen Kette ist ein Schritt gemacht."); if (r.halt) return r; const alle = await schritte(r.k, o.kontext.drole), fertig = alle.filter((x) => x.s.stand === "erledigt"), x = m && worte(m[1]).length ? schrittIm(m[1], fertig) : fertig.length === 1 ? fertig[0] : null, grund = ohneEnde(text);
  if (!x) return { halt: `Welcher Schritt? ${bsp}`, zeilen: [...kopfZeilen(r.k), ["Gemacht", fertig.map((y) => y.name).join(" · ")]] }; const zeilen = [...kopfZeilen(r.k), ["Schritt", x.name], ["Grund", grund || "fehlt"]];
  if (!x.darf) return { halt: "Dein Profil darf diesen Schritt nicht ändern.", zeilen }; if (x.code === PLAN) return { halt: "Diesen Schritt nimmst du im Wochenplan zurück: Öffne die Schicht und setz die Person dort wieder ein.", zeilen }; if (!x.d.umkehrbar) return { halt: "Dieser Schritt lässt sich nicht zurückholen: was verschickt ist, bleibt verschickt.", zeilen }; if (!grund) return { halt: `Warum wird der Schritt zurückgezogen? ${bsp}`, zeilen };
  return { zeilen, ...(x.d.zugewiesen ? { offen: ["Die Aufgabe dazu wird gelöscht. Die Kette bleibt offen."] } : {}), schritt: S(KT_TUER.ZURUECK, { ketteId: r.k.id, schritt: x.code, grund, drole: o.kontext.drole }, `Den Schritt „${x.name}“ zurückziehen`) };
}
async function abLesen(o) {
  const bsp = "Zum Beispiel: Brich die Kette Abschluss Hanau ab: Auftrag läuft weiter", { kopf, text } = teilen(o.satz), l = await o.lesen.ktKetten(); if (!l) return ungelesen; const { ketteAbbrechbar } = await import("../../ketten/steuerung.js"), r = eineKette(kopf, l.filter(ketteAbbrechbar), bsp, "Es läuft keine Kette, die sich abbrechen lässt."); if (r.halt) return r;
  const grund = ohneEnde(text), fertig = (await schritte(r.k, o.kontext.drole)).filter((x) => x.s.stand === "erledigt").map((x) => x.name), zeilen = [...kopfZeilen(r.k), ["Bleibt gemacht", fertig.join(" · ") || "nichts"], ["Grund", grund || "fehlt"]]; if (!grund) return { halt: `Warum wird die Kette abgebrochen? ${bsp}`, zeilen };
  return { zeilen, offen: ["Eine abgebrochene Kette läuft nicht weiter. Das lässt sich nicht zurückholen."], schritt: S(KT_TUER.AB, { ketteId: r.k.id, grund, drole: o.kontext.drole }, "Die Kette abbrechen") };
}
const FRAGE = /\?$|^(?:wer|was|wie|wo|wann|welche\w*|warum|wieso|weshalb|gibt|ist|sind|hat|haben|zeig\w*)\b/iu, G = (id, titel, recht, test, lesen) => ({ id, titel, auftrag: "aufgabe-zuweisen", ansichten: null, recht, re: { test: (s) => { const t = txt(s); return !FRAGE.test(t) && test(teilen(t).kopf); } }, lesen });
const ART_ODER_KETTE = (s) => /\bketten?\b/iu.test(s) || !!artIm(s), GELD = /\b(?:monat\w*|lohn\w*|woche|projekts?|kw|januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember)\b/iu;
const START = /^(?:bitte\s+)?(?:bereite?\s.*\bvor$|(?:start|beginn|eröffn)\p{L}*\s)/iu;
/** « Abschluss » : une Baustelle, jamais un mois ni un projet. L'Audit-Probe seule reste le geste de projektQm.js ; ici, « als Kette ». L'Ersatz s'ouvre par « Such einen Ersatz ». */
const darfStarten = (s) => { if (!START.test(s)) return false; const a = artIm(s), k = /\bketten?\b/iu.test(s); return !!a && a.kette !== "abwesenheit" && (a.kette === "audit_probe" ? k : a.kette === "baustellenende" ? !GELD.test(s) : a.kette === "neuer_auftrag" ? k || /\bneuen?r?\s+(?:baustelle|auftrag)\b/iu.test(s) : k || !/\bvor$/iu.test(s)); };
export const KETTEN_GESTEN = Object.freeze([
  G("kt-zurueck", "Schritt einer Kette zurückziehen", ["koordination"], (s) => /^(?:bitte\s+)?(?:zieh|nimm|nehm)\p{L}*\s+(?:den\s+)?(?:letzten\s+)?schritt\b.*\bzurück\b/iu.test(s) && ART_ODER_KETTE(s), zurueckLesen),
  G("kt-abbrechen", "Kette abbrechen", ["kette"], (s) => /^(?:bitte\s+)?(?:brich|brech|stopp|beend)\p{L}*\s+(?:die\s+|den\s+)?(?:\p{L}+-?)?kette\b/iu.test(s), abLesen),
  G("kt-schritt", "Nächster Schritt einer Kette", ["koordination", "kette"], (s) => /^(?:bitte\s+)?(?:mach|start|geh|führ|gib)\p{L}*\s+(?:den\s+)?(?:nächsten\s+)?schritt\b/iu.test(s) && ART_ODER_KETTE(s), schrittLesen),
  /** « Bereite die Aufnahme … vor » bleibt die Fiche einer neuen Person (geldPersonal) ; die Kette gilt für eine, die schon in den Stammdaten steht. */
  { ...G("kt-start", "Kette vorbereiten", ["koordination"], darfStarten, startLesen), passt: (s, welt) => (artIm(s) || {}).kette !== "aufnahme" || personenImSatz(teilen(s).kopf, maVon(welt)).personen.length > 0 },
]);

const R = async () => (await repoM()).kettenRepository, sauber = (r) => (r && r.refus ? nein(txt(r.refus.code) || "nein", txt(r.refus.text) || "Die App hat das nicht angenommen.") : !r || r.art === "fehlgeschlagen" ? nein(txt(r && r.fehler && r.fehler.code) || "nein", "Der Schritt ging nicht. Nichts weiter wurde gemacht.") : null);
const mit = (f) => async (a = {}) => { try { return await f(a); } catch (e) { return nein("nein", txt(e && e.message) || "Die App hat das nicht angenommen."); } };
/** Un pas : son oui, puis son exécution. La Kundeninformation : dire « mach » est la réponse « Ja, Aufgabe anlegen ». */
async function einSchritt({ ketteId, schritt, weekTag, drole, von }) {
  const r = await R(), k = await r.holen(ketteId); if (!k) return nein("weg", "Diese Kette gibt es nicht mehr."); const s = L(k.schritte).find((x) => x && x.code === schritt) || {}; if (s.stand === "erledigt") return nein("schon", "Dieser Schritt ist inzwischen schon gemacht."); const wo = { ketteId, von, drole };
  if (!s.freigabe) { const f = await r.freigeben({ ...wo, schritte: [schritt] }), n = f && f.refus ? sauber(f) : null; if (n) return n; if (!L(f && f.gegeben).length && !L(f && f.schon).length) return nein("falsche_rolle", "Dein Profil darf diesen Schritt nicht freigeben."); }
  const woche = weekTag ? await (await import("../../../data/repositories/planung.js")).planungRepository.readWeek(weekTag, { basis: false }) : null, arg = { ...wo, schritt, ...(woche ? { woche } : {}), ...(schritt === KUNDE ? { kundenregelGeprueft: true } : {}) }, x = s.stand === "fehlgeschlagen" ? await r.schrittWiederholen(arg) : await r.schrittAusfuehren(arg); return sauber(x) || { ok: true, id: ketteId, schritt };
}
const zurueckziehen = async (a, grund) => sauber(await (await R()).schrittZurueckziehen({ ketteId: a.ketteId, schritt: a.schritt, grund, von: a.von, drole: a.drole })) || { ok: true, id: a.ketteId };
export const kettenTueren = () => ({
  [KT_TUER.START]: mit(async (a) => { const v = await (await R()).vorbereiten({ kette: a.kette, kontext: a.kontext, von: a.von, drole: a.drole }); if (v && v.refus) return sauber(v); return einSchritt({ ...a, ketteId: v.kette.id }); }),
  ketteVorbereitenWeg: mit((a) => (a.ergebnis && a.ergebnis.id ? zurueckziehen({ ...a, ketteId: a.ergebnis.id }, RUECKNAHME) : nein("nichts", "Hier ist nichts zurückzunehmen."))),
  [KT_TUER.SCHRITT]: mit(einSchritt), ketteSchrittWeg: mit((a) => zurueckziehen(a, RUECKNAHME)), [KT_TUER.FEST]: mit(einSchritt),
  [KT_TUER.ZURUECK]: mit((a) => zurueckziehen(a, a.grund)), ketteSchrittWieder: mit(einSchritt),
  [KT_TUER.AB]: mit(async (a) => sauber(await (await R()).abbrechen({ ketteId: a.ketteId, grund: a.grund, von: a.von, drole: a.drole })) || { ok: true, id: a.ketteId }),
});
