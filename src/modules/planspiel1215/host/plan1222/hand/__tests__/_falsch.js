// Portes factices (aucune base, aucun réseau) : un petit monde inventé, et le journal de chaque appel.
export function falscheWelt(mehr = {}) {
  const ruf = [], welt = {
    drole: "chefin", rechte: true, wartet: false, kaputt: {},
    zelle: { abwesender: "Anton Beispiel", funktion: "150", block: "0", tag: "1", pi: "0", weekTag: "KW52", sid: "s1" },
    fz: [{ id: "f1", kennzeichen: "B-XX 1", mitarbeiterId: "m1" }], fzWer: { f1: "Anton Beispiel" },
    haeuser: [{ id: "u1", name: "Haus Nord", plaetze: 2, belegungen: [{ id: "b1", maId: "m1", name: "Anton Beispiel", von: "2026-12-01", bis: "", bett: "1" }] }],
    nachtraege: [{ id: "n1", projektId: "p1", betreff: "Zaun", status: "erfasst" }], antraege: [{ id: "a1", typ: "tausch", status: "offen", name: "Berta Muster" }, { id: "a2", typ: "vorschuss", status: "offen", name: "Berta Muster" }],
    anfragen: [], todos: [], bewegungen: [], vertretung: "teamleiter", status: "offen", ...mehr };
  const tun = (name, f) => async (...a) => { ruf.push([name, ...a]); if (welt.kaputt[name]) throw new Error(welt.kaputt[name]); return f ? f(...a) : undefined; };
  const week = { tag: "KW52", monday: new Date(2026, 11, 21), blocks: [{}] };
  const fenster = { week, weeks: [week], stammdaten: { mitarbeiter: [{ id: "m1", name: "Anton Beispiel" }, { id: "m2", name: "Berta Muster" }, { id: "m3", name: "Carl Probe" }] }, waState: {}, setMsgs() {}, setWaState() {}, lnState: {},
    antraege: [{ name: "Anton Beispiel", von: "2026-12-22", bis: "2026-12-23", status: "genehmigt" }], updateWeek: (t, f) => { ruf.push(["updateWeek", t]); f({}); },
    darf: (name, d, fn) => { if (!(d instanceof Date) || typeof fn !== "string") throw new Error("falscher Aufruf"); return name === "Carl Probe" ? { erlaubt: false, gruende: [{ code: "dokument", text: "Führerschein" }] } : { erlaubt: true, gruende: [] }; }, ziel: (z) => { ruf.push(["ziel", z]); return z.view !== "zu"; }, toast() {} };
  const p = {
    fenster: () => fenster, wer: () => ({ name: "Dora Leitung", drole: welt.drole, maId: null }), rechte: () => null, darf: () => welt.rechte, bereichName: (b) => b, profilName: (x) => x,
    wartet: () => welt.wartet, jetzt: () => new Date("2026-12-22T08:00:00Z"), warten: async () => {}, verlauf: tun("verlauf"), neuLesen: async () => {}, woche: async () => (welt.wocheWeg ? null : week),
    plan: async () => ({ zelle: () => "m1", einsetzen: (x, o) => { if (welt.zelle.abwesender !== o.abwesender) return { refus: { text: "x" } }; const alt = welt.zelle.abwesender; welt.zelle = { ...welt.zelle, abwesender: o.ersatz }; return { woche: x, vorher: { abgerechnet: alt }, nachher: { abgerechnet: o.ersatz } }; },
      zurueck: (x, o) => { if (welt.zelle.abwesender !== o.nachher.abgerechnet) return { refus: { text: "x" } }; welt.zelle = { ...welt.zelle, abwesender: o.vorher.abgerechnet }; return { woche: x, vorher: {}, nachher: {} }; }, lage: () => (welt.zelle ? { ...welt.zelle } : null), uebernehmen: () => true, kontext: (x) => ({ kette: "abwesenheit", kontext: x }), ketten: {
      vorbereiten: tun("vorbereiten", () => ({ kette: { id: "k1", schritte: [{ code: "plan_ersetzen", freigabe: null }] } })), freigeben: tun("freigeben", () => ({})),
      schrittAusfuehren: tun("schrittAusfuehren", ({ darfEingeplant }) => { if (welt.refus) return { refus: { code: "x", text: welt.refus } }; if (darfEingeplant({ name: "Berta Muster", maId: "m2", datum: "2026-12-22", funktion: "150" }) !== true) return { refus: { code: "ersatz", text: "Ersatz nicht planbar" } }; welt.zelle = { ...welt.zelle, abwesender: "Berta Muster" }; return { art: "erledigt", woche: week, ergebnis: { nachher: {} } }; }),
      schrittZurueckziehen: tun("schrittZurueckziehen", () => { welt.zelle = { ...welt.zelle, abwesender: "Anton Beispiel" }; return { art: "zurueckgezogen", woche: week }; }) } }),
    einplanen: async () => ({ bestaetigung: () => ({ marke: () => 0, warten: async () => (welt.stumm ? { ok: false, refus: { text: "Der Server hat das Speichern nicht bestätigt." } } : welt.serverNein ? { ok: false, hart: true, refus: { text: "Der Plan ist gesperrt — nichts wurde gespeichert." } } : { ok: true }) }), schonDa: () => !!welt.schonDa, monatZu: async () => !!welt.monatZu,
      idVon: (s, n, id) => id || "m9", stundenNein: () => welt.stundenNein || "", hatZugesagt: async () => !!welt.zugesagt, nichtMehrDabei: tun("nichtMehrDabei"),
      schreiben: (h) => tun("planSchreiben", (a) => { const v = h.weeks()[0]; if (v.blocks[a.block || 0] === undefined) throw new Error("Woche"); welt.zelle = { ...welt.zelle, abwesender: a.person }; return { ok: true, patch: {}, person: a.person }; }),
      zurueck: () => tun("planZuruecknehmen", () => { welt.zelle = { ...welt.zelle, abwesender: "" }; }) }),
    ablauf: async () => ({ ich: () => ({ kontoId: "k", name: "Dora Leitung", drole: welt.drole }), liste: async () => (welt.ablaufWeg ? { fehler: "nicht gelesen" } : { ketten: [{ kette: { id: "v1", kontext: { folge: { modell: { name: "Krankmeldung" } } } }, lage: welt.lage || [{ nr: 1, titel: "Prüfen", stand: "erledigt" }, { nr: 2, titel: "Ersatz suchen", stand: "wartet", funktion_name: "Einsatzleitung" }] }] }),
      leitungWeitergeben: tun("leitungWeitergeben", () => (welt.nein ? { refus: { text: welt.nein } } : { art: "erledigt" })), weitergeben: tun("weitergeben", () => ({ erledigt: "t", weitergegeben: "t2", eingetragen: true })) }),
    senden: async () => ({ lage: () => ({ zuSenden: welt.gesendet ? (welt.gesperrt || []) : ["Anton Beispiel", "Berta Muster"], einsaetze: [] }), senden: tun("senden", ({ toast }) => { if (welt.sendenNein) { toast("Abgebrochen", "info"); return false; } welt.gesendet = true; fenster.waState = {}; return true; }), melden() {} }),
    bestaetigung: async () => ({ einsaetze: () => [{ id: "KW52_0_1_0", block: 0, tag: 1, name: "Anton Beispiel", maId: "m1", von: "08:00", bis: "16:00" }], status: () => new Map([["KW52_0_1_0", { st: welt.status }]]), sKey: () => "b0:t1:p0", alleSchichten: () => [],
      bestaetigen: tun("bestaetigen", () => { welt.status = "bestaetigt"; }), monatZu: async () => !!welt.monatZu, repo: { list: async () => ({ conf: {}, conf2: {} }), antwort: tun("antwort", () => { welt.status = "offen"; }) } }),
    fuhrpark: async () => ({ uebersicht: async () => ({ fahrzeuge: welt.fz.map((x) => ({ ...x })), zuordnungen: welt.fz.map((f) => ({ fahrzeugId: f.id, mitarbeiterName: welt.fzWer[f.id] || "", bis: null })) }),
      zuordnen: tun("zuordnen", (x) => { const f = welt.fz.find((y) => y.id === x.fahrzeugId); if ((f.mitarbeiterId || null) !== x.erwartetMaId) throw new Error("inzwischen vergeben"); f.mitarbeiterId = x.mitarbeiterId; welt.fzWer[f.id] = x.mitarbeiterName; }) }),
    fahrten: async () => { const f = welt.fahrt || (welt.fahrt = { id: "x1", datum: "2026-12-23", baustelle: "Halle", plaetze: 2, mitfahrer: [] });
      return { fahrten: { liste: async () => [f], einsteigen: tun("einsteigen", (i, m) => { f.mitfahrer.push({ maId: m.maId, name: m.name }); }), aussteigen: tun("aussteigen", (i, m) => { f.mitfahrer = f.mitfahrer.filter((x) => x.maId !== m); }) },
        gemeinschaften: { liste: async () => [{ id: "g1", datum: "2026-12-23", fahrer: { maId: "m1", name: "Anton Beispiel" } }], fahrerWechseln: tun("fahrerWechseln") } }; },
    unterkunft: async () => ({ kuenftig: () => true, entfernen: tun("entfernen"), zuordnen: tun("belegen", ({ belegung }) => { welt.haeuser[0].belegungen.push({ id: "b9", ...belegung }); return { ergebnis: {}, auswirkungen: [] }; }),
      repo: { liste: async () => structuredClone(welt.haeuser), belegungAendern: tun("belegungAendern", (u, b, x) => Object.assign(welt.haeuser[0].belegungen.find((y) => y.id === b), x)), freigeben: tun("ausziehen", (u, b, bis) => { welt.haeuser[0].belegungen.find((y) => y.id === b).bis = bis; }), belegungWiederOeffnen: tun("wiederOeffnen", (u, b) => { welt.haeuser[0].belegungen.find((y) => y.id === b).bis = ""; }) } }),
    projekte: async () => ({ wort: { erfasst: "Erfasst", pruefung: "In Prüfung", eingereicht: "Eingereicht", storniert: "Storniert" }, naechste: (s) => ({ erfasst: ["pruefung", "storniert"], pruefung: ["eingereicht", "erfasst"] }[s] || []),
      bewegen: tun("bewegen", ({ nachtrag, status }) => { welt.nachtraege.find((n) => n.id === nachtrag.id).status = status; }), repo: { liste: async () => [{ id: "p1", name: "Projekt Eins" }], nachtraege: async () => welt.nachtraege.map((n) => ({ ...n })), nachtragErfassen: tun("nachtragErfassen", (x) => { const n = { id: "n9", status: "erfasst", ...x }; welt.nachtraege.push(n); return n; }) } }),
    antraege: async () => ({ darf: (d) => d === "chefin", repo: { uebersicht: async () => ({ antraege: welt.antraege.map((a) => ({ ...a })) }), antragBearbeiten: tun("antragBearbeiten", ({ id, status }) => { welt.antraege.find((a) => a.id === id).status = status; }), genehmigungZuruecknehmen: tun("genehmigungZuruecknehmen", ({ id }) => { welt.antraege.find((a) => a.id === id).status = "pruefung"; }) } }),
    ln: async () => ({ boxen: () => [{ bi: 0, key: "KW52|0|box", title: "Halle", von: new Date(2026, 11, 21), bis: new Date(2026, 11, 23) }], verantwortliche: () => ({ ganzesTeam: false, personen: [{ id: "m2", name: "Berta Muster" }] }),
      repo: { list: async () => welt.anfragen, anfordern: tun("anfordern", (x) => { welt.anfragen = [{ key: x.key, status: "offen", mahnungen: 0 }]; }), erledigen: tun("erledigen", () => { welt.anfragen = []; }) } }),
    material: async () => ({ baustellen: () => ["Halle"], geplant: () => ["Berta Muster"], stand: () => ({ imLager: 10 - welt.bewegungen.length }), repo: { uebersicht: async () => ({ inventar: [{ id: "x", name: "Helm" }], bewegungen: [...welt.bewegungen] }), ausgabeStornieren: tun("ausgabeStornieren") }, ausgeben: tun("ausgeben", ({ buchung }) => { welt.bewegungen.push({ artikelId: buchung.artikelId }); return { ergebnis: { id: "bw1" } }; }) }),
    koordination: async () => ({ uebersicht: async () => ({ todos: welt.todos }), todoSpeichern: tun("todoSpeichern", () => ({ id: "t1" })), todoLoeschen: tun("todoLoeschen") }),
    vertrag: async () => ({ an: () => welt.vertragAn !== false, darf: (d) => d === "chefin", lesen: async () => ({ ok: true, wert: { ...(welt.vertrag || { art: null, prioritaet: null }) } }), schreiben: tun("vertragSchreiben", (id, alt, neu) => { welt.vertrag = { ...alt, ...neu }; return { ok: true, wert: welt.vertrag }; }) }),
    vertragWort: (f, x) => (x ? `${f} ${x}` : "nicht hinterlegt"), losWort: (x) => x || "nicht hinterlegt",
    lose: async () => ({ an: () => welt.vertragAn !== false, darf: (d) => d === "chefin", name: () => "Messungen", lesen: async () => new Map(Object.entries(welt.lose || {})), setzen: tun("losSetzen", (l, stand, nachweis) => { welt.lose = { ...welt.lose, [l]: { stand, nachweis } }; }), loeschen: tun("losLoeschen", (l) => { const { [l]: weg, ...rest } = welt.lose || {}; void weg; welt.lose = rest; }) }),
    regler: async () => ({ reglerLesen: async () => ({ heute: welt.vertretung, bruecke: { darf: () => welt.drole === "chefin", art: () => "geste", probe: () => ({ ok: true, satz: "" }), ja: tun("regler", (k, v) => { welt.vertretung = v; return { ok: true, satz: "" }; }) } }) }),
  };
  return { p, welt, ruf, fenster, namen: () => ruf.map((r) => r[0]).filter((n) => n !== "verlauf") };
}
export const ZELLE = Object.freeze({ weekTag: "KW52", block: 0, tag: 1, pi: 0 });
export const AKTIONEN = Object.freeze({
  ersatz: { art: "plan.ersatz", werte: { ...ZELLE, abwesender: "Anton Beispiel", ersatz: "Berta Muster", ersatzMaId: "m2" } },
  senden: { art: "plan.senden", werte: { weekTag: "KW52" } },
  bestaetigen: { art: "schicht.bestaetigen", werte: { ...ZELLE, name: "Anton Beispiel", quelle: "telefon", grund: "Anruf" } },
  fahrzeug: { art: "fahrzeug.zuordnen", werte: { fahrzeugId: "f1", mitarbeiterId: "m2", mitarbeiterName: "Berta Muster" } },
  mitfahren: { art: "fahrt.mitfahren", werte: { fahrtId: "x1", maId: "m2", name: "Berta Muster" } },
  fahrer: { art: "fahrt.fahrer", werte: { fahrtId: "g1", fahrerId: "m2", fahrerName: "Berta Muster", grund: "krank" } },
  belegen: { art: "unterkunft.belegen", werte: { unterkunftId: "u1", maId: "m2", name: "Berta Muster", von: "2027-01-04" } },
  aendern: { art: "unterkunft.aendern", werte: { unterkunftId: "u1", belegungId: "b1", bett: "2" } },
  ausziehen: { art: "unterkunft.ausziehen", werte: { unterkunftId: "u1", belegungId: "b1", bis: "2026-12-30" } },
  nachtrag: { art: "nachtrag.erfassen", werte: { projektId: "p1", betreff: "Tor", begruendung: "Auf Wunsch" } },
  nachtragWeiter: { art: "nachtrag.status", werte: { nachtragId: "n1", status: "pruefung" } },
  antrag: { art: "antrag.entscheiden", werte: { antragId: "a1", status: "genehmigt" } },
  ln: { art: "ln.anfordern", werte: { weekTag: "KW52", block: 0 } },
  material: { art: "material.ausgeben", werte: { artikelId: "x", menge: 2, baustelle: "Halle", empfaenger: "Berta Muster", empfaengerId: "m2" } },
  auftragArt: { art: "projekt.auftrag", werte: { projektId: "p1", feld: "art", wert: "fest" } },
  auftragPrio: { art: "projekt.auftrag", werte: { projektId: "p1", feld: "prioritaet", wert: "1" } },
  losStand: { art: "los.stand", werte: { los: "L1", stand: "in_arbeit" } },
  aufgabe: { art: "aufgabe.zuweisen", werte: { besitzerRolle: "fuhrpark", titel: "Reifen prüfen", deadline: "2027-01-08" } },
  vertretung: { art: "regler.vertretung", werte: { profil: "fuhrpark", vertretung: "einsatzleiter" } },
});
