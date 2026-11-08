// ============================================================
//  08.11.2026 · KOMM-DESIGN-2 — LE MONDE « komm » : la démo de l'écran Team
//  d'après la PALETTE TEAM de Wilfrid (coord/uebergabe, maquettes/palette-team/img).
//
//  DEV SEULEMENT, et seulement sous `?dev=…&welt=komm` : `kommWelt()` rend `null`
//  partout ailleurs (build de prod : `import.meta.env.DEV` vaut false, le corps
//  disparaît). Les autres écrans de la démo ne changent pas.
//
//  Les personnes sont celles des images, ANONYMES : MA-n, BS-0nn. Aucun nom réel,
//  aucun téléphone, aucun taux. Les heures sont celles des images ; les jours
//  (« Montag », « Dienstag », « Gestern ») suivent le jour du chargement.
//
//  Ce module ne fait que DÉCRIRE le monde. Chaque magasin le lit à sa place :
//   · demoData()            → dispoprofiles, dispomsgs, showroom (état React) ;
//   · dispoteam/gruppe.js   → demo:dispogruppe (« Ganzes Team ») ;
//   · chat/gruppen.js       → les groupes team_gruppen (Dispo, Einsatzleitung…) ;
//   · chat/teamRechte.js    → « Alle Mitarbeiter » (team_alle_lesen).
//  Seuls des champs que le serveur connaît sont posés (pas de Termin, d'épinglé
//  ni de PDF dans le groupe : AU-07, CH-13, liste blanche de dispo_gruppe_senden).
// ============================================================

/** Le monde est-il demandé ? (DEV + `welt=komm` dans l'adresse) */
export function kommWeltAktiv(suche) {
  if (!import.meta.env.DEV) return false;
  const s = suche != null ? suche : typeof location !== "undefined" ? location.search : "";
  try { return new URLSearchParams(s).get("welt") === "komm"; } catch { return false; }
}

export const ICH_EMAIL = "master@josan.local";
const mail = (id) => id + "@komm.demo";

/** L'annuaire, dans l'ordre des images (l'index donne la couleur : AVC/NAMEC). */
export const PERSONEN = Object.freeze([
  ["me", "Du", "einsatzleiter"],
  ["m1", "MA-1", "chefin"], ["m2", "MA-2", "teamleiter"], ["m3", "MA-3", "einsatzleiter"], ["m4", "MA-4", "einsatzleiter"],
  ["m5", "MA-5", "material"], ["m6", "MA-6", "statistiker"], ["m7", "MA-7", "einsatzleiter"], ["m8", "MA-8", "einsatzleiter"],
  ["m9", "MA-9", "fuhrpark"], ["m10", "MA-10", "projektmanager"], ["m11", "MA-11", "verwaltung"], ["m12", "MA-12", "unterkunft"],
  ["m21", "MA-21", "lnb"], ["m22", "MA-22", "kraftstoff"], ["m23", "MA-23", "lohn"], ["m24", "MA-24", "fahrgemeinschaft"],
  ["m25", "MA-25", "qm"],
]);
export const emailVon = (id) => (id === "me" ? ICH_EMAIL : mail(id));
/** Le compte : le mien est celui du harnais (?dev=dispo), les autres « komm-mN ». */
export const kontoVon = (id) => (id === "me" ? "dev-konto-dispo" : "komm-" + id);
const nameVon = (id) => (PERSONEN.find((p) => p[0] === id) || [id, id])[1];

/** Un horodatage : `tage` jours avant aujourd'hui, à « hh:mm » (heure locale). */
export function um(tage, hhmm, jetzt = Date.now()) {
  const [h, m] = String(hhmm).split(":").map(Number);
  const d = new Date(jetzt);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() - tage, h, m).toISOString();
}

function bauen(jetzt) {
  const dispoprofiles = {};
  for (const [id, name, drole] of PERSONEN) dispoprofiles[emailVon(id)] = { email: emailVon(id), drole: id === "me" ? "master" : drole, name, kontoId: kontoVon(id) };
  const ich = ICH_EMAIL;
  const dm = (n, von, an, text, ts, extra = {}) => ({ id: "komm-dm" + n, from: emailVon(von), fromName: nameVon(von), to: [emailVon(an)], cc: [], text, ts,
    readBy: [emailVon(von)].concat(extra.gelesen ? [emailVon(an)] : []), ...extra.f });
  const dispomsgs = [
    // MA-3 : la veille (lu), puis l'Erinnerung du jour (2 non lus).
    dm(1, "me", "m3", "Für die Abnahme das Prüfprotokoll vorab an die Bauleitung schicken.", um(1, "15:13", jetzt), { gelesen: true, f: { art: "empfehlung", titel: "Prüfprotokoll vorab" } }),
    dm(2, "m3", "me", "Erledigt, danke. Hier der Stand der Bewehrung.", um(1, "15:40", jetzt), {}),
    dm(3, "m3", "me", "Sperrzeiten für BS-033 gegenprüfen.", um(0, "07:55", jetzt), { f: { art: "erinnerung", sichtbarAb: um(0, "07:55", jetzt) } }),
    // MA-2 : un ancien fil, lu.
    dm(4, "me", "m2", "Kannst du mir die Fahrerliste für Donnerstag schicken?", new Date(2026, 10, 4, 12, 51).toISOString(), { gelesen: true }),
  ];
  // « Ganzes Team » (demo:dispogruppe) : les messages que le serveur sait porter.
  const k = (id) => kontoVon(id);
  const gn = (n, von, ts, inhalt) => ({ id: "komm-g" + n, von: k(von), ts, inhalt });
  const nachrichten = [
    gn(1, "m1", um(3, "07:30", jetzt), { text: "Ab Montag gilt der neue Einsatzplan. Bitte alle bis Freitag lesen, Rückfragen gern hier." }),
    gn(2, "m9", um(3, "11:02", jetzt), { text: "Transporter 3 steht ab Mittwoch in der Werkstatt. Fahrten bitte mit mir abstimmen." }),
    gn(3, "me", um(3, "11:10", jetzt), { text: "Danke! Ich plane Transporter 4 als Ersatz ein." }),
    gn(5, "m11", um(2, "08:02", jetzt), { text: "Bitte Abwesenheiten für Dezember bis 20.11. eintragen." }),
    gn(6, "m7", um(2, "09:15", jetzt), { text: "Begehung BS-040 verschiebt sich auf 14 Uhr." }),
  ];
  const alleIds = PERSONEN.map((p) => k(p[0]));
  const vermerke = [];
  for (const n of nachrichten) for (const p of alleIds) vermerke.push({ n: n.id, p, z: n.ts, g: n.ts });
  const reaktionen = [
    ...["m2", "m3", "m4"].map((p) => ({ n: "komm-g1", p: k(p), e: "👍" })), { n: "komm-g1", p: k("m9"), e: "✅" },
    { n: "komm-g3", p: k("m9"), e: "🙏" },
  ];
  const gruppe = { nachrichten, vermerke, reaktionen, stumm: {} };

  // team_gruppen : Dispo, Einsatzleitung, Unterweisung Gleisbereich ; Lager & Material (archivé).
  const G = (id, name, typ, mit, archiviert = false) => ({ id, name, typ, bild: null, archiviert,
    mitglieder: [{ id: "demo-ich", verwalter: id === "komm-unt" }, ...mit.map((m) => ({ id: m, verwalter: false }))] });
  const gruppen = {
    leute: [{ id: "demo-ich", name: "Du", seite: "dispo" }, ...PERSONEN.slice(1).map(([id, name]) => ({ id, name, seite: "dispo" })),
      ...["m13", "m14", "m15", "m16", "m17", "m18", "m19", "m20"].map((id) => ({ id, name: "MA-" + id.slice(1), seite: "baustelle" }))],
    gruppen: [G("komm-dispo", "Dispo", "allgemein", ["m1", "m2", "m3", "m6", "m10"]), G("komm-einsatz", "Einsatzleitung", "allgemein", ["m3", "m4", "m8"]),
      G("komm-unt", "Unterweisung Gleisbereich", "unterweisung", ["m4", "m13", "m14", "m15", "m17"]), G("komm-lager", "Lager & Material", "allgemein", ["m5", "m9"], true)],
    nachrichten: [
      { id: "komm-gd1", gruppe: "komm-dispo", von: "m1", text: "Aufgabe: TÜV-Termine für die drei Transporter im November festlegen.", bestaetigung: true, am: um(0, "08:12", jetzt), zurueckgezogen: false },
      { id: "komm-ge1", gruppe: "komm-einsatz", von: "m4", text: "Zwei Leute fehlen am Donnerstag. Ich melde mich, sobald ich Ersatz habe.", bestaetigung: false, am: um(0, "07:48", jetzt), zurueckgezogen: false },
      { id: "komm-gu1", gruppe: "komm-unt", von: "demo-ich", text: "Unterweisung: Arbeiten im Gleisbereich. Bitte lesen und bestätigen.", bestaetigung: true, am: um(1, "16:05", jetzt), zurueckgezogen: false },
      { id: "komm-gl1", gruppe: "komm-lager", von: "m5", text: "Warnwesten sind nachbestellt, Lieferung Freitag.", bestaetigung: false, am: new Date(2026, 10, 4, 10, 20).toISOString(), zurueckgezogen: false },
    ],
    bestaetigungen: [],
  };

  // « Alle Mitarbeiter » (team_alle_lesen).
  const alle = { zaehler: { dispo: 18, baustelle: 8 }, nachrichten: [
    { id: "komm-a1", ts: um(3, "06:30", jetzt), wer: "Du", seite: "dispo", mein: true, gelesen: true, text: "Guten Morgen zusammen! Ab Montag gilt der neue Einsatzplan. Ihr findet ihn auch im Büro am Brett." },
    { id: "komm-a2", ts: um(2, "07:00", jetzt), wer: "MA-1", seite: "dispo", mein: false, gelesen: true, text: "Sicherheitsschuhe und Helm sind auf allen Baustellen Pflicht. Kontrolle ab Mittwoch." },
    { id: "komm-a3", ts: um(0, "06:20", jetzt), wer: "Du", seite: "dispo", mein: true, gelesen: true, text: "Morgen ist Glatteis angekündigt: Arbeitsbeginn auf allen Baustellen erst um 8 Uhr." },
    { id: "komm-a4", ts: um(0, "06:24", jetzt), wer: "MA-13", seite: "baustelle", mein: false, gelesen: false, text: "Verstanden, gebe ich an meine Kolonne weiter." },
  ] };

  return { ich, dispoprofiles, dispomsgs, showroom: [], gruppe, gruppen, alle };
}

let stand = null;
/** Le monde « komm », ou `null` (prod, ou autre monde). Construit une fois par chargement. */
export function kommWelt() {
  if (!import.meta.env.DEV || !kommWeltAktiv()) return null;
  return stand || (stand = bauen(Date.now()));
}
/** Pour les bancs. */
export const _kommWeltBauen = (jetzt = Date.now()) => bauen(jetzt);
