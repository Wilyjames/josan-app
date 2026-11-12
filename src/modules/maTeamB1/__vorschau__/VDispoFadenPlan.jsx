// MA-13 · 09.11.2026 — LE CAS DE LE PROPRIÉTAIRE, reproductible : le fil « Disposition · Allgemein » avec le
// PLAN DE SEMAINE que la Disposition envoie en texte brut, comme sur un téléphone — *gras*, _italique_,
// ~barré~, des liens de carte entiers, une quarantaine de lignes d'un bloc. C'est l'écran qu'il a
// photographié (« ça a l'air vraiment très très touffu »). Aucune donnée réelle : chantiers inventés,
// un lien de carte public, aucun nom de personne existant.
import DispoFaden from "../DispoFaden.jsx";

const TS = "2026-11-09T06:12:00.000Z";
const PLAN = [
  "*WOCHENPLAN KW 46* — Stand Montag 07:00",
  "",
  "_Bitte bis Dienstag 18:00 bestätigen._",
  "",
  "*Mo 09.11.* Bf Bruchsal, Gleis 4",
  "Treffpunkt 05:45 am Containerplatz — https://maps.google.de/maps?q=49.1283,8.5980",
  "Sicherungsposten: 2 · Material: Kasten 7, Warnkleidung komplett",
  "",
  "*Di 10.11.* Bf Landau",
  "Treffpunkt 05:30 Parkplatz Süd — https://maps.app.goo.gl/beispielroute",
  "~Achtung: Sperrung bis 12:00~ (aufgehoben)",
  "",
  "*Mi 11.11.* Wörth Hafen",
  "Treffpunkt 06:00 Tor 3 — https://www.openstreetmap.org/#map=17/49.05/8.27",
  "Fahrgemeinschaft ab Karlsruhe möglich, bitte im Chat melden",
  "",
  "*Do 12.11.* Mannheim Strecke",
  "Treffpunkt 05:15 Betriebshof",
  "Lange Schicht — Pausenregelung wie besprochen",
  "",
  "*Fr 13.11.* Bf Bruchsal, Gleis 1",
  "Treffpunkt 06:00 Containerplatz",
  "",
  "_Tankbelege bitte noch diese Woche einreichen._",
  "Fragen: direkt hier im Chat. — Disposition",
].join("\n");

const MSGS = [
  { id: "p1", maId: "ma-13", name: "Mitarbeiter", from: "dispo", von: "Disposition", topic: "allgemein", text: PLAN, ts: TS, rd: true, rm: true },
  { id: "p2", maId: "ma-13", name: "Mitarbeiter", from: "ma", topic: "allgemein", text: "Alles klar, *bestätigt*. Am Mittwoch nehme ich jemanden ab Karlsruhe mit.", ts: "2026-11-09T06:20:00.000Z", rd: true, rm: true },
];

export default function V() {
  const me = { id: "ma-13", name: "Mitarbeiter" };
  return <DispoFaden me={me} name={me.name} msgs={MSGS} setMsgs={() => {}} toast={() => {}} />;
}
