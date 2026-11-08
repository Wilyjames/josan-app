// ============================================================
//  SEED DEV « palette » — fragment du Profil (MA-C1), importé par
//  l'assembleur d'A1 (src/modules/ma-design/seedPalette.js, ?dev=ma&welt=palette).
//  DONNÉES SEULEMENT, aux formes que lisent les hooks de la prod. Jamais dans
//  le bundle de prod (banc d'A1). Le Profil n'a pas d'image propre dans
//  maquettes/palette/ecrans/ : les valeurs sont celles du prototype validé
//  (Profil de MA-13), à la date des images (Mo., 09.11.2026).
// ============================================================

/** La personne des images. L'assembleur peut la remplacer par la sienne. */
export const PROFIL_MA = Object.freeze({ id: "ma-13", name: "MA-13" });

/** state:qualis — Nachweise (une ligne par pièce ; `ablauf` en ISO). */
export const PROFIL_QUALIS = Object.freeze([
  { id: "pq-fs", maId: "ma-13", name: "Führerschein Klasse B", ablauf: "2026-11-30" },
  { id: "pq-sipo", maId: "ma-13", name: "Sicherungsposten-Schein (SiPo)", ablauf: "2027-08-31" },
  { id: "pq-eh", maId: "ma-13", name: "Erste-Hilfe-Kurs", ablauf: "2027-03-15" },
  { id: "pq-g25", maId: "ma-13", name: "Arbeitsmedizinische Untersuchung G25", ablauf: "2027-02-02" },
]);

/** state:lohn — bulletins (forme du magasin et de meine_lohnabrechnungen). */
export const PROFIL_LOHN = Object.freeze([
  { id: "pl-10", maId: "ma-13", monat: "2026-10", fname: "Lohn_2026-10.pdf", fileId: "pl-10-f", ts: "2026-11-05T08:00:00.000Z" },
  { id: "pl-09", maId: "ma-13", monat: "2026-09", fname: "Lohn_2026-09.pdf", fileId: "pl-09-f", ts: "2026-10-05T08:00:00.000Z" },
  { id: "pl-08", maId: "ma-13", monat: "2026-08", fname: "Lohn_2026-08.pdf", fileId: "pl-08-f", ts: "2026-09-04T08:00:00.000Z" },
]);

/** state:verf — Verfügbarkeit (✚ plus, ✕ nein), clés ISO. */
export const PROFIL_VERF = Object.freeze({ "ma-13": { "2026-11-18": "plus", "2026-11-21": "nein", "2026-11-22": "nein" } });

/** Cloches du MA lues par le Profil : bandeau « Dokument angefordert » (NW-01)
 *  et pastille « neu » de la Lohnabrechnung (ST-03). */
export const PROFIL_GLOCKEN = Object.freeze([
  { id: "dokument-angefordert:ma-13:fuehrerschein", an: "ma:ma-13", typ: "dokument_angefordert", prioritaet: "wichtig",
    titel: "Dokument angefordert", text: "Führerschein Klasse B (Vorder- und Rückseite)", created_at: "2026-11-08T09:00:00.000Z", ziel: { view: "konto" } },
  { id: "lohn-verfuegbar:ma-13:2026-10", an: "ma:ma-13", typ: "lohn_verfuegbar", prioritaet: "info",
    titel: "Lohnabrechnung verfügbar", text: "Deine Abrechnung für Oktober 2026 liegt im Profil bereit.", created_at: "2026-11-05T08:00:00.000Z", ziel: { tab: "profil" } },
]);

/** Stammdaten du MA (champs que le Profil lit et écrit). */
// 08.11 MA-DESIGN-2c : le Fahrzeug-Start de MA-13 est celui de plan.png (« Du fährst diese Woche 1× · Fahrzeug-Start:
//   Depot Nord, Halle 2 ») — le Plan le lit dans ces Stammdaten ; « Musterweg 1 » s'y affichait à la place.
export const PROFIL_STAMM = Object.freeze({ start: "Depot Nord, Halle 2", tel: "+490000000013", geburtstag: "", notfallName: "", notfallTel: "" });

// 08.11 MA-DESIGN-2c (A 17:01Z) : le séjour commence en KW48 (lun. 23.11) — aucune image palette ne montre d'Unterkunft
//   dans les semaines qu'elles affichent (KW45/KW46) ; banc mq2-unterkunft-semis.
/** state:unterkunft — une Unterkunft avec la Belegung de MA-13 (pseudonymes seulement ; sert à mesurer les rangées 📆 📍 ☎ 🏗 du Profil, charte B 15:25Z). */
export const PROFIL_UNTERKUNFT = Object.freeze([
  { id: "uk-test-1", name: "Pension Musterstadt (Test)", adresse: "Musterweg 5, 00000 Musterstadt", kontakt: "+490000000099", baustelle: "BS-014 Nordring",
    belegungen: [{ id: "ub-test-1", maId: "ma-13", name: "MA-13", von: "2026-11-23", bis: "2026-12-20" }] },
]);

/** Forme de l'assembleur (fonction `…Palette()`) : `mitarbeiter` ajoutés, toute autre clé →
 *  demoStates[clé]. L'hôte de la démo lit aujourd'hui `qualis` et `verf` ; `lohn` et
 *  `glocken` sont posés pour qui les lira (state:lohn et la cloche ne passent pas par demoStates). */
export function profilPalette() {
  return {
    mitarbeiter: [{ ...PROFIL_MA, ...PROFIL_STAMM }],
    qualis: PROFIL_QUALIS.map((q) => ({ ...q })),
    unterkunft: { unterkuenfte: PROFIL_UNTERKUNFT.map((u) => ({ ...u, belegungen: u.belegungen.map((b) => ({ ...b })) })) },   // forme du magasin state:unterkunft
    verf: { ...PROFIL_VERF },
    lohn: PROFIL_LOHN.map((l) => ({ ...l })),
    glocken: PROFIL_GLOCKEN.map((g) => ({ ...g })),
  };
}
