// ============================================================
//  Z1 · F5b M11 (13.12.2026) — LE GROUPE « APP » : les écrans du chapitre 6 qui vivent dans src/legacy/App.jsx.
//  Clé zwilling:modul_verhalten_1213. Logique PURE, aucune lecture, aucune écriture.
//
//   · plan    — « Abdeckung der nächsten Wochen » : la prévision qui existe déjà (bedarfsprognose →
//               abdeckung4Wochen, étape 6), dite par semaine ; une source non lue est nommée, jamais lue comme zéro.
//               « Wirkung jeder Änderung vor dem Speichern » et « Ersatz nach Wirkung gereiht » ne sont PAS codés ici.
//   · antr    — Tausch : Qualifikation (fonction de la personne + porte des Nachweise `maPlanbar`, injectée),
//               Einweisung (le Zusatz du jour, puis le plan : la personne a-t-elle déjà travaillé sur ce chantier),
//               Wirkung (tauschImpakt de l'étape 5, pur). Vorschuss : SEULEMENT le chemin vers le profil qui décide,
//               jamais un montant ni un calcul.
//   · bilanz  — « verhindert » = un fait de la file présent sur la photo de la semaine, fermé par un geste tracé
//               (bilanzDerWoche → angenommen) AVANT le début de sa Schicht (id `<regel>:<sid>` → la Schicht du plan) ;
//               les heures sont celles de la Schicht au plan (une Schicht ne compte qu'une fois).
//   · finanzen et cockpit réutilisent wirtschaftBefund (geldZwilling.js) et kettenBefund (leitungZwilling.js).
// ============================================================
import { tauschImpakt } from "../etape5/impakt.js"; import { nichtLesbar } from "../../../lib/nichtLesbar1223.js";
import { funktionsSchluessel } from "../../../lib/funktionen.js";
import { zusatzZusammenfassen, weekEinsaetze } from "../../../lib/woche.js";
import { gleicherName } from "../../../lib/format.js"; import { anzeigeTag } from "../../../lib/dates.js"; import { vorhersageZahl } from "../../../lib/hotfixChiffresZwilling1215.js";
import { berlinTag, berlinUhr, antragWartetAufEntscheidung, antragEntscheider, kannBearbeiten } from "../../antraege/logic.js";
import { DROLE_LABEL } from "../../../lib/roles.js"; import { hfAbdeckungAn } from "../../../lib/hotfixAbdeckung1214.js"; import { abdeckungBefund1214 } from "./abdeckungBefund1214.js";

const txt = (v) => (v == null ? "" : String(v)).trim();
const kurz = (t) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(t || "")); return m ? `${m[3]}.${m[2]}.` : ""; };
const fmtH = (h) => { const n = Math.round((Number(h) || 0) * 10) / 10; return vorhersageZahl(String(n).replace(".", ","), n); };
const TAGE = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
const wochentag = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || "")); return m ? TAGE[new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])).getUTCDay()] : ""; };
const ORDNUNG = { rot: 0, orange: 1, info: 2, ok: 3 };
const plural = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;

// ------------------------------------------------------------------------------------------------
//  1) plan — « Abdeckung der nächsten Wochen »
// ------------------------------------------------------------------------------------------------
export const QUELLE_WORT = Object.freeze({ weeks: "Plan", maDokumente: "Nachweise", qualis: "Qualifikationen", antraege: "Anträge", schulungen: "Schulungen", verf: "Verfügbarkeit", stammdaten: "Stammdaten" });

/** `abdeckung` = abdeckung4Wochen(bedarfsprognose(...)) ; `oeffnen(w)` ouvre la semaine dans le plan (facultatif). */
export function abdeckungBefund({ abdeckung = null, oeffnen = null } = {}) { if (hfAbdeckungAn()) return abdeckungBefund1214({ abdeckung, oeffnen }, { QUELLE_WORT, ORDNUNG });   // hotfix:abdeckung_1214
  const ohneZahl = nichtLesbar(abdeckung); if (ohneZahl) { const t = `Abdeckung der nächsten Wochen: ${ohneZahl.kurz}`; return { titel: t, ruhig: true, ruhigText: t, ruhigSub: ohneZahl.satz, zahlen: [], zeilen: [] }; }   // R8/R13 (23.12.2026)
  if (!abdeckung || abdeckung.stand === "nicht_gemessen" || !Array.isArray(abdeckung.wochen)) {
    return { titel: "Abdeckung der nächsten Wochen: nicht gemessen", ruhig: true, ruhigText: "Abdeckung der nächsten Wochen: nicht gemessen", ruhigSub: "Der Plan der kommenden Wochen ist nicht gelesen — nichts wird angenommen.", zahlen: [], zeilen: [] };
  }
  const fehlend = (abdeckung.fehlend || []).map((q) => QUELLE_WORT[q] || q);
  const wochen = abdeckung.wochen;
  if (!wochen.length) {
    return { titel: "Kein Bedarf in den nächsten Wochen geplant", ruhig: true, ruhigText: "Kein Bedarf in den nächsten Wochen geplant", ruhigSub: "Sobald Schichten geplant sind, steht hier ihre Abdeckung.", zahlen: [], zeilen: [] };
  }
  const offen = wochen.filter((w) => w.defizit > 0);
  const fehlt = offen.reduce((s, w) => s + w.defizit, 0);
  const unsicher = wochen.reduce((s, w) => s + (w.unsicher || 0), 0);
  const zeilen = wochen.map((w) => {
    const fn = (w.funktionen || []).slice(0, 3).map((f) => `${f.funktion} ${f.defizit}`).join(", ");
    const ton = w.defizit > 0 ? "rot" : w.unsicher > 0 ? "orange" : "ok";
    return {
      key: `${w.isoJahr || ""}-${w.kw}`, tag: `KW ${String(w.kw).padStart(2, "0")}`, klein: w.isoJahr ? String(w.isoJahr) : "",
      wer: `Bedarf ${w.bedarf}`, was: `einsetzbar ${w.kapazitaet}`,
      grund: w.defizit > 0 ? `${w.defizit} Personentage fehlen${fn ? `: ${fn}` : ""}` : w.unsicher > 0 ? `gedeckt, ${w.unsicher} Personentage unsicher (Verfügbarkeit offen)` : "gedeckt",
      warum: [
        "Bedarf: die Schichten des Plans je Funktion, in Personentagen.",
        "Einsetzbar: wer an dem Tag weder abwesend noch in Schulung ist, gültige Nachweise hat und verfügbar ist.",
        ...(w.unsicher ? ["Unsicher: Verfügbarkeit nicht erklärt oder nicht gelesen — nicht mitgezählt."] : []),
        ...(fehlend.length ? [`Nicht gelesen: ${fehlend.join(", ")}.`] : []),
      ],
      ton, _w: w,
    };
  });
  const erste = zeilen.find((z) => z.ton === "rot");
  return {
    titel: offen.length ? `${plural(offen.length, "Woche", "Wochen")} nicht gedeckt — ${fehlt} Personentage fehlen` : `Die nächsten ${plural(wochen.length, "Woche ist", "Wochen sind")} gedeckt`,
    sub: `Bedarf aus dem Plan gegen die einsetzbaren Personen, Woche für Woche.${fehlend.length ? ` Nicht gelesen: ${fehlend.join(", ")} — die Abdeckung ist teilweise gemessen.` : ""}`,
    zahlen: [
      { n: fehlt, text: "Tage fehlen", ton: fehlt ? "rot" : "ok" },
      { n: `${offen.length}/${wochen.length}`, text: "Wochen offen", ton: offen.length ? "orange" : "ok" },
      { n: unsicher, text: "unsicher", ton: unsicher ? "orange" : "ok" },
    ],
    zeilen: zeilen.sort((a, b) => ORDNUNG[a.ton] - ORDNUNG[b.ton]).map(({ _w, ...z }) => z),
    listeLabel: "Wochen nach Abdeckung",
    ruhig: !offen.length && !unsicher,
    ruhigText: `Die nächsten ${plural(wochen.length, "Woche ist", "Wochen sind")} gedeckt`,
    ruhigSub: `Bedarf aus dem Plan gegen die einsetzbaren Personen.${fehlend.length ? ` Nicht gelesen: ${fehlend.join(", ")}.` : ""}`,
    aktion: erste && typeof oeffnen === "function" ? { text: `${erste.tag} im Plan öffnen`, anker: "zwilling.plan-abdeckung-oeffnen", los: () => oeffnen(erste._w) } : null,
  };
}

// ------------------------------------------------------------------------------------------------
//  1b) plan et cockpit — les Ausfälle de la semaine, pour « Ersatz nach Wirkung gereiht »
// ------------------------------------------------------------------------------------------------
/**
 * Les cases du plan dont la personne a une absence accordée le jour de la Schicht (la définition du fait « Ausfall »,
 * zwillingZustand/ausfall.js) : [{ zelle: { tag, block, tagnr, pi }, datum, baustelle, funktion }]. Jamais un nom,
 * un motif ni un type d'absence. Le classement des remplaçants est celui du SERVEUR (ersatzNachWirkung.js, HF3) :
 * rien n'est recalculé ici. `abwesend(ma, iso)` : la porte du plan (abwesenheitAm), injectée.
 */
export function ausfallZellen(week, abwesend, { ab = "", max = 3 } = {}) {
  if (!week || !Array.isArray(week.blocks) || typeof abwesend !== "function") return [];
  const out = [];
  week.blocks.forEach((b, block) => (b && Array.isArray(b.pers) ? b.pers : []).forEach((p, pi) => ((p && Array.isArray(p.perDay)) ? p.perDay : []).forEach((c, tagnr) => {
    const name = txt(c && (c.abgerechnet || c.gemeldet));
    if (!name || tagnr > 6) return;
    const datum = isoAus(week, tagnr);
    if (!datum || (ab && datum < ab)) return;
    let weg = null;
    try { weg = abwesend({ name, id: txt(c.maId) || undefined }, datum); } catch { weg = null; }
    if (!weg) return;
    out.push({ zelle: { tag: week.tag, block, tagnr, pi }, datum, baustelle: txt(b.titles && b.titles[tagnr]) || txt(b.title), funktion: txt(c.funktion) });
  })));
  return out.sort((x, y) => x.datum.localeCompare(y.datum)).slice(0, max);
}

/** Le Befund des Ausfälle (en tête des panneaux du serveur, dans le même ordre) ; aucun → rien à dire. */
export function ausfallBefund({ zellen = [] } = {}) {
  const n = zellen.length;
  return {
    titel: `${plural(n, "Ausfall", "Ausfälle")} im Plan — Ersatz nach Wirkung gereiht`,
    sub: "Eine genehmigte Abwesenheit trifft eine geplante Schicht. Die Vorschläge darunter rechnet der Server (Wochenlast, niemand, der an dem Tag schon eingeplant ist); eingesetzt wird im Wochenplan.",
    ruhig: !n, ruhigText: "Kein Ausfall in dieser Woche", ruhigSub: "Keine genehmigte Abwesenheit trifft eine geplante Schicht.",
    zahlen: [], listeLabel: "Ausfälle",
    zeilen: zellen.map((z, i) => ({ key: `${z.zelle.block}:${z.zelle.tagnr}:${z.zelle.pi}`, tag: `${i + 1}. ${wochentag(z.datum)} ${kurz(z.datum)}`, klein: z.funktion, wer: z.baustelle || "Baustelle", was: "", grund: "Schicht ohne Person — Vorschläge unten", ton: "orange" })),
  };
}

// ------------------------------------------------------------------------------------------------
//  2) antr — Tausch : Qualifikation, Einweisung, Wirkung ; Vorschuss : der Weg zum richtigen Profil
// ------------------------------------------------------------------------------------------------
/** La place de la Schicht d'un Tausch dans le plan lu : { week, zelle, tagZusatz, datum, baustelle } ou null. */
export function tauschSchicht(ref, weeks = []) {
  const r = ref && typeof ref === "object" ? ref : null;
  if (!r) return null;
  const week = (Array.isArray(weeks) ? weeks : []).find((w) => w && w.tag === r.weekTag) || null;
  const b = week && Array.isArray(week.blocks) ? week.blocks[r.block] : null;
  const zelle = b && b.pers && b.pers[r.pi] && b.pers[r.pi].perDay ? b.pers[r.pi].perDay[r.tag] || null : null;
  const tag = b && b.days ? b.days[r.tag] || null : null;
  const baustelle = txt(r.baustelle) || txt(b && b.titles && b.titles[r.tag]) || txt(b && b.title);
  return { week, zelle, tagZusatz: tag ? tag.z || null : null, datum: txt(r.datum).slice(0, 10) || null, baustelle, uhrzeit: txt(r.uhrzeit) || txt(tag && tag.uhrzeit) };
}

/** 24.12.2026 — les Schichten d'une semaine, une fois par calcul : 70 Tausch ouverts dépliaient 70 fois chaque semaine lue, et la page Anträge se
 *  figeait. Oublié dès que ce calcul rend la main : une clé, l'heure ou le plan changés ensuite se lisent toujours. */
let LAUF = null;
function einmalJeLauf(w) {
  if (!w || typeof w !== "object") return [];
  if (!LAUF) { LAUF = new Map(); queueMicrotask(() => { LAUF = null; }); }
  let l = LAUF.get(w); if (!l) { try { l = weekEinsaetze(w); } catch { l = []; } LAUF.set(w, l); }
  return l;
}

/** Combien de Schichten la personne a déjà tenues sur ce chantier, avant `datum` (plan lu). */
export function fruehereSchichten(weeks = [], { maId = "", name = "", baustelle = "", datum = "" } = {}) {
  if (!baustelle || !datum) return 0;
  let n = 0;
  for (const w of Array.isArray(weeks) ? weeks : []) {
    for (const e of einmalJeLauf(w)) {
      if (!e || txt(e.baustelle) !== baustelle) continue;
      const iso = txt(e.datumIso) || isoAus(w, e.tag);
      if (!iso || iso >= datum) continue;
      const wer = (maId && txt(e.maId) === maId) || (name && gleicherName(e.name, name));
      if (wer) n++;
    }
  }
  return n;
}
function isoAus(w, tag) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(txt(w && w.monday));
  if (!m) return "";
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  d.setUTCDate(d.getUTCDate() + (Number(tag) || 0));
  return d.toISOString().slice(0, 10);
}

const profilListe = (liste) => liste.map((p) => DROLE_LABEL[p] || p).join(", ");

/**
 * @param antraege   les demandes Tausch/Vorschuss visibles par ce profil (antraegeFuer)
 * @param weeks      le plan lu ; mitarbeiter : Stammdaten
 * @param funktionenVon (ma) → les fonctions de la personne ([] = non renseignées)
 * @param pruefe     (maId, funktion, datumIso) → { planbar, gruende } — la porte des Nachweise (maPlanbar), ou null
 * @param welt       le monde de la file (facultatif, pour la Wirkung) ; drole : le profil qui regarde
 */
export function antrBefund({ antraege = [], weeks = [], mitarbeiter = [], funktionenVon = null, pruefe = null, welt = null, drole = "" } = {}) {
  const ma = (id) => (Array.isArray(mitarbeiter) ? mitarbeiter : []).find((m) => m && m.id === id) || null;
  const offen = (Array.isArray(antraege) ? antraege : []).filter((a) => a && antragWartetAufEntscheidung(a.status));
  const tausch = offen.filter((a) => a.typ === "tausch");
  const vorschuss = offen.filter((a) => a.typ === "vorschuss");
  let hindernis = 0;
  const zeilen = [];
  for (const a of tausch) {
    const s = tauschSchicht(a.schichtRef, weeks);
    const von = txt(a.name) || txt(ma(a.mitarbeiterId) && ma(a.mitarbeiterId).name) || "Antragsteller";
    const ziel = a.zielMitarbeiterId ? ma(a.zielMitarbeiterId) : null;
    const zielName = ziel ? txt(ziel.name) : "";
    const funktion = txt(s && s.zelle && s.zelle.funktion);
    const warum = [];
    let ton = "ok", grund = "";
    const setze = (t, g) => { if (ORDNUNG[t] < ORDNUNG[ton]) { ton = t; grund = g; } else if (!grund && t === ton) grund = g; };
    // ① QUALIFIKATION
    if (!s || !s.zelle) { setze("info", "Schicht nicht im gelesenen Plan — nicht prüfbar"); warum.push("Qualifikation: die Schicht steht nicht im gelesenen Plan — bitte die Woche im Wochenplan öffnen."); }
    else if (!ziel) { setze("info", "Noch kein Kollege benannt — Qualifikation offen"); warum.push("Qualifikation: kein Kollege benannt — nicht prüfbar."); }
    else if (!funktion) { setze("orange", "Schicht ohne Funktion — Qualifikation nicht prüfbar"); warum.push("Qualifikation: die Schicht trägt keine Funktion."); }
    else {
      const eigene = typeof funktionenVon === "function" ? (funktionenVon(ziel) || []) : [];
      if (!eigene.length) { setze("orange", `Funktionen von ${zielName} nicht hinterlegt`); warum.push(`Qualifikation: für ${zielName} sind keine Funktionen hinterlegt — nicht gemessen.`); }
      else if (!eigene.map(funktionsSchluessel).includes(funktionsSchluessel(funktion))) { setze("rot", `${zielName} hat die Funktion ${funktion} nicht`); warum.push(`Qualifikation: ${funktion} fehlt in den Funktionen von ${zielName} (${eigene.join(", ")}).`); }
      else warum.push(`Qualifikation: ${zielName} führt die Funktion ${funktion}.`);
      if (typeof pruefe === "function" && s.datum) {
        let u = null;
        try { u = pruefe(ziel.id, funktion, s.datum); } catch { u = null; }
        if (!u) warum.push("Nachweise: nicht gemessen.");
        else if (u.planbar === false) {
          const g = (u.gruende || []).map((x) => `${x.typName || "Nachweis"} ${x.fehlt ? "fehlt" : x.ablaufAm ? `abgelaufen ${anzeigeTag(String(x.ablaufAm).slice(0, 10))}` : "nicht geprüft"}`);
          setze("rot", `Nachweis am ${kurz(s.datum)}: ${g[0] || "gesperrt"}`); warum.push(`Nachweise am Tag der Schicht: ${g.join(", ") || "gesperrt"}.`);
        } else warum.push("Nachweise am Tag der Schicht: gültig.");
      } else warum.push("Nachweise: nicht gemessen.");
    }
    // ② EINWEISUNG
    if (s && s.zelle && ziel) {
      const z = zusatzZusammenfassen(s.tagZusatz);
      const vorher = fruehereSchichten(weeks, { maId: ziel.id, name: zielName, baustelle: s.baustelle, datum: s.datum || "" });
      if (z.einweisungOffen) { setze("rot", "Einweisung vor Ort noch offen"); warum.push("Einweisung: für diesen Tag ist eine Einweisung Pflicht und noch nicht erfolgt."); }
      else if (!vorher) { setze("orange", `${zielName} war laut Plan noch nie auf dieser Baustelle — Einweisung prüfen`); warum.push("Einweisung: laut gelesenem Plan die erste Schicht auf dieser Baustelle."); }
      else warum.push(`Einweisung: ${plural(vorher, "Schicht", "Schichten")} auf dieser Baustelle im Plan${z.einweisung ? ` · Stand ${z.einweisung}` : ""}.`);
    }
    // ③ WIRKUNG
    let imp = null;
    try { imp = tauschImpakt({ antrag: a, welt, faelle: [] }); } catch { imp = null; }
    if (imp) {
      const genehmigt = (imp.optionen || []).find((o) => o.key === "genehmigt");
      const wer = genehmigt && genehmigt.betroffen && genehmigt.betroffen.length ? genehmigt.betroffen.map((b) => `${b.label}: ${b.was}`).join("; ") : "";
      warum.push(`Wirkung: ${imp.stunden != null ? `${fmtH(imp.stunden)} Std. wechseln den Träger` : "Stunden nicht im Plan"}${imp.schliesst && imp.schliesst.length ? ` · schließt ${plural(imp.schliesst.length, "Fall", "Fälle")}` : ""}${imp.oeffnet && imp.oeffnet.length ? ` · öffnet ${plural(imp.oeffnet.length, "Fall", "Fälle")}` : ""}${wer ? ` · danach ${wer}` : ""}.`);
    } else warum.push("Wirkung: nicht gemessen.");
    if (ton === "rot") hindernis++;
    if (!grund) grund = "Qualifikation, Einweisung und Nachweise passen";
    zeilen.push({ key: a.id || `${von}|${s && s.datum}`, tag: s && s.datum ? `${wochentag(s.datum)} ${kurz(s.datum)}` : "Tausch", klein: funktion || "Tausch",
      wer: `${von} → ${zielName || "offen"}`, was: (s && s.baustelle) || "", grund, warum, ton });
  }
  const entscheider = antragEntscheider("vorschuss");
  const selbst = kannBearbeiten(drole, "vorschuss");
  for (const a of vorschuss) {
    const von = txt(a.name) || txt(ma(a.mitarbeiterId) && ma(a.mitarbeiterId).name) || "Antragsteller";
    zeilen.push({ key: a.id || `v|${von}`, tag: "Vorschuss", klein: kurz(a.createdAt) || "", wer: von, was: "",
      grund: selbst ? "Entscheidung liegt bei deinem Profil" : `Liegt bei: ${profilListe(entscheider) || "nicht eingestellt"}`,
      warum: [`Entscheiden dürfen laut Rechte-Schirm: ${profilListe(entscheider) || "kein Profil eingestellt"}.`, "Betrag und Abrechnung bleiben in der Lohnbuchhaltung — hier steht nur der Weg."],
      ton: selbst ? "info" : "orange" });
  }
  zeilen.sort((x, y) => ORDNUNG[x.ton] - ORDNUNG[y.ton]);
  const leer = !tausch.length && !vorschuss.length;
  return {
    titel: tausch.length ? `${plural(tausch.length, "Tauschantrag wartet", "Tauschanträge warten")} auf die Entscheidung${hindernis ? ` — ${hindernis} mit Hindernis` : " — Qualifikation und Einweisung geprüft"}` : `${plural(vorschuss.length, "Vorschuss wartet", "Vorschüsse warten")} auf das richtige Profil`,
    sub: "Vor der Entscheidung: kann der Kollege die Funktion, ist er auf der Baustelle eingewiesen, was bewirkt der Tausch. Ein Vorschuss zeigt nur, welches Profil entscheidet — nie einen Betrag.",
    ruhig: leer,
    ruhigText: "Kein Tausch und kein Vorschuss wartet auf eine Entscheidung",
    zahlen: [
      { n: tausch.length, text: "Tausch offen", ton: tausch.length ? "orange" : "ok" },
      { n: hindernis, text: "mit Hindernis", ton: hindernis ? "rot" : "ok" },
      { n: vorschuss.length, text: "Vorschuss offen", ton: vorschuss.length ? "info" : "ok" },
    ],
    zeilen,
    listeLabel: "Anträge vor der Entscheidung",
  };
}

// ------------------------------------------------------------------------------------------------
//  3) bilanz — « Was diese Woche verhindert wurde, in Stunden. »
// ------------------------------------------------------------------------------------------------
/** La Schicht d'un fait de la file : l'id est `<regel>:<sid>` ; « gesamt » ou vide = pas de Schicht. */
export function sidAusFall(e) {
  const id = txt(e && e.id), regel = txt(e && e.regel);
  const rest = regel && id.startsWith(`${regel}:`) ? id.slice(regel.length + 1) : id.includes(":") ? id.slice(id.indexOf(":") + 1) : "";
  return rest && rest !== "gesamt" ? rest : null;
}

/** Le geste (instant ISO) est-il AVANT le début de la Schicht (`iso` jour, `von` « HH:MM ») ? null : non mesurable. */
export function vorDerSchicht(zeit, iso, von = "") {
  const tag = berlinTag(zeit);
  if (!tag || !iso) return null;
  if (tag !== iso) return tag < iso;
  const uhr = berlinUhr(zeit);
  return /^\d{2}:\d{2}$/.test(txt(von)) && uhr ? uhr < txt(von) : null;
}

/**
 * @param bilanz     bilanzDerWoche(...) de la semaine en cours (ou null : non lu)
 * @param einsaetze  wochenMessen(weeks).einsaetze : [{ sid, iso, stunden, baustelle, e }]
 */
export function verhindertBefund({ bilanz = null, einsaetze = [], recht = true, fotos = null, verlaufLaedt = false } = {}) {
  const leerB = (text, sub) => ({ titel: text, ruhig: true, ruhigText: text, ruhigSub: sub, zahlen: [], zeilen: [] });
  if (!recht) return leerB("Verhindert: nur für die Profile der Bilanz", "Die Momentaufnahmen der Woche liest nur ein Profil mit dem Recht „Wily-Bilanz“.");
  if (fotos !== null && (!bilanz || !bilanz.zeitraum)) return leerB("Verhindert: noch kein Vergleich für diese Woche", `Gelesen: ${fotos ? `${fotos} gespeicherte ${fotos === 1 ? "Woche" : "Wochen"}, diese ist noch nicht dabei` : "noch keine Woche gespeichert"}. Verglichen wird, sobald der Stand der Warteschlange für diese Woche gespeichert ist.`);   // N6 24.12 : gelesen und leer
  if (verlaufLaedt) return leerB("Verhindert: wird gelesen …", "Der Verlauf dieser Woche wird gelesen.");
  if (!bilanz || bilanz.stand === "nicht_gelesen" || !bilanz.zeitraum) return leerB("Verhindert: nicht gemessen", "Für diese Woche liegt keine Momentaufnahme der Warteschlange vor — ohne sie ist nichts als verhindert belegbar.");
  const a = bilanz.angenommen || { gelesen: false, liste: [] };
  if (!a.gelesen) return leerB("Verhindert: nicht gemessen", "Der Verlauf wurde nicht gelesen — ohne Geste ist nichts als verhindert belegbar.");
  const jeSid = new Map();
  for (const x of Array.isArray(einsaetze) ? einsaetze : []) if (x && x.sid && !jeSid.has(String(x.sid))) jeSid.set(String(x.sid), x);
  const gezaehlt = new Set();
  let stunden = 0, verhindert = 0, spaet = 0, ohne = 0;
  const zeilen = [];
  for (const f of a.liste || []) {
    const sid = sidAusFall(f);
    const s = sid ? jeSid.get(sid) : null;
    const basis = { key: f.id, wer: f.text || f.regel || f.id, warum: [`Geste: ${[f.aktion, f.wer, f.zeit ? `${kurz(berlinTag(f.zeit))} ${berlinUhr(f.zeit)}` : ""].filter(Boolean).join(" · ")} (Verlauf).`] };
    if (!s) {
      ohne++;
      zeilen.push({ ...basis, tag: "ohne Schicht", klein: "", was: "", grund: sid ? "Schicht nicht im gelesenen Plan — keine Stunden" : "Fall ohne Schicht — in Fällen gezählt, nicht in Stunden", ton: "info", _h: 0 });
      continue;
    }
    const vor = vorDerSchicht(f.zeit, s.iso, s.e && s.e.von);
    const kopf = { tag: `${wochentag(s.iso)} ${kurz(s.iso)}`, klein: s.e && s.e.von ? s.e.von : "", was: s.baustelle && s.baustelle !== "—" ? s.baustelle : "" };
    if (vor === true) {
      verhindert++;
      const neu = !gezaehlt.has(sid);
      if (neu) { gezaehlt.add(sid); stunden += s.stunden || 0; }
      zeilen.push({ ...basis, ...kopf, grund: neu ? `${fmtH(s.stunden)} Std. gehalten — vor der Schicht gelöst` : "vor der Schicht gelöst (Stunden schon gezählt)", ton: "ok", _h: neu ? s.stunden : 0,
        warum: [...basis.warum, `Schicht am ${kurz(s.iso)}${s.e && s.e.von ? ` ab ${s.e.von}` : ""}: ${fmtH(s.stunden)} Std. laut Plan.`] });
    } else {
      spaet++;
      zeilen.push({ ...basis, ...kopf, grund: vor === false ? "erst nach Schichtbeginn gelöst — nicht verhindert" : "Zeitpunkt der Schicht unbekannt — nicht gezählt", ton: vor === false ? "orange" : "info", _h: 0 });
    }
  }
  const verschwunden = bilanz.verschwunden && bilanz.verschwunden.gelesen ? bilanz.verschwunden.liste.length : null;
  const RANG = { ok: 0, orange: 1, info: 2 };
  zeilen.sort((x, y) => (RANG[x.ton] - RANG[y.ton]) || (y._h - x._h));
  const zr = bilanz.zeitraum.von === bilanz.zeitraum.bis ? kurz(bilanz.zeitraum.bis) : `${kurz(bilanz.zeitraum.von)}–${kurz(bilanz.zeitraum.bis)}`;
  return {
    titel: verhindert ? `${fmtH(stunden)} Stunden verhindert — ${plural(verhindert, "Fall", "Fälle")} vor der Schicht gelöst` : "Diese Woche noch nichts vor seiner Schicht gelöst",
    sub: `${zr}: Verhindert heißt: ein Fall der Warteschlange stand auf der Momentaufnahme, wurde mit einer Geste im Verlauf geschlossen, und zwar vor Beginn seiner Schicht. Die Stunden sind die der Schicht im Plan.${verschwunden ? ` ${plural(verschwunden, "Fall ist", "Fälle sind")} ohne Geste verschwunden — Ursache nicht gemessen, nicht gezählt.` : ""}`,
    ruhig: !zeilen.length,
    ruhigText: "Diese Woche wurde noch nichts vor seiner Schicht gelöst",
    ruhigSub: `Momentaufnahme: ${zr}${verschwunden ? ` ${plural(verschwunden, "Fall", "Fälle")} ohne Geste verschwunden — Ursache nicht gemessen.` : ""}`,
    zahlen: [
      { n: `${fmtH(stunden)} Std.`, text: "verhindert", ton: stunden ? "ok" : "info" },
      { n: verhindert, text: "vor Beginn", ton: verhindert ? "ok" : "info" },
      { n: spaet + ohne, text: "ohne Stunden", ton: spaet ? "orange" : "info" },
    ],
    zeilen: zeilen.map(({ _h, ...z }) => z),
    listeLabel: "Geschlossene Fälle der Woche",
  };
}
