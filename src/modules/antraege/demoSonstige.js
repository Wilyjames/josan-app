// ============================================================
//  11.11.2026 · P067-6 (parcours 067) — LE TAUSCH ET LE VORSCHUSS DE LA DÉMO,
//  UNE SEULE FOIS, DANS LE MAGASIN OÙ L'APP LES CRÉE.
//
//  L'app crée Tausch et Vorschuss dans `state:sonstige_antraege`
//  (repository.js, SONSTIGE_KEY) ; `state:antraege` ne porte que Urlaub et
//  Krank. La démo du navigateur semait bien ce magasin
//  (`seedeDemoSonstigeAntraege`), mais `demoData().demoStates.antraege` portait
//  EN PLUS deux copies dans l'ancien magasin (demo3 Tausch, demo4 Vorschuss),
//  et le monde de banc (scripts/r33/boot-bank/welt.mjs, qui verse chaque clé de
//  `demoStates`) n'avait QUE ces copies : menu « Anträge 2 », rail « 3 »,
//  « Mitarbeiter 114 · Schicht-Tausch offen » d'un côté, « SCHICHT-TAUSCH (0 offen) »
//  de l'autre.
//
//  Une seule source, pure : le semis du navigateur et `demoStates` la lisent.
//  Rien n'est écrit ici.
// ============================================================
import { clean } from "../../lib/format.js";

/** Le contenu démo de `state:sonstige_antraege` : { antraege, checkins }. */
export function demoSonstigeAntraege(mitarbeiter = [], week = null, jetztIso = new Date().toISOString()) {
  const j = jetztIso;
  const basis = Date.parse(j) || Date.now();
  const vor = (t) => new Date(basis - t * 86400000).toISOString();
  const id = (n) => (mitarbeiter[n] && mitarbeiter[n].id) || null;
  const nm = (n) => (mitarbeiter[n] && mitarbeiter[n].name) || null;
  const fabian = id(2) || "arvid-brachfeld";
  const bertil = id(4) || "joris-fernbach";
  const timon = id(1) || "linus-tannreich";

  const antraege = [
    { id: "sa-tausch-demo", mitarbeiterId: fabian, name: nm(2) || "Arvid Brachfeld",
      typ: "tausch", betrag: null, schichtRef: null, zielMitarbeiterId: bertil,
      grund: "Familientermin — Tausch mit Bertil gewünscht", status: "beantragt",
      bearbeitetVon: null, bearbeitungNotiz: null, createdAt: vor(1), updatedAt: vor(1) },
    { id: "sa-vorschuss-demo", mitarbeiterId: bertil, name: nm(4) || "Joris Fernbach",
      typ: "vorschuss", betrag: 300, schichtRef: null, zielMitarbeiterId: null,
      grund: "Vorschuss auf den nächsten Lohn", status: "beantragt",
      bearbeitetVon: null, bearbeitungNotiz: null, createdAt: vor(2), updatedAt: vor(2) },
  ];

  // Check-ins de démo (documentation) — la Pünktlichkeit est déjà reflétée
  // dans les événements de note seedés par seedeDemoNotation.
  // 08.10.2026 · Lot H4 (473, 517) : le champ `baustelle` d'un check-in porte un NOM de chantier
  // (checkinBuchen). Le semis y écrivait le code de fonction (« 100 SI », « 300 SAS ») ; le
  // ramassage des chantiers orphelins les lisait comme deux chantiers sans plan, et le nettoyage
  // ne pouvait jamais les faire taire. Les noms viennent maintenant du plan de la semaine.
  const titel = (week && Array.isArray(week.blocks) ? week.blocks : [])
    .map((b) => clean((b && b.titles && b.titles.find((t) => clean(t))) || "")).filter(Boolean);
  const checkins = [
    { id: "ci-1", zuweisungRef: "demo-z1", mitarbeiterId: id(0) || "enno-sandmark",
      am: j, startIso: j, baustelle: titel[0] || null, minuten: -4, stufe: "puenktlich" },
    { id: "ci-2", zuweisungRef: "demo-z2", mitarbeiterId: timon,
      am: j, startIso: j, baustelle: titel[1] || titel[0] || null, minuten: 18, stufe: "spaet" },
  ];
  return { antraege, checkins };
}
