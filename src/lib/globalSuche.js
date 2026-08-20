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
import { registerNummern } from "./geld.js";
import { artikelStand, matArtikelCode, matEinheitCode, scanTreffer } from "../modules/material/logic.js";

export const MIN_ZEICHEN = 2;
export const MAX_TREFFER = 50;

const norm = (s) => String(s || "").toLowerCase();

/** Première vue autorisée parmi les candidates — sinon `null` (non cliquable). */
const ersteErlaubte = (allow, ...kandidaten) =>
  kandidaten.find((v) => v && allow.includes(v)) || null;

/**
 * @param {string} q       texte tapé
 * @param {object} quellen { sd, weeks, material, antraege, rechnreg, fin, allow }
 * @returns {Array} [{ art, ic, titel, sub, view, ziel }]
 */
export function sucheAlles(q, quellen = {}) {
  const query = norm(q).trim();
  if (query.length < MIN_ZEICHEN) return [];
  // Défauts POSÉS, pas déstructurés : un appelant qui passe `sd: null` (profil
  // sans Stammdaten chargées, premier rendu) ne doit pas faire tomber la
  // recherche — elle cherche simplement dans ce qui existe.
  const q0 = quellen || {};
  const sd = q0.sd || {}, weeks = q0.weeks || [], material = q0.material || {};
  const antraege = q0.antraege || [], rechnreg = q0.rechnreg || null;
  const fin = q0.fin || null;
  const allow = q0.allow || [], uebersetze = q0.uebersetze || ((s) => s);
  const tt = uebersetze;
  const out = [];
  const add = (art, ic, titel, sub, view, ziel) => out.push({ art, ic, titel, sub, view, ziel });

  // Mitarbeiter — nom, téléphone, e-mail, fonction, adresse de départ
  for (const m of (sd.mitarbeiter || [])) {
    const hay = norm([m.name, m.tel, m.email, m.funktion, m.start].filter(Boolean).join(" "));
    if (hay.includes(query))
      add(tt("Mitarbeiter"), "👷", m.name, [m.funktion, m.tel].filter(Boolean).join(" · "),
        ersteErlaubte(allow, "stamm", "plan"));
  }
  // Baustellen (blocs des semaines) — dédup par titre + adresse
  const seen = new Set();
  weeks.forEach((w) => (w.blocks || []).forEach((b, bi) => {
    const titel = (b.titles || []).find(Boolean) || "";
    const anrs = [...new Set((b.days || []).map((d) => clean(d && d.anr)).filter(Boolean))];
    const kunden = [...new Set((b.days || []).map((d) => clean(d && d.kunde)).filter(Boolean))];
    // n°281, balayage : le Kasten porte AUSSI un numéro de facture (`rechnr`,
    // saisi en « 1 · Automatisch »). L'A-Nummer du même bloc était relue, pas
    // lui — taper le numéro qu'on vient d'écrire sur le Kasten ne ramenait
    // donc pas le chantier qui le porte.
    const hay = norm([titel, b.addr, clean(b.rechnr), ...anrs, ...kunden].join(" "));
    const key = titel + "|" + (b.addr || "");
    if (titel && hay.includes(query) && !seen.has(key)) {
      seen.add(key);
      add(tt("Baustelle"), "🛠", titel, [b.addr, anrs[0], kunden[0]].filter(Boolean).join(" · "),
        ersteErlaubte(allow, "plan"), { weekTag: w.tag, bi });
    }
  }));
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
  for (const a of (material.inventar || [])) {
    const stand = artikelStand(a, material.bewegungen || []);
    const letzte = [...(material.bewegungen || [])].filter((b) => b.artikelId === a.id)
      .sort((x, z) => String(z.ts || "").localeCompare(String(x.ts || "")))[0];
    const orte = Object.keys(stand.jeBaustelle || {});
    const hay = norm([a.name, matArtikelCode(a), a.kategorie, a.gruppe, a.standort,
      ...orte, letzte && letzte.empfaenger, letzte && letzte.wer, letzte && letzte.zustand]
      .filter(Boolean).join(" "));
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
  for (const a of (antraege || [])) {
    const hay = norm([a.name, a.typ, a.detail, a.grund].filter(Boolean).join(" "));
    if (hay.includes(query))
      add(tt("Antrag"), "📩", `${a.name || ""} — ${a.typ || ""}`, a.detail || a.grund || "",
        ersteErlaubte(allow, "antr"));
  }
  // Rechnungen — le registre vit dans « Kosten & Erlöse » : priorité finanzen.
  for (const r of ((rechnreg && rechnreg.rows) || [])) {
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
  for (const r of ((fin && fin.rechnungen) || [])) {
    if (!r) continue;
    const nr = clean(String(r.nr || r.anr || ""));
    if (nr && lebendig.has(nr)) continue;          // même facture que le registre
    const hay = norm([r.nr, r.anr, r.baustelle].filter(Boolean).join(" "));
    if (!hay.includes(query)) continue;
    add(tt("Rechnung"), "🧾", `Nr. ${r.nr || "—"}`,
      [r.baustelle, r.anr, euro(r.betrag), tt(r.bezahlt ? "bezahlt" : "offen")].filter(Boolean).join(" · "),
      ersteErlaubte(allow, "finanzen", "ln"));
  }
  return out.slice(0, MAX_TREFFER);
}
