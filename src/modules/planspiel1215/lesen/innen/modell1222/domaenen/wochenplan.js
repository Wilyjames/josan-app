// C2-PS-INNEN-W1 · 22.12.2026 — DOMAINE « Wochenplan » (contrat CONTRAT-INNEN-1222). Pur, voir _w1.js.
// Le lieu répond à « Steht die Woche? » : les vraies Schichten, chacune à SON jour ; une Schicht qui manque de monde dit combien de
// personnes sont libres ce jour-là d'après le plan (les papiers ne sont pas jugés ici : la phrase le dit).
import { kontext, schichtenLesen, schichtObjekt, nichtGelesenVon, modellBauen, verweigertModell, TAG_STUFEN, summe, std, zahlWort, liste, istObj, txt, NG } from "./_w1.js";

export const DOMAENE = "wochenplan";
export const FRAGE = "Steht die Woche?";
export const QUELLEN = Object.freeze(["weeks", "sperren", "bestaetigungen", "durchfuehrung", "lnStaende", "lnDigital", "baustellen", "mitarbeiter"]);

export function modell(opt = {}) {
  const K = kontext(opt);
  if (!K.sichten.includes("plan")) return verweigertModell(FRAGE);
  const achse = { art: "zeit", stufen: TAG_STUFEN(K.g) };
  const S = schichtenLesen(K);
  const nichtGelesen = nichtGelesenVon(K.q, QUELLEN);
  if (!K.g) nichtGelesen.push({ id: "kw", name: "Kalenderwoche" });
  if (!S || !K.g) return modellBauen({ frage: FRAGE, achse, nichtGelesen, leer: `Wochenplan: ${NG}.` });
  const alle = Array.isArray(K.q.mitarbeiter) ? K.q.mitarbeiter.filter((m) => istObj(m) && txt(m.id)).map((m) => txt(m.id)) : null;
  const objekte = S.map((s) => {
    const o = schichtObjekt(K, s, { stufe: `tag-${s.d}` });
    if (!s.vorbei && o.zustand === "blockiert" && alle && K.sperren) {
      const belegt = new Set(S.filter((x) => x.datum === s.datum && !x.storniert && !x.ausfall).flatMap((x) => x.personen.map((p) => p.maId)));
      const frei = alle.filter((id) => !belegt.has(id) && !K.sperren.has(`${id}|${s.datum}`)).length;
      o.bedingungen = [...o.bedingungen, { id: "ersatz", name: frei ? `Ersatz: ${zahlWort(frei, "Person", "Personen")} an diesem Tag frei (Nachweise hier nicht geprüft)` : "Ersatz: an diesem Tag ist niemand frei", zustand: frei ? "ok" : "blockiert" }];
    }
    return o;
  });
  const lebt = objekte.filter((_, i) => !S[i].storniert && !S[i].ausfall);
  const n = (z) => lebt.filter((o) => o.zustand === z).length;
  const weg = lebt.filter((o) => o.zustand === "blockiert"), verloren = summe(weg.map((o) => o.stunden)), mind = weg.some((o) => o.stunden == null) ? "mindestens " : "";   // eine Zahl fehlt : „mindestens“
  return modellBauen({ frage: FRAGE, achse, objekte, nichtGelesen,
    antwort: !lebt.length ? null : n("blockiert") ? `Nein: ${zahlWort(n("blockiert"), "Schicht kann", "Schichten können")} so nicht stattfinden${verloren != null ? ` (${mind}${std(verloren)})` : ""}.`
      : n("offen") ? `Noch nicht: ${zahlWort(n("offen"), "Schicht ist", "Schichten sind")} offen.` : n("ohne") ? `Nicht sicher: bei ${zahlWort(n("ohne"), "Schicht", "Schichten")} fehlt eine Lesung.` : `Ja: alle ${lebt.length} Schichten stehen.`,
    leer: objekte.length ? null : liste(K.q.weeks).length ? `In der ${K.kwText} ist keine Schicht geplant.` : "Es ist keine Woche angelegt." });
}
export default modell;
