// ============================================================
//  PLANSPIEL 1222 · ville-passation (K5) — VON DER PROBE BIS ZUM EURO, PUR (audit du Chef AU-8.7 ; reprise AU-8.5).
//  Un cas = une Schicht sur laquelle une décision a été prise (« Übernehmen », le journal du Verlauf). Sept pièces, chacune jugée par
//  SA source : une action technique réussie ne valide que la sienne. Sources déjà lues : le journal (hand/tagebuchLesen.js) et
//  l'état commun de la ville (stunde/ : stufen 2 à 5 d'une Schicht, ses conditions). Pas lu = « nicht gelesen », jamais 0.
//  Ni nom de personne, ni montant.
// ============================================================
const liste = (v) => (Array.isArray(v) ? v : []);
const txt = (v) => (v == null ? "" : String(v)).trim();
const DA = new Set(["erledigt", "zum_teil"]), LIEGT = new Set(["wartet", "nicht_bestaetigt"]);
const BEDINGUNG = { person_regel: "Papiere der Person", einweisung: "Einweisung", fahrzeug: "Fahrzeug und Fahrer", fahrt: "Fahrt", unterkunft: "Unterkunft", material: "Material", kraftstoff: "Kraftstoff", system: "Zugang zur App" };
const GESTE = { "plan.ersatz": "Ersatz einsetzen", "plan.besetzen": "Person einplanen", "plan.senden": "Plan senden", "schicht.bestaetigen": "Schicht bestätigen", "aufgabe.zuweisen": "Aufgabe zuweisen", "ln.anfordern": "Nachweis anfordern",
  "fahrzeug.zuordnen": "Fahrzeug zuordnen", "fahrt.mitfahren": "Mitfahren lassen", "fahrt.aussteigen": "Aus der Fahrt nehmen", "fahrt.fahrer": "Fahrer wechseln", "unterkunft.belegen": "Unterkunft geben", "material.ausgeben": "Material ausgeben", "ablauf.weitergeben": "Vorgang weitergeben" };
export const gestenName = (art) => GESTE[art] || "Anderer Schritt";
export const STATIONEN7 = Object.freeze(["Vorhergesagt", "Übergeben", "Angenommen", "Besetzung geprüft", "Gearbeitet", "Nachweis angenommen", "In Euro"]);

const zelleVon = (fall) => { const m = /^(.*)_(\d+)_(\d+)_(\d+)$/.exec(txt(fall)); return m ? { weekTag: m[1], block: Number(m[2]), tag: Number(m[3]), pi: Number(m[4]) } : null; };
const schichtZu = (schichten, fall) => (Array.isArray(schichten) ? schichten.find((s) => s && (s.id === fall || txt(s.id).startsWith(`${fall}_`))) || null : null);
const zeitText = (iso) => { const d = new Date(iso); return Number.isNaN(d.getTime()) ? "Zeit nicht gelesen" : `${d.toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Europe/Berlin" })}, ${d.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" })}`; };
const datumText = (iso) => (/^\d{4}-\d{2}-\d{2}/.test(txt(iso)) ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}` : "Tag nicht gelesen");
const std = (x) => `${(Math.round(x * 10) / 10).toFixed(1).replace(/\.0$/, "").replace(".", ",")} Std.`;

const st = (titel, stand, text) => ({ titel, stand, text });
const JA_NEIN = { ja: "fertig", offen: "hier", nein: "fehlt" };
/** Les sept pièces d'un cas. `s` = la Schicht de l'état commun, ou null (pas dans la semaine lue). */
export function stationen7({ e, schritt, s, heute, person = "" }) {
  const d = e.details || {}, h = Number.isFinite(d.erwartetStunden) ? d.erwartetStunden : null, weg = !s, kommt = !!s && s.datum > heute;
  const NG = "Nicht gelesen: diese Woche ist gerade nicht geöffnet.", stufe = (nr) => (weg ? null : s.stufen && s.stufen[nr]);
  const aus = (nr, titel, ja, offen, nein, vorher) => { const x = stufe(nr); return weg ? st(titel, "ungelesen", NG) : !s.besetzt ? st(titel, "offen", "Erst muss jemand in der Schicht stehen.") : kommt && nr > 3 ? st(titel, "offen", vorher) : x ? st(titel, JA_NEIN[x], x === "ja" ? ja : x === "offen" ? offen : nein) : st(titel, "ungelesen", "Nicht gelesen."); };
  const bed = weg || !s.bedingungen ? null : Object.entries(s.bedingungen), zu = bed ? bed.filter(([, v]) => v === "blockiert").map(([k]) => BEDINGUNG[k] || k) : [], ng = bed ? bed.filter(([, v]) => v == null).map(([k]) => BEDINGUNG[k] || k) : [];
  return [
    h != null ? st(STATIONEN7[0], "fertig", h >= 0 ? `Die Probe sagt: ${std(h)} weniger verloren. Das ist eine Schätzung.` : `Die Probe sagt: ${std(-h)} mehr verloren. Das ist eine Schätzung.`) : st(STATIONEN7[0], "offen", d.simuliertAm ? "Die Probe hat keine Stunden genannt." : "Ohne Probe entschieden. Es gibt keine Vorhersage."),
    DA.has(schritt.stand) ? st(STATIONEN7[1], "fertig", `${gestenName(schritt.art)}: eingetragen am ${zeitText(e.ts)}.`) : LIEGT.has(schritt.stand) ? st(STATIONEN7[1], "hier", schritt.stand === "wartet" ? "Noch nicht gesendet. Es geht raus, sobald wieder Netz da ist." : "Der Server hat nicht geantwortet. Bitte erst prüfen.") : st(STATIONEN7[1], "fehlt", schritt.stand === "ausgelassen" ? `${gestenName(schritt.art)}: nicht begonnen.` : `${gestenName(schritt.art)}: nicht gegangen.`),
    aus(3, STATIONEN7[2], "Die Schicht ist bestätigt.", "Gefragt, aber noch keine Antwort.", "Nicht bestätigt."),
    weg ? st(STATIONEN7[3], "ungelesen", NG) : !s.besetzt ? st(STATIONEN7[3], "fehlt", person ? "Die Schicht zählt so nicht: storniert oder als Ausfall eingetragen." : "In der Schicht steht niemand.") : zu.length ? st(STATIONEN7[3], "fehlt", `Besetzt, aber es hält noch: ${zu.join(", ")}.`) : ng.length || !bed ? st(STATIONEN7[3], "ungelesen", `Besetzt. Nicht gelesen: ${ng.join(", ") || "alles, was die Schicht braucht"}.`) : st(STATIONEN7[3], "fertig", "Besetzt, und nichts hält die Schicht auf."),
    aus(4, STATIONEN7[4], "Als gearbeitet gemeldet.", "Vorbei, aber noch nicht gemeldet.", "Nicht gearbeitet.", `Die Schicht kommt noch: ${datumText(s && s.datum)}.`),
    aus(5, STATIONEN7[5], "Der Nachweis ist geprüft und angenommen.", "Der Nachweis ist noch nicht angenommen.", "Es gibt keinen angenommenen Nachweis.", "Kommt nach der Schicht."),
    st(STATIONEN7[6], "ungelesen", "Nicht berechnet: für eine einzelne Schicht ist kein Preis hinterlegt. Euro gibt es nur je Baustelle, im Haus Finanzen."),
  ];
}

const AKTION = new Set(["szenario_uebernommen", "planspiel_geste"]), GLEICH = { "plan.ersatz": "plan.besetzen" };   // le même manque : quelqu'un d'autre fait la Schicht
const schluessel = (x) => `${GLEICH[x.art] || x.art}|${txt(x.fall)}`;
/** L'histoire d'une Schicht, du plus ancien au plus récent : ce qui est fait reste fait, un nouvel essai remplace l'essai raté, jamais la prévision. */
function geschichte(alt, fall) {
  const M = new Map(); let erwartet = null, simuliertAm = null, mal = 0;
  for (const e of alt) {
    const d = e.details || {}, l = liste(d.schritte).filter((x) => x && x.stand !== "zurueckgenommen"), dabei = l.some((x) => x.fall === fall);
    if (dabei) { mal += 1; if (Number.isFinite(d.erwartetStunden)) erwartet = d.erwartetStunden; simuliertAm = d.simuliertAm || simuliertAm; }
    for (const x of l) { const k = schluessel(x), v = M.get(k); if (dabei ? !(v && DA.has(v.stand) && !DA.has(x.stand)) : v && x.fall && !DA.has(v.stand) && DA.has(x.stand)) M.set(k, { ...x, ts: e.ts }); }
  }
  return { schritte: [...M.values()], erwartet, simuliertAm, mal };
}
/**
 * Pur : le journal + l'état commun → { faelle, ohneSchicht }. null : le journal n'est pas lu. Une Schicht = UN cas, avec toute son histoire
 * (`mal` = combien de décisions). Une décision reprise (« Rückgängig ») ne compte plus. `zelleIn` : la case du plan ouvert ({ person, datum,
 * baustelle } ; null = semaine pas ouverte) : une case vide n'est pas dans l'état commun, elle n'est pourtant pas « nicht gelesen ».
 */
export function faelleAus(eintraege, { schichten = null, heute = "", zelleIn = null } = {}) {
  if (!Array.isArray(eintraege)) return null;
  const weg = new Set(eintraege.filter((e) => e && /zurueck/.test(txt(e.aktion)) && e.nachher === "zurueck").map((e) => e.ref));
  const alt = eintraege.filter((e) => e && AKTION.has(e.aktion) && !weg.has(e.ref)).sort((a, b) => txt(a.ts).localeCompare(txt(b.ts)));
  const zellen = (e) => liste((e.details || {}).schritte).filter((x) => x && x.stand !== "zurueckgenommen" && zelleVon(x.fall)).map((x) => x.fall);
  const faelle = [...new Set([...alt].reverse().flatMap(zellen))].map((fall) => {
    const g = geschichte(alt, fall), eigene = g.schritte.filter((x) => x.fall === fall).sort((a, b) => txt(b.ts).localeCompare(txt(a.ts))), schritt = eigene.find((x) => !DA.has(x.stand)) || eigene[0];
    const da = schichtZu(schichten, fall), z = (!da || !da.besetzt) && zelleIn ? zelleIn(zelleVon(fall)) : null, s = da || (z ? { datum: z.datum, baustelle: z.baustelle, besetzt: false } : null), person = s && !s.besetzt && z ? txt(z.person) : "";
    const raeume = stationen7({ e: { ts: schritt.ts, details: { erwartetStunden: g.erwartet, simuliertAm: g.simuliertAm } }, schritt, s, heute, person });
    return { id: fall, mal: g.mal, ts: schritt.ts, titel: s ? `${txt(s.baustelle) || "Baustelle nicht gelesen"}, ${datumText(s.datum)}` : "Schicht aus einer anderen Woche", zeit: s && s.zeit && s.zeit.von ? `${s.zeit.von} bis ${s.zeit.bis || "offen"}` : "", stunden: s && Number.isFinite(s.stunden) ? std(s.stunden) : "",
      raeume, fertig: raeume.filter((r) => r.stand === "fertig").length, eng: raeume.some((r) => r.stand === "fehlt"), rest: restVon(g.schritte), objekt: s ? { typ: "schicht", id: fall, ...zelleVon(fall), besetzt: s.besetzt, ...(person ? { person } : null) } : null };
  });
  return { faelle, ohneSchicht: alt.filter((e) => !zellen(e).length).length };
}
/** AU-8.5 : ce qui est fait, l'étape fautive, ce qui n'a pas commencé. null si tout est fait. */
export function restVon(schritte) {
  const l = liste(schritte); if (l.every((x) => DA.has(x.stand) || x.stand === "zurueckgenommen")) return null;
  const n = (f) => l.filter(f).map((x) => gestenName(x.art));
  return { fertig: n((x) => DA.has(x.stand)), fehler: n((x) => !DA.has(x.stand) && x.stand !== "ausgelassen" && x.stand !== "zurueckgenommen"), still: n((x) => x.stand === "ausgelassen") };
}
