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

/** Une option d'OPTIMUM → { schritte, aktionen, handarbeit, effekte }. `verloren` : [{ engagementId, ressourceId, rolle }] retirés par l'événement. */
export function optionLesen(o, { stand, namen, verloren, abwesend }) {
  const schritte = [], aktionen = [], handarbeit = [], wochen = new Set();
  const name = (id) => namen.get(String(id)) || (String(id).startsWith("name:") ? String(id).slice(5) : "");
  const tun = (a) => aktionen.push({ id: `a${aktionen.length + 1}`, ...a });
  const selbst = (text, profil) => { if (!handarbeit.some((x) => x.text === text)) handarbeit.push({ text, profil }); };
  // un échange : qui quitte une Schicht non confirmée pour une autre. La Schicht quittée d'abord, sinon la personne serait deux fois au plan ;
  // la main ne connaît pas encore ce geste double, alors un humain le fait, dans cet ordre.
  const gueltig = o.wahl.filter((y) => y.zustand !== "nicht_moeglich"), wechselt = new Set(gueltig.flatMap((y) => liste(y.verlaesst).map(String)));
  for (const x of [...gueltig.filter((y) => y.umgeplant), ...gueltig.filter((y) => !y.umgeplant)]) {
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
      if (x.umgeplant || wechselt.has(String(b.personId))) { selbst(`Im Wochenplan tauschen: ${funktionName(b.funktion)} auf ${wo}${x.umgeplant ? " (noch nicht bestätigt)" : ""}.`, "einsatzleiter"); continue; }
      if (String(b.personId).startsWith("spiel:")) selbst("Die neue Person zuerst anlegen: Vertrag, Akte, Unterweisung.", "verwaltung");
      else if (z && name(b.personId) && z.name && !abwesend.has(String(alt.ressourceId))) {
        // la main n'accepte un Ersatz que pour une absence ; ici la personne est là, mais elle ne peut plus tenir cette place
        selbst(`Im Wochenplan austauschen: ${funktionName(b.funktion)} auf ${wo}.`, "einsatzleiter");
      } else if (z && name(b.personId) && z.name) {
        const { weekTag, block, tag, pi } = z;
        tun({ art: ART.ersatz, objekt: { typ: "schicht", id: x.engagementId, name: x.baustelle }, werte: { weekTag, block, tag, pi, abwesender: z.name, ersatz: name(b.personId), ...(String(b.personId).startsWith("name:") ? {} : { ersatzMaId: String(b.personId) }) }, basis: { abwesender: z.name } });
        wochen.add(weekTag);
      } else selbst(`Im Wochenplan eintragen: ${funktionName(b.funktion)} auf ${wo}.`, "einsatzleiter");
      if (b.fahrt && b.fahrt.art === "fahrgemeinschaft" && b.fahrt.gruppeId && name(b.personId)) tun({ art: ART.mitfahren, objekt: { typ: "fahrt", id: b.fahrt.gruppeId }, werte: { fahrtId: b.fahrt.gruppeId, maId: String(b.personId), name: name(b.personId) } });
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

/** Le titre d'une option : ce qui bouge, en mots. */
export function optionTitel(o) {
  const x = o ? o.wahl.filter((w) => w.zustand !== "nicht_moeglich") : [];
  const n = new Set(x.flatMap((w) => w.besetzung.filter((b) => b.neu).map((b) => b.personId))).size;
  const fz = x.filter((w) => w.fahrzeug && ["neu", "uebergabe"].includes(w.fahrzeug.art)).length;
  const bett = new Set(x.flatMap((w) => w.besetzung.filter((b) => b.unterkunft && ["frei", "suchen"].includes(b.unterkunft.art)).map((b) => b.personId))).size;
  const t = [n ? (n === 1 ? "1 Person springt ein" : `${n} Personen springen ein`) : "", fz ? (fz === 1 ? "1 Fahrzeug wechselt" : `${fz} Fahrzeuge wechseln`) : "", bett ? (bett === 1 ? "1 Bett nötig" : `${bett} Betten nötig`) : ""].filter(Boolean);
  return t.join(", ") || "Nacharbeiten";
}
