// ============================================================
//  PLANSPIEL 1222 · K1 — ce qui manquait aux règles existantes pour montrer un module entier. PUR.
//  Forme d'un Befund : celle de zwillingRegler/verhalten ({ titel, sub, zahlen, zeilen, ruhig, ruhigText }).
//  Les règles du chapitre 6 restent dans zwillingRegler/verhalten ; ici : réunir plusieurs règles d'un module, et quatre lectures
//  que personne ne calculait encore (absences à venir, Zeitmeldungen, Einreichungen, prochaine action de chaque personne, Behinderungen).
// ============================================================
import { weekEinsaetze, geplanteSchicht } from "../../../../../lib/woche.js";
import { dayDate, isoDay } from "../../../../../lib/dates.js";
import { namensSchluessel } from "../../../../../lib/format.js";
import { DROLE_LABEL } from "../../../../../lib/roles.js";
import { antragWartetAufEntscheidung, antragEntscheider } from "../../../../antraege/logic.js";
import { abwesenheitInKraft } from "../../../../abwesenheit/regeln.js";
import { schichtStunden, kurz, tagKurz } from "../../../../zwillingRegler/verhalten/personalZwilling.js";
import { folgeOffen, FOLGE_ROLLEN } from "../../../../zeitMeldung/folge.js";
import { behinderungLabel } from "../../../../bautagebuch/logic.js";
import { anforderungZeile } from "../../../../anforderungen/dispoAnsicht.js";

const arr = (v) => (Array.isArray(v) ? v : []);
const txt = (v) => String(v == null ? "" : v).trim();
const ISO = /^\d{4}-\d{2}-\d{2}/;
const tag10 = (v) => (ISO.test(txt(v)) ? txt(v).slice(0, 10) : "");
const plus = (t, n) => { const d = new Date(`${t}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const montag = (t) => plus(t, -((new Date(`${t}T12:00:00Z`).getUTCDay() + 6) % 7));
export const n1 = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;
export const std = (h) => `${String(Math.round(h * 10) / 10).replace(".", ",")} Std.`;
const RANG = Object.freeze({ rot: 0, orange: 1, info: 2, ok: 3 });
const profile = (l) => arr(l).map((p) => DROLE_LABEL[p] || p).join(", ");

/** Les Schichten du plan à plat, avec leurs heures. Même forme que PersonalZwilling.planEinsaetze (qui vit dans un fichier d'écran). */
export function planFlach(weeks = []) {
  const out = [];
  for (const w of arr(weeks)) {
    let l; try { l = weekEinsaetze(w); } catch { l = []; }
    for (const e of l) {
      const d = dayDate(w.monday, e.tag); if (!d) continue;
      out.push({ maId: e.maId || "", name: e.name || "", datum: isoDay(d), funktion: e.funktion || "", zweitfunktion: e.zweitfunktion || "", von: e.von || "", bis: e.bis || "", baustelle: e.baustelle || "",
        weekTag: e.weekTag != null ? e.weekTag : (w.tag || null), block: e.block, tag: e.tag, id: e.id, geplant: geplanteSchicht(e) });
    }
  }
  return out;
}
export const gleichePerson = (a, b) => (a.maId && b.maId ? String(a.maId) === String(b.maId) : !!namensSchluessel(a.name || "") && namensSchluessel(a.name || "") === namensSchluessel(b.name || ""));
const wer = (a) => ({ maId: (a && (a.maId || a.mitarbeiterId)) || "", name: (a && a.name) || "" });

/** Heures d'une liste de Schichten : { text, stunden } ; une Schicht sans heure est dite, jamais comptée zéro. */
export function stundenText(schichten) {
  const h = arr(schichten).map(schichtStunden), bekannt = h.filter((x) => x != null);
  const summe = bekannt.reduce((a, b) => a + b, 0);
  return { stunden: bekannt.length ? Math.round(summe * 10) / 10 : null, text: !h.length ? "" : !bekannt.length ? "Stunden nicht gemessen" : `${std(summe)}${bekannt.length < h.length ? ` (${bekannt.length} von ${h.length} Schichten mit Uhrzeit)` : ""}` };
}

/**
 * Plusieurs règles d'un même module → un seul Befund. `teile` : [{ name, befund }] ou [{ name, nichtGelesen }].
 * Le titre est celui de la première règle qui a quelque chose de grave ; chaque cas garde le nom de sa règle ; une partie non lue
 * est une ligne « nicht gelesen », et le module n'est alors jamais dit calme.
 */
export function vereinen(teile = []) {
  const da = arr(teile).filter((t) => t && t.befund), fehlt = arr(teile).filter((t) => t && !t.befund);
  const ungemessen = (b) => /nicht (gemessen|gelesen)/.test(`${b.titel || ""}`);   // la règle n'a pas pu juger : jamais « ok »
  const schwere = (b) => Math.min(9, ...arr(b.zeilen).map((z) => RANG[z.ton] ?? 4));
  const laut = da.filter((t) => !t.befund.ruhig).sort((a, b) => schwere(a.befund) - schwere(b.befund));
  const kopf = laut[0] || null;
  const zeilen = da.flatMap((t) => arr(t.befund.zeilen).filter((z) => z.ton !== "ok").map((z) => ({ ...z, key: `${t.name}|${z.key}`, gruppe: t.name })));
  zeilen.sort((a, b) => (RANG[a.ton] ?? 4) - (RANG[b.ton] ?? 4));
  return {
    titel: kopf ? kopf.befund.titel : fehlt.length ? `Nicht alles gelesen: ${fehlt.map((t) => t.name).join(", ")}` : "Nichts offen",
    sub: kopf ? kopf.befund.sub || "" : "",
    ruhig: !laut.length && !fehlt.length, ruhigText: da.map((t) => t.befund.ruhigText).filter(Boolean).join(" · ") || "Nichts offen",
    zahlen: da.flatMap((t) => arr(t.befund.zahlen).filter((z) => z.ton !== "ok" && z.n).slice(0, 2).map((z) => ({ ...z, gruppe: t.name }))),
    pruefungen: arr(teile).map((t) => (t.befund ? { name: t.name, ergebnis: t.befund.ruhig ? t.befund.ruhigText || t.befund.titel : t.befund.titel, ton: ungemessen(t.befund) ? "offen" : t.befund.ruhig ? "ok" : (arr(t.befund.zeilen).slice().sort((a, b) => (RANG[a.ton] ?? 4) - (RANG[b.ton] ?? 4))[0] || {}).ton || "info" }
      : { name: t.name, ergebnis: t.nichtGelesen || "nicht gelesen", ton: "offen" })),
    zeilen, listeLabel: "Offene Fälle",
  };
}

/** ABWESENHEIT — les absences ACCORDÉES et demandées des quatre semaines à venir contre le plan. Jamais le motif. */
export function abwesenheitVorschau({ antraege = [], schichten = [], heute = "", wochen = 4 } = {}) {
  const ABW = new Set(["urlaub", "krank", "abwesend"]);
  const l = arr(antraege).filter((a) => a && ABW.has(a.typ) && !a.deletedAt && !a.geloescht && tag10(a.von));
  const mo = montag(heute), zeilen = [];
  let betroffen = 0;
  for (let i = 0; i < wochen; i++) {
    const von = plus(mo, 7 * i), bis = plus(von, 6), ab = von < heute ? heute : von;
    const drin = l.filter((a) => tag10(a.von) <= bis && (tag10(a.bis) || tag10(a.von)) >= ab);
    const fest = drin.filter((a) => abwesenheitInKraft(a)), offen = drin.filter((a) => a.typ === "urlaub" && antragWartetAufEntscheidung(a.status));
    const trifft = schichten.filter((s) => s.geplant !== false && s.datum >= ab && s.datum <= bis && fest.some((a) => gleichePerson(wer(a), s) && s.datum >= tag10(a.von) && s.datum <= (tag10(a.bis) || tag10(a.von))));
    const personen = new Set(fest.map((a) => wer(a).maId || namensSchluessel(a.name || "")));
    if (!personen.size && !offen.length) continue;
    betroffen += trifft.length;
    zeilen.push({ key: `abw|${von}`, tag: `Woche ab ${kurz(von)}`, klein: "", wer: personen.size ? n1(personen.size, "Person abwesend", "Personen abwesend") : "Niemand abwesend", was: offen.length ? n1(offen.length, "Antrag noch offen", "Anträge noch offen") : "",
      grund: trifft.length ? `${n1(trifft.length, "geplante Schicht fällt", "geplante Schichten fallen")} in eine Abwesenheit — ${stundenText(trifft).text}` : "keine geplante Schicht betroffen", warum: ["Der Grund einer Abwesenheit steht hier nie."], ton: trifft.length ? "orange" : "info" });
  }
  return { titel: betroffen ? `${n1(betroffen, "geplante Schicht fällt", "geplante Schichten fallen")} in den nächsten ${wochen} Wochen in eine Abwesenheit` : zeilen.length ? "Abwesenheiten der nächsten Wochen ohne betroffene Schicht" : "Keine Abwesenheit in den nächsten Wochen",
    ruhig: !zeilen.length, ruhigText: `Keine Abwesenheit in den nächsten ${wochen} Wochen`, sub: "Genehmigte Abwesenheiten gegen den Plan, Woche für Woche.",
    zahlen: [{ n: betroffen, text: "Schichten betroffen", ton: betroffen ? "orange" : "ok" }], zeilen };
}

/** ZEITMELDUNG — Nachmeldung et Reklamation : en attente, puis accordées sans leur suite dans la Zeiterfassung. */
export function zeitMeldungBefund({ antraege = [], schichten = [], heute = "" } = {}) {
  const z = arr(antraege).filter((a) => a && (a.typ === "nachmeldung" || a.typ === "reklamation") && !a.deletedAt && !a.geloescht);
  const offen = z.filter((a) => antragWartetAufEntscheidung(a.status)), folge = z.filter(folgeOffen);
  const zeile = (a, art) => {
    const tag = tag10(a.von), s = schichten.filter((x) => x.datum === tag && gleichePerson(wer(a), x));
    const gemeldet = Number(a.gemeldetMin) > 0 ? Number(a.gemeldetMin) / 60 : null, plan = stundenText(s).stunden;
    const vergleich = !s.length ? "an diesem Tag steht keine Schicht im Plan" : gemeldet == null || plan == null ? "Stunden nicht vergleichbar" : Math.abs(gemeldet - plan) <= 0.25 ? `${std(gemeldet)} gemeldet, wie geplant` : `${std(gemeldet)} gemeldet, ${std(plan)} geplant`;
    return { key: `zm|${a.id}|${art}`, tag: tag ? tagKurz(tag) : "ohne Tag", klein: a.typ === "nachmeldung" ? "Nachmeldung" : "Reklamation", wer: txt(a.name) || "Person", was: txt(a.baustelle || (a.bezug && a.bezug.baustelle)) || (s[0] && s[0].baustelle) || "",
      grund: art === "offen" ? vergleich : a.typ === "nachmeldung" ? "genehmigt — Ist-Zeit fehlt noch" : "genehmigt — Korrektur fehlt noch",
      warum: [art === "offen" ? `Entscheidet: ${profile(FOLGE_ROLLEN[a.typ])}.` : `Trägt nach: ${profile(FOLGE_ROLLEN[a.typ])}. ${vergleich[0].toUpperCase()}${vergleich.slice(1)}.`],
      ton: art === "folge" ? "orange" : tag && tag < plus(heute, -3) ? "rot" : "orange" };
  };
  const zeilen = [...offen.map((a) => zeile(a, "offen")), ...folge.map((a) => zeile(a, "folge"))].sort((a, b) => RANG[a.ton] - RANG[b.ton]);
  return { titel: offen.length ? `${n1(offen.length, "Zeitmeldung wartet", "Zeitmeldungen warten")} auf die Entscheidung` : folge.length ? `${n1(folge.length, "genehmigte Zeitmeldung ist", "genehmigte Zeitmeldungen sind")} noch nicht eingetragen` : "Keine Zeitmeldung offen",
    ruhig: !zeilen.length, ruhigText: "Keine Zeitmeldung offen", sub: "Jede gemeldete Zeit gegen den Plan dieses Tages. Rot: seit mehr als drei Tagen offen.",
    zahlen: [{ n: offen.length, text: "warten", ton: offen.length ? "orange" : "ok" }, { n: folge.length, text: "noch nicht eingetragen", ton: folge.length ? "orange" : "ok" }], zeilen };
}

/** EINREICHEN — chaque envoi du Mitarbeiter encore ouvert : qui le traite, depuis quand, quelles Schichten il touche. */
export function einreichungenBefund({ antraege = [], sonstige = [], schichten = [], jetzt = Date.now(), heute = "" } = {}) {
  const WORT = { urlaub: "Urlaub", krank: "Abwesenheit", abwesend: "Abwesenheit", tausch: "Tausch", vorschuss: "Vorschuss", gespraech: "Gespräch", nachmeldung: "Nachmeldung", reklamation: "Reklamation", stammdaten: "Stammdaten" };
  const gesehen = new Set(), zeilen = [];
  for (const a of [...arr(antraege), ...arr(sonstige)]) {
    if (!a || a.deletedAt || a.geloescht || !antragWartetAufEntscheidung(a.status)) continue;
    const id = a.id || `${a.typ}|${a.name}|${a.von}`; if (gesehen.has(id)) continue; gesehen.add(id);
    const von = tag10(a.von) || tag10(a.schichtRef && a.schichtRef.datum), bis = tag10(a.bis) || von;
    const s = von ? schichten.filter((x) => x.geplant !== false && x.datum >= von && x.datum <= bis && gleichePerson(wer(a), x)) : [];
    const kommend = s.filter((x) => x.datum >= heute);
    const ms = Date.parse(a.createdAt || a.erstellt || a.ts || ""), tage = Number.isFinite(ms) ? Math.max(0, Math.floor((jetzt - ms) / 86400000)) : null;
    let entscheidet; try { entscheidet = FOLGE_ROLLEN[a.typ] || antragEntscheider(a.typ); } catch { entscheidet = []; }
    const nah = kommend.length && kommend[0].datum <= plus(heute, 2);
    zeilen.push({ key: `ein|${id}`, tag: WORT[a.typ] || "Antrag", klein: tage == null ? "Eingang nicht gemessen" : tage === 0 ? "heute eingegangen" : `seit ${n1(tage, "Tag", "Tagen")}`, wer: txt(a.name) || "Person",
      was: von ? `${kurz(von)}${bis !== von ? `–${kurz(bis)}` : ""}` : "", grund: `Liegt bei: ${profile(entscheidet) || "kein Profil eingestellt"}`,
      warum: [s.length ? `Betrifft ${n1(s.length, "Schicht", "Schichten")} im Plan — ${stundenText(s).text.replace(/\.$/, "")}.` : von ? "Im Plan ist keine Schicht betroffen." : "Ohne Zeitraum: keine Schicht zugeordnet.", "Der Mitarbeiter sieht nach dem Senden denselben Stand."],
      ton: nah ? "rot" : s.length ? "orange" : "info" });
  }
  zeilen.sort((a, b) => RANG[a.ton] - RANG[b.ton]);
  const rot = zeilen.filter((z) => z.ton === "rot").length, mit = zeilen.filter((z) => z.ton !== "info").length;
  return { titel: zeilen.length ? `${n1(zeilen.length, "Einreichung wartet", "Einreichungen warten")}${rot ? `, ${rot} davon vor einer Schicht in den nächsten 2 Tagen` : ""}` : "Alle Einreichungen sind entschieden", ruhig: !zeilen.length, ruhigText: "Alle Einreichungen sind entschieden",
    sub: "Zu jeder Einreichung: wer sie bearbeitet, seit wann sie wartet und welche Schichten sie berührt.",
    zahlen: [{ n: zeilen.length, text: "warten", ton: zeilen.length ? "orange" : "ok" }, { n: mit, text: "mit Schicht im Plan", ton: mit ? "orange" : "ok" }], zeilen };
}

/** HEUTE — la chaîne de chaque personne qui travaille dans les trois jours, réduite à UNE prochaine action. `punkte` : ce que les
 *  autres règles ont déjà trouvé, [{ maId, name, art, text, ton }]. `ungelesen` : les maillons qui n'ont pas pu être lus. */
export const GLIEDER_MA = Object.freeze(["Schicht bestätigen", "Checkliste erledigen", "Unterweisung oder Aushang lesen", "Nachweis erneuern", "Fahrt klären"]);
export function heuteBefund({ schichten = [], punkte = [], ungelesen = [], heute = "", tage = 3 } = {}) {
  const bis = plus(heute, tage - 1), je = new Map();
  for (const s of schichten) {
    if (s.geplant === false || s.datum < heute || s.datum > bis || !(s.maId || s.name)) continue;
    const alt = [...je.values()].find((p) => gleichePerson(p, s));
    if (!alt) je.set(s.maId || namensSchluessel(s.name), { maId: s.maId, name: s.name, erste: s });
    else if (`${s.datum}${s.von}` < `${alt.erste.datum}${alt.erste.von}`) alt.erste = s;
  }
  const zeilen = [], personen = [...je.values()];
  for (const p of personen) {
    const eigene = arr(punkte).filter((x) => gleichePerson(p, x)).sort((a, b) => GLIEDER_MA.indexOf(a.art) - GLIEDER_MA.indexOf(b.art));
    if (!eigene.length) continue;
    const e = eigene[0], morgen = p.erste.datum <= plus(heute, 1);
    zeilen.push({ key: `hm|${p.maId || p.name}`, tag: tagKurz(p.erste.datum), klein: p.erste.von ? `${p.erste.von} Uhr` : "ohne Uhrzeit", wer: p.name || "Person", was: p.erste.baustelle, grund: `Als Nächstes: ${e.art}`,
      warum: [e.text, ...eigene.slice(1).map((x) => `Danach: ${x.art}${x.text ? ` (${x.text})` : ""}`)].filter(Boolean), ton: morgen ? "rot" : "orange" });
  }
  zeilen.sort((a, b) => RANG[a.ton] - RANG[b.ton]);
  const bereit = personen.length - zeilen.length;
  return { titel: zeilen.length ? `${zeilen.length} von ${n1(personen.length, "Person", "Personen")} mit einem offenen Schritt vor der Schicht` : personen.length ? ungelesen.length ? `Kein offener Schritt gefunden — nicht gelesen: ${ungelesen.join(", ")}` : "Alle Personen der nächsten 3 Tage sind bereit" : `Keine Schicht in den nächsten ${tage} Tagen`,
    ruhig: !zeilen.length && !ungelesen.length, ruhigText: personen.length ? "Alle Personen der nächsten 3 Tage sind bereit" : `Keine Schicht in den nächsten ${tage} Tagen`,
    sub: `Für jede Person mit Schicht in den nächsten ${tage} Tagen: nur der eine nächste Schritt.${ungelesen.length ? ` Nicht gelesen: ${ungelesen.join(", ")}.` : ""}`,
    zahlen: [{ n: personen.length, text: "Personen mit Schicht", ton: "info" }, { n: bereit, text: ungelesen.length ? "ohne gefundenen Schritt" : "bereit", ton: "ok" }, { n: zeilen.length, text: "mit offenem Schritt", ton: zeilen.length ? "orange" : "ok" }], zeilen };
}

/** BAUTAGEBUCH — les Behinderungen signalées par le Sakra, contre le projet qu'elles touchent (Nachtrag : une proposition à vérifier). */
export function behinderungBefund({ eintraege = [] } = {}) {
  const zeilen = [];
  for (const e of arr(eintraege)) for (const b of arr(e && e.behinderungen)) zeilen.push({ key: `bh|${e.id}|${b.id}`, tag: tag10(e.tag) ? tagKurz(tag10(e.tag)) : "", klein: behinderungLabel(b.art), wer: txt(e.baustelle) || "ohne Baustelle", was: "", grund: "Für das Projekt prüfen: Mehrleistung oder Nachtrag",
    warum: [txt(b.text) ? `Gemeldet: ${txt(b.text)}` : "Ohne Beschreibung gemeldet.", "Ob daraus ein Nachtrag wird, entscheidet das Projektmanagement."], ton: "orange" });
  const orte = new Set(zeilen.map((z) => z.wer));
  return { titel: zeilen.length ? `${n1(zeilen.length, "Behinderung", "Behinderungen")} auf ${n1(orte.size, "Baustelle", "Baustellen")} gemeldet` : "Keine Behinderung in den letzten 14 Tagen", ruhig: !zeilen.length, ruhigText: `Keine Behinderung gemeldet (${n1(arr(eintraege).length, "Tagebuch-Eintrag", "Tagebuch-Einträge")} in 14 Tagen)`,
    sub: "Aus dem Bautagebuch der letzten 14 Tage.", zahlen: [{ n: zeilen.length, text: "Behinderungen", ton: zeilen.length ? "orange" : "ok" }, { n: arr(eintraege).length, text: "Einträge gelesen", ton: "info" }], zeilen };
}

/** ANFORDERUNGEN — le statut vient du serveur, rien n'est recalculé. */
export function anforderungenBefund({ lesung = null } = {}) {
  const l = arr(Array.isArray(lesung) ? lesung : lesung && (lesung.eintraege || lesung.anforderungen)).map(anforderungZeile).filter((z) => z.status === "offen" || z.status === "ueberfaellig");
  const spaet = l.filter((z) => z.status === "ueberfaellig").length;
  return { titel: spaet ? `${n1(spaet, "Anforderung ist", "Anforderungen sind")} überfällig` : l.length ? `${n1(l.length, "Anforderung", "Anforderungen")} offen, keine überfällig` : "Alle Anforderungen sind erledigt", ruhig: !l.length, ruhigText: "Alle Anforderungen sind erledigt",
    sub: "Jede Anforderung bleibt offen, bis alle geantwortet haben.", zahlen: [{ n: l.length, text: "offen", ton: l.length ? "orange" : "ok" }, { n: spaet, text: "überfällig", ton: spaet ? "rot" : "ok" }],
    zeilen: l.map((z) => ({ key: `anf|${z.id}`, tag: z.titel, klein: z.etikett, wer: `${z.stand} erledigt`, was: z.quelle, grund: z.offen === 1 ? "eine Antwort fehlt" : `${z.offen} Antworten fehlen`,
      warum: [z.empfaenger.filter((e) => e.status !== "erledigt").slice(0, 6).map((e) => e.name).filter(Boolean).join(", "), z.erinnert ? `${z.erinnert}-mal erinnert.` : "Noch nicht erinnert."].filter(Boolean), ton: z.status === "ueberfaellig" ? "rot" : "orange" })).sort((a, b) => RANG[a.ton] - RANG[b.ton]) };
}

/** NEUE BAUSTELLE — qui pourrait tenir un nouveau chantier sans rien défaire : le pré-plan existant (vorplanNeueBaustelle), semaine par semaine. */
export function neueBaustelleBefund({ vorplan = null } = {}) {
  if (!vorplan) return null;
  const zeilen = vorplan.wochen.map((w) => {
    const je = new Map(); for (const p of w.freiImmer) je.set(p.funktion || "ohne Funktion", (je.get(p.funktion || "ohne Funktion") || 0) + 1);
    const n = w.freiImmer.length;
    return { key: `nb|${w.von}`, tag: `KW ${w.kw}`, klein: `${kurz(w.von)}–${kurz(w.bis)}`, wer: n ? `${n1(n, "Person", "Personen")} frei` : "Niemand frei", was: "Montag bis Freitag",
      grund: n ? `Vorschlag für eine neue Baustelle: ${[...je].map(([f, x]) => `${x}× ${f}`).join(", ")}` : "Eine neue Baustelle braucht hier zusätzliche Personen",
      warum: [n ? `Frei: ${w.freiImmer.slice(0, 6).map((p) => p.name).join(", ")}${n > 6 ? ` (+${n - 6})` : ""}.` : "", "Abwesenheit, Nachweise und Ruhezeit prüft die Einplanung."].filter(Boolean), ton: "info" };
  });
  const min = zeilen.length ? Math.min(...vorplan.wochen.map((w) => w.freiImmer.length)) : 0;
  return { titel: min ? `Für eine neue Baustelle ${min === 1 ? "ist" : "sind"} jede Woche mindestens ${n1(min, "Person", "Personen")} frei` : "Eine neue Baustelle ist nicht in jeder Woche mit freien Personen besetzbar", ruhig: true, ruhigText: min ? `Neue Baustelle: mindestens ${n1(min, "Person", "Personen")} jede Woche frei` : "Neue Baustelle: nicht in jeder Woche jemand frei",
    sub: "Aus dem Plan der nächsten vier Wochen, ohne eine Schicht zu verschieben.", zahlen: [{ n: min, text: "frei in jeder Woche", ton: "info" }], zeilen };
}
