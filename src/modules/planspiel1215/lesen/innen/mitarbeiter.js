// ============================================================
//  PLANSPIEL-3 · 18.12.2026 — L'INTÉRIEUR DES MITARBEITER, pour la KW choisie (clé planspiel:innen_mitarbeiter_1218, AUS
//  par défaut : lue par l'hôte, jamais ici). Ordre de la Chefin du 18.12 : « l'intérieur … de TOUS les Mitarbeiter, et
//  cela doit s'adapter au calendrier. Au moins une lecture de ce qui se passe. »
//
//  Module PUR (garde H4 ④) : ni React, ni Supabase, ni fetch, ni horloge, ni paie. Tout arrive dans `quellen`, déjà lu par
//  l'app ; l'hôte le passe sous cette forme (une ligne par fait ; champ `ma` = l'id du Mitarbeiter, jamais son nom) :
//   · mitarbeiter      [{ id, name }]                         Stammdaten (la liste des Mitarbeiter de l'app)
//   · schichten        [{ ma, datum, baustelle, baustelleName?, abwesend }]   Wochenplan (Einsatztabelle, ou _schichten.js#schichtenAusWeeks :
//                      baustelleName prime pour l'affichage) ; une absence : abwesend = true
//   · antraege         [{ ma, art, status, datum | von, bis }] Anträge
//   · tankanfragen     [{ ma, datum, status }]                Kraftstoff (Tankanfragen)
//   · tagesberichte    [{ ma, datum, status }]                Tagesberichte
//   · ln               [{ ma, datum, status }]                Leistungsnachweise
//   · unterkunft       [{ ma, von, bis }]                     Unterkunft (période seulement : AUCUNE ville ni lieu ne sort)
//   · fahrgemeinschaft [{ ma, datum, rolle }]                 Fahrgemeinschaft (fahrer | mitfahrer)
//   · nachrichten      [{ ma, profil, datum, richtung }]      échanges (richtung : « an » = du MA vers le profil, « von »)
//   · dossiers         { ketten: [{ kette, lage }] }          ablaufGesten.liste() ; le MA d'un dossier : kette.kontext.ma
//  Une source absente → « nicht gelesen » (jamais 0, jamais inventée).
//
//  RÈGLES DURES (ordre de la Chefin) :
//   · les NOMS (règle de la Chefin, 18.12 19:23 : « Le bureau doit voir le nom de tous les Mitarbeiter ») : tout profil du
//     bureau (les 15 BUERO = la BUERO_LISTE du lecteur RPC de la Vernetzung) voit les vrais noms ; un compte Mitarbeiter voit « Du » pour
//     lui-même, jamais un autre nom (« Mitarbeiter n ») — la règle commune _innen.js#namenRegel, jamais recopiée ;
//   · JAMAIS de motif d'absence : une absence s'écrit « abwesend », sans baustelle ni grund ; un Antrag d'absence
//     (Urlaub, Krank…) s'écrit « Abwesenheit » ; un Antrag de paie (Vorschuss, Lohn…) ne sort pas du tout ;
//   · JAMAIS de paie ni de montant ; aucun classement ni note de personne (ordre = ordre des ids, pas un rang) ;
//   · seuls les champs nommés ici sortent (liste blanche) : un champ inconnu de la source ne traverse jamais.
//  Droits : les 15 profils du bureau → tous, avec les noms ;
//  le Mitarbeiter lui-même (betrachter « mitarbeiter », option `selbst` = son id) → lui seul ; sinon { verweigert: true }.
// ============================================================
import { kwGrenzen, kwVon, inKw, ueberlapptKw } from "./kw.js";
import { ablaufOeffnenAn } from "../../../../lib/fixPlanspielInnenAblaufOeffnen1220.js";   // P-INNEN-ABLAUF-OEFFNEN (AUS : rien)
import { adresseBauen, linkAdresse } from "../../../../lib/navigation/adresse.js";
// BUERO = la même liste que la BUERO_LISTE du lecteur RPC de la Vernetzung (le banc compare les deux) ; leserRpc.js n'est pas
// importé : il tire Supabase (garde H4 ④).
import { BUERO } from "../signale.js";
import { namenRegel, quellenStand, istAbwesenheitsAblauf, ABWESENHEIT_TITEL } from "./_innen.js";   // LA règle des noms et la garde d'absence F43 B3 (PLANSPIEL-2)
const ABWESENHEIT_SCHRITT = "Schritt einer Abwesenheit";   // le pas d'une absence, comme lesen/zentrale.js
import { nichtGelesenText } from "./quelleWort.js";   // le mot allemand d'une source (19.12)   // LA règle des noms, une fois (PLANSPIEL-2, 18.12)

export const INNEN_MITARBEITER_SCHALTER = "planspiel:innen_mitarbeiter_1218";
export const NICHT_GELESEN = "nicht gelesen";
export const ABWESEND = "abwesend";
export const LEITUNG = Object.freeze(["chefin", "master"]);
export const QUELLEN = Object.freeze(["mitarbeiter", "schichten", "antraege", "tankanfragen", "tagesberichte", "ln", "unterkunft", "fahrgemeinschaft", "nachrichten", "dossiers"]);
/** Le profil qui traite chaque domaine dans l'app (l'échange se lit « über » ce domaine). */
export const DOMAENE_PROFIL = Object.freeze({ tankanfragen: "kraftstoff", ln: "lnb", unterkunft: "unterkunft", fahrgemeinschaft: "fahrgemeinschaft" });
export const DOMAENE_WORT = Object.freeze({ tankanfragen: "Tankanfragen", ln: "Leistungsnachweise", unterkunft: "Unterkunft", fahrgemeinschaft: "Fahrgemeinschaft" });

const ABWESENHEIT = /urlaub|krank|abwesen|arzt|kur\b|elternzeit|mutterschutz|pflege|sonderurlaub|freistell|beurlaub|^frei/i;
const PAIE = /lohn|gehalt|vorschuss|abschlag|zahlung|auszahl|verdienst|stundensatz|pr[äa]mie|zulage|spesen|€/i;
const ANTRAG_ARTEN = Object.freeze({ material: "Material", werkzeug: "Werkzeug", kleidung: "Arbeitskleidung", psa: "PSA", fahrzeug: "Fahrzeug",
  schichttausch: "Schichttausch", tausch: "Schichttausch", unterkunft: "Unterkunft", fahrgemeinschaft: "Fahrgemeinschaft", kraftstoff: "Kraftstoff",
  dokument: "Dokument", bescheinigung: "Bescheinigung", schulung: "Schulung" });

const txt = (v) => (v == null ? "" : String(v).trim());
const istObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const TAG = /^\d{4}-\d{2}-\d{2}/;
const tag = (v) => (TAG.test(txt(v)) ? txt(v).slice(0, 10) : null);
const sortTag = (a, b) => txt(a.datum || a.von).localeCompare(txt(b.datum || b.von));

/** Le droit de regarder, et ce qui se montre. */
export function maSicht(betrachter, { selbst = null } = {}) {
  const b = txt(betrachter);
  if (BUERO.includes(b)) return { alle: true, namen: true };   // règle de la Chefin 18.12 19:23 : le bureau voit les noms
  if (b === "mitarbeiter" && txt(selbst)) return { alle: false, nur: txt(selbst), namen: false };
  return null;
}

/** L'Antrag tel qu'il peut sortir : absence → « Abwesenheit » ; paie → null (ne sort pas). */
export function antragArt(art) {
  const a = txt(art);
  if (PAIE.test(a)) return null;
  if (ABWESENHEIT.test(a)) return "Abwesenheit";
  const k = a.toLowerCase().replace(/[^a-zäöü]/g, "");
  return ANTRAG_ARTEN[k] || "Antrag";
}

/** Une source lue = un tableau ; sinon null (« nicht gelesen »). */
const quelle = (q, k) => (Array.isArray(q[k]) ? q[k].filter(istObj) : k === "dossiers" && istObj(q.dossiers) && Array.isArray(q.dossiers.ketten) ? q.dossiers.ketten : null);

/**
 * L'intérieur des Mitarbeiter pour une KW — CONTRAT DE PLANSPIEL (18.12) :
 *   lesenInnenMitarbeiter(quellen, { profil, heute, rechte, namen }) → { domaene, titel, stand, objekte, links, ablaeufe,
 *   signale, gesten, nichtGelesen } | { verweigert: true }.
 * @param opts { profil: qui regarde, heute (fixe la KW ; le curseur KW fixe heute), rechte (ne fait que restreindre),
 *               namen (sans effet : la règle est namenRegel), selbst (id du MA qui se regarde), ma (un seul MA), kw (explicite, facultatif) }
 */
export function lesenInnenMitarbeiter(quellen = {}, { profil = null, heute = null, rechte = null, namen = null, selbst = null, ma = null, kw = null } = {}) {
  void namen;
  const betrachter = profil;
  const sicht = maSicht(betrachter, { selbst });
  const verboten = istObj(rechte) && (rechte.innen === false || rechte.lesen === false || rechte.verweigert === true);
  if (!sicht || verboten) return { verweigert: true, text: "Das Innere der Mitarbeiter darf dein Profil nicht sehen." };
  const q = istObj(quellen) ? quellen : {};
  const h = tag(heute);
  const g = kwGrenzen(kw || (h ? kwVon(h) : null));
  const nichtGelesen = [];
  if (!g) nichtGelesen.push({ id: "kw", text: "Keine Kalenderwoche gewählt: die Woche ist nicht gelesen." });
  const Q = Object.fromEntries(QUELLEN.map((k) => [k, quelle(q, k)]));
  const AO = ablaufOeffnenAn(q);   // P-INNEN-ABLAUF-OEFFNEN (fix:planspiel_innen_ablauf_oeffnen_1220, AUS : faux, le modèle d'avant)
  for (const k of QUELLEN) if (!Q[k]) nichtGelesen.push({ id: k, text: nichtGelesenText(k) });

  // qui : la liste des MA (Stammdaten), sinon les ids vus dans les sources ; ordre des ids (jamais un rang)
  const ids = new Set();
  if (Q.mitarbeiter) { for (const m of Q.mitarbeiter) if (txt(m.id)) ids.add(txt(m.id)); }
  else { for (const k of QUELLEN) if (Q[k] && k !== "dossiers") for (const z of Q[k]) if (txt(z.ma)) ids.add(txt(z.ma)); }
  let alle = [...ids].sort();
  const nummer = new Map(alle.map((id, i) => [id, i + 1]));
  const nameVon = new Map((Q.mitarbeiter || []).map((m) => [txt(m.id), txt(m.name)]));
  if (!sicht.alle) alle = alle.filter((id) => id === sicht.nur);
  if (txt(ma)) alle = alle.filter((id) => id === txt(ma));
  if (!sicht.alle && !alle.length && sicht.nur) alle = [sicht.nur];

  const inW = (z) => !!g && inKw(tag(z.datum), g);
  const imZeitraum = (z) => !!g && (tag(z.datum) ? inKw(tag(z.datum), g) : ueberlapptKw(tag(z.von), tag(z.bis), g));
  const von = (k, id, f) => (Q[k] ? Q[k].filter((z) => txt(z.ma) === id && f(z)) : NICHT_GELESEN);
  const map = (x, f) => (Array.isArray(x) ? x.map(f).filter(Boolean).sort(sortTag) : x);
  const hk = h ? kwVon(h) : null;
  const NR = namenRegel(betrachter, { selbst, mitarbeiter: Q.mitarbeiter });
  for (const id of alle) NR.add(id, nameVon.get(id));
  const namenKarte = NR.karte();

  const eintraege = alle.map((id) => {
    const anzeige = (namenKarte && namenKarte[`mitarbeiter:${id}`]) || `Mitarbeiter ${nummer.get(id) || "?"}`;
    const schichten = map(von("schichten", id, inW), (z) => (z.abwesend === true || /abwesen|urlaub|krank/i.test(txt(z.art))
      ? { datum: tag(z.datum), abwesend: true, text: ABWESEND }
      : { datum: tag(z.datum), baustelle: txt(z.baustelleName) || txt(z.baustelle) || null }));
    const baustellen = Array.isArray(schichten) ? [...new Set(schichten.map((s) => s.baustelle).filter(Boolean))].sort() : NICHT_GELESEN;
    const antraege = map(von("antraege", id, imZeitraum), (z) => { const art = antragArt(z.art); return art ? { art, status: txt(z.status) || null, datum: tag(z.datum) || tag(z.von) } : null; });
    const kraftstoff = map(von("tankanfragen", id, inW), (z) => ({ datum: tag(z.datum), status: txt(z.status) || null }));
    const tagesberichte = map(von("tagesberichte", id, inW), (z) => ({ datum: tag(z.datum), status: txt(z.status) || null }));
    const ln = map(von("ln", id, inW), (z) => ({ datum: tag(z.datum), status: txt(z.status) || null }));
    const unterkunft = map(von("unterkunft", id, imZeitraum), (z) => ({ von: tag(z.von), bis: tag(z.bis), belegt: true }));   // aucune ville (contrat 18.12)
    const fahrgemeinschaft = map(von("fahrgemeinschaft", id, inW), (z) => ({ datum: tag(z.datum), rolle: ["fahrer", "mitfahrer"].includes(txt(z.rolle)) ? txt(z.rolle) : null }));

    // échanges avec chaque profil : messages de la KW + ce qui passe par les domaines (Tankanfrage → Kraftstoff …)
    let austausch = NICHT_GELESEN;
    const nach = von("nachrichten", id, inW);
    const dom = { tankanfragen: kraftstoff, ln, unterkunft, fahrgemeinschaft };
    if (Array.isArray(nach) || Object.values(dom).some(Array.isArray)) {
      const m = new Map();
      const zeile = (p) => { if (!m.has(p)) m.set(p, { profil: p, an: 0, von: 0, ueber: [] }); return m.get(p); };
      if (Array.isArray(nach)) for (const z of nach) { const p = txt(z.profil); if (!p) continue; z.richtung === "von" ? zeile(p).von++ : zeile(p).an++; }
      for (const [k, l] of Object.entries(dom)) if (Array.isArray(l) && l.length) zeile(DOMAENE_PROFIL[k]).ueber.push({ was: DOMAENE_WORT[k], anzahl: l.length });
      austausch = [...m.values()].sort((a, b) => a.profil.localeCompare(b.profil));
    }

    // les Abläufe où il est (dossiers dont kette.kontext.ma = son id), dans la KW (Frist du pas ; sans date : la KW de « heute »)
    let ablaeufe = NICHT_GELESEN;
    if (Q.dossiers && g) {
      ablaeufe = [];
      for (const e of Q.dossiers) {
        const k = e && e.kette;
        if (!istObj(k) || k.abgebrochen || txt(k.kontext && (k.kontext.ma || k.kontext.ma_id)) !== id) continue;
        const folge = k.kontext.folge || {};
        const lage = Array.isArray(e.lage) ? e.lage.filter(istObj) : [];
        const jetzt = lage.find((z) => z.stand === "offen" || z.stand === "wartet") || null;
        const frist = jetzt && jetzt.aufgabe ? tag(jetzt.aufgabe.deadline) : null;
        if (!(frist ? inKw(frist, g) : hk === g.kw)) continue;
        const mid = txt(folge.modell && folge.modell.id);
        // F43 B3 : un Ablauf d'absence ne dit jamais son motif à côté du nom — « Abwesenheit », « Schritt einer Abwesenheit »
        const abw = istAbwesenheitsAblauf(mid, folge.modell && folge.modell.name, jetzt && jetzt.titel);
        const name = abw ? ABWESENHEIT_TITEL : txt(folge.modell && folge.modell.name) || "Ablauf";
        ablaeufe.push({ ketteId: txt(k.id), name, lohn: /lohn/i.test(mid) || undefined,
          schritt: jetzt && !/lohn/i.test(mid) ? (abw ? ABWESENHEIT_SCHRITT : txt(jetzt.titel)) : null, frist,
          fertig: lage.filter((z) => z.stand === "erledigt").length, gesamt: lage.length,
          ...(AO && !abw && !/lohn/i.test(mid) && mid ? { ablaufId: mid, laufend: jetzt ? 1 : 0 } : {}) });   // P-INNEN-ABLAUF-OEFFNEN : AN, l'id du modèle (ni paie, ni absence)
      }
    }

    return {
      key: id,
      anzeige,
      link: linkAdresse(adresseBauen({ view: "bestaetigungen", objekt: { art: "person", id } })),
      planLink: g ? linkAdresse(adresseBauen({ view: "plan", montag: g.von })) : null,
      schichten, baustellen, antraege, kraftstoff, tagesberichte, ln, unterkunft, fahrgemeinschaft, austausch, ablaeufe,
    };
  });

  // la clé interne `key` (l'id) sert au lien ; sans droit aux noms, elle ne sort pas en clair : le lien porte une empreinte
  const raus = eintraege.map(({ key, ...r }) => (sicht.namen ? { id: key, ...r } : r));
  // F43 B1 : un compte qui ne voit que lui-même (Mitarbeiter, « Du ») ne compte que lui-même — jamais les absences ni les
  //  chiffres des collègues
  const gezeigt = sicht.alle && !txt(ma) ? null : new Set(alle);   // F40 B3 : aussi le bureau qui a choisi `ma`
  const meins = (z) => !gezeigt || gezeigt.has(txt(z.ma));
  const zahl = (k) => (Q[k] ? Q[k].filter((z) => meins(z) && (k === "unterkunft" || k === "antraege" ? imZeitraum(z) : inW(z))).length : NICHT_GELESEN);
  const ablaeufe = raus.flatMap((m) => (Array.isArray(m.ablaeufe) ? m.ablaeufe.map((a) => ({ ...a, bei: m.anzeige })) : []));
  return {
    domaene: "mitarbeiter",
    titel: "Mitarbeiter",
    objekte: raus,
    links: g ? [{ art: "wochenplan", titel: `Wochenplan ${g.kw}`, link: linkAdresse(adresseBauen({ view: "plan", montag: g.von })) }] : [],
    ablaeufe: Q.dossiers && g ? ablaeufe : NICHT_GELESEN,
    signale: NICHT_GELESEN,
    gesten: [],
    kw: g ? g.kw : NICHT_GELESEN,
    von: g ? g.von : null,
    bis: g ? g.bis : null,
    namenSichtbar: sicht.namen,
    ...(namenKarte ? { namen: namenKarte } : {}),
    stand: {
      kw: g ? g.kw : NICHT_GELESEN,
      heute: h,
      betrachter: txt(betrachter),
      anzahl: alle.length,
      // abwesend === null : l'absence n'a pas été lue (schichtenAusWeeks sans sperren) → « nicht gelesen », jamais un 0 inventé
      abwesendTage: Q.schichten && g && !Q.schichten.some((z) => meins(z) && inW(z) && z.abwesend === null) ? Q.schichten.filter((z) => meins(z) && inW(z) && (z.abwesend === true || /abwesen|urlaub|krank/i.test(txt(z.art)))).length : NICHT_GELESEN,
      zahlen: Object.fromEntries(QUELLEN.filter((k) => k !== "mitarbeiter" && k !== "dossiers").map((k) => [k, g ? zahl(k) : NICHT_GELESEN])),
      gelesen: QUELLEN.filter((k) => Q[k]),
      nichtGelesen: nichtGelesen.map((x) => x.id),
      quellen: quellenStand(q, QUELLEN),
    },
    nichtGelesen,
  };
}
