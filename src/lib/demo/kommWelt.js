// ============================================================
//  08.11.2026 · KOMM-DESIGN-2 — LE MONDE « komm » : la démo de l'écran Team
//  d'après la PALETTE TEAM de le propriétaire (coord/uebergabe, maquettes/palette-team/img).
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
//  Seuls des champs que le serveur connaît sont posés. 08.11 KOMM-DESIGN-3 : l'épinglé
//  et les Termine ont leurs RPC (staging, 20261108240000 / 240400 → kommServer.js) ;
//  le PDF dans un groupe n'en a pas encore (240500) : il n'est pas posé.
//  Et les rubriques : la cloche (notifications/repository.js), le Posteingang
//  (chat/repository.js), les Anträge (demoData), les Anforderungen (anforderungen/index.js).
// ============================================================

/** Le monde est-il demandé ? (DEV + `welt=komm` dans l'adresse) */
export function kommWeltAktiv(suche) {
  if (!(import.meta.env && import.meta.env.DEV)) return false;
  const s = suche != null ? suche : typeof location !== "undefined" ? location.search : "";
  try { return new URLSearchParams(s).get("welt") === "komm"; } catch { return false; }
}

export const ICH_EMAIL = "master@josan.local";
/** 08.11 KOMM-DESIGN-6 (décision de A) : dans le monde komm, le dev est « Geschäftsführung » (images dk-/ph-antraege, dk-profil). */
export const ICH_ROLLE = "chefin";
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

/** Le vendredi qui vient (jamais aujourd'hui), 16:00 heure locale — la Frist « Freitag » des images. */
export function freitagAb(jetzt = Date.now()) {
  const d = new Date(jetzt); d.setHours(16, 0, 0, 0); d.setDate(d.getDate() + ((5 - d.getDay() + 7) % 7 || 7)); return d.toISOString();
}
/** Un horodatage : `tage` jours avant aujourd'hui, à « hh:mm » (heure locale). */
/** Le prochain jour de semaine `wt` (0 = dimanche) après aujourd'hui, en AAAA-MM-JJ (la frist d'une Erinnerung d'Alle). */
export function naechsterTag(wt, jetzt = Date.now()) {
  const d = new Date(jetzt);
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + (((wt - d.getDay()) + 7) % 7 || 7));
  return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0");
}
export function um(tage, hhmm, jetzt = Date.now()) {
  const [h, m] = String(hhmm).split(":").map(Number);
  const d = new Date(jetzt);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() - tage, h, m).toISOString();
}

function bauen(jetzt) {
  const dispoprofiles = {};
  for (const [id, name, drole] of PERSONEN) dispoprofiles[emailVon(id)] = { email: emailVon(id), drole: id === "me" ? ICH_ROLLE : drole, name, kontoId: kontoVon(id) };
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
  // B11 : l'image montre « Als erledigt markieren » sous l'Erinnerung (seed erledigt:false). EN ATTENTE de A : la ligne (+42 px) cale le
  // fil 42 px plus haut que la capture (qui coupe déjà MA-7, artefact KOMM-6) → dk-profil 6,47 % > 6. Le geste est câblé (gruppe.js).
  const B11_SEED = true;
  const gn = (n, von, ts, inhalt, extra = {}) => ({ id: "komm-g" + n, von: k(von), ts, inhalt, ...extra });
  const nachrichten = [
    gn(1, "m1", um(3, "07:30", jetzt), { text: "Ab Montag gilt der neue Einsatzplan. Bitte alle bis Freitag lesen, Rückfragen gern hier." }),
    gn(2, "m9", um(3, "11:02", jetzt), { text: "Transporter 3 steht ab Mittwoch in der Werkstatt. Fahrten bitte mit mir abstimmen." }),
    gn(3, "me", um(3, "11:10", jetzt), { text: "Danke! Ich plane Transporter 4 als Ersatz ein." }),
    // KOMM-DESIGN-6 : l'Erinnerung de l'image (API e de B.k7-s : art erinnerung + sichtbarAb), échéance le vendredi qui vient.
    gn(5, "m11", um(2, "08:02", jetzt), { art: "erinnerung", text: "Bitte Abwesenheiten für Dezember bis 20.11. eintragen.", sichtbarAb: freitagAb(jetzt) },
      B11_SEED ? { erledigt: false } : {}),   // B11 (inventaire) : 260970 rend `erledigt` (le mien) — voir B11_SEED
    gn(6, "m7", um(2, "09:15", jetzt), { text: "Begehung BS-040 verschiebt sich auf *14 Uhr*.", art: "verweis", verweis: { typ: "baustelle", id: "bs-040", label: "BS-040 Schulhaus" } }),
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
      G("komm-unt", "Unterweisung Gleisbereich", "unterweisung", ["m4", "m13", "m14", "m15", "m17"])],
    nachrichten: [
      { id: "komm-gd1", gruppe: "komm-dispo", von: "m1", text: "Aufgabe: TÜV-Termine für die drei Transporter im November festlegen.", bestaetigung: true, am: um(0, "08:12", jetzt), zurueckgezogen: false },
      { id: "komm-ge1", gruppe: "komm-einsatz", von: "m4", text: "Zwei Leute fehlen am Donnerstag. Ich melde mich, sobald ich Ersatz habe.", bestaetigung: false, am: um(0, "07:48", jetzt), zurueckgezogen: false },
      { id: "komm-gu1", gruppe: "komm-unt", von: "demo-ich", text: "Unterweisung: Arbeiten im Gleisbereich. Bitte lesen und bestätigen.", bestaetigung: true, am: um(1, "16:05", jetzt), zurueckgezogen: false },
    ],
    bestaetigungen: [],
  };

  // « Alle Mitarbeiter » (team_alle_lesen).
  const alle = { zaehler: { dispo: 19, baustelle: 8 }, nachrichten: [
    { id: "komm-a1", ts: um(3, "06:30", jetzt), wer: "Du", seite: "dispo", mein: true, gelesen: true, text: "Guten Morgen zusammen! Ab Montag gilt der neue Einsatzplan. Ihr findet ihn auch im Büro am Brett.", drole: ICH_ROLLE, leser: 26 },
    { id: "komm-a2", ts: um(2, "07:00", jetzt), wer: "MA-1", seite: "dispo", mein: false, gelesen: true, text: "Sicherheitsschuhe und Helm sind auf allen Baustellen Pflicht. Kontrolle ab Mittwoch.", drole: "chefin",
      art: "erinnerung", frist: naechsterTag(3, jetzt), erledigt: false },
    { id: "komm-a3", ts: um(0, "06:20", jetzt), wer: "Du", seite: "dispo", mein: true, gelesen: true, text: "Morgen ist Glatteis angekündigt: Arbeitsbeginn auf allen Baustellen erst um *8 Uhr*.", drole: ICH_ROLLE, dringend: true, leser: 26 },
    { id: "komm-a4", ts: um(0, "06:24", jetzt), wer: "MA-13", seite: "baustelle", mein: false, gelesen: false, text: "Verstanden, gebe ich an meine Kolonne weiter.", funktion: "Sakra" },
  ] };
  // KOMM-DESIGN-7 · API b : les réactions d'Alle (team_reaktionen_lesen('team:alle')) — les sept emojis du serveur (✅ : 260700, décision A),
  // comme l'image ph-chat-offen (👍 ✅ 5 · 👍 4).
  const alleReaktionen = [
    { nachricht_id: "komm-a1", emoji: "👍", anzahl: 3, meine: false, namen: ["MA-1", "MA-4", "MA-13"] },
    { nachricht_id: "komm-a1", emoji: "✅", anzahl: 2, meine: false, namen: ["MA-2", "MA-7"] },
    { nachricht_id: "komm-a3", emoji: "👍", anzahl: 4, meine: false, namen: ["MA-1", "MA-2", "MA-11", "MA-13"] },
  ];

  // L'épinglé (dispo_chat_angeheftet_lesen) et les Termine du fil Ganzes Team (dispo_chat_termine_lesen).
  const angeheftet = [{ quelle: "gruppe", id: "komm-g1", am: um(3, "07:31", jetzt), von: "MA-1" }];
  const termine = { "dispo:gruppe": [{ id: "komm-t1", titel: "Sicherheitsunterweisung", beginn: "2026-11-14T07:00:00+01:00", ort: "Halle 1", von_name: "MA-11",
    eigene: false, abgesagt: false, zusagen: 3, meine: false, namen: ["MA-2", "MA-4", "MA-9"], am: um(2, "08:00", jetzt) }] };

  // B12 · l'Umfrage de la Mitteilung « 📊 Umfrage: Wann passt die Baubesprechung? » (dispo_chat_umfragen_lesen, 240400), groupe Dispo.
  const umfragen = { "team:gruppe:komm-dispo": [{ id: "komm-u1", frage: "Wann passt die Baubesprechung?", optionen: ["Di. 10:00", "Mi. 14:00", "Do. 08:00"], mehrfach: true,
    von_name: "MA-2", eigene: false, am: um(0, "08:30", jetzt), geschlossen: false, stimmen: [2, 1, 0], meine: [], waehler: 3, namen: [["MA-2", "MA-3"], ["MA-1"], []] }] };
  // Mitteilungen (la cloche Dispo) : les images dk-/ph-mitteilungen.
  const N = (n, von, wo, text, ts, extra = {}) => ({ id: "komm-n" + n, an: "dispo", typ: "dispo_nachricht", prioritaet: "info", titel: von + " · " + wo, text,
    created_at: ts, gelesen_am: extra.gelesen ? ts : null, ziel: { view: "showroom" }, daten: { von, art: extra.art || "nachricht", erwaehnt: !!extra.erwaehnt, ...(extra.chat ? { chat: extra.chat } : {}) } });
  const mitteilungen = [
    N(1, "MA-17", "Posteingang", "Wo finde ich die neue Lohnabrechnung?", um(0, "06:20", jetzt)),
    N(2, "MA-5", "Lager & Material", "Warnwesten sind nachbestellt, Lieferung Freitag.", new Date(2026, 10, 4, 10, 20).toISOString(), { gelesen: true }),
    N(3, "MA-1", "Dispo", "Empfehlung: Für Funkgeräte ab Dezember die neuen Akkus bestellen.", um(0, "09:31", jetzt), { art: "empfehlung", erwaehnt: true }),
    N(4, "MA-3", "Dispo", "Verweis: BS-021 Hafenblock · Zufahrt über Tor 2", um(0, "09:26", jetzt), { art: "verweis" }),
    N(5, "MA-2", "Dispo", "🎤 0:14", um(0, "09:20", jetzt)),
    N(6, "MA-1", "Dispo", "Aufgabe: Einsatzplan KW 46 prüfen und freigeben", um(0, "09:05", jetzt), { art: "aufgabe" }),
    N(7, "MA-2", "Dispo", "Frage: Wer fährt Dienstag früh die ATWS-Anlage zum Lager?", um(0, "08:40", jetzt), { art: "frage", gelesen: true }),
    N(8, "MA-2", "Dispo", "📊 Umfrage: Wann passt die Baubesprechung?", um(0, "08:30", jetzt), { gelesen: true }),
    N(9, "MA-3", "Dispo", "Sperrpause für BS-014 ist ab Donnerstag bestätigt, wir können umplanen.", um(0, "08:12", jetzt), { gelesen: true }),   // E11 : lue dans dk-mitteilungen
    N(10, "MA-11", "Verwaltung", "Bitte Abwesenheiten für Dezember bis 20.11. eintragen.", um(0, "08:02", jetzt)),
    N(11, "MA-7", "Einsatzleitung", "Begehung BS-040 verschiebt sich auf 14 Uhr.", um(0, "07:40", jetzt)),
    // KOMM-DESIGN-5 : les images ph-chats → ph-chat-offen (cloche 10 → 9 en ouvrant « Alle ») ; 08:40 / 08:30 lues (dk-mitteilungen).
    N(12, "MA-4", "Einsatzleitung", "Zwei Leute fehlen am Donnerstag. Ich melde mich, sobald ich Ersatz habe.", um(0, "07:48", jetzt), { erwaehnt: true, chat: "g:komm-einsatz" }),
    N(13, "MA-13", "Alle Mitarbeiter", "Verstanden, gebe ich an meine Kolonne weiter.", um(0, "06:24", jetzt), { chat: "alle" }),
    // E11 (KOMM-DESIGN-9) : 08:12 lue ; la cloche des images (10) garde ses dix non-lues avec celle-ci, sous le bord de l'image.
    N(14, "MA-9", "Fuhrpark", "KA-121 ist ab Montag wieder einsatzbereit.", um(0, "06:05", jetzt)),
  ];

  // Postfach : le Posteingang des Abteilungen (abteilungPosteingang), un homme, ses fils.
  const P = (n, id, label, von, text, ts, u = 0) => ({ konvId: "komm-abt-" + n, abteilungId: id, abteilung: { id, label, ikone: "" }, wer: "MA-13", maId: "m13",
    anzahl: 2, ungelesen: u, letzteTs: ts, letzterText: text, letzterVon: von, vomBuero: von !== "MA-13", archiviert: false });
  const postfach = [
    P(1, "posteingang", "Posteingang der Mitarbeiter", "Du", "Verfügbarkeit für KW 47 melden", um(0, "07:10", jetzt), 1),
    P(2, "ln", "LN-Management", "MA-21", "Leistungsnachweis abgelehnt: BS-014 Nordring · Fr., 06.11.", um(1, "16:30", jetzt)),
    P(3, "kraftstoff", "Kraftstoff", "MA-22", "Tankbeleg fehlt noch: KA-121 · Werkstatt", um(0, "08:01", jetzt), 1),
    P(4, "qm", "Qualitätsstelle", "MA-25", "Deine Erklärung ist gefragt: Abweichung auf BS-014", um(0, "07:12", jetzt), 1),
    P(5, "einsatzleitung", "Einsatzleitung", "MA-4", "Stellungnahme erbeten: Fr., 06.11. · BS-014 Nordring", um(0, "07:05", jetzt)),
    P(6, "material", "Materialwirtschaft", "MA-5", "Material-Rückgabe: 4 Absperrgitter von BS-007 bitte bis Freitag", um(0, "07:20", jetzt)),
    P(7, "verwaltung", "Verwaltung", "MA-11", "✅ Dein Urlaub 19.11.–20.11.2026 ist genehmigt. 2 Tage vom Urlaubskonto abgebucht.", um(3, "15:40", jetzt)),
    P(8, "fuhrpark", "Fuhrpark", "", "", null),
    // E4 (KOMM-DESIGN-9) : les autres Abteilungen de MA-13, sans message (l'ordre de la palette : sous Fuhrpark, la Geschäftsführung).
    P(9, "chefin", "Geschäftsführung", "", "", null),
    P(10, "unterkunft", "Unterkunft", "", "", null),
    P(11, "fahrgemeinschaft", "Fahrgemeinschaft", "", "", null),
    P(12, "lohn", "Lohnbuchhaltung", "", "", null),
  ];

  // Anträge (state:antraege) : dk-/ph-antraege.
  const A = (id, name, typ, status, ts, extra = {}) => ({ id: "komm-" + id, name, typ, status, erstellt: ts, art: typ === "urlaub" ? "Urlaub" : undefined, ...extra });
  const antraege = [
    A("a1", "MA-17", "urlaub", "eingereicht", um(0, "06:58", jetzt), { von: "2026-12-23", bis: "2027-01-02", detail: "Urlaub" }),
    A("a8", "MA-19", "krank", "eingereicht", um(0, "06:12", jetzt), { detail: "Krank seit Mo., 09.11. · voraussichtlich bis Mi., 11.11." }),
    A("a2", "MA-15", "krank", "eingereicht", um(1, "18:40", jetzt), { detail: "Krank seit Fr., 06.11. · voraussichtlich bis Di., 10.11." }),
    A("a3", "MA-14", "tausch", "pruefung", um(1, "15:12", jetzt), { detail: "Mo., 09.11. · BS-014 Nordring · 07:00–16:00" }),
    A("a4", "MA-19", "vorschuss", "beantragt", um(1, "11:05", jetzt), { detail: "Grund: Reparatur am Auto" }),
    A("a5", "MA-16", "gespraech", "eingereicht", um(2, "17:20", jetzt), { detail: "Thema: Einsatzplanung" }),
    A("a9", "MA-16", "tausch", "kollege", um(0, "07:02", jetzt), { detail: "Mi., 11.11. · BS-021 Hafenblock · 07:00–15:30" }),
    A("a6", "MA-20", "urlaub", "genehmigt", um(3, "09:10", jetzt), { von: "2026-11-16", bis: "2026-11-20", detail: "Urlaub" }),
    A("a7", "MA-18", "sonst", "abgelehnt", um(3, "08:00", jetzt), { detail: "Firmenhandy tauschen" }),
    A("a10", "MA-13", "urlaub", "genehmigt", um(3, "10:12", jetzt), { von: "2026-11-19", bis: "2026-11-20", detail: "Urlaub" }),
  ];

  // Anforderungen (team_anforderungen_lesen) : 4 en retard (pastille rouge du rail).
  // KOMM-DESIGN-4 : les 12 lignes de dk-anforderungen (les trois dernières sont sous le bord de l'image) ; `wer` = l'unique destinataire.
  const F = (n, typ, text, gesamt, erledigt, ueberfaellig, gruppe, label, wer = null) => ({ id: "komm-r" + n, typ, details: { text }, gesamt, erledigt, ueberfaellig,
    faelligkeit: { gruppe, etikett: label }, angelegt_am: um(1, "09:00", jetzt), zurueckgezogen_am: null,
    empfaenger: wer ? [{ profil: "komm-p-" + n, name: wer, status: erledigt ? "erledigt" : ueberfaellig ? "ueberfaellig" : "offen", erinnert_zahl: 0 }] : [] });
  const anforderungen = { anforderungen: [
    F(1, "ln_anfordern", "Leistungsnachweis fehlt", 1, 0, 1, "dringend", "Überfällig", "MA-13"),
    F(2, "ln_anfordern", "LN abgelehnt · bitte korrigieren", 1, 0, 1, "dringend", "Überfällig", "LN-Management"),
    F(3, "tankbeleg_anfordern", "Tankbeleg seit einer Woche offen", 1, 0, 1, "dringend", "Überfällig", "Kraftstoff"),
    F(4, "tankbeleg_anfordern", "Tankbeleg fehlt noch", 1, 0, 1, "dringend", "Überfällig", "Kraftstoff"),
    F(5, "schicht_bestaetigen", "Schicht bestätigen · geändert", 1, 0, 0, "dringend", "in 4 Std.", "MA-13"),
    F(6, "wochenplan_senden", "Dein Wochenplan · KW 46", 1, 0, 0, "heute_morgen", "morgen", "MA-13"),
    // E8 (KOMM-DESIGN-9) : la source de la demande (quelle, B.ks3 270500 : n / m = Empfänger erledigt / gesamt, comme le serveur).
    { ...F(7, "aushang_lesebestaetigung", "Aushang: Sicherheitsunterweisung", 8, 4, 0, "spaeter", "Mo. 09.11."),
      quelle: { konv: "brett", art: "brett", name: "Schwarzes Brett", gruppe_typ: null, nachricht: null, n: 4, m: 8 } },
    { ...F(8, "checkliste", "Unterweisung: Arbeiten im Gleisbereich", 5, 2, 0, "spaeter", "Mo. 09.11."),
      quelle: { konv: "gruppe:komm-unt", art: "gruppe", name: "Unterweisung Gleisbereich", gruppe_typ: "unterweisung", nachricht: null, n: 2, m: 5 } },
    F(9, "checkliste", "✍️ STELLUNGNAHME ERBETEN", 1, 0, 0, "spaeter", "Di. 10.11.", "MA-4"),
    F(10, "verfuegbarkeit_abfragen", "Verfügbarkeit für KW 47 melden", 12, 11, 0, "spaeter", "Fr. 13.11."),
    F(11, "schicht_bestaetigen", "Schicht Mo., 16.11. bestätigen", 6, 4, 0, "spaeter", "Mo. 16.11."),
    F(12, "tankbeleg_anfordern", "Tankbeleg KA-121 nachreichen", 2, 0, 0, "spaeter", "Di. 17.11."),
  ] };

  // Schwarzes Brett (state:anschlaege) et Eingänge von Mitarbeitern (team_eingaenge_lesen).
  const anschlaege = [{ id: "komm-b1", titel: "Neue Sicherheitsunterweisung Arbeiten im Gleisbereich", text: "Bitte bis Freitag lesen und bestätigen.", zielgruppe: "alle",
    von: "MA-1", vonRolle: "chefin", ts: um(0, "07:30", jetzt), gueltigBis: "2026-12-31" }];
  const eingaenge = [{ id: "komm-e1", art: "urlaub", abteilung: "verwaltung", ref: null, ts: um(0, "06:58", jetzt), bestaetigt_am: um(0, "06:59", jetzt), wer: "MA-17", mein: false }];

  // 08.11 KOMM-DESIGN-4 · le fil de chantier des images (BS-014 Nordring) : la forme de KommTeam `baustellen`
  // ({ faden (chat/logic.js wochenFaeden), letzte (message du fil), u }) — remplace, dans ce monde seulement, les fils du plan de démo.
  const baustellen = [{ faden: { id: "komm-bs014", baustelle: "BS-014 Nordring", archiviert: false, zeitraumLabel: "" },
    letzte: { id: "komm-bs014-m1", ts: um(0, "06:58", jetzt), wer: "MA-17", text: "Signalhorn für Posten 2 fehlt noch." }, u: 1 }];
  // 08.11 KOMM-DESIGN-6 · Aufgaben (state:koordination, todos) : dk-/ph-aufgaben — « Für mich · 1 », « Von mir vergeben · 1 »,
  // « An Abteilungen · 2 ». Les champs sont ceux de koordination/logic.js (todoFehler les accepte). Frist « Freitag » = le vendredi qui vient.
  const freitag = freitagAb(jetzt);
  const T = (id, titel, extra) => ({ id: "komm-t" + id, titel, prioritaet: "wichtig", quelle: "zugewiesen", erstellt: um(1, "09:00", jetzt), ...extra });
  const aufgaben = [
    T(1, "Einsatzplan KW 46 prüfen und freigeben.", { status: "zugewiesen", besitzerId: ICH_EMAIL, besitzerName: "Du", besitzerRolle: ICH_ROLLE, gesetztVon: "MA-1", deadline: freitag }),
    T(2, "Begehung BS-040 vorbereiten", { status: "zugewiesen", besitzerId: emailVon("m7"), besitzerName: "MA-7", besitzerRolle: "einsatzleiter", zugewiesenVon: ICH_ROLLE, gesetztVon: "Du" }),
    T(3, "Stundenzettel KW 45 prüfen und Abweichungen bis Montag klären.", { status: "zugewiesen", besitzerId: null, besitzerRolle: "lohn", gesetztVon: "MA-1", deadline: um(-1, "17:00", jetzt) }),
    T(4, "TÜV-Termine für die drei Transporter im Dezember planen.", { status: "zugewiesen", besitzerId: null, besitzerRolle: "fuhrpark", gesetztVon: "MA-1", prioritaet: "info" }),
  ];
  // Qui décide quel Antrag, DANS CE MONDE (la ligne des règles des images ; les droits réels, eux, restent ceux de l'écran Rechte).
  // KOMM-DESIGN-9 (A 11:18Z) : la Geschäftsführung décide aussi le Schicht-Tausch (standard réel sonder.antrag_tausch, antraege/logic.js:324 ;
  // en-tête de dk-/ph-antraege « Du entscheidest: … Schicht-Tausch … »).
  const antragRechte = { urlaub: ["chefin", "master"], krank: ["einsatzleiter", "chefin"], tausch: ["einsatzleiter", "chefin"], vorschuss: ["lohn", "chefin", "master"],
    gespraech: ["chefin", "master"], sonstige: ["chefin", "master"] };
  // KOMM-DESIGN-6 · API f de B.k7-s (team_gruppen_meine : letzte.wer/mein + ungelesen) : ce que le serveur ajoutera, pour les images.
  const gruppenListe = { "komm-dispo": { ungelesen: 4, wer: "MA-1" }, "komm-einsatz": { ungelesen: 1, wer: "MA-4", dringend_ungelesen: 1 }, "komm-unt": { ungelesen: 0, wer: "Du", mein: true } };
  // B5 (KOMM-DESIGN-9) · Markierte Nachrichten (team_markierte_lesen, 270200) : la forme du serveur, les plus récentes d'abord ;
  // un message retiré garde sa marque, sans texte (verfuegbar false).
  const markierte = [
    { quelle: "gruppe", id: "komm-gu1", am: um(1, "16:10", jetzt), verfuegbar: true,
      nachricht: { wer: "Du", ts: um(1, "16:05", jetzt), text: "Unterweisung: Arbeiten im Gleisbereich. Bitte lesen und bestätigen.", ort: { gruppe: "komm-unt", name: "Unterweisung Gleisbereich" } } },
    { quelle: "alle", id: "komm-a2", am: um(2, "07:05", jetzt), verfuegbar: true,
      nachricht: { wer: "MA-1", ts: um(2, "07:00", jetzt), text: "Sicherheitsschuhe und Helm sind auf allen Baustellen Pflicht. Kontrolle ab Mittwoch.", ort: null } },
  ];
  // B4 (KOMM-DESIGN-9) · Postfach › Aktionen de MA-13 (m13), aux formes de 270100 : deux check-in, une correction ouverte proposée par
  // l'Einsatzleitung (MA-4) — à prüfen par un AUTRE (quatre yeux), une correction déjà übernommen, une Schulung.
  const ck = (ref, bs, t, u, v, f, extra = {}) => ({ ref, baustelle: bs, startAm: um(t, "07:00", jetzt), unterwegsAm: um(t, u, jetzt), vorOrtAm: um(t, v, jetzt),
    feierabendAm: um(t, f, jetzt), minuten: null, korrigiert: false, original: { unterwegsAm: um(t, u, jetzt), vorOrtAm: um(t, v, jetzt), feierabendAm: um(t, f, jetzt), minuten: null },
    korrekturen: [], vorschlag: { unterwegs: null, vor_ort: null, feierabend: null }, ...extra });
  const postfachAktionen = {
    protokoll: { m13: [
      ck("komm-ck1", "BS-014 Nordring", 6, "06:40", "07:24", "16:02", { vorschlag: { unterwegs: null, feierabend: null, vor_ort: { korrektur: "komm-k1", neu: um(6, "07:02", jetzt), wer: "MA-4", am: um(5, "09:00", jetzt) } } }),
      ck("komm-ck2", "BS-021 Hafenblock", 2, "06:50", "07:05", "15:30", { korrigiert: true, original: { unterwegsAm: um(2, "06:50", jetzt), vorOrtAm: um(2, "07:05", jetzt), feierabendAm: um(2, "14:30", jetzt), minuten: null },
        korrekturen: [{ id: "komm-k0", feld: "feierabend", alt: um(2, "14:30", jetzt), neu: um(2, "15:30", jetzt), grund: "Abmeldung vergessen, laut Sakra 15:30", wer: "MA-4", am: um(1, "08:10", jetzt), pruefung: "uebernommen" }] }),
    ] },
    pruefung: [{ korrektur: "komm-k1", ref: "komm-ck1", feld: "vor_ort", alt: um(6, "07:24", jetzt), neu: um(6, "07:02", jetzt), grund: "Handy ohne Netz, Ankunft laut Sakra 07:02",
      wer: "MA-4", am: um(5, "09:00", jetzt), ma_name: "MA-13", maId: "m13", status: "offen", entschieden_am: null, entschieden_von: null, notiz: null }],
    schulungen: [{ id: "komm-s1", mitarbeiter_id: "m13", ma_name: "MA-13", thema: "Unterweisung Arbeiten im Gleisbereich", datum: "2026-11-12", notiz: null, am: um(1, "16:00", jetzt), archiviert_am: null, von_name: "Du" }],
  };
  return { aufgaben, antragRechte, markierte, postfachAktionen, gruppenListe, rolle: ICH_ROLLE, anschlaege, eingaenge, ich, dispoprofiles, dispomsgs, showroom: [], gruppe, gruppen, alle, alleReaktionen, angeheftet, termine, umfragen, mitteilungen, postfach, antraege, anforderungen, baustellen,
    // KOMM-DESIGN-4 : les Mitarbeiter de chantier, après les 18 profils — les images placent MA-k en k+6 (MA-13 → 19), d'où MA-20 en tête.
    // E3 (KOMM-DESIGN-9) : la fonction de MA-13 (« Sakra », comme dans son fil), lue par l'en-tête du Postfach.
    verzeichnis: ["MA-20", "MA-13", "MA-14", "MA-15", "MA-16", "MA-17", "MA-18", "MA-19"].map((name) => (name === "MA-13" ? { name, funktion: "Sakra" } : { name })) };
}

let stand = null;
/** Le monde « komm », ou `null` (prod, ou autre monde). Construit une fois par chargement. */
export function kommWelt() {
  if (!(import.meta.env && import.meta.env.DEV) || !kommWeltAktiv()) return null;   // audit2 restes R7 : hors Vite (node nu) `import.meta.env` est indéfini
  return stand || (stand = bauen(Date.now()));
}
/** Pour les bancs. */
export const _kommWeltBauen = (jetzt = Date.now()) => bauen(jetzt);

/** 08.11 KOMM-DESIGN-6 · le fragment « Aufgaben » du monde komm, EN MÉMOIRE : rien n'est écrit dans `state:koordination`
 *  (le magasin du dev est partagé avec le monde normal : une tâche semée y resterait). Dans le monde komm, la liste lue par
 *  Team (useMeineTodos) est celle des images (`lokal` = l'état local après un geste, sinon `welt.aufgaben`), et l'écriture
 *  (`todoSpeichern`) met à jour cet état local par `setzen`. Hors du monde komm (prod, dev normal) : `todos` tel quel. */
export function kommTodos(todos, welt = kommWelt(), lokal = null, setzen = null) {
  if (!welt || !Array.isArray(welt.aufgaben)) return todos;
  const liste = Array.isArray(lokal) ? lokal : welt.aufgaben;
  return { ...todos, laedt: false, alleTodos: liste, refresh: async () => {},
    todoSpeichern: async (t) => { const n = liste.map((x) => (x.id === t.id ? { ...x, ...t } : x)); if (typeof setzen === "function") setzen(n); return t; } };
}

/** 08.11 KOMM-DESIGN-6 · le fragment « groupes » du monde komm (API f : letzte.wer/mein, ungelesen), EN MÉMOIRE, posé sur la
 *  réponse de team_gruppen_meine (branche démo du lot chat, non modifiée). `gelesen` = les groupes ouverts depuis le chargement
 *  (team_gruppe_gelesen_setzen) : leur `ungelesen` tombe à 0. Hors du monde komm : `gruppen` tel quel. */
export function kommGruppen(gruppen, welt = kommWelt(), gelesen = null) {
  if (!welt || !welt.gruppenListe || !Array.isArray(gruppen)) return gruppen;
  return gruppen.map((g) => {
    const x = g && welt.gruppenListe[g.id];
    if (!x) return g;
    const zu = gelesen && gelesen.has(g.id);
    return { ...g, ungelesen: zu ? 0 : x.ungelesen, ...(x.dringend_ungelesen ? { dringend_ungelesen: zu ? 0 : x.dringend_ungelesen } : {}), letzte: g.letzte ? { ...g.letzte, wer: x.wer, mein: !!x.mein } : g.letzte };
  });
}
