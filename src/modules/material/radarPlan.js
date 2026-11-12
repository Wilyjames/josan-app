// ============================================================
//  r3638 · K1-BAU-MATUX · Punkt 3 (Inhaber 01.11.2026) — « VORSCHLÄGE DES
//  RADARS » : bei jedem Vorschlag die Materialien, die der Plan für DIESE
//  Baustelle vorsieht — Artikel, Menge, Einheit, Regel, ausgegeben / zurück.
//
//  NUR AUS VORHANDENEN DATEN. Der Plan (`weeks`, Faltung
//  `planBedarfJeArtikelBaustelle` — dieselbe, die der Radar liest), der
//  Katalog (`inventar`) und die Bewegungen (`bewegungen`), die der Schirm
//  schon hat. Keine Lesung, kein Request : der Schirm rechnet die Liste EINMAL
//  für alle Karten (useMemo) und jede Karte liest ihre Baustelle darin.
//
//  ausgegeben / zurück : die Summen der Bewegungen `ausgabe` und `rueckgabe`
//  dieses Artikels auf dieser Baustelle. Ein Storno schreibt seine Rückgabe
//  als Bewegung (repository.js) : sie steht unter « zurück », die stornierte
//  Ausgabe unter « ausgegeben » — die Differenz ist, was draußen ist.
//  Rein (kein Magasin, kein React).
// ============================================================
import { clean } from "../../lib/format.js";
import { normName, planBedarfJeArtikelBaustelle } from "./logic.js";
import { artikelFuerName, einheitFamilie, einheitWort } from "./materialName.js";

const R2 = (x) => Math.round((Number(x) || 0) * 100) / 100;

/** Map normName(Baustelle) → Zeilen [{ artikelId, name, menge, einheit, regel, ausgegeben, zurueck, imBestand }]. */
export function planListeJeBaustelle(weeks = [], inventar = [], bewegungen = []) {
  const summe = new Map();
  for (const b of bewegungen || []) {
    if (!b || !b.artikelId || (b.typ !== "ausgabe" && b.typ !== "rueckgabe")) continue;
    const k = `${b.artikelId}|${normName(b.baustelle)}`;
    const s = summe.get(k) || { aus: 0, zur: 0 };
    const m = Number(String(b.menge ?? "").replace(",", ".")) || 0;
    if (b.typ === "ausgabe") s.aus += m; else s.zur += m;
    summe.set(k, s);
  }
  const out = new Map();
  for (const g of Object.values(planBedarfJeArtikelBaustelle(weeks, inventar))) {
    if (!(g.menge > 0)) continue;
    const art = artikelFuerName(g.name, inventar, g.artikelId);
    const artEinheit = (art && clean(art.einheit)) || "Stück";
    //  11.11.2026 · REVUE (M1.c-material) — L'UNITÉ SE COMPARE PAR SA
    //  FAMILLE. `normEinheit` ne connaît que « meter » et « stück » ;
    //  `einheitFamilie` est la table que la maison a nommée comme son
    //  élargissement (`materialName.js:168`) et c'est celle que l'alerte du
    //  Lager emploie (`lagerBedarf.js`, ordre de le propriétaire du 21.10). Avec la
    //  table étroite, un plan qui écrit « Rollen » pour une fiche « Rolle »
    //  était DÉCLARÉ EN CONFLIT, et la carte affichait « rollen » à la place
    //  de l'unité de la fiche. Un faux désaccord use la confiance aussi
    //  sûrement qu'un faux chiffre.
    const planEinheiten = [...(g.einheiten || [])].filter(Boolean);
    const ref = einheitFamilie(artEinheit);
    const fremd = planEinheiten.filter((e) => einheitFamilie(e) !== ref);
    const konflikt = !!art && fremd.length > 0;
    const bs = normName(g.baustelle);
    const s = (art && summe.get(`${art.id}|${bs}`)) || { aus: 0, zur: 0 };
    const zeile = {
      artikelId: art ? art.id : null, name: art ? art.name : g.name, menge: R2(g.menge),
      //  ET LE DÉSACCORD SE DIT AVEC LES DEUX UNITÉS. En conflit, la carte
      //  n'écrivait QUE celles du plan : « Meter » seul, là où la fiche dit
      //  « Stück » — le lecteur voyait une unité fausse, pas un désaccord.
      einheit: art
        ? (konflikt ? [artEinheit, ...new Set(fremd.map((e) => einheitWort(einheitFamilie(e))))].join("/") : artEinheit)
        : (planEinheiten.map((e) => einheitWort(einheitFamilie(e))).join("/") || "—"),
      regel: g.taeglich ? "taeglich" : "vorhaltung",
      ausgegeben: R2(s.aus), zurueck: R2(s.zur), imBestand: !!art,
    };
    if (!out.has(bs)) out.set(bs, []);
    out.get(bs).push(zeile);
  }
  for (const z of out.values()) z.sort((a, b) => String(a.name).localeCompare(String(b.name), "de"));
  return out;
}

/** Die Zeilen einer Baustelle ([] ohne Plan). */
export function planListeFuer(liste, baustelle) {
  return (liste && liste.get(normName(baustelle))) || [];
}

/** Das Wort einer Regel, wie die Karte des Radars es schreibt. */
export const REGEL_WORT = { taeglich: "Täglich", vorhaltung: "Vorhaltung" };
