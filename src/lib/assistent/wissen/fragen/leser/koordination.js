// JOSAN · Fragen des Katalogs : KOORDINATION (koo-f1 … koo-f6). Les calculs sont ceux des écrans Aufgaben, Überwachung, Ziele (koordination/logic.js, todo/logic.js)
// et de la file des décisions (lib/entscheidungen.js). « Zu viele » n'a pas de seuil dans la maison : la réponse range, elle ne juge pas.
import { BETRIEB } from "./betrieb1224.js";
import { meinArbeitstag, istUeberfaellig, massgeblicheFrist, todosSortiert, ueberwachung, zieleDerPeriode, zielFortschritt, zielStatusInfo, zielAdresseLabel } from "../../../../../modules/koordination/logic.js";
import { meineTodos, istOffeneAufgabe } from "../../../../../modules/todo/logic.js";
import { entscheidungenFuer, fileUnterwegs, regelnVerdeckt } from "../../../../entscheidungen.js";
import { ansichtenVon, DROLE_LABEL } from "../../../../roles.js";
import { satz, zahlWort, datum, txt, liste, lebt, plusTage, wocheWort, tagVon, nichtGelesen, zeitraum, sehenKann, siehtNicht } from "../werkzeug.js";
import { BUERO_PROFILE } from "../../szenario.js";
import { gleicherName } from "../../../../format.js";
import { CHAT_ABTEILUNGEN } from "../../../../../modules/chat/logic.js";

/** Les mots d'une Abteilung dans la question, en plus de son nom (six langues, seulement ce qui ne se confond pas). */
const WORTE = { einsatzleitung: "einsatzleit|planung|dispo", lohn: "lohn|payroll|paie|bordro|place|salariz", kraftstoff: "kraftstoff|tank|carburant|fuel|yakit|paliw|combustibil", material: "material|materiel|malzeme", fuhrpark: "fuhrpark|fahrzeug|flotte|fleet|parc auto", verwaltung: "verwaltung|personal|administration", ln: "ln|leistungsnachweis", unterkunft: "unterkunft|hotel|logement|konaklama|nocleg|cazare", fahrgemeinschaft: "fahrgemeinschaft|covoiturage|carpool", chefin: "geschaftsfuhr|chef|direction|yonetim|kierownictw" };
/** L'Abteilung nommée dans la question → { id, label, rollen } ou null. La liste est celle du chat (chat/logic.js). */
export function abteilungIn(text) {
  const t = txt(text).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ı/g, "i").replace(/ł/g, "l");
  return (t && CHAT_ABTEILUNGEN.find((a) => new RegExp(a.id === "ln" ? "\\bln\\b|leistungsnachweis" : `\\b(${WORTE[a.id] || a.id})`).test(t))) || null;
}
const ALLE = { view: "todosall" };
const rolleWort = (r) => DROLE_LABEL[txt(r)] || "ohne Abteilung";
const traeger = (t) => [txt(t.besitzerName), txt(t.besitzerRolle) ? rolleWort(t.besitzerRolle) : ""].filter(Boolean).join(", ") || "ohne Zuständige";
const fristWort = (x, t) => { const f = massgeblicheFrist(t); return !f ? "ohne Frist" : istUeberfaellig(t, x.jetzt) ? `überfällig seit ${datum(tagVon(f))}` : `Frist ${datum(tagVon(f))}`; };
const istVon = (x, t) => !x.f.person || (txt(t.besitzerName) ? gleicherName(t.besitzerName, x.f.person) : x.leute.some((m) => txt(m.id) === txt(t.besitzerId) && gleicherName(m.name, x.f.person)));
const offene = (x) => todosSortiert(liste(x.q.kooListe.todos).filter((t) => lebt(t) && istOffeneAufgabe(t) && istVon(x, t)));
/** Wer den Schirm « Alle Aufgaben » nicht hat, liest seine eigenen (dieselbe Auswahl wie « Meine Aufgaben »), nie die der anderen. */
const nurMeine = (x) => { try { return !(ansichtenVon(x.drole) || []).includes("todosall"); } catch { return true; } };
const wer = (x) => (x.f.person ? ` für ${x.f.person}` : "");

export const KOORDINATION = {
  "koo-f1": {
    titel: "Heute meins", quelle: "Koordination (Aufgaben)", braucht: ["kooListe"],
    leser(x) {
      const ziel = { view: "todos" }, z = zeitraum(x.f, "tag");
      const T = meinArbeitstag(meineTodos(x.q.kooListe.todos.filter(lebt), { rolle: x.drole, id: x.kontext.kontoId }), x.jetzt);
      const zeile = (t) => ({ text: `${txt(t.titel) || "Aufgabe ohne Titel"} (${fristWort(x, t)})`, ziel, aufgabe: txt(t.titel) });
      if (x.f.zeit.genannt && z.von !== x.heute) {
        const l = [...T.ueberfaellig, ...T.heute, ...T.spaeter].filter((t) => { const f = tagVon(massgeblicheFrist(t)); return f >= z.von && f <= z.bis; });
        return satz(l.length ? `${z.wort}: ${zahlWort(l.length, "Aufgabe von dir ist", "Aufgaben von dir sind")} fällig.` : `${z.wort}: Keine Aufgabe von dir ist fällig.`, l.map(zeile), { ziel });
      }
      const jetzt = [...T.ueberfaellig, ...T.heute], rest = T.spaeter.length + T.ohneFrist.length;
      const dazu = rest ? `Dazu ${zahlWort(rest, "Aufgabe", "Aufgaben")} später oder ohne Frist.` : undefined;
      if (!jetzt.length) return satz("Heute ist keine Aufgabe für dich fällig.", [...T.ohneFrist, ...T.spaeter].map(zeile), { ziel, grenze: dazu });
      return satz(`Heute ${jetzt.length === 1 ? "ist" : "sind"} ${zahlWort(jetzt.length, "Aufgabe", "Aufgaben")} für dich dran${T.ueberfaellig.length ? `, davon ${T.ueberfaellig.length} überfällig` : ""}.`, jetzt.map(zeile), { ziel, grenze: dazu });
    },
  },
  "koo-f2": {
    titel: "Wartet auf eine andere Abteilung", quelle: "Koordination (Aufgaben)", braucht: ["kooListe"],
    leser(x) {
      const ab = abteilungIn(x.f.text), l = offene(x).filter((t) => txt(t.besitzerRolle) && (ab ? ab.rollen.includes(t.besitzerRolle) : t.besitzerRolle !== x.drole));
      const wort = ab ? ` auf ${ab.label}` : " auf eine andere Abteilung";
      if (!l.length) return satz(`Keine offene Aufgabe wartet${wort}.`, [], { ziel: ALLE });
      return satz(`${zahlWort(l.length, "Aufgabe wartet", "Aufgaben warten")}${wort}.`, l.map((t) => ({ text: `${rolleWort(t.besitzerRolle)}: ${txt(t.titel) || "Aufgabe ohne Titel"} (${fristWort(x, t)})`, ziel: ALLE })), { ziel: ALLE });
    },
  },
  "koo-f3": {
    titel: "Überfällig", quelle: "Koordination (Aufgaben)", braucht: ["kooListe"], ansicht: ["todosall", "todos"],
    leser(x) {
      if (/\bich\b.*\bverteilt\b/iu.test(x.f.roh || x.f.text)) return BETRIEB["koo-f20"].leser(x);   // SMART-1 26.12 : « die ich verteilt habe » sind die der anderen
      if (nurMeine(x)) {
        const ziel = { view: "todos" }, T = meinArbeitstag(meineTodos(x.q.kooListe.todos.filter(lebt), { rolle: x.drole, id: x.kontext.kontoId }), x.jetzt), l = T.ueberfaellig, ohne = T.ohneFrist.length;
        const grenze = [ohne ? `${zahlWort(ohne, "offene Aufgabe hat", "offene Aufgaben haben")} keine Frist und ${ohne === 1 ? "kann" : "können"} nicht überfällig sein.` : "", "Das sind nur deine Aufgaben. Die der anderen siehst du nicht."].filter(Boolean).join(" ");
        return satz(l.length ? `${zahlWort(l.length, "Aufgabe von dir ist", "Aufgaben von dir sind")} überfällig.` : "Keine Aufgabe von dir ist überfällig.", l.map((t) => ({ text: `${txt(t.titel) || "Aufgabe ohne Titel"}: seit ${datum(tagVon(massgeblicheFrist(t)))}`, ziel, aufgabe: txt(t.titel) })), { ziel, grenze });
      }
      const ab = abteilungIn(x.f.text), alle = offene(x).filter((t) => !ab || ab.rollen.includes(t.besitzerRolle)), l = alle.filter((t) => istUeberfaellig(t, x.jetzt)), ohne = alle.filter((t) => !massgeblicheFrist(t)).length;
      const grenze = ohne ? `${zahlWort(ohne, "offene Aufgabe hat", "offene Aufgaben haben")} keine Frist und ${ohne === 1 ? "kann" : "können"} nicht überfällig sein.` : undefined, ort = ab ? ` bei ${ab.label}` : wer(x);
      if (!l.length) return satz(`Keine Aufgabe ist überfällig${ort}.`, [], { ziel: ALLE, grenze });
      return satz(`${zahlWort(l.length, "Aufgabe ist", "Aufgaben sind")} überfällig${ort}.`, l.map((t) => ({ text: `${txt(t.titel) || "Aufgabe ohne Titel"}: ${traeger(t)}, seit ${datum(tagVon(massgeblicheFrist(t)))}`, ziel: ALLE, aufgabe: txt(t.titel) })), { ziel: ALLE, grenze });
    },
  },
  "koo-f4": {
    titel: "Wartet auf die Geschäftsführung", quelle: "Entscheidungsliste, soweit auf diesem Gerät gemessen", braucht: ["file"], gern: ["gfWartet"], gernNur: { gfWartet: ["teamleiter", "chefin", "master", "qm"] }, ansichtFrei: ["teamleiter"],   // Chef 24.12., 18:44, Recht 8
    leser(x) {
      // RECHT 8 : der Teamleiter hat die Ansicht « Entscheidungen » nicht. Er bekommt die Zahl und die Titel, vom Server begrenzt (nie Lohn, nie Gesundheit, kein Inhalt) ; nicht gelesen : gesagt, keine Null.
      // Z0 24.12 : dieselbe Zahl für jeden, der sie sehen darf. « In meiner Liste » bleibt die eigene Liste.
      const tl = x.drole === "teamleiter", alleGleich = ["chefin", "master", "qm"].includes(x.drole) && Array.isArray(x.q.gfWartet) && /gesch(?:ä|ae)ftsf|chefin|leitung/i.test(txt(x.f.roh));
      if (tl || alleGleich) {
        const g = x.q.gfWartet, zielT = { view: tl ? "koord" : "entscheidungen" }; if (!Array.isArray(g)) return nichtGelesen(this.titel, "Die Liste der Geschäftsführung ist gerade nicht gelesen. Das ist keine Null.", zielT);
        const vor = (z) => /^frist (?:heute|morgen)\b/i.test(z.titel) || /erinnerung$/i.test(z.titel), echt = g.filter((z) => !vor(z)), dazu = g.filter(vor).reduce((s, z) => s + z.anzahl, 0);   // eine Vorwarnung ist der Schatten eines Falls, eine Erinnerung keine Entscheidung : genannt, nicht mitgezählt
        const n = echt.reduce((s, z) => s + z.anzahl, 0), grenzeT = (tl || x.drole === "qm" ? "Du siehst die Zahl und den Titel. Den Inhalt, Lohn und Gesundheit sieht nur die Geschäftsführung." : "Lohn und Gesundheit sind hier nicht mitgezählt.") + (dazu ? ` Dazu kommen ${zahlWort(dazu, "Erinnerung", "Erinnerungen")} an Fristen.` : "");
        if (!n) return satz("Auf die Geschäftsführung wartet gerade keine Entscheidung.", [], { ziel: zielT, grenze: grenzeT });
        return satz(`${zahlWort(n, "Entscheidung wartet", "Entscheidungen warten")} auf die Geschäftsführung.`, echt.map((z) => ({ text: `${z.titel}${z.anzahl > 1 ? ` (${z.anzahl})` : ""}${datum(z.frist) ? `, Frist ${datum(z.frist)}` : ""}`, ziel: zielT })), { ziel: zielT, grenze: grenzeT });
      }
      // Une seule file, un seul nombre : celle de l'écran « Entscheidungen » de ce profil (Entscheidungsfeld, « Alle »), avec qui décide sur chaque ligne.
      const ziel = { view: "entscheidungen" }, L = liste(entscheidungenFuer(x.drole, x.q.file)), alle = L.filter((e) => !e.nichtGemessen), gf = alle.filter((e) => e.besitzer === "chefin"); const chef = x.drole === "chefin" || x.drole === "master";
      const stumm = L.filter((e) => e.nichtGemessen && (chef || e.besitzer === "chefin")).length, l = chef ? [...gf, ...alle.filter((e) => e.besitzer !== "chefin")] : gf, andere = alle.length - gf.length;
      const zeile = (e) => ({ text: `${txt(e.text)}${e.anzahl > 1 ? ` (${e.anzahl})` : ""}${e.baustelle ? `, ${e.baustelle}` : ""}${datum(e.tag) ? `, ${datum(e.tag)}` : ""}${e.schwere === "rot" ? ", kritisch" : ""}${datum(e.frist) && datum(e.frist) !== datum(e.tag) ? `, Frist ${datum(e.frist)}` : ""}${e.besitzer && e.besitzer !== "chefin" ? `, zuständig: ${rolleWort(e.besitzer)}` : ""}${txt(e.ursache) && !/^Gemeldet im gemeinsamen Zustand/.test(txt(e.ursache)) ? `. ${txt(e.ursache).replace(/\s*—\s*/g, ", ").replace(/\.$/, "")}` : ""}`, ziel: e.ziel ? { view: e.ziel, ...(e.anker ? { anker: e.anker } : {}) } : ziel });
      // Gefunden, aber noch nicht in der gemeinsamen Liste : die Zahl ist ein Zwischenstand, eine leere Liste ist keine Null. Derselbe Satz wie im Schirm.
      const weg = fileUnterwegs(x.drole, x.q.file), mehr = weg ? "Weitere Punkte sind gefunden und werden gerade übertragen. Die Zahl ändert sich noch." : "";
      if (!l.length && weg) return nichtGelesen(this.titel, "Punkte sind gefunden und werden gerade übertragen. Frag in einer Minute noch einmal.", ziel);
      if (!l.length && stumm) return nichtGelesen(this.titel, `${zahlWort(stumm, "Prüfung ist", "Prüfungen sind")} auf diesem Gerät noch nicht gemessen. Das ist keine Null.`, ziel);
      // Ce profil ne reçoit pas toutes les décisions de la direction : « nichts » serait un faux zéro.
      const zu = regelnVerdeckt(x.drole, "chefin").length, wer = zu ? sehenKann(BUERO_PROFILE.filter((p) => !regelnVerdeckt(p, "chefin").length), x.drole) : "";
      const bei = andere && !chef ? `In deiner eigenen Liste ${andere === 1 ? "steht 1 Entscheidung" : `stehen ${andere} Entscheidungen`} für andere.` : "", nm = stumm ? `${zahlWort(stumm, "Prüfung ist", "Prüfungen sind")} auf diesem Gerät nicht gemessen.` : "";
      if (!l.length && zu) return siehtNicht("Was auf die Geschäftsführung wartet,", ["In dem Teil, den du siehst, wartet nichts auf sie.", wer, bei, nm].filter(Boolean).join(" "), ziel);
      if (!l.length) return satz("In der Entscheidungsliste wartet nichts auf die Geschäftsführung.", alle.map(zeile), { ziel, grenze: [bei, "Offene Anträge stehen in den Anträgen, nicht in dieser Liste.", nm].filter(Boolean).join(" ") });
      const rot = l.filter((e) => e.schwere === "rot").length;
      return satz(`${weg ? "Bisher: " : ""}${zahlWort(l.length, "Entscheidung wartet", "Entscheidungen warten")} ${chef ? "in deiner Liste" : "auf die Geschäftsführung"}${rot ? `, ${rot === l.length ? (rot === 1 ? "sie ist kritisch" : "alle sind kritisch") : `davon ${rot} kritisch`}` : ""}.`, l.map(zeile),
        { ziel, grenze: [mehr, bei, zu ? `Du siehst nicht alles, was dort wartet. ${wer}` : "", nm].filter(Boolean).join(" ") || undefined });
    },
  },
  "koo-f5": {
    titel: "Aufgaben je Person", quelle: "Koordination (Überwachung der zugewiesenen Aufgaben)", braucht: ["kooListe"],
    leser(x) {
      const ziel = { view: "ueberwachung" }, je = new Map();
      for (const t of ueberwachung(x.q.kooListe.todos.filter(lebt), x.jetzt)) {
        if (!t.offen || !istVon(x, t)) continue; const k = traeger(t), a = je.get(k) || { k, offen: 0, spaet: 0 }; a.offen += 1; if (t.ueberfaellig) a.spaet += 1; je.set(k, a);
      }
      const l = [...je.values()].sort((a, b) => b.spaet - a.spaet || b.offen - a.offen || a.k.localeCompare(b.k)), grenze = "Eine feste Grenze für « zu viele » gibt es nicht. Die Liste beginnt mit den überfälligen Aufgaben.";
      if (!l.length) return satz(`Keine zugewiesene Aufgabe ist offen${wer(x)}.`, [], { ziel });
      const a = x.f.person ? l[0] : [...l].sort((p, q) => (x.f.wenig ? p.offen - q.offen : q.offen - p.offen || q.spaet - p.spaet))[0], spaet = a.spaet ? `, ${a.spaet} überfällig` : "";
      return satz(x.f.person ? `${x.f.person} hat ${zahlWort(a.offen, "offene Aufgabe", "offene Aufgaben")}${spaet}.` : `Am ${x.f.wenig ? "wenigsten" : "meisten"} hat ${a.k}: ${zahlWort(a.offen, "offene Aufgabe", "offene Aufgaben")}${spaet}.`,
        l.map((y) => ({ text: `${y.k}: ${y.offen} offen${y.spaet ? `, ${y.spaet} überfällig` : ""}`, ziel })), { ziel, grenze });
    },
  },
  "koo-f6": {
    titel: "Wochenziele", quelle: "Koordination (Ziele)", braucht: ["kooListe"],
    leser(x) {
      const ziel = { view: "ziele" }, w = x.f.zeit.woche, l = zieleDerPeriode(x.q.kooListe.ziele.filter(lebt), "woche", plusTage(w.montag, 3)), p = zielFortschritt(l);
      if (!l.length) return satz(`${wocheWort(w)}: Es ist kein Wochenziel eingetragen.`, [], { ziel });
      return satz(`${wocheWort(w)}: ${p.erreicht} von ${p.gesamt} Wochenzielen erreicht${p.verfehlt ? `, ${p.verfehlt} verfehlt` : ""}${p.offen ? `, ${p.offen} noch offen` : ""}.`,
        l.map((z) => ({ text: `${txt(z.titel)}: ${zielStatusInfo(z.status).label}${zielAdresseLabel(z) ? ` (${zielAdresseLabel(z)})` : ""}`, ziel })), { ziel });
    },
  },
};
