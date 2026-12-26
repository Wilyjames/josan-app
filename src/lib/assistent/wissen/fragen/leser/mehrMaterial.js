// JOSAN · Zwanzig weitere Fragen für MATERIAL (S1-FRAGEN, 24.12.2026) : wo ein Artikel ist, was zurückkommt, seit wann etwas draußen ist. Rechnung : offeneRueckgaben, artikelStand, traegerAnteile, die des Lagers.
import { artikelStand, offeneRueckgaben, traegerAnteile } from "../../../../../modules/material/logic.js";
import { mengeMitEinheit } from "../../../../../modules/material/lagerBedarf.js";
import { mieteGeldSicht } from "../../../../../modules/material/miete.js";
import { ansichtenVon } from "../../../../roles.js";
import { teile } from "../erkennen.js";
import { satz, zahlWort, zeitraum, inZeit, istOrt, datum, tagVon, plusTage, txt, liste, lebt, einmal, euro, rueckfrage, schichtenIn } from "../werkzeug.js";
import { gehoertZuProjekt } from "../../../../../modules/projekte/logic.js";
import { lebend, projektName } from "./projekte.js"; import { artikelDer } from "./dinge1224.js";

const MAT = { view: "material" }, VER = { view: "matverfolgung" };
const name = (a) => txt(a.name || a.bezeichnung) || "Artikel ohne Namen", stueck = (n, e) => mengeMitEinheit(n, e || "Stück"), inventar = (x) => liste(x.q.material.inventar).filter(lebt);
/** « Funkgeräte », « Warnwesten » : das Wort ohne seine Endung ; ein Funkgerät heißt im Lager oft GSM-R. */
const stamm = (w) => (w.length > 5 ? w.replace(/(?:en|er|e|n|s)$/, "") : w), AUCH = { funkgerat: ["funk", "gsm"], funk: ["gsm"], sprechfunk: ["funk", "gsm"], laterne: ["lamp", "leucht"], lamp: ["leucht"] };
export function artikelWie(inv, gesagt) {
  const W = teile(gesagt).map(stamm); if (!W.length) return [];
  const passt = (a, w) => teile(name(a)).some((t) => [w, ...(AUCH[w] || [])].some((k) => t.startsWith(k) || (k.length >= 5 && t.includes(k))));
  return inv.filter((a) => W.every((w) => passt(a, w)));
}
/** « wie viele Baken » : das Wort ist das Ende eines Artikels (« Absperrbake »), wenn sonst kein Artikel genannt ist. */
const kurz = (w) => w.replace(/(?:en|n|e|s)$/, ""), endet = (a, w) => name(a).toLowerCase().split(/[^a-zäöüß]+/).some((n) => n.length > 4 && kurz(n).endsWith(w));
const amEnde = (x) => { const W = String(x.f.roh || x.f.text || "").toLowerCase().split(/[^a-zäöüß]+/).filter((w) => w.length > 3 && !NIE_ARTIKEL.test(w)).map(kurz).filter((w) => w.length > 2); return W.find((w) => inventar(x).some((a) => endet(a, w))) || ""; };
/** « signalhörner, wie viele sind draußen » : auch ein Wort, das kein Artikel ist, wird gesagt, sonst fragt Wily nach etwas ganz anderem (Z1 25.12). */
const NIE_ARTIKEL = /^(?:davon|noch|schon|grad|gerade|denn|jetzt|aktuell|stück|artikel|sachen|teile|positionen|material|geräte?|leute|personen|baustellen|wochen|tage|von|sind|haben|die|der|das|es)$/iu;
const vieleWort = (x) => { const r = txt(x.f.roh); const m = /wie\s*viele?\s+(\p{L}{4,}(?:\s+\p{L}{4,})?)\s+(?:sind|sin|san|haben|ham|hat|liegen)(?!\p{L})/iu.exec(r) || /(?:^|\s)(\p{L}{4,}),?\s+wie\s*viele?(?!\p{L})/iu.exec(r); return m && !m[1].split(/\s+/u).some((w) => NIE_ARTIKEL.test(w)) ? m[1] : ""; };
/** « die ganzen Funkgeräte hin » : der Artikel ist « Funkgeräte » (Z0 26.12). */
const nurDing = (w) => txt(w).replace(/^(?:(?:die|der|das|den|unsere?[nrs]?|ganzen?|vielen?|restlichen?|neuen?|alten?|anderen?|übrigen?)\s+)+/iu, "").replace(/\s+(?:hin|hingekommen|geblieben|abgeblieben|gerade|grad|jetzt|denn|eigentlich|alle)$/iu, "") || txt(w);
export const gesagt = (x) => nurDing(txt((/〔([^〕]*)〕/.exec(x.f.text) || [])[1]) || txt(x.f.artikel) || amEnde(x) || vieleWort(x));
/** Was draußen ist, mit dem Tag der ältesten offenen Ausgabe und dem Ende der Baustelle im Plan. */
const draussen = (x) => offeneRueckgaben(inventar(x), liste(x.q.material.bewegungen), x.weeks, x.jetzt, liste(x.q.material.rueckgaben)).filter((r) => r.menge > 0 && istOrt(x, r.baustelle === "—" ? "" : r.baustelle));
const wo = (r) => (r.baustelle && r.baustelle !== "—" ? r.baustelle : "ohne Baustelle"), einheit = (x, r) => txt((inventar(x).find((a) => a.id === r.artikelId) || {}).einheit);

export const MEHR_MATERIAL = {
  "mat-f12": {
    titel: "Wo ein Artikel ist", quelle: "Lager (Bestand, Ausgaben und Rückgaben)", ansicht: ["material", "matverfolgung"], braucht: ["material"], nenntSelbst: true,
    leser(x) {
      const inv = inventar(x), wort = gesagt(x), wie = artikelWie(inv, wort), kern = wie.length ? "" : amEnde(x), l0 = kern ? inv.filter((a) => endet(a, kern)) : wie, ruf = l0.length ? null : artikelDer(x), l = ruf ? inv.filter((a) => a.id === ruf.id) : l0, B = liste(x.q.material.bewegungen); if (!inv.length) return satz("Im Lager ist kein Artikel angelegt.", [], { ziel: MAT });
      if (!wort && !l.length) return rueckfrage("Welchen Artikel meinst du?", inv.map(name));
      if (!l.length && (/(?:^|\s)(?:artikel|material|ding|sache|teil|gerät|stück|werkzeug)\p{L}{0,2}$/iu.test(wort) || /(?:^|\s)(?:haben|hat|wir|ist|sind|von|noch|es|gibt|wo|wie|was)(?:\s|$)/iu.test(wort) || wort.split(/\s+/u).length > 3)) return rueckfrage("Welchen Artikel meinst du?", inv.map(name));
      if (!l.length) { const nah = inv.filter((a) => { const w = wort.toLowerCase(); return name(a).toLowerCase().split(/[^\p{L}\d]+/u).some((t) => t.length > 3 && w.length > 3 && (t.startsWith(w.slice(0, 4)) || w.startsWith(t.slice(0, 5)))); });   // S2 25.12 : nur ähnliche Artikel anbieten, nie das ganze Lager
        return nah.length ? rueckfrage(`Einen Artikel „${wort}“ gibt es im Lager nicht. Meinst du einen davon?`, [...new Set(nah.map(name))]) : satz(`Einen Artikel „${wort}“ gibt es im Lager nicht.`, [], { ziel: MAT, grenze: `Angelegt ${inv.length === 1 ? "ist 1 anderer Artikel" : `sind ${inv.length} andere Artikel`}. Zum Anlegen sag: Leg den Artikel ${wort} an.` }); }
      if (/^preis|\bkoste[tn]\b/iu.test(x.f.text)) {   // S1 26.12 : « Was kostet uns eine Warnbake? »
        if (!mieteGeldSicht(x.drole)) return { gemessen: false, recht: true, kopf: "Preise siehst du mit deinem Profil nicht.", zeilen: [], ziel: MAT };
        const mit = l.filter((a) => +a.preis > 0); return satz(mit.length === 1 ? `${name(mit[0])}: ${euro(+mit[0].preis)} je ${txt(mit[0].einheit) || "Stück"}.` : mit.length ? `${zahlWort(mit.length, "Artikel passt", "Artikel passen")} dazu.` : `${l.map(name).join(", ")}: Es ist kein Preis eingetragen.`, mit.length > 1 ? mit.map((a) => ({ text: `${name(a)}: ${euro(+a.preis)} je ${txt(a.einheit) || "Stück"}`, ziel: MAT })) : [], { ziel: MAT });
      }
      const S = l.map((a) => ({ a, s: artikelStand(a, B) })), zeilen = [];
      if (/^letzte/.test(x.f.text)) {
        const ids = new Map(l.map((a) => [a.id, a])), raus = B.filter((b) => lebt(b) && b.typ === "ausgabe" && !b.storniert && !b.fehlgeschlagen && ids.has(b.artikelId) && b.ts).sort((p, q) => txt(q.ts).localeCompare(txt(p.ts)));
        return raus.length ? satz(`${name(ids.get(raus[0].artikelId))}: zuletzt am ${datum(tagVon(raus[0].ts))} an ${txt(raus[0].empfaenger) || "jemanden ohne Namen"}${txt(raus[0].baustelle) ? `, ${txt(raus[0].baustelle)}` : ""}.`, raus.slice(1, 6).map((b) => ({ text: `${datum(tagVon(b.ts))}: ${txt(b.empfaenger) || "ohne Namen gebucht"}, ${stueck(b.menge, ids.get(b.artikelId).einheit)} ${name(ids.get(b.artikelId))}`, ziel: VER })), { ziel: VER }) : satz(`${l.map(name).join(", ")}: Es ist noch keine Ausgabe gebucht.`, [], { ziel: VER });
      }
      for (const { a, s } of S) {
        if (S.length > 1 || s.imLager > 0) zeilen.push({ text: `${S.length > 1 ? `${name(a)}, im` : "Im"} Lager: ${s.imLager > 0 ? stueck(s.imLager, a.einheit) : "nichts"}`, ziel: MAT });
        for (const [ort, n] of Object.entries(s.jeBaustelle || {})) if (n > 0) { const { anteile, rest } = traegerAnteile(B, { artikelId: a.id, baustelle: ort, menge: n }); for (const t of [...anteile, ...(rest > 0 ? [{ name: "", menge: rest }] : [])]) zeilen.push({ text: `${S.length > 1 ? `${name(a)}, ` : ""}${ort === "—" ? "ohne Baustelle" : ort}: ${stueck(t.menge, a.einheit)}${txt(t.name) ? ` bei ${txt(t.name)}` : ", ohne Namen gebucht"}`, ziel: VER }); }
      }
      const eins = S.length === 1 ? S[0] : null, da = S.reduce((n, e) => n + e.s.imLager, 0), weg = S.reduce((n, e) => n + (e.s.draussen || 0), 0);
      return satz(`${eins ? name(eins.a) : `${zahlWort(S.length, "Artikel", "Artikel")} zu „${wort}“`}: ${da > 0 ? (eins ? stueck(da, eins.a.einheit) : da) : "nichts"} im Lager, ${weg > 0 ? (eins ? stueck(weg, eins.a.einheit) : weg) : "nichts"} draußen.`, zeilen, { ziel: MAT, max: 20 });
    },
  },
  "mat-f13": {   // eine Rückgabe hat keinen Termin : der letzte Tag der Baustelle im Plan sagt, wann sie fällig wird
    titel: "Was zurückkommt", quelle: "Lager (Ausgaben) und Wochenplan (letzter Tag der Baustelle)", ansicht: "matverfolgung", braucht: ["material", "plan"],
    leser(x) {
      if (/^war\b/.test(x.f.text)) {   // « Was kam diese Woche zurück? » : les Rückgaben gebuchte, pas celles qu'on attend ; un transfert entre deux chantiers n'en est pas une
        const w = zeitraum(x.f, "woche"), je = new Map(liste(x.q.material.inventar).map((a) => [a.id, a]));
        const r = liste(x.q.material.bewegungen).filter((b) => lebt(b) && b.typ === "rueckgabe" && !b.storniert && !b.fehlgeschlagen && !txt(b.quelle).startsWith("transfer") && inZeit(tagVon(b.ts), w)).sort((a, b) => txt(b.ts).localeCompare(txt(a.ts))), pruefen = liste(x.q.material.rueckgaben).filter((e) => e.status === "pruefung").length;
        return satz(`${w.wort}: ${r.length ? `${zahlWort(r.length, "Rückgabe ist", "Rückgaben sind")} gebucht` : "Es ist keine Rückgabe gebucht"}.`, r.map((b) => { const a = je.get(b.artikelId); return { text: `${a ? txt(a.name || a.bezeichnung) : "Artikel nicht mehr im Bestand"}, ${stueck(b.menge, txt(a && a.einheit))}${txt(b.baustelle) ? `, ${txt(b.baustelle)}` : ""}, ${datum(tagVon(b.ts))}${b.zustand === "defekt" ? ", defekt" : ""}`, ziel: VER }; }), { ziel: VER, max: 20, ...(pruefen ? { grenze: `${zahlWort(pruefen, "Rückgabe wartet", "Rückgaben warten")} noch auf die Prüfung und ${pruefen === 1 ? "ist" : "sind"} nicht mitgezählt.` } : {}) });
      }
      if (/(?:^|\s)(?:bis\s+)?wann(?:\s|$)/iu.test(txt(x.f.roh) || txt(x.f.text)) && (x.f.person || x.f.artikel || artikelDer(x))) {   // Z1 25.12 : « wann muss Piet die Handlampe zurückgeben »
        const B = liste(x.q.material.bewegungen), a = artikelDer(x), an = x.f.artikel ? inventar(x).filter((k) => name(k).toLowerCase() === txt(x.f.artikel).toLowerCase()).map((k) => k.id) : a ? [a.id] : null;
        const l = draussen(x).filter((r) => !an || !an.length || an.includes(r.artikelId)).flatMap((r) => traegerAnteile(B, { artikelId: r.artikelId, baustelle: r.baustelle, menge: r.menge }).anteile.filter((t) => !x.f.person || txt(t.name) === txt(x.f.person)).map((t) => ({ r, t, tag: r.ende ? tagVon(r.ende) : "" }))).sort((p, q) => (p.tag || "9").localeCompare(q.tag || "9"));
        const wer = txt(x.f.person), was = x.f.artikel || (a ? name(a) : "Material"), G = "Einen festen Termin für eine Rückgabe führt die App nicht. Ich nehme den letzten Tag der Baustelle im Wochenplan.", bis = (e) => (e.tag ? `${e.r.ueberfaellig ? "war fällig am" : "bis"} ${datum(e.tag)}` : "kein Ende im Wochenplan");
        if (!l.length) return satz(wer ? `${wer} hat ${an ? `${was} nicht` : "kein Material"}. Es ist nichts zurückzugeben.` : `${was}: Es ist nichts ausgegeben.`, [], { ziel: VER });
        return satz(`${wer || txt(l[0].t.name) || "Ohne Namen gebucht"}, ${txt(l[0].r.name)}: ${bis(l[0])}, wenn ${wo(l[0].r)} endet.`.replace(/, wenn ohne Baustelle endet/u, "").replace(/(kein Ende im Wochenplan), wenn (.+) endet/u, "$1 für $2"), l.map((e) => ({ text: `${txt(e.t.name) || "ohne Namen gebucht"}: ${stueck(e.t.menge, einheit(x, e.r))} ${txt(e.r.name)}, ${wo(e.r)}, ${bis(e)}`, ziel: VER })), { ziel: VER, max: 20, grenze: G });
      }
      const z = zeitraum(x.f, "tag"), alle = draussen(x).map((r) => ({ ...r, tag: r.ende ? tagVon(r.ende) : "" })), l = alle.filter((r) => r.tag && inZeit(r.tag, z)).sort((a, b) => a.tag.localeCompare(b.tag)), spaet = alle.filter((r) => r.ueberfaellig).length;
      const grenze = "Einen festen Termin für eine Rückgabe führt die App nicht. Ich nehme den letzten Tag der Baustelle im Wochenplan.";
      return satz(`${z.wort}: ${l.length ? `${zahlWort(l.length, "Position wird", "Positionen werden")} frei, weil die Baustelle endet` : "Keine Baustelle mit Material endet"}${spaet ? `. Schon überfällig: ${spaet}` : ""}.`, l.map((r) => ({ text: `${txt(r.name)}: ${stueck(r.menge, einheit(x, r))}, ${wo(r)}, letzter Tag ${datum(r.tag)}`, ziel: VER })), { ziel: VER, max: 20, grenze });
    },
  },
  "mat-f14": {
    titel: "Seit wann draußen", quelle: "Lager (älteste offene Ausgabe)", ansicht: "matverfolgung", braucht: ["material", "plan"],
    leser(x) {
      const A14 = gesagt(x) ? artikelWie(inventar(x), gesagt(x)) : [], nur = A14.length === 1 ? A14[0] : null, l = draussen(x).filter((r) => txt(r.seit) && (!nur || r.artikelId === nur.id)).map((r) => ({ ...r, tag: tagVon(r.seit) })).sort((a, b) => a.tag.localeCompare(b.tag) || txt(a.name).localeCompare(txt(b.name)));
      if (!l.length) return satz(nur ? `${name(nur)}: Es ist nichts ausgegeben.` : "Es ist gerade kein Material ausgegeben.", [], { ziel: VER });
      if (nur) return satz(`${name(nur)} ist seit ${datum(l[0].tag)} draußen: ${stueck(l[0].menge, einheit(x, l[0]))}, ${wo(l[0])}.`, l.slice(1).map((r) => ({ text: `${wo(r)}: ${stueck(r.menge, einheit(x, r))}, seit ${datum(r.tag)}`, ziel: VER })), { ziel: VER, grenze: "Gezählt ab der ältesten Ausgabe, die noch nicht zurück ist." });   // S2 26.12 : « seit wann ist der da » nach dem Wagenheber : nur dieser Artikel
      const lang = l.filter((r) => r.tag <= plusTage(x.heute, -14));
      return satz(lang.length ? `${zahlWort(lang.length, "Position ist", "Positionen sind")} seit mehr als zwei Wochen draußen.` : "Keine Position ist länger als zwei Wochen draußen.", l.map((r) => ({ text: `${txt(r.name)}, ${wo(r)}: ${stueck(r.menge, einheit(x, r))}, seit ${datum(r.tag)}`, ziel: VER })), { ziel: VER, max: 20, grenze: "Gezählt ab der ältesten Ausgabe, die noch nicht zurück ist." });
    },
  },
  "mat-f15": {
    titel: "Material je Baustelle", quelle: "Lager (Ausgaben ohne Rückgabe)", ansicht: "matverfolgung", braucht: ["material", "plan"],
    leser(x) {
      const je = new Map(); for (const r of draussen(x)) { const k = wo(r); if (!je.has(k)) je.set(k, []); je.get(k).push(r); }
      const r = [...je].map(([k, l]) => ({ k, n: einmal(l.map((e) => e.artikelId)).length, l })).sort((a, b) => (x.f.wenig ? a.n - b.n : b.n - a.n) || a.k.localeCompare(b.k)); if (!r.length) return satz("Es ist gerade kein Material ausgegeben.", [], { ziel: VER });
      const oben = r.filter((e) => e.n === r[0].n);
      return satz(oben.length > 1 && oben.length === r.length ? `Alle ${r.length} Baustellen haben gleich viele Artikel, je ${r[0].n}.` : `Die ${x.f.wenig ? "wenigsten" : "meisten"} Artikel ${oben.length > 1 ? "haben" : "hat"} ${oben.map((e) => e.k).join(" und ")}, ${oben.length > 1 ? "je " : ""}${zahlWort(r[0].n, "Artikel", "Artikel")}.`, r.map((e) => ({ text: `${e.k}: ${e.l.map((p) => `${stueck(p.menge, einheit(x, p))} ${txt(p.name)}`).join(", ")}`, ziel: VER })), { ziel: VER, max: 20 });
    },
  },
  "mat-f16": {   // MA-2, 24.12 : Projekte und Lager zusammen ; nur für Profile, die beides sehen (im Projekt stehen Preise)
    titel: "Material für Aufträge ohne Plan", quelle: "Projekte (geplantes Material), Wochenplan und Lager (Bestand)", ansicht: "projekte", darf: (drole) => ["projekte", "material"].every((v) => (ansichtenVon(drole) || []).includes(v)), braucht: ["projekteListe", "plan", "material"],
    leser(x) {
      const PRO = { view: "projekte" }, plan = schichtenIn(x, { von: x.heute, bis: plusTage(x.heute, 365) }), inv = inventar(x), B = liste(x.q.material.bewegungen), gleich = (a, b) => txt(a).toLowerCase() === txt(b).toLowerCase();
      const alle = lebend(x.q.projekteListe.projekte).filter((p) => !(p.zeitraum && txt(p.zeitraum.bis) && txt(p.zeitraum.bis) < x.heute)); if (!alle.length) return satz("Es ist kein laufendes und kein kommendes Projekt angelegt.", [], { ziel: PRO });
      const l = alle.filter((p) => !plan.some((e) => gehoertZuProjekt(p, e))).sort((a, b) => (txt((a.zeitraum || {}).von) || "9").localeCompare(txt((b.zeitraum || {}).von) || "9") || projektName(a).localeCompare(projektName(b)));
      if (!l.length) return satz("Alle laufenden und kommenden Projekte stehen im Wochenplan.", [], { ziel: PRO });
      const braucht = (p) => { const v = liste(p.varianten).filter((k) => k.anfrage && k.status !== "verworfen").sort((a, b) => txt(b.erfasstAm).localeCompare(txt(a.erfasstAm)))[0], soll = liste(p.sollMaterial).filter((m) => txt(m.name)); return soll.length ? soll : liste(v && v.anfrage.material).filter((m) => txt(m.name)); };
      const summe = new Map(); for (const p of l) for (const m of braucht(p)) summe.set(txt(m.name).toLowerCase(), (summe.get(txt(m.name).toLowerCase()) || 0) + (+m.menge || 0));
      const zeilen = [], knapp = new Set(); let ohne = 0;
      for (const p of l) {
        const M = braucht(p), ab = p.zeitraum && txt(p.zeitraum.von) ? `, ab ${datum(p.zeitraum.von)}` : ", ohne Datum"; if (!M.length) { ohne += 1; zeilen.push({ text: `${projektName(p)}${ab}: kein Material eingetragen`, ziel: PRO }); }
        for (const m of M) {
          const a = inv.find((k) => gleich(name(k), m.name)), da = a ? artikelStand(a, B).imLager : null, muss = summe.get(txt(m.name).toLowerCase()), fehlt = !a || da < muss; if (fehlt) knapp.add(txt(m.name).toLowerCase());
          zeilen.push({ text: `${projektName(p)}${ab}: ${+m.menge > 0 ? stueck(+m.menge, a && a.einheit) : "Menge fehlt"} ${txt(m.name)}, ${!a ? "steht nicht im Bestand" : `im Lager ${stueck(da, a.einheit)}${fehlt ? `, zusammen gebraucht ${stueck(muss, a.einheit)}` : ""}`}`, ziel: a ? MAT : PRO });
        }
      }
      return satz(`${zahlWort(l.length, "Projekt steht", "Projekte stehen")} noch nicht im Wochenplan. ${knapp.size ? `Dafür ${knapp.size === 1 ? "fehlt ein Artikel" : `fehlen ${knapp.size} Artikel`}` : ohne === l.length ? "Material ist bei keinem eingetragen" : "Das eingetragene Material ist im Lager"}.`, zeilen, { ziel: PRO, max: 20, grenze: "Was Baustellen aus dem Wochenplan noch holen, ist vom Lager nicht abgezogen." });
    },
  },
};
