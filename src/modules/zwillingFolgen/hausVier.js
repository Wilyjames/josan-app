// ============================================================
//  25.12.2026 · JUMEAU-2 (CONCEPTS-100-1225, concept 1 n° 1) — VOR DER GESTE · UNTERKUNFT, FAHRGEMEINSCHAFT, ABWEICHUNG, RECHNUNG. Liest und rechnet nur.
//  Unterkunft : die Geste wird in einer Kopie der Häuser gespielt ; dann sagt dieselbe Rechnung wie « Bettenbedarf » (unterkunft/ukBedarf.js), wer dadurch kein Bett mehr hat.
//  Fahrt : wer an dem Tag dort arbeitet und danach nicht mehr mitfährt. Abweichung : welcher Schritt danach fehlt. Rechnung : was die Baustelle verliert.
//  Gesagt wird nur, was sich ändert. Der Schritt dazu läuft NACH der Geste durch die Türen des Zwillings (haus1225.js#wegGehen).
// ============================================================
import { haeuserInDerNaehe, neueAnfragen } from "../unterkunft/ukBedarf.js";
import { fahrbereitAm } from "../fahrgemeinschaft/logic.js";
import { weekEinsaetze } from "../../lib/woche.js";
import { anzeigeTag, berlinTag, dayDate } from "../../lib/dates.js";
import { euro } from "../../lib/format.js";

const L = (l) => (Array.isArray(l) ? l.filter(Boolean) : []), txt = (v) => String(v ?? "").trim(), klein = (v) => txt(v).toLowerCase(), tagVon = (v) => txt(v).slice(0, 10);
const ruhig = (satz) => ({ art: "ruhig", satz, schritte: [] });
const folgen = (zahl, was, satz, mehr = {}) => ({ art: "folgen", zahl: String(zahl), was, loesung: { da: false, satz }, satz: "", teile: [], dazu: [], wer: [], kosten: "", nichtGelesen: [], schritte: [], knopf: "", ...mehr });
const mit = (knopf, satz, schritte) => ({ loesung: { da: true, satz }, schritte, knopf });

// ---------- Unterkunft ----------
const belegung = (u, id, f) => ({ ...u, belegungen: L(u.belegungen).map((b) => (b.id === id ? f(b) : b)).filter(Boolean) });
const UK = {
  uk_weg: (H, d) => H.filter((u) => u.id !== d.id),
  uk_auszug: (H, d, W) => H.map((u) => (u.id === d.id ? belegung(u, d.belegungId, (b) => ({ ...b, bis: W.heute })) : u)),
  uk_aufenthalt_weg: (H, d) => H.map((u) => (u.id === d.id ? belegung(u, d.belegungId, () => null) : u)),
  uk_periode: (H, d) => H.map((u) => (u.id === d.id ? belegung(u, d.belegungId, (b) => ({ ...b, [d.feld]: d.wert || null })) : u)),
  uk_vertrag_weg: (H, d, W) => H.map((u) => (u.id === d.id ? { ...u, belegungen: L(u.belegungen).flatMap((b) => { const ab = tagVon(d.ab) || W.heute; return tagVon(b.von) >= ab ? [] : [{ ...b, bis: !tagVon(b.bis) || tagVon(b.bis) > ab ? ab : b.bis }]; }) } : u)),
};
const RUHIG_UK = { uk_weg: "Niemand aus dem Wochenplan braucht dieses Haus in den nächsten vier Wochen.", uk_auszug: "Im Wochenplan der nächsten vier Wochen braucht die Person dieses Bett danach nicht mehr.", uk_aufenthalt_weg: "Im Wochenplan der nächsten vier Wochen braucht die Person dieses Bett nicht.", uk_periode: "Im Wochenplan der nächsten vier Wochen verliert dadurch niemand sein Bett.", uk_vertrag_weg: "Niemand aus dem Wochenplan braucht dieses Haus in den nächsten vier Wochen." };
function unterkunft(was, d, W) {
  const H = L(W.haeuser), haus = H.find((u) => u.id === d.id); if (!haus) return null;
  if (was === "uk_status") {   // die Belegungen bleiben stehen : gesagt wird, wer noch darin wohnt, nicht « ohne Bett »
    if (!/^(?:Beendet|Nicht verfügbar)$/u.test(txt(d.status))) return null; const l = [...new Set(L(haus.belegungen).filter((b) => !tagVon(b.bis) || tagVon(b.bis) > W.heute).map((b) => txt(b.name)).filter(Boolean))]; if (!l.length) return ruhig("Dort wohnt niemand mehr. Das Haus wird nicht mehr vorgeschlagen.");
    return folgen(l.length === 1 ? l[0] : l.length, l.length === 1 ? "wohnt noch dort oder zieht noch ein" : "Personen wohnen noch dort oder ziehen noch ein", "", { ...mit("Aufgabe anlegen", "Eine Aufgabe erinnert daran, sie umzuziehen.", [{ ursache: "bett", loesung: "aufgabe-bett", dinge: l.map((n) => ({ id: `ohnebett:${n}`, name: n, grund: "Umziehen" })) }]), teile: l.slice(0, 12).map((n) => ({ key: n, label: n, text: "Der Aufenthalt bleibt eingetragen, bis du ihn beendest." })) });
  }
  const lies = (haeuser) => neueAnfragen({ weeks: W.weeks, unterkuenfte: haeuser, mitarbeiter: W.leute, baustellenAdr: (W.sd || {}).baustellenAdr || {}, regeln: W.regeln, wochen: 4 });
  const danach = UK[was](H, d, W), vor = new Set(lies(H).map((p) => `${p.id}|${p.kw}`)), neu = lies(danach).filter((p) => !vor.has(`${p.id}|${p.kw}`)); if (!neu.length) return ruhig(RUHIG_UK[was]);
  const namen = [...new Set(neu.map((p) => p.name))], erste = neu.map((p) => p.kw).sort()[0], jetzt = neu.filter((p) => p.kw === erste), tage = [...new Set(jetzt.flatMap((p) => p.tage))].sort(), wer = new Set(jetzt.map((p) => p.name)).size;
  const frei = haeuserInDerNaehe({ baustelle: jetzt[0].baustelle, adresse: jetzt[0].baustellenAdresse, tage, unterkuenfte: danach.filter((u) => u.id !== d.id && txt(u.name) && !u.deletedAt && !u.archiviert), zuordnungen: L(W.zuordnungen) }).find((u) => u.plaetze > 0 && u.freiMin >= wer);
  const teile = namen.slice(0, 12).map((n) => { const l = neu.filter((p) => p.name === n), t = [...new Set(l.flatMap((p) => p.tage))].sort(); return { key: n, label: n, text: `Arbeitet ${t.length === 1 ? `am ${anzeigeTag(t[0])}` : `an ${t.length} Tagen ab ${anzeigeTag(t[0])}`} in ${[...new Set(l.map((p) => p.baustelle))].join(", ")}.` }; });
  return folgen(namen.length === 1 ? namen[0] : namen.length, `${namen.length === 1 ? "hat" : "Personen haben"} danach ab ${anzeigeTag(tage[0])} kein Bett mehr`, "", { teile, ...(frei ? mit(`in ${txt(frei.name)} buchen`, `${txt(frei.name)} hat ${frei.freiMin === 1 ? "ein Bett" : `${frei.freiMin} Betten`} frei.`, [{ ursache: "bett", loesung: "bett-buchen", dinge: [...new Set(jetzt.map((p) => p.name))].map((n) => ({ id: `ohnebett:${n}`, name: n })), eingabe: was === "uk_vertrag_weg" ? `${frei.id}|${d.id}|${tagVon(d.ab) || W.heute}` : frei.id }]) : mit("Aufgabe anlegen", "Kein anderes Haus hat an diesen Tagen genug Betten frei. Eine Aufgabe erinnert daran, eines zu suchen.", [{ ursache: "bett", loesung: "aufgabe-bett", dinge: [...new Set(jetzt.map((p) => p.name))].map((n) => ({ id: `ohnebett:${n}`, name: n, grund: "Unterkunft suchen" })) }])) });
}

// ---------- Fahrgemeinschaft ----------
const gleich = (a, b) => !!a && !!b && (txt(a.maId) && txt(b.maId) ? txt(a.maId) === txt(b.maId) : klein(a.name) === klein(b.name) && !!klein(a.name));
/** Wer an diesem Tag dort eingeteilt ist ; null : diese Woche ist nicht im gelesenen Plan. */
function dort(f, W) {
  const tag = tagVon(f.datum); let da = false; const l = [];
  for (const w of L(W.weeks)) for (let i = 0; i < 7; i++) { const x = dayDate(w.monday, i); if (!x || berlinTag(x) !== tag) continue; da = true; for (const e of weekEinsaetze(w)) if (e.tag === i && klein(e.baustelle) === klein(f.baustelle) && txt(e.name)) l.push({ maId: e.maId || null, name: txt(e.name) }); }
  return da ? l : null;
}
const wohin = (f) => `am ${anzeigeTag(tagVon(f.datum))} nach ${txt(f.baustelle)}`, crew = (f) => [f.fahrer || (txt(f.fahrerName) ? { maId: f.fahrerId, name: f.fahrerName } : null), ...L(f.mitfahrer)].filter((p) => p && (txt(p.name) || txt(p.maId)));
const ohneFahrt = (f, wer = "") => mit("Aufgabe anlegen", `Eine Aufgabe erinnert daran, für ${wer || "sie"} eine neue Fahrt einzutragen.`, [{ ursache: "fahrt", loesung: "aufgabe-fahrt", dinge: [{ id: `ohnefahrt:${tagVon(f.datum)}:${txt(f.baustelle)}`, name: txt(f.baustelle), grund: "Neue Fahrt eintragen" }] }]);
const FG = {
  fg_aufloesen: ({ f }, W) => {
    if (tagVon(f.datum) < W.heute) return ruhig("Die Fahrt ist schon vorbei. Ihre Ersparnis zählt danach nicht mehr."); const plan = dort(f, W); if (!plan) return null;
    const l = crew(f).filter((p) => plan.some((x) => gleich(x, p))), namen = l.map((p) => txt(p.name)).filter(Boolean); if (!namen.length) return ruhig("Aus diesem Auto ist an dem Tag niemand mehr dort eingeteilt. Auflösen passt.");
    return folgen(namen.length === 1 ? namen[0] : namen.length, `${namen.length === 1 ? "hat" : "Personen haben"} danach ${wohin(f)} keine Fahrt mehr`, "", { ...ohneFahrt(f), teile: namen.map((n) => ({ key: n, label: n, text: `Ist ${wohin(f).replace(" nach ", " in ")} eingeteilt.` })) });
  },
  fg_aussteigen: ({ f, person }, W) => { const plan = dort(f, W), n = txt(person && person.name) || "Die Person"; if (!plan || tagVon(f.datum) < W.heute) return null; return plan.some((x) => gleich(x, person)) ? folgen(n, `ist an dem Tag weiter dort eingeteilt und hat danach ${wohin(f)} keine Fahrt mehr`, "", ohneFahrt(f, n)) : ruhig(`${n} ist an dem Tag nicht mehr dort eingeteilt. Aussteigen passt.`); },
  fg_fahrer: ({ f, neu }, W) => {
    const alt = f.fahrer || {}, n = txt(neu && neu.name) || "Die Person"; if (gleich(alt, neu)) return ruhig(`${n} fährt schon.`);
    const andere = L(W.fgs).find((x) => x.id !== f.id && !x.deletedAt && tagVon(x.datum) === tagVon(f.datum) && x.status === "Bestätigt" && crew(x).some((p) => gleich(p, neu))) || L(W.hand).find((x) => !x.deletedAt && tagVon(x.datum) === tagVon(f.datum) && !gleich({ maId: x.fahrerId, name: x.fahrerName }, neu) && crew(x).some((p) => gleich(p, neu))); if (andere) return folgen(n, `fährt an dem Tag schon nach ${txt(andere.baustelle)}`, "So lässt sich der Wechsel nicht speichern. Wähl bitte jemand anderen.");
    if (W.scheine && txt(neu && neu.maId)) { const s = fahrbereitAm(W.scheine[neu.maId] || null, tagVon(f.datum)); if (!s.fahrbereit) return folgen(n, s.status === "abgelaufen" ? "hat an dem Tag keinen gültigen Führerschein mehr" : "hat keinen Führerschein in der App", s.status === "abgelaufen" ? "So lässt sich der Wechsel nicht speichern. Wähl bitte jemand anderen." : "Frag bitte zuerst danach und trag ihn im Fuhrpark ein."); }
    const rest = L(f.mitfahrer).filter((p) => !gleich(p, neu)).length, plan = dort(f, W), bleibt = plan && plan.some((x) => gleich(x, alt)); const satz = `${n} fährt ${wohin(f)}${rest ? ` und nimmt ${rest === 1 ? "eine Person" : `${rest} Personen`} mit` : ""}.`;
    return bleibt ? folgen(txt(alt.name) || "Der bisherige Fahrer", "ist an dem Tag weiter dort eingeteilt und braucht danach einen Platz im Auto", satz, tagVon(f.datum) >= W.heute ? ohneFahrt(f, txt(alt.name)) : {}) : ruhig(`${satz} Alle bekommen Bescheid.`);
  },
  fg_nein: ({ v }, W) => {   // 25.12. : « jede für sich » war geraten. Ohne gültigen Führerschein fährt niemand allein : diese Personen werden genannt, mit einem Schritt
    const n = crew(v).length, km = Number(v.kmErsparnis), mehr = km > 0 ? `Zusammen wären es ${Math.round(km)} km weniger.` : "", plan = tagVon(v.datum) >= W.heute ? dort(v, W) : null;
    const l = plan && W.scheine ? crew(v).filter((p) => txt(p.maId) && txt(p.name) && plan.some((x) => gleich(x, p)) && !fahrbereitAm(W.scheine[p.maId] || null, tagVon(v.datum)).fahrbereit).map((p) => txt(p.name)) : [];
    if (!l.length) return ruhig([`${n > 1 ? `${n} Personen haben dann keine gemeinsame Fahrt` : "Es bleibt, wie es ist"}, ${wohin(v)}.`, mehr].filter(Boolean).join(" "));
    return folgen(l.length === 1 ? l[0] : l.length, `${l.length === 1 ? "hat" : "Personen haben"} danach ${wohin(v)} keine Fahrt und keinen gültigen Führerschein in der App`, "", { ...ohneFahrt(v), teile: l.map((x) => ({ key: x, label: x, text: `Ist ${wohin(v).replace(" nach ", " in ")} eingeteilt.` })) });
  },
};

// ---------- Abweichung ----------
const SCHRITT = { bewertung: "die Bewertung", sofortmassnahme: "die Sofortmaßnahme", ursache: "die Ursache", ursache_unvollstaendig: "die Ursache, noch nicht vollständig", massnahmen: "die Maßnahme", korrektur: "die Erledigung der Maßnahme", wirksamkeit: "die Prüfung der Wirkung" };
const offenNach = (n, tut) => L(n.fehlendeSchritte).filter((s) => s !== "abschluss" && !tut.includes(s)), nochZuTun = (l) => { const w = l.map((s) => SCHRITT[s]).filter(Boolean); return w.length ? `Danach ${w.length === 1 ? "fehlt" : "fehlen"} noch: ${w.join(", ")}.` : "Danach kann der Fall geschlossen werden."; };
const lebend = (n) => L(n.massnahmen).filter((m) => !m.zurueckgezogenAm), neueMassnahme = (n) => [{ ursache: "abweichung", loesung: "nk-massnahme", dinge: [{ id: `abweichung:${n.id}`, name: txt(n.titel) }] }];
const NK = {
  nk_bewerten: ({ n }) => ruhig(nochZuTun(offenNach(n, ["bewertung"]))),
  nk_sofort: ({ n }) => ruhig(nochZuTun(offenNach(n, ["sofortmassnahme"]))),
  nk_ursache: ({ n }) => ruhig(nochZuTun(offenNach(n, ["ursache", "ursache_unvollstaendig"]))),
  nk_massnahme: ({ n }) => ruhig(`Die verantwortliche Person bekommt die Maßnahme mit ihrer Frist. ${nochZuTun([...new Set([...offenNach(n, ["massnahmen", "wirksamkeit"]), "korrektur", "wirksamkeit"])])}`),
  nk_erledigt: ({ n, massnahmeId }) => { const r = lebend(n).filter((m) => m.id !== massnahmeId && !m.gemeldetAm).length; return ruhig(r ? `${r === 1 ? "Eine andere Maßnahme ist" : `${r} andere Maßnahmen sind`} danach noch offen.` : nochZuTun([...offenNach(n, ["korrektur", "wirksamkeit"]), "wirksamkeit"])); },
  nk_zurueck: ({ n, massnahmeId }) => (lebend(n).some((m) => m.id !== massnahmeId) ? ruhig("Die anderen Maßnahmen dieser Abweichung bleiben.") : folgen("Keine Maßnahme", "bleibt für diese Abweichung übrig", "", mit("neue Maßnahme festlegen", "Die Einsatzleitung bekommt eine neue: in Ordnung bringen, in 3, 7 oder 14 Tagen je nach Schwere.", neueMassnahme(n)))),
  nk_wirksam: ({ n, wirksam }) => (wirksam === "nein" ? folgen("Nicht gewirkt:", "die Abweichung bleibt offen", "", mit("neue Maßnahme festlegen", "Es braucht eine andere Maßnahme.", neueMassnahme(n))) : wirksam ? ruhig(nochZuTun(offenNach(n, ["wirksamkeit"]))) : null),
  nk_schliessen: ({ n }) => { const o = lebend(n).filter((m) => !m.gemeldetAm).length; return ruhig(o ? `${o === 1 ? "Eine Maßnahme ist" : `${o} Maßnahmen sind`} noch nicht erledigt gemeldet. Geschlossen erinnert daran niemand mehr.` : "Der Fall verschwindet aus den offenen Abweichungen und bleibt im Register."); },
  nk_wieder: () => ruhig("Der Fall steht danach wieder bei den offenen Abweichungen."),
  nk_erklaerung: () => ruhig("Die Person bekommt deine Frage aufs Telefon. Der Fall wartet auf ihre Antwort."),
  nk_erklaerung_zurueck: () => ruhig("Die Person muss nicht mehr antworten."),
};

// ---------- Rechnung ----------
const aufgabe = (e) => [{ ursache: "rechnung", loesung: "aufgabe-rechnung", dinge: [{ id: `ergebnis:${txt(e.title)}`, name: txt(e.title), grund: "Rechnung neu zuordnen" }] }];
const RE = {
  re_auf: ({ e }) => { const b = Number(((e.erloes || {}).betrag) ?? e.betrag), t = L(e.tage).length; return folgen(txt(e.title), `hat danach keine Rechnung mehr${t ? ` für ${t === 1 ? "einen Tag" : `${t} Tage`}` : ""}${b > 0 ? `, ${euro(b)} zählen dort nicht mehr als Erlös` : ""}`, "", mit("Aufgabe anlegen", "Eine Aufgabe erinnert daran, die Rechnung neu zuzuordnen.", aufgabe(e))); },
  re_nein: ({ e }) => folgen(txt(e.title), "bleibt danach ohne Rechnung", "", mit("Aufgabe anlegen", "Eine Aufgabe erinnert daran, die richtige Rechnung zuzuordnen.", aufgabe(e))),
};

export const VIER_GESTEN = Object.freeze([...Object.keys(UK), "uk_status", ...Object.keys(FG), ...Object.keys(NK), ...Object.keys(RE)]);
/** Was für eine Geste gelesen werden muss : « uk » die Häuser, « fg » Plan und Fahrten, sonst reicht, was der Schirm in der Hand hält. */
export function vierFolge(was, d, W = {}) {
  if (UK[was] || was === "uk_status") return Array.isArray(W.weeks) && W.haeuser ? unterkunft(was, d, W) : null; if (FG[was]) return (d.f || d.v) && Array.isArray(W.weeks) ? FG[was](d, W) : null;
  if (NK[was]) return d.n ? NK[was](d) : null; return RE[was] && d.e ? RE[was](d) : null;
}
