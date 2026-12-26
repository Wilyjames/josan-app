// JOSAN · Zwanzig weitere Fragen für die PROJEKTE (S1-FRAGEN, 24.12.2026). Welche Schicht zu welchem Projekt gehört, sagt die Regel des Moduls (gehoertZuProjekt) ; Soll und Ist die Rechnung von pro-f3. PUR.
import { satz, zahlWort, zeitraum, schichtenIn, wochenIn, istOrt, datum, tagWort, plusTage, tagVon, spanne, txt, liste, einmal } from "../werkzeug.js";
import { gehoertZuProjekt } from "../../../../../modules/projekte/logic.js";
import { weekEinsaetze } from "../../../../woche.js";
import { isoDay, dayDate } from "../../../../dates.js";
import { tagGeplant } from "../../../../tagMarken.js";
import { istStorniert } from "../../../../istStorniert.js";
import { projektDer } from "./dinge1224.js"; import { projektName, lebend, wasGefragt, projektPasst, sollIst, sollSatz } from "./projekte.js";

const PRO = { view: "projekte" }, PLAN = { view: "plan" };
const am = (p, feld) => txt(p.zeitraum && p.zeitraum[feld]).slice(0, 10);

export const MEHR_PROJEKTE = {
  "pro-f11": {
    titel: "Überblick der Projekte", quelle: "Projekte (Zeitraum, Soll-Stunden) und Wochenplan (geleistete Stunden)", ansicht: "projekte", braucht: ["projekteListe", "plan"],
    leser(x) {
      const P = lebend(x.q.projekteListe.projekte), t = txt(x.f.text); if (!P.length) return satz("Es ist kein Projekt angelegt.", [], { ziel: PRO });
      if (/#ohneauftrag/.test(`${t} ${txt(x.f.roh)}`)) { const l = P.filter((p) => { const b = am(p, "bis"); return (!b || b >= x.heute) && !(p.anrs || []).some((a) => txt(a)); }); return satz(l.length ? `Bei ${zahlWort(l.length, "Projekt", "Projekten")} ist keine Auftragsnummer eingetragen.` : "Bei allen laufenden und kommenden Projekten ist eine Auftragsnummer eingetragen.", l.map((p) => ({ text: `${projektName(p)}${txt(p.kunde) ? `, Kunde: ${txt(p.kunde)}` : ""}`, ziel: PRO })), { ziel: PRO, max: 30, grenze: "Projekte, die schon zu Ende sind, zählen hier nicht." }); }
      if (/^neu\b/.test(t)) {
        const z = x.f.zeit.genannt ? zeitraum(x.f) : { von: plusTage(x.heute, -30), bis: x.heute, wort: "In den letzten 30 Tagen" }, l = P.filter((p) => { const d = tagVon(p.angelegt); return d && d >= z.von && d <= z.bis; }).sort((a, b) => txt(b.angelegt).localeCompare(txt(a.angelegt))), ohne = P.filter((p) => !tagVon(p.angelegt)).length;
        if (ohne === P.length) return { gemessen: true, leer: true, kopf: "Bei keinem Projekt steht, wann es angelegt wurde.", zeilen: [], ziel: PRO, grenze: "Deshalb kann ich nicht sagen, welche neu sind." };
        return satz(`${z.wort}: ${l.length ? zahlWort(l.length, "Projekt ist", "Projekte sind") : "Kein Projekt ist"} neu angelegt.`, l.map((p) => ({ text: `${projektName(p)}, angelegt am ${datum(tagVon(p.angelegt))}${txt(p.kunde) ? `, Kunde: ${txt(p.kunde)}` : ""}`, ziel: PRO })), { ziel: PRO, ...(ohne ? { grenze: `Bei ${zahlWort(ohne, "Projekt", "Projekten")} steht nicht, wann es angelegt wurde.` } : {}) });
      }
      const l = P.map((p) => ({ p, h: sollIst(x, p), von: am(p, "von"), bis: am(p, "bis") })), ueber = l.filter((k) => k.h.ueber), vorbei = l.filter((k) => k.bis && k.bis < x.heute), laeuft = l.filter((k) => k.von && k.von <= x.heute && (!k.bis || k.bis >= x.heute)), kommt = l.filter((k) => k.von > x.heute), ohne = l.length - vorbei.length - laeuft.length - kommt.length;
      if (/^verzug\b/.test(t)) {
        const V = [...new Set([...vorbei, ...ueber])];
        return satz(V.length ? `${zahlWort(V.length, "Projekt ist", "Projekte sind")} auffällig: ${[vorbei.length ? `bei ${vorbei.length} ist das Ende vorbei` : "", ueber.length ? `bei ${ueber.length} sind mehr Stunden geleistet als geplant` : ""].filter(Boolean).join(", ")}.` : "Kein Projekt ist über seinem Ende oder über dem Soll.",
          V.map((k) => ({ text: k.bis && k.bis < x.heute ? `${projektName(k.p)}: Ende war am ${datum(k.bis)}` : sollSatz(k.p, k.h), ziel: PRO })), { ziel: PRO, grenze: "Ob die Arbeit wirklich fertig ist, trägt niemand im Projekt ein. Ich sehe nur Ende und Stunden." });
      }
      return satz(`${[laeuft.length ? zahlWort(laeuft.length, "Projekt läuft", "Projekte laufen") : "Kein Projekt läuft gerade", kommt.length ? zahlWort(kommt.length, "beginnt später", "beginnen später") : "", vorbei.length ? `bei ${vorbei.length} ist das Ende vorbei` : ""].filter(Boolean).join(", ")}. ${ueber.length ? `${ueber.length} über dem Soll.` : "Keines liegt über dem Soll."}`,
        [...vorbei, ...laeuft, ...kommt].map((k) => ({ text: `${projektName(k.p)}: ${k.bis && k.bis < x.heute ? `Ende war am ${datum(k.bis)}` : k.von > x.heute ? `beginnt am ${datum(k.von)}` : k.bis ? `läuft bis ${datum(k.bis)}` : `läuft seit ${datum(k.von)}`}${k.h.ueber ? ", über dem Soll" : ""}`, ziel: PRO })), { ziel: PRO, max: 20, ...(ohne ? { grenze: `Bei ${zahlWort(ohne, "Projekt", "Projekten")} ist kein Beginn eingetragen.` } : {}) });
    },
  },
  "pro-f12": {
    titel: "Leute auf dem Projekt", quelle: "Wochenplan und Projekte (Projekt-Nr. und A-Nummer)", ansicht: "projekte", nenntSelbst: true, braucht: ["projekteListe", "plan"],
    leser(x) {
      const alle = lebend(x.q.projekteListe.projekte), genannt = projektDer(x), P = genannt ? [genannt] : wasGefragt(x) ? alle.filter((p) => projektPasst(x, p)) : alle; if (!alle.length) return satz("Es ist kein Projekt angelegt.", [], { ziel: PRO });
      if (!P.length) return satz(`${wasGefragt(x)} gehört zu keinem Projekt.`, [], { ziel: PRO });
      if (/ (?:meisten|meiste|rangliste|top) /.test(` ${txt(x.f.roh).toLowerCase()} `) && /stunden|gearbeitet/i.test(txt(x.f.roh))) {   // Z0 25.12 : wer auf dem Projekt am meisten gearbeitet hat, bis heute
        const zr = x.f.zeit.genannt ? zeitraum(x.f) : { von: "2000-01-01", bis: x.heute, wort: "Bis heute" }, m = new Map(); for (const e of schichtenIn(x, zr)) if (txt(e.name) && e.iso <= x.heute && P.some((p) => gehoertZuProjekt(p, e))) m.set(txt(e.name), (m.get(txt(e.name)) || 0) + (+e.net > 0 ? +e.net / 60 : 0));
        const r = [...m].map(([name, n]) => ({ name, n: Math.round(n * 10) / 10 })).sort((a, b) => b.n - a.n || a.name.localeCompare(b.name)), wo = P.length === 1 ? projektName(P[0]) : "Alle Projekte", std = (n) => `${String(n).replace(".", ",")} Stunden`;
        return satz(r.length ? `${wo}, ${zr.wort}: Am meisten ${r.filter((e) => e.n === r[0].n).map((e) => e.name).join(", ")} mit ${r.filter((e) => e.n === r[0].n).length > 1 ? "je " : ""}${std(r[0].n)}.` : `${wo}, ${zr.wort}: Niemand hat dort gearbeitet.`, r.map((e) => ({ text: `${e.name}: ${std(e.n)}`, ziel: PLAN })), { ziel: PLAN, max: 20, grenze: "Aus dem Wochenplan, ohne Pausen." });
      }
      const z = zeitraum(x.f), S = schichtenIn(x, z).filter((e) => txt(e.name)), leute = (p) => { const m = new Map(); for (const e of S) if (gehoertZuProjekt(p, e)) m.set(e.name, (m.get(e.name) || 0) + 1); return [...m].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])); };
      if (P.length === 1) { const l = leute(P[0]); return satz(`${projektName(P[0])}, ${z.wort}: ${l.length ? `${zahlWort(l.length, "Person ist", "Personen sind")} eingeplant` : "Niemand ist eingeplant"}.`, l.map(([n, k]) => ({ text: `${n}: ${zahlWort(k, "Schicht", "Schichten")}`, ziel: PLAN })), { ziel: PLAN, max: 20 }); }
      const l = P.map((p) => ({ p, l: leute(p) })).sort((a, b) => b.l.length - a.l.length);
      if (!l[0].l.length) return satz(`${z.wort}: Auf keinem Projekt ist jemand eingeplant.`, [], { ziel: PLAN });
      return satz(`${z.wort}: Auf ${l.filter((k) => k.l.length).length} von ${zahlWort(l.length, "Projekt", "Projekten")} sind Leute eingeplant.`, l.map((k) => ({ text: `${projektName(k.p)}: ${k.l.length ? k.l.map((n) => n[0]).join(", ") : "niemand"}`, ziel: PRO })), { ziel: PRO, max: 20, grenze: "Nenne ein Projekt für die Einzelheiten." });
    },
  },
  "pro-f13": {   // die Felder « Betra » und « SiPla » am Tag der Baustelle (Zusatz im Wochenplan) ; die Sperrungen stehen im Sicherungsplan, den Josan hier nicht liest
    titel: "Betra und SiPla im Plan", quelle: "Wochenplan (Angaben am Tag der Baustelle)", ansicht: "plan", braucht: ["plan"],
    leser(x) {
      if (/^sperr\b/.test(txt(x.f.text))) {   // N1, ordre du Chef de 16:19 : wirklich lesen. Ein eigenes Feld gibt es nicht ; eine Sperrpause steht, wenn jemand sie eingetragen hat, in den Angaben am Tag (Betra, SiPla, Hinweise, Bemerkungen)
        const z = x.f.zeit.genannt ? zeitraum(x.f) : { von: x.heute, bis: plusTage(x.heute, 28), wort: `Ab heute bis ${datum(plusTage(x.heute, 28))}` }, SP = /sperrpause|sperrzeit|gleissperrung|sperrung/i, F = [];
        let tage = 0;
        for (const w of wochenIn(x, z)) for (const b of liste(w.blocks)) liste(b.days).forEach((D, i) => { const ort = txt((b.titles || [])[i]), iso = isoDay(dayDate(w.monday, i)); if (!ort || iso < z.von || iso > z.bis || !tagGeplant(D) || istStorniert(D.status) || !istOrt(x, ort)) return; tage += 1;
          const Z = D.z || {}, texte = [["Betra", Z.betra], ["SiPla", Z.sipla], ...liste(Z.hinweise).map((h) => ["Hinweis", h && (h.text || h.roh)]), ...liste(Z.bemerkungen).map((h) => ["Bemerkung", h && (h.text || h.roh)])];
          for (const [wo, t] of texte) if (SP.test(txt(t))) F.push({ ort, iso, wo, t: txt(t).slice(0, 160) }); });
        const grenze = "Gelesen sind die Angaben am Tag der Baustelle im Wochenplan: Betra, SiPla, Hinweise und Bemerkungen. Ein eigenes Feld für Sperrpausen hat die App nicht. Eine verkürzte Sperrpause wird im Bautagebuch gemeldet.";
        if (!tage) return satz(`${z.wort}: Es ist keine Schicht${x.f.baustelle ? ` für ${x.f.baustelle}` : ""} geplant.`, [], { ziel: PLAN });
        if (!F.length) return satz(`${z.wort}: Bei ${x.f.baustelle || "keiner Baustelle"} ist ${x.f.baustelle ? "keine" : "eine"} Sperrpause eingetragen.`, [], { ziel: PLAN, grenze: `${zahlWort(tage, "Tag einer Baustelle", "Tage von Baustellen")} gelesen. ${grenze}` });
        return satz(`${z.wort}: An ${zahlWort(einmal(F.map((f) => `${f.ort}|${f.iso}`)).length, "Tag", "Tagen")} steht eine Sperrpause in den Angaben, auf ${zahlWort(einmal(F.map((f) => f.ort)).length, "Baustelle", "Baustellen")}.`, F.sort((a, b) => a.iso.localeCompare(b.iso)).map((f) => ({ text: `${f.ort}, ${tagWort(f.iso)} (${f.wo}): ${f.t}`, ziel: PLAN })), { ziel: PLAN, max: 12, grenze });
      }
      const z = x.f.zeit.genannt ? zeitraum(x.f) : { von: x.heute, bis: plusTage(x.heute, 28), wort: `Ab heute bis ${datum(plusTage(x.heute, 28))}` }, T = [];
      for (const w of wochenIn(x, z)) { const da = new Set(weekEinsaetze(w).map((e) => txt(e.baustelle))); for (const b of liste(w.blocks)) liste(b.days).forEach((D, i) => { const ort = txt(liste(b.titles)[i] || (b.titles || [])[i]), iso = isoDay(dayDate(w.monday, i)); if (ort && da.has(ort) && iso >= z.von && iso <= z.bis && tagGeplant(D) && !istStorniert(D.status) && istOrt(x, ort)) T.push({ ort, iso, betra: txt(D.z && D.z.betra), sipla: txt(D.z && D.z.sipla) }); }); }
      const orte = einmal(T.map((t) => t.ort)), wo = x.f.baustelle ? ` für ${x.f.baustelle}` : "", ohne = orte.filter((o) => !T.some((t) => t.ort === o && t.betra)), G = einmal(T.filter((t) => t.betra).map((t) => `${t.ort}|${t.betra}|${t.sipla}`)).map((k) => { const [ort, betra, sipla] = k.split("|"), d = T.filter((t) => t.ort === ort && t.betra === betra).map((t) => t.iso).sort(); return { ort, betra, sipla, von: d[0], bis: d[d.length - 1] }; });
      const grenze = "Gelesen sind die Felder im Wochenplan. Was im Sicherungsplan der Projektierung liegt, lese ich hier nicht.";
      if (!T.length) return satz(`${z.wort}: Es ist keine Schicht${wo} geplant.`, [], { ziel: PLAN });
      if (!G.length) return satz(`${z.wort}: ${wo ? `Für ${x.f.baustelle}` : "Bei keiner Baustelle"} ist ${wo ? "keine" : "eine"} Betra im Wochenplan eingetragen.`, [], { ziel: PLAN, grenze });
      return satz(`${z.wort}: Bei ${G.length === 1 ? `1 Baustelle steht eine Betra` : `${einmal(G.map((g) => g.ort)).length} Baustellen steht eine Betra`} im Wochenplan${ohne.length ? `, bei ${ohne.length} fehlt sie` : ""}.`, [...G.map((g) => ({ text: `${g.ort}, ${g.von === g.bis ? tagWort(g.von) : spanne(g.von, g.bis)}: ${g.betra}${g.sipla ? `, SiPla: ${g.sipla}` : ""}`, ziel: PLAN })), ...ohne.map((o) => ({ text: `${o}: keine Betra eingetragen`, ziel: PLAN }))], { ziel: PLAN, max: 20, grenze });
    },
  },
};
