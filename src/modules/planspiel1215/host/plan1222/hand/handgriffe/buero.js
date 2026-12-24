// ============================================================
//  PLAN 1222 · HAND — LE BUREAU : Nachtrag, Antrag, LN, Material, Aufgabe, et ce qui reste à la main (Lexoffice, 14.12).
//  Paie, Vorschuss, Urlaub et Krankmeldung ne passent jamais ici : l'écran réel s'ouvre, et la carte le dit.
// ============================================================
import { ART } from "../_vertrag.js";
import { txt, gleich, datum, wocheText, HandNein, RUECK_GRUND } from "../form.js";

const NACHTRAG = { bereich: "nachtrag", neu: [["projekte"], ["nachtraege"]], ziel: () => ({ view: "projekte" }), zielName: "Projekte & Nachträge" };
export const nachtragErfassen = { ...NACHTRAG, art: ART.nachtragErfassen, titel: "Nachtrag erfassen",
  async lesen(w, p) {
    const r = (await p.projekte()).repo, [pr, na] = await Promise.all([r.liste(), r.nachtraege()]);
    if (!Array.isArray(pr) || !Array.isArray(na)) return null;
    const x = pr.find((y) => y.id === w.projektId);
    return { projekt: x ? txt(x.name || x.titel || x.nr) || "Projekt" : "", gleiche: na.filter((n) => n.projektId === w.projektId && gleich(n.betreff, w.betreff) && n.status !== "storniert").length };
  },
  pruefen: (w, l) => (!l.projekt ? "Dieses Projekt gibt es nicht mehr." : l.gleiche ? "Zu diesem Projekt gibt es schon einen Nachtrag mit diesem Betreff." : ""),
  satz: (w, l) => `Neuer Nachtrag „${w.betreff}“ im Projekt ${(l && l.projekt) || "nicht gelesen"}. Er ist erst erfasst, beim Kunden kommt noch nichts an.`,
  betroffen: (w, l) => [l && l.projekt],
  zurueck: { moeglich: true, satz: "Rückgängig möglich: der Nachtrag wird storniert und bleibt im Verlauf sichtbar." },
  async tun(w, l, p) {
    const n = await (await p.projekte()).repo.nachtragErfassen({ projektId: w.projektId, betreff: w.betreff, begruendung: w.begruendung, typ: w.typ || "frei", menge: w.menge || 0, einheit: w.einheit || "", betrag: w.betrag || 0, nrKunde: w.nrKunde || "", clientRequestId: p.ruf }, p.wer().name);
    if (n && n.schonVorhanden) throw new HandNein("Diesen Nachtrag gibt es schon.");
    return { merk: { id: n && n.id }, schluessel: ["state:nachtraege"] };
  },
  rueck: (w, m, p) => bewegen(m.id, "storniert", { notiz: RUECK_GRUND }, p) };
async function bewegen(id, status, mehr, p) {
  const b = await p.projekte(), nachtrag = ((await b.repo.nachtraege()) || []).find((n) => n.id === id), a = p.wer();
  if (!nachtrag) throw new HandNein("Diesen Nachtrag gibt es nicht mehr.");
  await b.bewegen({ nachtrag, status, akteur: a.name, drole: a.drole, ...mehr });
}
const RUECKWEG = { pruefung: { erfasst: 1 }, eingereicht: { pruefung: 1 } };   // les seuls retours que le circuit de l'app connaît
export const nachtragStatus = { ...NACHTRAG, art: ART.nachtragStatus, titel: "Nachtrag weiterschieben",
  bereichVon: (w) => (w.status === "genehmigt" || w.status === "abgelehnt" ? "nachtrag_entscheiden" : "nachtrag"),
  async lesen(w, p) {
    const b = await p.projekte(), l = await b.repo.nachtraege();
    if (!Array.isArray(l)) return null;
    const n = l.find((x) => x.id === w.nachtragId);
    return n ? { betreff: txt(n.betreff) || "Nachtrag", status: n.status, stand: b.wort[n.status] || n.status, neu: b.wort[w.status] || w.status, weg: b.naechste(n.status).includes(w.status) } : { betreff: "", status: "" };
  },
  pruefen: (w, l) => (!l.betreff ? "Diesen Nachtrag gibt es nicht mehr." : l.status === w.status ? `Der Nachtrag steht schon auf „${l.stand}“.` : !l.weg ? `Von „${l.stand}“ geht es nicht direkt nach „${l.neu}“.`
    : (w.status === "abgelehnt" || w.status === "storniert") && !txt(w.notiz) ? { fehlt: "Bitte einen Grund angeben." } : w.status === "abgerechnet" && !txt(w.rechnungNr) ? { fehlt: "Bitte die Rechnungsnummer angeben." } : ""),
  satz: (w, l) => `Nachtrag „${(l && l.betreff) || "nicht gelesen"}“: ${(l && l.stand) || "nicht gelesen"} → ${(l && l.neu) || w.status}.`,
  betroffen: (w, l) => [l && l.betreff],
  zurueck: (w, l) => (l && (RUECKWEG[w.status] || {})[l.status] ? { moeglich: true, satz: "Rückgängig möglich: der Nachtrag geht einen Schritt zurück." } : { moeglich: false, satz: "Nicht rückgängig: dieser Schritt hat in der App keinen Rückweg." }),
  async tun(w, l, p) { await bewegen(w.nachtragId, w.status, { notiz: w.notiz || "", rechnungNr: w.rechnungNr || "" }, p); return { merk: (RUECKWEG[w.status] || {})[l.status] ? { status: l.status } : null, schluessel: ["state:nachtraege"] }; },
  rueck: (w, m, p) => bewegen(w.nachtragId, m.status, { notiz: RUECK_GRUND }, p) };

const TYP = { tausch: "Tausch", vorschuss: "Vorschuss" };
export const antrag = { art: ART.antrag, titel: "Antrag entscheiden", bereich: null, neu: [["sonstige_antraege"]],
  async lesen(w, p) {
    const b = await p.antraege(), s = await b.repo.uebersicht();
    if (!s || !Array.isArray(s.antraege)) return null;
    const a = s.antraege.find((x) => x.id === w.antragId);
    return a ? { typ: a.typ, status: a.status, name: txt(a.name || a.maName), recht: b.darf(p.wer().drole, a.typ) === true } : { typ: "", status: "", name: "", recht: null };
  },
  pruefen(w, l) {
    if (!l.typ) return { schirm: "Urlaub und Krankmeldung werden im Schirm „Anträge“ entschieden, dort wirkt die Entscheidung auch auf den Plan." };
    if (/vorschuss|lohn/i.test(l.typ)) return { schirm: "Geld an Mitarbeitende wird nur im Schirm „Anträge“ entschieden." };
    if (!["genehmigt", "abgelehnt"].includes(w.status)) return { fehlt: "Bitte „genehmigt“ oder „abgelehnt“ wählen." };
    if (l.status === "genehmigt" || l.status === "abgelehnt") return "Dieser Antrag ist schon entschieden.";
    if (l.recht === false) return { ohneRecht: "Nur die zuständige Stelle entscheidet diesen Antrag." };
    return w.status === "abgelehnt" && !txt(w.notiz) ? { fehlt: "Bitte einen Grund angeben." } : "";
  },
  satz: (w, l) => `Antrag${l && l.typ ? ` (${TYP[l.typ] || l.typ})` : ""}${l && l.name ? ` von ${l.name}` : ""} wird ${w.status}. Die Person bekommt Bescheid.`,
  betroffen: (w, l) => [l && l.name],
  zurueck: { moeglich: true, satz: "Rückgängig möglich: der Antrag steht dann wieder in Prüfung." },
  async tun(w, l, p) { await (await p.antraege()).repo.antragBearbeiten({ id: w.antragId, status: w.status, notiz: w.notiz || "", bearbeitetVon: p.wer().drole }); return { merk: { status: w.status }, schluessel: ["state:sonstige_antraege"] }; },
  async rueck(w, m, p) {
    const r = (await p.antraege()).repo, a = p.wer();
    if (m.status === "genehmigt") await r.genehmigungZuruecknehmen({ id: w.antragId, grund: RUECK_GRUND, akteur: a.name, rolle: a.drole });
    else await r.antragBearbeiten({ id: w.antragId, status: "pruefung", notiz: RUECK_GRUND, bearbeitetVon: a.drole });
  },
  ziel: () => ({ view: "antr" }), zielName: "Anträge" };

export const lnAnfordern = { art: ART.lnAnfordern, titel: "Leistungsnachweis anfordern", bereich: "ln_anforderung", neu: [["ln"], ["lnanfragen"]],
  async lesen(w, p) {
    const f = p.fenster(), [b, woche] = await Promise.all([p.ln(), p.woche(w.weekTag)]);
    if (!woche || !f || !f.stammdaten) return null;
    const box = b.boxen(woche, f.lnState || {}, f.stammdaten).find((x) => x.bi === Number(w.block));
    if (!box) return { titel: "", key: "" };
    const v = b.verantwortliche(woche, box.bi, f.stammdaten), a = ((await b.repo.list()) || []).find((x) => x.key === box.key && x.status === "offen");
    return { titel: box.title, key: box.key, an: v.personen.map((x) => x.name).join(", "), mahnungen: a ? Number(a.mahnungen) || 0 : null };
  },
  pruefen: (w, l) => (!l.titel ? "Diese Baustelle steht nicht mehr im Wochenplan." : !l.an ? "Auf dieser Baustelle ist niemand eingeplant." : ""),
  satz: (w, l) => (l && l.mahnungen != null ? `Erinnerung an den Leistungsnachweis für ${l.titel}, ${wocheText(w.weekTag)}.` : `Leistungsnachweis für ${(l && l.titel) || "nicht gelesen"}, ${wocheText(w.weekTag)}, wird angefordert.`),
  betroffen: (w, l) => (l && l.an ? l.an.split(", ") : []),
  zurueck: (w, l) => (l && l.mahnungen == null ? { moeglich: true, satz: "Rückgängig möglich: die Anforderung wird geschlossen. Die Nachricht selbst bleibt gesendet." } : { moeglich: false, satz: "Nicht rückgängig: eine Erinnerung bleibt gesendet." }),
  async tun(w, l, p) {
    const b = await p.ln(), woche = await p.woche(w.weekTag), f = p.fenster(), iso = p.iso;
    const box = woche && b.boxen(woche, f.lnState || {}, f.stammdaten).find((x) => x.bi === Number(w.block));
    if (!box) throw new HandNein("Diese Baustelle steht nicht mehr im Wochenplan.");
    const v = b.verantwortliche(woche, box.bi, f.stammdaten);
    await b.repo.anfordern({ key: box.key, tag: w.weekTag, bi: box.bi, titel: box.title, anr: box.anr, von: iso(box.von), bis: iso(box.bis), wer: p.wer().name, empfaenger: v.personen, ganzesTeam: v.ganzesTeam, clientRequestId: `anf:${box.key}:${l.mahnungen ?? "neu"}` });
    return { merk: l.mahnungen == null ? { key: box.key } : null, schluessel: ["state:lnanfragen"] };
  },
  async rueck(w, m, p) { await (await p.ln()).repo.erledigen({ key: m.key, grund: RUECK_GRUND }); },
  ziel: (w, l) => ({ view: "ln", lnKey: l && l.key, weekTag: w.weekTag }), zielName: "Leistungsnachweise" };

export const material = { art: ART.material, titel: "Material ausgeben", bereich: "material", neu: [["material"]],
  async lesen(w, p) {
    const f = p.fenster(), b = await p.material(), s = await b.repo.uebersicht();
    if (!s || !Array.isArray(s.inventar) || !f || !Array.isArray(f.weeks)) return null;
    const a = s.inventar.find((x) => x.id === w.artikelId), da = b.baustellen(f.weeks);
    return a ? { artikel: txt(a.name), einheit: txt(a.einheit) || "Stück", imLager: b.stand(a, s.bewegungen || [], { verbrauch: s.verbrauch }).imLager, bewegungen: (s.bewegungen || []).filter((x) => x.artikelId === a.id).length, baustelleDa: da.some((x) => gleich(x, w.baustelle)),
      geplant: b.geplant(f.weeks, w.baustelle, (f.stammdaten || {}).mitarbeiter || []).some((n) => gleich(n, w.empfaenger)) } : { artikel: "" };
  },
  pruefen: (w, l) => (!l.artikel ? "Diesen Artikel gibt es nicht mehr." : !(Number(w.menge) > 0) ? { fehlt: "Bitte eine Menge über 0 angeben." } : Number(w.menge) > l.imLager ? `Im Lager sind nur ${l.imLager} ${l.einheit}.` : !l.baustelleDa ? "Diese Baustelle steht nicht im Wochenplan."
    : !l.geplant && !txt(w.grund) ? { fehlt: `${w.empfaenger} ist auf dieser Baustelle nicht eingeplant. Bitte einen Grund angeben.` } : ""),
  satz: (w, l) => `${w.menge} ${(l && l.einheit) || ""} ${(l && l.artikel) || "Material"} geht an ${w.empfaenger} für ${w.baustelle}.`.replace(/ {2,}/g, " "),
  betroffen: (w) => [w.empfaenger],
  zurueck: { moeglich: true, satz: "Rückgängig möglich: die Ausgabe wird storniert." },
  async tun(w, l, p) {
    const b = await p.material(), a = p.wer(), f = p.fenster();
    const r = await b.ausgeben({ buchung: { artikelId: w.artikelId, typ: "ausgabe", baustelle: w.baustelle, menge: Number(w.menge), wer: a.name, empfaenger: w.empfaenger, empfaengerId: w.empfaengerId,
      gueltigeBaustellen: b.baustellen(f.weeks), empfaengerGeplant: l.geplant, abweichungGrund: w.grund || "", clientRequestId: p.ruf }, drole: a.drole, overrides: p.rechte() });
    const id = r && r.ergebnis && r.ergebnis.id;
    return { merk: id ? { id } : null, schluessel: ["state:material"] };
  },
  async rueck(w, m, p) { const a = p.wer(); await (await p.material()).repo.ausgabeStornieren(m.id, a.name, RUECK_GRUND, { rolle: a.drole, schreibRechte: p.rechte() }); },
  ziel: () => ({ view: "material" }), zielName: "Material" };

export const aufgabe = { art: ART.aufgabe, titel: "Aufgabe zuweisen", bereich: "koordination", neu: [["koordination"]],
  async lesen(w, p) {
    const s = await (await p.koordination()).uebersicht({ drole: p.wer().drole, akteur: p.wer().name, schreibRechte: p.rechte() });
    return s && Array.isArray(s.todos) ? { gleiche: s.todos.filter((t) => t.status !== "erledigt" && t.besitzerRolle === w.besitzerRolle && gleich(t.titel, w.titel)).length } : null;
  },
  schonDa: (w, l) => (l.gleiche ? "Diese Aufgabe ist schon offen." : ""),
  pruefen: (w, l) => (l.gleiche ? "Diese Aufgabe ist schon offen." : ""),
  satz: (w, l, p) => `${p.profilName(w.besitzerRolle)} bekommt die Aufgabe „${w.titel}“ bis ${datum(w.deadline)}.`,
  // la date manque encore : dire quand même qui reçoit quoi, sinon le pas ne dit que « Aufgabe zuweisen »
  satzOhne: (w, p, fehlt) => (fehlt.join() === "deadline" ? `${p.profilName(w.besitzerRolle)} bekommt die Aufgabe „${w.titel}“.` : ""),
  betroffen: (w, l, p) => [p.profilName(w.besitzerRolle)],
  zurueck: { moeglich: true, satz: "Rückgängig möglich: die Aufgabe wird gelöscht." },
  async tun(w, l, p) {
    const r = await (await p.koordination()).todoSpeichern({ clientRequestId: p.ruf, besitzerRolle: w.besitzerRolle, titel: txt(w.titel), beschreibung: txt(w.beschreibung), prioritaet: w.prioritaet || "info", deadline: w.deadline ? new Date(w.deadline).toISOString() : null, quelle: "zugewiesen", zugewiesenVon: p.wer().name, gesetztVon: p.wer().drole });   // le PROFIL qui donne : lui seul peut la relire et la reprendre (aufgabePoseur)
    return { merk: r && r.id ? { id: r.id } : null, schluessel: ["state:koordination"] };
  },
  async rueck(w, m, p) { await (await p.koordination()).todoLoeschen(m.id, RUECK_GRUND, { rolle: p.wer().drole }); },
  ziel: () => ({ view: "todos" }), zielName: "Meine Aufgaben" };

export const lexoffice = { art: ART.lexoffice, titel: "Rechnung an Lexoffice", bereich: null, neu: [],
  lesen: async () => ({}), pruefen: () => ({ schirm: "Lexoffice läuft nie automatisch: ein Mensch löst es im Schirm „Kosten & Erlöse“ aus." }),
  satz: () => "Die Rechnung geht von Hand an Lexoffice.", betroffen: () => [], zurueck: { moeglich: false, satz: "Hier wird nichts gesendet." },
  tun: async () => { throw new HandNein("Lexoffice läuft nie automatisch."); }, ziel: () => ({ view: "finanzen" }), zielName: "Kosten & Erlöse" };
