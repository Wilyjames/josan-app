// C2-PS-INNEN-W1 · 22.12.2026 — DOMAINE « Projekte » (contrat CONTRAT-INNEN-1222). Pur, voir _w1.js.
// Le trajet d'un Auftrag : à mettre en place → en cours → sans Schicht cette semaine ; et celui d'un Nachtrag : à préparer → chez le
// client → à facturer. Des HEURES, jamais un montant (budget, prix, betrag et le texte libre d'un Nachtrag ne sont pas lus).
// L'appartenance d'une Schicht à un projet = projekte/logic.js#gehoertZuProjekt (Projekt-Nr, A-Nummer, nom de Baustelle rattaché).
import { kontext, schichtenLesen, schichtUrteil, lnFaellig, nichtGelesenVon, istGelesen, modellBauen, verweigertModell, geste, gesteSatz, nurEchte, summe, rund, std, zahlWort, datum, isoTag, istObj, txt, liste, NG, nachDringlichkeit, heutiges, inKw } from "./_w1.js";
import { RAEUME } from "./_raeume.js";
import { auftragVon, lvBedingungen, postenBedingung, festgestelltBedingung, ausblick } from "./_auftrag1222.js";
import { lesenInnenProjekte } from "../../projekte.js";
import { ueberlapptKw } from "../../kw.js";

export const DOMAENE = "projekte";
export const FRAGE = "Welche Aufträge laufen, und wo arbeiten wir ohne Auftrag?";
export const QUELLEN = Object.freeze(["projekte", "nachtraege", "weeks", "bestaetigungen", "durchfuehrung", "lnStaende", "lnDigital", "sperren", "baustellen", "auftraege"]);
const FOLGE = RAEUME.projekte.map((r) => r.id);
const NT_ART = { stunden: "Stunden über dem Vertrag", funktion_fremd: "Funktion außerhalb des Vertrags", material: "Material über dem Vertrag", zeitraum: "Einsatz außerhalb des Zeitraums", ausfall: "Ausfallschicht", budget: "Budgetgrenze erreicht", behinderung: "Behinderung", frei: "frei erfasst" };
const NT_STAND = { erfasst: ["nt_vorbereiten", "erfasst", "Projektmanager"], pruefung: ["nt_vorbereiten", "in Prüfung", "Projektmanager"], eingereicht: ["nt_kunde", "beim Kunden", "der Kunde"], genehmigt: ["nt_abrechnen", "genehmigt, noch nicht abgerechnet", "Projektmanager"] };
const NT_ENDE = { abgelehnt: "abgelehnt", abgerechnet: "abgerechnet", storniert: "storniert" };
/** Ce qui est fini : un dossier au Archiv, avec son dernier état ; plus aucune geste que de le regarder. */
const erledigt = (K, { id, art, name, titel = name, wort, satz, links = [] }) => { const gesten = nurEchte([geste(K, "ansehen", "Im Projekt ansehen", { view: "projekte" })]);
  return { id, art, name, titel, kurz: wort, stufe: "fertig", zustand: "ok", grund: null, verantwortlich: null, frist: null, stunden: null, links, bedingungen: [{ id: "stand", name: `Stand: ${wort}`, zustand: "ok" }], gesten, fuenf: { geplant: "Abgeschlossen.", getan: `Stand: ${wort}.`, beweise: satz, fehlt: "Nichts.", geste: gesteSatz(gesten) } }; };
const klein = (v) => txt(v).toLowerCase();

export function gehoertZu(projekt, s) {
  const pnr = klein(projekt.pnr);
  if (pnr && klein(s.pnr) === pnr) return true;
  const anrs = liste(projekt.anrs).map(klein).filter(Boolean);
  if (anrs.length && anrs.includes(klein(s.anr))) return true;
  return liste(projekt.baustellen).map(klein).filter(Boolean).includes(klein(s.baustelle));
}
const zahlDe = (v) => { if (typeof v === "number") return Number.isFinite(v) ? v : null; const t = txt(v); if (!t) return null; const n = Number(t.includes(",") ? t.replace(/\./g, "").replace(",", ".") : t); return Number.isFinite(n) ? n : null; };
/** Les heures du contrat (toutes fonctions) ; null si aucune n'est saisie. */
const vertragsStunden = (p) => summe(Object.values(istObj(p.sollStunden) ? p.sollStunden : {}).map(zahlDe));
const stundenVon = (s) => (s.je == null ? null : rund(s.je * s.personen.length));

export function modell(opt = {}) {
  const K = kontext(opt);
  if (!K.sichten.includes("projekte")) return verweigertModell(FRAGE);
  const bau = { plan: "projekte", alt: heutiges(lesenInnenProjekte, opt) }, nichtGelesen = nichtGelesenVon(K.q, QUELLEN);
  if (!K.g) nichtGelesen.push({ id: "kw", name: "Kalenderwoche" });
  if (!istGelesen(K.q, "projekte") || !K.g) return modellBauen({ frage: FRAGE, ...bau, kw: K.g ? K.g.kw : null, nichtGelesen, leer: `Projekte: ${NG}.` });
  const alle = schichtenLesen(K, () => true), lebt = (alle || []).filter((s) => !s.storniert && !s.ausfall), NT = istGelesen(K.q, "nachtraege") ? K.q.nachtraege.filter((n) => istObj(n) && txt(n.id) && !n.geloescht) : null;
  const P = K.q.projekte.filter((p) => istObj(p) && txt(p.id) && !p.geloescht), objekte = [], verteilt = new Set();
  for (const p of P) {
    const meine = lebt.filter((s) => gehoertZu(p, s)), woche = meine.filter((s) => s.kw === K.g.kw), z = istObj(p.zeitraum) ? p.zeitraum : {}, von = isoTag(z.von) || null, bis = isoTag(z.bis) || null;
    for (const s of woche) verteilt.add(s.id);
    if (!woche.length && !ueberlapptKw(von, bis, K.g) && (von || bis)) continue;
    if (p.archiviert && !woche.length) { objekte.push(erledigt(K, { id: `projekt:${txt(p.id)}`, art: "projekt", name: txt(p.titel) || "Projekt ohne Titel", wort: "archiviert", satz: von && bis ? `Zeitraum ${datum(von)} bis ${datum(bis)}.` : "Zeitraum: nicht eingetragen." })); continue; }
    const zuordbar = !!(txt(p.pnr) || liste(p.anrs).some(txt) || liste(p.baustellen).some(txt)), soll = vertragsStunden(p), geplant = (alle && summe(woche.map(stundenVon))) || null, bisher = alle ? summe(meine.map(stundenVon)) : null;
    const nts = NT ? NT.filter((n) => txt(n.projektId) === txt(p.id) && NT_STAND[txt(n.status)]) : null;
    const fremd = NT ? NT.filter((n) => txt(n.projektId) === txt(p.id) && !NT_STAND[txt(n.status)] && !NT_ENDE[txt(n.status)]).length : 0;   // un état que l'app ne connaît pas : dit, jamais « keine »
    const ausser = meine.filter((s) => (von && s.datum < von) || (bis && s.datum > bis)), U = woche.map((s) => [s, schichtUrteil(K, s)]), rot = U.filter(([, u]) => u.zustand === "blockiert"), faellig = meine.filter(lnFaellig), belegt = faellig.filter((s) => /^(akzeptiert|unterschrieben)$/.test(s.ln.st || "")).length, unklar = faellig.filter((s) => !s.ln.st).length;
    const ueber = soll != null && soll > 0 && bisher != null && bisher > soll, gedeckt = !!(nts && nts.some((n) => txt(n.typ) === "stunden"));
    const lv = lvBedingungen(auftragVon(K, p.id), { gedeckt: !!(nts && nts.length) }), FG = alle ? festgestelltBedingung(K, meine) : { B: [] }, vor = ueber || !alle ? null : ausblick({ soll, bisher, woche: geplant, letzter: meine.map((s) => s.datum).sort().at(-1), bis });
    const B = [
      { id: "nummer", name: zuordbar ? `Zuordnung zum Plan: ${txt(p.pnr) ? `Projekt-Nr. ${txt(p.pnr)}` : liste(p.anrs).some(txt) ? `A-Nummer ${liste(p.anrs).map(txt).filter(Boolean).join(", ")}` : "über die Baustelle"}` : "Zuordnung zum Plan: keine Nummer und keine Baustelle", zustand: zuordbar ? "ok" : "offen" },
      { id: "zeitraum", name: von && bis ? `Zeitraum: ${datum(von)} bis ${datum(bis)}` : von || bis ? `Zeitraum unvollständig: ${von ? `ab ${datum(von)}` : `bis ${datum(bis)}`}` : "Zeitraum: fehlt", zustand: von && bis ? "ok" : "offen" },
      { id: "vertrag", name: soll != null && soll > 0 ? `Stunden im Vertrag: ${std(soll)}` : "Stunden im Vertrag: nicht eingetragen", zustand: soll != null && soll > 0 ? "ok" : "offen" },
      ...(!alle ? [{ id: "verbrauch", name: `Geplante Stunden: ${NG}`, zustand: "ohne" }] : soll > 0 ? [{ id: "verbrauch", name: `Geplant in den geladenen Wochen: ${std(bisher || 0)}${ueber ? `, das sind ${std(rund(bisher - soll))} mehr als im Vertrag${gedeckt ? " (Nachtrag läuft)" : ""}` : ""}`, zustand: ueber ? (gedeckt ? "offen" : "blockiert") : "ok" }] : []),
      ...FG.B, ...(vor ? [{ id: "ausblick", name: vor.name, zustand: vor.mehr > 0 ? "offen" : "ok" }] : []), ...lv, ...postenBedingung(woche),
      ...(ausser.length ? [{ id: "ausserhalb", name: `${zahlWort(ausser.length, "Schicht liegt", "Schichten liegen")} außerhalb des Zeitraums`, zustand: "offen" }] : []),
      ...(woche.length ? [{ id: "schichten", name: rot.length ? `Schichten: ${rot.length} von ${woche.length} können so nicht stattfinden` : `Schichten diese Woche: ${woche.length}, keine blockiert`, zustand: rot.length ? "blockiert" : "ok" }] : []),
      ...(faellig.length ? [{ id: "belegt", name: unklar === faellig.length ? `Leistungsnachweise: ${NG}` : `Leistungsnachweise: ${belegt} von ${faellig.length} angenommen`, zustand: belegt === faellig.length ? "ok" : unklar === faellig.length ? "ohne" : "offen" }] : []),
      { id: "nachtraege", name: nts ? `Offene Nachträge: ${nts.length || (fremd ? "" : "keine")}${fremd ? `${nts.length ? ", dazu " : ""}${fremd} mit unbekanntem Stand` : ""}` : `Nachträge: ${NG}`, zustand: !nts ? "ohne" : nts.length || fremd ? "offen" : "ok" },
    ];
    const w = ["blockiert", "offen", "ohne"].map((x) => B.find((b) => b.zustand === x && !(b.id === "lv" && x === "ohne"))).find(Boolean), zu = (id, name, bereich) => geste(K, id, name, { view: "projekte", bereich });
    const z0 = new Map(B.map((b) => [b.id, b.zustand])), gesten = nurEchte([
      ueber && !gedeckt && nts ? zu("nachtrag", "Nachtrag für Mehrstunden erfassen", "nachtrag") : null,
      nts && !ueber && (z0.get("lv_leer") === "blockiert" || (vor && vor.mehr > 0 && !gedeckt)) ? zu("nachtrag", "Nachtrag vorbereiten", "nachtrag") : null,
      rot.length ? geste(K, "schicht", "Blockierte Schicht im Wochenplan öffnen", { view: "plan", montag: rot[0][0].montag, objekt: { art: "kasten", bi: rot[0][0].bi } }) : null,
      z0.get("nummer") !== "ok" || z0.get("zeitraum") !== "ok" || z0.get("vertrag") !== "ok" ? zu("projekt_ergaenzen", "Projektdaten ergänzen", "projekte") : null,
      z0.get("belegt") === "offen" ? geste(K, "ln", "Offene Leistungsnachweise ansehen", { view: "ln", montag: K.g.von }) : null, zu("projekt_oeffnen", "Projekt ansehen")]);
    objekte.push({ id: `projekt:${txt(p.id)}`, art: "projekt", name: txt(p.titel) || (txt(p.pnr) ? `Projekt ${txt(p.pnr)}` : "Projekt ohne Titel"), stufe: !zuordbar ? "aufsetzen" : woche.length ? "laeuft" : "ruht", zustand: w ? w.zustand : "ok", grund: w ? `${w.name}.` : null, verantwortlich: w ? (/^(schichten|posten|gearbeitet)$/.test(w.id) ? "Einsatzleitung" : w.id === "belegt" ? "LN-Management" : "Projektmanager") : null,
      frist: rot.length && w && w.id === "schichten" ? datum(rot[0][0].datum) : null, stunden: geplant, links: [...new Set([...woche.map((s) => s.bauId && `baustelle:${s.bauId}`).filter(Boolean), ...woche.map((s) => s.id), ...(nts || []).map((n) => `nachtrag:${txt(n.id)}`)])], bedingungen: B, gesten,
      fuenf: { geplant: (txt(p.kunde) ? `Kunde: ${txt(p.kunde)}. ` : "") + (!alle ? `Wochenplan: ${NG}.` : woche.length ? `${zahlWort(woche.length, "Schicht", "Schichten")} diese Woche${geplant != null ? `, ${std(geplant)} ohne die Pause` : ""}.` : "Diese Woche keine Schicht."), getan: faellig.length ? `${zahlWort(faellig.length, "Schicht", "Schichten")} in den geladenen Wochen gearbeitet${FG.fest != null ? `, ${std(FG.fest)} festgestellt` : ""}.` : "In den geladenen Wochen noch nichts gearbeitet.",
        beweise: !faellig.length ? "Noch kein Nachweis fällig." : unklar === faellig.length ? `Leistungsnachweise: ${NG}.` : `${belegt} von ${faellig.length} Leistungsnachweisen angenommen.`, fehlt: B.filter((b) => b.zustand === "blockiert" || b.zustand === "offen").map((b) => b.name).join(" · ") || (w ? w.name : "Nichts."), geste: gesteSatz(gesten) } });
  }
  const bekannt = new Map(P.map((p) => [txt(p.id), p]));
  for (const n of NT || []) {
    const st = NT_STAND[txt(n.status)];
    if (!st) {   // abgelehnt, abgerechnet, storniert : fini ; visible la semaine où il a été fini
      const am = isoTag(n.updatedAt || n.createdAt);
      if (NT_ENDE[txt(n.status)] && inKw(am, K.g)) objekte.push(erledigt(K, { id: `nachtrag:${txt(n.id)}`, art: "antrag", name: `Nachtrag${txt(n.nr) ? ` ${txt(n.nr)}` : ""}`, titel: `Nachtrag${txt(n.nr) ? ` ${txt(n.nr)}` : ""}: ${NT_ART[txt(n.typ)] || "frei erfasst"}`, wort: NT_ENDE[txt(n.status)], satz: `Letzte Änderung am ${datum(am)}.`, links: bekannt.has(txt(n.projektId)) ? [`projekt:${txt(n.projektId)}`] : [] }));
      continue;
    }
    const p = bekannt.get(txt(n.projektId)), seit = isoTag(n.updatedAt || n.createdAt), tage = seit && K.heute ? Math.round((Date.parse(K.heute) - Date.parse(seit)) / 86400000) : null;
    const zu = (id, name, bereich) => geste(K, id, name, { view: "projekte", bereich });
    const gesten = nurEchte([txt(n.status) === "erfasst" ? zu("nt_pruefen", "Nachtrag prüfen", "nachtrag") : txt(n.status) === "pruefung" ? zu("nt_einreichen", "Nachtrag beim Kunden einreichen", "nachtrag") : txt(n.status) === "eingereicht" ? zu("nt_entscheiden", "Antwort des Kunden eintragen", "nachtrag_entscheiden") : zu("nt_abrechnen", "Nachtrag abrechnen", "nachtrag_entscheiden")]);
    const B = [{ id: "erfasst", name: "Erfasst", zustand: "ok" }, { id: "geprueft", name: txt(n.status) === "erfasst" ? "Intern geprüft: noch nicht" : txt(n.status) === "pruefung" ? "Intern geprüft: läuft" : "Intern geprüft", zustand: /^(erfasst|pruefung)$/.test(txt(n.status)) ? "offen" : "ok" }, { id: "kunde", name: txt(n.status) === "genehmigt" ? "Vom Kunden genehmigt" : txt(n.status) === "eingereicht" ? "Antwort des Kunden: steht aus" : "Beim Kunden eingereicht: noch nicht", zustand: txt(n.status) === "genehmigt" ? "ok" : "offen" }, { id: "abgerechnet", name: "Abgerechnet: noch nicht", zustand: "offen" }];
    objekte.push({ hand: { typ: "nachtrag", id: txt(n.id), status: txt(n.status) }, id: `nachtrag:${txt(n.id)}`, art: "antrag", name: `Nachtrag${txt(n.nr) ? ` ${txt(n.nr)}` : ""}`, titel: `Nachtrag${txt(n.nr) ? ` ${txt(n.nr)}` : ""}: ${NT_ART[txt(n.typ)] || "frei erfasst"}`, stufe: st[0], kurz: st[1].split(",")[0], zustand: "offen", grund: `Stand: ${st[1]}${tage != null && tage >= 0 ? `, seit ${zahlWort(tage, "Tag", "Tagen")}` : ""}.`, verantwortlich: st[2], frist: null, stunden: null, links: p ? [`projekt:${txt(p.id)}`] : [], bedingungen: B, gesten,
      fuenf: { geplant: `Mehrleistung${p ? ` im Projekt ${txt(p.titel) || txt(p.pnr)}` : ""}.`, getan: `Stand: ${st[1]}.`, beweise: seit ? `Letzte Änderung am ${datum(seit)}.` : `Letzte Änderung: ${NG}.`, fehlt: B.find((b) => b.zustand === "offen").name, geste: gesteSatz(gesten) } });
  }
  // les Schichten de la semaine sans projet : du travail que personne n'a rattaché à un Auftrag
  const frei = new Map();
  for (const s of lebt) if (s.kw === K.g.kw && !verteilt.has(s.id)) { if (!frei.has(s.baustelle)) frei.set(s.baustelle, []); frei.get(s.baustelle).push(s); }
  for (const [name, l] of frei) {
    const h = summe(l.map(stundenVon)) || null, nr = [...new Set(l.map((s) => s.anr || s.pnr).filter(Boolean))], gesten = nurEchte([geste(K, "zuordnen", "Baustelle einem Projekt zuordnen", { view: "projekte", bereich: "projekte" })]);
    objekte.push({ id: `ohne-projekt:${l[0].bauId || name}`, art: "baustelle", name, titel: `${name}, ohne Projekt`, kurz: "ohne Projekt", stufe: "aufsetzen", zustand: "offen", grund: nr.length ? `Kein Projekt mit der Nummer ${nr.join(", ")}.` : "Im Wochenplan steht keine Auftragsnummer.", verantwortlich: "Projektmanager", frist: null, stunden: h, links: nurEchte([l[0].bauId && `baustelle:${l[0].bauId}`, ...l.map((s) => s.id)]),
      bedingungen: [{ id: "nummer", name: nr.length ? `Nummer im Plan: ${nr.join(", ")}` : "Nummer im Plan: fehlt", zustand: nr.length ? "ok" : "offen" }, { id: "projekt", name: "Projekt: keines gefunden", zustand: "offen" }], gesten,
      fuenf: { geplant: `${zahlWort(l.length, "Schicht", "Schichten")} diese Woche${h != null ? `, ${std(h)} ohne die Pause` : ""}.`, getan: `${l.filter((s) => s.vorbei).length} davon vorbei.`, beweise: "Der Eintrag im Wochenplan.", fehlt: "Ein Projekt, dem diese Stunden gehören.", geste: gesteSatz(gesten) } });
  }
  objekte.sort((a, b) => FOLGE.indexOf(a.stufe) - FOLGE.indexOf(b.stufe) || nachDringlichkeit(a, b));
  const laeuft = objekte.filter((o) => o.stufe === "laeuft").length, hFrei = summe([...frei.values()].flat().map(stundenVon));
  return modellBauen({ frage: FRAGE, ...bau, kw: K.g ? K.g.kw : null, objekte, nichtGelesen,
    antwort: !objekte.length ? null : !alle ? `Wochenplan: ${NG}. Offene Nachträge: ${NT ? objekte.filter((o) => o.art === "antrag").length : NG}.` : `${zahlWort(laeuft, "Projekt läuft", "Projekte laufen")} diese Woche. ${frei.size ? `${zahlWort(frei.size, "Baustelle arbeitet", "Baustellen arbeiten")} ohne Projekt${hFrei ? ` (${std(hFrei)})` : ""}` : "Jede Schicht gehört zu einem Projekt"}.`,
    leer: objekte.length ? null : `In der ${K.kwText} gibt es kein Projekt und keinen offenen Nachtrag.` });
}
export default modell;
