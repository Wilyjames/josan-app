// ============================================================
//  C2-PS-INTERIEURS-3 · 22.12.2026 — L'EINSATZLEITUNG dans la forme du contrat (_vertrag.js). PUR. Le savoir est dans einsatzWoche.js (les
//  Schichten, leurs maillons, conditions, causes, délais, gestes) ; ici, seulement OÙ chaque objet se tient : six pièces, dans l'ordre du
//  travail. Une Schicht se tient à la première étape qui n'est pas faite ; une Schicht prouvée est à la sortie.
//  Rien n'est perdu ni compté deux fois : une personne eingeteilt est dessinée dans sa Schicht (stufe null), une personne libre attend
//  dans la pièce Besetzung, les véhicules et les logements sont dans la pièce Bereitstellung.
// ============================================================
import { ficheVon, NG } from "./einsatzWoche.js";

export const FRAGE = "Steht die Woche?";
export const STUFEN = Object.freeze([
  { id: "bedarf", name: "Bedarf", moebel: "tafel", text: "Hier steht, welche Schicht gebraucht wird. Ohne eingeteilte Person geht sie nicht weiter." },
  { id: "besetzung", name: "Besetzung", moebel: "bank", text: "Hier bekommt jede Schicht ihre Personen. Wer frei ist, wartet hier." },
  { id: "bestaetigung", name: "Bestätigung", moebel: "telefon", text: "Hier sagt jede eingeteilte Person zu." },
  { id: "bereitstellung", name: "Bereitstellung", moebel: "hof", text: "Hier stehen Fahrzeug, Fahrt, Unterkunft und Material bereit." },
  { id: "durchfuehrung", name: "Durchführung", moebel: "gleis", text: "Hier wird gearbeitet. Danach wird eingetragen, dass es stattgefunden hat." },
  { id: "nachweis", name: "Nachweis", moebel: "akten", text: "Hier wird jede gearbeitete Stunde belegt. Dann verlässt sie das Haus." },
]);
const STUFE_DES_PUNKTS = { luecke: "bedarf", unbesetzt: "bedarf", unterbesetzt: "besetzung", abwesend: "besetzung", gilt: "besetzung", problem: "besetzung", unbestaetigt: "bestaetigung", tuev: "bereitstellung", werkstatt: "bereitstellung", fahrt: "bereitstellung", material: "bereitstellung", durchfuehrung: "durchfuehrung", ln: "nachweis" };
/** L'étiquette dit la raison en deux mots ; la phrase entière est dans la fiche. */
const KURZ = { abwesend: "Person abwesend", gilt: "Nachweis gilt nicht", material: "Material fehlt", tuev: "Fahrzeug ohne TÜV", werkstatt: "Fahrzeug steht", durchfuehrung: "nicht eingetragen", ln: "Nachweis offen", fahrt: "Fahrt fehlt", projekt: "Projekt unklar" };
const REIHE = STUFEN.map((s) => s.id);

/** La pièce d'une Schicht : la première étape qui l'arrête ; rien ne l'arrête → elle travaille, puis sort. */
export function stufeVon(s) {
  if (s.storniert) return "bedarf";
  const p = s.befunde.map((b) => STUFE_DES_PUNKTS[b.art]).filter(Boolean).sort((a, b) => REIHE.indexOf(a) - REIHE.indexOf(b))[0];
  return p || (s.vergangen ? "nachweis" : "durchfuehrung");
}
const ZUSTAND = { blockiert: "blockiert", offen: "offen", bereit: "ok", ng: "ohne", storniert: "ohne" };
const BED = { ja: "ok", offen: "offen", fehlt: "blockiert", kein: "ohne", ng: "ohne" };

export function einsatzleitungModell(M) {
  if (!M) return null;
  const stufen = STUFEN.map((s) => ({ ...s })), S = new Map(M.schichten.map((s) => [s.id, s]));
  stufen[0].tafel = M.tage.map((t) => ({ kurz: t.kurz, anzahl: t.schichten.length, rot: t.schichten.filter((x) => S.get(x).zustand === "blockiert").length }));
  const obj = (o, art, stufe, x = {}) => {
    const F = ficheVon(M, o.id), b = F.befunde[0] || null, f = Object.fromEntries(F.fragen.map((q) => [q.frage, q.antwort.join(" · ")]));
    return { id: o.id, art, name: o.titel, stufe, zustand: ZUSTAND[F.zustand], grund: b ? b.titel : F.zustand === "storniert" || F.zustand === "ng" ? F.zustandText : null, verantwortlich: b ? b.zustaendig : null,
      frist: b && b.frist ? `${b.frist.slice(8, 10)}.${b.frist.slice(5, 7)}.${b.frist.slice(0, 4)}` : null, stunden: null, unter: F.unter, links: F.links.map((l) => l.id),
      bedingungen: (F.bedingungen || []).map((c) => ({ id: c.key, name: `${c.titel}: ${c.text}`, titel: c.titel, text: c.text, wer: c.profil, zustand: BED[c.zustand], ...(c.ohne != null && { ohne: c.ohne }) })),
      punkte: F.befunde.map((p) => ({ id: p.id, titel: p.titel, ursache: p.ursache, zustaendig: p.zustaendig, frist: p.fristText, stunden: p.stunden === NG ? null : p.stunden, stundenNg: p.stunden === NG && !["tuev", "werkstatt", "auszug", "ueberbelegt", "fahrt", "material"].includes(p.art), schwere: p.schwere })),
      weg: F.kette && F.kette.map((k) => ({ name: k.titel, text: k.text, zustand: k.zustand, wer: k.wer })),
      fragen: F.fragen, fuenf: { geplant: f["Was ist geplant?"], getan: f["Was ist erledigt?"], beweise: f["Welche Nachweise gibt es?"], fehlt: f["Was fehlt?"], geste: F.gesten.length ? F.gesten[0].titel : "Hier ist gerade nichts zu tun." },
      gesten: F.gesten.map((g) => ({ id: `${g.titel}|${g.pfad || g.wer}`, name: g.titel, ziel: g.link, pfad: g.pfad, wer: g.wer })), innen: F.innen, ...x };
  };
  const objekte = [
    ...M.schichten.map((s) => { const t = M.tage[s.tag].kurz, h = s.befunde.find((b) => b.schwere === "blockiert") || s.befunde[0];
      return obj(s, "schicht", stufeVon(s), { stunden: s.netto == null || s.storniert ? null : Math.round(s.netto * Math.max(1, s.leute.length) * 10) / 10, kurz: `${t} · ${h ? KURZ[h.art] || h.titel : s.storniert ? s.zustandText : s.zustand === "ng" ? "Nachweis nicht gelesen" : s.vergangen ? "erledigt" : s.von ? `${s.von} bereit` : "bereit"}`, links: [...ficheVon(M, s.id).links.map((l) => l.id), s.baustelle], ...(s.auskunft.length ? { auskunft: s.auskunft } : {}),
        bild: { nacht: s.nacht, steht: s.storniert, leute: s.leute.length ? [...s.leute.map((l) => (l.abwesend || (l.gilt === "ungueltig" && !s.vergangen) ? "weg" : l.bestaetigt === false ? "offen" : "da")), ...Array.from({ length: Math.max(0, (s.soll || 0) - s.leute.length) }, () => "leer")] : Array.from({ length: Math.min(4, s.soll || 2) }, () => "leer") } }); }),
    ...M.personen.map((p) => obj(p, "person", p.schichten.length ? null : "besetzung", p.schichten.length ? {} : { zustand: p.abwesend.length ? "ohne" : "ok", grund: p.abwesend.length ? "abwesend" : null, kurz: p.abwesend.length ? `abwesend: ${p.abwesend.map((i) => M.tage[i].kurz).join(", ")}` : "frei", bild: { art: p.abwesend.length ? "weg" : "da" } })),
    ...(M.fahrzeuge || []).map((f) => obj(f, "fahrzeug", "bereitstellung", { kurz: f.befunde.length ? (f.tuevVorbei ? "TÜV abgelaufen" : f.tuevBald ? "TÜV läuft bald ab" : "steht nicht bereit") : f.schichten.length ? "im Einsatz" : "frei" })),
    ...(M.haeuser || []).map((h) => { const i = Math.max(0, M.tage.findIndex((t) => t.heute)), n = h.naechte[i].length; return obj(h, "bett", "bereitstellung", { kurz: h.plaetze == null ? `${n} belegt` : `${n} von ${h.plaetze} Betten belegt`, bild: { plaetze: h.plaetze, belegt: n } }); }),
    ...M.baustellen.map((b) => obj(b, "baustelle", null)),
  ];
  const leer = { bedarf: "jede Schicht hat Personen", besetzung: "keine Lücke, niemand frei", bestaetigung: "keine Zusage offen", bereitstellung: M.fahrzeuge || M.haeuser ? "nichts vorgesehen" : NG, durchfuehrung: "keine Schicht unterwegs", nachweis: "noch nichts zu belegen" };
  for (const s of stufen) s.leer = leer[s.id];
  const Z = M.zahl, eins = (n) => (n === 1 ? "Schicht" : "Schichten");
  return { frage: FRAGE, kw: M.kw, kwText: M.kwText, zeitraum: M.zeitraum, achse: { art: "fluss", stufen }, objekte,
    antwort: !M.gelesen ? "Der Wochenplan ist nicht gelesen" : !M.woche ? `Für ${M.kwText.split(" · ")[0]} ist noch kein Wochenplan angelegt` : !Z.schichten ? "In dieser Woche ist keine Schicht geplant"
      : Z.blockiert ? `${Z.blockiert} von ${Z.schichten} ${eins(Z.schichten)} ${Z.blockiert === 1 ? "kommt" : "kommen"} nicht weiter` : Z.bereit === Z.schichten ? `Alle ${Z.schichten} ${eins(Z.schichten)} sind bereit` : "Nichts ist blockiert, einiges ist noch offen",
    kette: M.kette.map((k) => ({ name: k.titel, text: k.text, zusatz: k.zusatz, zustand: k.zustand, wer: k.profil, engpass: !!k.engpass })),
    leer: M.woche ? null : { gesten: [M.planGeste].map((g) => ({ id: g.titel, name: g.titel, ziel: g.link, pfad: g.pfad, wer: g.wer })) },
    hinweise: M.ohneDauer ? [`${M.ohneDauer} ${eins(M.ohneDauer)} ohne vollständige Uhrzeit: in den Stunden nicht enthalten.`] : [], nichtGelesen: M.nichtGelesen };
}
