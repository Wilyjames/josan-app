// ============================================================
//  C2-PS-INNEN-W3 · 22.12.2026 — LES PIÈCES DU ZWILLING (clé planspiel:innen_modell_1222). PUR, lecture seule.
//  zwillingWeg (ablaufWege.js) pose les Abläufe et les signaux ; ici, les autres pièces reçoivent leurs objets du modèle de C2-PLAN-MOTOR
//  (host/plan1222/motor/modell.js#motorModell : { lauf, autonomie, stoerungen, anschluesse }), déjà calculé : rien n'est recompté.
//  Une pièce sans objet dit laquelle des quatre raisons vaut : rien à signaler · pas lu · pas pour ce profil · aucune source n'existe.
//  Jamais un montant, un motif d'absence, ni l'accident (canal direct de la Geschäftsführung).
// ============================================================
import { txt, liste, istObj } from "../_innen.js";
import { linkAdresse } from "../../../../../lib/navigation/adresse.js";

/** Autant d'objets montrés un à un par pièce ; les autres sont comptés dans un paquet. */
export const EINZELN = 12;
const ZUSTAND = Object.freeze({ rot: "blockiert", orange: "offen", info: "offen" });
const LEITUNG = "Diesen Stand liest der Server nur für die Geschäftsführung und den Administrator.";
/** Pourquoi une pièce n'aura jamais de Stand : il n'existe pas de source, et c'est voulu. [étiquette, phrase entière] */
export const OHNE_QUELLE = Object.freeze({
  probe: ["rechnet nur auf Anfrage", "Die Probe rechnet nur, wenn jemand „Und wenn?“ fragt. Sie arbeitet auf einer Kopie und speichert nichts, darum gibt es hier keinen Stand."],
  katalog: ["fest in der App", "Der Katalog ist fest in der App: Er ändert sich nur mit einer neuen Version. Welche Abläufe gerade laufen, steht im Raum „Netz der Abläufe“."],
  fenster: ["kein eigener Stand", "Ein Fenster ist nur ein Bildschirm der App und hat keinen eigenen Stand. Was darin wartet, steht im Gebäude, zu dem es gehört."],
});

const objekt = (o) => ({ verantwortlich: null, frist: null, stunden: null, links: [], bedingungen: [], gesten: [], bild: {}, unter: null, ...o, kurz: o.kurz || o.grund, fuenf: { geplant: null, getan: null, beweise: null, fehlt: null, ...o.fuenf } });
const satz = (...t) => t.map(txt).filter(Boolean).join(". ") || null;
const n1 = (n, eins, viele) => `${n.toLocaleString("de-DE")} ${n === 1 ? eins : viele}`;
const geste = (s, name) => (s && /^\//.test(txt(s.pfad)) ? [{ id: `oeffnen:${s.pfad}`, name: name || `${txt(s.name) || "Bildschirm"} öffnen`, ziel: linkAdresse(s.pfad) }] : []);

/** Une perturbation : ce qui ne va pas, depuis quand, qui s'en occupe, où la régler. */
function stoerung(x, stufe) {
  const voraus = stufe === "vorausschau", wann = txt(x.wann) || txt(x.seitText);
  return objekt({ id: `stoerung:${x.id}`, art: "signal", name: txt(x.titel) || "Störung", stufe, zustand: voraus ? "offen" : ZUSTAND[x.schwere] || "offen", grund: [x.platz && x.platz.name, wann].map(txt).filter(Boolean).join(", ") || "Störung gemeldet",
    kurz: wann || (x.platz && x.platz.name) || "gemeldet", unter: ["Störung", x.platz && x.platz.name].filter(Boolean).join(", "), verantwortlich: liste(x.verantwortlich).join(", ") || null, frist: x.fristText || null, stunden: typeof x.stunden === "number" ? x.stunden : null,
    links: x.platz ? [`platz:${x.platz.id}`] : [], fuenf: { geplant: voraus ? "Vor diesem Tag lösen" : "Störung lösen", getan: txt(x.seitText) || null, beweise: x.quelle ? `Gemeldet von: ${x.quelle}` : null, fehlt: txt(x.ursache) || "Lösung der Störung" }, gesten: geste(x.schirm) });
}
/** Un geste du Zwilling (lauf.js) : proposé, en délai d'opposition, fait, freiné. */
function handlung(x, stufe, art, schirm) {
  const L = { vorschlag: ["offen", `Braucht ${txt(x.braucht) || "deine Entscheidung"}`, "Vorschlag"], einspruch: ["offen", x.abgelaufen ? "Einspruchsfrist vorbei, Ausführung folgt" : x.rest ? `Einspruch noch ${x.rest} möglich` : "Einspruch möglich", "Wartet auf Einspruch"],
    getan: ["ok", `Ausgeführt am ${x.zeitText}`, "Selbst ausgeführt"], bremse: ["blockiert", txt(x.wort) || "Gebremst", "Gebremst"] }[art];
  return objekt({ id: `zwilling:${art}:${x.id}`, art: "ablauf", name: txt(x.titel) || "Aktion des Zwillings", stufe, zustand: L[0], grund: art === "bremse" ? satz(x.warum && txt(x.warum).replace(/\.$/, "")) || L[1] : L[1], kurz: L[1], unter: [L[2], x.stufe ? `Stufe ${x.stufe}` : null].filter(Boolean).join(", "),
    verantwortlich: art === "getan" ? null : "Geschäftsführung", frist: art === "einspruch" && x.bis != null ? x.bisText : null, fuenf: { geplant: L[2], getan: art === "getan" ? `Am ${x.zeitText}` : x.zeitText && x.zeitText !== "nicht gelesen" ? `Vorgelegt am ${x.zeitText}` : null, beweise: art === "getan" ? "Verlauf des Zwillings" : null,
      fehlt: { vorschlag: txt(x.braucht) || "Entscheidung", einspruch: "Nichts, außer du widersprichst", getan: "Nichts", bremse: txt(x.warum) || "Klärung" }[art] }, gesten: art === "getan" ? [] : geste(schirm) });
}
const paket = (id, art, stufe, zustand, name, grund, mehr = {}) => objekt({ id, art, stufe, zustand, name, grund, ...mehr });
const mitRest = (l, id, art, stufe, zustand, wort) => (l.length <= EINZELN ? l : [...l.slice(0, EINZELN), paket(`${id}:rest`, art, stufe, zustand, `${l.length - EINZELN} weitere ${wort}`, "Hier gezählt, einzeln auf dem Bildschirm")]);

/** Ce que l'on lit pour une pièce : { objekte, leer: [étiquette, phrase] }. */
const GERUHT = (kurz, lang) => [kurz, lang];
const NICHT = (was) => ["nicht gelesen", `${was}: Die Lesung hat nichts geliefert. Darum steht hier keine Zahl.`];

export function motorRaeume(motor, { leitung = false, schirme = null, karte = null, fehler = null } = {}) {
  const M = istObj(motor) ? motor : null, L = M && M.lauf, S = M && M.stoerungen, A = M && M.autonomie, N = M && M.anschluesse, aus = {};
  const nur = (was) => (leitung ? NICHT(was) : ["nur für die Leitung", LEITUNG]);
  const wo = istObj(schirme) ? schirme : {}, hand = (x) => (x && x.von === "netz" ? wo.netz : wo.zwilling) || null;   // un geste du Netz se décide dans le Cockpit, un ordre du Zwilling dans « Mein Zwilling »
  // Störungen, et ce qui vient
  aus.stoerungen = S && S.gelesen ? { objekte: mitRest(liste(S.da).map((x) => stoerung(x, "stoerungen")), "stoerungen", "signal", "stoerungen", "offen", "Störungen"), leer: liste(S.nichtGelesen).some((x) => x.id === "fakten") ? NICHT("Störungen") : GERUHT("keine Störung gemeldet", "Für dein Profil ist gerade keine Störung gemeldet.") } : { objekte: [], leer: NICHT("Störungen") };
  aus.vorausschau = { objekte: S && S.gelesen ? mitRest(liste(S.voraus).map((x) => stoerung(x, "vorausschau")), "voraus", "signal", "vorausschau", "offen", "Befunde") : [], leer: null };
  // Regler : ce que chaque niveau laisse faire ; une ligne seulement là où il y a une décision à prendre
  const stufen = geste(wo.regler);
  aus.regler = A && A.gelesen ? { objekte: [
    ...mitRest(liste(A.zeilen).filter((z) => !z.lohn && ["fehler", "reif"].includes(z.urteil.art)).map((z) => objekt({ id: `regler:${z.id}`, art: "ablauf", name: z.titel, stufe: "regler", zustand: "offen", grund: txt(z.urteil.text).replace(/\.$/, ""), kurz: z.urteil.art === "fehler" ? "Fehler klären" : `Stufe ${z.urteil.ziel} möglich`, unter: z.stufe ? `Regler, Stufe ${z.stufe}` : "Regler",
      verantwortlich: "Geschäftsführung", fuenf: { geplant: z.stufe ? `Stufe ${z.stufe}` : null, getan: z.verlauf ? `${z.verlauf.ausgefuehrt} Mal ausgeführt in 28 Tagen` : null, beweise: z.verlauf ? "Verlauf der letzten 28 Tage" : null, fehlt: z.urteil.art === "fehler" ? "Klärung der Fehler" : "Deine Entscheidung über die Stufe" }, gesten: stufen })), "regler", "ablauf", "regler", "offen", "Entscheidungen"),
    ...liste(A.jeStufe).filter((s) => s.anzahl > 0).map((s) => paket(`regler:stufe:${s.n}`, "ablauf", "regler", "ok", `Stufe ${s.n}: ${s.name}`, n1(s.anzahl, "Aktion", "Aktionen"), { unter: `Regler, Stufe ${s.n}`, fuenf: { geplant: s.rolle, getan: n1(s.anzahl, "Aktion steht", "Aktionen stehen") + " auf dieser Stufe", fehlt: "Nichts" }, gesten: stufen }))], leer: GERUHT("keine Aktion eingestuft", "Der Server kennt noch keine eingestufte Aktion.") } : { objekte: [], leer: nur("Stufen der Aktionen") };
  // Vorschläge, Hände
  aus.vorschlaege = L && L.schlaegtVor ? { objekte: mitRest(L.schlaegtVor.map((x) => handlung(x, "vorschlaege", "vorschlag", hand(x))), "vorschlaege", "ablauf", "vorschlaege", "offen", "Vorschläge"), leer: GERUHT("kein Vorschlag offen", "Gerade wartet kein Vorschlag des Zwillings auf eine Entscheidung.") } : { objekte: [], leer: NICHT("Vorschläge des Zwillings") };
  aus.haende = { objekte: L ? [...mitRest(liste(L.gebremst).map((x) => handlung({ ...x, titel: x.n > 1 ? `${x.titel} (${x.n} Mal)` : x.titel }, "haende", "bremse", hand({ von: /^bremse:netz/.test(x.id) ? "netz" : "zwilling" }))), "bremse", "ablauf", "haende", "blockiert", "gebremste Aktionen"), ...liste(L.einspruch).map((x) => handlung(x, "haende", "einspruch", hand(x))), ...mitRest(liste(L.getan).map((x) => handlung(x, "haende", "getan", null)), "getan", "ablauf", "haende", "ok", "Aktionen")] : [], leer: null };
  aus.probe = { objekte: [], leer: OHNE_QUELLE.probe };
  // Stimme et Kommunikation : ce que le dernier passage a envoyé
  const glocken = (stufe) => (L && L.glockenImLauf != null && L.letzter ? { objekte: [paket(`glocken:${stufe}`, "nachricht", stufe, "ok", n1(L.glockenImLauf, "Glocke", "Glocken"), `Letzter Durchgang am ${L.letzter.zeitText}`, { unter: "Hinweise des Zwillings", fuenf: { geplant: "Jedes Profil bekommt nur seine Hinweise", getan: `${n1(L.glockenImLauf, "Glocke", "Glocken")} im letzten Durchgang`, fehlt: "Nichts" } })], leer: null }
    : { objekte: [], leer: L && L.nie ? GERUHT("noch nichts verschickt", "Der Zwilling hatte noch keinen Durchgang und hat noch nichts verschickt.") : L && L.letzter ? ["Zahl nicht gelesen", "Der letzte Durchgang ist gelesen, die Zahl seiner Glocken nicht."] : nur("Hinweise des letzten Durchgangs") });
  aus.stimme = glocken("stimme"); aus.kanal = glocken("kanal");
  // Zeit : l'horloge du moteur
  aus.zeit = L && L.letzter ? { objekte: [paket("takt:letzter", "pruefung", "zeit", L.letzter.ueberfaellig ? "blockiert" : "ok", "Letzter Durchgang", L.letzter.ueberfaellig ? `Seit ${L.letzter.vor} kein Durchgang` : `Vor ${L.letzter.vor}`, { unter: "Takt des Zwillings", verantwortlich: L.letzter.ueberfaellig ? "Administrator" : null, fuenf: { geplant: "Alle 15 Minuten ein Durchgang", getan: `Zuletzt am ${L.letzter.zeitText}`, fehlt: L.letzter.ueberfaellig ? "Der nächste Durchgang" : "Nichts" }, gesten: L.letzter.ueberfaellig ? geste(wo.netz) : [] }),
    ...(L.naechster ? [paket("takt:naechster", "pruefung", "zeit", "ok", "Nächster Durchgang", `Um ${L.naechster.zeitText}`, { unter: "Takt des Zwillings, geschätzt", fuenf: { geplant: L.naechster.herkunft, fehlt: "Nichts" } })] : [])], leer: null }
    : { objekte: [], leer: L && L.nie ? GERUHT("noch kein Durchgang", "Der Server hat noch keinen Durchgang des Zwillings aufgezeichnet.") : nur("Takt des Zwillings") };
  aus.katalog = { objekte: [], leer: OHNE_QUELLE.katalog }; aus.fenster = { objekte: [], leer: OHNE_QUELLE.fenster };
  // Umsetzung und Schalter : les sept raccordements, les clés de l'app, ses erreurs répétées (la condition « System » de la chaîne)
  const system = Number.isInteger(fehler) ? [paket("system:fehler", "pruefung", "umsetzung", fehler ? "offen" : "ok", "System", fehler ? `${n1(fehler, "wiederholter Fehler", "wiederholte Fehler")} in 14 Tagen` : "Keine wiederholten Fehler in 14 Tagen", { unter: "Läuft die App?", verantwortlich: fehler ? "Administrator" : null, fuenf: { geplant: "Die App läuft ohne wiederkehrende Fehler", getan: fehler ? n1(fehler, "Fehler kam an mehreren Tagen", "Fehler kamen an mehreren Tagen") : "Die Diagnose zeigt nichts", beweise: "Diagnose der letzten 14 Tage", fehlt: fehler ? "Behebung der Fehler" : "Nichts" }, gesten: fehler ? geste(wo.diagnose) : [] })] : [];
  const K = istObj(karte) ? Object.values(karte) : null, an = K ? K.filter((v) => v === "an").length : null;
  aus.umsetzung = { objekte: [...system, ...liste(N && N.zeilen).filter((z) => z.urteil).map((z) => objekt({ id: `anschluss:${z.nr}`, art: "pruefung", name: z.name, stufe: "umsetzung", zustand: { verbunden: "ok", teilweise: "offen", nicht: "blockiert" }[z.urteil], grund: txt(z.satz).replace(/\.$/, ""), kurz: z.wort, unter: `Anschluss ${z.nr} von 7`, verantwortlich: z.urteil === "verbunden" ? null : "Administrator",
    fuenf: { geplant: z.ziel, getan: z.zahl != null ? `${z.da} von ${z.zahl} Bausteinen verbunden` : null, beweise: "Schalter der App und Bausteine im Code", fehlt: z.urteil === "verbunden" ? "Nichts" : z.urteil === "nicht" ? "Der Schalter ist aus" : `Noch nicht ganz verbunden: ${liste(z.fehlt).slice(0, 3).map((f) => f.name).join(", ")}${liste(z.fehlt).length > 3 ? ` und ${z.fehlt.length - 3} weitere` : ""}` }, gesten: z.urteil === "verbunden" ? [] : geste(wo.regler) })),
    ...(an != null && K.length ? [paket("schalter:alle", "pruefung", "umsetzung", "ok", "Schalter der App", `${an.toLocaleString("de-DE")} an, ${(K.length - an).toLocaleString("de-DE")} nicht an`, { unter: "Schalter", fuenf: { geplant: "Jede Neuerung hat einen Schalter", getan: `${an.toLocaleString("de-DE")} von ${K.length.toLocaleString("de-DE")} eingetragenen Schaltern sind an`, fehlt: "Nichts" } })] : [])], leer: NICHT("Schalter der App") };
  return aus;
}

/** Le bâtiment de zwillingWeg, ses pièces remplies. `motor` null = lecture tombée (dite dans chaque pièce, jamais un zéro). */
export function zwillingRaeume(weg, motor, opt = {}) {
  if (!weg || !weg.achse) return weg;
  const R = motorRaeume(motor, opt), da = new Set(weg.objekte.map((o) => o.id)), stufen = new Set(weg.achse.stufen.map((s) => s.id));
  const neu = Object.entries(R).filter(([k]) => stufen.has(k)).flatMap(([, r]) => r.objekte).filter((o) => !da.has(o.id) && da.add(o.id));
  const objekte = [...weg.objekte, ...neu], voll = new Set(objekte.map((o) => o.stufe));
  const lies = weg.achse.stufen.map((s) => { const r = R[s.id]; return voll.has(s.id) || !r || !r.leer ? s : { ...s, leer: r.leer[0], leerSatz: r.leer[1] }; });
  const ng = lies.filter((s) => s.leer === "nicht gelesen" && !voll.has(s.id)).map((s) => s.name);
  return { ...weg, objekte, antwort: neu.length ? undefined : weg.antwort, achse: { ...weg.achse, stufen: lies }, nichtGelesen: [...new Set([...weg.nichtGelesen, ...ng])] };
}
