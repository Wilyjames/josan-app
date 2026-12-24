// JUMEAU-3 (24.12.2026) — LA CORBEILLE, DITE À WILY : « Was liegt im Papierkorb? », « Hol den gelöschten Artikel zurück ». Les portes sont celles des écrans
// (Fuhrpark, Material, Unterkunft, Fahrgemeinschaft) ; un profil n'entend que les corbeilles de ses écrans. Le retour d'un retour : l'écran supprime de nouveau.
import { berlinDatum } from "../../../lib/dates.js"; import { ansichtenVon, istAdmin } from "../../../lib/roles.js"; import { txt, klein, nein, RUECKNAHME } from "../handelnBueroHilfe.js";
import { ohneRecht, recht, schreiben, ausfall } from "./rsLesen.js"; import { selbstLesen } from "../../../lib/assistent/selbstLesen1224.js"; import { antwortBauen } from "./rechnen.js";

const FP = () => import("../../fuhrpark/papierkorb1224.js"), MT = () => import("../../material/papierkorb1224.js"), UK = () => import("../../unterkunft/papierkorb1224.js"), FG = () => import("../../fahrgemeinschaft/repository.js"), FV = () => import("../../fahrgemeinschaft/vorschlagKorb1224.js");
const fp = async () => (await import("../../fuhrpark/repository.js")).fuhrparkRepository, mt = async () => (await import("../../material/repository.js")).materialRepository;
const fpArt = (art, wort, ansicht, was, weg) => ({ bereich: "fuhrpark", wort, ansicht, was, liste: async () => { const m = await FP(); return m.papierkorbAn() ? (await m.fuhrparkPapierkorb.papierkorb()).filter((x) => x.art === art).map((x) => ({ id: x.id, am: x.geloeschtAm, von: x.geloeschtVon, warum: txt(x.geloeschtGrund), titel: m.korbTitel(x) })) : []; },
  holen: async ({ id, grund, von, rolle, schreibRechte }) => (await FP()).fuhrparkPapierkorb.wiederherstellen({ id, art, grund, akteur: von, rolle, schreibRechte }), weg });
const mtArt = (art, wort, was, titel, o = {}) => ({ bereich: "material", wort, ansicht: "material", was, ...o, liste: async () => { const m = await MT(); return m.papierkorbAn() ? (await m.materialPapierkorb.papierkorb()).filter((x) => x.art === art).map((x) => ({ id: x.id, am: x.geloeschtAm, von: x.geloeschtVon, warum: txt(x.geloeschtGrund), titel: titel(x, m.korbAnzahl(x)) })) : []; },
  holen: async ({ id, am, grund, von, rolle, schreibRechte }) => (await MT()).materialPapierkorb.wiederherstellen({ id, geloeschtAm: am, grund, akteur: von, rolle, schreibRechte }) });
/** Chaque sorte de chose supprimée : son écran, son droit, les mots qui la nomment, lire, faire revenir, supprimer de nouveau. */
const ARTEN = Object.freeze({
  fahrzeug: fpArt("fahrzeug", "Fahrzeug", "fzliste", /fahrzeug(?!kosten|dok|pap)|\bautos?\b|\bwagen\b|\bbuss?e?\b|transporter|\blkw\b|\bpkw\b/iu, async (id, p) => (await fp()).loeschen(id, p.von, { rolle: p.rolle, schreibRechte: p.schreibRechte, grund: RUECKNAHME })),
  versicherung: fpArt("versicherung", "Versicherung", "fzversicherung", /versicherung|police/iu, async (id, p) => (await fp()).versicherungLoeschen({ id, grund: RUECKNAHME, rolle: p.rolle, schreibRechte: p.schreibRechte, akteur: p.von })),
  kosten: fpArt("kosten", "Kfz-Kosten", "fzkosten", /kosten|kfz-?steuer/iu, async (id, p) => (await fp()).kfzKostenLoeschen({ id, grund: RUECKNAHME, rolle: p.rolle, schreibRechte: p.schreibRechte, akteur: p.von })),
  dokument: fpArt("dokument", "Fahrzeugdokument", "fzpostfach", /(?:fahrzeug|kfz)-?(?:dokument|papier|schein)\p{L}*/iu, async (id, p) => (await fp()).fahrzeugDokumentLoeschen({ id, grund: RUECKNAHME, rolle: p.rolle, schreibRechte: p.schreibRechte, akteur: p.von })),
  artikel: { ...mtArt("artikel", "Artikel", /artikel|\bmaterial\b(?!-?(?:dashboard|journal|bewegung))|inventar/iu, (x) => txt(x.eintrag && x.eintrag.name) || "ohne Namen"), weg: async (id, p) => (await mt()).inventarLoeschen(id, RUECKNAHME, p.von) },
  journal: mtArt("journal", "Materialbewegungen", /journal|bewegung|dashboard/iu, (x, n) => `${n.bewegungen} Bewegungen, ${n.rueckgaben} Rückgaben`, { nur: istAdmin }),
  unterkunft: { bereich: "unterkunft", wort: "Unterkunft", ansicht: "unterkunft", was: /unterk\p{L}*|\bhaus\b|häuser|wohnung|pension|hotel/iu, liste: async () => { const m = await UK(); return m.papierkorbAn() ? (await m.unterkunftPapierkorb.liste()).map((x) => ({ id: x.id, am: x.geloeschtAm, von: x.geloeschtVon, warum: txt(x.geloeschtGrund), titel: txt(x.eintrag.name) || "ohne Namen" })) : []; },
    holen: async ({ id, am, grund, von, rolle, schreibRechte }) => (await UK()).unterkunftPapierkorb.wiederherstellen({ id, geloeschtAm: am, grund, akteur: von, rolle, schreibRechte }), weg: async (id, p) => (await import("../../unterkunft/repository.js")).unterkunftRepository.loeschen(id, p.von, RUECKNAHME) },
  fahrt: { bereich: "fahrgemeinschaft", wort: "Fahrt", ansicht: "fahrgemeinschaft", was: /\bfahrt(?:en)?\b|fahrgemeinschaft/iu, liste: async () => (await (await FG()).fahrgemeinschaftRepository.papierkorb()).map((x) => ({ id: x.id, am: x.deletedAt, von: x.geloeschtVon, warum: txt(x.geloeschtGrund), titel: [berlinDatum(x.datum), txt(x.baustelle), txt(x.fahrerName)].filter(Boolean).join(", ") })),
    holen: async ({ id, grund, von, rolle, schreibRechte }) => (await FG()).fahrgemeinschaftRepository.wiederherstellen(id, von, grund, { rolle, schreibRechte }), weg: async (id, p) => (await FG()).fahrgemeinschaftRepository.loeschen(id, p.von, RUECKNAHME, { rolle: p.rolle, schreibRechte: p.schreibRechte }) },
  vorschlag: { bereich: "fahrgemeinschaft", wort: "Fahrgemeinschaft-Vorschlag", ansicht: "fahrgemeinschaft", was: /vorschl[aä]g|fahrgemeinschaft/iu, liste: async () => { const m = await FV(); return m.vorschlagKorbAn() ? (await m.vorschlagKorb.liste()).map((x) => ({ id: x.id, am: x.deletedAt, von: x.geloeschtVon, warum: txt(x.geloeschtGrund), titel: [berlinDatum(x.eintrag.datum), txt(x.eintrag.baustelle), txt((x.eintrag.fahrer || {}).name)].filter(Boolean).join(", ") })) : []; },
    holen: async ({ id, am, grund, von, rolle, schreibRechte }) => (await FV()).vorschlagKorb.wiederherstellen({ id, geloeschtAm: am, grund, akteur: von, rolle, schreibRechte }), weg: async (id, p) => (await FV()).vorschlagKorb.entfernen(id, p.von, RUECKNAHME) },
});
const BEREICH = Object.freeze({ fuhrpark: /fuhrpark/iu, material: /\bmaterial\b|\blager\b/iu, unterkunft: /unterkünfte/iu, fahrgemeinschaft: /fahrgemeinschaft/iu });

const KORB = /papierkorb|müll(?:eimer|tonne)?\b/iu, WEG = /gelöscht|geloescht|entfernt|zurückgesetzt/iu, HOLT = /\b(?:wieder\s*her(?:stell\p{L}*)?|wiederherstell\p{L}*|zurück(?:hol\p{L}*)?|rückgängig)(?!\p{L})/iu;
/** Ce qui a sa propre corbeille ou son propre retour ailleurs. */
const FREMD = /projekt|leistungsnachweis|\blns?\b|\bdatei|\bfotos?\b|schicht|\bplan\b|\bwoche|antrag|urlaub|(?:^|[^r])sicherung|backup|\bziele?\b|aufgabe|termin|nachricht|rückgabe|\babzug|vorschuss|\blohn/iu;
const FRAGE = /\?\s*$|^(?:bitte\s+)?(?:was|welche\p{L}*|wer|wann|wie|ist|sind|liegt|gibt|zeig\p{L}*|öffne|nenn\p{L}*|liste)(?!\p{L})/iu;
const genannt = (s) => Object.keys(ARTEN).filter((a) => ARTEN[a].was.test(s));
/** « Was liegt im Papierkorb? », « Welche Artikel wurden gelöscht? », « Zeig mir den Papierkorb ». */
export const korbFrage = (roh) => { const s = txt(roh); return FRAGE.test(s) && !FREMD.test(s) && (KORB.test(s) || (WEG.test(s) && (genannt(s).length > 0 || Object.values(BEREICH).some((r) => r.test(s))))); };
/** « Hol den gelöschten Artikel zurück », « Stell die Unterkunft … wieder her », « Mach das Löschen vom Bus 5 rückgängig ». */
// Ein Tankbeleg hat seinen eigenen Papierkorb (rsKraftBelege.js, A4)
export const korbOrdre = (roh) => { const s = txt(roh); return !FRAGE.test(s) && !FREMD.test(s) && !/(?:^|[\s,])(?:tank)?(?:belege?|quittung(?:en)?)(?!\p{L})/iu.test(s) && !/:\s/u.test(s) && ((HOLT.test(s) && (KORB.test(s) || WEG.test(s) || /lösch/iu.test(s) || (/wieder\s*her/iu.test(s) && genannt(s).length > 0))) || (KORB.test(s) && /^(?:bitte\s+)?(?:hol|nimm|bring|stell)/iu.test(s))); };

/** Les corbeilles que CE profil voit, lues ensemble. `null` : une lecture est tombée deux fois. */
async function lesen(o, arten) {
  const menue = (() => { try { return ansichtenVon(o.kontext.drole) || []; } catch { return []; } })(); const da = arten.filter((a) => menue.includes(ARTEN[a].ansicht) && (!ARTEN[a].nur || ARTEN[a].nur(o.kontext.drole)));
  const f = (o.lesen && o.lesen.korb) || (async (a) => ARTEN[a].liste());
  const r = await selbstLesen(async () => { const l = await Promise.all(da.map(async (a) => ((await f(a)) || []).map((x) => ({ ...x, art: a })))); const { leseFehlerFuer } = await import("../../../lib/leseFehler.js"); return leseFehlerFuer(["state:fuhrpark", "state:material", "state:unterkunft", "state:unterkunft_papierkorb", "state:fahrgemeinschaft_papierkorb"]) ? null : l.flat(); }, o.lesen && o.lesen.rsPause != null ? { pause: o.lesen.rsPause } : undefined);
  return { da, alle: r.da ? r.wert.sort((a, b) => txt(b.am).localeCompare(txt(a.am))) : null };
}
const artenIm = (s) => { const g = genannt(s); if (g.length) return g; const b = Object.keys(BEREICH).filter((k) => BEREICH[k].test(s)); return b.length ? Object.keys(ARTEN).filter((a) => b.includes(ARTEN[a].bereich)) : Object.keys(ARTEN); };
const zeile = (x) => `${ARTEN[x.art].wort} ${x.titel}`, wann = (x) => `gelöscht am ${berlinDatum(x.am)}${x.von ? ` von ${txt(x.von)}` : ""}`;
const chip = (x) => ({ text: `${x.titel} zurückholen`, frage: `Hol ${ARTEN[x.art].wort} ${x.titel} aus dem Papierkorb zurück` });
const darf = (o, x) => !ohneRecht(ARTEN[x.art].bereich, recht(o));
const nichtDein = { halt: "Das gehört nicht zu deinem Bereich." };

async function zeigen(o) {
  const { da, alle } = await lesen(o, artenIm(o.satz)); if (!da.length) return nichtDein; if (!alle) return ausfall("korb", o.satz);
  if (!alle.length) { const n = genannt(o.satz); return { antwort: antwortBauen(n.length && n.length < 3 ? `${n.map((a) => ARTEN[a].wort).join(" oder ")}: Im Papierkorb liegt nichts` : "Der Papierkorb ist leer") }; }
  return { antwort: antwortBauen(alle.length === 1 ? "Im Papierkorb liegt 1 Eintrag" : `Im Papierkorb liegen ${alle.length} Einträge`, { mehr: [...alle.slice(0, 8).map((x) => `${zeile(x)}, ${wann(x)}`), alle.length > 8 ? `Und ${alle.length - 8} weitere` : ""], chips: alle.filter((x) => darf(o, x)).slice(0, 4).map(chip) }) };
}

const worte = (s) => klein(s).split(/[^\p{L}\d]+/u).filter((w) => w.length > 1);
/** Les mots du titre dits dans la phrase : le plus de mots justes gagne. */
function passend(alle, satz) { const s = new Set(worte(satz)), punkte = alle.map((x) => worte(x.titel).filter((w) => s.has(w) && !genannt(w).length).length), max = Math.max(0, ...punkte); return max ? alle.filter((_, i) => punkte[i] === max) : alle; }
/** Un nom dit que la corbeille ne connaît pas arrête l'ordre : sinon une autre chose reviendrait. */
const RAHMEN = /^(?:bitte|hol\p{L}*|stell\p{L}*|bring\p{L}*|nimm|mach\p{L}*|gib|mir|uns|den|die|das|dem|der|des|ein\p{L}*|aus|vom|von|im|in|wieder|her|zurück\p{L}*|rückgängig|wiederherstell\p{L}*|gelöscht\p{L}*|entfernt\p{L}*|zurückgesetzt\p{L}*|lösch\p{L}*|papierkorb|müll\p{L}*|letzt\p{L}*|zuletzt|alt\p{L}*|heute|gestern|jetzt|doch|und|weil|fuhrpark|lager|material\p{L}*)$/iu;
const fremdesWort = (satz, kennt) => txt(satz).replace(/\bweil\b.*$/iu, "").split(/[^\p{L}\d-]+/u).filter((w) => w && !RAHMEN.test(w) && !genannt(w).length && !worte(w).every((x) => kennt.has(x)) && (/^\p{Lu}/u.test(w) || /\d/u.test(w)))[0] || null;
async function zurueckholen(o) {
  const { da, alle } = await lesen(o, artenIm(o.satz)); if (!da.length) return nichtDein; if (!alle) return ausfall("korb", o.satz);
  const l = passend(alle, o.satz), fremd = fremdesWort(o.satz, new Set(l.flatMap((x) => worte(x.titel)))); if (!alle.length || fremd) return { halt: fremd ? `„${fremd}“ liegt nicht im Papierkorb.` : "Davon liegt nichts im Papierkorb.", zeilen: alle.slice(0, 8).map((x) => [ARTEN[x.art].wort, `${x.titel}, ${wann(x)}`]) };
  const eins = l.length === 1 || /\b(?:zuletzt|letzte[nrs]?)\b/iu.test(o.satz) ? l[0] : null;
  if (!eins) return { weiter: antwortBauen("Was genau soll zurückkommen", { mehr: l.slice(0, 8).map((x) => `${zeile(x)}, ${wann(x)}`), chips: l.filter((x) => darf(o, x)).slice(0, 4).map(chip) }) };
  if (!darf(o, eins)) return { halt: "Dein Profil darf das nicht ändern.", zeilen: [[ARTEN[eins.art].wort, eins.titel]] };
  const gesagt = txt((/\bweil\b\s*(.+)$/iu.exec(txt(o.satz).replace(/[.!]+$/u, "")) || [])[1]), grund = gesagt || txt(o.satz).replace(/[.!]+$/u, "");
  return { zeilen: [[ARTEN[eins.art].wort, eins.titel], ["Gelöscht", `am ${berlinDatum(eins.am)}${eins.von ? ` von ${txt(eins.von)}` : ""}`], ...(eins.warum ? [["Warum gelöscht", eins.warum]] : []), ...(gesagt ? [["Grund", gesagt]] : [])], offen: ["Es kommt so zurück, wie es war, mit allem, was dazugehört."],
    schritt: { porte: KORB_TUER, args: { art: eins.art, id: eins.id, am: eins.am, grund, ...recht(o) }, text: `${zeile(eins)} aus dem Papierkorb zurückholen` } };
}

export const KORB_TUER = "papierkorbHolen";
const alleAnsichten = [...new Set(Object.values(ARTEN).map((a) => a.ansicht))], alleBereiche = [...new Set(Object.values(ARTEN).map((a) => a.bereich))];
export const KORB_GESTEN = Object.freeze([
  { id: "korb_zeigen", titel: "Papierkorb zeigen", auftrag: "aufgabe-zuweisen", ansichten: alleAnsichten, re: FRAGE, passt: korbFrage, lesen: zeigen },
  { id: "korb_holen", titel: "Aus dem Papierkorb holen", auftrag: "aufgabe-zuweisen", ansichten: alleAnsichten, recht: alleBereiche, re: /\p{L}/u, passt: korbOrdre, lesen: zurueckholen },
]);
export const korbTueren = () => ({
  [KORB_TUER]: async ({ art, id, am, grund, profil: rolle, schreibRechte, von } = {}) => {
    const a = ARTEN[art]; if (!a) return nein("weg", "Das liegt nicht mehr im Papierkorb."); const zu = ohneRecht(a.bereich, { profil: rolle, schreibRechte }); if (zu) return zu;
    return schreiben(async () => { const r = await a.holen({ id, am, grund, von, rolle, schreibRechte }); return { ok: true, id, ...(r && r.doppelt ? { hinweis: `${r.doppelt} Belegungen überschneiden sich mit einer anderen Unterkunft. Bitte prüfen.` } : {}) }; });
  },
  papierkorbHolenZurueck: async ({ art, id, profil: rolle, schreibRechte, von } = {}) => {
    const a = ARTEN[art]; if (!a || !a.weg) return nein("nichts", "Das nimmst du am Bildschirm zurück: dort setzt du die Bewegungen selbst wieder zurück."); const zu = ohneRecht(a.bereich, { profil: rolle, schreibRechte }); if (zu) return zu;
    return schreiben(async () => { await a.weg(id, { rolle, schreibRechte, von }); return { ok: true }; });
  },
});
