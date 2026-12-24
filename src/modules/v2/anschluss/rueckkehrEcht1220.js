// ============================================================
//  V2 · ANSCHLUSS · rueckkehrEcht1220.js (C3 n°70, lot 3, 20.12.2026) — concept 16.2 l. 1219 « capacités consommées par
//  intervalle et disponibilité après restitution », 16.3 l. 1234 « temps de remise en service », 16.7 l. 1270 « date de
//  réemploi ». Clé concept:v2_rueckkehr_ecran_1220, livrée AUS (AUS : rien n'est calculé, les entrées des moteurs et la
//  Lage restent les mêmes objets, à l'octet).
//  AN, sur les données RÉELLES déjà chargées seulement :
//   · `rueckkehrErkennen` (ressourcen/rueckkehr.js, sous sa clé concept:v2_ressource_rueckkehr_1219) lit les véhicules
//     réparés (Fuhrpark : panne « erledigt ») et le matériel dehors dont le plan se termine ;
//   · `mitRueckkehr` les rend disponibles DANS LES ENTRÉES DES MOTEURS, sur une copie, à partir de leur date de réemploi
//     (weltAusLesung, gesamtEcht.js) ;
//   · `slotBelegung` (anschluss/audit16.js, B2) donne, par article, le pic de pièces liées en même temps sur la semaine,
//     contrôle et transport compris (le temps de remise en service s'ajoute à la FIN d'un séjour sur une Baustelle) ;
//   · la Lage montre ces lignes (`rueckkehrLage`). Ce qui manque : « nicht gelesen ».
//  Les personnes ne sont PAS traitées ici (aucune absence, aucun motif). Aucun id à l'écran : Kennzeichen ou « ein
//  Fahrzeug », nom de l'article ou « ein Artikel ». Aucune écriture, aucun envoi. PUR.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { rueckkehrErkennen, mitRueckkehr, NACHLAUF } from "../ressourcen/rueckkehr.js";
import { slotBelegung } from "./audit16.js";
import { tagSegment, istIsoTag, istSegment, berlinTeile } from "../kern/zeit.js";

export const V2_RUECKKEHR_ECRAN = "concept:v2_rueckkehr_ecran_1220";
export const rueckkehrEcranAn = () => { try { return schalterAn(V2_RUECKKEHR_ECRAN) === true; } catch { return false; } };

const txt = (v) => (v == null ? "" : String(v)).trim();
const norm = (s) => txt(s).toLowerCase().replace(/\s+/g, " ");
const liste = (x) => (Array.isArray(x) ? x : []);
const objekt = (x) => !!x && typeof x === "object" && !Array.isArray(x);
const datum = (min) => { const [y, m, d] = berlinTeile(min).tag.split("-"); return `${d}.${m}.${y}`; };

/** Le Fuhrpark brut (state:fuhrpark) : les véhicules et leurs événements ; null = non lu. */
function fuhrparkRoh(stand) {
  const s = stand || {};
  const fp = objekt(s.fuhrpark) ? s.fuhrpark : null;
  return {
    fahrzeugeRoh: Array.isArray(s.fahrzeuge) ? s.fahrzeuge : fp && Array.isArray(fp.fahrzeuge) ? fp.fahrzeuge : null,
    ereignisse: fp && Array.isArray(fp.ereignisse) ? fp.ereignisse : null,
  };
}

/**
 * Les retours lus dans les données réelles (`a` = anschlussLesen, `stand` = l'état de l'app, `stichtag` = le jour du calcul).
 * → le résultat de rueckkehrErkennen, ou null (jour illisible).
 */
export function rueckkehrErkannt(a, stand, stichtag) {
  if (!istIsoTag(stichtag)) return null;
  const m = a && a.welt && a.welt.material ? a.welt.material : null;
  try {
    return rueckkehrErkennen({ stichtag, ...fuhrparkRoh(stand), artikel: m && Array.isArray(m.artikel) ? m.artikel : null,
      plan: m ? liste(m.reservierungen) : [], mitarbeiter: null, antraege: null });
  } catch { return null; }
}

/**
 * Les entrées des moteurs avec les ressources revenues (weltAusLesung, avant weltOhneIds). AUS ou rien de revenu → `w` lui-même.
 * @param w  { engagements, personal, fahrzeug, betten, material }
 */
export function weltMitRueckkehr(w, a, stand, stichtag) {
  if (!rueckkehrEcranAn() || !w) return w;
  const erkannt = rueckkehrErkannt(a, stand, stichtag);
  if (!erkannt || !erkannt.zurueck.length) return w;
  const fz = w.fahrzeug && Array.isArray(w.fahrzeug.fahrzeuge) ? w.fahrzeug.fahrzeuge : undefined;
  const mt = w.material && Array.isArray(w.material.artikel) ? w.material : null;
  const ein = { ...(fz ? { fahrzeuge: fz } : {}), ...(mt ? { artikel: mt.artikel, reservierungen: liste(mt.reservierungen) } : {}) };
  const { eingabe } = mitRueckkehr(ein, erkannt);
  if (eingabe === ein) return w;
  return { ...w, ...(fz ? { fahrzeug: { ...w.fahrzeug, fahrzeuge: eingabe.fahrzeuge } } : {}),
    ...(mt ? { material: { ...mt, artikel: eingabe.artikel, reservierungen: eingabe.reservierungen } } : {}) };
}

/** Par article lu : le pic de pièces liées en même temps sur la semaine [von, bis], remise en service comprise. */
export function kapazitaetJeArtikel(material, von, bis) {
  if (!material || !Array.isArray(material.artikel) || !istIsoTag(von) || !istIsoTag(bis)) return null;
  const fenster = { von: tagSegment(von).von, bis: tagSegment(bis).bis };
  const res = liste(material.reservierungen).filter((r) => r && r.artikelId && istSegment(r.segment) && r.segment.bis > fenster.von && r.segment.von < fenster.bis);
  const out = [];
  for (const a of material.artikel) {
    if (!a || !a.id) continue;
    const eig = res.filter((r) => r.artikelId === a.id);
    if (!eig.length) continue;
    const name = txt(a.name) || "ein Artikel";
    // le temps de remise en service s'ajoute à la FIN d'un séjour, pas entre deux jours de suite sur la même Baustelle
    const mitNach = eig.map((r) => ({ ...r, nachlauf: eig.some((x) => x !== r && norm(x.baustelle) === norm(r.baustelle) && x.segment.von === r.segment.bis) ? 0 : NACHLAUF.material }));
    const kap = a.bestand == null || a.bestand === "" || !Number.isFinite(Number(a.bestand)) ? null : Number(a.bestand);
    if (kap == null) { out.push({ name, kapazitaet: null, spitze: null, ueber: null, text: `${name}: Bestand nicht gelesen` }); continue; }
    const b = slotBelegung({ kapazitaet: kap, segment: fenster }, mitNach, { an: () => true });
    out.push({ name, kapazitaet: kap, spitze: b.spitze, ueber: b.ueber,
      text: b.ueber > 0 ? `${name}: ${b.spitze} gleichzeitig gebraucht, ${kap} im Bestand – ${b.ueber} ${b.ueber === 1 ? "fehlt" : "fehlen"} (Kontrolle und Transport eingerechnet)` : `${name}: höchstens ${b.spitze} von ${kap} gleichzeitig unterwegs (Kontrolle und Transport eingerechnet)` });
  }
  return out;
}

/** Une cause = une ligne, la liste derrière (le Chef, 23.12 : 34 fois « Rückgabe nicht gelesen »). Rien d'ouvert → {}. */
function offenZu(art, zeilen, orte = 0) {
  const n = zeilen.length;
  if (!n) return {};
  const satz = art === "fahrzeug"
    ? `${n === 1 ? "1 Fahrzeug steht" : `${n} Fahrzeuge stehen`} in der Werkstatt, ohne Tag der Rückkehr. Der Fuhrpark trägt die Reparatur als erledigt ein.`
    : `${n === 1 ? "1 Artikel liegt" : `${n} Artikel liegen`} noch auf ${orte === 1 ? "1 Baustelle" : `${orte} Baustellen`} und ${n === 1 ? "ist" : "sind"} dort ab heute nicht mehr eingeplant. Das Material-Team holt sie zurück und trägt die Rückgabe ein.`.replace("holt sie", n === 1 ? "holt ihn" : "holt sie");
  return { offen: { satz, zeilen } };
}

/**
 * Ce que la Lage montre (`l` = lauf, `stand`, `heute`). AUS → null.
 * → { fahrzeuge: { gelesen, zeilen, offen? }, material: { gelesen, zeilen, offen?: { satz, zeilen } }, kapazitaet: { gelesen, zeilen } }
 */
export function rueckkehrLage(l, stand, heute) {
  if (!rueckkehrEcranAn()) return null;
  const a = l && l.a;
  const erkannt = a ? rueckkehrErkannt(a, stand, heute) : null;
  const q = erkannt ? erkannt.quellen : {};
  const roh = fuhrparkRoh(stand);
  const kennz = new Map(liste(roh.fahrzeugeRoh).filter((f) => f && f.id).map((f) => [f.id, txt(f.kennzeichen) || "ein Fahrzeug"]));
  const art = new Map(liste(a && a.welt && a.welt.material && a.welt.material.artikel).filter((x) => x && x.id).map((x) => [x.id, txt(x.name) || "ein Artikel"]));
  const z = erkannt ? erkannt.zurueck : [], o = erkannt ? erkannt.offen : [];
  const fzGelesen = q.Fahrzeuge === "gelesen", matGelesen = q.Material === "gelesen";
  const fahrzeuge = { gelesen: fzGelesen, zeilen: fzGelesen ? [
    ...z.filter((x) => x.typ === "fahrzeug").map((x) => ({ ab: x.ab, text: `${kennz.get(x.id) || "ein Fahrzeug"}: wieder einsatzbereit ab ${datum(x.ab)} (Reparatur erledigt, Zustand vor Fahrtantritt prüfen)` })),
  ] : [], ...(fzGelesen ? offenZu("fahrzeug", o.filter((x) => x.typ === "fahrzeug").map((x) => kennz.get(x.id) || "ein Fahrzeug")) : {}) };
  const material = { gelesen: matGelesen, zeilen: matGelesen ? [
    ...z.filter((x) => x.typ === "material").map((x) => ({ ab: x.ab, text: `${x.menge} × ${art.get(x.id) || "ein Artikel"} von Baustelle ${txt(x.baustelle)}: wieder verfügbar ab ${datum(x.ab)} (nach Kontrolle und Transport)` })),
  ] : [], ...(matGelesen ? offenZu("material", o.filter((x) => x.typ === "material").map((x) => `${x.menge} × ${art.get(x.id) || "ein Artikel"} auf Baustelle ${txt(x.baustelle)}`), new Set(o.filter((x) => x.typ === "material").map((x) => norm(x.baustelle))).size) : {}) };
  const k = kapazitaetJeArtikel(a && a.welt ? a.welt.material : null, l && l.von, l && l.bis);
  return { fahrzeuge, material, kapazitaet: { gelesen: k != null, zeilen: k || [] } };
}
