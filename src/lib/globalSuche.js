// ============================================================
//  RECHERCHE GLOBALE — moteur sorti de GlobalSearch.jsx.
//
//  Wortlaut 19.07 : « un système de recherche globale ». Le moteur vivait
//  dans le composant : impossible de vérifier qu'il trouve un Mitarbeiter par
//  son téléphone, un chantier par son A-Nr., un article par son code QR — ni
//  surtout qu'il ne montre à personne ce qu'il n'a pas le droit de voir.
//
//  Une recherche est une PORTE : elle traverse tous les domaines à la fois.
//  C'est exactement pour ça qu'elle doit être testée comme une porte, avec
//  son verrou (`allow`) — un résultat sans vue autorisée n'ouvre rien.
//
//  Le comportement est celui du composant, repris tel quel : minimum 2
//  caractères, insensible à la casse, sous-chaîne (pas de recherche floue),
//  dédup des chantiers par titre+adresse, 50 résultats au plus.
// ============================================================
import { clean, euro } from "./format.js";
import { registerNummern } from "./geld.js"; import { montagVonWeekTag, isoDay, berlinTag } from "./dates.js";
import { artikelStand, matArtikelCode, matEinheitCode, scanTreffer } from "../modules/material/logic.js";
// 30.09.2026 · D5 (clause 219, section 4A, règle ⑦) — « la recherche globale
// reste et couvre aussi les nouveaux objets : Akte, Dokument, Einweisung,
// Fremdfirma ». Les quatre vivent déjà dans la maison ; ce qui leur manquait,
// c'était la porte. Aucune autorité n'est recopiée ici : le registre des AKTE
// est lu par sa forme (`normAktenRegister`), le Zusatz d'une Schicht par la
// sienne (`zusatzNormalisieren`, qui rend `null` et jamais `{}`).
import { normAktenRegister, akteSchluessel } from "./akte.js";
import { ohneKlammer } from "./menue.js"; import { zentraleVon } from "../modules/gemeinsam/zentralen.js";   // 020-F3 (A.l-zero) : le Ressort de la barre latérale — même ligne pour ne décaler aucune ligne citée (lauf4/liens)
import { ANTRAG_TYP } from "../modules/dispoteam/komm/kommRubriken.js";
import { detailZumZeigen, sichtbarTyp } from "../modules/antraege/logic.js";   // T43 (12.11) : sichtbarTyp = la règle de lecture de l'écran des Anträge
// F95 = P082-3 · 11.11.2026 (décision n° 20) : les Anträge ne se lisent que pour un profil qui porte la vue
// « antr » — derrière le Schalter read_from["suche:antraege_nur_antr"] = "an" (app_config) ; absent = AUS,
// la loupe reste celle d'avant (entrée grisée). Fiche : docs/schalter/suche-antraege_nur_antr.md.
import { schalterAn } from "../data/backendFlag.js";
import { zusatzNormalisieren, EIGENTUM_WERT, EIGENTUM_FELDER,
  EIGENTUM_FELD_LABEL, EINWEISUNG_LABEL } from "../modules/einsatzsteuerung/zusatz.js";

export const ANTRAEGE_NUR_ANTR_SCHALTER = "suche:antraege_nur_antr"; export const ANTRAEGE_RECHT_SCHALTER = "suche:antraege_recht"; const antraegeRechtAn = () => { try { return schalterAn(ANTRAEGE_RECHT_SCHALTER); } catch { return false; } }; const antraegeRechtFilter = (q0) => { const an = typeof q0.antraegeRecht === "boolean" ? q0.antraegeRecht : antraegeRechtAn(); if (!an) return () => true; const d = String(q0.drole || ""); const ich = q0.mitarbeiterId == null || q0.mitarbeiterId === "" ? null : q0.mitarbeiterId; return (a) => !!a && ((d !== "" && sichtbarTyp(d, a.typ)) || (ich !== null && a.mitarbeiterId === ich)); };   // T43 (file commune, 12.11) : AN = un profil ne trouve que les Anträge que l'écran lui montre (tout le type si sichtbarTyp, sinon les siens) ; sans drole ni mitarbeiterId : aucun ; AUS = la loupe d'aujourd'hui. Fiche docs/schalter/suche-antraege-recht.md
const antraegeNurAntrAn = () => { try { return schalterAn(ANTRAEGE_NUR_ANTR_SCHALTER); } catch { return false; } }; export const MA_PRIVAT_NUR_STAMM_SCHALTER = "suche:ma_privat_nur_stamm"; const maPrivatNurStammAn = () => { try { return schalterAn(MA_PRIVAT_NUR_STAMM_SCHALTER); } catch { return false; } };   // SICHT-01 (audit ba-14, 12.11) : AN = adresse de départ et e-mail d'un Mitarbeiter ne sont cherchables que pour un profil qui porte « stamm » ou « bestaetigungen » ; AUS = la loupe d'aujourd'hui. Fiche docs/schalter/suche-ma_privat_nur_stamm.md
export const MIN_ZEICHEN = 2;
export const MAX_TREFFER = 50;

// P020-F9 (11.11.2026) : « Woerth » trouve « Wörth », « strassen » trouve « Straßen… » — la graphie
// sans umlaut (clavier étranger, e-mail, export) se replie des DEUX côtés, requête et botte de foin.
const UMSCHRIFT = { "ä": "ae", "ö": "oe", "ü": "ue", "ß": "ss" };
const norm = (s) => String(s || "").toLowerCase().replace(/[äöüß]/g, (c) => UMSCHRIFT[c]);

/** Première vue autorisée parmi les candidates — sinon `null` (non cliquable). */
const ersteErlaubte = (allow, ...kandidaten) =>
  kandidaten.find((v) => v && allow.includes(v)) || null;

/** La clé `<weekTag>|<bi>` du Kasten le plus récent dont les clés recoupent
 *  celles d'une Akte (nom de la Baustelle, A-Nummern) ; `undefined` sinon. */
export function akteBaustelle(weeks, schluessel) {
  const ziel = new Set(Array.isArray(schluessel) ? schluessel : []);
  if (!ziel.size || !Array.isArray(weeks)) return undefined;
  for (let wi = weeks.length - 1; wi >= 0; wi--) {
    const w = weeks[wi];
    const blocks = (w && w.blocks) || [];
    for (let bi = 0; bi < blocks.length; bi++) {
      const b = blocks[bi] || {};
      const titel = (b.titles || []).find(Boolean) || "";
      const anrs = (b.days || []).map((d) => d && d.anr).filter(Boolean);
      if (akteSchluessel({ baustelle: titel, anrs }).some((k) => ziel.has(k))) return { baustelleKey: `${w.tag}|${bi}` };
    }
  }
  return undefined;
}

/**
 * @param {string} q       texte tapé
 * @param {object} quellen { sd, weeks, material, antraege, rechnreg, fin, allow,
 *                           akten, dokumente }
 * @returns {Array} [{ art, ic, titel, sub, view, ziel }]
 */
// ------------------------------------------------------------
//  26.10.2026 · W2 P21 — LES INDEX DE LA LOUPE, UN PAR VERSION DES DONNÉES.
//  Les données de la maison sont immuables (chaque écriture pose un objet
//  neuf) : on garde l'index par objet source (WeakMap), et une frappe ne
//  relit que des chaînes déjà prêtes. Mêmes règles, mêmes champs qu'avant.
// ------------------------------------------------------------
const baustellenCache = new WeakMap();
export function baustellenIndex(weeks) {
  if (!Array.isArray(weeks)) return [];
  if (baustellenCache.has(weeks)) return baustellenCache.get(weeks);
  const out = [];
  weeks.forEach((w) => ((w && w.blocks) || []).forEach((b, bi) => {
    if (!b) return;
    const titel = (b.titles || []).find(Boolean) || "";
    const anrs = [...new Set((b.days || []).map((d) => clean(d && d.anr)).filter(Boolean))];
    const kunden = [...new Set((b.days || []).map((d) => clean(d && d.kunde)).filter(Boolean))];
    // n°281, balayage : le Kasten porte AUSSI un numéro de facture (`rechnr`,
    // saisi en « 1 · Automatisch »). L'A-Nummer du même bloc était relue, pas
    // lui — taper le numéro qu'on vient d'écrire sur le Kasten ne ramenait
    // donc pas le chantier qui le porte.
    const hay = norm([titel, b.addr, clean(b.rechnr), ...anrs, ...kunden].join(" "));
    out.push({ titel, hay, key: titel + "|" + (b.addr || ""), weekTag: w.tag, bi,
      sub: [b.addr, anrs[0], kunden[0]].filter(Boolean).join(" · ") });
  }));
  baustellenCache.set(weeks, out);
  return out;
}
const materialCache = new WeakMap();
export function materialIndex(material) {
  const inventar = (material && material.inventar) || [];
  const bewegungen = (material && material.bewegungen) || [];
  const schon = materialCache.get(inventar);
  if (schon && schon.bewegungen === bewegungen) return schon.index;
  const jeArtikel = new Map();
  const verbrauche = [];
  for (const b of bewegungen) {
    if (!b) continue;
    if (!jeArtikel.has(b.artikelId)) jeArtikel.set(b.artikelId, []);
    jeArtikel.get(b.artikelId).push(b);
    if (b.typ === "verbrauch") verbrauche.push(b);
  }
  const index = inventar.map((a) => {
    const eigene = (a && jeArtikel.get(a.id)) || [];
    // `artikelStand` ne compte que les mouvements de l'article, SAUF les
    // `verbrauch` égarés, qu'il lit tous (DÉCISION 38 : leur seule présence
    // choisit la règle du solde). On lui rend donc les siens, plus TOUS les
    // `verbrauch` — exactement ce qu'il voyait dans la liste entière.
    const stand = artikelStand(a, [...eigene.filter((b) => b.typ !== "verbrauch"), ...verbrauche]);
    const letzte = [...eigene].sort((x, z) => String(z.ts || "").localeCompare(String(x.ts || "")))[0];
    const orte = Object.keys(stand.jeBaustelle || {});
    const hay = norm([a.name, matArtikelCode(a), a.kategorie, a.gruppe, a.standort,
      ...orte, letzte && letzte.empfaenger, letzte && letzte.wer, letzte && letzte.zustand]
      .filter(Boolean).join(" "));
    return { a, stand, letzte, orte, hay };
  });
  if (inventar.length || bewegungen.length) materialCache.set(inventar, { bewegungen, index });
  return index;
}

// P100-10 (parcours 100, 11.11.2026 · A.l-zero) — CE QUE L'ÉCRAN CONTIENT SANS L'ANNONCER DANS SON LIBELLÉ.
// Le Papierkorb n'a pas d'entrée de menu : il vit sous Personal › Dokumente. « Mein Konto » se présente
// comme « Dein Konto, Passwort und Einstellungen ». La loupe ne lisait que libellé et groupe : « Nichts gefunden ».
// Le verrou `allow` reste juge : un profil sans l'écran ne le trouve pas par ces mots.
export const SCHIRM_STICHWORTE = Object.freeze({
  dokumente: Object.freeze(["Papierkorb", "gelöscht", "wiederherstellen"]),
  konto: Object.freeze(["Profil", "Einstellungen", "Passwort", "Benachrichtigungen"]),
});

export function sucheAlles(q, quellen = {}) {
  const query = norm(q).trim();
  if (query.length < MIN_ZEICHEN) return [];
  // Défauts POSÉS, pas déstructurés : un appelant qui passe `sd: null` (profil
  // sans Stammdaten chargées, premier rendu) ne doit pas faire tomber la
  // recherche — elle cherche simplement dans ce qui existe.
  const q0 = quellen || {};
  const sd = q0.sd || {}, weeks = q0.weeks || [], material = q0.material || {};
  const rechnreg = q0.rechnreg || null;
  // F95 : `antraegeNurAntr` (booléen) passe devant l'interrupteur — pour le banc et pour un appelant qui sait.
  const nurAntr = typeof q0.antraegeNurAntr === "boolean" ? q0.antraegeNurAntr : antraegeNurAntrAn();
  const antraege = ((nurAntr && !(q0.allow || []).includes("antr")) ? [] : (q0.antraege || [])).filter(antraegeRechtFilter(q0));
  // P040-02 : `rechnungenNurRecht` (booléen) passe devant l'interrupteur — pour le banc et pour un appelant qui sait.
  const nurRecht = typeof q0.rechnungenNurRecht === "boolean" ? q0.rechnungenNurRecht : rechnungenNurRechtAn();
  const rechnungenLesbar = !nurRecht || (q0.allow || []).includes("finanzen") || (q0.allow || []).includes("ln");
  const fin = q0.fin || null;
  const allow = q0.allow || [], uebersetze = q0.uebersetze || ((s) => s);
  const tt = uebersetze;
  const out = [];
  const amEnde = []; const add = (art, ic, titel, sub, view, ziel) => out.push({ art, ic, titel, sub, view, ziel });

  // ------------------------------------------------------------
  //  07.10.2026 · CLAUSE 407, LOT N3 — LA LOUPE CONNAÎT LES ÉCRANS.
  //  (Concept de la navigation §3.3 ; clause 417 : 3A.)
  //  Taper « lohn » propose les écrans dont le nom ou le groupe le porte,
  //  avec les mots du menu. La source est le menu DU PROFIL (`schirme`,
  //  déjà filtré par l'appelant), et le verrou `allow` est rejoué ici : un
  //  écran hors du profil n'apparaît pas, même si l'appelant se trompait.
  // ------------------------------------------------------------
  const spaeter = []; for (const s of (Array.isArray(q0.schirme) ? q0.schirme : [])) {   // p030-5 (train 33) : le NOM d'abord, puis Ressort/unter/Stichworte — rien ne disparaît, seul l'ordre change
    if (!s || !s.view || !allow.includes(s.view)) continue;
    const name = ohneKlammer(s.label).name;
    const stich = schirmStichworte(s.view, q0);   // P100-10 (A.l-zero, 11.11) : les mots de ce qui VIT dans l'écran sans entrée de menu · L-REFUS-5 (050-F8) : sans le Papierkorb pour qui ne le lit pas
    // 020-F3 (PARCOURS 020, A.l-zero 11.11) : la loupe parle avec les mots de la barre latérale. Le groupe NAV
    // (« SMART », « STEUERUNG ») est un code interne : « ma » trouvait « Lage » par « SMART », « Archiv » et
    // « Controlling » ne trouvaient rien. Le Ressort vient de `zentraleVon` (le fil d'Ariane, NavFaden.jsx, lit le même) ;
    // un écran hors de toute Zentrale garde son groupe, comme avant.
    const ressort = zentraleVon(s.view, Array.isArray(q0.nav) ? q0.nav : undefined);
    const bereich = ressort && ressort.titel ? ressort.titel : (s.gruppe || "");
    const hay = norm([name, tt(name), s.label, bereich, tt(bereich), s.unter, tt(s.unter || ""), ...stich, ...stich.map((w) => tt(w))].filter(Boolean).join(" "));
    if (hay.includes(query)) (norm([name, tt(name)].join(" ")).includes(query) ? add : (...a) => spaeter.push(a))(tt("Bildschirm"), "🧭", tt(name), tt(bereich), s.view, null);
  } for (const a of spaeter) add(...a);

  const maPrivat = !(typeof q0.maPrivatNurStamm === "boolean" ? q0.maPrivatNurStamm : maPrivatNurStammAn()) || allow.includes("stamm") || allow.includes("bestaetigungen");   // Mitarbeiter — nom, téléphone, e-mail, fonction, adresse de départ · SICHT-01 : `maPrivatNurStamm` (booléen) passe devant l'interrupteur
  for (const m of (sd.mitarbeiter || []).filter(Boolean)) {   // T12 (mod-lib, 11.11) : un trou dans l'état ne blanchit pas la recherche
    const hay = norm((maPrivat ? [m.name, m.tel, m.email, m.funktion, m.start] : [m.name, m.tel, m.funktion]).filter(Boolean).join(" ")); const nurAdresse = !norm([m.name, m.tel, m.email, m.funktion].filter(Boolean).join(" ")).includes(query); /* A6 (23.12.) : « Musterstadt » zeigte erst alle, die dort wohnen, dann die Baustelle ; jetzt hinten, mit dem Grund, vor dem Kappen bei 50 */   // SICHT-01 : sans droit Stammdaten (sous AN), ni l'adresse privée ni l'e-mail
    if (hay.includes(query))
      // N3 : la personne s'ouvre sur sa Personalakte quand le profil l'a ;
      // sinon, comme avant, sur les Stammdaten ou le plan.
      (nurAdresse ? (...a) => amEnde.push(a) : add)(tt("Mitarbeiter"), "👷", m.name, [m.funktion, m.tel, nurAdresse ? tt("wohnt dort oder startet dort") : ""].filter(Boolean).join(" · "),
        ersteErlaubte(allow, "bestaetigungen", "stamm", "plan"),
        allow.includes("bestaetigungen") && m.id ? { personId: String(m.id) } : undefined);
  }
  // Baustellen (blocs des semaines) — dédup par titre + adresse
  const seen = new Map(), jetzt = q0.jetzt || new Date();   // S1 24.12 : eine Zeile je Baustelle, sie öffnet die Woche, die HEUTE am nächsten liegt (vorher : die älteste)
  // W2 P21 (26.10.2026) : la botte de foin de chaque Kasten se bâtit une fois
  // par version du plan (`baustellenIndex`), plus à chaque frappe.
  for (const k of baustellenIndex(weeks)) {
    if (!k.titel || !k.hay.includes(query)) continue;
    const alt = seen.get(k.key), fern = wochenAbstand(k.weekTag, jetzt); if (alt && alt.fern <= fern) continue;
    if (alt) { alt.fern = fern; alt.zeile.sub = k.sub; alt.zeile.ziel = { weekTag: k.weekTag, bi: k.bi }; }
    else { add(tt("Baustelle"), "🛠", k.titel, k.sub, ersteErlaubte(allow, "plan"), { weekTag: k.weekTag, bi: k.bi }); seen.set(k.key, { fern, zeile: out[out.length - 1] }); }
  }
  // ------------------------------------------------------------
  //  n°300 — LA LOUPE INTERROGE LE LECTEUR, ELLE NE RÉÉCRIT PAS SA RÈGLE.
  //
  //  « M-XXXXXX-002 » n'est PAS une sous-chaîne de « M-XXXXXX » : le moteur
  //  est en sous-chaîne stricte, donc la botte de foin ne pouvait pas
  //  contenir le code d'unité, quoi qu'on y mette. Ce n'est pas un oubli de
  //  champ, c'est une question de RÉSOLUTION — et elle appartient à
  //  `scanTreffer`, l'autorité que le champ de scan interroge déjà.
  //  Une deuxième règle de chaîne ici recréerait la dette du n°299.
  // ------------------------------------------------------------
  const gescannt = scanTreffer(q, material.inventar || []);
  // Material/QR — nom, code, catégorie, Lagerort, chantier, détenteur, état
  // W2 P21 (26.10.2026) : le stock, le dernier mouvement et la botte de foin
  // de chaque article se calculent une fois par version du matériel
  // (`materialIndex`) — avant, chaque frappe re-balayait et re-triait TOUS les
  // mouvements pour CHAQUE article.
  for (const { a, stand, letzte, orte, hay } of materialIndex(material)) {
    const perScan = gescannt.ids.has(a.id);
    if (!hay.includes(query) && !perScan) continue;
    // L'homme a tapé « -002 » : lui rendre l'article sans un mot sur l'unité
    // serait un demi-refus muet. Le texte vient de l'autorité d'ÉCRITURE
    // (`matEinheitCode`, n°299) — sans unité, elle rend le code d'article,
    // donc la ligne d'un résultat ordinaire ne change pas d'un caractère.
    const nr = perScan ? gescannt.einheitNr : null;
    add(tt("Material"), "📦", a.name,
      [matEinheitCode(a, nr), `${stand.imLager} ${tt("im Lager")}`, orte.join(", "), letzte && letzte.empfaenger]
        .filter(Boolean).join(" · "),
      ersteErlaubte(allow, "material", "matverfolgung"),
      // L'unité voyage jusqu'à l'écran : `MaterialVerfolgung` l'ouvre sur
      // CETTE unité (`openEinheit`). La taire ici rendrait le mot « Nr. 002 »
      // décoratif — une valeur que personne ne lit, la famille même du défaut.
      nr ? { matId: a.id, einheitNr: nr } : { matId: a.id });
  }
  for (const k of (sd.kunden || [])) if (norm(k).includes(query))
    add(tt("Kunde"), "🏢", k, tt("Kunden-Stammdaten"), ersteErlaubte(allow, "stamm", "plan"));
  // Anträge
  for (const a of (antraege || []).filter(Boolean)) {
    const hay = norm([a.name, a.typ, a.detail, a.grund].filter(Boolean).join(" "));
    if (hay.includes(query))
      // P030-2 : le libellé du type (pas sa clé) et les dates à l'allemande — les mêmes portes que l'écran des Anträge.
      add(tt("Antrag"), "📩", `${a.name || ""} — ${tt((ANTRAG_TYP[a.typ] && ANTRAG_TYP[a.typ].l) || a.typ || "")}`, detailZumZeigen(a.detail || a.grund || ""),
        ersteErlaubte(allow, "antr"));
  }
  // Rechnungen — le registre vit dans « Kosten & Erlöse » : priorité finanzen.
  for (const r of ((rechnungenLesbar && rechnreg && rechnreg.rows) || [])) {
    const hay = norm([r.nr, r.kunde, r.anr, r.baustelle].filter(Boolean).join(" "));
    if (hay.includes(query))
      add(tt("Rechnung"), "🧾", `Nr. ${r.nr}`, [r.kunde, r.baustelle, r.anr].filter(Boolean).join(" · "),
        ersteErlaubte(allow, "finanzen", "ln"));
  }
  // ------------------------------------------------------------
  //  n°281 — LA DEUXIÈME PORTE DES FACTURES.
  //
  //  L'app encaisse par DEUX portes : le Rechnungsausgang importé (`rechnreg`)
  //  et la saisie manuelle « 2 · Manuell » de Kosten & Erlöse (`fin.rechnungen`).
  //  La loupe ne relisait que la première. Mesuré en production le 20.08 :
  //  `P-N281-M · 777,77 €` écrit NOIR SUR BLANC trois fois sur l'écran qui
  //  vient de l'enregistrer — et « Nichts gefunden. » dans la loupe, pendant
  //  que le numéro `2167` du registre répondait au même instant.
  //
  //  Même phrase que le n°279 et le n°280 : un canal que personne ne relit.
  //
  //  Le numéro VIVANT du registre l'emporte : une saisie manuelle qui porte
  //  un numéro déjà vivant au Rechnungsausgang est la MÊME facture — c'est la
  //  règle du moteur d'argent (`buildGeld`) et de l'export DATEV, et elle a
  //  un seul corps depuis le n°280 : `registerNummern`. Une troisième
  //  recopie ici dériverait le jour où la première change.
  // ------------------------------------------------------------
  const lebendig = registerNummern((rechnreg && rechnreg.rows) || []);
  for (const r of ((rechnungenLesbar && fin && fin.rechnungen) || [])) {
    if (!r) continue;
    const nr = clean(String(r.nr || r.anr || ""));
    if (nr && lebendig.has(nr)) continue;          // même facture que le registre
    const hay = norm([r.nr, r.anr, r.baustelle].filter(Boolean).join(" "));
    if (!hay.includes(query)) continue;
    add(tt("Rechnung"), "🧾", `Nr. ${r.nr || "—"}`,
      [r.baustelle, r.anr, euro(r.betrag), tt(r.bezahlt ? "bezahlt" : "offen")].filter(Boolean).join(" · "),
      ersteErlaubte(allow, "finanzen", "ln"));
  }
  // ------------------------------------------------------------
  //  30.09.2026 · D5 — LES QUATRE OBJETS NEUFS DE LA SECTION 4A.
  //
  //  UNE SOURCE ABSENTE N'EST PAS UNE SOURCE VIDE. Chacune des quatre familles
  //  ci-dessous ne cherche QUE dans ce que l'appelant lui a donné. Un écran qui
  //  n'a pas lu le registre des AKTE ne passe pas `akten` : la loupe ne trouve
  //  simplement rien là où elle n'a rien à lire, et elle n'écrit surtout pas
  //  « Nichts gefunden » au nom d'une lecture qui n'a pas eu lieu — c'est
  //  l'appelant qui sait s'il a lu, et lui seul.
  // ------------------------------------------------------------
  // ① L'AKTE — le dossier d'une grappe de chantiers. Il s'ouvre depuis le
  //    Baustellen-Postfach (concept, ligne PLANUNG) ; à défaut, Projekte.
  for (const e of (normAktenRegister(q0.akten).eintraege)) {
    if (!e) continue;
    const hay = norm([e.nummer, e.baustelle, e.kunde].filter(Boolean).join(" "));
    if (!hay.includes(query)) continue;
    // N3 : l'Akte trouvée S'OUVRE, au lieu de l'écran où la chercher. Sa
    // Baustelle est retrouvée par ses clés (`akteSchluessel`, la règle du
    // registre), dans la semaine la plus récente qui la porte ; sans Kasten
    // qui la porte, le résultat ouvre l'écran comme avant.
    add(tt("Akte"), "🗂", clean(e.nummer) || tt("Akte"),
      [e.baustelle, e.kunde, e.ausgegangen ? tt("ausgegangen") : null].filter(Boolean).join(" · "),
      ersteErlaubte(allow, "postfach", "projekte", "datencenter"),
      akteBaustelle(weeks, e.schluessel));
  }
  // ② LE DOKUMENT — Leistungsnachweis, Kontrolle, Checkliste, Nachtrag …
  //    Le nom du gabarit est ce que l'homme a sous les yeux ; le numéro d'AKTE
  //    et la Baustelle sont ce par quoi il le cherche.
  for (const d of (q0.dokumente || [])) {
    if (!d) continue;
    const hay = norm([d.vorlage, d.akte, d.baustelle, d.id, d.erstelltVon].filter(Boolean).join(" "));
    if (!hay.includes(query)) continue;
    add(tt("Dokument"), "📄", clean(d.vorlage) || clean(d.id) || tt("Dokument"),
      [d.akte, d.baustelle, d.zustand ? tt(String(d.zustand)) : null,
        d.version > 1 ? `v${d.version}` : null].filter(Boolean).join(" · "),
      ersteErlaubte(allow, "datencenter", "dokumente", "postfach"));
  }
  // ③ ④ L'EINWEISUNG ET LA FREMDFIRMA — deux faits du Zusatz d'une Schicht.
  //    Ils n'ont pas d'écran à eux : ils se lisent dans le Schicht-Detail, qui
  //    s'ouvre depuis le Wochenplan. Le deep-link porte donc la semaine et le
  //    bloc, comme une Baustelle — et pas un mot de plus, parce qu'aucun
  //    ciblage plus fin n'existe aujourd'hui (le promettre serait un saut qui
  //    n'a pas lieu, n°300).
  const gesehenZusatz = new Set();
  weeks.forEach((w) => ((w && w.blocks) || []).forEach((b, bi) => {   // T12 : semaine ou Kasten null
    const titel = ((b && b.titles) || []).find(Boolean) || "";
    ((b && b.days) || []).forEach((tag) => {
      const z = tag ? zusatzNormalisieren(tag.z) : null;
      if (!z) return;
      const ort = [titel, b.addr].filter(Boolean).join(" · ");
      if (z.einweisung) {
        const st = clean(z.einweisung.status);
        const hay = norm(["einweisung", st, titel, b.addr].filter(Boolean).join(" "));
        const key = "e|" + titel + "|" + (b.addr || "");
        if (hay.includes(query) && !gesehenZusatz.has(key)) {
          gesehenZusatz.add(key);
          add(tt("Einweisung"), "📋", titel || tt("Einweisung"),
            [ort, st ? tt(EINWEISUNG_LABEL[st] || st) : tt("nicht gemessen"),
              z.einweisung.pflicht ? tt("Pflicht") : null].filter(Boolean).join(" · "),
            ersteErlaubte(allow, "plan"), { weekTag: w.tag, bi });
        }
      }
      // « Fremdfirma » = ce qui, sur cette Schicht, n'appartient pas à Josan.
      // Le mot vient du concept ; la valeur vient du Zusatz (`eigentum`), et
      // seule la valeur FREMD compte — « unbekannt » n'est pas une firme
      // étrangère, c'est une question sans réponse.
      const fremd = z.eigentum
        ? EIGENTUM_FELDER.filter((f) => z.eigentum[f] === EIGENTUM_WERT.FREMD)
        : [];
      if (fremd.length) {
        const hay = norm(["fremdfirma fremd", titel, b.addr, ...fremd].filter(Boolean).join(" "));
        const key = "f|" + titel + "|" + (b.addr || "");
        if (hay.includes(query) && !gesehenZusatz.has(key)) {
          gesehenZusatz.add(key);
          add(tt("Fremdfirma"), "🏗", titel || tt("Fremdfirma"),
            [ort, fremd.map((f) => tt(EIGENTUM_FELD_LABEL[f] || f)).join(", ")].filter(Boolean).join(" · "),
            ersteErlaubte(allow, "plan"), { weekTag: w.tag, bi });
        }
      }
    });
  }));
  // N3 : les décisions de la file du profil (`entscheidungen`, celles que la
  // bande et la Lage lisent) ; une ligne ouvre son dossier.
  for (const e of (Array.isArray(q0.entscheidungen) ? q0.entscheidungen : [])) {
    if (!e || !e.id || e.nichtGemessen) continue;   // P030-1 : un signal muet (« nicht gemessen ») n'est pas une décision à prendre — la Lage le range à part, le menu ne le compte pas
    const sub = clean(e.sub).replace(/\b(\d{4})-(\d\d)-(\d\d)\b/g, "$3.$2.$1"), hay = norm([e.titel, e.sub, sub].filter(Boolean).join(" "));   // S1 24.12 : la date se lit et se cherche en TT.MM.JJJJ
    if (!hay.includes(query)) continue;
    add(tt("Entscheidung"), "⚖", clean(e.titel) || tt("Entscheidung"), sub,
      ersteErlaubte(allow, "lage", "entscheidungen"), { dossierId: String(e.id) });
  }
  for (const a of amEnde) add(...a); return out.slice(0, MAX_TREFFER);
}

// A.l-zero (11.11.2026) : posés en fin de module pour ne décaler aucune ligne citée par le registre des liens (lauf4/liens).
// P040-02 · 11.11.2026 (A.l-zero, PARCOURS 040) : les FACTURES (registre `rechnreg` et saisie manuelle `fin.rechnungen` :
// numéro, client, chantier, A-Nr, montant) ne se lisent que pour un profil qui porte « finanzen » ou « ln » — derrière
// read_from["suche:rechnungen_nur_recht"] = "an" ; absent = AUS = la loupe d'avant (entrée grisée, n281 ④).
// On RETIRE un affichage : AUS livré, A allume après preuve. Fiche : docs/schalter/suche-rechnungen_nur_recht.md.
export const RECHNUNGEN_NUR_RECHT_SCHALTER = "suche:rechnungen_nur_recht";
const rechnungenNurRechtAn = () => { try { return schalterAn(RECHNUNGEN_NUR_RECHT_SCHALTER); } catch { return false; } };

// ============================================================
//  L-REFUS-5 · P100-10 × 050-F8 (11.11.2026) — LES MOTS DU PAPIERKORB SUIVENT LE DROIT DE LE LIRE.
//  `SCHIRM_STICHWORTE.dokumente` (« Papierkorb », « gelöscht », « wiederherstellen ») s'appliquait à tout
//  profil qui a l'écran `dokumente`. Un Teamleiter (darfPapierkorbLesen = false) tapait « Papierkorb » et
//  la loupe l'envoyait sur Personal, où il ne trouve aucun Papierkorb. L'appelant dit ce qu'il sait :
//  `quellen.papierkorbLesbar` — `false` retire ces mots ; absent ou `true` : comme avant (défaut true).
//  Ajouté en fin de module : les lignes du haut sont citées par numéro (règle liens ⑦).
// ============================================================
export function schirmStichworte(view, quellen = {}) {
  if (view === "dokumente" && quellen && quellen.papierkorbLesbar === false) return [];
  return SCHIRM_STICHWORTE[view] || [];
}

// S1 · 24.12.2026 — WELCHE WOCHE ÖFFNET EINE GEFUNDENE BAUSTELLE ? Gemessen von RECETTE : die älteste, in der sie steht. Jetzt die laufende ;
// steht sie dort nicht, die nächste kommende, sonst die letzte vergangene. Ein Tag, der sich nicht lesen lässt, kommt zuletzt.
export function wochenAbstand(tag, jetzt = new Date()) {
  const m = montagVonWeekTag(tag); if (!m) return Infinity;
  const tage = Math.round((Date.parse(berlinTag(jetzt)) - Date.parse(isoDay(m))) / 86400000);   // > 0 : die Woche hat schon begonnen
  return tage >= 0 && tage <= 6 ? 0 : tage < 0 ? -tage : 100000 + tage;
}
