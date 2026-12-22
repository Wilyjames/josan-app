// ============================================================
//  PLANSPIEL 1222 · heute/ — LA FICHE d'un lieu, d'un signal ou d'un Ablauf, avec les listes du jour. La fiche lue par l'app
//  (lesen/fiche.js) reste la base : seules les sections bâties sur l'ancien relevé sont remplacées ; un signal ou un Ablauf neuf,
//  que l'ancien relevé ne connaît pas, reçoit sa fiche entière. PUR. Appelé par p1b-app.js#fiche, clé AN seulement.
// ============================================================
import { DOMAENE_NAME } from "../../../lesen/pupitre.js";

const n1 = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;
const GRUPPE = Object.freeze({ person_regel: "Person in Regel", einweisung: "Eingewiesen", fahrzeug: "Fahrzeug & Fahrer", unterkunft: "Unterkunft", material: "Material", kraftstoff: "Kraftstoff" });

export function ficheBauen({ H, traeger, satz, tabelle, regeln, ortVon }) {
  const ablNach = new Map(H.ablaeufe.map((a) => [a.id, a])), lohn = new Map(H.lohn.map((a) => [a.id, a])), sigNach = new Map(H.signale.map((s) => [s.typ, s]));
  const ablZ = (a, extra) => ({ text: a.name, ziel: `abl.${a.id}`, extra: extra || n1(a.schritte.length, "Schritt", "Schritte") });
  const sigZ = (s, extra) => ({ text: s.name, ziel: `sig.${s.typ}`, extra: extra || s.wann || null });
  const abschnitt = (titel, eintraege, leer) => ({ titel, eintraege, anzahl: eintraege.length, ...(eintraege.length ? {} : { hinweis: leer }) });
  const meine = (p) => H.vonProfil(p).map((a) => ablZ(a, `${a.schritte.filter((s) => s.ps.includes(p) || s.jedes).length} von ${n1(a.schritte.length, "Schritt", "Schritten")}`));
  const anGruppe = (g) => (tabelle()[g] || []).map((id) => ablNach.get(id)).filter(Boolean).map((a) => ablZ(a));
  const bahnhof = (n) => Object.keys(tabelle()).filter((k) => /^\d/.test(k)).filter((k) => { const z = k.match(/\d/g).map(Number); return n >= z[0] && n <= z[z.length - 1]; }).flatMap(anGruppe);

  function neu(id) {
    const m = /^(sig|abl)\.(.+)$/.exec(id); if (!m) return null;
    const heim = m[1] === "sig" ? "org.sinne" : "netz"; let name, familie, text, abschnitte, zu = false;
    if (m[1] === "sig") { const s = sigNach.get(m[2]); if (!s) return null; name = s.name; familie = "Signale"; text = satz(s);
      abschnitte = [abschnitt("Wer es bekommt", s.jederSchritt ? [{ text: "Wer den Schritt trägt" }] : s.empfaenger.map((t, i) => ({ text: t, ziel: ortVon(s.anRoh[i]) })), "Niemand im Plan der Signale."),
        abschnitt(s.ziel && s.ziel.wirkung === "startet" ? "Was es startet" : "Wozu es gehört", s.ziel ? [{ text: s.ziel.name, ziel: `abl.${s.ziel.ablauf}`, extra: s.ziel.nr == null ? null : `Schritt ${s.ziel.nr}` }] : [], s.jederSchritt ? "Zu jedem Schritt jedes Ablaufs." : "Zu keinem Ablauf: es bleibt eine Meldung.")];
    } else if (lohn.has(m[2])) { zu = true; name = lohn.get(m[2]).name; familie = "Abläufe"; text = "Ein Ablauf der Lohnbuchhaltung: hier steht nur sein Name."; abschnitte = [];
    } else { const a = ablNach.get(m[2]); if (!a) return null; name = a.name; familie = "Abläufe"; text = `${n1(a.schritte.length, "Schritt", "Schritte")} · ${DOMAENE_NAME[a.bereich] || "Bereich nicht gelesen"}.`;
      const sig = H.signale.filter((s) => s.ziel && s.ziel.ablauf === a.id);
      abschnitte = [abschnitt("Die Schritte", a.schritte.map((s) => ({ text: `${s.nr} · ${s.titel}`, extra: traeger(s), ziel: s.p ? ortVon(s.p) : s.ort || null }))),
        abschnitt("Signale dazu", sig.map((s) => sigZ(s, s.ziel.wirkung === "startet" ? "startet ihn" : s.ziel.nr == null ? "gehört dazu" : `bei Schritt ${s.ziel.nr}`)), "Kein Signal: dieser Ablauf beginnt von Hand oder durch die App."),
        ...(a.weiter.length ? [abschnitt("Was danach kommt", a.weiter.map((x) => ablNach.get(x)).filter(Boolean).map((x) => ablZ(x)), "Danach folgt ein Ablauf der Lohnbuchhaltung.")] : [])]; }
    return { id, art: "element", familie, name, kurz: "", pille: zu ? "Lohn · nur sichtbar" : null, lohn: zu, nichtGemessen: [], technik: [], quellen: ["heute"],
      reiter: { was: { satz: text, schutz: zu ? "Lohn bleibt außen: sichtbar, nie gespielt." : null, stand: "in der App", fakten: [], kreis: null, heim: { text: heim === "netz" ? "Netz der Abläufe" : "Sinne", ziel: heim } }, passiert: { abschnitte, verbunden: [], hinweis: zu ? "Lohn bleibt außen: sichtbar, nie gespielt." : null },
        einstellen: { schluessel: zu ? null : { ort: heim, element: id }, grund: zu ? "Lohn wird hier nicht eingestellt." : "Eingestellt wird am Ort im Bild." }, wasWaere: { schluessel: zu ? null : { ort: heim, element: id }, grund: zu ? "Lohn wird nie durchgespielt." : null } } };
  }
  /** Les sections du jour d'un lieu : { titel de section d'hier → section neuve }, plus celles qui s'ajoutent. */
  function dazu(id) {
    let m;
    if (id === "prof.mitarbeiter") return [abschnitt("Was er heute in der App tun kann", meine("mitarbeiter")), abschnitt("Welche Signale er bekommt", H.signaleFuer("mitarbeiter").map((s) => sigZ(s)))];
    if ((m = /^prof\.([a-z_]+)$/.exec(id)) && m[1] !== "lohn" && m[1] !== "sakra") return [abschnitt("Meine Schritte in den Abläufen", meine(m[1]), "Dieses Profil trägt keinen Schritt."), abschnitt("Meine Signale", H.signaleFuer(m[1]).map((s) => sigZ(s)), "Kein Signal geht an dieses Profil.")];
    if ((m = /^bed\.([a-z_]+)$/.exec(id))) { const r = regeln(m[1]); if (!r) return []; const l = anGruppe(GRUPPE[m[1]]);
      return [abschnitt("Woran der Zwilling es erkennt", r.map((t) => (sigNach.has(t) ? sigZ(sigNach.get(t)) : { text: H.faktName(t) || "nicht gelesen", extra: "aus dem Wochenplan" }))), ...(l.length ? [abschnitt("Abläufe dazu", l)] : [])]; }
    if ((m = /^g([1-7])$/.exec(id)) && m[1] !== "6") return [abschnitt("Abläufe, die hier durchfahren", bahnhof(+m[1]), "Kein Ablauf ist diesem Bahnhof zugeordnet.")];
    if (id === "org.sinne") return [["Sofort, mit Glocke", "sofort"], ["Einmal am Tag gesammelt", "digest"], ["Nur in der App, ohne Ton", "still"]].map(([t, k]) => abschnitt(t, H.signale.filter((s) => s.kanal === k).map((s) => sigZ(s, s.empfaenger.join(", ")))));
    if (id === "netz") { const B = new Map(); for (const a of H.ablaeufe) { if (!B.has(a.bereich)) B.set(a.bereich, []); B.get(a.bereich).push(a); }
      return [...B.entries()].sort((a, b) => b[1].length - a[1].length).map(([b, l]) => abschnitt(DOMAENE_NAME[b] || "Weitere", l.map((a) => ablZ(a)))); }
    return [];
  }
  return function fiche(id, f) {
    if (typeof id !== "string") return f || null;
    const eigene = neu(id); if (eigene) return eigene;
    const l = dazu(id); if (!f || !l.length) return f || null;
    const p = (f.reiter && f.reiter.passiert) || {}, titel = new Set(l.map((a) => a.titel)), rest = (p.abschnitte || []).filter((a) => !titel.has(a.titel));
    return { ...f, reiter: { ...f.reiter, passiert: { ...p, abschnitte: [...l, ...rest], hinweis: null } } };
  };
}
