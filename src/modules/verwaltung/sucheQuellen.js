// ============================================================
//  09.11.2026 · SUCHE-MODULE, lot L1 — LES SOURCES DE RECHERCHE DE PERSONAL.
//
//  Demande de le propriétaire : « dans les modules où il y a beaucoup de données tu
//  dois mettre un système de recherche ». Ce fichier ne dessine rien : il dit
//  au composant partagé de recherche (src/modules/gemeinsam, posé par
//  FUHRPARK-SUCHE) CE QUE Personal sait chercher. Pour chaque source :
//    - la catégorie (clé + libellé) ;
//    - les objets, lus dans ce que `useVerwaltung()` a DÉJÀ chargé
//      (aucune requête de plus, aucune écriture, aucun droit neuf) ;
//    - les champs où le texte est cherché ;
//    - l'ouverture : l'écran (`view`) et l'objet à y montrer.
//
//  GARDE SANTÉ — une pièce médicale (catégorie « medizinisch », ou catégorie
//  inconnue : même règle que `medizinSicht.js`) n'entre JAMAIS dans l'index.
//  Son ouverture est journalisée (`medizinischOeffnen`) ; un résultat de
//  recherche la montrerait sans trace. Elle se consulte dans « Medizin.
//  Unterlagen », derrière son droit, comme avant.
// ============================================================
import {
  DOKUMENT_KATEGORIEN, istMedizinisch, kategorieLabel,
  kostenKategorieLabel, psaStatusLabel,
} from "./logic.js";

/** Les sept écrans de Personal & Kosten, où la recherche se montre. */
export const PERSONAL_VIEWS = Object.freeze(["dokumente", "schulungen", "urlaubverw", "bestaetigungen", "kosten", "psakleidung", "medizinisch"]);

export const PERSONAL_SUCHE_KATEGORIEN = Object.freeze([
  { key: "mitarbeiter", label: "Mitarbeiter", view: "dokumente" },
  { key: "dokument", label: "Dokumente & Befähigungen", view: "dokumente" },
  { key: "schulung", label: "Schulungen", view: "schulungen" },
  { key: "urlaub", label: "Urlaub", view: "urlaubverw" },
  { key: "kosten", label: "Kosten", view: "kosten" },
  { key: "psa", label: "PSA & Kleidung", view: "psakleidung" },
]);

const s = (v) => (v === null || v === undefined ? "" : String(v).trim());
const liste = (v) => (Array.isArray(v) ? v : []);
const lebt = (o) => !!o && !o.deletedAt;
const sensibel = (kat) => !kat || !DOKUMENT_KATEGORIEN.includes(kat) || istMedizinisch(kat);
const felder = (...w) => w.map(s).filter(Boolean);
const tagDe = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s(iso)); return m ? `${m[3]}.${m[2]}.${m[1]}` : ""; };

function eintrag(kategorie, id, titel, untertitel, suchFelder, objekt, art = "") {
  const k = PERSONAL_SUCHE_KATEGORIEN.find((x) => x.key === kategorie);
  return {
    id: `${kategorie}:${id}`, kategorie, titel: s(titel), untertitel: s(untertitel), art: s(art),
    felder: felder(titel, untertitel, ...suchFelder),
    ziel: { view: k.view, objektId: s(id), ...objekt },
  };
}

/**
 * Les sources de recherche de Personal, telles que ce profil a le droit de les lire.
 * @param {{ vw: object, mitarbeiter: Array }} quelle — `vw` = `useVerwaltung()`,
 *   `mitarbeiter` = `stammdaten.mitarbeiter` (ce que l'hôte passe déjà à VerwaltungBereich).
 * @returns {Array<{ key, label, eintraege: Array }>} une source par catégorie, dans l'ordre du menu.
 */
export function personalSucheEintraege({ vw, mitarbeiter } = {}) {
  const v = vw || {};
  const maName = new Map(liste(mitarbeiter).filter(Boolean).map((m) => [s(m.id), s(m.name)]));
  const name = (id) => maName.get(s(id)) || "";
  const typ = new Map(liste(v.dokumentTypen).filter(Boolean).map((t) => [s(t.id), t]));

  const quellen = {
    mitarbeiter: liste(mitarbeiter).filter((m) => m && s(m.id) && s(m.name)).map((m) =>
      eintrag("mitarbeiter", m.id, m.name, liste((v.maFunktionen || {})[m.id]).join(" · "),
        [m.telefon, m.email, m.personalnummer], { personId: s(m.id) })),

    dokument: liste(v.maDokumente).filter(lebt).flatMap((d) => {
      const t = typ.get(s(d.typId));
      if (!t || sensibel(t.kategorie)) return [];
      return [eintrag("dokument", d.id, t.name, [name(d.mitarbeiterId), d.ablaufAm ? "bis " + tagDe(d.ablaufAm) : ""].filter(Boolean).join(" · "),
        [kategorieLabel(t.kategorie), d.notiz, d.fname], { personId: s(d.mitarbeiterId) }, kategorieLabel(t.kategorie))];
    }),

    schulung: liste(v.schulungen).filter(lebt).map((x) =>
      eintrag("schulung", x.id, x.thema, [name(x.mitarbeiterId) || "alle", tagDe(x.datum)].filter(Boolean).join(" · "),
        [x.notiz, x.ort, x.baustelle], { personId: s(x.mitarbeiterId) })),

    urlaub: Object.keys(v.urlaubKonto || {}).filter((id) => name(id)).map((id) => {
      const k = v.urlaubKonto[id] || {};
      return eintrag("urlaub", id, name(id), k.jahr ? "Urlaubskonto " + k.jahr : "Urlaubskonto", [], { personId: s(id) });
    }),

    kosten: liste(v.kostenPositionen).filter(lebt).map((x) =>
      eintrag("kosten", x.id, x.bezeichnung, [x.kategorie === "frei" ? x.kategorieFrei : kostenKategorieLabel(x.kategorie), tagDe(x.datum)].filter(Boolean).join(" · "),
        [x.baustelle, name(x.mitarbeiterId), x.kategorieFrei], {})),

    psa: [
      ...liste(v.psaArtikel).filter(lebt).map((a) =>
        eintrag("psa", a.id, a.name, [a.groesse, a.einheit].filter(Boolean).join(" · "), [], { art: "artikel" }, "Artikel")),
      ...liste(v.psaBestellungen).filter(lebt).map((b) =>
        eintrag("psa", b.id, b.artikelName, [psaStatusLabel(b.status), b.lieferant, tagDe(b.datum)].filter(Boolean).join(" · "),
          [b.notiz], { art: "bestellung" }, "Bestellung")),
    ],
  };

  return PERSONAL_SUCHE_KATEGORIEN.map((k) => ({ key: k.key, label: k.label, eintraege: quellen[k.key] }));
}

/**
 * Les mêmes sources, à la forme de <ModulSuche> (gemeinsam/modulSuche.js).
 * @param menu    les écrans du profil ; null = pas de filtre (bancs)
 * @param oeffnen (ziel, schluessel) => void — `ziel` = { view, objektId, personId?, art? },
 *   `schluessel` = la valeur de `data-such-key` de la ligne à l'écran.
 */
export function personalSuchQuellen({ vw, mitarbeiter, oeffnen, menu = null } = {}) {
  // `menu` = les écrans du profil (`ansichtenVon`) : une catégorie dont l'écran n'y est pas ne se montre pas.
  const offen = (q) => !Array.isArray(menu) || menu.includes(PERSONAL_SUCHE_KATEGORIEN.find((k) => k.key === q.key).view);
  return personalSucheEintraege({ vw, mitarbeiter }).filter(offen).map((q) => ({
    id: q.key, titel: q.label,
    lesen: () => q.eintraege,
    felder: (e) => e.felder,
    zeile: (e) => ({ titel: e.titel, art: e.art, bezug: e.untertitel }),
    schluessel: (e) => e.id,
    oeffnen: (e) => { if (oeffnen) oeffnen(e.ziel, e.id); },
  }));
}
