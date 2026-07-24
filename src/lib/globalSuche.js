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
import { clean } from "./format.js";
import { artikelStand, matArtikelCode } from "../modules/material/logic.js";

export const MIN_ZEICHEN = 2;
export const MAX_TREFFER = 50;

const norm = (s) => String(s || "").toLowerCase();

/** Première vue autorisée parmi les candidates — sinon `null` (non cliquable). */
const ersteErlaubte = (allow, ...kandidaten) =>
  kandidaten.find((v) => v && allow.includes(v)) || null;

/**
 * @param {string} q       texte tapé
 * @param {object} quellen { sd, weeks, material, antraege, rechnreg, allow }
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
    const hay = norm([titel, b.addr, ...anrs, ...kunden].join(" "));
    const key = titel + "|" + (b.addr || "");
    if (titel && hay.includes(query) && !seen.has(key)) {
      seen.add(key);
      add(tt("Baustelle"), "🛠", titel, [b.addr, anrs[0], kunden[0]].filter(Boolean).join(" · "),
        ersteErlaubte(allow, "plan"), { weekTag: w.tag, bi });
    }
  }));
  // Material/QR — nom, code, catégorie, Lagerort, chantier, détenteur, état
  for (const a of (material.inventar || [])) {
    const stand = artikelStand(a, material.bewegungen || []);
    const letzte = [...(material.bewegungen || [])].filter((b) => b.artikelId === a.id)
      .sort((x, z) => String(z.ts || "").localeCompare(String(x.ts || "")))[0];
    const orte = Object.keys(stand.jeBaustelle || {});
    const hay = norm([a.name, matArtikelCode(a), a.kategorie, a.gruppe, a.standort,
      ...orte, letzte && letzte.empfaenger, letzte && letzte.wer, letzte && letzte.zustand]
      .filter(Boolean).join(" "));
    if (hay.includes(query)) add(tt("Material"), "📦", a.name,
      [matArtikelCode(a), `${stand.imLager} ${tt("im Lager")}`, orte.join(", "), letzte && letzte.empfaenger]
        .filter(Boolean).join(" · "),
      ersteErlaubte(allow, "material", "matverfolgung"), { matId: a.id });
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
  return out.slice(0, MAX_TREFFER);
}
