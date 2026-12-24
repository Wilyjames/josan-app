// ============================================================
//  17.11.2026 · HF15 — « PFLICHTANGABEN NACHTRAGEN » : LA LISTE, PURE.
//
//  Constat en prod (lecture seule, 17.11) : 87 Leistungsnachweise et 195
//  Baustellen-Checklisten restent en « zu ergänzen ». Ce qui les y tient, ce
//  sont des Pflichtangaben OUVERTES (`offenePflicht`, objekt.js : pflicht et
//  pas de quittance) — LNW-Typ des Kunden, Sakra, Auftraggeber, Ausfallschicht,
//  AKTE, Eigentum der Maßnahme… — et non les numéros (Leistungsnachweis-Nr.,
//  Projekt-Nr., SAP…), qui sont des rappels (pflicht = false). Chaque pièce le
//  dit dans sa propre fiche ; personne ne voyait l'ensemble, ni où le fermer.
//
//  Ce fichier ne lit aucun magasin et n'écrit rien : il prend la liste des
//  documents (têtes ou fiches entières) et rend les têtes de chaîne en
//  « zu ergänzen », groupées par Kasten, avec pour chaque Pflicht ouverte sa
//  NATURE et le geste qui la ferme (où aller). Les rappels restent visibles,
//  à part : ils ne bloquent rien.
//
//  Interrupteur de l'écran : read_from["ln:pflicht_liste"] = "an" (AUS par
//  défaut). Fiche : docs/schalter/ln-pflicht-liste.md.
// ============================================================
import { offeneErgaenzungen, letzteFreigabe, Z_ENTWURF, Z_ZU_ERGAENZEN } from "../../lib/dokument/objekt.js";
import { schalterAn } from "../../lib/schalterKarte.js";
import { kundeFuer, kundeSetzen, kundenStammVon, istMusterTyp, refusKunde } from "../../lib/kunden.js";

export const PFLICHT_LISTE_SCHALTER = "ln:pflicht_liste";
export const pflichtListeAn = () => { try { return schalterAn(PFLICHT_LISTE_SCHALTER) === true; } catch { return false; } };


// 17.11.2026 · HF16 — LE LNW-TYP D'UN KUNDE, CONFIRMÉ DEPUIS LA LISTE. Sous-clé séparée (AUS) : le geste écrit UNE
// fiche des Kundenstammdaten, et tous les LN de ce Kunde suivent au prochain passage du plan. Fiche : docs/schalter/ln-pflicht-liste-typ.md.
export const PFLICHT_TYP_SCHALTER = "ln:pflicht_liste_typ";
export const pflichtTypAn = () => { try { return pflichtListeAn() && schalterAn(PFLICHT_TYP_SCHALTER) === true; } catch { return false; } };
/**
 *  La porte pure : rend `{ stammdaten }` (objet neuf, seule la fiche du Kunde change) ou `{ refus }`.
 *  Elle passe par `kundeSetzen`, la porte de l'écran des Kunden, et n'accepte que les trois modèles
 *  (FWD, FSG, InfraGO) : « manuell » et « andere » ne règlent rien au LN.
 */
export function kundenTypSetzen(sd, kunde, typ) {
  const n = String(kunde == null ? "" : kunde).trim(), t = String(typ == null ? "" : typ).trim();
  if (!n) return { refus: refusKunde("kein_kunde") };
  if (!istMusterTyp(t)) return { refus: refusKunde("unbekannter_typ", { lnwTyp: t }) };
  const r = kundeSetzen(kundenStammVon(sd) || [], { ...(kundeFuer(sd, n) || { name: n }), lnwTyp: t });
  return r.refus ? { refus: r.refus } : { stammdaten: { ...(sd || {}), kundenStammdaten: r.liste } };
}

/** Les natures, dans l'ordre où l'écran les propose. */
export const PFLICHT_ARTEN = Object.freeze(["lnwTyp", "sakra", "auftraggeber", "anr", "akte", "eigentum", "ausfall", "zeit", "funktion", "sonst"]);

const GESTEN = Object.freeze({
  lnwTyp: { titel: "LNW-Typ des Kunden", text: "LNW-Typ in den Kundenstammdaten bestätigen", ziel: "kunde" },
  sakra: { titel: "Sakra", text: "Sakra im Wochenplan eintragen", ziel: "plan" },
  auftraggeber: { titel: "Auftraggeber", text: "Kunden im Wochenplan eintragen", ziel: "plan" },
  anr: { titel: "A-Nummer", text: "A-Nummer im Wochenplan eintragen", ziel: "plan" },
  akte: { titel: "AKTE", text: "Akte der Baustelle anlegen", ziel: "dokument" },
  eigentum: { titel: "Eigentum der Maßnahme", text: "Im Dokument ausfüllen", ziel: "dokument" },
  ausfall: { titel: "Ausfallschicht", text: "Ausfallschicht im Dokument entscheiden", ziel: "dokument" },
  zeit: { titel: "Arbeitszeit", text: "Uhrzeit im Dokument oder im Wochenplan eintragen", ziel: "plan" },   // 24.12 : trois des quatre LN de projets n'attendaient que cela
  funktion: { titel: "Funktionscode", text: "Funktion im Dokument klären", ziel: "dokument" },
  sonst: { titel: "Sonstige Pflichtangabe", text: "Im Dokument ergänzen", ziel: "dokument" },
});
/** Le geste qui ferme une Pflicht de cette nature : `{ titel, text, ziel }`, ziel ∈ kunde | plan | dokument. */
export const pflichtGeste = (art) => GESTEN[art] || GESTEN.sonst;

const txt = (x) => String(x == null ? "" : x).trim();
/** La nature d'une Pflichtangabe, par son champ puis par son libellé (les deux viennent du document). */
export function pflichtArt(z) {
  const f = txt(z && z.feld).toLowerCase(), l = txt(z && z.label).toLowerCase();
  if (f === "lnwtyp" || l.startsWith("lnw-typ")) return "lnwTyp";
  if (f === "sakra" || f.startsWith("sakra:") || l === "sakra" || l.startsWith("sakra —") || l.startsWith("sakra -")) return "sakra";
  if (f === "kunde" || f === "auftraggeber" || l.startsWith("auftraggeber")) return "auftraggeber";
  if (f === "akte" || l === "akte") return "akte";
  if (f === "eigentum" || l.startsWith("eigentum der maßnahme")) return "eigentum";
  if (f.startsWith("ausfall") || l.startsWith("ausfallschicht")) return "ausfall";
  if (f.startsWith("zeit_") || l.startsWith("arbeitszeit —")) return "zeit";
  if (l.startsWith("funktionscode")) return "funktion";
  if (f === "anr" || l === "a-nummer" || l === "a-nr.") return "anr";
  return "sonst";
}

// 17.11.2026 · HF16 — LE KUNDE D'UNE PIÈCE. Mesuré en prod (lecture seule) : les 34 pièces qui portent « LNW-Typ
// des Kunden bestätigen » ont toutes `kunde` vide en tête ; 26 portent le nom dans `felder.auftraggeber.wert`
// (5 Kunden), 8 n'ont aucun Kunde au plan. Or une TÊTE de liste ne garde de `felder` que anr, lnNr et baustelle
// (kopfWache.js) : sous tables, le nom n'est lisible que dans la fiche entière. `brauchtFiche` désigne ces pièces
// à l'écran, qui les charge complètes (useVolleDokumente) ; `kundeVon` lit le nom là où il est.
export const kundeVon = (d) => txt(d && d.kunde) || txt(d && d.felder && d.felder.auftraggeber && d.felder.auftraggeber.wert);
export const brauchtFiche = (d) => !!d && d.zustand === Z_ZU_ERGAENZEN && !kundeVon(d)
  && offeneErgaenzungen(d).some((z) => z.pflicht && !z.quittung && pflichtArt(z) === "lnwTyp");

const LEER = Object.freeze({ dokumente: 0, gruppen: [], arten: {}, kundenOhneTyp: [] });
const zaehle = (o, k) => { o[k] = (o[k] || 0) + 1; };
const artenOrdnung = (o) => Object.fromEntries(PFLICHT_ARTEN.filter((a) => o[a]).map((a) => [a, o[a]]));

/**
 *  La liste. `dokumente` : les fiches (ou leurs têtes) de la Dokumentenablage.
 *  `art` : ne garder que les pièces qui portent une Pflicht de cette nature.
 *  Rend `{ dokumente, gruppen, arten, kundenOhneTyp }` :
 *   · gruppen : par Kasten (le plus chargé d'abord, puis par nom) —
 *     `{ kasten, kunde, arten, dokumente: [{ id, vorlage, zeitraum, version, pflicht, hinweise }] }` — `kasten` est le NOM
 *     de la Baustelle (les semaines d'une même Baustelle se rangent ensemble), à défaut la clé du Kasten ;
 *   · arten : le compte des PIÈCES par nature, sur toute la liste (les filtres) ;
 *   · kundenOhneTyp : les Kunden dont le LNW-Typ reste à confirmer, une fois chacun.
 */
export function pflichtListe(dokumente, { art = null } = {}) {
  if (!Array.isArray(dokumente) || !dokumente.length) return { ...LEER, gruppen: [], arten: {}, kundenOhneTyp: [] };
  const abgeloest = new Set(dokumente.map((d) => txt(d && d.vorgaenger)).filter(Boolean));
  const arten = {}, kunden = new Map(), gruppen = new Map();
  let n = 0;
  for (const d of dokumente) {
    if (!d || !txt(d.id) || abgeloest.has(txt(d.id)) || d.zustand !== Z_ZU_ERGAENZEN) continue;
    const alle = offeneErgaenzungen(d);
    const pflicht = alle.filter((z) => z.pflicht && !z.quittung).map((z) => ({ feld: z.feld, label: z.label, grund: z.grund || "", art: pflichtArt(z) }));
    if (!pflicht.length) continue;
    const eigene = [...new Set(pflicht.map((x) => x.art))];
    for (const a of eigene) zaehle(arten, a);
    const kunde = kundeVon(d);
    if (eigene.includes("lnwTyp") && kunde) kunden.set(kunde, (kunden.get(kunde) || 0) + 1);
    if (art && !eigene.includes(art)) continue;
    n += 1;
    // `baustelle` d'une fiche est la CLÉ du Kasten (« semaine|bloc ») ; son NOM est dans le champ `felder.baustelle`.
    const kasten = txt(d.felder && d.felder.baustelle && d.felder.baustelle.wert) || txt(d.baustelle) || txt(d.akte) || "—";
    const g = gruppen.get(kasten) || { kasten, kunde: "", arten: {}, dokumente: [] };
    if (!g.kunde && kunde) g.kunde = kunde;
    for (const a of eigene) zaehle(g.arten, a);
    g.dokumente.push({ id: txt(d.id), vorlage: txt(d.vorlage), zeitraum: d.zeitraum || null, version: d.version || 1, pflicht,
      hinweise: alle.filter((z) => !z.pflicht).map((z) => ({ feld: z.feld, label: z.label })) });
    gruppen.set(kasten, g);
  }
  const liste = [...gruppen.values()]
    .map((g) => ({ ...g, arten: artenOrdnung(g.arten) }))
    .sort((a, b) => b.dokumente.length - a.dokumente.length || a.kasten.localeCompare(b.kasten, "de"));
  return { dokumente: n, gruppen: liste, arten: artenOrdnung(arten),
    kundenOhneTyp: [...kunden.entries()].map(([kunde, anzahl]) => ({ kunde, dokumente: anzahl })).sort((a, b) => a.kunde.localeCompare(b.kunde, "de")) };
}

// 24.12.2026 · ordre du Chef (« les LN vorbereitet par rapport aux projets, ils sont où ? ») — LES LN PRÉPARÉS DES PROJETS, ENSEMBLE, PAR LEUR NOM.
// La liste ci-dessus ne montre que des manques. Depuis le 23.12. « Sakra » n'en est plus un pour un LN Büro (objekt.js) : le LN à qui rien d'autre
// ne manquait en est tombé, sans rien à la place. Ici, tous : avec ce qui leur manque vraiment, ou prêts à signer.
/** Un LN de projet Büro préparé, pas encore libéré. « Entwurf » aussi : un manque confirmé avec motif y mène, et le LN reste à signer. */
export const istProjektVorbereitet = (d) => !!d && (d.zustand === Z_ZU_ERGAENZEN || d.zustand === Z_ENTWURF) && !!(txt(d.lnProjekt) || txt(d.variante) === "infrago_buero") && !letzteFreigabe(d);
/** `[{ id, zustand, nummer, baustelle, projekt, kunde, pflicht, offen, zeitraum, version }]`, par nom, puis la semaine récente d'abord. `zustand` : la clé de
 *  PROJEKT_ZUSTAND (vorbereitet = un manque, entwurf = à signer, buero = signé au bureau) ; `offen` : vide sans rien bloquer (un numéro tiré ou connu n'y est plus). */
export function projektVorbereitet(dokumente, bueroProjekte = null) {
  if (!Array.isArray(dokumente)) return [];
  const abgeloest = new Set(dokumente.map((d) => txt(d && d.vorgaenger)).filter(Boolean));
  const projekte = Array.isArray(bueroProjekte) ? bueroProjekte : [];
  const kurz = (z) => txt(z.label).replace(/^Blatt \d+ · /, "").replace(/\s*-\s*Nr\.:?$/, "-Nr.").replace(/:$/, "");
  return dokumente.filter((d) => istProjektVorbereitet(d) && txt(d.id) && !abgeloest.has(txt(d.id))).map((d) => {
    const p = projekte.find((x) => x && txt(x.id) === txt(d.lnProjekt)), projekt = txt(p && p.titel), alle = offeneErgaenzungen(d);
    const pflicht = alle.filter((z) => z.pflicht && !z.quittung).map((z) => ({ feld: z.feld, label: z.label, grund: z.grund || "", art: pflichtArt(z) }));
    const bekannt = (z) => (/lnNr$/i.test(z.feld) && txt(d.lnNummer)) || (/projektNr$/i.test(z.feld) && txt(p && p.pnr));
    const buero = (Array.isArray(d.unterschriften) ? d.unterschriften : []).some((u) => u && u.zone === "ln_management");
    return { id: txt(d.id), zustand: buero ? "buero" : pflicht.length ? "vorbereitet" : "entwurf", nummer: txt(d.lnNummer), projekt,
      baustelle: txt(d.felder && d.felder.baustelle && d.felder.baustelle.wert) || projekt || "Projekt", kunde: kundeVon(d) || txt(p && p.kunde), pflicht,
      offen: [...new Set(alle.filter((z) => !z.pflicht && !bekannt(z)).map(kurz))], zeitraum: d.zeitraum || null, version: d.version || 1 };
  }).sort((a, b) => a.baustelle.localeCompare(b.baustelle, "de") || txt(b.zeitraum && b.zeitraum.von).localeCompare(txt(a.zeitraum && a.zeitraum.von)));
}
/** L'index de la semaine du plan qui contient ce jour (« → Wochenplan » ouvre la semaine du LN, pas celle qu'on regarde) ; inconnue : `sonst`. */
export function wocheIndexFuer(weeks, von, sonst) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(txt(von));
  if (!m || !Array.isArray(weeks)) return sonst;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  const tt = (x) => String(x.getUTCDate()).padStart(2, "0") + "." + String(x.getUTCMonth() + 1).padStart(2, "0"), e = new Date(d); e.setUTCDate(e.getUTCDate() + 6);
  const i = weeks.findIndex((w) => w && txt(w.tag) === `${tt(d)}-${tt(e)}.${String(e.getUTCFullYear()).slice(2)}`);
  return i < 0 ? sonst : i;
}
