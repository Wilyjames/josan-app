// JOSAN · Fragen über das Ganze (S1, 24.12.2026, « Fragen ohne Grenze ») : alles bereit, genug Leute, wer zu viel arbeitet, wo die Probleme liegen.
// Jede Zahl kommt von dem Leser oder der Regel, die der Bildschirm schon benutzt ; was nicht gelesen ist, steht in der Grenze und zählt nie als null. PUR.
import { verfMit } from "../../../werDaFrei1226.js"; import { PLANUNG, istNachtEinsatz, nachtPosten } from "./planung.js";
import { MATERIAL } from "./material.js";
import { abwesenheitsListe } from "../../../../../modules/abwesenheit/logic.js";
import { bestaetigteFunktionen } from "../../../../funktionsliste.js";
import { funktionsLabel, funktionsCode } from "../../../../funktionen.js";
import { istBuero } from "../../../../einsatzbereich.js";
import { wocheLuecken } from "../../../../schichtVollstaendig.js";
import { ruheVerstoesse } from "../../../../woche.js";
import { istStorniert } from "../../../../istStorniert.js";
import { statusWirkung } from "../../../../lohn.js";
import { gleicherName } from "../../../../format.js";
import { isoDay, dayDate } from "../../../../dates.js";
import { register } from "./qualitaet.js";
import { funktionIm } from "./einsatz.js";
import { satz, zahlWort, zeitraum, wochenIn, wochenUm, schichtenIn, inZeit, beruehrt, istOrt, istPerson, datum, spanne, tagWort, stunden, txt, liste, lebt, einmal, aktive, plusTage, nichtGelesen, offenePostenMit, offenWort } from "../werkzeug.js";

const PLAN = { view: "plan" };
const ortWort = (x) => (x.f.baustelle ? ` auf ${x.f.baustelle}` : "");
/** Der Zeitraum ohne die Tage, die vorbei sind ; ganz vorbei : unverändert. */
const kommend = (x, z) => (z.von >= x.heute || z.bis < x.heute ? z : { ...z, von: x.heute, wort: z.von === z.bis ? z.wort : `${z.wort}, ab heute` });
const mitZeit = (x, z) => ({ ...x, f: { ...x.f, zeit: { ...x.f.zeit, genannt: "spanne", spanne: { von: z.von, bis: z.bis, wort: z.wort } } } });
const tageVon = (z) => { const l = []; for (let t = z.von; t <= z.bis && l.length < 62; t = plusTage(t, 1)) l.push(t); return l; };
const dieselbe = (e, m) => (txt(e.maId) && txt(m.id) ? txt(e.maId) === txt(m.id) : gleicherName(e.name, m.name));
const offenAm = (x, z) => wochenIn(x, z).flatMap((w) => offenePostenMit(w)).filter((p) => inZeit(p.iso, z));   // 24.12 : aussi les Schichten sans personne et sans fonction
const weggeher = (x, z) => { const A = abwesenheitsListe({ antraege: x.q.antraege.filter(lebt), verf: verfMit(x.q.maVerfuegbar, x.leute, z.von, z.bis), mitarbeiter: x.leute, heute: `${z.von}T12:00:00` }); return [...A.urlaub, ...A.krank, ...A.abwesend, ...A.nichtVerfuegbar].filter((a) => beruehrt(a.von, a.bis, z)); };
const istWeg = (weg, m, t) => weg.some((a) => beruehrt(a.von, a.bis, { von: t, bis: t }) && ((txt(a.maId) && txt(a.maId) === txt(m.id)) || gleicherName(a.name, m.name)));

/** Z0 24.12 (COORD) : « Was ist am Freitag? » : der wirkliche Tag aus dem Plan : die Schichten je Baustelle, die Posten ohne Person, wer abwesend ist. Kein Grund einer Abwesenheit. */
function tagesLage(x) {
  const z = zeitraum(x.f); if (!wochenIn(x, z).length) return satz(`${z.wort}: Dafür gibt es noch keinen Wochenplan.`, [], { ziel: PLAN });
  const nacht = /^tageslage nachts/.test(txt(x.f.text)), art = (/^tageslage (frueh|spaet)/.exec(txt(x.f.text)) || [])[1], artPasst = (von) => { const h = +(/^(\d{1,2})[:.]/.exec(txt(von)) || [])[1]; return !art || (art === "frueh" ? h >= 4 && h < 10 : h >= 12 && h < 20); }, S = schichtenIn(x, z).filter((e) => istOrt(x, e.baustelle) && (!nacht || istNachtEinsatz(e)) && artPasst(e.von)), offen = offenAm(x, z).filter((p) => istOrt(x, p.baustelle) && (!nacht || nachtPosten(p)) && artPasst(p.uhrzeit)), n = offen.reduce((s, p) => s + Math.max(1, liste(p.offen).reduce((k, o) => k + o.anzahl, 0)), 0), tage = z.von !== z.bis;
  const orte = new Map(); for (const e of S) { const k = `${tage ? `${tagWort(e.iso)}, ` : ""}${txt(e.baustelle) || "ohne Baustelle"}`, o = orte.get(k) || { ort: txt(e.baustelle) || "ohne Baustelle", leute: new Set(), wer: new Set(), zeit: new Set() }; o.leute.add(txt(e.maId) || txt(e.name)); if (txt(e.name)) o.wer.add(txt(e.name)); if (txt(e.uhrzeit)) o.zeit.add(txt(e.uhrzeit)); orte.set(k, o); }
  const gelesen = Array.isArray(x.q.antraege), weg = gelesen ? weggeher(x, z) : [], namen = einmal(weg.map((a) => txt(a.name)).filter(Boolean)), imPlan = (name) => S.some((e) => gleicherName(e.name, name) && istWeg(weg, { id: e.maId, name: e.name }, e.iso));
  const geb = []; if (!x.f.baustelle) for (const m of aktive(x)) if (/^\d{4}-\d{2}-\d{2}/.test(txt(m.geburtstag))) for (const j of einmal([z.von.slice(0, 4), z.bis.slice(0, 4)])) { const iso = `${j}-${txt(m.geburtstag).slice(5, 10)}`; if (iso >= z.von && iso <= z.bis) geb.push({ iso, n: txt(m.name) }); }
  const wagen = x.f.baustelle || !x.q.fuhrpark ? [] : liste(x.q.fuhrpark.fahrzeuge).filter((v) => v && v.status !== "stillgelegt" && /^\d{4}-/.test(txt(v.tuevBis)) && inZeit(txt(v.tuevBis).slice(0, 10), z));   // COORD 25.12 : « was kommt auf uns zu » : auch, was an dem Tag fällig ist
  const ortsnamen = einmal([...orte.values()].map((o) => o.ort));
  const kopf = `${z.wort}${ortWort(x)}${nacht ? ", in der Nacht" : art ? `, ${art === "frueh" ? "Frühschicht" : "Spätschicht"}` : ""}: ${S.length ? `${zahlWort(S.length, "Schicht", "Schichten")} auf ${zahlWort(new Set(S.map((e) => txt(e.baustelle))).size, "Baustelle", "Baustellen")}${!tage && S.length > 4 && ortsnamen.length > 1 && ortsnamen.length < 6 ? `: ${ortsnamen.slice(0, -1).join(", ")} und ${ortsnamen.at(-1)}` : ""}` : "Keine Schicht ist geplant"}.${!tage && orte.size && S.length <= 4 ? ` ${[...orte.values()].map((o) => `${((l) => (l.length > 1 ? `${l.slice(0, -1).join(", ")} und ${l.at(-1)}` : l[0] || ""))([...o.wer])} in ${o.ort}${o.zeit.size ? `, ${[...o.zeit].sort().join(" und ")} Uhr` : ""}`).join("; ")}.` : ""} ${n ? zahlWort(n, "Posten ist", "Posten sind") : "Kein Posten ist"} ohne Person.${gelesen ? ` ${namen.length ? zahlWort(namen.length, "Person ist", "Personen sind") : "Niemand ist"} abwesend.` : ""}`;   // Z0 25.12 : wer, wo, wann schon im ersten Satz
  const zeilen = [...[...orte].map(([k, o]) => ({ text: `${k}: ${zahlWort(o.leute.size, "Person", "Personen")}${o.zeit.size ? `, ${[...o.zeit].sort().join(" und ")}` : ""}${(!tage || Date.parse(z.bis) - Date.parse(z.von) <= 2 * 864e5) && o.wer.size ? `: ${[...o.wer].join(", ")}` : ""}`, ziel: PLAN })),
    ...offen.map((p) => ({ text: `Offen: ${tage ? `${tagWort(p.iso)}, ` : ""}${p.baustelle || "ohne Baustelle"}, ${offenWort(p)}`, ziel: PLAN })),
    ...namen.map((name) => ({ text: `Abwesend: ${name}${imPlan(name) ? ", steht trotzdem im Plan" : ""}`, ziel: { view: "abwesenheiten" } })),
    ...geb.map((g) => ({ text: `Geburtstag: ${g.n}${tage ? `, ${tagWort(g.iso)}` : ""}`, ziel: { view: "stamm" } })),
    ...wagen.map((v) => ({ text: `TÜV läuft ab: ${txt(v.name) || txt(v.kennzeichen)}${tage ? `, ${datum(txt(v.tuevBis).slice(0, 10))}` : ""}`, ziel: { view: "fzwartung" } }))];
  return satz(kopf, zeilen, { ziel: PLAN, max: 30, grenze: `${gelesen ? "" : "Nicht gelesen: Abwesenheiten. "}Frag „Ist ${z.von === z.bis ? "an dem Tag" : "dann"} alles bereit?“ für Zusagen, Ruhezeit und Material.` });
}

export const UEBERBLICK = {
  "plan-f28": {   // dieselben Leser wie plan-f6, plan-f7, plan-f4, plan-f5 und mat-f3 : hier nur zusammengezählt
    titel: "Alles bereit", quelle: "Wochenplan, Zusagen, Abwesenheiten und Lager", ansicht: "plan", braucht: ["plan"], gern: ["bestStand", "antraege", "maVerfuegbar", "material", "fuhrpark"], gernNicht: (n, f) => /^tageslage\b/.test(txt(f && f.text)) && ["bestStand", "material"].includes(n),
    leser(x) {
      if (/^tageslage\b/.test(txt(x.f.text))) return tagesLage(x);
      const z = kommend(x, zeitraum(x.f)); if (!wochenIn(x, z).length) return satz(`${z.wort}: Dafür gibt es noch keinen Wochenplan.`, [], { ziel: PLAN });
      const S = schichtenIn(x, z).filter((e) => istOrt(x, e.baustelle)), offen = offenAm(x, z).filter((p) => istOrt(x, p.baustelle));
      if (!S.length && !offen.length) return satz(`${z.wort}${ortWort(x)}: Es ist keine Schicht geplant.`, [], { ziel: PLAN });
      const y = mitZeit(x, z), nicht = [], T = [];
      const frage = (id, L, was) => { const a = L[id].leser(y); if (a.gemessen === false) { nicht.push(was); return []; } return liste(a.zeilen); };
      const n = offen.reduce((s, p) => s + p.offen.reduce((k, o) => k + o.anzahl, 0), 0); if (n) T.push([zahlWort(n, "Posten ohne Person", "Posten ohne Person"), offen.map((p) => ({ text: `${tagWort(p.iso)}, ${p.baustelle || "ohne Baustelle"}: ${offenWort(p)}`, ziel: PLAN }))]);
      const luecken = frage("plan-f7", PLANUNG, "Angaben"); if (luecken.length) T.push([zahlWort(luecken.length, "Schicht mit fehlenden Angaben", "Schichten mit fehlenden Angaben"), luecken]);
      const zusage = frage("plan-f4", PLANUNG, "Zusagen"); if (zusage.length) T.push([zahlWort(zusage.length, "Schicht ohne Zusage", "Schichten ohne Zusage"), zusage.map((k) => ({ ...k, text: /\(abgelehnt\)$/.test(k.text) ? k.text : `${k.text}, noch keine Zusage` }))]);
      const ruhe = frage("plan-f5", PLANUNG, "Ruhezeit"); if (ruhe.length) T.push([`${ruhe.length}-mal zu wenig Ruhezeit`, ruhe]);
      if (Array.isArray(x.q.antraege)) {
        const weg = weggeher(x, z), l = S.filter((e) => istWeg(weg, { id: e.maId, name: e.name }, e.iso)); if (l.length) T.push([zahlWort(l.length, "Schicht mit einer abwesenden Person", "Schichten mit einer abwesenden Person"), l.map((e) => ({ text: `${e.name}: ${tagWort(e.iso)}, ${txt(e.baustelle)}, an diesem Tag nicht da`, ziel: PLAN }))]);
      } else nicht.push("Abwesenheiten");
      if (x.q.material) { const mat = frage("mat-f3", MATERIAL, "Material"); if (mat.length) T.push([zahlWort(mat.length, "Artikel fehlt", "Artikel fehlen"), mat]); } else nicht.push("Material");
      const grenze = `${nicht.length ? `Nicht gelesen: ${nicht.join(", ")}. Das zähle ich nicht als bereit. ` : ""}Fahrzeuge und Unterkunft prüfe ich hier nicht.`, orte = einmal([...S.map((e) => e.baustelle), ...offen.map((p) => p.baustelle)]).length;
      const wie = `${zahlWort(S.length, "Schicht", "Schichten")} auf ${zahlWort(orte, "Baustelle", "Baustellen")}`;
      if (!T.length) return satz(`${z.wort}${ortWort(x)}: ${nicht.length ? "Bis jetzt sehe ich nichts, was fehlt" : "Ja, alles ist bereit"}, ${wie}.`, [], { ziel: PLAN, grenze });
      return satz(`${z.wort}${ortWort(x)}: Nein, noch nicht alles. ${T.map(([k]) => k).join(", ")}.`, T.flatMap(([k, l]) => (l.length > 4 && T.length > 1 ? [...l.slice(0, 3), { text: `… und ${l.length - 3} weitere: ${k}`, ziel: PLAN }] : l)), { ziel: PLAN, max: 30, grenze: `Geprüft: ${wie}. ${grenze}` });
    },
  },
  "plan-f29": {
    titel: "Genug Leute", quelle: "Wochenplan (offene Posten), Funktionen und Abwesenheiten", ansicht: "plan", braucht: ["plan", "stammdaten", "antraege"], gern: ["verwaltung", "maVerfuegbar"],
    leser(x) {
      const roh = zeitraum(x.f, "woche"), z = kommend(x, roh); if (roh.bis < x.heute) return satz(`${roh.wort} ist vorbei.`, [], { ziel: PLAN });
      const code = funktionIm(x.f.text), wort = code ? funktionsLabel(code) : "", zu = x.q.verwaltung && x.q.verwaltung.maFunktionen, hat = (m) => !code || (zu ? bestaetigteFunktionen(m, zu).codes : liste(m.funktionen)).some((f) => funktionsCode(f) === code);
      const leute = aktive(x).filter((m) => !istBuero(m) && hat(m)), auftrag = /auftrag|baustelle|projekt|annehmen/i.test(x.f.text), mitWoche = wochenIn(x, z).length > 0;
      if (!leute.length) return satz(code ? `Bei niemandem ist ${wort} als Funktion eingetragen.` : "In den Stammdaten steht niemand für den Einsatz.", [], { ziel: PLAN });
      const S = schichtenIn(x, z), P = offenAm(x, z), weg = weggeher(x, z);
      const tag = tageVon(z).map((t) => { const im = S.filter((e) => e.iso === t), frei = leute.filter((m) => !istWeg(weg, m, t) && !im.some((e) => dieselbe(e, m))), offen = P.filter((p) => p.iso === t).reduce((s, p) => s + p.offen.filter((o) => !code || funktionsCode(o.code) === code).reduce((k, o) => k + o.anzahl, 0), 0); return { t, frei: frei.length, wer: frei, offen, rest: frei.length - offen, da: leute.filter((m) => !istWeg(weg, m, t)).length }; });
      // je Funktion (COORD2, 24.12.) : wie viele mit dieser Funktion an jedem Tag mindestens frei sind ; nur ohne genannte Funktion
      const codesVon = (m) => einmal((zu ? bestaetigteFunktionen(m, zu).codes : liste(m.funktionen)).map((f) => txt(funktionsCode(f)))), jeF = code ? [] : einmal(leute.flatMap(codesVon)).map((c) => ({ c, min: Math.min(...tag.map((k) => k.wer.filter((m) => codesVon(m).includes(c)).length)) })).sort((a, b) => String(a.c).localeCompare(String(b.c), "de", { numeric: true }));
      const eng = [...tag].sort((a, b) => a.rest - b.rest || a.t.localeCompare(b.t))[0], fehlt = tag.filter((k) => k.rest < 0), wer = code ? ` mit ${wort}` : "";
      const kopf = fehlt.length ? `Nein, es reicht nicht. Am ${tagWort(eng.t)} ${-eng.rest === 1 ? "fehlt" : "fehlen"} ${zahlWort(-eng.rest, "Person", "Personen")}${wer}.`
        : z.von === z.bis ? `${eng.rest ? "Ja" : "Knapp"}, ${eng.rest ? `${zahlWort(eng.rest, "Person", "Personen")}${wer} ${eng.rest === 1 ? "ist" : "sind"}` : `niemand${wer} ist`} noch frei${eng.offen ? `, die offenen Posten schon abgezogen` : ""}.`
          : `${eng.rest ? "Ja" : "Knapp"}, ${eng.rest ? `an jedem Tag ${eng.rest === 1 ? "ist" : "sind"} mindestens ${zahlWort(eng.rest, "Person", "Personen")}` : `am ${tagWort(eng.t)} ist niemand`}${wer} noch frei${P.length ? ", die offenen Posten schon abgezogen" : ""}.`;
      const namen = /#werfrei/u.test(`${x.f.text} ${x.f.roh || ""}`) && tag.length === 1 ? tag[0].wer.map((m) => ({ text: txt(m.name), ziel: PLAN })).sort((a, b) => a.text.localeCompare(b.text)) : []; return satz(`${z.wort}: ${mitWoche ? "" : "Es gibt noch keinen Wochenplan. "}${kopf}`, [...namen, ...jeF.map((f) => ({ text: `${funktionsLabel(f.c)}: ${z.von === z.bis ? "" : "an jedem Tag mindestens "}${f.min} frei`, ziel: PLAN })), ...tag.map((k) => ({ text: `${tagWort(k.t)}: ${k.frei} frei von ${leute.length}${k.offen ? `, ${zahlWort(k.offen, "Posten ist", "Posten sind")} noch ohne Person` : ""}`, ziel: PLAN }))], { ziel: PLAN, max: 24,
        grenze: `${auftrag ? "Wie viele Leute der neue Auftrag braucht, sagst du mir: Funktion, Tag und Uhrzeit. " : ""}${jeF.length ? "Wer mehrere Funktionen hat, zählt bei jeder mit. " : ""}Frei heißt: keine Schicht und keine Abwesenheit. Ruhezeit und Nachweise prüfst du beim Einplanen.${x.q.maVerfuegbar ? "" : " Selbst gemeldete freie Tage: nicht gelesen."}` });
    },
  },
  "plan-f32": {   // « Wer kann morgen einspringen? » ohne Namen (COORD2, 24.12.) : jeder offene Posten des Tages und wer mit dieser Funktion frei ist
    titel: "Einspringen", quelle: "Wochenplan (offene Posten), Funktionen und Abwesenheiten", ansicht: "plan", braucht: ["plan", "stammdaten", "antraege"], gern: ["verwaltung", "maVerfuegbar"],
    leser(x) {
      const z = x.f.zeit.genannt ? kommend(x, zeitraum(x.f, "tag")) : { von: x.heute, bis: x.heute, wort: "Heute" }, einTag = z.von === z.bis;
      if (!wochenIn(x, z).length) return satz(`${z.wort}: Dafür gibt es noch keinen Wochenplan.`, [], { ziel: PLAN });
      const zu = x.q.verwaltung && x.q.verwaltung.maFunktionen, codesVon = (m) => einmal((zu ? bestaetigteFunktionen(m, zu).codes : liste(m.funktionen)).map((f) => txt(funktionsCode(f))));
      const leute = aktive(x).filter((m) => !istBuero(m)), S = schichtenIn(x, z), weg = weggeher(x, z), freiAm = (t) => leute.filter((m) => !istWeg(weg, m, t) && !S.some((e) => e.iso === t && dieselbe(e, m)));
      const P = offenAm(x, z).filter((p) => istOrt(x, p.baustelle)).sort((a, b) => a.iso.localeCompare(b.iso) || txt(a.uhrzeit).localeCompare(txt(b.uhrzeit))), n = P.reduce((s, p) => s + p.offen.reduce((k, o) => k + o.anzahl, 0), 0);
      const grenze = `Frei heißt: keine Schicht und keine Abwesenheit an dem Tag. Ruhezeit, Nachweise und Weg prüft der Planungsassistent, sag dafür: „Such einen Ersatz für …“.${x.q.maVerfuegbar ? "" : " Selbst gemeldete freie Tage: nicht gelesen."}`;
      if (!n) { const f = einTag ? freiAm(z.von).map((m) => txt(m.name)).sort((a, b) => a.localeCompare(b, "de")) : [];
        return { titel: "Wochenplan", ...satz(`${z.wort}: Kein Posten ist ohne Person.${einTag ? ` ${f.length ? zahlWort(f.length, "Person ist", "Personen sind") : "Niemand ist"} frei.` : ""}`, f.length ? [{ text: `${f.slice(0, 12).join(", ")}${f.length > 12 ? ` und ${f.length - 12} weitere` : ""}`, ziel: PLAN }] : [], { ziel: PLAN, grenze }) }; }
      const zeilen = P.flatMap((p) => p.offen.map((o) => { const alle = p.ohneFunktion || !txt(o.code), k = freiAm(p.iso).filter((m) => alle || codesVon(m).includes(txt(o.code))).map((m) => txt(m.name)).sort((a, b) => a.localeCompare(b, "de"));
        return { text: `${einTag ? "" : `${tagWort(p.iso)}, `}${p.baustelle || "ohne Baustelle"}${p.uhrzeit ? `, ${p.uhrzeit}` : ""}, ${alle ? "Funktion fehlt im Plan" : `${o.anzahl} × ${funktionsLabel(o.code)}`}: ${k.length ? `${alle ? "frei ist" : "frei mit dieser Funktion"}: ${k.slice(0, 5).join(", ")}${k.length > 5 ? ` und ${k.length - 5} weitere` : ""}` : alle ? "niemand ist frei" : "niemand mit dieser Funktion ist frei"}`, ziel: PLAN }; }));
      return { titel: "Wochenplan", ...satz(`${z.wort}: ${zahlWort(n, "Posten ist", "Posten sind")} ohne Person.`, zeilen, { ziel: PLAN, max: 12, grenze }) };
    },
  },
  "plan-f30": {   // die drei Grenzen des Arbeitszeitgesetzes : 48 Stunden je Woche, 10 Stunden je Schicht, 11 Stunden Ruhe
    titel: "Wer arbeitet zu viel", quelle: "Wochenplan (geplante Stunden ohne Pause, Arbeitszeitgesetz)", ansicht: "plan", braucht: ["plan"],
    leser(x) {
      const z = zeitraum(x.f, "woche"), W = wochenIn(x, z); if (!W.length) return satz(`${z.wort}: Dafür gibt es noch keinen Wochenplan.`, [], { ziel: PLAN });
      const S = schichtenIn(x, z).filter((e) => istOrt(x, e.baustelle) && istPerson(x, e.name, e.maId)), je = new Map(), fall = (n) => { if (!je.has(n)) je.set(n, { gruende: [], schwer: 0 }); return je.get(n); };
      if (!S.length) return satz(`${z.wort}${ortWort(x)}: ${x.f.person ? `${x.f.person} hat keine Schicht im Plan.` : "Es ist keine Schicht im Plan."}`, [], { ziel: PLAN });
      const wo = new Map(); for (const e of S) { const k = `${e.name}|${isoDay(dayDate(e.week.monday, 0))}`, g = wo.get(k) || { m: 0, tage: new Set() }; g.m += e.net || 0; g.tage.add(e.iso); wo.set(k, g); if (e.net > 600) { const f = fall(e.name); f.gruende.push(`${stunden(e.net)} am ${datum(e.iso)}`); f.schwer += e.net - 600; } }
      for (const [k, g] of wo) { const [n, mo] = k.split("|"); if (g.m > 2880 || g.tage.size === 7) { const f = fall(n); f.gruende.unshift(`${stunden(g.m)} an ${zahlWort(g.tage.size, "Tag", "Tagen")}${z.art === "woche" ? "" : ` in der Woche ab ${datum(mo)}`}`); f.schwer += Math.max(g.m - 2880, 1); } }
      for (const r of ruheVerstoesse({ weeks: wochenUm(x, z.von, z.bis) }, new Date(`${z.von}T00:00:00`), new Date(`${z.bis}T23:59:59`)).filter((r) => istPerson(x, r.name, r.zuE && r.zuE.maId) && istOrt(x, r.zuE && r.zuE.baustelle))) { const f = fall(r.name); f.gruende.push(r.ueberschneidung ? "zwei Schichten überschneiden sich" : `nur ${String(Math.round(r.gap * 10) / 10).replace(".", ",")} Stunden Ruhe vor dem ${datum(isoDay(dayDate(r.zuE.monday, r.zuE.tag)))}`); f.schwer += 60; }
      const l = [...je].sort((a, b) => b[1].schwer - a[1].schwer || a[0].localeCompare(b[0])), ohne = S.filter((e) => !(e.net > 0)).length, grenze = `Zu viel heißt hier: mehr als 48 Stunden oder sieben Tage in der Woche, mehr als 10 Stunden je Schicht, weniger als 11 Stunden Ruhe. Geplant, ohne Pause.${ohne ? ` ${zahlWort(ohne, "Schicht hat", "Schichten haben")} keine Uhrzeit und ${ohne === 1 ? "zählt" : "zählen"} nicht mit.` : ""}`;
      if (l.length) return satz(`${z.wort}${ortWort(x)}: ${x.f.person ? `${x.f.person} ist` : zahlWort(l.length, "Person ist", "Personen sind")} zu viel eingeplant.`, l.map(([n, f]) => ({ text: `${n}: ${einmal(f.gruende).join(", ")}`, ziel: PLAN })), { ziel: PLAN, max: 20, grenze });
      const meiste = [...wo].sort((a, b) => b[1].m - a[1].m)[0];
      return satz(`${z.wort}${ortWort(x)}: ${x.f.person ? `${x.f.person} ist nicht` : "Niemand ist"} zu viel eingeplant.${meiste[1].m ? ` ${x.f.person ? "Es sind" : `Am meisten hat ${meiste[0].split("|")[0]},`} ${stunden(meiste[1].m)}${z.art === "woche" ? "" : " in einer Woche"}.` : ""}`, [], { ziel: PLAN, grenze });
    },
  },
  "plan-f31": {
    titel: "Wo die Probleme liegen", quelle: "Wochenplan (offene Posten, fehlende Angaben, Ausfälle) und Register der Abweichungen", ansicht: "plan", braucht: ["plan"],
    leser(x) {
      const jeKunde = /kunde|auftraggeber|client|cliente|klient|musteri|زبون|عميل/i.test(txt(x.f.roh || x.f.text)), z = x.f.zeit.genannt ? zeitraum(x.f) : { art: "spanne", von: plusTage(x.heute, -14), bis: plusTage(x.heute, 14), wort: `${spanne(plusTage(x.heute, -14), plusTage(x.heute, 14))}` }, W = wochenIn(x, z);
      if (!W.length) return satz(`${z.wort}: Dafür gibt es noch keinen Wochenplan.`, [], { ziel: PLAN });
      const kunde = new Map(), alle = schichtenIn(x, z, { alle: true }), je = new Map();
      for (const w of x.weeks) for (const b of liste(w && w.blocks)) liste(b.days).forEach((D, i) => { const o = txt((b.titles || [])[i]); if (o && D && txt(D.kunde)) kunde.set(o.toLowerCase(), txt(D.kunde)); });
      const ohneKunde = new Set(), dazu = (ort, was, n = 1) => { const o = txt(ort) || "ohne Baustelle"; let k = o; if (jeKunde) { k = kunde.get(o.toLowerCase()); if (!k) { ohneKunde.add(o); return; } } if (!je.has(k)) je.set(k, new Map()); const m = je.get(k); m.set(was, (m.get(was) || 0) + n); };
      for (const p of offenAm(x, z)) if (p.iso >= x.heute) dazu(p.baustelle, "offen", p.offen.reduce((s, o) => s + o.anzahl, 0));
      for (const w of W) for (const e of wocheLuecken(w) || []) { const iso = isoDay(dayDate(w.monday, e.d)); if (inZeit(iso, z)) { const T = (w.blocks[e.bi] || {}).titles || []; dazu(txt(T[e.d]) || txt(T.find(Boolean)), "angaben"); } }
      for (const k of einmal(alle.filter((e) => istStorniert(e.status) || /^Ausfall/.test(statusWirkung(e.status).label)).map((e) => `${txt(e.baustelle)}|${e.iso}`))) dazu(k.split("|")[0], "ausfall");
      const R = register(x); if (R) for (const k of R.offen) dazu(k.ort, "abweichung");
      const WORT = { offen: ["Posten ohne Person", "Posten ohne Person"], angaben: ["Schicht mit fehlenden Angaben", "Schichten mit fehlenden Angaben"], ausfall: ["ausgefallener Tag", "ausgefallene Tage"], abweichung: ["offene Abweichung", "offene Abweichungen"] };
      const l = [...je].map(([k, m]) => ({ k, m, a: m.get("angaben") || 0, n: [...m].reduce((s, [w, v]) => s + (w === "angaben" ? 0 : v), 0) })).sort((a, b) => b.n - a.n || b.a - a.a || a.k.localeCompare(b.k)), was = (m) => Object.keys(WORT).filter((w) => m.has(w)).map((w) => zahlWort(m.get(w), ...WORT[w])).join(", ");
      const grenze = `${R ? "" : "Die Abweichungen sind nicht gelesen. "}${ohneKunde.size ? `Bei ${zahlWort(ohneKunde.size, "Baustelle", "Baustellen")} steht kein Kunde im Plan. ` : ""}Leistungsnachweise und Rechnungen zähle ich hier nicht mit: frag mich « Welche Leistungsnachweise fehlen? » oder « Welche Rechnungen sind offen? »`;
      if (!l.length) return satz(`${z.wort}: Ich sehe bei ${jeKunde ? "keinem Kunden" : "keiner Baustelle"} ein Problem im Plan.`, [], { ziel: PLAN, grenze });
      const vorn = l.filter((e) => e.n === l[0].n && (l[0].n || e.a === l[0].a));   // fehlende Angaben zählen erst, wenn sonst nichts ist : ein leeres Feld ist kein Ausfall
      return satz(`${z.wort}: ${vorn.length > 1 ? `${vorn.slice(0, 3).map((e) => e.k).join(" und ")} ${vorn.length > 3 ? `und ${vorn.length - 3} weitere ` : ""}haben die meisten Probleme, je ${l[0].n || l[0].a}` : `${l[0].k} hat die meisten Probleme: ${was(l[0].m)}`}.`, l.map((e) => ({ text: `${e.k}: ${was(e.m)}`, ziel: PLAN })), { ziel: PLAN, max: 15, grenze });
    },
  },
};
