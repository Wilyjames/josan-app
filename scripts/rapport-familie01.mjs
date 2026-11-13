// FAMILLE 01 — S001 → S025. Le SOLL de chaque scénario, module par module.
import fs from "node:fs";
import { rapport, alsMarkdown, alsKonsole, bauWoche, MONTAG } from "./rapport-sollist.mjs";

const eq = (n) => Array.from({ length: n }, (_, i) =>
  ({ funktion: "150 SA", gemeldet: ["Anna", "Bertil", "Carlos"][i] }));

const blocB = ({ titel = "Homburg (Saar)", anr = "A-4712", uhrzeit = "07:00-16:00",
  gemeldet = "Bertil", funktion = "150 SA" } = {}) => ({
  addr: "", rechnr: "", titles: [titel, "", "", "", "", "", ""],
  days: [{ uhrzeit, kunde: "DB Netz", anr, pnr: "", ln: "", lo: "", re: "",
    status: "", kritisch: "", tp: "", ap: "" }, {}, {}, {}, {}, {}, {}],
  pers: [{ perDay: [{ funktion, gemeldet, abgerechnet: "", auto: "" },
    {}, {}, {}, {}, {}, {}] }],
  mat: [] });

const TYP = { id: "t1", name: "SAKRA-Schein", pflicht: true };
const dok = (ablaufAm) => [{ id: "d1", mitarbeiterId: "m1", typId: "t1", ablaufAm,
  createdAt: "2026-07-01T00:00:00Z" }];

export const SZENARIEN = [
  {
    id: "S001", titel: "Nouvelle Baustelle, équipe complète, véhicules, Unterkunft",
    akt: "L'EL crée la Baustelle et la Schicht du lundi avec 3 Mitarbeiter. Personne n'a encore confirmé.",
    week: bauWoche({ leute: eq(3) }), ctx: { torAn: true },
    soll: {
      einsatzplanung: { anzahl: 3, namen: ["Anna", "Bertil", "Carlos"],
        baustellen: ["Kaiserslautern Hbf"], unbestaetigt: 3 },
      lohn: { schichten: 0, brutto: 0, mitarbeiter: 0 },
      bestaetigung: { status: ["offen", "offen", "offen"], bestaetigbar: 1 },
      durchfuehrung: { faellig: 3 },
      ln: { relevant: [true, true, true], gedeckteTage: [0] },
      rechnung: { baustellen: 1 },
      projekte: { schichten: 3, ausfaelle: 0 },
      abschluss: { imMonat: 3, bereit: false },
      chat: { team: ["Anna", "Bertil", "Carlos"] },
      sync: { anzahl: 3, gleich: true },
    },
  },
  {
    id: "S001b", titel: "…la même, une fois CONFIRMÉE par les trois",
    akt: "Les 3 Mitarbeiter confirment. Rien d'autre ne change.",
    week: bauWoche({ leute: eq(3) }),
    ctx: { torAn: true, conf2: Object.fromEntries(["Anna", "Bertil", "Carlos"]
      .map((n, i) => [`KW33_${n}`, { schichten: { [`b0:t0:p${i}`]:
        { st: "bestaetigt", ts: "2026-08-09T10:00:00Z", v: null, snap: null } } }])) },
    soll: {
      einsatzplanung: { anzahl: 3, unbestaetigt: 0 },
      lohn: { schichten: 3, mitarbeiter: 3 },
      bestaetigung: { status: ["bestaetigt", "bestaetigt", "bestaetigt"] },
      projekte: { schichten: 3 }, rechnung: { baustellen: 1 },
      abschluss: { bereit: false },
    },
  },
  {
    id: "S002", titel: "Équipe mixte SAKRA / SIPO",
    akt: "Deux fonctions différentes sur la même Schicht, deux taux différents.",
    week: bauWoche({ leute: [{ funktion: "150 SA", gemeldet: "Anna" },
      { funktion: "100 SI", gemeldet: "Carlos" }] }), ctx: { torAn: false },
    soll: {
      einsatzplanung: { anzahl: 2, namen: ["Anna", "Carlos"],
        funktionen: ["150 SA", "100 SI"] },
      lohn: { mitarbeiter: 2, schichten: 2, ohneSatz: 0 },
      projekte: { schichten: 2 }, chat: { team: ["Anna", "Carlos"] },
      sync: { gleich: true },
    },
  },
  {
    id: "S002b", titel: "…une fonction SANS taux au barème",
    akt: "Une fonction inconnue du barème est planifiée.",
    week: bauWoche({ leute: [{ funktion: "999 XX", gemeldet: "Anna" }] }),
    ctx: { torAn: false },
    soll: {
      einsatzplanung: { anzahl: 1 },
      lohn: { schichten: 1, ohneSatz: 1, brutto: 0 },
      projekte: { schichten: 1 },
    },
  },
  {
    id: "S003", titel: "Baustelle de NUIT",
    akt: "Service 22:00 → 06:00, à cheval sur minuit.",
    week: bauWoche({ uhrzeit: "22:00-06:00" }), ctx: { torAn: false },
    soll: {
      einsatzplanung: { anzahl: 1 },
      lohn: { schichten: 1, netMin: 435 },
      ln: { gedeckteTage: [0] }, projekte: { schichten: 1 },
      sync: { gleich: true },
    },
  },
  {
    id: "S006", titel: "Document Pflicht EXPIRÉ avant le début",
    akt: "Le SAKRA-Schein d'Anna a expiré le 01.08 ; la Schicht est le 10.08.",
    week: bauWoche(), ctx: { torAn: false, dokumente: dok("2026-08-01"),
      dokumentTypen: [TYP] },
    soll: {
      verwaltung: { planbar: { Anna: false, Bertil: true, Carlos: true }, gesperrt: 1 },
      einsatzplanung: { anzahl: 1 },
      lohn: { schichten: 1 },
      durchfuehrung: { faellig: 1 },
    },
  },
  {
    id: "S006b", titel: "…le même document RENOUVELÉ",
    akt: "Le Schein est renouvelé jusqu'en 2027.",
    week: bauWoche(), ctx: { torAn: false, dokumente: dok("2027-06-30"),
      dokumentTypen: [TYP] },
    soll: {
      verwaltung: { planbar: { Anna: true, Bertil: true, Carlos: true }, gesperrt: 0 },
      einsatzplanung: { anzahl: 1 },
    },
  },
  {
    id: "S007", titel: "Cinq jours consécutifs, deux Mitarbeiter",
    akt: "La Schicht se répète du lundi au vendredi.",
    week: bauWoche({ tage: [0, 1, 2, 3, 4], leute: eq(2) }), ctx: { torAn: false },
    soll: {
      einsatzplanung: { anzahl: 10 },
      lohn: { schichten: 10, mitarbeiter: 2 },
      ln: { wochenTage: [0, 1, 2, 3, 4] },
      projekte: { schichten: 10 },
      rechnung: { baustellen: 1 },
      sync: { anzahl: 10, gleich: true },
    },
  },
  {
    id: "S009", titel: "Matériel critique sous le seuil",
    akt: "3 Leitkegel en stock pour un minimum de 40.",
    week: bauWoche(), ctx: { torAn: false,
      material: { inventar: [{ id: "a1", name: "Leitkegel", bestand: 3, mindest: 40 }],
        bewegungen: [], rueckgaben: [], audit: [] } },
    soll: {
      material: { artikel: 1, bewegungen: 0, draussen: 0 },
      einsatzplanung: { anzahl: 1 },
    },
  },
  {
    id: "S010", titel: "DEUX Schichten le même jour, deux chantiers",
    akt: "Anna travaille le matin à Kaiserslautern, le soir à Homburg.",
    week: { tag: "KW33", monday: MONTAG,
      blocks: [bauWoche().blocks[0], blocB({ uhrzeit: "17:00-22:00",
        gemeldet: "Anna" })] }, ctx: { torAn: false },
    soll: {
      einsatzplanung: { anzahl: 2,
        baustellen: ["Kaiserslautern Hbf", "Homburg (Saar)"] },
      lohn: { schichten: 2, mitarbeiter: 1, anomalien: [] },
      rechnung: { baustellen: 2 },
      chat: { meineSchichten: 2 },
      projekte: { schichten: 1 },
      sync: { anzahl: 2, gleich: true },
    },
  },
  {
    id: "S012", titel: "La MÊME personne sur deux chantiers, même horaire",
    akt: "Anna est planifiée 07:00-16:00 sur les deux chantiers à la fois.",
    week: { tag: "KW33", monday: MONTAG,
      blocks: [bauWoche().blocks[0], blocB({ gemeldet: "Anna" })] },
    ctx: { torAn: false },
    soll: {
      einsatzplanung: { anzahl: 2 },
      lohn: { mitarbeiter: 1, anomalien: ["stunden_tag_hoch"] },
      rechnung: { baustellen: 2 },
    },
  },
  {
    id: "S020", titel: "Adresse de chantier INCOMPLÈTE",
    akt: "Le champ adresse est vide, tout le reste est normal.",
    week: (() => { const w = bauWoche(); w.blocks[0].addr = ""; return w; })(),
    ctx: { torAn: false },
    soll: {
      einsatzplanung: { anzahl: 1, baustellen: ["Kaiserslautern Hbf"] },
      lohn: { schichten: 1 }, sync: { gleich: true },
    },
  },
  {
    id: "S023", titel: "Une facture couvrant DEUX A-Nummern",
    akt: "RE-9 porte A-4711 et A-4712 : elle touche deux chantiers.",
    week: { tag: "KW33", monday: MONTAG,
      blocks: [bauWoche().blocks[0], blocB()] },
    ctx: { torAn: false,
      rechnreg: { rows: [{ nr: "RE-9", anr: "A-4711, A-4712", eingNetto: 8000 }] } },
    soll: {
      rechnung: { baustellen: 2, klassen: ["manuell", "manuell"] },
      einsatzplanung: { anzahl: 2 },
    },
  },
  {
    id: "S024", titel: "Baustelle DUPLIQUÉE volontairement",
    akt: "Deux Kästen portent le même nom et la même A-Nummer.",
    week: { tag: "KW33", monday: MONTAG,
      blocks: [bauWoche().blocks[0],
        blocB({ titel: "Kaiserslautern Hbf", anr: "A-4711" })] },
    ctx: { torAn: false },
    soll: {
      einsatzplanung: { anzahl: 2, aktiveNamen: ["Kaiserslautern Hbf"] },
      rechnung: { baustellen: 2 },
      projekte: { schichten: 2 },
    },
  },
  {
    id: "S025", titel: "Mitarbeiter NON PLANBAR selon la Verwaltung",
    akt: "Anna est bloquée par un document ; Bertil et Carlos ne le sont pas.",
    week: bauWoche({ leute: eq(3) }), ctx: { torAn: false,
      dokumente: dok("2026-08-01"), dokumentTypen: [TYP] },
    soll: {
      verwaltung: { planbar: { Anna: false, Bertil: true, Carlos: true }, gesperrt: 1 },
      einsatzplanung: { anzahl: 3 },
      durchfuehrung: { faellig: 3 },
    },
  },
];

const rapports = [];
for (const sz of SZENARIEN) {
  const r = await rapport(sz);
  rapports.push(r);
  console.log(alsKonsole(r));
}
const md = ["# RAPPORT SOLL / IST — FAMILLE 01 (S001 → S025)", "",
  "Chaque ligne est un module interrogé après l'acte du scénario.",
  "`SOLL` = ce que le scénario exige · `IST` = ce que l'application fait.", "",
  ...rapports.map(alsMarkdown)].join("\n");
fs.mkdirSync("docs", { recursive: true });
fs.writeFileSync("docs/RAPPORT-SOLLIST-F01.md", md, "utf8");
const ko = rapports.filter((r) => r.ecarts.length);
console.log(`\n=== ${rapports.length} scenarios · ${rapports.reduce((s, r) => s + r.zeilen.length, 0)} points controles · ${ko.length} avec ecart ===`);
