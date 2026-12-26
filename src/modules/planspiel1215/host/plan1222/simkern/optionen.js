// ============================================================
//  PLANSPIEL · PLAN 1222 · SIMKERN — LES OPTIONS : celles du moteur OPTIMUM, rejouées sur la copie et traduites en actions (PUR).
//  Aucun choix n'est fait ici : optimum/kombination.js cherche (Ersatz + Fahrt + Unterkunft + Fahrzeug ensemble). Ici : l'état
//  après chaque option (le même juge que « avant » et « après »), les effets croisés avec leur profil, et les AKTIONEN de la main
//  (hand/_vertrag.js). Ce que la main ne sait pas faire est dit dans `handarbeit`, jamais caché.
// ============================================================
import { segmentWort } from "./worte.js";
import { ART } from "../hand/_vertrag.js";
import { wocheEntpacken } from "../../../../v2/ziel/lesen/wocheEntpacken.js";
import { zellePerson } from "../../../../v2/personal/lesen/wocheLesen.js";
import { normFunktion } from "../../../../../lib/funktionen.js";
import { liste, txt, plusTage } from "./lesen.js";
import { funktionName } from "./ereignisse.js";

const EFFEKT_PROFIL = { UNTERKUNFT_SUCHEN: "unterkunft", UNTERKUNFT_BELEGEN: "unterkunft", FAHRZEUG_UEBERGABE: "fuhrpark", FAHRZEUG_NEU: "fuhrpark", WEITE_ANREISE: "fahrgemeinschaft",
  WOCHE_VOLL: "einsatzleiter", UMPLANUNG: "einsatzleiter", SPAETER_BEGINN: "einsatzleiter", FEHLT_ANDERSWO: "einsatzleiter", LV_HUELLE: "projektmanager" };

/** La case du Wochenplan d'une personne dans une Schicht : { weekTag, block, tag, pi } | null. */
export function zelleFinden(stand, schichtId, personId, rolle = null) {
  const [weekTag, bi, d] = String(schichtId).split("|"), block = Number(bi), tag = Number(d);
  const roh = liste(stand && stand.weeks).find((w) => w && w.tag === weekTag), w = roh ? wocheEntpacken(roh) : null;
  const pers = liste(w && w.blocks[block] && w.blocks[block].pers);
  const treffer = pers.map((p, pi) => ({ pi, z: p && p.perDay && p.perDay[tag] })).filter(({ z }) => z && (zellePerson(z).maId === personId || (personId.startsWith("name:") && zellePerson(z).name.toLowerCase() === personId.slice(5))));
  const t = (rolle && treffer.find(({ z }) => normFunktion(z.funktion) === rolle)) || treffer[0];
  return t ? { weekTag, block, tag, pi: t.pi, name: zellePerson(t.z).name } : null;
}

const LN_DA = new Set(["hochgeladen", "digital", "geprueft", "whatsapp", "excel", "akzeptiert", "unterschrieben", "abgeleitet"]);
/** Ce qui suit la personne qui part : son volant, sa place de passager, le LN déjà déposé pour l'ancienne équipe. Un geste de la main
 *  quand elle en a un, sinon dit : sans cela, tout paraît réglé alors que l'absent conduit toujours. */
function folgen(o, { verloren, gruppen, ln, name, tun, selbst }) {
  const wahl = new Map(o.wahl.filter((y) => y.zustand !== "nicht_moeglich").map((x) => [x.engagementId, x])), wer = verloren.filter((z) => wahl.has(z.engagementId));
  for (const g of liste(gruppen)) {
    const x = liste(g.engagementIds).map((id) => wahl.get(id)).find(Boolean), weg = new Set(wer.filter((z) => liste(g.engagementIds).includes(z.engagementId)).map((z) => String(z.ressourceId)));
    if (!x || !weg.size) continue;
    const wo = `„${x.baustelle}“, ${segmentWort(x.segment)}`;
    if (weg.has(String(g.fahrerId))) {
      const neu = x.fahrzeug && x.fahrzeug.fahrerId && !weg.has(String(x.fahrzeug.fahrerId)) ? String(x.fahrzeug.fahrerId) : null;
      if (neu && g.gemeinschaftId && name(neu)) tun({ art: ART.fahrer, objekt: { typ: "fahrt", id: g.gemeinschaftId }, werte: { fahrtId: g.gemeinschaftId, fahrerId: neu, fahrerName: name(neu), grund: "Der bisherige Fahrer fällt aus." } });
      else selbst(neu ? `Den neuen Fahrer in der Fahrt eintragen: ${wo}.` : `Einen neuen Fahrer für die Fahrt bestimmen: ${wo}.`, "fahrgemeinschaft");
    }
    for (const id of liste(g.mitfahrerIds).map(String).filter((m) => weg.has(m))) {
      if (!g.gemeinschaftId && name(id)) tun({ art: ART.aussteigen, objekt: { typ: "fahrt", id: g.id }, werte: { fahrtId: g.id, maId: id, name: name(id) } });
      else selbst(`Die ausgefallene Person aus der Fahrgemeinschaft nehmen: ${wo}.`, "fahrgemeinschaft");
    }
  }
  for (const id of new Set(wer.map((z) => z.engagementId))) if (liste(ln).some((l) => l && LN_DA.has(txt(l.stand)) && liste(l.schichtIds).map(String).includes(id))) {
    const x = wahl.get(id); selbst(`Der Leistungsnachweis für „${x.baustelle}“, ${segmentWort(x.segment)}, liegt schon vor und passt nicht mehr zur Besetzung: neu anfordern.`, "lnb");
  }
}

/** Une option d'OPTIMUM → { schritte, aktionen, handarbeit, effekte }. `verloren` : [{ engagementId, ressourceId, rolle }] retirés par l'événement. */
export function optionLesen(o, { stand, namen, verloren, abwesend, gruppen = null, ln = null }) {
  const schritte = [], aktionen = [], handarbeit = [], wochen = new Set();
  const name = (id) => namen.get(String(id)) || (String(id).startsWith("name:") ? String(id).slice(5) : "");
  const tun = (a) => aktionen.push({ id: `a${aktionen.length + 1}`, ...a });
  const selbst = (text, profil) => { if (!handarbeit.some((x) => x.text === text)) handarbeit.push({ text, profil }); };
  for (const x of o.wahl.filter((y) => y.zustand !== "nicht_moeglich")) {
    const wo = `„${x.baustelle}“, ${segmentWort(x.segment)}`;
    const offen = verloren.filter((z) => z.engagementId === x.engagementId);
    const gesehen = new Set();
    for (const b of x.besetzung.filter((y) => y.neu)) {
      const offenB = b.gruende.filter((g) => g.code === "ZULAESSIG" && !b.sicher).map((g) => g.text.replace(/^.*noch zu bestätigen: /, ""));
      const i = offen.findIndex((z) => z.rolle === b.funktion), alt = i >= 0 ? offen.splice(i, 1)[0] : null;
      if (b.zweitfunktion || gesehen.has(b.personId)) continue;    // la même personne, sa deuxième fonction : une seule case du plan
      gesehen.add(b.personId);
      schritte.push({ schichtId: x.engagementId, personId: b.personId, text: `${funktionName(b.funktion)} auf ${wo}`, zuBestaetigen: offenB });
      const z = alt ? zelleFinden(stand, x.engagementId, alt.ressourceId, b.funktion) : null;
      if (String(b.personId).startsWith("spiel:")) selbst("Die neue Person zuerst anlegen: Vertrag, Akte, Unterweisung.", "verwaltung");
      else if (z && name(b.personId) && z.name && !abwesend.has(String(alt.ressourceId))) {
        // la main n'accepte un Ersatz que pour une absence ; ici la personne est là, mais elle ne peut plus tenir cette place
        selbst(`Im Wochenplan austauschen: ${funktionName(b.funktion)} auf ${wo}.`, "einsatzleiter");
      } else if (z && name(b.personId) && z.name) {
        const { weekTag, block, tag, pi } = z;
        tun({ art: ART.ersatz, objekt: { typ: "schicht", id: x.engagementId, name: x.baustelle }, werte: { weekTag, block, tag, pi, abwesender: z.name, ersatz: name(b.personId), ...(String(b.personId).startsWith("name:") ? {} : { ersatzMaId: String(b.personId) }) }, basis: { abwesender: z.name } });
        wochen.add(weekTag);
      } else selbst(`Im Wochenplan eintragen: ${funktionName(b.funktion)} auf ${wo}.`, "einsatzleiter");
      if (b.fahrt && b.fahrt.art === "fahrgemeinschaft" && b.fahrt.gruppeId && name(b.personId)) {
        const g = liste(gruppen).find((y) => y.id === b.fahrt.gruppeId);
        if (g && g.gemeinschaftId) selbst(`In die Fahrgemeinschaft aufnehmen: ${wo}.`, "fahrgemeinschaft");   // la main ne fait monter que dans un trajet simple
        else tun({ art: ART.mitfahren, objekt: { typ: "fahrt", id: b.fahrt.gruppeId }, werte: { fahrtId: b.fahrt.gruppeId, maId: String(b.personId), name: name(b.personId) } });
      }
    }
    for (const b of x.besetzung.filter((y) => !y.zweitfunktion && y.unterkunft)) {
      const u = b.unterkunft;
      if (u.art === "frei" && u.hausId && name(b.personId)) {
        schritte.push({ schichtId: x.engagementId, personId: b.personId, hausId: u.hausId, text: `Bett für ${wo}`, zuBestaetigen: [] });
        const von = [...u.naechte].sort()[0], bis = plusTage([...u.naechte].sort().at(-1), 1);
        const da = aktionen.find((a) => a.art === ART.belegen && a.werte.unterkunftId === u.hausId && a.werte.maId === String(b.personId) && a.werte.bis >= von && a.werte.von <= bis);
        if (da) { da.werte.von = da.werte.von < von ? da.werte.von : von; da.werte.bis = da.werte.bis > bis ? da.werte.bis : bis; }   // des nuits qui se suivent : un seul séjour
        else tun({ art: ART.belegen, objekt: { typ: "unterkunft", id: u.hausId }, werte: { unterkunftId: u.hausId, maId: String(b.personId), name: name(b.personId), von, bis } });
      }
      if (u.art === "suchen") schritte.push({ schichtId: x.engagementId, personId: b.personId, text: `Bett suchen für ${wo}`, zuBestaetigen: ["noch kein Bett gefunden"] });
      if (u.art === "suchen") selbst(`Unterkunft suchen für ${wo}.`, "unterkunft");
    }
    const f = x.fahrzeug;
    if (f && f.fahrzeugId && f.art !== "bleibt") {
      schritte.push({ schichtId: x.engagementId, fahrzeugId: f.fahrzeugId, ...(f.fahrerId ? { personId: f.fahrerId } : {}), text: `Fahrzeug für ${wo}`, zuBestaetigen: f.sicher ? [] : [f.text.replace(/^.*noch zu bestätigen: /, "")] });
      if (f.fahrerId && name(f.fahrerId)) { if (!aktionen.some((a) => a.art === ART.fahrzeug && a.werte.fahrzeugId === f.fahrzeugId && a.werte.mitarbeiterId === String(f.fahrerId))) tun({ art: ART.fahrzeug, objekt: { typ: "fahrzeug", id: f.fahrzeugId }, werte: { fahrzeugId: f.fahrzeugId, mitarbeiterId: String(f.fahrerId), mitarbeiterName: name(f.fahrerId) } }); }
      else selbst(`Fahrer bestimmen und Fahrzeug übergeben für ${wo}.`, "fuhrpark");
    }
  }
  folgen(o, { verloren, gruppen, ln, name, tun, selbst });
  for (const weekTag of wochen) tun({ art: ART.planSenden, objekt: { typ: "woche", id: weekTag }, werte: { weekTag } });
  if (aktionen.some((a) => a.art === ART.ersatz)) handarbeit.unshift({ text: "Zuerst die Abwesenheit eintragen. Sonst nimmt die App den Ersatz nicht an.", profil: "verwaltung" });
  const effekte = o.nebenwirkungen.map((n) => ({ art: n.art, text: `${n.text}.`.replace(/\.\.$/, "."), minuten: n.minuten == null ? null : n.minuten, schichtIds: liste(n.engagementIds), profil: EFFEKT_PROFIL[n.art] || "einsatzleiter" }));
  return { schritte, aktionen, handarbeit, effekte };
}

/** Les heures qui pendent à un maillon (LN refusé, confirmation manquante) : ce qui les rattrape. */
export function nacharbeit(haengt, { stand }) {
  const schritte = [], aktionen = [], handarbeit = [];
  const TEXT = { 1: ["Den Auftrag klären", "projektmanager"], 2: ["Den offenen Platz besetzen", "einsatzleiter"], 3: ["Die Bestätigung einholen", "einsatzleiter"], 4: ["Die Ursache vor Ort klären", "einsatzleiter"], 5: ["Den Leistungsnachweis korrigieren und neu anfordern", "lnb"], 7: ["Die Rechnung nachholen", "projektmanager"] };
  for (const { ereignis, engagementIds, glied, bedingung } of haengt) {
    const [t, p] = TEXT[glied] || TEXT[4];
    schritte.push(...engagementIds.map((schichtId) => ({ schichtId, text: t, zuBestaetigen: ["bis das Ergebnis da ist"] })));
    if (glied === 5) {
      for (const k of new Set(engagementIds.map((id) => id.split("|").slice(0, 2).join("|")))) {
        const [weekTag, block] = k.split("|");
        if (liste(stand.weeks).some((w) => w && w.tag === weekTag)) aktionen.push({ art: ART.lnAnfordern, objekt: { typ: "ln", id: k, name: txt(ereignis.baustelle) }, werte: { weekTag, block: Number(block) } });
      }
      handarbeit.push({ text: "Vorher den Grund der Ablehnung beheben.", profil: "lnb" });
    } else handarbeit.push({ text: `${t}.`, profil: ereignis.profil || (bedingung ? p : p) });
  }
  return { schritte, aktionen, handarbeit };
}

/** Le titre d'une option : ce qui bougerait, en mots. Un Vorschlag n'a pas encore eu lieu (le Chef, 26.12) ; après le Ja, planspielFassung/vorschlagWort.js#alsGetan. */
export function optionTitel(o) {
  const x = o ? o.wahl.filter((w) => w.zustand !== "nicht_moeglich") : [];
  const n = new Set(x.flatMap((w) => w.besetzung.filter((b) => b.neu).map((b) => b.personId))).size;
  // les véhicules distincts, comme les personnes ; sur plusieurs Schichten, c’est dit : « 2 Fahrzeuge wechseln (in 10 Schichten) »
  const fzIn = x.filter((w) => w.fahrzeug && ["neu", "uebergabe"].includes(w.fahrzeug.art)), fz = new Set(fzIn.map((w) => String(w.fahrzeug.fahrzeugId))).size, mehr = fzIn.length > fz ? ` (in ${fzIn.length} Schichten)` : "";
  const bett = new Set(x.flatMap((w) => w.besetzung.filter((b) => b.unterkunft && ["frei", "suchen"].includes(b.unterkunft.art)).map((b) => b.personId))).size;
  const t = [n ? (n === 1 ? "1 Person könnte einspringen" : `${n} Personen könnten einspringen`) : "", fz ? (fz === 1 ? `1 Fahrzeug würde wechseln${mehr}` : `${fz} Fahrzeuge würden wechseln${mehr}`) : "", bett ? (bett === 1 ? "1 Bett nötig" : `${bett} Betten nötig`) : ""].filter(Boolean);
  return t.join(", ") || "Nacharbeiten";
}
