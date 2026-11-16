// ============================================================
//  08.11.2026 · LAUF 4 · B2 — DONNÉES DE DÉMO de la barre du bas et des
//  sous-écrans Team (groupes, Unterweisung, Sakra-Kanal, Schwarzes Brett),
//  relevées dans la maquette rendue (coord/uebergabe @ 78c2eecb84) :
//   · maquettes/ma-mitarbeiter-app.html v22 (.tabbar, SCHUL) ;
//   · maquettes/team.html#ma (liste des chats, fil g-unt, fiche « Info »).
//  Pour la porte pixels en ?dev=ma (écart < 1 % à 390×844) : l'app montre
//  exactement ce que montre la maquette. Fichier PASSIF : aucun appel, aucun
//  dépôt, aucune écriture — le seed démo le lit, l'écran ne le lit jamais.
//  Pseudonymes de la maquette seulement (MA-n) : aucune donnée personnelle.
// ============================================================

/** La barre : ordre, libellé, pastille et teinte (« g » = or, sinon rouge). */
export const DEMO_TABBAR = Object.freeze([
  { id: "heute", label: "Heute", n: 0 },
  { id: "plan", label: "Plan", n: 5, ton: "rot" },
  { id: "stunden", label: "Stunden", n: 0 },
  { id: "team", label: "Team", n: 7, ton: "rot" },
  { id: "tank", label: "Tank", n: 2, ton: "gold" },
  { id: "material", label: "Material", n: 4, ton: "gold" },
]);

/** CH-06 · le groupe de la Disposition, vu par le MA (team.html#ma, fil g-unt). */
export const DEMO_GRUPPE_UNTERWEISUNG = Object.freeze({
  id: "g-unt",
  name: "Unterweisung Gleisbereich",
  typ: "unterweisung",
  untertitel: "Gruppe · 6 Mitglieder",
  hinweis: "Gruppe der Disposition. Alle Mitglieder sehen diese Nachrichten.",
  mitglieder: Object.freeze([
    { kuerzel: "13", name: "Du", rolle: "Sakra", ich: true },
    { kuerzel: "DU", name: "Disposition", rolle: "Geschäftsführung" },
    { kuerzel: "M4", name: "MA-4", rolle: "Einsatzleitung" },
    { kuerzel: "14", name: "MA-14", rolle: "Sicherungsposten" },
    { kuerzel: "15", name: "MA-15", rolle: "Sakra" },
    { kuerzel: "17", name: "MA-17", rolle: "Helfer" },
  ]),
  liste: Object.freeze({ zeit: "Gestern", vorschau: "Disposition: Unterweisung: Arbeiten im Gleisbereich", ungelesen: 2 }),
  faden: Object.freeze([
    { art: "tag", text: "GESTERN" },
    { art: "system", text: "Du hast die Gruppe „Unterweisung Gleisbereich“ erstellt · Unterweisung" },
    { art: "unterweisung", id: "x44", titel: "Unterweisung: Arbeiten im Gleisbereich", ab: "Mo. 09.11.",
      text: "Neue Regeln für Sperrpausen und Posten ab 09.11.", gruppe: "Unterweisung Gleisbereich",
      zeit: "16:05", knopf: "Gelesen & verstanden" },
  ]),
  info: Object.freeze({ titel: "Info", untertitel: "Gruppe · Unterweisung", verlassen: "Gruppe verlassen" }),
});

/** AU-05 · « Meine Unterweisungen & Schulungen » (Profil, SCHUL de la v22). */
export const DEMO_SCHULUNGEN = Object.freeze([
  { t: "Unterweisung: Arbeiten im Gleisbereich", d: "bitte bis Di., 10.11.2026 bestätigen",
    o: "Gruppe „Unterweisung Gleisbereich“ in Team", h: "Lesebestätigung offen", lese: "g-unt" },
  { t: "Schulung: ATWS-Bedienung", d: "Di., 24.11.2026 · 08:00 – 16:00", o: "Depot Nord, Schulungsraum", h: "8 Std. · bezahlt", neu: true },
  { t: "Sicherheitsunterweisung Gleisbau 2026", d: "12.01.2026", o: "Depot Nord", h: "2 Std. · teilgenommen ✓" },
  { t: "Einweisung SAS · BS-014", d: "Mo., 09.11.2026 · 06:45", o: "am Stellwerk · vor Ort", h: "Pflicht für die Schicht" },
]);

/** CH-05 · Sakra-Kanal (liste team.html#ma + message de la v22). */
export const DEMO_SAKRA_KANAL = Object.freeze({
  id: "sakra", name: "Sakra-Kanal", untertitel: "Alle Sakra · Betra, SiPla, Vorlagen",
  liste: { zeit: "08:20", vorschau: "MA-20: BS-033 ist hochgeladen.", ungelesen: 2 },
  nachrichten: [
    { von: "MA-21", rolle: "Sakra", text: "Neue Betra-Vorlage ab KW 47 liegt im Sakra-Kanal. Bitte vor der nächsten Schicht ansehen.",
      zeit: "Gestern", anhang: "Betra-Vorlage_KW47.pdf" },
  ],
});

/** AU-01…04 · Schwarzes Brett (liste team.html#ma). */
export const DEMO_BRETT = Object.freeze({
  id: "brett", name: "Schwarzes Brett", untertitel: "Aushänge der Firma · nur lesen",
  liste: { zeit: "07:30", vorschau: "MA-1: Aushang: Neue Sicherheitsunterweisung Arbeiten im Gleisbereich. Bitte lesen und bestätigen.", ungelesen: 1 },
  zurueckgezogenToast: "Bestätigung zurückgezogen — der Aushang steht wieder bei dir.",
});
