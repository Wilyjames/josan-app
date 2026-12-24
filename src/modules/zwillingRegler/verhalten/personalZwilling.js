// ============================================================
//  Z1 · F5b (13.12.2026) — PERSONAL (concept ch. 6, groupe « personal ») : Bestätigungen, Urlaubsverwaltung,
//  Stammdaten, Dokumente, Schulungen, PSA, Vorsorge. Clé zwilling:modul_verhalten_1213. Logique PURE, aucune écriture.
//
//  UNE RÈGLE PARAMÉTRÉE pour les Nachweise contre le plan futur (`nachweisBefund`, art = dokumente | psa | medizinisch
//  | stamm) : chaque Schicht planifiée d'une personne est jugée par LA porte de la planification, `maPlanbar`
//  (verwaltung/logic.js), À LA DATE DE LA SCHICHT et pour SA fonction — rien n'est recalculé ici. Un papier qui ne tient
//  pas jusqu'à ce jour-là (périmé, expirant avant, manquant sous la règle stricte, non contrôlé) se dit avant la Schicht.
//   · dokumente   : toutes les catégories sauf « medizinisch » (son écran à lui) ;
//   · psa         : la catégorie « psa_quittung » (la PSA remise et quittancée) + l'état du stock (psaUnterMindest) ;
//   · medizinisch : la catégorie « medizinisch », dite SANS le nom du type ni rien de médical : « Vorsorge fällig am … » ;
//   · stamm       : comme dokumente, plus l'Aufnahme des entrées (onboardingListe) et les Schichten d'un départ.
//  Les Unterweisungen (`unterweisungBefund`) : la fin de validité de ce qui est ENREGISTRÉ contre la date de la Schicht ;
//  aucun catalogue des Unterweisungen exigées n'existe (lib/pflichten/registre.js le dit) — le manque d'un thème
//  n'est pas mesuré, et le panneau le dit.
//  Bestätigungen (`bestaetigungBefund`) : l'image du risque de verhalten/bestaetigungRisiko.js (risikoBild), relue telle quelle.
//  Urlaub (`urlaubBefund`) : pour chaque Antrag en attente, les Schichten et heures du plan dans la période, les
//  remplaçants possibles (même fonction, libres au plan, sans Urlaub accordé) et les options.
//  Aucune donnée de santé, aucun montant ; les noms sont ceux des fiches de l'app.
// ============================================================
import { maPlanbar, funktionsSchluessel, funktionenVon, psaUnterMindest, PRUEF_LABEL } from "../../verwaltung/logic.js";
import { antragWartetAufEntscheidung } from "../../antraege/logic.js";
import { austrittSchichten } from "../../einsatzsteuerung/logic.js";
import { giltFuer, pflichtThemen, pflichtWort, themaKey } from "../../verwaltung/schulungPflicht1224.js"; import { onboardingListe } from "../../stammdaten/onboardingCheckliste.js";
import { namensSchluessel } from "../../../lib/format.js"; import { anzeigeTag } from "../../../lib/dates.js";

export const PLAN_HORIZONT = 42;       // six semaines de plan devant soi
const TAGE = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
const iso10 = (t) => String(t || "").slice(0, 10);
const gueltigIso = (t) => /^\d{4}-\d{2}-\d{2}$/.test(iso10(t));
const plus = (t, n) => { const d = new Date(`${iso10(t)}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
export const kurz = (t) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(t || "")); return m ? `${m[3]}.${m[2]}.` : ""; };
export const tagKurz = (t) => { if (!gueltigIso(t)) return ""; const d = new Date(`${iso10(t)}T12:00:00Z`); return `${TAGE[d.getUTCDay()]} ${kurz(t)}`; };
const n1 = (n, ein, mehr) => `${n} ${n === 1 ? ein : mehr}`;
const personKey = (s) => (s && s.maId ? `id:${s.maId}` : `n:${namensSchluessel((s && s.name) || "")}`);
const zahlDe = (n) => (Math.round(n * 10) / 10).toLocaleString("de-DE");

/** Les Schichten futures (aujourd'hui compris) dans l'horizon, triées. `schichten` : [{ maId, name, datum, funktion, … }]. */
export function kuenftige(schichten = [], heute = "", horizont = PLAN_HORIZONT) {
  if (!gueltigIso(heute)) return [];
  const ende = plus(heute, horizont);
  return (Array.isArray(schichten) ? schichten : [])
    .filter((s) => s && gueltigIso(s.datum) && s.datum >= heute && s.datum <= ende)
    .sort((a, b) => (a.datum < b.datum ? -1 : a.datum > b.datum ? 1 : 0));
}

/** La durée d'une Schicht en heures (von/bis « HH:MM », nuit comprise) ; null si inconnue. */
export function schichtStunden(s) {
  const m1 = /^(\d{1,2})[:.](\d{2})/.exec(String((s && s.von) || "")), m2 = /^(\d{1,2})[:.](\d{2})/.exec(String((s && s.bis) || ""));
  if (!m1 || !m2) return null;
  const a = +m1[1] * 60 + +m1[2], b = +m2[1] * 60 + +m2[2];
  const d = (b - a + 1440) % 1440;
  return d ? d / 60 : null;
}

// ------------------------------------------------------------
//  ① NACHWEISE CONTRE LE PLAN FUTUR — la règle paramétrée
// ------------------------------------------------------------
const ART = Object.freeze({
  dokumente: { passt: (k) => k !== "medizinisch", ueber: "Nachweise" },
  stamm: { passt: (k) => k !== "medizinisch", ueber: "Nachweise" },
  psa: { passt: (k) => k === "psa_quittung", ueber: "PSA-Quittungen" },
  medizinisch: { passt: (k) => k === "medizinisch", ueber: "Vorsorge" },
});

/** Les lignes « Nachweis gegen Plan » : une par personne et par papier, avec la première Schicht touchée. */
export function nachweisZeilen({ art = "dokumente", mitarbeiter = [], maDokumente = [], dokumentTypen = [], maFunktionen = {}, einstellungen = null, schichten = [], heute = "", horizont = PLAN_HORIZONT } = {}) {
  const regel = ART[art] || ART.dokumente;
  const med = art === "medizinisch";
  const typById = new Map((dokumentTypen || []).map((t) => [t && t.id, t]));
  const maById = new Map((mitarbeiter || []).filter(Boolean).map((m) => [m.id, m]));
  const maByName = new Map((mitarbeiter || []).filter(Boolean).map((m) => [namensSchluessel(m.name || ""), m]));
  const doksVon = new Map();
  for (const d of maDokumente || []) { if (!d || d.deletedAt) continue; if (!doksVon.has(d.mitarbeiterId)) doksVon.set(d.mitarbeiterId, []); doksVon.get(d.mitarbeiterId).push(d); }
  const gruppen = new Map();
  const urteil = new Map();
  for (const s of kuenftige(schichten, heute, horizont)) {
    const m = (s.maId && maById.get(s.maId)) || maByName.get(namensSchluessel(s.name || ""));
    if (!m || !m.id) continue;
    const fn = [s.funktion, s.zweitfunktion].filter(Boolean);
    const uk = `${m.id}|${fn.join("+")}|${s.datum}`;
    if (!urteil.has(uk)) urteil.set(uk, maPlanbar(doksVon.get(m.id) || [], dokumentTypen, fn.length ? fn : funktionenVon(m, maFunktionen).slice(0, 1), new Date(`${s.datum}T12:00:00`), einstellungen, { maId: m.id }));
    const p = urteil.get(uk);
    for (const g of (p && p.gruende) || []) {
      const t = typById.get(g.typId);
      if (!regel.passt(t ? t.kategorie : (g.kategorie || ""))) continue;
      const k = `${m.id}|${g.typId || g.typName}`;
      if (!gruppen.has(k)) gruppen.set(k, { m, g, typ: t, erste: s, schichten: [] });
      gruppen.get(k).schichten.push(s);
    }
  }
  const zeilen = [];
  for (const [k, x] of gruppen) {
    const { g, erste } = x;
    const sch = `Schicht ${tagKurz(erste.datum)}`;
    let grund, ton, art2;
    if (g.fehlt) { art2 = "fehlt"; ton = "rot"; grund = med ? `Vorsorge nicht hinterlegt — ${sch}` : `fehlt — ${sch}`; }
    else if (g.ablaufAm) {
      art2 = "ablauf"; ton = "rot";
      const vorbei = iso10(g.ablaufAm) < heute;
      grund = med ? `Vorsorge fällig ${vorbei ? "seit" : "am"} ${anzeigeTag(iso10(g.ablaufAm))} — ${sch}` : `${vorbei ? "abgelaufen seit" : "läuft ab am"} ${anzeigeTag(iso10(g.ablaufAm))} — ${sch}`;
    } else { art2 = "pruef"; ton = "orange"; grund = med ? `Vorsorge-Nachweis nicht kontrolliert — ${sch}` : `${PRUEF_LABEL[g.pruef] || "nicht kontrolliert"} — ${sch}`; }
    zeilen.push({
      key: med ? `nw|${x.m.id}|vorsorge|${zeilen.length}` : `nw|${k}`, tag: tagKurz(erste.datum), klein: n1(x.schichten.length, "Schicht", "Schichten"),
      wer: x.m.name || "Person", was: med ? "Vorsorge" : (g.typName || (x.typ && x.typ.name) || "Nachweis"),
      grund, ton, art: art2, maId: x.m.id, datum: erste.datum, anzahl: x.schichten.length, typId: med ? "" : (g.typId || ""), ablaufAm: g.ablaufAm || "", betroffen: x.schichten, verdeckt: !med && (!x.typ || !!x.typ.maskiert || !String(x.typ.kategorie || "").trim()),   // A3 23.12 : für personalLage.js, nicht gezeichnet
      warum: [
        "Geprüft wie bei der Einplanung, zum Tag der Schicht und für ihre Funktion.",
        `${erste.funktion ? `Funktion ${erste.funktion}` : "Ohne Funktion im Plan"}${erste.baustelle ? ` · ${erste.baustelle}` : ""}`,
        x.schichten.length > 1 ? `Danach ${n1(x.schichten.length - 1, "weitere Schicht", "weitere Schichten")} bis ${kurz(x.schichten[x.schichten.length - 1].datum)}` : "",
      ].filter(Boolean),
    });
  }
  return zeilen.sort((a, b) => (a.ton === b.ton ? 0 : a.ton === "rot" ? -1 : 1) || (a.datum < b.datum ? -1 : a.datum > b.datum ? 1 : 0));
}

const TITEL = Object.freeze({
  dokumente: { ja: (n) => `${n1(n, "Schicht hängt", "Schichten hängen")} an Nachweisen, die bis dahin nicht gelten`, nein: "Jeder Nachweis gilt bis zu den geplanten Schichten" },
  stamm: { ja: (n) => `${n1(n, "Schicht hängt", "Schichten hängen")} an Nachweisen, die bis dahin nicht gelten`, nein: "Jeder Nachweis gilt bis zu den geplanten Schichten" },
  psa: { ja: (n) => `${n1(n, "Schicht ohne", "Schichten ohne")} gültige PSA-Quittung`, nein: "Jede geplante Schicht hat ihre PSA-Quittung" },
  medizinisch: { ja: (n) => `Vorsorge vor ${n1(n, "geplanter Schicht", "geplanten Schichten")} fällig`, nein: "Keine Schicht durch fehlende Vorsorge gesperrt" },
});

/** Le Befund des Nachweise contre le plan. `oeffnen(maId)` : la porte de l'écran pour ouvrir la personne (facultatif). */
export function nachweisBefund(daten = {}) {
  const art = ART[daten.art] ? daten.art : "dokumente";
  const zeilen = nachweisZeilen({ ...daten, art });
  const gefaehrdet = zeilen.filter((z) => z.ton === "rot").reduce((s, z) => s + z.anzahl, 0);
  const personen = new Set(zeilen.map((z) => z.maId)).size;
  const pruef = zeilen.filter((z) => z.art === "pruef").length;
  const t = TITEL[art];
  const oeffnen = daten.oeffnen;
  return {
    titel: zeilen.length ? t.ja(gefaehrdet || zeilen.reduce((s, z) => s + z.anzahl, 0)) : t.nein,
    ruhig: !zeilen.length,
    ruhigText: `${t.nein} (${PLAN_HORIZONT} Tage)`,
    sub: art === "medizinisch"
      ? "Fälligkeit gegen den Tag der Schicht. Keine Gesundheitsangaben: nur Datum und Schicht."
      : "Jeder Nachweis gegen den Tag seiner Schicht und deren Funktion — dieselbe Prüfung wie bei der Einplanung.",
    zahlen: [
      { n: gefaehrdet, text: "Schichten gefährdet", ton: gefaehrdet ? "rot" : "ok" },
      { n: personen, text: personen === 1 ? "Person betroffen" : "Personen betroffen", ton: personen ? "orange" : "ok" },
      { n: pruef, text: "Kontrolle offen", ton: pruef ? "orange" : "ok" },
    ],
    zeilen,
    listeLabel: art === "medizinisch" ? "Vorsorge vor der Schicht" : "Nachweise gegen den Plan",
    aktion: zeilen[0] && typeof oeffnen === "function" ? { text: `${zeilen[0].wer} öffnen`, anker: "zwilling.personal-oeffnen", los: () => oeffnen(zeilen[0].maId) } : null,
  };
}

// ------------------------------------------------------------
//  ② PSA : les quittances contre le plan + le stock sous le minimum
// ------------------------------------------------------------
export function psaBefund(daten = {}) {
  const nw = nachweisZeilen({ ...daten, art: "psa" });
  const heute = daten.heute || "";
  const im14 = new Set(kuenftige(daten.schichten, heute, 14).map(personKey)).size;
  const offen = (daten.psaBestellungen || []).filter((b) => b && !b.deletedAt && b.status !== "geliefert");
  const lager = psaUnterMindest((daten.psaArtikel || []).filter((a) => a && !a.deletedAt)).map((a) => {
    const best = offen.filter((b) => (b.artikelId && b.artikelId === a.id) || (!b.artikelId && b.artikelName && namensSchluessel(b.artikelName) === namensSchluessel(a.name || "")));
    return {
      key: `lager|${a.id || a.name}`, tag: "Lager", klein: best.length ? "bestellt" : "nicht bestellt",
      wer: a.name || "Artikel", was: "", ton: best.length ? "orange" : "rot", art: "lager",
      grund: `Bestand ${+a.bestand || 0}, Mindestbestand ${+a.mindest} — ${n1(im14, "Person", "Personen")} im Plan der nächsten 14 Tage`,
      warum: [best.length ? `Offene Bestellung: ${best.map((b) => `${+b.menge || 0} Stück, ${b.status}${b.datum ? ` am ${kurz(b.datum)}` : ""}`).join(" · ")}` : "Keine offene Bestellung für diesen Artikel.", "Die Ausgabe je Person wird nicht erfasst — je Person zählt nur die PSA-Quittung."],
    };
  });
  const zeilen = [...nw.filter((z) => z.ton === "rot"), ...lager.filter((z) => z.ton === "rot"), ...nw.filter((z) => z.ton !== "rot"), ...lager.filter((z) => z.ton !== "rot")];
  const gefaehrdet = nw.filter((z) => z.ton === "rot").reduce((s, z) => s + z.anzahl, 0);
  return {
    titel: gefaehrdet ? `${n1(gefaehrdet, "Schicht ohne", "Schichten ohne")} gültige PSA-Quittung` : lager.length ? `${n1(lager.length, "PSA-Artikel", "PSA-Artikel")} unter dem Mindestbestand vor den nächsten Schichten` : TITEL.psa.nein,
    ruhig: !zeilen.length,
    ruhigText: "Jede geplante Schicht hat ihre PSA-Quittung, kein Artikel liegt unter dem Mindestbestand",
    ruhigSub: "Die Ausgabe je Person wird nicht erfasst; gezählt werden PSA-Quittungen und der Lagerbestand.",
    sub: "PSA-Quittungen gegen den Tag der Schicht, dazu der Lagerbestand. Die Ausgabe je Person wird nicht erfasst.",
    zahlen: [
      { n: gefaehrdet, text: "Schichten gefährdet", ton: gefaehrdet ? "rot" : "ok" },
      { n: lager.length, text: "Artikel unter Mindest", ton: lager.some((z) => z.ton === "rot") ? "rot" : lager.length ? "orange" : "ok" },
      { n: offen.length, text: offen.length === 1 ? "Bestellung offen" : "Bestellungen offen", ton: offen.length ? "orange" : "ok" },
    ],
    zeilen,
    listeLabel: "PSA vor der Schicht",
  };
}

// ------------------------------------------------------------
//  ③ UNTERWEISUNGEN : la validité enregistrée contre la date de la Schicht
// ------------------------------------------------------------
const UW_RANG = { fehlt: 0, ablauf: 1, ohne: 2 };
export function unterweisungBefund({ mitarbeiter = [], schulungen = [], schichten = [], heute = "", horizont = PLAN_HORIZONT } = {}) {
  const maById = new Map((mitarbeiter || []).filter(Boolean).map((m) => [m.id, m]));
  const maByName = new Map((mitarbeiter || []).filter(Boolean).map((m) => [namensSchluessel(m.name || ""), m]));
  const lebend = (schulungen || []).filter((s) => s && !s.deletedAt && String(s.thema || "").trim());
  const jePerson = new Map();
  for (const s of kuenftige(schichten, heute, horizont)) {
    const m = (s.maId && maById.get(s.maId)) || maByName.get(namensSchluessel(s.name || ""));
    if (!m || !m.id) continue;
    if (!jePerson.has(m.id)) jePerson.set(m.id, { m, schichten: [] });
    jePerson.get(m.id).schichten.push(s);
  }
  // N6 24.12 : kein Katalog sagt, was Pflicht ist ; die Akten sagen, was die Kollegen mit derselben Funktion haben. Das wird gelesen und genannt.
  const funktionen = new Map(); for (const { m, schichten: sch } of jePerson.values()) funktionen.set(m.id, new Set(sch.map((s) => String(s.funktion || "").trim()).filter(Boolean)));
  const beiKollegen = (id) => { const f = funktionen.get(id) || new Set(), kollegen = [...funktionen].filter(([k, g]) => k !== id && [...g].some((x) => f.has(x))).map(([k]) => k);
    const themen = new Map(); for (const s of lebend) if (s.mitarbeiterId && kollegen.includes(s.mitarbeiterId)) { const t = String(s.thema).trim(); if (!themen.has(t)) themen.set(t, new Set()); themen.get(t).add(s.mitarbeiterId); }
    const l = [...themen].sort((a, b) => b[1].size - a[1].size).slice(0, 4), wort = [...f].slice(0, 2).join(", ") || "derselben Funktion";
    return l.length ? `Kollegen mit ${wort} haben: ${l.map(([t, w]) => `${t} (${w.size} von ${kollegen.length})`).join(", ")}.` : `Auch bei den Kollegen mit ${wort} ist keine eigene Unterweisung eingetragen.`; };
  const zeilen = [], pflicht = pflichtThemen(lebend);
  let ohne = 0;
  for (const { m, schichten: sch } of jePerson.values()) {
    const eigene = lebend.filter((s) => !s.mitarbeiterId || s.mitarbeiterId === m.id), hat = new Set(eigene.map((s) => themaKey(s.thema)));
    const fehlt = pflicht.filter((p) => !hat.has(p.key)).map((p) => ({ ...p, sch: sch.filter((s) => giltFuer(p, s.funktion)) })).filter((p) => p.sch.length);
    for (const p of fehlt) zeilen.push({ key: `uw|${m.id}|fehlt|${p.key}`, tag: tagKurz(p.sch[0].datum), klein: n1(p.sch.length, "Schicht", "Schichten"), wer: m.name || "Person", was: p.thema, ton: "orange", art: "fehlt", datum: p.sch[0].datum, anzahl: p.sch.length, maId: m.id,
      grund: `Pflicht-Unterweisung fehlt — erste Schicht ${tagKurz(p.sch[0].datum)}`, warum: [`${p.thema} ist Pflicht für ${p.fuer.map((x) => pflichtWort({ pflichtFuer: x })).join(", ")}.`, "Eintragen unter Schulungen. Gesperrt ist die Person dadurch nicht."] });
    if (!eigene.length && fehlt.length) continue;   // der genaue Satz steht schon da
    if (!eigene.length) {
      ohne++;
      zeilen.push({ key: `uw|${m.id}|ohne`, tag: tagKurz(sch[0].datum), klein: n1(sch.length, "Schicht", "Schichten"), wer: m.name || "Person", was: "", ton: "orange", art: "ohne", datum: sch[0].datum, anzahl: 0, maId: m.id,
        grund: `Keine Unterweisung erfasst — erste Schicht ${tagKurz(sch[0].datum)}`,
        warum: ["Für diese Person ist weder eine eigene noch eine Gruppenunterweisung eingetragen.", beiKollegen(m.id)] });
      continue;
    }
    const jeThema = new Map();
    for (const s of eigene) {
      const k = String(s.thema).trim().toLowerCase();
      const a = s.ablaufAm ? iso10(s.ablaufAm) : "9999-12-31";
      if (!jeThema.has(k) || a > jeThema.get(k).bis) jeThema.set(k, { thema: String(s.thema).trim(), bis: a });
    }
    for (const { thema, bis } of jeThema.values()) {
      if (bis === "9999-12-31") continue;
      const nach = sch.filter((s) => s.datum > bis);
      if (!nach.length) continue;
      zeilen.push({ key: `uw|${m.id}|${thema}`, tag: tagKurz(nach[0].datum), klein: n1(nach.length, "Schicht", "Schichten"), wer: m.name || "Person", was: thema, ton: "orange", art: "ablauf", datum: nach[0].datum, anzahl: nach.length, maId: m.id,
        grund: `${bis < heute ? "abgelaufen seit" : "gilt nur bis"} ${anzeigeTag(iso10(bis))} — Schicht ${tagKurz(nach[0].datum)}`,
        warum: ["Die Unterweisung ist vor dieser Schicht zu erneuern. Gesperrt ist die Person dadurch nicht.", `${nach[0].funktion ? `Funktion ${nach[0].funktion}` : "Ohne Funktion im Plan"}${nach[0].baustelle ? ` · ${nach[0].baustelle}` : ""}`, nach.length > 1 ? `Danach ${n1(nach.length - 1, "weitere Schicht", "weitere Schichten")}` : ""].filter(Boolean) });
    }
  }
  zeilen.sort((a, b) => (UW_RANG[a.art] - UW_RANG[b.art]) || (a.datum < b.datum ? -1 : a.datum > b.datum ? 1 : 0));
  const abl = zeilen.filter((z) => z.art === "ablauf");   // 23.12 : aucune Sperre ne tient à une Unterweisung ; à renouveler, donc orange, jamais rouge
  const gefaehrdet = abl.reduce((s, z) => s + z.anzahl, 0), fehl = zeilen.filter((z) => z.art === "fehlt");
  return {
    titel: fehl.length ? `${n1(fehl.length, "Pflicht-Unterweisung fehlt", "Pflicht-Unterweisungen fehlen")} vor der Schicht` : abl.length ? `${n1(gefaehrdet, "Schicht", "Schichten")} nach dem Ende einer Unterweisung geplant` : ohne ? `${n1(ohne, "Person", "Personen")} im Plan ohne erfasste Unterweisung` : "Jede Unterweisung gilt bis zu den geplanten Schichten",
    ruhig: !zeilen.length,
    ruhigText: `Jede erfasste Unterweisung gilt bis zu den geplanten Schichten (${horizont} Tage)`,
    ruhigSub: pflicht.length ? `Geprüft: jede eingetragene Unterweisung und ${n1(pflicht.length, "Pflicht-Thema", "Pflicht-Themen")}.` : "Geprüft ist jede eingetragene Unterweisung. Noch kein Thema ist als Pflicht markiert (Schulungen, Feld „Pflicht für“).",
    sub: pflicht.length ? `Unterweisungen gegen den Tag der Schicht, dazu ${n1(pflicht.length, "Pflicht-Thema", "Pflicht-Themen")}: ${pflicht.slice(0, 4).map((p) => p.thema).join(", ")}${pflicht.length > 4 ? " …" : ""}.`
      : "Erfasste Unterweisungen gegen den Tag der Schicht. Noch kein Thema ist als Pflicht markiert (Schulungen, Feld „Pflicht für“); darum steht je Person, was Kollegen mit derselben Funktion haben.",
    zahlen: [
      ...(pflicht.length ? [{ n: fehl.length, text: "Pflicht fehlt", ton: fehl.length ? "orange" : "ok" }] : []),
      { n: gefaehrdet, text: "Schichten danach geplant", ton: gefaehrdet ? "orange" : "ok" },
      { n: new Set(abl.map((z) => z.maId)).size, text: new Set(abl.map((z) => z.maId)).size === 1 ? "Person betroffen" : "Personen betroffen", ton: abl.length ? "orange" : "ok" },
      { n: ohne, text: "ohne Eintrag", ton: ohne ? "orange" : "ok" },
    ],
    zeilen,
    listeLabel: "Unterweisungen vor der Schicht",
  };
}

// ------------------------------------------------------------
//  ④ BESTÄTIGUNGEN : l'image du risque (risikoBild) relue
// ------------------------------------------------------------
const RISIKO_TON = Object.freeze({ hoch: "rot", mittel: "orange" });
/** `bild` : la sortie de risikoBild (bestaetigungRisiko.js) ; `monday` : ISO du lundi de la semaine jugée. */
export function bestaetigungBefund({ bild = null, monday = "", oeffnen = null } = {}) {
  if (!bild) return { titel: "Bestätigungen nicht gelesen", ruhig: true, ruhigText: "Die Bestätigungen der Woche sind noch nicht gelesen." };
  const tagVon = (e) => (gueltigIso(monday) && Number.isFinite(+e.tag) ? plus(monday, +e.tag) : "");
  const zeilen = [];
  for (const z of bild.sortiert || []) {
    const r = bild.risikoVon(z);
    if (!r || r.stufe === "niedrig") continue;
    const sch = [...(z.abgelehnt || []), ...(z.offen || []), ...(z.pendeln || []), ...(z.geaendert || [])];
    const erste = sch.map(tagVon).filter(Boolean).sort()[0] || "";
    const haelt = (bild.haeltNicht || []).filter((x) => x.name === z.name).length;
    zeilen.push({ key: `best|${z.maId || z.name}`, tag: erste ? tagKurz(erste) : "", klein: r.stufe === "hoch" ? "Risiko hoch" : "Risiko mittel", wer: z.name, was: haelt ? n1(haelt, "Schicht hält nicht", "Schichten halten nicht") : n1(sch.length, "Schicht offen", "Schichten offen"),
      grund: r.gruende[0] || "", warum: r.gruende.slice(1), ton: RISIKO_TON[r.stufe], maId: z.maId || "" });
  }
  const n = (bild.haeltNicht || []).length;
  const abgelehnt = (bild.haeltNicht || []).filter((x) => x.grund === "abgelehnt").length;
  return {
    titel: n ? `${n1(n, "Schicht hält", "Schichten halten")} bis Montag voraussichtlich nicht` : zeilen.length ? `${n1(zeilen.length, "Bestätigung", "Bestätigungen")} mit Risiko` : "Keine Bestätigung mit erkennbarem Risiko",
    ruhig: !zeilen.length && !n,
    ruhigText: "Keine Bestätigung der kommenden Woche mit erkennbarem Risiko",
    ruhigSub: "Gereiht nach Absage, Frist, Beginn und den Antwortgewohnheiten der letzten 8 Wochen.",
    sub: "Risiko zuerst: Absage, abgelaufene Frist, Beginn in weniger als 3 Tagen und die Antwortgewohnheit der letzten 8 Wochen. Die Antwortzeit nach dem Versand wird hier nicht gemessen.",
    zahlen: [
      { n: bild.zahl ? bild.zahl.hoch : 0, text: "Risiko hoch", ton: bild.zahl && bild.zahl.hoch ? "rot" : "ok" },
      { n: bild.zahl ? bild.zahl.mittel : 0, text: "Risiko mittel", ton: bild.zahl && bild.zahl.mittel ? "orange" : "ok" },
      { n: abgelehnt, text: "Schichten abgelehnt", ton: abgelehnt ? "rot" : "ok" },
    ],
    zeilen,
    listeLabel: "Bestätigungen, Risiko zuerst",
    aktion: zeilen[0] && typeof oeffnen === "function" ? { text: `Akte ${zeilen[0].wer} öffnen`, anker: "zwilling.best-akte", los: () => oeffnen(zeilen[0]) } : null,
  };
}

// ------------------------------------------------------------
//  ⑤ URLAUB : à chaque Antrag, Schichten, heures, couverture, options
// ------------------------------------------------------------
const imZeitraum = (t, a) => gueltigIso(a && a.von) && t >= iso10(a.von) && t <= iso10(a.bis || a.von);
const gehoert = (a, m) => { const id = a && (a.maId || a.mitarbeiterId); return id && m.id ? String(id) === String(m.id) : namensSchluessel((a && a.name) || "") === namensSchluessel(m.name || ""); };

export function urlaubBefund({ antraege = [], mitarbeiter = [], maFunktionen = {}, schichten = [], heute = "" } = {}) {
  const alle = Array.isArray(schichten) ? schichten.filter((s) => s && gueltigIso(s.datum)) : [];
  const urlaube = (Array.isArray(antraege) ? antraege : []).filter((a) => a && a.typ === "urlaub" && !a.deletedAt);
  const offen = urlaube.filter((a) => antragWartetAufEntscheidung(a.status) && gueltigIso(a.von) && iso10(a.bis || a.von) >= heute);
  const genehmigt = urlaube.filter((a) => a.status === "genehmigt");
  const plantAm = new Map();
  for (const s of alle) { if (!plantAm.has(s.datum)) plantAm.set(s.datum, new Set()); plantAm.get(s.datum).add(personKey(s)); }
  const ma = (mitarbeiter || []).filter((m) => m && m.id && !m.deletedAt);
  const fnVon = new Map(ma.map((m) => [m.id, new Set(funktionsSchluessel(funktionenVon(m, maFunktionen)))]));
  const zeilen = [];
  let ohneVertretung = 0, betroffen = 0;
  for (const a of offen) {
    const m = ma.find((x) => gehoert(a, x)) || { id: a.maId || "", name: a.name || "" };
    const k = { maId: m.id, name: m.name || a.name };
    const eigene = alle.filter((s) => personKey(s) === personKey(k) || (s.name && namensSchluessel(s.name) === namensSchluessel(k.name || ""))).filter((s) => imZeitraum(s.datum, a));
    const stunden = eigene.map(schichtStunden);
    const bekannt = stunden.every((h) => h != null);
    const summe = stunden.reduce((x, h) => x + (h || 0), 0);
    const warum = [];
    let offenOhne = 0;
    for (const s of eigene) {
      const code = funktionsSchluessel(s.funktion ? [s.funktion] : [])[0] || "";
      const frei = ma.filter((x) => x.id !== m.id
        && (!code || (fnVon.get(x.id) || new Set()).has(code))
        && !(plantAm.get(s.datum) || new Set()).has(`id:${x.id}`) && !(plantAm.get(s.datum) || new Set()).has(`n:${namensSchluessel(x.name || "")}`)
        && !genehmigt.some((g) => gehoert(g, x) && imZeitraum(s.datum, g)));
      if (!frei.length) offenOhne++;
      warum.push(`${tagKurz(s.datum)} · ${s.funktion || "ohne Funktion"}${s.baustelle ? ` · ${s.baustelle}` : ""} — ${frei.length ? `${n1(frei.length, "mögliche Vertretung", "mögliche Vertretungen")}: ${frei.slice(0, 3).map((x) => x.name).join(", ")}${frei.length > 3 ? " …" : ""}` : "keine Vertretung frei"}`);
    }
    ohneVertretung += offenOhne; betroffen += eigene.length;
    const zeitraum = `${kurz(a.von)}${iso10(a.bis || a.von) !== iso10(a.von) ? `–${kurz(a.bis)}` : ""}`;
    const grund = !eigene.length ? "Keine Schicht im Plan — genehmigen ohne Planänderung"
      : offenOhne ? `${n1(offenOhne, "Schicht", "Schichten")} ohne Vertretung — teilweise genehmigen, verschieben oder Ersatz suchen`
        : `${eigene.length === 1 ? "Die Schicht ist" : `Alle ${eigene.length} Schichten sind`} vertretbar — genehmigen und neu besetzen`;
    zeilen.push({ key: `ul|${a.id || a.erstellt || zeitraum}|${m.id || m.name}`, tag: zeitraum, klein: eigene.length ? `${n1(eigene.length, "Schicht", "Schichten")} · ${bekannt ? `${zahlDe(summe)} Std.` : "Stunden nicht gemessen"}` : "keine Schicht",
      wer: m.name || a.name || "Person", was: [...new Set(eigene.map((s) => s.baustelle).filter(Boolean))].slice(0, 2).join(", "), grund,
      warum: [...warum, "Vertretung: gleiche Funktion, laut Plan frei, kein genehmigter Urlaub; die Nachweise prüft die Einplanung."],
      ton: offenOhne ? "rot" : eigene.length ? "orange" : "ok", rang: offenOhne ? 0 : eigene.length ? 1 : 2 });
  }
  zeilen.sort((a, b) => a.rang - b.rang);
  return {
    titel: !offen.length ? "Kein Urlaubsantrag wartet auf eine Entscheidung" : ohneVertretung ? `${n1(ohneVertretung, "Schicht", "Schichten")} in offenen Anträgen ohne Vertretung` : `${n1(offen.length, "offener Antrag", "offene Anträge")}: ${n1(betroffen, "Schicht", "Schichten")} im Plan betroffen`,
    ruhig: !offen.length,
    ruhigText: "Kein Urlaubsantrag wartet auf eine Entscheidung",
    sub: "Zu jedem offenen Antrag: die Schichten und Stunden im Plan, wer sie übernehmen kann, und was sich daraus anbietet. Entschieden wird wie gewohnt.",
    zahlen: [
      { n: offen.length, text: "Anträge offen", ton: offen.length ? "orange" : "ok" },
      { n: betroffen, text: "Schichten betroffen", ton: betroffen ? "orange" : "ok" },
      { n: ohneVertretung, text: "ohne Vertretung", ton: ohneVertretung ? "rot" : "ok" },
    ],
    zeilen,
    listeLabel: "Urlaubsanträge gegen den Plan",
  };
}

// ------------------------------------------------------------
//  ⑥ STAMMDATEN : Nachweise contre le plan, Aufnahme des entrées, Schichten d'un départ
// ------------------------------------------------------------
/** `sd` : les Stammdaten (mitarbeiter, austritte) ; `weeks` : le plan déplié ; le reste comme nachweisBefund. */
export function stammBefund(daten = {}) {
  const { sd = {}, weeks = [], heute = "", schichten = [] } = daten;
  const nw = nachweisZeilen({ ...daten, art: "stamm", mitarbeiter: (sd && sd.mitarbeiter) || [] });
  const kommend = kuenftige(schichten, heute);
  // Aufnahme : la liste d'onboarding existante (Eintritt sur 90 jours ou à venir, au moins une étape ouverte).
  const auf = onboardingListe(sd, { heute, maFunktionen: daten.maFunktionen || null, funktionenGelesen: !!daten.maFunktionen, maDokumente: daten.maDokumente || null, qualis: daten.qualis || null }).map((e) => {
    const erste = kommend.find((s) => (s.maId && s.maId === e.id) || namensSchluessel(s.name || "") === namensSchluessel(e.name || ""));
    const offen = e.schritte.filter((s) => s.erledigt === false);
    const ungelesen = e.schritte.filter((s) => s.erledigt === null);
    return { key: `auf|${e.id || e.name}`, tag: kurz(e.eintritt), klein: "Eintritt", wer: e.name, was: "Aufnahme",
      grund: `${offen.length ? `${n1(offen.length, "Schritt", "Schritte")} offen${e.naechster ? `, als Nächstes: ${e.naechster.label}` : ""}` : "Schritte nicht gelesen"}${erste ? ` — erste Schicht ${tagKurz(erste.datum)}` : ""}`,
      warum: [...e.schritte.map((s) => `${s.label}: ${s.erledigt === true ? "erledigt" : s.erledigt === false ? "offen" : "nicht gelesen"}`), ungelesen.length ? "Konto, Profil und Rechte liest dieser Abgleich nicht — nicht gemessen." : ""].filter(Boolean),
      ton: erste && offen.length ? "rot" : "orange", art: "aufnahme", maId: e.id || "", offen: offen.map((s) => s.label), erste: erste || null };
  });
  // Austritt : ce qui porte encore une personne partie, après son jour de départ (austrittSchichten).
  const aus = [];
  for (const [id, e] of Object.entries((sd && sd.austritte) || {})) {
    if (!e || !gueltigIso(e.datum) || iso10(e.datum) < plus(heute, -PLAN_HORIZONT)) continue;
    if (((sd && sd.mitarbeiter) || []).some((m) => m && (m.id === id || (e.name && namensSchluessel(m.name || "") === namensSchluessel(e.name))))) continue;
    const f = austrittSchichten(weeks, { maId: id, name: e.name || "", stichtag: iso10(e.datum) });
    const neu = [...f.entfernen, ...f.gesperrt].filter((x) => x.datum >= heute).sort((a, b) => (a.datum < b.datum ? -1 : 1));
    if (!neu.length) continue;
    aus.push({ key: `aus|${id}`, tag: kurz(e.datum), klein: "Austritt", wer: e.name || "Person", was: n1(neu.length, "Schicht", "Schichten"),
      grund: `${n1(neu.length, "Schicht", "Schichten")} neu zu besetzen — erste ${tagKurz(neu[0].datum)}`,
      warum: neu.slice(0, 6).map((x) => `${tagKurz(x.datum)} · ${x.funktion || "ohne Funktion"} · ${x.baustelle}`), ton: "rot", art: "austritt", anzahl: neu.length, schichten: neu });
  }
  const zeilen = [...aus, ...nw.filter((z) => z.ton === "rot"), ...auf.filter((z) => z.ton === "rot"), ...auf.filter((z) => z.ton !== "rot"), ...nw.filter((z) => z.ton !== "rot")];
  const gefaehrdet = nw.filter((z) => z.ton === "rot").reduce((s, z) => s + z.anzahl, 0);
  const neuBesetzen = aus.reduce((s, z) => s + z.anzahl, 0);
  return {
    titel: neuBesetzen ? `${n1(neuBesetzen, "Schicht", "Schichten")} nach einem Austritt neu zu besetzen` : gefaehrdet ? TITEL.stamm.ja(gefaehrdet) : auf.length ? `${n1(auf.length, "Eintritt", "Eintritte")} in der Aufnahme` : TITEL.stamm.nein,
    ruhig: !zeilen.length,
    ruhigText: "Nachweise gelten bis zu den geplanten Schichten, keine Aufnahme offen, kein Austritt mit Schichten",
    sub: "Nachweise gegen den künftigen Plan; ein Eintritt startet die Aufnahme, ein Austritt nennt die Schichten, die neu zu besetzen sind.",
    zahlen: [
      { n: gefaehrdet, text: "Schichten gefährdet", ton: gefaehrdet ? "rot" : "ok" },
      { n: auf.length, text: "Aufnahmen offen", ton: auf.some((z) => z.ton === "rot") ? "rot" : auf.length ? "orange" : "ok" },
      { n: neuBesetzen, text: "neu zu besetzen", ton: neuBesetzen ? "rot" : "ok" },
    ],
    zeilen,
    listeLabel: "Stammdaten gegen den Plan",
  };
}
