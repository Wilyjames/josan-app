// JOSAN HANDELN 12 (24.12.2026) — LEISTUNGSNACHWEISE EINER WOCHE FÜR EINEN KUNDEN : la fassung du plan (`lnwPlanFassung`, celle de l'écran et du planFolger), rangée par la porte de l'écran « LNW-Vorbereitung » (`nachfuehren`).
// Seules les naissances : un LN déjà préparé n'est ni recomposé ni remplacé (`nurGeburt`). Rien ne part au Sakra ni au Kunde.
import { txt, klein, nein, RUECKNAHME, darf, sdVon } from "../handelnBueroHilfe.js";
import { anzeigeTag, berlinTagPlus, berlinTag, dayDate } from "../../../lib/dates.js";
import { kurz, enthaelt, planWochen, PLAN_FEHLT, wocheDit, kwVonTag } from "./projektHilfe.js"; import { zeitraumLesen } from "./personalHilfe.js";

export const LN_TUER = Object.freeze({ VORBEREITEN: "lnVorbereiten" });
const RECHTSFORM = /\s+(?:gmbh(?:\s*&\s*co\.?\s*kg)?|ag|kg|ohg|gbr|se|mbh|ug|e\.?\s?v\.?)\.?$/iu;
/** Le Kunde dit : le nom entier, sinon sans sa forme juridique. Rend la liste des noms qui répondent. */
export function kundenIm(satz, namen) {
  const l = [...new Set(namen.map(txt).filter(Boolean))]; const ganz = l.filter((n) => enthaelt(satz, n)); const treffer = ganz.length ? ganz : l.filter((n) => { const k = n.replace(RECHTSFORM, ""); return k !== n && enthaelt(satz, k); });
  const lang = Math.max(0, ...treffer.map((n) => n.length)); return ganz.length ? treffer.filter((n) => n.length === lang) : treffer;
}
const tag = (v) => txt(v).slice(0, 10);
/** Le lundi d'une semaine du plan est un instant (minuit à Berlin, écrit en UTC) : son jour se lit à Berlin. */
const wocheTag = (w) => { const d = dayDate(w && w.monday, 0); return d ? berlinTag(d) : ""; };
const offenText = (e) => (e.zuErgaenzen || []).filter((z) => z && z.pflicht && !z.quittung).map((z) => txt(z.label)).filter(Boolean);

async function vorbereitenLesen(o) {
  const bsp = "Zum Beispiel: Bereite die Leistungsnachweise der KW 52 für Muster Bau vor"; const weeks = await planWochen(o); if (!weeks) return { halt: PLAN_FEHLT };
  const [{ checklisteGrappen, checklisteAbgleich }, { lnwPlanFassung, planUnvollText, OHNE_KUNDE }, { abgelegteVorbereitung }, { lnProjektBueroAn, bueroErzwingtVorbereitung }] = await Promise.all([import("../../../lib/checkliste.js"), import("../../../lib/lnwPlanEingaben.js"), import("../../../lib/lnwStand.js"), import("../../ln/projektBuero.js")]);
  const alle = checklisteGrappen({ weeks }); const sd = sdVon(o.welt); const kundeVon = (g) => (txt(g.kunde) === OHNE_KUNDE ? "" : txt(g.kunde)); const wo = wocheDit(o.satz, o.jetzt), zr = wo ? null : zeitraumLesen(o.satz, o.jetzt), monat = zr && zr.monat ? zr : null, mo = wo || (monat && monat.von) || null; const so = monat ? monat.bis : mo ? berlinTagPlus(mo, 6) : null;   /* MA-1 25.12 : « die Nachweise vom Monat Dezember » nennt den Zeitraum schon */
  const treffer = kundenIm(o.satz, [...alle.map(kundeVon), ...((sd && Array.isArray(sd.kunden) ? sd.kunden : []).map((k) => k && k.name))]); const namen = (g) => [g.baustelle, ...(g.namen || [])].map(txt).filter(Boolean), ganzO = alle.filter((g) => namen(g).some((n) => enthaelt(o.satz, n))), orte = ganzO.length ? ganzO : alle.filter((g) => namen(g).some((n) => { const w = n.split(/\s+/u)[0]; return w.length > 4 && enthaelt(o.satz, w); }));   /* « Beispielhausen » meint « Beispielhausen Bf » */
  const jeder = /\balle\s+(?:leistungsnachweise|lns)\b|\bfür\s+alle\b/iu.test(o.satz) && !/\b(?:für|von|bei)\s+(?!alle\b|die\s|KW\b|nächste|diese|letzte)\p{Lu}/u.test(o.satz);   // Z0 25.12 : « bereite die nachweise für nächste woche vor » meint alle Kunden der Woche
  const zeilen = [["Kunde", treffer.length === 1 ? treffer[0] : treffer.length ? kurz(treffer) : orte.length ? "alle an dieser Baustelle" : jeder ? "alle" : "fehlt"], [monat ? "Monat" : "Woche", monat ? `${monat.monat}, ${anzeigeTag(mo)} bis ${anzeigeTag(so)}` : mo ? `KW ${kwVonTag(mo)}, ${anzeigeTag(mo)} bis ${anzeigeTag(so)}` : "fehlt"]];
  if (treffer.length > 1) return { halt: `Mehrere Kunden heißen so. Bitte den ganzen Namen nennen. ${bsp}`, zeilen }; if (!mo && (treffer.length || orte.length)) return { halt: "Welche Woche? Zum Beispiel: KW 52", zeilen }; if ((!treffer.length && !orte.length && !jeder) || !mo) return { halt: jeder ? "Welche Woche? Zum Beispiel: Bereite alle Leistungsnachweise der KW 52 vor" : `Wily braucht den Kunden und die Woche. ${bsp}`, zeilen: [...zeilen, ...(!treffer.length && !orte.length && !jeder && alle.some(kundeVon) ? [["Kunden im Plan", kurz([...new Set(alle.map(kundeVon))].filter(Boolean), 6)]] : [])] };
  if (!weeks.some((w) => (monat ? wocheTag(w) <= so && berlinTagPlus(wocheTag(w), 6) >= mo : wocheTag(w) === mo))) return { halt: monat ? "Dieser Monat ist im Plan nicht geladen." : "Diese Woche ist im Plan nicht geladen.", zeilen };
  const [anwesen, antraege, akten, projekte, dokumente] = await Promise.all([o.lesen.pjAnwesen(), o.lesen.pjAbwesend(), o.lesen.pjAkten(), o.lesen.pjProjekte(), o.lesen.pjDokumente()]);
  const fehlt = [!anwesen && "Anwesenheit", !antraege && "Abwesenheiten", !akten && "Akten", !projekte && "Projekte", !dokumente && "Leistungsnachweise"].filter(Boolean); if (fehlt.length) return { halt: `Nicht gelesen: ${fehlt.join(", ")}. Es wird nichts vorbereitet.`, zeilen };
  const l = alle.filter((g) => (!treffer.length || klein(kundeVon(g)) === klein(treffer[0])) && (!orte.length || orte.includes(g))); const data = { weeks, stammdaten: sd, anwesen, antraege, ...(lnProjektBueroAn() ? { bueroProjekte: projekte } : {}) };
  const posten = []; const da = []; const nicht = []; const karte = []; const luecken = new Set();
  for (const g of l) {
    const f = lnwPlanFassung(data, g); const name = [...new Set((g.namen || []).map(txt).filter(Boolean))].slice(0, 3).join(" / ") || txt(g.baustelle) || "ohne Namen"; const inWoche = !!f.grundlage && f.grundlage.einsaetze.some((e) => tag(e.datum) >= mo && tag(e.datum) <= so); if (!inWoche) continue;
    if (!f.vorbereitungen.length) { nicht.push(`${name}: ${planUnvollText(f.uebersprungen.find((u) => u && u !== "kein_kasten"))}`); continue; }
    const akte = (checklisteAbgleich(akten, g, projekte).akte || {}).nummer || null;
    for (const v of f.vorbereitungen) { const p = v.periode || {}; if (tag(p.von) > so || tag(p.bis) < mo) continue; const wann = `${anzeigeTag(tag(p.von))} bis ${anzeigeTag(tag(p.bis))}`;
      if (abgelegteVorbereitung(dokumente, p, f.grundlage.baustellen)) { da.push(`${name}, ${wann}`); continue; }
      const leute = new Set(f.grundlage.einsaetze.filter((e) => tag(e.datum) >= tag(p.von) && tag(e.datum) <= tag(p.bis) && txt(e.name)).map((e) => klein(e.name))); offenText(v.entwurf).forEach((x) => luecken.add(x));
      karte.push([name, `${wann}, ${leute.size} ${leute.size === 1 ? "Person" : "Personen"}${akte ? `, Akte ${akte}` : ""}`]);
      posten.push({ name, entwurf: { ...v.entwurf, akte: v.entwurf.akte || akte }, baustellen: f.grundlage.baustellen, buero: bueroErzwingtVorbereitung(f.buero) ? f.buero.projekt.id : null }); }
  }
  const mehr = [...(da.length ? [["Liegt schon bereit", kurz(da)]] : []), ...(nicht.length ? [["Nicht möglich", kurz(nicht)]] : [])];
  if (!posten.length) return { halt: da.length ? `Für ${monat ? "diesen Monat" : "diese Woche"} ist schon alles vorbereitet.` : nicht.length ? "Hier lässt sich gerade nichts vorbereiten." : `In ${monat ? "diesem Monat" : "dieser Woche"} steht dafür nichts im Plan.`, zeilen: [...zeilen, ...mehr] };
  return { zeilen: [...zeilen, ...karte, ...mehr], offen: [...(/\b(?:mon|diens|donners|frei|sams|sonn)tag|\bmittwoch/iu.test(o.satz) ? ["Ein Leistungsnachweis gilt für seinen ganzen Zeitraum, so wie er oben steht. Einzelne Tage bereitet die App nicht getrennt vor."] : []), ...(luecken.size ? [`Fehlt noch und bleibt als offen markiert: ${kurz([...luecken], 6)}`] : []), "Es geht nichts an den Verantwortlichen und nichts an den Kunden. Prüfen und senden machst du bei den Leistungsnachweisen.", ...(posten.some((p) => p.buero) ? ["Die Nummer bleibt vergeben, auch wenn du es zurücknimmst."] : []), ...(darf(["dokument_archivieren"], o.kontext) ? [] : ["Zurücknehmen kann das danach nur die Geschäftsführung."])],
    schritt: { porte: LN_TUER.VORBEREITEN, args: { posten, ...(darf(["dokument_archivieren"], o.kontext) ? {} : { ohneZurueck: true }) }, text: posten.length === 1 ? "Den Leistungsnachweis vorbereiten" : `${posten.length} Leistungsnachweise vorbereiten` } };
}

export const LN_GESTEN = Object.freeze([
  { id: "lnbereit", titel: "Leistungsnachweise vorbereiten", auftrag: "aufgabe-zuweisen", ansichten: ["ln"], recht: ["dateien"], re: /^(?:bitte\s+)?(?:bereite|erstell|mach|schreib|leg)\S*\s+(?:.*\s)?(?:leistungsnachweise?s?|lns?|lnws?)(?=[\s,.:]|$)/iu, passt: (s) => !/\bpaket\b|\sneu(?=\s*(?::|$))/iu.test(s), lesen: vorbereitenLesen },
]);
export const LN_LESEN = Object.freeze({
  pjDokumente: async () => { const [{ dokumenteListeAbfrage }, { leseFehlerFuer }] = await Promise.all([import("../../../lib/dokument/listenLeser.js"), import("../../../lib/leseFehler.js")]); const l = await dokumenteListeAbfrage().queryFn(); return !Array.isArray(l) || leseFehlerFuer(["state:dokumente"]) ? null : l; },
});

const ablage = async () => (await import("../../../lib/dokument/ablage.js")).dokumentAblage;
export function lnTueren() {
  return {
    [LN_TUER.VORBEREITEN]: async ({ posten = [], von: wer } = {}) => {
      const a = await ablage(); const neu = []; const schon = []; const weg = []; let grund = null; const { lnNummerFuerGeburt, lnNummerJahr, lnNummerNachGeburt } = await import("../../ln/lnNummerBruecke.js");
      const projekte = posten.some((p) => p.buero) ? await (await import("../../projekte/repository.js")).projekteRepository.liste() : [];
      for (const p of posten) {
        const buero = p.buero ? { lnNummerHolen: () => lnNummerFuerGeburt({ projekt: projekte.find((x) => x && String(x.id) === String(p.buero)), jahr: lnNummerJahr(p.entwurf) }), lnNummerZuordnen: lnNummerNachGeburt } : {};
        const r = await a.nachfuehren({ ...p.entwurf, baustellen: p.baustellen, von: wer, grund: "Leistungsnachweis aus dem aktuellen Plan erzeugt", nurGeburt: true, ...buero });
        if (r && r.refus) { weg.push(p.name); grund = txt(r.refus.grund || r.refus.text); } else if (r && r.art === "angelegt") neu.push({ id: r.dokument.id, version: r.dokument.version || 1, am: txt(r.dokument.erstelltAm) }); else schon.push(p.name);
      }
      if (weg.length) return { ...nein("nicht_gespeichert", `Nicht vorbereitet: ${weg.join(", ")}. ${grund || ""}`.trim()), neu, teil: neu.length > 0 };
      return { ok: true, neu, hinweis: schon.length ? `Lag schon bereit: ${kurz(schon)}` : null };
    },
    lnVorbereitetWeg: async ({ ergebnis, von: wer } = {}) => {
      const l = (ergebnis && ergebnis.neu) || []; if (!l.length) return nein("nichts", "Hier ist nichts zurückzunehmen: die Leistungsnachweise lagen schon vorher bereit."); const a = await ablage(); const liste = await a.liste(); let weg = 0; let grund = "";
      for (const x of l) { const d = liste.find((y) => y && y.id === x.id); const spaeter = d && liste.some((y) => y && y.id !== d.id && (y.wurzel || y.id) === (d.wurzel || d.id) && (y.version || 1) > (d.version || 1));
        if (!d || spaeter || !["Entwurf", "zu ergänzen"].includes(d.zustand)) { grund = "Daran wurde inzwischen gearbeitet."; continue; } const r = await a.archivieren(d.id, { grund: RUECKNAHME, von: wer }); if (r && r.refus) grund = txt(r.refus.grund || r.refus.text); else weg += 1; }
      return weg === l.length ? { ok: true } : nein("teilweise", `${l.length - weg} von ${l.length} Leistungsnachweisen ließen sich nicht zurücknehmen. ${grund}`.trim());
    },
  };
}
