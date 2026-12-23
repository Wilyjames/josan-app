// ============================================================
//  PLANSPIEL · PLAN 1222 · OPTIMUM · P3 — PRÉVOIR L'IMMÉDIAT (konzept/1-KONZEPT.md §7 n° 4) : ce qui passe au rouge
//  aujourd'hui si personne ne fait rien, à quelle heure, et le geste qui l'évite. PUR : l'heure est passée, rien n'est écrit.
//
//  heuteRot(welt, opt) — welt : l'entrée de gesamtPruefen (_vertrag.js)
//  opt = { jetzt (OBLIGATOIRE, minute epoch), bis (minute ; défaut : la fin du jour de Berlin),
//          stoerung        la perturbation déjà connue (forme de P1) : la Krankmeldung de ce matin
//          bestaetigungen  [{ engagementId, personId, stand: "offen"|"ja"|"nein", bis? (minute) }] | null = non lu
//          fristen         [{ id, was, faellig (minute), erledigt, rolle, geste, engagementIds?, quelle }] | null = non lu
//          funktionText    (code) => « 200 HELFER » : le nom de la fonction dans les phrases (défaut : le code)
//          wege, gruppen, fuehrerscheine, beweglich, regeln, grenzeKnoten   comme dans besteKombination }
//  → { schreibt: false, jetzt, bis,
//      punkte: [{ id, art: "SCHICHT"|"BESTAETIGUNG"|"BETT"|"NACHWEIS"|"FRIST", titel, text, gruende: [{ code, text }],
//                 rotUm (minute), rotText (« 06:00 Uhr »), schonRot, handelnBis (minute | null : dernier moment pour agir), handelnText,
//                 minuten (heures en jeu, distinctes), engagementIds, personIds, quelle,
//                 geste: { code, text, rolle, option? } | null }],         triés par le dernier moment pour agir, puis par heures
//      summe: { punkte, schonRot, minuten, stunden, rettbar },   chaque Schicht comptée UNE fois
//      plan: besteKombination(…) | null (l'option 1 répond à toutes les Schichten rouges ENSEMBLE), gruen, nichtGelesen }
//
//  Le rouge vient des juges de la V2, jamais d'une estimation : une Schicht est rouge si le plan tel qu'il est (sans aucune
//  proposition) ne la tient pas. L'heure du rouge est un fait (début de la Schicht, échéance, début de la nuit) ; le dernier
//  moment pour agir retire la Fahrzeit lue du remplaçant proposé. Non lue : il vaut l'heure du rouge, et c'est dit.
// ============================================================
import { besteKombination, uhr } from "./kombination.js";
import { stoerungAnwenden, stoerungLesen, faelltAus, liste, txt, netto, verlustBei } from "./weltStoerung.js";
import { istSegment, tagVon, tagSegment, nacht, stundenText } from "../../../../v2/kern/zeit.js";
import { bettenPruefen } from "../../../../v2/ressourcen/betten.js";

const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const plaetze = (e) => liste(e.posten).reduce((n, p) => n + Math.max(0, Math.trunc(Number(p && p.anzahl)) || 0), 0);

export function heuteRot(welt = {}, opt = {}) {
  const { jetzt } = opt, fn = typeof opt.funktionText === "function" ? opt.funktionText : (f) => f;
  if (!Number.isInteger(jetzt)) throw new TypeError("heuteRot: `jetzt` fehlt (Minute)");
  const bis = Number.isInteger(opt.bis) ? opt.bis : tagSegment(tagVon(jetzt)).bis;
  const S = stoerungLesen(opt.stoerung), nach = stoerungAnwenden(welt, opt.stoerung);
  const wann = (m) => (tagVon(m) === tagVon(jetzt) ? `${uhr(m)} Uhr` : `${tagVon(m).slice(8, 10)}.${tagVon(m).slice(5, 7)}.${tagVon(m).slice(0, 4)}, ${uhr(m)} Uhr`);
  const alle = liste(welt.engagements).filter((e) => e && e.engagementId && istSegment(e.segment));
  const heute = alle.filter((e) => e.segment.bis > jetzt && e.segment.von < bis);
  const team = new Map();
  for (const z of liste(nach.personal && nach.personal.zuteilungen)) team.set(z.engagementId, [...(team.get(z.engagementId) || []), z.ressourceId]);
  const punkte = [], nichtGelesen = [];
  const rest = (e) => plaetze(e) * (netto(e.segment) - verlustBei(e.segment, jetzt - e.segment.von));
  const punkt = (x) => { const schonRot = x.rotUm <= jetzt; punkte.push({ gruende: [], engagementIds: [], personIds: [], minuten: 0, handelnBis: null, ...x, rotText: wann(x.rotUm), schonRot, handelnText: x.handelnBis == null ? null : x.handelnBis <= jetzt ? "sofort" : `bis ${wann(x.handelnBis)}` }); };

  // ---- ① les réponses « nein » connues ce matin sont des absences pour cette Schicht ------------------------------
  const best = Array.isArray(opt.bestaetigungen) ? opt.bestaetigungen.filter((b) => b && b.engagementId) : null;
  if (!best) nichtGelesen.push("Bestätigungen");
  const nein = liste(best).filter((b) => b.stand === "nein" && heute.some((e) => e.engagementId === b.engagementId));
  const stoerung = { ...(opt.stoerung || {}), ohnePersonen: [...liste(opt.stoerung && opt.stoerung.ohnePersonen), ...nein.map((b) => ({ id: b.personId, ...heute.find((e) => e.engagementId === b.engagementId).segment }))] };

  // ---- ② les Schichten que le plan d'aujourd'hui ne tient pas, et la réponse commune ----------------------------------
  const plan = heute.length ? besteKombination(welt, stoerung, { ...opt, jetzt, anzahl: Math.max(1, opt.anzahl || 3), umfang: heute.map((e) => e.engagementId) }) : null;
  const heuteIds = new Set(heute.map((e) => e.engagementId));
  // `umfang` ne regarde que les postes : une Schicht touchée hors d'aujourd'hui reste dans le plan, elle n'est pas un point d'aujourd'hui
  const rote = new Map();
  if (plan) for (const b of plan.betroffen) if (heuteIds.has(b.engagementId)) rote.set(b.engagementId, b);
  const erste = plan && plan.optionen[0];
  for (const b of rote.values()) {
    const e = heute.find((x) => x.engagementId === b.engagementId);
    const x = erste ? erste.wahl.find((y) => y.engagementId === b.engagementId && y.zustand !== "nicht_moeglich") : null;
    const nurBett = b.ursachen.every((u) => u.code === "BETT_WEG");
    const haelt = !b.offen.length && x && x.besetzung.every((y) => !y.neu) && (!x.fahrzeug || x.fahrzeug.art === "bleibt");
    if (nurBett || haelt) continue;                                 // la Schicht tient ; le lit est un point à part
    const neu = x ? x.besetzung.filter((y) => y.neu) : [];
    const weg = Math.max(0, ...neu.map((y) => (y.fahrt && y.fahrt.minuten) || 0)), offenWeg = neu.some((y) => !y.fahrt || y.fahrt.minuten == null);
    const o = plan.offen.find((y) => y.engagementId === b.engagementId);
    const fz = x && x.fahrzeug && ["uebergabe", "neu"].includes(x.fahrzeug.art);
    const zuTun = [neu.length ? `Ersatz einteilen (${neu.map((y) => fn(y.funktion)).join(", ")})` : null, fz ? x.fahrzeug.text : null, neu.some((y) => y.unterkunft && ["frei", "suchen"].includes(y.unterkunft.art)) ? "Bett klären" : null].filter(Boolean);
    punkt({ id: `SCHICHT|${b.engagementId}`, art: "SCHICHT", titel: e.segment.von <= jetzt ? "Schicht läuft ohne vollständiges Team" : "Schicht beginnt ohne vollständiges Team",
      text: `${b.offen.length ? `Es fehlt: ${b.offen.map((y) => fn(y.funktion)).join(", ")}` : b.ursachen.map((u) => u.text).join("; ")}. Ohne Handeln gehen ab ${wann(Math.max(jetzt, e.segment.von))} ${stundenText(rest(e))} verloren.`,
      gruende: b.ursachen, rotUm: e.segment.von, handelnBis: x ? Math.max(jetzt, e.segment.von - weg) : null, minuten: rest(e), engagementIds: [b.engagementId], personIds: neu.map((y) => y.personId), quelle: "Wochenplan",
      geste: x ? { code: "KOMBINATION", rolle: "einsatzleiter", option: 1, text: `${zuTun.join("; ")}${x.beginn > e.segment.von ? `; Beginn dann um ${uhr(x.beginn)} Uhr` : ""}${offenWeg ? " (Fahrzeit nicht gelesen)" : ""}` }
        : { code: "OHNE_LOESUNG", rolle: "teamleiter", text: `Keine Lösung im Haus: ${o ? o.gruende.map((g) => g.text).join(" ") : "bitte entscheiden"}` } });
  }

  // ---- ③ les confirmations encore ouvertes ------------------------------------------------------------------------------
  const jeE = new Map();
  for (const b of liste(best)) if (b.stand === "offen" && heuteIds.has(b.engagementId) && !rote.has(b.engagementId) && !(b.personId && faelltAus(S.personen, b.personId, heute.find((e) => e.engagementId === b.engagementId).segment))) jeE.set(b.engagementId, [...(jeE.get(b.engagementId) || []), b]);
  for (const [id, l] of jeE) {
    const e = heute.find((x) => x.engagementId === id), frist = l.map((b) => b.bis).filter(Number.isInteger);
    const rotUm = frist.length ? Math.min(...frist, e.segment.von) : e.segment.von;
    punkt({ id: `BESTAETIGUNG|${id}`, art: "BESTAETIGUNG", titel: "Schicht noch nicht bestätigt", text: `${l.length} ${l.length === 1 ? "Bestätigung fehlt" : "Bestätigungen fehlen"} noch. ${frist.length ? "Die Frist" : "Der Beginn"} ist um ${wann(rotUm)}.`,
      gruende: [{ code: "OFFEN", text: "Bestätigung steht aus" }], rotUm, handelnBis: Math.max(jetzt, rotUm), minuten: rest(e), engagementIds: [id], personIds: l.map((b) => b.personId).filter(Boolean), quelle: "Bestätigungen", geste: { code: "ERINNERN", rolle: "einsatzleiter", text: "Bestätigung einholen" } });
  }

  // ---- ④ la nuit qui vient : une personne inscrite sans lit ------------------------------------------------------------
  const heuteTag = tagVon(jetzt), beginn = nacht(heuteTag).segment.von;
  const mitBett = alle.filter((e) => e.bett && liste(e.bett.naechte).includes(heuteTag) && (team.get(e.engagementId) || []).length);
  if (mitBett.length && beginn < bis) {
    if (!nach.betten || !Array.isArray(nach.betten.unterkuenfte)) nichtGelesen.push("Unterkünfte");
    else {
      const v = bettenPruefen({ ...nach.betten, bedarfe: mitBett.map((e) => ({ engagementId: e.engagementId, baustelle: e.baustelle, naechte: [heuteTag], personen: [...new Set(team.get(e.engagementId))].map((personId) => ({ personId })) })) }).verdikte;
      for (const x of v) {
        const p = liste(x.naechte).flatMap((n) => n.personen).filter((y) => y.art !== "nachgewiesen");
        if (!p.length) continue;
        const ohne = p.filter((y) => y.art === "fehlt"), frei = p.length - ohne.length;
        punkt({ id: `BETT|${x.engagementId}`, art: "BETT", titel: ohne.length ? "Heute Nacht fehlt ein Bett" : "Bett für heute Nacht noch nicht belegt", text: `${p.length} ${p.length === 1 ? "Person hat" : "Personen haben"} für heute Nacht kein Bett auf den Namen${frei ? `; ${frei === 1 ? "1 freies Bett ist" : `${frei} freie Betten sind`} im Haus` : ""}.`,
          gruende: [{ code: ohne.length ? "BETT_FEHLT" : "BETT_FREI", text: ohne.length ? "kein Bett in den erfassten Unterkünften" : "freies Bett ohne Namen" }], rotUm: beginn, handelnBis: Math.max(jetzt, beginn), engagementIds: [x.engagementId], personIds: p.map((y) => y.person), quelle: "Unterkünfte",
          geste: { code: ohne.length ? "BETT_SUCHEN" : "BETT_BELEGEN", rolle: "unterkunft", text: ohne.length ? `Unterkunft für ${ohne.length} ${ohne.length === 1 ? "Person" : "Personen"} suchen` : "Freies Bett auf die Person belegen" } });
      }
    }
  }

  // ---- ⑤ un Nachweis qui finit aujourd'hui, avec des Schichten déjà prévues après ----------------------------------------
  for (const r of liste(nach.personal && nach.personal.ressourcen)) for (const [f, q] of Object.entries((r && r.eigenschaften && r.eigenschaften.funktionen) || {})) {
    const l = liste(q && q.gueltig).filter(istSegment), ende = l.length ? Math.max(...l.map((s) => s.bis)) : null;
    if (ende == null || ende <= jetzt || ende > bis) continue;
    const danach = liste(nach.personal.zuteilungen).filter((z) => z.ressourceId === r.id && z.rolle === f && z.segment.bis > ende && !liste(q.offen).some((o) => istSegment(o) && o.von < z.segment.bis && o.bis > ende));   // `offen` : la porte reste ouverte, donc un rappel (Fristen), pas un rouge (23.12.)
    if (!danach.length) continue;                                   // personne n'en a besoin : pas un point d'aujourd'hui
    punkt({ id: `NACHWEIS|${r.id}|${f}`, art: "NACHWEIS", titel: "Nachweis läuft heute ab", text: `Der Nachweis für ${fn(f)} endet um ${wann(ende)}. Danach ${danach.length === 1 ? "ist 1 Schicht" : `sind ${danach.length} Schichten`} damit geplant.`, gruende: [{ code: "NACHWEIS_ENDE", text: "keine Gültigkeit danach gelesen" }],
      rotUm: ende, handelnBis: ende, engagementIds: [...new Set(danach.map((z) => z.engagementId))], minuten: danach.reduce((n, z) => { const e = alle.find((x) => x.engagementId === z.engagementId); return n + (e ? plaetze(e) * netto(e.segment) : 0); }, 0), personIds: [r.id], quelle: "Qualifikationen",
      geste: { code: "NACHWEIS_ERNEUERN", rolle: "verwaltung", text: "Neuen Nachweis eintragen oder die Schichten umplanen" } });
  }

  // ---- ⑥ les échéances du jour ----------------------------------------------------------------------------------------------
  if (!Array.isArray(opt.fristen)) nichtGelesen.push("Fristen");
  for (const f of liste(opt.fristen)) {
    if (!f || f.erledigt || !f.id || !Number.isInteger(f.faellig) || f.faellig >= bis) continue;
    const xs = alle.filter((e) => liste(f.engagementIds).includes(e.engagementId));
    punkt({ id: `FRIST|${f.id}`, art: "FRIST", titel: f.faellig <= jetzt ? "Frist überschritten" : "Frist läuft heute ab", text: `${txt(f.was) || "Frist"}: fällig ${wann(f.faellig)}.`, gruende: [{ code: "FRIST", text: "noch nicht erledigt" }], rotUm: f.faellig, handelnBis: Math.max(jetzt, f.faellig),
      minuten: xs.reduce((n, e) => n + plaetze(e) * netto(e.segment), 0), engagementIds: xs.map((e) => e.engagementId), quelle: txt(f.quelle) || "Fristen", geste: { code: "FRIST_ERLEDIGEN", rolle: txt(f.rolle) || null, text: txt(f.geste) || "Jetzt erledigen" } });
  }

  const letzte = (p) => (p.handelnBis == null ? jetzt : p.handelnBis);
  punkte.sort((a, b) => letzte(a) - letzte(b) || b.minuten - a.minuten || a.rotUm - b.rotUm || cmp(a.id, b.id));
  // chaque Schicht compte une fois, même menacée par deux causes
  const jeSchicht = new Map();
  for (const p of punkte) for (const id of p.engagementIds) { const e = alle.find((x) => x.engagementId === id); if (e && p.minuten) jeSchicht.set(id, heuteIds.has(id) ? rest(e) : plaetze(e) * netto(e.segment)); }
  const minuten = [...jeSchicht.values()].reduce((a, b) => a + b, 0);
  if (plan) for (const q of plan.nichtGelesen) if (!nichtGelesen.includes(q)) nichtGelesen.push(q);
  return { schreibt: false, vertrag: 1, jetzt, bis, punkte, summe: { punkte: punkte.length, schonRot: punkte.filter((p) => p.schonRot).length, minuten, stunden: stundenText(minuten), rettbar: erste ? erste.minuten.entsperrt : 0 },
    plan: rote.size ? plan : null, gruen: heute.filter((e) => !punkte.some((p) => p.engagementIds.includes(e.engagementId))).length, nichtGelesen: nichtGelesen.sort() };
}
