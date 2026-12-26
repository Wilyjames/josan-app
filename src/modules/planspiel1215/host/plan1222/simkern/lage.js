// ============================================================
//  PLANSPIEL · PLAN 1222 · SIMKERN — LA SEMAINE TELLE QU'ELLE EST : chaque Schicht jugée SANS chercher de remplaçant (PUR).
//  Le juge est celui de la V2 (szenario/gesamt.js `gesamtPruefen` : personnel, véhicule, lit, matériel sur un seul calendrier) ;
//  la recherche du personnel est coupée (grenzeKnoten 0) : une place que personne ne tient dans le plan est OUVERTE, même si
//  quelqu'un pourrait la prendre — le prendre, c'est une option, pas l'état.
//  Une équipe est indivisible (sauf `teilbar`) : une place ouverte coupe toutes ses heures. Une heure est coupée à UN maillon,
//  le premier (GLIED_VON). Tout est compté en minutes entières : gefordert === gedeckt + offen, toujours.
// ============================================================
import { gesamtPruefen } from "../../../../v2/szenario/gesamt.js";
import { stundenText, ueberlappt } from "../../../../v2/kern/zeit.js";
import { arbzgArbeitsMinuten } from "../../../../../lib/pauseRegel.js";
import { sperreIn } from "../../../../v2/ressourcen/sperreIn1223.js";
import { GLIED_VON } from "./_vertrag.js";
import { liste } from "./lesen.js";
import { funktionName } from "./ereignisse.js";

/** Les minutes de travail d'une place : sans la Pause, comme la chaîne de la semaine (8 Std. de Schicht = 7,5 Std.). */
export const nettoMinuten = (segment) => arbzgArbeitsMinuten(segment.bis - segment.von);
// zwei Schichten zur selben Zeit, ein freies Auto : es gehört der, die fahren kann, nicht der ohne Team oder deren eigenes Auto steht (25.12.2026, beweis-wirkung.mjs)
const kannFahren = (F, b) => { const eigen = wagenVon({ fahrzeug: F }, b, new Set(liste(b.personIds))); return liste(b.personIds).length >= b.personen && liste(b.fahrer).some((f) => f && f.fuehrerschein !== "ungueltig") && !(eigen.length && eigen.every((id) => fahrzeugAus(F, id, b.segment))) ? 1 : 0; };
const zuerstWerFaehrt = (x) => { const r = new Map(x.bedarfe.map((b) => [b, kannFahren(x, b)])); return { ...x, bedarfe: [...x.bedarfe].sort((a, b) => r.get(b) - r.get(a)) }; };
const ohneSuche = (domaene, x, f) => f(domaene === "personal" ? { ...x, grenzeKnoten: 0, schnell: true } : domaene === "fahrzeug" ? zuerstWerFaehrt(x) : x);
export const plaetzeVon = (e) => liste(e.posten).reduce((n, p) => n + Math.max(0, Math.trunc(Number(p && p.anzahl)) || 0), 0);
const NACHWEIS_NEIN = new Set(["FUNKTION_FEHLT", "SCHEIN_ABGELAUFEN", "DOSSIER_GESPERRT"]);
const NACHWEIS_OFFEN = new Set(["SCHEIN_NICHT_GELESEN", "NACHWEIS_OFFEN", "NACHWEIS_ABGELAUFEN_OFFEN", "NACHWEIS_FEHLT_OFFEN"]);
const DOM = { fahrzeug: { bedingung: "fahrzeug", text: "Fahrzeug oder Fahrer fehlt" }, bett: { bedingung: "unterkunft", text: "Ein Bett fehlt" }, material: { bedingung: "material", text: "Material fehlt" } };

/** Ce véhicule est-il hors service pendant ce temps ? (atelier, arrêté, TÜV, sorti de la liste ou panne jouée) */
export function fahrzeugAus(F, id, segment) {
  const f = liste(F.fahrzeuge).find((x) => x.id === id);
  return !f || ["werkstatt", "stillgelegt"].includes((f.eigenschaften || {}).status) || !!sperreIn(f.eigenschaften, segment) || liste(F.belegt).some((b) => b.rolle === "ausfall" && b.ressourceId === id && ueberlappt(b.segment, segment));
}
/** Les véhicules que l'équipe tient pendant sa Schicht. */
export const wagenVon = (welt, e, team) => [...new Set(liste(welt.fahrzeug && welt.fahrzeug.belegt).filter((b) => b.rolle !== "ausfall" && b.personId && team.has(b.personId) && ueberlappt(b.segment, e.segment)).map((b) => b.ressourceId))];

/**
 * @param geplant Map(engagementId → [{ ressourceId, rolle }]) : les places que le plan DE DÉPART tenait (jamais planifié, ou personne perdue ?)
 * → Map(engagementId → { id, baustelle, segment, minuten, zustand, minutenOffen, glied, gruende[], personen[], bed: { [bedingung]: "gut"|"achtung"|"rot" } })
 */
export function schichtenLesen(welt, { geplant = new Map() } = {}) {
  const r = gesamtPruefen(welt, { teil: ohneSuche });
  const e0 = new Map(liste(welt.engagements).map((e) => [e.engagementId, e]));
  const out = new Map();
  for (const j of r.jeEngagement) {
    const e = e0.get(j.engagementId), dauer = nettoMinuten(e.segment), minuten = plaetzeVon(e) * dauer;
    const posten = j.domaene.personal ? j.domaene.personal.detail.teams.flatMap((t) => t.posten) : [];
    const leer = posten.filter((p) => !p.ressourceId);
    const gruende = [], glieder = [];
    const bed = { person_regel: "gut" };
    const nachweis = (p, id) => (((p.kandidat ? p.kandidat(id) : p.kandidaten.find((k) => k.ressourceId === id)) || {}).gruende || []);
    if (posten.some((p) => p.ressourceId && nachweis(p, p.ressourceId).some((g) => NACHWEIS_OFFEN.has(g)))) bed.person_regel = "achtung";
    const da = new Set(posten.filter((p) => p.ressourceId).map((p) => `${p.ressourceId}|${p.funktion}`));
    const rest = (geplant.get(j.engagementId) || []).filter((z) => !da.has(`${z.ressourceId}|${z.rolle}`));
    const jeFn = new Map(); for (const p of leer) jeFn.set(p.funktion, [...(jeFn.get(p.funktion) || []), p]);
    for (const [f, l] of jeFn) {
      const n = l.length, frueher = rest.filter((z) => z.rolle === f).slice(0, n);
      const ohneWer = frueher.filter((z) => nachweis(l[0], z.ressourceId).some((g) => NACHWEIS_NEIN.has(g))).map((z) => z.ressourceId), ohneSchein = ohneWer.length;
      if (ohneSchein) { glieder.push(GLIED_VON.person); bed.person_regel = "rot"; gruende.push({ code: "NACHWEIS_FEHLT", text: `${ohneSchein} × ${funktionName(f)}: Nachweis gilt nicht`, bedingung: "person_regel", personen: ohneWer }); }
      const verloren = frueher.length - ohneSchein, nie = n - frueher.length;
      if (verloren) { glieder.push(GLIED_VON.person); gruende.push({ code: "PERSON_FEHLT", text: `${verloren} × ${funktionName(f)} fällt aus`, bedingung: null }); }
      if (nie) { glieder.push(GLIED_VON.posten); gruende.push({ code: "POSTEN_OFFEN", text: `${nie} × ${funktionName(f)} nicht besetzt`, bedingung: null }); }
    }
    for (const [d, m] of Object.entries(DOM)) {
      const v = j.domaene[d];
      if (v) bed[m.bedingung] = { bereit: "gut", zu_bestaetigen: "achtung", nicht_moeglich: "rot" }[v.zustand] || null;
      if (v && v.zustand === "nicht_moeglich") { glieder.push(GLIED_VON.ressource); gruende.push({ code: `${d.toUpperCase()}_FEHLT`, text: m.text, bedingung: m.bedingung }); }
    }
    // comme pour les personnes : le véhicule que l'équipe tient est hors service → la Schicht n'en a pas, même si un autre est libre (le prendre est une option)
    if (e.fahrzeug && welt.fahrzeug && Array.isArray(welt.fahrzeug.fahrzeuge) && !gruende.some((g) => g.bedingung === "fahrzeug")) {
      const w = wagenVon(welt, e, new Set(posten.map((p) => p.ressourceId).filter(Boolean))).filter((id) => { const f = welt.fahrzeug.fahrzeuge.find((x) => x.id === id), n = f && f.eigenschaften && f.eigenschaften.sitze; return n == null || !(Number(n) < plaetzeVon(e)); });   // une auto trop petite ne portait déjà pas l'équipe
      if (w.length && w.every((id) => fahrzeugAus(welt.fahrzeug, id, e.segment))) { glieder.push(GLIED_VON.ressource); bed.fahrzeug = "rot"; gruende.push({ code: "FAHRZEUG_WEG", text: "Das Fahrzeug des Teams fällt aus", bedingung: "fahrzeug" }); }
    }
    const offen = glieder.length > 0;
    const minutenOffen = !offen ? 0 : e.teilbar === true && glieder.every((g) => g < GLIED_VON.ressource) ? leer.length * dauer : minuten;
    const reserve = Object.values(j.domaene).some((v) => v && v.zustand !== "bereit");
    // ce qui reste à confirmer, en mots : « zu bestätigen » sans dire quoi n'aide personne
    const klaeren = offen ? [] : Object.values(j.domaene).filter((v) => v && v.zustand !== "bereit").flatMap((v) => liste(v.gruende)).filter((g) => /NICHT_GELESEN|UNSICHER|OFFEN/.test(g.code)).map((g) => (g.code === "QUELLE_NICHT_GELESEN" ? `${g.quelle} nicht gelesen` : String(g.text).replace(/\.$/, "")));
    out.set(j.engagementId, { id: j.engagementId, baustelle: e.baustelle || "", segment: { ...e.segment }, minuten, minutenOffen, glied: offen ? Math.min(...glieder) : null,
      zustand: offen ? "offen" : reserve ? "zu_bestaetigen" : "gedeckt", gruende, klaeren, bed, personen: [...new Set(posten.map((p) => p.ressourceId).filter(Boolean))] });
  }
  return out;
}

/** Une Schicht que la perturbation coupe à un maillon, en plus du juge (véhicule de l'équipe perdu, LN refusé…). La première coupure compte. */
export function schneiden(s, { glied, grund, minuten = null }) {
  const offen = s.minutenOffen > 0 || s.zustand === "offen";
  return { ...s, zustand: "offen", minutenOffen: Math.max(s.minutenOffen, minuten == null ? s.minuten : minuten), glied: offen && s.glied != null ? Math.min(s.glied, glied) : glied,
    gruende: s.gruende.some((g) => g.code === grund.code) ? s.gruende : [...s.gruende, grund], bed: grund.bedingung ? { ...s.bed, [grund.bedingung]: "rot" } : s.bed };
}

/** Les sommes d'une liste de Schichten. */
export function lageVon(schichten) {
  const l = [...schichten];
  const gefordert = l.reduce((n, s) => n + s.minuten, 0), offen = l.reduce((n, s) => n + s.minutenOffen, 0);
  const reserve = l.reduce((n, s) => n + (s.zustand === "zu_bestaetigen" ? s.minuten - s.minutenOffen : 0), 0);
  return { minutenGefordert: gefordert, minutenGedeckt: gefordert - offen, minutenOffen: offen, minutenZuBestaetigen: reserve,
    stunden: { gefordert: stundenText(gefordert), gedeckt: stundenText(gefordert - offen), offen: stundenText(offen) },
    schichten: l.length, schichtenOffen: l.filter((s) => s.zustand === "offen").length };
}
