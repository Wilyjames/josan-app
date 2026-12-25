// ============================================================
//  ZIEL → PLAN · « WAS PASSIERT NACH DEM JA? » (ZWILLING-SMART-4, 25.12.2026, ordre du Chef 01:48 et 01:56 ; clé zwilling:dossier_1225).
//  Un appui règle toute la chaîne : Wochenplan, Material, Unterkunft, Fahrten, Team informieren. Avant le oui, cinq lignes disent ce qui va se faire et ce qui reste ;
//  après, les mêmes cinq lignes disent ce qui s'est fait. Pas de deuxième « Ja ». Un seul « Rückgängig ».
//  L'envoi est celui de la maison (assistent/voll1224/geldPlan.js : `planLage`, `planSenden`, donc planAnAlleSenden) : mêmes contrôles, même cloche, jamais WhatsApp.
//  Un envoi qui échoue ne défait pas le plan : la ligne dit qui n'a rien reçu et pourquoi.
//  Clé éteinte : la carte d'hier, et « Plan senden » reste à la main.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js"; import { DIENSTE, standVon } from "./wartet1225.js";

export const DOSSIER_SCHALTER = "zwilling:dossier_1225";
export const dossierAn = (an = schalterAn) => { try { return an(DOSSIER_SCHALTER) === true; } catch { return false; } };
const txt = (v) => (v == null ? "" : String(v)).trim();
const L = (v) => (Array.isArray(v) ? v : []);
const leuteWort = (n) => `${n} ${n === 1 ? "Person" : "Personen"}`;
export const SCHRITTE = Object.freeze([["plan", "Wochenplan"], ["material", "Material"], ["unterkunft", "Unterkunft"], ["fahrten", "Fahrten"], ["team", "Team informieren"]]);
const UNBEKANNT = { stand: "offen", text: "nicht gelesen" };

/** Les personnes du plan, une fois chacune. */
export function leuteAus(zeilen) { const m = new Map(); for (const z of L(zeilen)) for (const x of Object.values((z && z.perDay) || {})) if (txt(x && x.maId)) m.set(txt(x.maId), { maId: txt(x.maId), name: txt(x.name) }); return [...m.values()]; }

/** Dernière préparation : le message au Team entre dans l'ordre. `an` faux : l'ordre d'hier, tel quel. */
export function mitSenden(a, stand, { an = dossierAn } = {}) {
  if (!a || !a.ok || !an()) return a;
  const leute = leuteAus(a.args.zeilen), wi = L(stand && stand.weeks).findIndex((w) => w && txt(w.tag) === a.args.weekTag); if (!leute.length) return a;
  const text = `${leuteWort(leute.length)} ${leute.length === 1 ? "bekommt" : "bekommen"} den Wochenplan als Mitteilung in der App`;
  return { ...a, args: { ...a.args, senden: { wi } }, zeilen: [...a.zeilen, ["Team informieren", text]], nachJa: { ...a.nachJa, team: { stand: "macht", text } },
    offen: a.offen.map((s) => txt(s.replace(/^Die Personen erfahren es erst mit „Plan senden“\.\s*/u, ""))).filter(Boolean) };
}

/** Les cinq lignes avant le oui. stand : « macht » se fait, « teil » en partie, « offen » reste à faire, « nichts » rien à faire. null : clé éteinte. */
export function schritteVor(a) {
  if (!a || !a.ok || !a.nachJa || !a.nachJa.team) return null;
  return SCHRITTE.map(([id, name]) => ({ id, name, ...(a.nachJa[id] || UNBEKANNT) }));
}
/** Une étape n'est pas passée et tout a été repris : le même ordre sans elle. Un appui, et l'étape reste nommée, à inscrire dans son service. */
export const OHNE = Object.freeze({ unterkunft: { args: "betten", zeile: "Unterkunft", knopf: "Ohne Unterkunft eintragen" }, fahrten: { args: "fahrten", zeile: "Fahrten", knopf: "Ohne Fahrten eintragen" } });
export function auftragOhne(a, schritt) {
  const o = OHNE[schritt]; if (!a || !a.ok || !o) return a; const text = `Ging nicht mit: Das trägst du danach bei ${o.zeile} ein`, args = Object.fromEntries(Object.entries(a.args).filter(([k]) => k !== o.args));
  return { ...a, args, zeilen: a.zeilen.filter(([z]) => z !== o.zeile), offen: [`${text}.`, ...a.offen], ...(a.nachJa ? { nachJa: { ...a.nachJa, [schritt]: { stand: "offen", text } } } : {}) };
}
/** Les phrases de la carte que les cinq lignes ne disent pas déjà. */
export const offenDazu = (a) => { const schon = Object.values(a.nachJa || {}).map((x) => x.text).join(" "); return L(a.offen).filter((s) => !schon.includes(s) && !/^(?:Unterkunft|Fahrzeug|Fahrt|Die Fahrten)\b.*(?:trägst du danach ein|bestätigst du in der Fahrgemeinschaft)\.$/u.test(s)); };

const mitfahrtNach = (m, vor) => { const ohne = L(m.ohne), rest = [...new Set(ohne.map((x) => x.name))]; return !ohne.length ? { stand: vor.stand === "teil" ? "teil" : "fertig", text: `Eingetragen: ${vor.text}` }
  : { stand: L(m.da).length ? "teil" : "offen", text: `Kein Platz eingetragen für ${rest.slice(0, 3).join(", ")}${rest.length > 3 ? ` und ${rest.length - 3} weitere` : ""}: ${ohne[0].grund.replace(/\.?$/, ".")} Das trägst du in der Fahrgemeinschaft ein.` }; };
/** « füllt 8 offene Posten in X (Mo) » → « 8 offene Posten in X besetzt (Mo) » : après le oui, c'est fait. */
export const eingetragenText = (t) => { const m = /^füllt (\d+) offenen? Posten in (.*?) (\([^()]*\))(?=;|$)/u.exec(t); return m ? `${m[1]} ${m[1] === "1" ? "offener" : "offene"} Posten in ${m[2]} besetzt ${m[3]}${t.slice(m[0].length)}` : `Eingetragen: ${t}`; };
/** Un service dont l'écriture attend encore, ou n'est pas arrivée (wartet1225.js) : la ligne le dit au lieu de « Reserviert ». */
export const wartetZeile = (e, dienst, text) => { const s = standVon(e, dienst); return !s ? null : s === "wartet" ? { stand: "teil", wort: "wartet", text: `Noch nicht gesendet: ${text.replace(/\.$/, "")}. Der Eintrag geht von selbst raus, sobald wieder Netz da ist.` } : { stand: "offen", text: `Nicht auf dem Server angekommen: ${text.replace(/\.$/, "")}. Bitte dort nachsehen.` }; };
/** Les mêmes lignes après le oui, d'après ce que les portes ont rendu. */
export function schritteNach(vor, e = {}) {
  if (!vor) return null;
  const t = e.team || null, gut = { stand: "fertig" }, ohne = t ? [...L(t.ohne)] : [];
  const neu = { plan: () => ({ ...gut, text: eingetragenText(vor.find((s) => s.id === "plan").text) }), material: () => ({ ...gut, text: `Eingetragen: ${vor.find((s) => s.id === "material").text}` }),
    unterkunft: () => (L(e.betten).length ? { stand: vor.find((s) => s.id === "unterkunft").stand === "teil" ? "teil" : "fertig", text: `Reserviert: ${vor.find((s) => s.id === "unterkunft").text}` } : { stand: "offen", text: "Kein Bett reserviert" }),
    fahrten: () => (e.mitfahrt ? mitfahrtNach(e.mitfahrt, vor.find((s) => s.id === "fahrten")) : e.fahrten ? { ...gut, text: `Vorgeschlagen: ${vor.find((s) => s.id === "fahrten").text}` } : { stand: "offen", text: "Kein gemeinsames Auto gefunden" }),
    team: () => (!t ? { stand: "offen", text: "Nicht gesendet" } : t.grund && !L(t.an).length ? { stand: "offen", text: `Noch nicht gesendet: ${t.grund.replace(/\.?$/u, ".")} Du kannst es im Wochenplan mit „Plan senden“ nachholen.` }
      : { stand: ohne.length ? "teil" : "fertig", text: `${L(t.an).length ? `Gesendet an ${leuteWort(t.an.length)}` : "Alle hatten den Plan schon"}${ohne.length ? `. Nicht erreicht: ${ohne.slice(0, 5).join(", ")}${ohne.length > 5 ? ` und ${ohne.length - 5} weitere` : ""}` : ""}` }) };
  return vor.map((s) => (s.stand === "macht" || s.stand === "teil" ? { ...s, ...neu[s.id](), ...(DIENSTE[s.id] && (s.id === "unterkunft" ? L(e.betten).length : e.fahrten || (e.mitfahrt && !L(e.mitfahrt.ohne).length)) ? wartetZeile(e, s.id, s.text) : null) } : s));
}

/** Les portes de la maison pour l'envoi, chargées au premier oui. */
export const hausSenden = async () => { const G = await import("../assistent/voll1224/geldPlan.js"); return { lage: G.planLage, senden: G.planTueren()[G.PLAN_TUER.SENDEN] }; };
/**
 * Le plan part à ces personnes, puis se relit : qui l'attend encore ne l'a pas reçu.
 * → { an: [{ maId, name }], ohne: [nom], grund } ; ne lève jamais.
 */
export async function teamSenden({ weekTag, wi, leute, von }, { lage, senden }) {
  const alle = leute.map((p) => p.name), nichts = (grund) => ({ an: [], ohne: alle, grund });
  try {
    const nur = { viele: leute }, l = await lage(weekTag, nur); if (!l) return nichts("Der Plan ist gerade nicht ganz gelesen.");
    const soll = L(l.lage.zuSenden), ohneKonto = [...new Set([...L(l.abwesend), ...L(l.lage.alle).filter((n) => !L(l.lage.mitFiche).includes(n))])]; if (!soll.length) return { an: [], ohne: ohneKonto, grund: ohneKonto.length === alle.length ? "Niemand davon ist in der App erreichbar." : "" };
    const r = await senden({ weekTag, wi, nur, namen: soll, stempel: l.stempel, von }); if (!r || r.ok !== true) return nichts(txt(r && r.refus && r.refus.text) || "Der Versand hat nicht geantwortet.");
    const danach = await lage(weekTag, nur).catch(() => null), warten = danach ? soll.filter((n) => L(danach.lage.zuSenden).includes(n)) : [];
    return { an: leute.filter((p) => soll.includes(p.name) && !warten.includes(p.name)), ohne: [...new Set([...ohneKonto, ...warten])], grund: danach ? "" : "Ob alle den Plan haben, ist nicht bestätigt." };
  } catch (e) { return nichts(txt(e && e.message) || "Der Versand hat nicht geantwortet."); }
}
