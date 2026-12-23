// ============================================================
//  ANALYSE D'IMPACT — Konzept Optimierung 08.08 §2.4 et §3.3,
//  logique PURE.
//
//  « Chaque modification importante doit indiquer ses conséquences
//    avant ou immédiatement après l'enregistrement. »
//
//  Deux services :
//   ① `abwesenheitsImpakt` — une absence est déposée ou validée : que
//      touche-t-elle vraiment ? Schichten, Fahrgemeinschaft, véhicule,
//      matériel, Unterkunft — avec, pour chacun, ce qu'on peut faire.
//   ② `schichtAenderungsImpakt` — un Mitarbeiter retiré d'une Schicht,
//      l'exemple littéral du §2.4.
//
//  RÈGLE ABSOLUE (§3.3) : les détails médicaux ne sortent jamais d'ici.
//  Vers les autres modules, une absence dit seulement
//  « nicht verfügbar du … au … ».
// ============================================================
import { clean } from "../lib/format.js";
import { istStorniert } from "./istStorniert.js";   // l-revue-b n°47 : « annulée » se lit plié, à un seul endroit
import { schalterAn } from "../data/backendFlag.js";   // Z1 · Q6 (13.12) : zwilling:q6_konzept_1213 — le LN incomplet (concept 16.2)

const norm = (s) => clean(s).toLowerCase();
const tag = (d) => String(d || "").slice(0, 10);

/** §3.3 — ce que les AUTRES modules ont le droit de savoir d'une absence.
 *  Le motif médical reste chez la Verwaltung, point. */
export function abwesenheitOeffentlich(a) {
  return { name: clean(a && a.name), von: tag(a && a.von), bis: tag(a && (a.bis || a.von)),
    text: `nicht verfügbar ${tag(a && a.von)} – ${tag(a && (a.bis || a.von))}` };
}

/**
 * §3.3 — L'IMPACT D'UNE ABSENCE. L'appelant fournit ce qu'il sait ; ce
 * qui n'est pas fourni ne produit aucun impact inventé.
 *  abwesenheit : { name, von, bis }
 *  einsaetze   : [{ name, baustelle, datum, block, tag, status }]
 *  fahrgemeinschaften : [{ id, datum, baustelle, status, fahrer, mitfahrer }]
 *  fahrzeugZuordnungen: [{ id, fahrzeugId, mitarbeiterId, von, bis }]
 *  materialPlanungen  : [{ id, baustelle, datum, name }]
 *  unterkunftZuordnungen : depuis les Belegungen (maId/name, von, bis)
 *  ersatzKandidaten   : [names] — §3.3 « proposition de traitement »
 */
export function abwesenheitsImpakt({ abwesenheit, einsaetze = [],
  fahrgemeinschaften = [], fahrzeugZuordnungen = [], materialPlanungen = [],
  unterkuenfte = [], ersatzKandidaten = [], maId = null } = {}) {
  const oeff = abwesenheitOeffentlich(abwesenheit);
  const n = norm(oeff.name);
  const von = oeff.von, bis = oeff.bis;
  if (!n || !von) return { oeffentlich: oeff, betroffen: [], vorschlaege: [], anzahl: 0 };
  const imZeitraum = (d) => { const t = tag(d); return t && t >= von && t <= bis; };
  const betroffen = [];
  const vorschlaege = [];

  // ---- les Schichten : le cœur, et ce qui déclenche tout le reste ----
  const schichten = (einsaetze || []).filter((e) => e && norm(e.name) === n
    && imZeitraum(e.datum) && !istStorniert(e.status));   // l-revue-b n°47 : plié comme la paie le lit (« storniert » comptait)
  if (schichten.length) {
    betroffen.push({ bereich: "einsatzplanung", anzahl: schichten.length,
      text: `${schichten.length} Schicht(en)`,
      details: schichten.map((e) => `${clean(e.baustelle) || "—"} · ${tag(e.datum)}`) });
    vorschlaege.push({ bereich: "einsatzplanung",
      text: ersatzKandidaten.length
        ? `Ersatz verfügbar: ${ersatzKandidaten.slice(0, 3).join(", ")}`
        : "Ersatz suchen oder Team umstellen" });
  }

  // ---- Z1 · Q6 (13.12, concept 16.2) — le Leistungsnachweis incomplet ----
  // Chaque Schicht touchée laisse le LN de son chantier et de son jour sans les heures de la personne absente,
  // tant qu'aucun Ersatz n'y est inscrit. Compté par (chantier, jour), rien d'autre n'est supposé.
  // Clé zwilling:q6_konzept_1213 — AUS (absente, ≠ « an ») : l'impact d'hier, au caractère près.
  let q6 = false; try { q6 = schalterAn("zwilling:q6_konzept_1213") === true; } catch { q6 = false; }
  if (q6 && schichten.length) {
    const lns = [...new Map(schichten.map((e) => [`${norm(e.baustelle)}|${tag(e.datum)}`, `${clean(e.baustelle) || "—"} · ${tag(e.datum)}`])).values()];
    betroffen.push({ bereich: "leistungsnachweis", anzahl: lns.length,
      text: `${lns.length} Leistungsnachweis(e) ohne diese Stunden`, details: lns });
    vorschlaege.push({ bereich: "leistungsnachweis",
      text: "Ersatz auch im Leistungsnachweis eintragen — sonst fehlen die Stunden in der Abrechnung" });
  }

  // ---- la Fahrgemeinschaft : conducteur tombé = tout le monde à pied ----
  // DEFAUT S066-2 — UNE FAHRGEMEINSCHAFT PAS ENCORE CONFIRMEE EST QUAND MEME
  // UNE FAHRGEMEINSCHAFT. Le filtre ne gardait que « Bestätigt » : un trajet
  // propose, en attente de modification ou signale, dont le CONDUCTEUR tombe
  // malade, ne se signalait pas du tout, et les passagers restaient a pied
  // sans que personne le sache.
  //
  // ET CE QU IL FAUT QUAND MEME REJETER — la faute de ma premiere ecriture,
  // et c est la famille exacte du fantome de JOSAN-V2-R06 : elargir ce qu une
  // mesure accepte SANS nommer ce qu elle doit continuer a refuser. J avais
  // ecrit `!== "Storniert"`, en empruntant le vocabulaire des SCHICHTEN de la
  // ligne 55. Or « Storniert » N EST PAS un statut de Fahrgemeinschaft : le
  // vocabulaire est `FG_STATUS` — Vorschlag, Bestätigt, Abgelehnt,
  // « Änderung erforderlich », Problem, Beendet
  // (modules/fahrgemeinschaft/logic.js:598). Le filtre acceptait donc TOUT, y
  // compris un trajet REFUSE et un trajet DEJA CLOS : le conducteur d un
  // trajet refuse tombait malade, et l ecran annonçait des passagers a pied
  // pour une course qui n aurait jamais lieu.
  //
  // La regle de la maison pour « ce trajet n aura pas lieu » est ecrite dans
  // `fgAktualitaet` (meme fichier, l.1121) : Beendet ou Abgelehnt, et elle y
  // rend « aucun probleme ». Elle est RECOPIEE ici, et c est a regret : ce
  // module n exporte aucun predicat, et il appartient a un autre lot — a la
  // coordination de les reunir apres la fusion (doctrine n°321, une regle a un
  // seul endroit). Les trois autres statuts restent comptes : un trajet
  // propose, en attente de modification ou signale est un trajet que
  // quelqu un attend.
  const FG_AUS = ["Abgelehnt", "Beendet"];
  const fgs = (fahrgemeinschaften || []).filter((f) => f && imZeitraum(f.datum)
    && !FG_AUS.includes(clean(f.status))
    && ((f.fahrer && norm(f.fahrer.name) === n)
      || (f.mitfahrer || []).some((m) => norm(m.name) === n)));
  if (fgs.length) {
    const alsFahrer = fgs.filter((f) => f.fahrer && norm(f.fahrer.name) === n);
    betroffen.push({ bereich: "fahrgemeinschaft", anzahl: fgs.length,
      text: alsFahrer.length
        ? `${fgs.length} Fahrgemeinschaft(en), davon ${alsFahrer.length} als FAHRER`
        : `${fgs.length} Fahrgemeinschaft(en) als Mitfahrer`,
      details: fgs.map((f) => `${clean(f.baustelle)} · ${tag(f.datum)}`) });
    vorschlaege.push({ bereich: "fahrgemeinschaft",
      text: alsFahrer.length ? "neuen Fahrer bestimmen — die Mitfahrer stehen sonst ohne Fahrt da"
        : "Fahrgemeinschaft neu rechnen (ein Platz wird frei)" });
  }

  // ---- le véhicule attribué ----
  const fz = (fahrzeugZuordnungen || []).filter((z) => z
    && (maId ? z.mitarbeiterId === maId : false)
    && tag(z.von) <= bis && (!tag(z.bis) || tag(z.bis) >= von));
  if (fz.length) {
    betroffen.push({ bereich: "fuhrpark", anzahl: fz.length,
      text: `${fz.length} Fahrzeug-Zuordnung(en) laufen weiter`,
      details: fz.map((z) => clean(z.fahrzeugId)) });
    vorschlaege.push({ bereich: "fuhrpark",
      text: "Fahrzeug für den Zeitraum anders einsetzen — es steht sonst still" });
  }

  // ---- le matériel prévu sur ses Schichten ----
  const baustellen = new Set(schichten.map((e) => norm(e.baustelle)).filter(Boolean));
  const mats = (materialPlanungen || []).filter((m) => m && imZeitraum(m.datum)
    && baustellen.has(norm(m.baustelle)));
  if (mats.length)
    betroffen.push({ bereich: "material", anzahl: mats.length,
      text: `${mats.length} Material-Planung(en) auf denselben Baustellen`,
      details: mats.map((m) => `${clean(m.name)} · ${clean(m.baustelle)}`) });

  // ---- le toit : une place payée pour quelqu'un qui ne vient pas ----
  const uks = [];
  for (const u of unterkuenfte || [])
    for (const b of (u && u.belegungen) || []) {
      const wer = (maId && b.maId === maId) || norm(b.name) === n;
      if (!wer) continue;
      if (tag(b.von) <= bis && (!tag(b.bis) || tag(b.bis) >= von)) uks.push({ u, b });
    }
  if (uks.length) {
    betroffen.push({ bereich: "unterkunft", anzahl: uks.length,
      text: `${uks.length} Unterkunft-Belegung(en) im Zeitraum`,
      details: uks.map((x) => clean(x.u.name)) });
    vorschlaege.push({ bereich: "unterkunft",
      text: "Platz freigeben oder Zeitraum anpassen — sonst zahlt die Firma ein leeres Bett" });
  }

  return { oeffentlich: oeff, betroffen, vorschlaege,
    anzahl: betroffen.reduce((s, b) => s + b.anzahl, 0) };
}

/**
 * §2.4 — L'EXEMPLE LITTÉRAL du concept : un Mitarbeiter retiré d'une
 * Schicht. Rend la liste des conséquences, dans l'ordre où elles
 * arrivent. `zustand` : ce que l'écran sait déjà de cette Schicht.
 */
export function schichtAenderungsImpakt({ name, baustelle, datum, zustand = {} } = {}) {
  const folgen = [];
  const wer = clean(name) || "Der Mitarbeiter";
  if (zustand.bestaetigt)
    folgen.push({ bereich: "bestaetigung", text: `Bestätigung von ${wer} wird hinfällig` });
  if (zustand.inFahrgemeinschaft)
    folgen.push({ bereich: "fahrgemeinschaft",
      text: zustand.istFahrer
        ? "Fahrgemeinschaft ohne Fahrer — neu organisieren"
        : "Fahrgemeinschaft neu rechnen (ein Platz wird frei)" });
  if (zustand.unterkunft)
    folgen.push({ bereich: "unterkunft", text: "Unterkunft: Kapazität prüfen" });
  if (zustand.materialGeplant > 0)
    folgen.push({ bereich: "material",
      text: `Material-Bedarf sinkt (${zustand.materialGeplant} Position(en) prüfen)` });
  if (zustand.kraftstoffAnfrage)
    folgen.push({ bereich: "kraftstoff", text: "Kraftstoff-Anfrage neu berechnen" });
  folgen.push({ bereich: "lohn", text: `Stunden von ${wer} zählen für diese Schicht nicht mehr` });
  if (zustand.lnOffen)
    folgen.push({ bereich: "ln", text: "Leistungsnachweis: Team hat sich geändert" });
  return { titel: `${wer} aus ${clean(baustelle) || "der Schicht"}${datum ? ` am ${tag(datum).replace(/^(\d{4})-(\d\d)-(\d\d)$/, "$3.$2.$1")}` : ""} entfernt`,
    folgen };
}
