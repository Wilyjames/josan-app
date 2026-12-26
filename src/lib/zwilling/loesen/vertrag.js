// ============================================================
//  DER ZWILLING LÖST · LE CONTRAT (JUMEAU-1, 24.12.2026 ; ordre du Chef de 23:08). PUR.
//  « À chaque problème posé, le jumeau propose des alternatives ; il faut seulement appuyer sur un bouton. » Une seule source : la ville, Wily et la Lage montrent les mêmes boutons.
//
//  UN DOMAINE = DEUX FICHIERS, trouvés tout seuls par register.js (personne n'écrit dans register.js) :
//    u-<domaine>.js          PUR, léger :  export const LOESUNGEN = [LOESUNG, …]
//    u-<domaine>-tueren.js   les portes :  export const TUEREN = { <nom>: async (args, wer) => ERGEBNIS }      chargé seulement à l'appui
//
//  LOESUNG = {
//    id            unique dans toute l'app, « <ursache>-<wort> »
//    ursache       une clé de URSACHEN (la table U de la ville)
//    haupt         true : le bouton plein. Un seul par cause et par sorte de Ding ; les autres sont les autres chemins
//    einzeln       true : aussi sur chaque ligne            nurEinzeln: true : seulement sur une ligne ou sur la carte d'une chose
//    knopf(n, dinge)    le mot du bouton, avec son effet et son nombre : « 6 Personen jetzt erinnern »
//    kurz          facultatif : le mot sur une ligne, « Erinnern » ; ou kurz(n, dinge)
//    wissen        facultatif : le nom d'une porte qui LIT seulement et calcule d'avance ; les boutons sont montrés tout de suite, puis refaits avec les noms (« … einsetzen »)
//    wirkung(n, dinge)  une phrase : ce que l'appui fait
//    recht         ['kraftstoff', …] un de ces droits d'écriture suffit (lib/roles.js#darfSchreiben) ; null : tout profil du bureau
//    darf(wer)     facultatif : un droit qui n'est pas un domaine d'écriture (le Stand des Tagesberichte), en plus de `recht`
//    lernwort      facultatif : le nom de ce CHOIX quand le bouton nomme une personne ou un lieu (« die zweite Lösung ») ; sert à « Du nimmst hier meist … » (gelernt.js). Absent : `kurz`, sinon `knopf`
//    passt(ding, wer, dinge)   facultatif : cette solution vaut-elle pour cette chose (pour ce profil, parmi ces choses) ? (« pruefen » : anfrage:… ou ln:…)
//    kann          facultatif : le nom d'une porte qui LIT seulement : ({ dinge: [id], namen, auch }) → [id] où l'appui peut aboutir ; null : on ne sait pas, le bouton reste (JUMEAU-2, 25.12). Un bouton qui ne peut rien faire
//                  quitte l'écran dès que la réponse est là ; pareil quand le choix d'un FELD « wahl » est vide
//    porte         le nom d'une porte de TUEREN
//    args(dinge, { eingabe })   ce que la porte reçoit. Absent : { dinge: [id] , eingabe }
//    eingabe       facultatif : une valeur donnée sur place (`wort` : un texte, ou (dinge) => texte). Un FELD, ou une liste de FELD (alors eingabe = { [id]: valeur })
//    danach        le mot de la ligne après l'appui, le vrai effet : « erinnert », « angefordert », ou danach(ding, { eingabe, wer }). Absent : la liste de danach.js, par porte. « erledigt » seulement si la chose est vraiment finie
//    bestaetigen   facultatif : la question de la petite carte, SEULEMENT là où l'app la pose déjà (argent, suppression définitive)
//  }
//  FELD = { id?, frei?: true (peut rester vide), art: 'text' | 'tag' | 'uhrzeit' | 'zahl' | 'wahl', wort, vor?(dinge) → valeur proposée | 'heute', wahl?(dinge) → [[valeur, mot, raison?, knopf? (le mot du bouton plein quand ce choix est pris)]], quelle?: nom d'une porte qui rend { wahl: [[valeur, mot, raison?]] } }
//    « Andere Baustelle », « Wer springt ein » : art 'wahl' avec quelle (la porte reçoit { dinge: [id], namen: { [id]: nom montré } })
//
//  DING = { id, name?, leute?, namen?, tag?, auch?, dran?, grund? }
//    id      l'identifiant du MOTEUR, jamais le numéro de la page : « anfrage:<id> » (Tankbeleg), « ln:<Montag>:<Kasten>-<Tag> », « ln-woche:<Montag>:<Kasten>:… » (une Baustelle, sa semaine), « schicht:<Montag>:<Kasten>-<Tag> » (sans Montag : la semaine en cours),
//            « mitarbeiter:<id> », « kosten:<id> », « rechnung:<Nr> », « signal:… », « ablauf:… » : tel que l'objet le porte
//    auch    les id que la page a réunis sur cette ligne (o.auch, « signal:… ») ; dran : le responsable qu'elle montre (o.verantwortlich)
//    grund   la phrase que la ligne montre (« Der TÜV endet in 5 Tagen ») : elle choisit les boutons qui conviennent ; tag : le jour de la Schicht (ISO), seulement quand l'app le sait
//    leute   les id de Mitarbeiter liés à la chose ; namen : leurs noms. Ils servent aux MOTS du bouton. Une porte relit toujours, et n'agit que sur les `id` reçus.
//
//  WER = { drole, name, id, schreibRechte, jetzt: Date }      donné par ausfuehren.js, jamais par la page
//  ERGEBNIS = { getan: [ding.id], nicht: [[ding.id, raison]], text, namen?: [nom], hinweis?, zurueck: { porte, args } | null, oeffnen?: { text, view, lohnSeg?, anker?, monat? } }
//    neu     facultatif true : rien n'est (tout) écrit parce que le plan avait changé ; la porte a relu et recalculé, les boutons se refont avec la solution suivante (ZWILLING-SMART-4, 25.12)
//    worte   facultatif { [ding.id]: mot } : quand la même porte fait des gestes différents ; sinon le mot du bouton (danach.js)
//    angesehen  facultatif true : la porte a seulement MONTRÉ quelque chose (un Nachweis) ; rien n'est fait, rien n'a échoué, les boutons restent (JUMEAU-3, 25.12)
//    text    « 6 Personen erinnert, 23:12 » ; namen : la petite ligne dessous ; hinweis : une phrase de plus (« Ohne Zugang zur App … ») ; zurueck : une porte de TUEREN, gardée par l'app (la page ne reçoit que « il y a un retour »)
//
//    oeffnen : ici seule une personne décide ; la page montre `text` et un bouton `oeffnen.text` qui ouvre exactement cet endroit (même porte que les gestes de la ville)
//    weiter  facultatif { ursache, dinge: [DING] } : les choses derrière, chacune avec son bouton, à la même place (« Stundensatz eintragen » par personne) ; la ville ne les reçoit pas, elle a `oeffnen` (WoWeiter.jsx, A6)
//    Une porte peut ouvrir sa propre carte (photo, question) : elle passe devant la ville, et la page attend aussi longtemps qu'il faut (« loesung-laeuft »)
//
//  LA PAGE ↔ L'APP (kanal « josan-planspiel », v 1 ; loesen/empfang.js) :
//    page → app  { art: 'loesung-lesen', nr, ursache, dinge: [DING] }                    demande les boutons ; n'écrit rien
//    app → page  { art: 'loesung-knoepfe', nr, ursache, knoepfe: [KNOPF], zeilen: { [ding.id]: [KNOPF] } }
//    page → app  { art: 'loesung-wahl', nr, loesung, feld?, dinge }                       les choix d'un FELD « wahl »
//    app → page  { art: 'loesung-wahl-da', nr, wahl: [[valeur, mot, raison?]] }
//    page → app  { art: 'loesung-tun', nr, ursache, loesung, dinge, eingabe? }            L'APPUI. Agit sur exactement ces Dinge ; `zeile: true` : appuyé sur une ligne
//    app → page  { art: 'loesung-stand', nr, ok, getan, nicht, text, namen, hinweis, worte: { [ding.id]: mot }, zurueck: true | false, oeffnen?: { text, pfad, schirm, seg, anker, monat } }
//    page → app  { art: 'dossier-lesen', nr, ursache, dinge: [DING], neu?: true }         le dossier (zwilling:dossier_1225) ; neu : « Neu lesen », repart vers le serveur
//    app → page  { art: 'dossier-stand', nr, ursache, da, fertig, loesungen: [{ id, knopf, wirkung, beste }], frist: 'Nur bis …' | '', machbar: dossierMachbarkeit1225.js | null, fehler? }   deux ou trois fois ; `fertig` ferme la question
//    app → page  { art: 'loesung-laeuft', nr }                                            toutes les 20 secondes tant que la porte travaille
//    page → app  { art: 'loesung-zurueck', nr, von: <nr de l'appui> }                     → 'loesung-stand' avec zurueckgenommen: true
//    app → page  { art: 'loesung-schon', nr, schon: { [ding.id]: { wort: 'erinnert, 23:12', am, von, relais?: 'liegt'|'zurueck'|'geprueft', offen? } }, satz? }      après « loesung-knoepfe », quand le serveur a répondu
//    app → page  { art: 'loesung-beweis', nr, von: <nr de l'appui>, stand, satz, schritte: [{ id, da, wort }], offen: [[ding.id, raison]] }   la source relue, toute seule, plusieurs fois (beweis.js ; clé zwilling:dossier_1225)
//                  stand : 'liest' | 'geprueft' (« Gelöst um 14:05 · geprüft ») | 'wartet' | 'offen' (le problème est encore ou de nouveau là : ses boutons reviennent, la ligne remonte) | 'ungelesen' (jamais un succès)
//    page → app  { art: 'loesung-nachlesen', nr, von: <nr de l'appui> }                    « Neu lesen »
//    Les choix de la personne (gelernt.js, même clé) : une page qui sait montrer KNOPF.gelernt et « Vergessen » le dit par `lernt: true` dans loesung-lesen ; sans lui, l'ordre du registre
//    page → app  { art: 'loesung-vergessen', nr, ursache, loesung: <KNOPF.id>, dinge, zeile? }   « Vergessen » → 'loesung-knoepfe' dans l'ordre du registre
//  KNOPF = { id, knopf, kurz, wirkung, haupt, n, dinge: [ding.id], eingabe?: [{ id, art, wort, vor, wahl? , quelle: bool }], bestaetigen?, gelernt?: « Du nimmst hier meist „…“. » }
//  Dans la page : data-do="loesung:<Zone>:<id>" (tout le groupe), "loesungZ:<Zone>:<Ding>:<id>" (une ligne), "loesungZurueck:<nr>".
// ============================================================
export const LOEST_SCHALTER = "zwilling:loest_alles_1224";
export const KANAL = "josan-planspiel", VERSION = 1, MAX_DINGE = 2000;
export const FELD_ARTEN = Object.freeze(["text", "tag", "uhrzeit", "zahl", "wahl"]);

/** Les causes de la ville (stau.js, U) → le service qui les règle : à lui va la tâche quand le profil ne peut pas écrire. */
export const URSACHEN = Object.freeze({
  lohn: "lohn", niemand: "chefin", person: "einsatzleiter", absage: "einsatzleiter", nachweis: "verwaltung", fahrzeug: "fuhrpark", uebernahme: "fuhrpark", ablauf: "chefin", antwort: "verwaltung", ja: "chefin", zusage: "einsatzleiter",
  abwesend: "verwaltung", bett: "unterkunft", aufenthalt: "unterkunft", haus: "unterkunft", uebergabe: "material", fahrt: "fahrgemeinschaft", doppelt: "einsatzleiter", sakra: "einsatzleiter", plan: "einsatzleiter", durch: "einsatzleiter", uhrzeit: "einsatzleiter", ln: "lnb", bericht: "teamleiter",
  pruefen: "verwaltung", beleg: "kraftstoff", rechnung: "lnb", zahlung: "verwaltung", zuordnung: "statistiker", defizit: "statistiker", projekt: "projektmanager", adresse: "verwaltung", konto: "chefin", recht: "chefin", lager: "material", nachricht: "verwaltung", abweichung: "qm",
  unfall: "verwaltung", bestand: "material", material: "material", rueckgabe: "material", defekt: "material", bau: "chefin", anders: "chefin", termin: "chefin", spaet: "chefin", offen: "chefin", alt: "chefin", stunden: "lohn", kenntnis: "chefin", todo: "chefin",
});
/** Une chose dit mieux que sa cause à qui elle est : « pruefen » d'un Tankbeleg va au Kraftstoff, d'un Leistungsnachweis au LN-Management. */
const NACH_DING = [[/^anfrage:/, "kraftstoff"], [/^(ln(-woche|-scan)?|lnanfrage):/, "lnb"], [/^rueckgabe:/, "material"], [/^(fahrzeug|panne|schein):/, "fuhrpark"]];
/** Der eine Dienst, dem alle diese Dinge gehören ; sonst null. */
export const immerDienst = (dinge) => { const s = new Set(dinge.map(immerVon)); return s.size === 1 ? [...s][0] : null; };
/** Diese Dinge gehören immer demselben Dienst, unter welcher Ursache sie auch stehen (A4, 25.12.). */
const IMMER = [[/^(?:(?:stoerungen|voraus|signale?):)?(?:kompass|assistent):ln_/, "lnb"], [/^(bett|belegung|ueberbelegt|zweibetten|vertrag):/, "unterkunft"], [/^(defekt|verlust|stueckdoppelt|uebergabe|rueckgabe):/, "material"]], immerVon = (d) => (IMMER.find(([re]) => re.test(d.id)) || [])[1] || (/^problem:/.test(d.id) && /^Problem gemeldet/.test(d.name || "") ? "unterkunft" : null);
export const dienstVon = (ursache, dinge = []) => { const fest = immerDienst(dinge); if (fest) return fest; const l = new Set(dinge.map((d) => (/^anfrage:/.test(d.id) && /\sbraucht\s/u.test(d.name || "") ? "fuhrpark" : null) || (NACH_DING.find(([re]) => re.test(d.id)) || [])[1] || null)); return (["pruefen", "termin", "ja", "antwort"].includes(ursache) && l.size === 1 && [...l][0]) || URSACHEN[ursache] || "chefin"; };
/** Les sortes de cas de la ville (« Das brennt », c7-zahlen.js SO) → leur cause. */
export const SORTE_URSACHE = Object.freeze({
  niemand: "person", posten: "person", abwesend: "abwesend", "absage-gemeldet": "absage", abgesagt: "absage", "fahrzeug-bedarf": "fahrzeug", fahrzeug: "fahrzeug", tuev: "fahrzeug", schaden: "fahrzeug", pflicht: "nachweis", nachweis: "nachweis", zusage: "zusage",
  material: "material", unterkunft: "bett", antrag: "ja", "ln-fehlt": "ln", "ln-pruefen": "pruefen", feierabend: "stunden", rechnung: "rechnung", tankanfrage: "pruefen", tankbeleg: "beleg", traeger: "recht", aufgabe: "ablauf", stunden: "projekt", dokument: "nachweis", planaenderung: "plan",
});
/** « Aufgabe an die Lohnbuchhaltung » */
export const DIENST = Object.freeze({ lohn: "die Lohnbuchhaltung", verwaltung: "die Verwaltung", einsatzleiter: "die Einsatzleitung", fuhrpark: "den Fuhrpark", kraftstoff: "Kraftstoff", material: "die Materialwirtschaft", lnb: "das LN-Management",
  projektmanager: "die Projektleitung", unterkunft: "die Unterkunft", fahrgemeinschaft: "die Fahrgemeinschaft", qm: "das Qualitätsmanagement", statistiker: "die Statistik", teamleiter: "die Teamleitung", chefin: "die Geschäftsführung" });

const txt = (v, n = 200) => (typeof v === "string" || typeof v === "number" ? String(v).replace(/\s+/gu, " ").trim().slice(0, n) : "");
const texte = (l, n = 20) => (Array.isArray(l) ? l.slice(0, n).map((x) => txt(x)).filter(Boolean) : []);
/** Une chose reçue, champ par champ ; sans id : null. */
export function dingRein(d) {
  const id = txt(typeof d === "object" && d ? d.id : d, 300); if (!id) return null;
  const o = typeof d === "object" ? d : {}, leute = texte(o.leute), namen = texte(o.namen), name = txt(o.name), tag = txt(o.tag, 10), auch = texte(o.auch, 50), dran = txt(o.dran, 300), grund = txt(o.grund, 300), fuer = txt(o.fuer, 30), fehlt = txt(o.fehlt);
  return { id, ...(name ? { name } : {}), ...(leute.length ? { leute } : {}), ...(namen.length ? { namen } : {}), ...(auch.length ? { auch } : {}), ...(dran ? { dran } : {}), ...(grund ? { grund } : {}), ...(fuer ? { fuer } : {}), ...(fehlt ? { fehlt } : {}), ...(/^\d{4}-\d\d-\d\d$/.test(tag) ? { tag } : {}) };
}
export const dingeRein = (l) => { const m = new Map(); for (const d of Array.isArray(l) ? l.slice(0, MAX_DINGE) : []) { const r = dingRein(d); if (r && !m.has(r.id)) m.set(r.id, r); } return [...m.values()]; };
export const ids = (dinge) => (dinge || []).map((d) => d.id);
/** Combien de personnes derrière ces choses (id d'abord, sinon le nom) ; 0 : on ne sait pas, le bouton compte alors les choses. UNE chose sans personne connue suffit : « 4 Personen » écrivait à 8 (appuyé le 25.12). */
export const personenZahl = (dinge) => { const l = (dinge || []).map((d) => (d.leute && d.leute.length ? d.leute : d.namen || [])); return l.every((x) => x.length) ? new Set(l.flat()).size : 0; };
export const viele = (n, ein, mehr) => `${n.toLocaleString("de-DE")} ${n === 1 ? ein : mehr}`;
export const uhr = (d = new Date()) => d.toLocaleTimeString("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit" });
/** Rien n'est écrit, et chaque chose dit pourquoi. */
export const nichts = (dinge, grund) => ({ getan: [], nicht: (dinge || []).map((d) => [typeof d === "object" ? d.id : d, grund]), text: grund, zurueck: null });

/** Une solution mal écrite est dite au premier essai, jamais à l'écran. → [défaut] */
export function loesungFehler(l) {
  const f = []; if (!l || typeof l !== "object") return ["keine Lösung"]; const w = l.id || "?";
  if (!/^[a-z][a-z0-9-]{2,60}$/.test(l.id || "")) f.push(`${w}: id`); if (!Object.hasOwn(URSACHEN, l.ursache || "")) f.push(`${w}: ursache „${l.ursache}“`);
  if (typeof l.knopf !== "function") f.push(`${w}: knopf`); if (typeof l.wirkung !== "function") f.push(`${w}: wirkung`); if (typeof l.porte !== "string" || !l.porte) f.push(`${w}: porte`);
  if (!(l.recht === null || (Array.isArray(l.recht) && l.recht.length))) f.push(`${w}: recht`); for (const e of felder(l)) if (!FELD_ARTEN.includes(e.art) || !e.wort || (e.art === "wahl" && !e.wahl && !e.quelle)) f.push(`${w}: eingabe`);
  return f;
}
export const felder = (l) => (!l || !l.eingabe ? [] : Array.isArray(l.eingabe) ? l.eingabe : [l.eingabe]);
