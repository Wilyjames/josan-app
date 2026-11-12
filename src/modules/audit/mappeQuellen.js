// ============================================================
//  28.10.2026 · R3.4 Q2 + Q3 (Zwischenbericht ECRAN-TEST, 4) — LA MAPPE
//  LISAIT UN SEUL ÉCRAN.
//
//  Q2 — le périmètre ne venait que des PROJETS (`baustellenAusProjekten`) :
//  un chantier planifié au Wochenplan sans projet (ECRAN-TEST) n'existait
//  pas pour l'audit. Il entre désormais, une fois, sous son A-Nummer (ou son
//  titre quand le plan n'en porte pas), et le projet garde la main quand les
//  deux le nomment.
//
//  Q3 — la chaîne de preuve ne mesurait qu'UN maillon sur douze (l'Auftrag ;
//  la Gleissicherung quand quelqu'un l'a saisie). Quatre maillons ont une
//  source réelle dans l'app, et ils se mesurent ici, sur les jours PASSÉS du
//  chantier (jusqu'au Stichtag), jamais sur une promesse (REV-AUDIT 9, TRANCHÉ 11.11 : le « Von » de la Mappe choisit les chantiers, il ne coupe pas leurs jours) :
//    · `leistungsnachweis` — chaque jour a son LN (croix du plan, LN accepté
//      ou Leistungszeitraum accepté : `lnTagGedeckt`, la règle de S5) ;
//    · `besetzung` — chaque Schicht a son constat de Durchführung
//      (`state:durchfuehrung`, « durchgefuehrt » ou « nicht_durchgefuehrt ») ;
//    · `kontrolle` — chaque jour est confirmé par l'Einsatzleitung
//      (`state:elkontrolle`, « bestaetigt » ou « abgeschlossen ») ;
//    · `abweichungen` — les NK du chantier sont closes ou vérifiées
//      efficaces ; aucune NK : rien ne manque, et on le DIT.
//  TROIS ÉTATS TOUJOURS : une source non lue (`null`) laisse le maillon
//  « nicht gemessen » ; un chantier sans jour passé aussi.
//
//  LECTURE SEULE. Le chargeur ne fait que des `sGet` / `readWeek` : ouvrir la
//  Mappe n'écrit rien (règle « ohne Geste »).
// ============================================================
import { clean, namensSchluessel } from "../../lib/format.js";
import { isoDay, dayDate, berlinTag } from "../../lib/dates.js";
import { blockDays, weekEinsaetze, zusatzNormalisieren } from "../../lib/woche.js"; import { qualifikationenFuerProbe, einweisungenFuerProbe } from "../../lib/audit/quellen.js";   // AUD-D15-009 (05.11.2026)
import { MAILLON_STAND } from "../../lib/audit/auditMappe.js";
import { nkFuerBaustellen } from "../../lib/audit/nichtkonformitaeten.js";
import { lnTagGedeckt } from "../ln/dossier.js"; import { abgeleiteteLnIndex, abgeleiteterLn } from "../../lib/dokument/abgeleitet.js"; import { sidFuer } from "../../lib/schichtId.js";   // 09.11 Audit K4 G19 (21-F3)

const txt = (v) => clean(v);
const schluesselVon = (anr, titel) => txt(anr) || txt(titel);

/** Q2 — les chantiers PLANIFIÉS : une ligne par A-Nummer (sinon par titre),
 *  avec sa période de plan. `null` tant que le plan n'est pas lu. */
export function baustellenAusWochen(weeks) {
  if (!Array.isArray(weeks)) return null;
  const vu = new Map();
  for (const w of weeks) {
    if (!w || !w.blocks) continue;
    for (const x of blockDays(w)) {
      const key = schluesselVon(x.anr, x.name);
      if (!key || key === "—") continue;
      const d = dayDate(w.monday, x.tag);
      const tag = d ? isoDay(d) : null;
      const alt = vu.get(key);
      if (!alt) {
        vu.set(key, { aNummer: key, name: txt(x.name) || null, kunde: txt(x.kunde) || null,
          von: tag, bis: tag, quelle: "wochenplan", ohneAnr: !txt(x.anr) });
        continue;
      }
      if (!alt.kunde && txt(x.kunde)) alt.kunde = txt(x.kunde);
      if (tag && (!alt.von || tag < alt.von)) alt.von = tag;
      if (tag && (!alt.bis || tag > alt.bis)) alt.bis = tag;
    }
  }
  return [...vu.values()];
}

/** Q2 — projets d'abord, puis le plan, SANS doublon (même A-Nummer). */
//  R34 · Q2′ (Retest 3.4) — « A999001 · ECRAN-TEST Mannheim » ET, à côté,
//  « ECRAN-TEST Mannheim · ECRAN-TEST Mannheim » : le même chantier, une fois
//  par le projet (A-Nummer), une fois par le plan (sans ANR, clé = titre).
//  Quand le plan ne porte PAS d'A-Nummer, son titre rejoint le projet du même
//  nom : une seule ligne, et ses jours de plan se mesurent sous le projet
//  (`planSchluessel`). Le nom se compare comme partout (`namensSchluessel`).
const nameKey = (s) => namensSchluessel(txt(s));
export function mappeBaustellen(ausProjekten, ausWochen) {
  if (!Array.isArray(ausProjekten) && !Array.isArray(ausWochen)) return null;
  const vu = new Map();
  for (const b of ausProjekten || []) if (b && txt(b.aNummer) && !vu.has(txt(b.aNummer))) vu.set(txt(b.aNummer), { ...b });
  const projektNachName = new Map([...vu.values()].filter((b) => txt(b.name)).map((b) => [nameKey(b.name), b]));
  for (const b of ausWochen || []) {
    if (!b || !txt(b.aNummer) || vu.has(txt(b.aNummer))) continue;
    const projekt = b.ohneAnr ? projektNachName.get(nameKey(b.name || b.aNummer)) : null;
    if (projekt) { projekt.planSchluessel = [...new Set([...(projekt.planSchluessel || []), txt(b.aNummer)])]; continue; }
    vu.set(txt(b.aNummer), b);
  }
  return [...vu.values()];
}

/** Q2′ — la Mappe DÉJÀ enregistrée qui porte les deux lignes : la ligne du
 *  plan qui a rejoint un projet de la même Mappe disparaît, le projet porte
 *  ses clés de plan. Lecture pure, rien n'est réécrit dans la Mappe. */
export function mappeZusammenfuehren(gewaehlt, baustellen) {
  const liste = Array.isArray(gewaehlt) ? gewaehlt : [];
  const alias = new Map();
  for (const b of baustellen || []) for (const k of (b && b.planSchluessel) || []) alias.set(k, b);
  const da = new Set(liste.map((b) => txt(b && b.aNummer)));
  return liste
    .filter((b) => { const z = alias.get(txt(b && b.aNummer)); return !(z && da.has(txt(z.aNummer))); })
    .map((b) => { const z = (baustellen || []).find((x) => x && txt(x.aNummer) === txt(b.aNummer));
      return z && z.planSchluessel ? { ...b, planSchluessel: z.planSchluessel } : b; });
}

/** Les jours PASSÉS (≤ Stichtag) d'un chantier dans le plan, avec leurs
 *  Schichten. Un jour storniert n'exige rien. */
function tageDerBaustelle(weeks, aNummer, stichtag, planSchluessel = []) {
  const schluessel = new Set([aNummer, ...(planSchluessel || []).map(txt)]);
  const out = [];
  for (const w of weeks || []) {
    if (!w || !w.blocks) continue;
    const einsaetze = weekEinsaetze(w);
    for (const x of blockDays(w)) {
      if (!schluessel.has(schluesselVon(x.anr, x.name))) continue;
      if (txt(x.status) === "Storniert") continue;
      const d = dayDate(w.monday, x.tag);
      const tag = d ? isoDay(d) : null;
      if (!tag || (stichtag && tag > stichtag)) continue;
      const blk = (w.blocks || [])[x.block] || {}; const jour = Array.isArray(blk.days) ? blk.days[x.tag] : null; const z = jour ? zusatzNormalisieren(jour.z) : null; out.push({ weekTag: w.tag, bi: x.block, d: x.tag, tag, titel: txt(x.name), planLn: !!x.ln, sid: sidFuer(jour && jour.sid, w.tag, x.block, x.tag), einweisungStatus: z && z.einweisung ? z.einweisung.status : undefined, mat: (blk.mat || []).filter((m) => m && txt(m.name) && +(m.tag ?? 0) === x.tag).length,   // AUD-D15-009 : Einweisung du Zusatz, matériel du jour
        schichten: einsaetze.filter((e) => e.block === x.block && e.tag === x.tag) });
    }
  }
  return out;
}

const anteil = (n, m, wort) => `${n} von ${m} ${wort}`;

/** Q3 — les maillons mesurés depuis le plan et ses magasins. Retour : la
 *  forme de `befunde` (code → stand, `code_hinweis`), rien pour un maillon
 *  dont la source manque. */
export function wochenBefunde({ aNummer, planSchluessel = [], weeks = null, lnState = null, durchfuehrung = null,
  elkontrolle = null, nks = null, stichtag = null, qualis = null, jetzt = null, dokumente = undefined, wochenFehlend = 0 } = {}) {
  const out = {};
  if (!Array.isArray(weeks) || !txt(aNummer)) return out;
  const heute = berlinTag(jetzt instanceof Date && !isNaN(jetzt) ? jetzt : new Date()), grenze = stichtag && stichtag < heute ? stichtag : heute; const tage = tageDerBaustelle(weeks, txt(aNummer), grenze, planSchluessel);   // 11.11.2026 · MOD-AUDIT 1 : une période qui finit APRÈS aujourd'hui ne mesure pas ses jours à venir (« jamais sur une promesse ») · REV-AUDIT 8 (TRANCHÉ 11.11) : horloge du poste, jour compté à Berlin (`heuteIso`)
  if (!tage.length) return out;

  if (lnState && typeof lnState === "object") {
    const digital = abgeleiteteLnIndex(dokumente), digitalUnterschrieben = (t) => { const a = abgeleiteterLn(digital, t.sid); return !!a && a.lnStatus === "unterschrieben"; }; const ohne = tage.filter((t) => !lnTagGedeckt(lnState, t.weekTag, t.bi, t.d, { planX: t.planLn }) && !digitalUnterschrieben(t)), ungelesen = ohne.length > 0 && dokumente === null;   // 09.11 G19 (21-F3) : DEUX SOURCES — un LN digital SIGNÉ (state:dokumente) couvre le jour, comme Postfach et LN-Ansicht ; dokumente null (illisible) : un jour non couvert reste « nicht gemessen », jamais un faux « fehlt »
    if (!ungelesen) out.leistungsnachweis = ohne.length ? MAILLON_STAND.FEHLT : MAILLON_STAND.DA;
    if (!ungelesen) out.leistungsnachweis_hinweis = ohne.length
      ? `${anteil(ohne.length, tage.length, "Tagen ohne angenommenen LN")}: ${ohne.map((t) => t.tag).join(", ")}`
      : anteil(tage.length, tage.length, "Tagen mit LN");
  }

  if (durchfuehrung && typeof durchfuehrung === "object") {
    const schichten = tage.flatMap((t) => t.schichten.map((e) => ({ t, e })));
    if (schichten.length) {
      const offen = schichten.filter(({ t, e }) => {
        const w = durchfuehrung[`${t.weekTag}_${namensSchluessel(e.name)}`];
        const z = w && w.schichten && w.schichten[`b${e.block}:t${e.tag}:p${e.pi}`];
        const st = z && z.st;
        return st !== "durchgefuehrt" && st !== "nicht_durchgefuehrt";
      });
      out.besetzung = offen.length ? MAILLON_STAND.FEHLT : MAILLON_STAND.DA;
      out.besetzung_hinweis = offen.length
        ? anteil(offen.length, schichten.length, "Schichten ohne Durchführungs-Feststellung")
        : anteil(schichten.length, schichten.length, "Schichten festgestellt");
    }
  }

  if (elkontrolle && typeof elkontrolle === "object") {
    const offen = tage.filter((t) => {
      const k = elkontrolle[`${t.weekTag}|${t.bi}|${t.d}`];
      return !(k && (k.status === "bestaetigt" || k.status === "abgeschlossen"));
    });
    out.kontrolle = offen.length ? MAILLON_STAND.FEHLT : MAILLON_STAND.DA;
    out.kontrolle_hinweis = offen.length
      ? anteil(offen.length, tage.length, "Tagen ohne Kontrolle der Einsatzleitung")
      : anteil(tage.length, tage.length, "Tagen kontrolliert");
  }

  if (Array.isArray(nks)) {
    const namen = [...new Set([txt(aNummer), ...tage.map((t) => t.titel)].filter(Boolean))];
    const eigene = nkFuerBaustellen(nks, { namen });
    // `nkFuerBaustellen` rend des fiches projetées qui portent DÉJÀ `status`.
    const offen = eigene.filter((n) => !["geschlossen", "wirksamkeit_geprueft"].includes(n.status));
    out.abweichungen = offen.length ? MAILLON_STAND.FEHLT : MAILLON_STAND.DA;
    // R34 · Q3′ (Retest 3.4) — « fehlt » quand la NK A sa mesure et n'attend
    // que la vérification d'efficacité : le mot dit CE qui manque, le plus en
    // amont d'abord (pas de mesure, puis mesure inefficace, puis efficacité).
    const ohneMassnahme = offen.filter((n) => ["erfasst", "bewertet"].includes(n.status));
    const unwirksam = offen.filter((n) => n.status === "wirksamkeit_fehlgeschlagen");
    out.abweichungen_kurz = !offen.length ? null
      : ohneMassnahme.length ? "Maßnahme fehlt"
        : unwirksam.length ? "Maßnahme nicht wirksam"
          : "Wirksamkeit nicht geprüft";
    out.abweichungen_hinweis = !eigene.length ? "Keine Abweichung erfasst"
      : offen.length ? `${out.abweichungen_kurz} — ${anteil(offen.length, eigene.length, "Abweichungen offen")}`
        : anteil(eigene.length, eigene.length, "Abweichungen abgeschlossen");
  }
  Object.assign(out, kettenBefunde({ tage, qualis, jetzt })); if (wochenFehlend > 0) for (const k of Object.keys(out)) if (out[k] === MAILLON_STAND.DA) { delete out[k]; delete out[k + "_hinweis"]; } return out;   // AUD-D15-009 (05.11.2026) : fin du fichier · REV-AUDIT 7 (TRANCHÉ 11.11) : une semaine du plan illisible → aucun « vorhanden » mesuré (il peut manquer dans la semaine non lue) ; un « fehlt » reste vrai
}

/** Le texte mesuré d'un maillon voyage avec lui — seulement là où la MESURE
 *  a tranché (la main garde son propre hinweis). */
export function mitMessHinweisen(befunde, gemessen = {}) {
  const out = { ...(befunde || {}) };
  for (const k of Object.keys(gemessen || {}))
    if (k.endsWith("_hinweis") && out[k.replace(/_hinweis$/, "_quelle")] === "gemessen") out[k] = gemessen[k];
  return out;
}

/** AUD-D15-009 : semaines lues en parallèle, au plus six à la fois (le navigateur en tient six par hôte). */
export const MAPPE_PARALLEL = 6;
/** Le chargeur des sources — LECTURE SEULE (`sGet`, `readWeek`), une source
 *  illisible rend `null` et son maillon reste « nicht gemessen ». */
export async function mappeQuellenLaden() {
  const { sGet } = await import("../../lib/storage.js");
  const planungModul = await import("../../data/repositories/planung.js"); const { planungRepository } = planungModul;
  const { LN_KEY } = await import("../ln/repository.js");
  const { DURCH_KEY } = await import("../durchfuehrung/logic.js");
  const { KONTROLLE_KEY } = await import("../durchfuehrung/kontrolle.js");
  const { NK_KEY } = await import("../../lib/audit/nichtkonformitaeten.js"); const { dokumenteListeAbfrage } = await import("../../lib/dokument/listenLeser.js"); const [{ QUALIS_KEY }, { frischGelesen }, { qualisAusLesung }] = await Promise.all([import("../verwaltung/repository.js"), import("../../lib/storage.js"), import("../../lib/qualisStand.js")]);   // AUD-D15-009 (05.11.2026) : la Befähigung
  const sicher = async (fn) => { try { return await fn(); } catch { return null; } };
  // AUD-D15-009 (04.11.2026) — LA MAPPE S'OUVRAIT EN 8,5 s (34 requêtes) : les
  // semaines se lisaient UNE PAR UNE (`for … await readWeek`), et les quatre
  // magasins attendaient la dernière semaine pour partir. Les semaines se lisent
  // par lots de MAPPE_PARALLEL (l'ordre de la liste reste celui de listWeeks),
  // et les magasins partent en même temps qu'elles. Mêmes lectures, même résultat.
  const wochenLaden = sicher(async () => {
    const tags = await planungRepository.listWeeks();
    if (!Array.isArray(tags)) return null;
    const out = new Array(tags.length).fill(null), offen = []; let gruppe = null; try { gruppe = typeof planungModul.wochenLesen === "function" ? planungModul.wochenLesen : null; } catch { gruppe = null; } for (let a = 0; a < tags.length; a += 60) { const teil = gruppe ? await sicher(() => gruppe(tags.slice(a, a + 60), { basis: false })) : null; if (Array.isArray(teil)) teil.forEach((w, j) => { out[a + j] = w || null; }); else for (let k = a; k < Math.min(a + 60, tags.length); k++) offen.push(k); }   // PR-gf-l-01 : 25 semaines = 50 allers-retours par readWeek ; le lecteur groupé `wochenLesen` (planung.js, 60 semaines par appel) rend la même liste en 2 lectures. Lecteur absent (double de banc) ou tombé : semaine par semaine comme avant ; une semaine illisible rend null comme sous `sicher`
    let i = 0;
    const arbeiter = async () => {
      while (i < offen.length) {
        const k = offen[i++];
        out[k] = await sicher(() => planungRepository.readWeek(tags[k], { basis: false }));
      }
    };
    await Promise.all(Array.from({ length: Math.min(MAPPE_PARALLEL, offen.length) }, arbeiter));
    return { liste: out.filter(Boolean), fehlend: out.filter((w) => !w).length };   // REV-AUDIT 7 : une semaine listée mais illisible (null) se COMPTE, elle ne disparaît plus en silence
  });
  const gelesen = async (key, leer) => { const w = await sGet(key, null); return w != null ? w : frischGelesen(key) ? leer : null; }; const magazine = Promise.all([   // 11.11.2026 · MOD-AUDIT 4 : absente + lecture tombée → `null` (« nicht gemessen »), jamais « lu et vide » — la règle de qualisAusLesung
    sicher(() => gelesen(LN_KEY, {})), sicher(() => gelesen(DURCH_KEY, {})),
    sicher(() => gelesen(KONTROLLE_KEY, {})), sicher(() => gelesen(NK_KEY, [])),
    sicher(async () => qualisAusLesung(await sGet(QUALIS_KEY, null), frischGelesen(QUALIS_KEY))),
  ]); const dokumenteLaden = magazine.then(() => sicher(() => dokumenteListeAbfrage().queryFn()));   // 09.11 G19 : state:dokumente (le lecteur de liste de Postfach / LN-Ansicht) part APRÈS les cinq magasins, pendant les semaines (au plus 6 semaines + 5 lectures à la fois, AUD-D15-009)
  const [wochen, [lnState, durchfuehrung, elkontrolle, nks, qualis], dokumente] = await Promise.all([wochenLaden, magazine, dokumenteLaden]); const weeks = wochen ? wochen.liste : null;
  return { weeks, wochenFehlend: wochen ? wochen.fehlend : 0, lnState, durchfuehrung, elkontrolle, nks: Array.isArray(nks) ? nks : null, qualis, dokumente: Array.isArray(dokumente) ? dokumente : null };
}

// ============================================================
//  05.11.2026 · Business-Audit, lot E2 — AUD-D15-009 (les sources).
//  « Gültige Befähigung … · nicht gemessen », « Unterweisung erteilt … ·
//  nicht gemessen », « PSA … · nicht gemessen », « Sicherungsmaterial
//  zugeordnet · nicht gemessen » : la Mappe ne branchait pas les sources que
//  l'app tient déjà. Elle les lit maintenant, sur les jours PASSÉS du chantier,
//  avec les règles qui jugent déjà la même question ailleurs (Audit-Probe de
//  l'Akte, lib/audit/quellen.js) — jamais une seconde règle :
//    · qualifikation — l'équipe des Schichten passées (nom + fonction) contre
//      `state:qualis`, par le registre des obligations (qualifikationenFuerProbe,
//      à la date des prestations). Un manque connu → fehlt ; tout couvert →
//      vorhanden ; un inconnu (personne sans réponse, « à vérifier ») → reste
//      « nicht gemessen ».
//    · unterweisung — le Zusatz de chaque jour (einweisungenFuerProbe) : une
//      preuve rattachée par jour → vorhanden ; un jour SANS preuve connue →
//      fehlt ; un jour sans Zusatz est un inconnu, jamais un manque.
//    · material — le matériel inscrit au plan pour les jours du chantier :
//      au moins une ligne → vorhanden ; aucune sur tout le chantier → fehlt.
//    · psa — RESTE « nicht gemessen » : l'app ne tient aucune remise de PSA
//      quittancée par personne (le module PSA & Kleidung gère articles et
//      commandes). Le maillon se renseigne à la main, comme avant.
//  Banc : src/__tests__/audit-e2/aud-d15-009-mappe-quellen.test.js
// ============================================================
function kettenBefunde({ tage = [], qualis = null, jetzt = null } = {}) {
  const out = {};
  if (!Array.isArray(tage) || !tage.length) return out;
  const tageIso = tage.map((t) => t.tag).filter(Boolean).sort();

  if (Array.isArray(qualis) && tageIso.length) {
    const team = new Map();
    for (const t of tage) for (const e of t.schichten || []) {
      const name = txt(e && e.name); if (!name) continue;
      const k = namensSchluessel(name) + "|" + txt(e.funktion);
      if (!team.has(k)) team.set(k, { name, funktion: txt(e.funktion), maId: txt(e.maId) });   // REV-AUDIT 10 : l'identifiant du Mitarbeiter (CORR-LIB 2 / L6b) — un titre rangé sous l'id est vu ; vide = rien de rattaché
    }
    if (team.size) {
      const moment = jetzt instanceof Date ? jetzt : new Date();
      const r = qualifikationenFuerProbe({ team: [...team.values()], qualis,
        zeitraum: { von: tageIso[0], bis: tageIso[tageIso.length - 1] }, jetzt: moment });
      if (Array.isArray(r)) {
        const personen = new Set([...team.values()].map((p) => p.name));
        const ohne = new Set(r.filter((x) => x.gueltigAmTag === false).map((x) => x.personId));
        const unbekannt = r.some((x) => x.dokumentId == null || x.gueltigAmTag == null);
        if (ohne.size) {
          out.qualifikation = MAILLON_STAND.FEHLT;
          out.qualifikation_hinweis = anteil(ohne.size, personen.size, "Personen ohne gültige Befähigung zum Tag der Leistung");
        } else if (!unbekannt) {
          out.qualifikation = MAILLON_STAND.DA;
          out.qualifikation_hinweis = r.length ? anteil(personen.size, personen.size, "Personen mit gültiger Befähigung")
            : "Für die eingesetzten Funktionen ist keine Befähigung gefordert";
        }
      }
    }
  }

  const einw = einweisungenFuerProbe({ tage: tage.map((t) => ({ sid: `${t.weekTag}|${t.bi}|${t.d}`, einweisungStatus: t.einweisungStatus })) });
  if (Array.isArray(einw)) {
    const ohne = einw.filter((x) => x.nachweisId === null);
    const mit = einw.filter((x) => typeof x.nachweisId === "string");
    if (ohne.length) {
      out.unterweisung = MAILLON_STAND.FEHLT;
      out.unterweisung_hinweis = anteil(ohne.length, einw.length, "Tagen ohne Nachweis der Einweisung");
    } else if (mit.length === einw.length) {
      out.unterweisung = MAILLON_STAND.DA;
      out.unterweisung_hinweis = anteil(mit.length, einw.length, "Tagen mit Nachweis der Einweisung");
    }
  }

  const mitMat = tage.filter((t) => t.mat > 0).length;
  out.material = mitMat ? MAILLON_STAND.DA : MAILLON_STAND.FEHLT;
  out.material_hinweis = mitMat ? anteil(mitMat, tage.length, "Tagen mit zugeordnetem Material")
    : "Kein Sicherungsmaterial im Plan zugeordnet";
  return out;
}
