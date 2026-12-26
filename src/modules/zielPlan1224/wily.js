// ============================================================
//  ZIEL → PLAN · zielPlan1224/wily.js (ZWILLING-SMART-4, 24.12.2026) — T4 lot 4 : « Baustelle X, 12 Leute, KW 2 » DIT À WILY.
//  Clé zwilling:ziel_drei_plaene_1224 (AUS : les deux gestes ne « passent » jamais ; rien n'est lu, rien n'est chargé).
//  Deux gestes de bureau, à la forme de assistent/voll1224/haus-plan.js (`lesen` prépare et n'écrit rien ; la porte écrit après le « Ja » ;
//  le retour est nommé dans ZP_WIDERRUF, lu par lib/assistent/auftragLauf.js) :
//   · zp_ziel  : la phrase du but → les trois plans du même calcul que la page (dreiPlaene.js), comme RÉPONSE, avec « Nimm Plan A / B / C » ;
//   · zp_nimm  : « Nimm Plan B » → la carte « Ja » avec ce qui sera écrit ; après le oui, UN Rückgängig.
//  Ce fichier reste léger : le calcul et les portes sont chargés à la demande (ils tirent les moteurs V2 et lib/woche.js).
//  Le dernier calcul d'une personne est gardé 10 minutes (comme le cas ouvert de la ville chez Wily) : « Nimm Plan B » sans calcul récent le dit.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";

const SCHALTER = "zwilling:ziel_drei_plaene_1224";
const an = () => { try { return schalterAn(SCHALTER) === true; } catch { return false; } };
export const ZP_GEDAECHTNIS_MS = 10 * 60 * 1000;
export const ZP_TUEREN_NAMEN = Object.freeze({ NEHMEN: "zielPlanUebernehmen", ZURUECK: "zielPlanUebernehmenZurueck" });
/** porte de l'aller → { porte du retour, phrase } (même forme que widerruf1224/haus.js). */
export const ZP_WIDERRUF = Object.freeze({ zielPlanUebernehmen: { porte: "zielPlanUebernehmenZurueck", text: "Das eingetragene Team wieder aus dem Plan nehmen" } });

const txt = (v) => (v == null ? "" : String(v)).trim();
const klein = (v) => txt(v).toLocaleLowerCase("de");
const punkt = (s) => (/[.!?…]$/u.test(txt(s)) ? txt(s) : `${txt(s)}.`);
const LEUTE = /(\d{1,3})\s*(?:(?:zusätzlichen?|weiteren?|extra)\s+)?(?:leuten?|personen|mann|mitarbeiter(?:n|innen)?|kolleg(?:en|innen))(?![\p{L}])/iu;
const KW = /(?:^|[^\p{L}])kw\s*(\d{1,2})(?!\d)/iu;
const ANFANG = /^(?:bitte\s+)?(?:(?:plane?|besetze?|mache?|rechne?|suche?|finde?|zeige?)\s+(?:mir\s+)?(?:(?:einen|den|drei)\s+pl[aä]ne?\s+für\s+)?|(?:ich\s+brauche|wir\s+brauchen|brauche)\s+)?(?:(?:für|auf)\s+)?(?:die\s+|eine\s+)?(?:neue\s+)?(?:baustelle\b|\d{1,3}\s*(?:leute|personen|mann|mitarbeiter))/iu;
/** « Mach mir einen Plan für 30 Mann in Hanau » : un ordre de plan. Sans semaine dite, le calcul prend la semaine en cours (le week-end : la suivante) et le DIT. */
const PLAN_ANFANG = /^(?:bitte\s+)?(?:mach|erstell|rechne|gib|zeig|such|bau)e?\s+(?:(?:mir|uns)\s+)?(?:bitte\s+)?(?:mal\s+)?(?:(?:einen|den|drei)\s+)?pl[aä]ne?\s+(?:für|mit)(?!\p{L})/iu;
const WOCHE_WORT = /(?:^|[^\p{L}])(diese|nächste|naechste|kommende)[rn]?\s+woche(?!\p{L})/iu;
const TAGE = [["mo", 0], ["di", 1], ["mi", 2], ["do", 3], ["fr", 4], ["sa", 5], ["so", 6]];

/**
 * La phrase du but, PURE. → null (une autre phrase) ou { baustelle, anzahl, kw, woche?, tage?, von?, bis?, fehlt: [mot] }.
 * `orte` : les chantiers du plan (le plus long d'abord) ; un chantier dit qui n'y est pas reste le nom donné : un chantier NEUF est permis.
 */
export function zielAusSatz(satz, { orte = [] } = {}) {
  const s = txt(satz).replace(/\s+/gu, " ");
  if (!s || /\?\s*$/u.test(s)) return null;
  const befehl = PLAN_ANFANG.test(s); if (!befehl && !ANFANG.test(s)) return null;
  const leute = LEUTE.exec(s), kw = KW.exec(s), wort = kw ? null : WOCHE_WORT.exec(s), woche = wort ? (klein(wort[1]) === "diese" ? "diese" : "naechste") : null;
  if (!leute && !kw) return null;
  const k = klein(s), bekannt = orte.map(txt).filter(Boolean).find((o) => k.includes(klein(o)));
  let baustelle = bekannt || "";
  if (!baustelle) {
    const m = /baustelle\s+(.+?)(?=\s*(?:,|;|\bmit\b|\bin\s+(?:der\s+)?kw\b|\bkw\b|\bfür\s+\d|\bvon\s+\d|\bab\s+\d|\d{1,3}\s*(?:leute|personen|mann|mitarbeiter)|$))/iu.exec(s);
    //  « … für 30 Mann in Hanau, KW 2 » : le lieu dit après « in / auf / bei » est le chantier
    const n = m || !befehl ? null : /(?:^|\s)(?:in|auf|bei|am|an)\s+(?!(?:der\s+)?kw\b|(?:dieser|der)\s+(?:nächsten\s+|kommenden\s+)?woche\b|(?:nächster|kommender)\s)(?:der\s+|dem\s+)?(.+?)(?=\s*(?:,|;|\bin\s+(?:der\s+)?kw\b|\bkw\b|\bvon\s+(?:\d|mo|di|mi|do|fr|sa|so)|\bab\s+\d|(?:in\s+)?(?:der\s+)?\b(?:diese|nächste|naechste|kommende)[rn]?\s+woche|\b(?:mo|di|mi|do|fr|sa|so)\w*\s+bis\b|[.!]*$))/iu.exec(s);
    baustelle = m || n ? txt((m || n)[1]).replace(/^(?:„|"|«)|(?:“|"|»)$/gu, "") : "";
  }
  const uhr = /(\d{1,2})(?::(\d{2}))?\s*(?:uhr\s*)?(?:bis|-|–)\s*(\d{1,2})(?::(\d{2}))?\s*uhr/iu.exec(s);
  const zwei = (n, m) => `${String(n).padStart(2, "0")}:${m || "00"}`;
  const bisTag = /\b(mo|di|mi|do|fr|sa|so)\w*\s+bis\s+(mo|di|mi|do|fr|sa|so)\w*/iu.exec(s);
  const idx = (w) => (TAGE.find(([t]) => klein(w).startsWith(t)) || [null, null])[1];
  const tage = bisTag && idx(bisTag[1]) != null && idx(bisTag[2]) != null && idx(bisTag[1]) <= idx(bisTag[2]) ? Array.from({ length: idx(bisTag[2]) - idx(bisTag[1]) + 1 }, (_, i) => idx(bisTag[1]) + i) : null;
  const fehlt = [...(baustelle ? [] : ["Baustelle"]), ...(leute ? [] : ["Anzahl der Personen"]), ...(kw || woche || befehl ? [] : ["Kalenderwoche"])];
  return { baustelle, anzahl: leute ? Number(leute[1]) : null, kw: kw ? Number(kw[1]) : null, ...(leute && /\d\s*(?:zusätzlich|weitere|extra)/iu.test(leute[0]) ? { zusaetzlich: true } : {}), ...(woche ? { woche } : {}), ...(tage ? { tage } : {}),
    ...(uhr && Number(uhr[1]) < 24 && Number(uhr[3]) <= 24 ? { von: zwei(uhr[1], uhr[2]), bis: zwei(Number(uhr[3]) === 24 ? 0 : uhr[3], uhr[4]) } : {}), fehlt };
}

/** « Nimm Plan B », « Übernimm B », « Plan C übernehmen ». → "A" | "B" | "C" | null. */
export function planBuchstabe(satz) {
  const m = /^(?:bitte\s+)?(?:(?:nimm|übernimm|uebernimm|wähle?|trage?|setze?)\s+(?:den\s+)?(?:plan\s+)?([abc])(?:\s+(?:ein|um))?|plan\s+([abc])\s+(?:übernehmen|nehmen|eintragen|wählen))\s*[.!]*$/iu.exec(txt(satz));
  return m ? (m[1] || m[2]).toUpperCase() : null;
}

const WAHLWORT = "(?:plan|vorschlag|variante|entwurf|lösung|möglichkeit)", WAHL_NR = { eins: 0, zwei: 1, drei: 2, 1: 0, 2: 1, 3: 2, erste: 0, zweite: 1, dritte: 2 };
/** Der Plan, wie man ihn nennt (A4 26.12) : « der zweite Vorschlag gefällt mir », « Variante C », « Plan drei bitte fest », « den letzten nehmen wir ». `plaene` in der gezeigten Reihenfolge. Zwei verschiedene oder keiner : null, dann fragt Wily. */
export function planGesagt(satz, plaene = []) {
  const s = klein(satz).replace(/(?:^|\s)nicht\s+(?:den\s+|die\s+|das\s+)?(?:erste|zweite|dritte|letzte|plan|variante|vorschlag)[nr]?(?:\s+(?:[abc]|[1-3]|eins|zwei|drei))?(?=[\s,.!]|$)/gu, " "), l = new Set(), rein = (i) => { const p = plaene[i]; if (p) l.add(p.buchstabe); };
  for (const m of s.matchAll(new RegExp(`(?:^|\\s)${WAHLWORT}\\s+(?:nummer\\s+|nr\\.?\\s+)?([abc]|[1-3]|eins|zwei|drei)(?![\\p{L}\\d.:])`, "gu"))) { if (/^[abc]$/u.test(m[1])) l.add(m[1].toUpperCase()); else rein(WAHL_NR[m[1]]); }
  for (const m of s.matchAll(new RegExp(`(?:^|\\s)(erste|zweite|dritte|mittlere|letzte)[nrms]?(?=\\s*(?:$|[,.!]|\\s(?:${WAHLWORT}|der|von|aus|nehm|nimm|mach|gefällt|passt|ist|so|bitte|um|setz|übernehm|eintrag|trag|wähl)))`, "gu"))) rein(m[1] === "letzte" ? plaene.length - 1 : m[1] === "mittlere" ? (plaene.length === 3 ? 1 : -1) : WAHL_NR[m[1]]);
  return l.size === 1 ? [...l][0] : null;
}

// ---- le dernier calcul, par personne --------------------------------------------------
const LETZTE = new Map();
/** Bancs seulement. */
export const zpVergessen = () => LETZTE.clear();
const merken = (wer, wert, jetzt) => { if (txt(wer)) LETZTE.set(klein(wer), { ...wert, um: jetzt.getTime() }); };
const letztes = (wer, jetzt) => { const x = LETZTE.get(klein(wer)); return x && jetzt.getTime() - x.um <= ZP_GEDAECHTNIS_MS ? x : null; };

const antwortBauen = (kopf, { karten = [], mehr = [], chips = [] } = {}) => ({ sprache: "de", art: "antwort", kurz: true, saetze: [{ text: punkt(kopf), kopf: true }, ...karten, ...mehr.filter(Boolean).map((t) => ({ text: punkt(t) }))], gesten: [], ...(chips.length ? { vorschlaege: chips.map((t) => ({ text: t, frage: t })) } : {}) });
const heuteVon = (jetzt) => new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).format(jetzt);

const WARTEN_MS = 20000, TEILE = [["antraege", "Abwesenheiten"], ["qualis", "Qualifikationen"]], fehltIm = (s) => TEILE.filter(([k]) => !(s && Array.isArray(s[k]))).map(([, n]) => n);
const ganz = (s) => (s && Array.isArray(s.weeks) && s.weeks.length && !fehltIm(s).length ? s : null), KNAPP = (l) => `Ich rechne noch keinen Plan: ${l.join(" und ")} sind noch nicht gelesen. Versuch es gleich noch einmal.`;
/** Le plan que l'app tient : l'état entier (15 sources). S5 26.12 : pas encore entier (l'app vient de s'ouvrir sur Wily), il est lu maintenant, par le même chemin que « Der beste Plan », et
 *  attendu (20 s au plus). Jamais un plan sur des données à moitié : sans les Anträge, une personne en congé était proposée. Toujours pas là → { knapp: ce qui manque }, Wily le dit.
 *  Lu, mais rien reçu : `rechtFragen` relit la part par la porte de l'app, puis demande le droit. Pas le droit → ce profil garde ses plans, `zu` nomme ce qu'il ne voit pas. */
/** → la liste (lue maintenant), false (la lecture a abouti, rien n'est venu, et le serveur dit « pas le droit »), true (le droit, et rien au serveur) ou null (pas de réponse : non lu).
 *  Le « non » du serveur seul ne suffit pas : l'Einsatzleitung lit les Anträge par une vue à elle, `app_state_lesbar` lui répond pourtant non. */
export async function teilNachlesen(k, { lies = null, darf = null } = {}) {
  const st = await import("../../lib/storage.js"); if (!lies) st.abwesendVergessen(k);
  const { wert, gefallen } = await (lies || ((x) => st.sGetStand(x, null)))(k); if (gefallen) return null; if (Array.isArray(wert)) return wert;
  return (darf || (await import("../../lib/leseAbgelehnt.js")).darfLesen)(k);
}
async function rechtFragen(s, darf) {
  if (!s || !Array.isArray(s.weeks) || !s.weeks.length) return null;
  const offen = TEILE.filter(([k]) => !Array.isArray(s[k])), antwort = await Promise.all(offen.map(([k]) => Promise.resolve().then(() => (darf || teilNachlesen)(`state:${k}`)).catch(() => null)));
  if (antwort.some((x) => !Array.isArray(x) && typeof x !== "boolean")) return null;
  const zu = offen.filter((_, i) => antwort[i] === false).map(([, n]) => n);
  return { ...s, ...Object.fromEntries(offen.map(([k], i) => [k, antwort[i]]).filter(([, x]) => x).map(([k, x]) => [k, x === true ? [] : x])), ...(zu.length ? { zu } : {}) };
}
export async function standVon(o, mit, { dazu = null, frist = WARTEN_MS, darf = null } = {}) {
  if (mit && mit.stand) return mit.stand;
  let s = null, geklaert = null;
  try {
    const { appStand, appStandAbonnieren } = await import("../v2/anschluss/appStand.js"); s = appStand();
    if (!ganz(s)) {
      const lesen = dazu || (async () => { const [WS, ZF] = await Promise.all([import("../v2/anschluss/wocheSelbst1221.js"), import("../../lib/v2Zufuhr.js")]); await Promise.all([WS.standMitWoche(), Promise.resolve(ZF.v2ZusatzLaden({ an: () => true, sofort: true })).catch(() => null)]); });
      await new Promise((ok) => {
        let gelesen = false, zuEnde = false, ab = null; const uhr = setTimeout(() => fertig(), frist), fertig = () => { zuEnde = true; clearTimeout(uhr); if (ab) ab(); ok(); }, schau = () => { if (!gelesen || zuEnde) return; const jetzt = appStand(); if (ganz(jetzt)) fertig(); else rechtFragen(jetzt, darf).then((x) => { if (x && !zuEnde && appStand() === jetzt) { geklaert = x; fertig(); } }); };
        ab = appStandAbonnieren(schau); Promise.resolve().then(lesen).then(() => { gelesen = true; if (appStand()) schau(); else fertig(); }, () => fertig());
      });
      s = appStand();
    }
    if (ganz(s)) return s; if (geklaert) return geklaert;
  } catch (e) { console.warn("[ziel] der ganze Stand ist nicht gelesen", e); }
  return ((s && Array.isArray(s.weeks)) || (o.welt && o.welt.data && Array.isArray(o.welt.data.weeks))) && fehltIm(s).length ? { knapp: fehltIm(s) } : null;
}

/** Une ligne par plan, telle que Wily la dit : le même chiffre que sur la page. */
export function planSatz(p) {
  const mittel = p.mittel.filter((m) => m.gelesen && !m.leer).map((m) => m.text);
  return `Plan ${p.buchstabe} · ${p.titel}: ${p.stunden} möglich, ${p.schichten} von ${p.schichtenGefragt} Schichten mit ganzem Team, ${p.personen} eigene ${p.personen === 1 ? "Person" : "Personen"}`
    + `${p.externPosten ? `, ${p.externPosten} Posten extern` : ""}${p.nachweisOffen ? `, ${p.nachweisOffen} ${p.nachweisOffen === 1 ? "Nachweis" : "Nachweise"} zu bestätigen` : ""}${p.nachweisAbgelaufen ? `, ${p.nachweisAbgelaufen.text}` : ""}${p.nachweisUngelesen ? `, ${p.nachweisUngelesen.text}` : ""}`
    + `${mittel.length ? `. ${mittel.join(". ")}` : ""}${!p.betraegeVerborgen && p.kosten ? `. Kosten: ${p.kosten}` : ""}`;
}

/** Un plan dans le fil : une carte calme (lib/assistent/lesart.js `gliedern`), `anders` : ce qui le distingue des deux autres, la même ligne que sur la page. `text` reste la phrase entière, sans nom ; `sprich` ce que la voix dit. */
export function planKarte(p, anders = "") {
  const luecken = p.mittel.filter((m) => m.gelesen && !m.leer && m.zustand && m.zustand !== "bereit").map((m) => m.text);
  const zeile = [anders || p.bevorzugt, `${p.schichten} von ${p.schichtenGefragt} Schichten mit ganzem Team`,
    `${p.personen} eigene ${p.personen === 1 ? "Person" : "Personen"}${p.externPosten ? `, ${p.externPosten} Posten extern` : ""}`,
    p.nachweisOffen ? `${p.nachweisOffen} ${p.nachweisOffen === 1 ? "Nachweis" : "Nachweise"} zu bestätigen` : "", p.nachweisAbgelaufen ? p.nachweisAbgelaufen.text : "", p.nachweisUngelesen ? p.nachweisUngelesen.text : "", ...luecken,
    p.anfahrt && p.anfahrt.gelesen ? `Anfahrt: ${p.anfahrt.text}${!p.betraegeVerborgen && p.anfahrt.sprit ? `, ${p.anfahrt.sprit.text}` : ""}` : "", !p.betraegeVerborgen && p.kosten ? `Kosten: ${p.kosten}` : ""].filter(Boolean);
  return { text: punkt(planSatz(p)), block: "zwilling_drei_plaene", karte: { name: `Plan ${p.buchstabe} · ${p.titel}`, pastille: `${p.stunden} möglich`, zeile: zeile.join("\n"), sprich: `Plan ${p.buchstabe}, ${p.titel}: ${p.stunden} möglich, ${p.schichten} von ${p.schichtenGefragt} Schichten mit ganzem Team` } };
}

/** Ce qui est pareil dans tous les plans se dit une fois, dessous ; chaque carte garde sa différence. */
export function planKarten(plaene, anders = []) {
  const l = plaene.map((p, i) => planKarte(p, anders[i])), zeilen = l.map((x) => x.karte.zeile.split("\n")), gleich = l.length > 1 ? zeilen[0].slice(1).filter((z) => zeilen.every((y) => y.includes(z))) : [];
  l.forEach((x, i) => { x.karte.zeile = zeilen[i].filter((z) => !gleich.includes(z)).join("\n"); });
  return gleich.length ? [...l, { text: `Bei allen gleich: ${gleich.join(" · ")}`, block: "zwilling_drei_plaene" }] : l;
}

async function zielLesen(o, mit = null) {
  const orte = [...new Set((((o.welt && o.welt.data && o.welt.data.weeks) || []).flatMap((w) => ((w && w.blocks) || []).flatMap((b) => (b && b.titles) || []))).map(txt).filter(Boolean))].sort((a, b) => b.length - a.length);
  const z = zielAusSatz(o.satz, { orte });
  if (!z) return { halt: "Das habe ich nicht als Ziel gelesen. Zum Beispiel: Baustelle Nord, 12 Leute, KW 2" };
  if (z.fehlt.length) return { halt: `Es fehlt noch: ${z.fehlt.join(", ")}. Zum Beispiel: Baustelle Nord, 12 Leute, KW 2` };
  let stand = await standVon(o, mit);
  if (!stand) return { halt: "Der Plan ist nicht gelesen. Öffne den Wochenplan, dann rechne ich die drei Pläne." };
  if (stand.knapp) return { halt: KNAPP(stand.knapp) };
  const { dreiPlaene, betragRolleFuer: betragRolle } = await import("./dreiPlaene.js");
  const jetzt = o.jetzt || new Date(), drole = o.kontext && o.kontext.drole;
  const lehren = await (await import("../erfahrung/lehrenVorschlag1224.js")).lehrenHolen(), heute = heuteVon(jetzt), { montagAb } = await import("./montag.js");
  const frage = { heute, lehren, erfahrung: await (await import("./planErfahrung1225.js")).planErfahrungHolen(z.baustelle, heute), ziel: { baustelle: z.baustelle, anzahl: z.anzahl, ...(z.kw ? { kw: z.kw } : z.woche ? { montag: montagAb(heute, z.woche === "diese" ? 0 : 1) } : {}), ...(z.zusaetzlich ? { zusaetzlich: true } : {}), ...(z.tage ? { tage: z.tage } : {}), ...(z.von ? { von: z.von, bis: z.bis } : {}) }, rolle: betragRolle(drole ? { drole } : undefined) };
  //  dans un Worker, pour que la fenêtre de Wily reste vivante ; un banc qui pose ses propres options calcule ici
  const wege = mit && mit.opt ? null : await (await import("./anfahrtLaden.js")).anfahrtLaden(drole);
  const rechne = async () => (mit && mit.opt ? dreiPlaene(stand, { ...frage, ...mit.opt }) : (await import("./hintergrund.js")).dreiPlaeneHinten(stand, { ...frage, anfahrt: wege ? wege(stand)(frage.ziel) : null })); let r = await rechne();
  //  la semaine du but n'est pas encore en mémoire : Wily la lit lui-même, comme la page (wocheLaden.js), au lieu de demander de l'ouvrir
  if (!r.gelesen && (r.fehlt || []).length) { const laden = (mit && mit.laden) || (await import("./wocheLaden.js")).wocheLadenFuer, neu = await Promise.all(r.fehlt.map((m) => laden(m))), nein = neu.find((x) => !x || !x.ok); if (nein) return { halt: nein.text.replace("Diese Woche ist", `Die ${r.woche.text} ist`) }; stand = (await import("../../lib/verfuegbarkeit/wirksam1226.js")).standWirksam({ ...stand, weeks: [...stand.weeks, ...neu.map((x) => x.woche)] }); /* « Wer ist da? » auch für die nachgelesene Woche, wie auf der Seite */ r = await rechne(); }
  if (!r.gelesen) return { halt: r.woche ? `Der Wochenplan der ${r.woche.text} ist noch nicht geladen. Öffne diese Woche im Wochenplan, dann rechne ich die drei Pläne.` : "Der Plan ist nicht gelesen. Öffne den Wochenplan, dann rechne ich die drei Pläne." };
  merken(o.kontext && o.kontext.person && o.kontext.person.name, { r, stand }, jetzt);
  const k = r.ziel, zeilen = [["Baustelle", k.baustelle], ["Woche", k.woche.text], ...(k.tage.length ? [["Tage", k.tage.map((t) => t.name).join(", ")]] : []), ["Schicht", k.schicht.text], ["Team", k.team.map((p) => `${p.anzahl} × ${p.funktion}`).join(", ")], ...(k.schonDa ? [["Schon da", k.schonDa.satz]] : [])];
  const annahmen = [...(stand.zu || []).map((n) => `${n} nicht einsehbar, bitte prüfen`), ...(z.kw || z.woche || k.annahmen.some((a) => a.feld === "woche") ? [] : [`Annahme: ${k.woche.text}, du hast keine Woche gesagt`]), ...k.annahmen.map((a) => a.text)];
  if (!r.plaene.length) return { zeilen, antwort: antwortBauen(r.satz, { mehr: [...annahmen, ...(r.nachweis ? [r.nachweis] : [])] }) };
  const { unterschiedZeilen, namenAus } = await import("./dreiPlaeneSicht.js"), anders = unterschiedZeilen(r.plaene, namenAus(stand.sd));
  return { zeilen, antwort: antwortBauen(r.satz, { karten: planKarten(r.plaene, anders), mehr: [...annahmen, ...(r.nachweis ? [r.nachweis] : []), "Der Wochenplan ändert sich erst, wenn du einen Plan nimmst und Ja sagst"], chips: r.plaene.map((p) => `Nimm Plan ${p.buchstabe}`) }) };
}

async function nimmLesen(o) {
  const jetzt = o.jetzt || new Date(), x = letztes(o.kontext && o.kontext.person && o.kontext.person.name, jetzt), b = planBuchstabe(o.satz) || planGesagt(o.satz, x ? x.r.plaene : ["A", "B", "C"].map((buchstabe) => ({ buchstabe })));
  if (!b) return { halt: `Welchen Plan?${x ? ` Es gibt: ${x.r.plaene.map((y) => y.buchstabe).join(", ")}.` : ""} Sag zum Beispiel: Nimm Plan B` };
  if (!x) return { halt: "Ich habe gerade keine Pläne für dich gerechnet. Sag zuerst das Ziel, zum Beispiel: Baustelle Nord, 12 Leute, KW 2" };
  const p = x.r.plaene.find((y) => y.buchstabe === b);
  if (!p) return { halt: `Plan ${b} gibt es in dieser Rechnung nicht. Es gibt: ${x.r.plaene.map((y) => y.buchstabe).join(", ")}.` };
  const { auftragAus } = await import("./uebernehmen.js");
  const { vorbereiten } = await import("./betten.js");
  const a = await vorbereiten(auftragAus(p, x.r, x.stand), x.stand, { drole: o.kontext && o.kontext.drole, schreibRechte: (o.welt && o.welt.data && o.welt.data.stammdaten && o.welt.data.stammdaten.schreibrechte) || null });
  if (!a.ok) return { halt: a.halt };
  return { zeilen: a.zeilen, offen: a.offen, schritt: { porte: ZP_TUEREN_NAMEN.NEHMEN, args: a.args, text: a.text } };
}

const istZiel = (s, welt) => { if (!an()) return false; const orte = [...new Set((((welt && welt.data && welt.data.weeks) || []).flatMap((w) => ((w && w.blocks) || []).flatMap((b) => (b && b.titles) || []))).map(txt).filter(Boolean))]; return !!zielAusSatz(s, { orte }); };
export const ZP_GESTEN = Object.freeze([
  { id: "zp_ziel", titel: "Ein Ziel, drei Pläne", auftrag: "plan-schreiben", ansichten: ["plan"], recht: ["plan"], re: new RegExp(`(?:${ANFANG.source})|(?:${PLAN_ANFANG.source})`, "iu"), passt: istZiel, lesen: zielLesen },
  { id: "zp_nimm", titel: "Plan übernehmen", auftrag: "plan-schreiben", ansichten: ["plan"], recht: ["plan"], re: /^(?:bitte\s+)?(?:(?:nimm|übernimm|uebernimm|wähle?|trage?|setze?)\s+(?:den\s+)?(?:plan\s+)?[abc](?:\s+(?:ein|um))?|plan\s+[abc]\s+(?:übernehmen|nehmen|eintragen|wählen))\s*[.!]*$/iu, passt: () => an(), lesen: nimmLesen },
]);
/** Les deux portes, chargées au premier appel. */
export function zpTueren() {
  const echt = async () => (await import("./uebernehmen.js")).zielPlanTuerenFaul();
  return { [ZP_TUEREN_NAMEN.NEHMEN]: async (args) => (await echt())[ZP_TUEREN_NAMEN.NEHMEN](args), [ZP_TUEREN_NAMEN.ZURUECK]: async (args) => (await echt())[ZP_TUEREN_NAMEN.ZURUECK](args) };
}
/** Bancs : le geste avec un plan et des options donnés. */
export const _zielLesenMit = zielLesen;
