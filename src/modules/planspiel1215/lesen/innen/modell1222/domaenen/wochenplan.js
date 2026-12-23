// C2-PS-INNEN-W1 · 22.12.2026 — DOMAINE « Wochenplan » (contrat CONTRAT-INNEN-1222). Pur, voir _w1.js.
// Le lieu répond à « Steht die Woche? » : les vraies Schichten, chacune dans la pièce de son étape (Bedarf → Ablage) ; une Schicht qui manque de monde dit combien de
// personnes sont libres ce jour-là d'après le plan (les papiers ne sont pas jugés ici : la phrase le dit).
import { kontext, schichtenLesen, schichtObjekt, nichtGelesenVon, modellBauen, verweigertModell, datum, heutiges, summe, std, zahlWort, liste, istObj, txt, NG } from "./_w1.js";

import { lesenInnenWochenplan } from "../../wochenplan.js";

export const DOMAENE = "wochenplan";
export const FRAGE = "Steht die Woche?";
export const QUELLEN = Object.freeze(["weeks", "sperren", "bestaetigungen", "durchfuehrung", "lnStaende", "lnDigital", "baustellen", "mitarbeiter"]);

export function modell(opt = {}) {
  const K = kontext(opt);
  if (!K.sichten.includes("plan")) return verweigertModell(FRAGE);
  const bau = { plan: "wochenplan", alt: heutiges(lesenInnenWochenplan, opt) };
  const S = schichtenLesen(K);
  const nichtGelesen = nichtGelesenVon(K.q, QUELLEN);
  if (!K.g) nichtGelesen.push({ id: "kw", name: "Kalenderwoche" });
  if (!S || !K.g) return modellBauen({ frage: FRAGE, ...bau, kw: K.g ? K.g.kw : null, nichtGelesen, leer: `Wochenplan: ${NG}.` });
  const alle = Array.isArray(K.q.mitarbeiter) ? K.q.mitarbeiter.filter((m) => istObj(m) && txt(m.id)).map((m) => txt(m.id)) : null;
  const objekte = S.map((s) => {
    const o = schichtObjekt(K, s);
    if (!s.vorbei && o.zustand === "blockiert" && alle && K.sperren) {
      const belegt = new Set(S.filter((x) => x.datum === s.datum && !x.storniert && !x.ausfall).flatMap((x) => x.personen.map((p) => p.maId)));
      const frei = alle.filter((id) => !belegt.has(id) && !K.sperren.has(`${id}|${s.datum}`)).length;
      o.bedingungen = [...o.bedingungen, { id: "ersatz", name: frei ? `Ersatz: ${zahlWort(frei, "Person", "Personen")} an diesem Tag frei (Nachweise hier nicht geprüft)` : "Ersatz: an diesem Tag ist niemand frei", zustand: frei ? "ok" : "blockiert" }];
    }
    return o;
  });
  // les absences approuvées de la semaine : à la Besetzung, là où elles comptent (la personne et le jour, jamais le motif)
  const abwesend = K.sperren ? [...K.sperren].map((k) => k.split("|")).filter(([id, t]) => id && K.g.tage.includes(t) && K.sieht(id)).sort((a, b) => a[1].localeCompare(b[1]) || a[0].localeCompare(b[0])).map(([id, t]) => ({ id: `abwesend:${id}:${t}`, art: "person", name: K.anzeige(id), titel: `${K.anzeige(id)}, abwesend am ${datum(t)}`, kurz: `abwesend ${datum(t).slice(0, 6)}`, bild: { art: "weg" }, stufe: "besetzung", zustand: "ok", grund: null, verantwortlich: null, frist: null, stunden: null,
    links: [`mitarbeiter:${id}`, ...S.filter((s) => s.datum === t && s.personen.some((p) => p.maId === id)).map((s) => s.id)], bedingungen: [{ id: "genehmigt", name: "Abwesenheit genehmigt", zustand: "ok" }], gesten: [], fuenf: { geplant: `Abwesend am ${datum(t)}.`, getan: "Genehmigt.", beweise: "Eintrag in den Abwesenheiten.", fehlt: "Nichts.", geste: "Nichts zu tun." } })) : [];
  const fehlH = new Map(objekte.map((o, i) => [o.id, S[i].je == null ? 0 : S[i].je * S[i].sollFehlt.reduce((n, f) => n + f.fehlt, 0)]));   // die Stunden der leeren Plätze
  const lebt = objekte.filter((_, i) => !S[i].storniert && !S[i].ausfall), kommt = new Set(objekte.filter((_, i) => !S[i].vorbei).map((o) => o.id));
  const n = (z) => lebt.filter((o) => o.zustand === z).length;
  const rot = lebt.filter((o) => o.zustand === "blockiert"), weg = rot.filter((o) => kommt.has(o.id) && o.stufe !== "nachweis"), alte = rot.filter((o) => !kommt.has(o.id)), alt = alte.length, lnNein = rot.length - weg.length - alt, lnSatz = `${lnNein === 1 ? "1 Leistungsnachweis ist" : `${lnNein} Leistungsnachweise sind`} abgelehnt.`, verloren = summe(weg.map((o) => (o.stunden == null && !fehlH.get(o.id) ? null : (o.stunden || 0) + fehlH.get(o.id)))), mind = weg.some((o) => o.stunden == null && !fehlH.get(o.id)) ? "mindestens " : "";   // eine Zahl fehlt : „mindestens“
  // jamais un nombre sans sa cause : les deux raisons les plus fréquentes, telles que les Schichten les disent
  const ursachen = (l) => { const je = new Map(); for (const o of l) { const g = txt(o.grund).replace(/\.$/, ""); if (g) je.set(g, (je.get(g) || 0) + 1); } const r = [...je].sort((a, b) => b[1] - a[1]).slice(0, 2).map(([g, m]) => (m > 1 ? `${m} × ${g}` : g)); return r.length ? ` (${r.join(", ")}${je.size > 2 ? " und anderes" : ""})` : ""; };
  const altSatz = `${zahlWort(alt, "vergangene Schicht ist", "vergangene Schichten sind")} nicht abgeschlossen${ursachen(alte)}.`, offene = lebt.filter((o) => o.zustand === "offen"), offenSatz = `${zahlWort(offene.length, "Schicht ist", "Schichten sind")} noch nicht fertig${ursachen(offene)}.`;
  return modellBauen({ frage: FRAGE, ...bau, kw: K.g ? K.g.kw : null, titel: `Wochenplan ${K.kwText}`, objekte: [...objekte, ...abwesend], nichtGelesen,
    antwort: !lebt.length ? null : weg.length ? `Nein: ${zahlWort(weg.length, "Schicht kann", "Schichten können")} so nicht stattfinden${verloren != null ? ` (${mind}${std(verloren)})` : ""}.${alt ? ` ${altSatz}` : ""}${lnNein ? ` ${lnSatz}` : ""}`
      : alt ? `Noch nicht: ${altSatz}${offene.length ? ` ${offenSatz}` : ""}`
      : lnNein ? `Noch nicht: ${lnSatz}`   // ein abgelehnter Nachweis hält keine Schicht auf
      : offene.length ? `Noch nicht: ${offenSatz}` : n("ohne") ? `Nicht sicher: bei ${zahlWort(n("ohne"), "Schicht", "Schichten")} fehlt eine Lesung.` : `Ja: alle ${lebt.length} Schichten stehen.`,
    leer: objekte.length ? null : liste(K.q.weeks).length ? `In der ${K.kwText} ist keine Schicht geplant.` : "Es ist keine Woche angelegt." });
}
export default modell;
