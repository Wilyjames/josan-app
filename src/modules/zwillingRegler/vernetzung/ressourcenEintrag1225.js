// ============================================================
//  JUMEAU-3 (25.12.2026) — UN ORDRE SUR LE MATÉRIEL, UN VÉHICULE OU UNE UNTERKUNFT DIT SUR QUOI IL PORTE.
//  L'écran demandait « Ja, ausführen » sous « Welcher Eintrag gemeint ist, steht nicht im Auftrag » : l'ordre ne porte qu'un id.
//  Lu à l'affichage dans ce que ce compte lit déjà (la RLS décide), comme les Aufgaben (auftragKlartext.js) ; rien n'est écrit, aucun montant n'est dit.
// ============================================================
const L = (v) => (Array.isArray(v) ? v.filter(Boolean) : []);
const t = (v) => (v == null ? "" : String(v).trim());
const tag = (v) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(t(v)); return m ? `${m[3]}.${m[2]}.${m[1]}` : ""; };
const satz = (...x) => x.map(t).filter(Boolean).join(", ");
const sGet = async (k) => (await import("../../../lib/storage.js")).sGet(k, null);

export const RESSOURCEN_PORTEN = {
  material: () => sGet("state:material"),
  fuhrpark: () => sGet("state:fuhrpark"),
  unterkunft: async () => { const [haus, probleme, zuordnungen] = await Promise.all(["state:unterkunft", "state:unterkunft_probleme", "state:unterkunft_zuordnungen"].map((k) => sGet(k).catch(() => null))); return { haus, probleme, zuordnungen }; },
};
export const RESSOURCEN_QUELLE = [["material", /^rs\.material\./], ["fuhrpark", /^rs\.fuhrpark\./], ["unterkunft", /^rs\.unterkunft\./]];

const ART = { kfz_steuer: "Kfz-Steuer", versicherung: "Versicherung", leasing: "Leasing", reparatur: "Reparatur", sonstiges: "Sonstiges", panne: "Panne", unfall: "Unfall", wartung: "Wartung", tuev: "TÜV", bussgeld: "Bußgeld", uebernahme: "Übernahme", rueckgabe: "Rückgabe" };
const art = (v) => ART[t(v)] || "";
const menge = (x, name) => satz([x.menge, x.einheit === "Stk" ? "×" : x.einheit || (x.menge ? "×" : ""), name].map(t).filter(Boolean).join(" "));
/** Une liste, qu'elle soit nue ou sous une clé. */
const aus = (v, ...k) => (Array.isArray(v) ? L(v) : L(k.map((f) => v && v[f]).find(Array.isArray)));

export const RESSOURCEN_EINTRAEGE = {
  material: (m) => {
    const artikel = new Map(L(m && m.inventar).map((a) => [a.id, a.name])), name = (x) => x.artikel || x.name || artikel.get(x.artikelId) || "";
    const zeile = (wort, am) => (x) => (name(x) ? [x.id, wort, satz(menge(x, name(x)), x.baustelle || (x.schicht && x.schicht.baustelle), tag(am(x)))] : [x.id, wort, ""]);
    return [...L(m && m.inventar).map((a) => [a.id, "Artikel", a.name]), ...L(m && m.verbrauch).map(zeile("Verbrauch", (x) => x.ts)),
      ...L(m && m.nichtErhalten).map(zeile("Nicht erhalten", (x) => x.datum || x.gemeldetAm)), ...L(m && m.verlusteNachtraeglich).map(zeile("Verlust", (x) => x.ts)),
      ...L(m && m.verlustMeldungenMa).map(zeile("Verlustmeldung", (x) => x.ts)), ...L(m && m.miete).map((x) => [x.id, "Miete", satz(name(x) || x.bezeichnung, x.baustelle)])];
  },
  fuhrpark: (f) => {
    const wagen = new Map(L(f && f.fahrzeuge).map((x) => [x.id, x.kennzeichen])), W = (x) => wagen.get(x.fahrzeugId) || "";
    return [...L(f && f.fahrzeuge).map((x) => [x.id, "Fahrzeug", x.kennzeichen]), ...L(f && f.fahrzeugAnfragen).map((x) => [x.id, "Anfrage", satz(x.maName, x.grund, tag(x.ts))]),
      ...L(f && f.protokolle).map((x) => [x.id, "Protokoll", satz(art(x.art), W(x), x.maName, tag(x.ts))]),
      ...L(f && f.kfzKosten).map((x) => [x.id, "Kosten", satz(art(x.art), W(x), tag(x.datum))]), ...L(f && f.versicherungen).map((x) => [x.id, "Versicherung", satz(x.versicherer, W(x))]),
      ...L(f && f.ereignisse).map((x) => [x.id, "Ereignis", satz(art(x.typ), W(x), tag(x.datum))])];
  },
  unterkunft: (u) => {
    const haus = aus(u && u.haus, "unterkuenfte", "liste", "items"), name = new Map(haus.map((x) => [x.id, x.name]));
    return [...haus.map((x) => [x.id, "Unterkunft", x.name]), ...aus(u && u.probleme, "probleme").map((x) => [x.id, "Problem", satz(x.text, x.unterkunftName || name.get(x.unterkunftId), tag(x.gemeldetAm || x.ts))]),
      ...aus(u && u.zuordnungen, "zuordnungen").map((x) => [x.id, "Belegung", satz(name.get(x.unterkunftId), tag(x.von))])];
  },
};
