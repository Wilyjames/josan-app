// ============================================================
//  DER ZWILLING LÖST · u-meldungen.js (ZWILLING-SMART-4, 24.12.2026 ; ordre du Chef, 23:08) — LES MELDUNGEN ET LES ABLÄUFE. PUR. Contrat : vertrag.js ; les portes : u-meldungen-tueren.js.
//  Causes : ablauf, spaet, offen, alt, nachricht, anders, kenntnis (seite/stau.js, table U).
//  Une ligne = { id, auch?: [« signal:… »], name, dran } : `auch` = les copies que la page a réunies, `dran` = le responsable qu'elle montre. Personne de nommé : « Aufgabe an … » du registre reste.
//  Aucune écriture neuve : la cloche, les Aufgaben, les Ablauf-Schritte et la Gruppe gardent leurs règles et leurs droits.
// ============================================================
const txt = (v) => (v == null ? "" : String(v)).trim();
const L = (x) => (Array.isArray(x) ? x : []);
const einmal = (l) => [...new Set(l)];

/** Les identifiants de cloche derrière une ligne : `signal:<id>` et les copies que la page a réunies (`auch`). */
export const glockenIds = (d) => einmal([...L(d && d.auch), d && d.id].map(txt).filter((x) => /^signal:/.test(x)).map((x) => x.slice(7)).filter((x) => x && !/^abwesenheit(:|$)/.test(x)));
/** « ablauf:<ketteId>:<nr> » → { ketteId, nr } ; l'identifiant d'une chaîne porte lui-même des « : ». */
export function schrittVon(d) { const m = /^ablauf:(?!bald:|fertig:)(.+):(\d+)$/.exec(txt(d && d.id)); return m ? { ketteId: m[1], nr: Number(m[2]) } : null; }
/** « gruppe:neu » · « gruppe:erinnerung:<id> » · « gruppe:<id> » (mon message, pas lu par tous) · « dringend:<id> » (à tous ; « Deine … » = le mien). */
export function nachrichtVon(d) {
  const i = txt(d && d.id), m = /^gruppe:erinnerung:(.+)$/.exec(i); if (m) return { art: "erinnerung", id: m[1] };
  if (i === "gruppe:neu") return { art: "neu", id: "" };
  if (/^gruppe:.+/.test(i)) return { art: "mein", id: i.slice(7) };
  if (/^dringend:.+/.test(i)) return { art: /^Deine /.test(txt(d.name)) ? "mein_alle" : "alle", id: i.slice(9) };
  if (/^mitteilung:(?!rest$)./.test(i)) return { art: "ma", id: i.slice(11) };
  if (/^postfach:./.test(i)) return { art: "post", id: i.slice(9) };
  return null;
}
/** Le nom que la page donne au responsable → le profil. Les mots de la maison (DROLE_LABEL) et ceux de la page (domaenen/signale.js, PROFIL_WORT). */
const SEITE_WORT = Object.freeze({ geschäftsführung: "chefin", administration: "master", administrator: "master", teamleitung: "teamleiter", einsatzleitung: "einsatzleiter", disposition: "einsatzleiter", unterkunft: "unterkunft", fahrgemeinschaft: "fahrgemeinschaft", "statistik und rechnung": "statistiker", statistik: "statistiker", statistiker: "statistiker",
  projektleitung: "projektmanager", projektmanager: "projektmanager", kraftstoff: "kraftstoff", fuhrpark: "fuhrpark", verwaltung: "verwaltung", material: "material", materialwirtschaft: "material", leistungsnachweise: "lnb", "ln-management": "lnb", qualitätsmanagement: "qm", qm: "qm" });
export const profilVon = (wort) => SEITE_WORT[txt(wort).toLowerCase()] || null;
/** Les profils derrière « Dran: … » ; la Lohnbuchhaltung reste dehors (fermée). */
export const profileVon = (d) => einmal(txt(d && d.dran).split(/, | und /).map(profilVon).filter((p) => p && p !== "lohn"));
export const PROFIL_NAME = Object.freeze({ chefin: "Geschäftsführung", master: "Administration", teamleiter: "Teamleitung", einsatzleiter: "Einsatzleitung", unterkunft: "Unterkunft", fahrgemeinschaft: "Fahrgemeinschaft", statistiker: "Statistik", projektmanager: "Projektleitung", kraftstoff: "Kraftstoff", fuhrpark: "Fuhrpark", verwaltung: "Verwaltung", material: "Materialwirtschaft", lnb: "LN-Management", qm: "Qualitätsmanagement" });
export const namen = (l, max = 3) => { const n = einmal(l.map((d) => txt(d && d.name)).filter(Boolean)); return n.length > max ? `${n.slice(0, max).join(", ")} und ${n.length - max} weitere` : n.join(", "); };
/** Profil → ses lignes. */
export const jeProfil = (dinge, ohne = null) => { const m = new Map(); for (const d of dinge) for (const p of profileVon(d)) if (p !== ohne) m.set(p, [...(m.get(p) || []), d]); return m; };
export const ANTWORT_TEXT = "Gelesen, ich kümmere mich darum.";

const mitGlocke = (d) => glockenIds(d).length > 0;
const beiAnderen = (d, wer) => profileVon(d).some((p) => p !== (wer && wer.drole));
const meins = (d, wer) => { const l = txt(d && d.dran); return !!schrittVon(d) && (/(^|, | und )Du($|, | und )/.test(l) || profileVon(d).includes(wer && wer.drole)); };
const istArt = (...a) => (d) => { const n = nachrichtVon(d); return !!n && a.includes(n.art); };
const AN_MICH = (d) => istArt("neu", "erinnerung", "alle", "ma")(d) || (istArt("post")(d) && /noch nicht gelesen/.test(txt(d.grund)));   // un fil déjà lu attend une réponse, pas une lecture
/** Un message d'un Mitarbeiter ou un fil d'Abteilung peut redevenir « non lu » ; la Gruppe et « Alle » non. */
const WIEDER_NEU = istArt("ma", "post");
const zeilen = (dinge) => dinge.map(({ id, auch, name, dran }) => ({ id, ...(auch ? { auch } : {}), ...(name ? { name } : {}), ...(dran ? { dran } : {}) }));
const wohin = (dinge) => { const p = [...jeProfil(dinge).keys()]; return p.length === 1 ? PROFIL_NAME[p[0]] : `${p.length} Abteilungen`; };
const liste = (dinge) => [...jeProfil(dinge)].map(([p, l]) => `${PROFIL_NAME[p]}: ${namen(l)}`).join(". ");
const basis = (ursache, wort, porte, rest) => ({ id: `${ursache}-${wort}`, ursache, haupt: false, einzeln: true, recht: null, porte, args: (dinge) => ({ ursache, zeilen: zeilen(dinge) }), ...rest });

const bestaetigen = (ursache, haupt, eins = "Bestätigen", viele = "Alle # bestätigen") => basis(ursache, "bestaetigen", "meldungBestaetigen", { kurz: "Bestätigen", kann: "meldungMeine", haupt, passt: mitGlocke, knopf: (n) => (n === 1 ? eins : viele.replace("#", n)),
  wirkung: (n) => `${n === 1 ? "Die Meldung ist" : `${n} Meldungen sind`} danach bestätigt und ${n === 1 ? "verlässt" : "verlassen"} deine Liste. An der Sache selbst ändert sich nichts.` });
const erinnern = (ursache) => basis(ursache, "erinnern", "meldungErinnern", { kurz: "Erinnern", passt: beiAnderen, knopf: (n, dinge) => `${wohin(dinge)} jetzt erinnern`, wirkung: (n, dinge) => `${liste(dinge)}. Jede Abteilung bekommt eine Nachricht, die alles nennt.` });
/** Mieux que la tâche du registre quand la ligne dit elle-même à qui elle est ; le QM ne donne pas d'Aufgabe (GF-03) : il garde l'Hinweis du registre. */
const aufgabe = (ursache, haupt = false) => basis(ursache, "aufgabe-dran", "meldungAufgabe", { kurz: "Aufgabe geben", haupt, aufgabe: true, passt: (d, wer) => beiAnderen(d, wer) && !(wer && wer.drole === "qm"), knopf: (n, dinge) => `Aufgabe an ${wohin(dinge)}`, wirkung: (n, dinge) => `${liste(dinge)}. Frist: morgen.` });

export const LOESUNGEN = Object.freeze([
  basis("ablauf", "erledigen", "schrittErledigen", { kann: "schrittKann", kurz: "Schritt erledigt", haupt: true, passt: meins, knopf: (n) => (n === 1 ? "Schritt erledigt, weitergeben" : `${n} Schritte erledigt, weitergeben`),
    wirkung: (n) => `${n === 1 ? "Der Schritt ist" : `${n} Schritte sind`} danach erledigt, und die nächste Abteilung bekommt ihren Schritt, wenn noch einer folgt. Das lässt sich nicht zurücknehmen.` }),
  erinnern("ablauf"), aufgabe("ablauf"),
  bestaetigen("spaet", true, "Erledigt, bestätigen", "Alle # erledigt, bestätigen"), erinnern("spaet"), aufgabe("spaet"),
  bestaetigen("offen", true), erinnern("offen"), aufgabe("offen"),
  bestaetigen("alt", true), erinnern("alt"), aufgabe("alt"),
  basis("nachricht", "lesen", "nachrichtLesen", { kurz: "Gelesen", kann: "nachrichtMeine", haupt: true, passt: AN_MICH, knopf: (n, dinge) => (n > 1 ? `Alle ${n} gelesen` : istArt("erinnerung")(dinge[0]) ? "Erledigt" : "Gelesen"),
    wirkung: (n, dinge) => (dinge.every(WIEDER_NEU) ? `${n === 1 ? "Die Nachricht gilt" : `${n} Nachrichten gelten`} danach als gelesen.` : "Die anderen sehen danach, dass du es gelesen hast. Eine Erinnerung gilt als erledigt. Das lässt sich nicht zurücknehmen.") }),
  bestaetigen("nachricht", true),
  basis("nachricht", "nochmal", "nachrichtNochmal", { kurz: "Erinnern", haupt: true, passt: istArt("mein"), knopf: () => "Wer nicht gelesen hat, jetzt erinnern", wirkung: () => "Jede Abteilung, in der jemand deine Nachricht noch nicht gelesen hat, bekommt eine Erinnerung." }),
  basis("nachricht", "antworten", "nachrichtAntworten", { kurz: "Antworten", kann: "nachrichtMeine", haupt: true, passt: istArt("neu", "ma", "post"), knopf: (n) => (n === 1 ? "Antwort senden" : `Allen ${n} antworten`),
    wirkung: (n, dinge) => (dinge.every(istArt("neu")) ? "Die Antwort steht danach in der Gruppe der Disposition, und die Nachrichten gelten als gelesen." : `Die Antwort geht an ${n === 1 ? "die Person" : "jede dieser Personen"}, und ${n === 1 ? "die Nachricht gilt" : "die Nachrichten gelten"} als gelesen.`),
    eingabe: { art: "text", wort: "Antwort", vor: () => ANTWORT_TEXT }, args: (dinge, { eingabe } = {}) => ({ ursache: "nachricht", zeilen: zeilen(dinge), text: txt(eingabe) }) }),
  erinnern("nachricht"), aufgabe("nachricht"),
  aufgabe("anders", true), erinnern("anders"), bestaetigen("anders", false),
  basis("kenntnis", "gelesen", "meldungGelesen", { kurz: "Gelesen", kann: "meldungMeine", haupt: true, passt: mitGlocke, knopf: (n) => (n === 1 ? "Zur Kenntnis genommen" : `Alle ${n} zur Kenntnis genommen`), wirkung: (n) => `${n === 1 ? "Der Hinweis gilt" : `${n} Hinweise gelten`} danach als gelesen.` }),
  aufgabe("kenntnis"),
]);
