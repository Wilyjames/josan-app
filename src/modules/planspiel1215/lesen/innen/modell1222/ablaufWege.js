// ============================================================
//  C2-PS-INTERIEURS-3 · 22.12.2026 — LES BÂTIMENTS faits d'Abläufe en cours (clé planspiel:innen_modell_1222). PUR, lecture seule.
//   · profilWeg   : la maison d'un profil sans lieu à lui (Teamleiter, …) : ce qui l'appelle, ce qui vient, ce qui est à faire, ce qui est fait ;
//   · zwillingWeg : le Zwilling comme un parcours (Störung → Sinne → Regler → Vorausschau → Vorschläge → Probe → Hände → Stimme → Gedächtnis)
//                   et sa Werkstatt (Zeit, Katalog, Netz, Kommunikation, Fenster, Umsetzung).
//  Les objets sont VRAIS : les Abläufe que l'app fait avancer (quellen.dossiers.ketten) et les signaux de la personne connectée. Les maisons
//  du relevé (ce qui est construit) ne sont pas des objets : elles restent des contenus de leur pièce. Rien de lu : « nicht gelesen ».
// ============================================================
import { txt, liste, istObj, istFehler, isoTag, bueroSicht } from "../_innen.js";
import { dranLesen } from "../../ablaeufe.js";
import { kwGrenzen, inKw } from "../kw.js";
import { katalogFuer, profilName } from "../profil/kern.js";
import { lesenInnenZwilling, FAMILIEN } from "../zwilling.js";
import { zwillingMotor } from "./zwillingMotor.js";

const tagDe = (d) => (isoTag(d) ? isoTag(d).split("-").reverse().join(".") : null);
const nurListe = (v) => (Array.isArray(v) ? v : null);

/** Le geste d'un pas : celui du catalogue, si l'écran est ouvert à celui qui regarde ; sinon le nom de celui qui le tient. */
function gesten(q, e, profil, rechte, katalog) {
  if (!profil || e.lohn || !e.ablaufId) return [];
  if (!katalog.has(profil)) katalog.set(profil, katalogFuer(profil).gesten);
  const g = katalog.get(profil).find((x) => x.ablauf === e.ablaufId && x.nr === e.nr);
  if (!g || !/^\//.test(txt(g.link))) return [];
  return Array.isArray(rechte) && rechte.includes(g.schirm) ? [{ id: g.id, name: g.titel, ziel: g.link }] : [{ id: g.id, name: g.titel, ziel: null, wer: profilName(q, profil) }];
}
/** Un Ablauf en cours, debout à son pas. `lage` : "dran" | "bald" | "fertig". */
function ablaufObjekt(q, e, stufe, lage, { profile = [], rechte, katalog, je = "" }) {
  const wer = profile.map((p) => profilName(q, p)).join(", ") || null, spaet = lage === "dran" && e.fristLage === "ueberfaellig", schritt = txt(e.schritt) || "nächster Schritt";
  const zustand = lage !== "dran" ? "ok" : spaet ? "blockiert" : "offen";
  const g = lage === "dran" ? gesten(q, e, profile[0], rechte, katalog) : [];
  const danach = lage === "bald" && e.weiter ? txt(e.weiter.schritt) : null;
  return { id: `ablauf:${je}${txt(e.ketteId)}:${e.nr}`, art: "ablauf", name: txt(e.name) || "Ablauf", stufe, zustand,
    grund: lage === "fertig" ? `Erledigt am ${tagDe(e.am)}` : lage === "bald" ? `Noch bei ${liste(e.jetztBei).map((p) => profilName(q, p)).join(", ") || "einem anderen Schritt"}: ${schritt}` : spaet ? `Frist abgelaufen: ${schritt}` : schritt,
    kurz: lage === "fertig" ? `erledigt: ${schritt}` : lage === "bald" ? `danach: ${danach || schritt}` : spaet ? "Frist abgelaufen" : schritt,
    unter: e.von ? `Ablauf, Schritt ${e.nr} von ${e.von}` : `Ablauf, Schritt ${e.nr}`, bild: {}, verantwortlich: lage === "fertig" ? null : wer, frist: tagDe(e.frist), stunden: null, links: [],
    bedingungen: [], fuenf: { geplant: e.von ? `${e.von} Schritte` : null, getan: lage === "fertig" ? `${schritt}, am ${tagDe(e.am)}` : e.nr > 1 ? `Der Ablauf steht bei Schritt ${e.nr}` : "Der Ablauf ist gestartet", beweise: null, fehlt: lage === "fertig" ? "Nichts" : lage === "bald" ? `Zuerst: ${schritt}` : schritt }, gesten: g };
}
const einmal = (l) => { const da = new Set(); return l.filter((o) => !da.has(o.id) && da.add(o.id)); };

/** Dans la semaine en cours, un pas dont la Frist est passée depuis une semaine d'avant attend toujours : il compte (le modèle d'aujourd'hui ne
 *  montre que les Fristen de la semaine). Bureau seulement. */
function mitRest(q, laufend, { alt, ziel, profil, heute }) {
  const L = nurListe(laufend), g = kwGrenzen(alt.kw), h = isoTag(heute);
  if (!L || !g || !h || !inKw(h, g) || !bueroSicht(profil)) return L;
  const da = new Set(L.map((e) => `${e.ketteId}:${e.nr}`));
  return [...L, ...dranLesen(q.dossiers && q.dossiers.ketten, { heute: h, teileAn: istObj(q.schalter) && q.schalter["netz:profil_teile_1206"] === true }).dran.filter((e) => e.profil === ziel && e.fristLage === "ueberfaellig" && !da.has(`${e.ketteId}:${e.nr}`)).map((e) => (/lohn/i.test(e.ablaufId || "") ? { ...e, lohn: true } : e))];
}
const PROFIL_STUFEN = [["signal", "Signale", "pult"], ["kommt", "Kommt als Nächstes", "bank"], ["dran", "Jetzt zu tun", "buero"], ["fertig", "Diese Woche erledigt", "akten"]];
/** `alt` = le modèle d'aujourd'hui du profil (lesen/innen/profil/kern.js) ; `signale` = le modèle des signaux, seulement si on se regarde soi-même. */
export function profilWeg({ alt, quellen, rechte, ziel, signale = null, profil = null, heute = null }) {
  if (!istObj(alt) || alt.verweigert || !istObj(alt.ablaeufe)) return null;
  const q = istObj(quellen) ? quellen : {}, A = alt.ablaeufe, L = mitRest(q, A.laufend, { alt, ziel, profil, heute }), K = nurListe(A.kommend), F = nurListe(A.erledigt), katalog = new Map(), z = { profile: [ziel], rechte, katalog };
  const S = signale ? signale.objekte.map((o) => ({ ...o, stufe: "signal" })) : [];
  const objekte = einmal([...S, ...liste(K).map((e) => ablaufObjekt(q, e, "kommt", "bald", { ...z, je: "bald:" })), ...liste(L).map((e) => ablaufObjekt(q, e, "dran", "dran", z)), ...liste(F).map((e) => ablaufObjekt(q, e, "fertig", "fertig", { ...z, je: "fertig:" }))]);
  const leer = { signal: signale ? (signale.nichtGelesen.length ? "nicht gelesen" : "keins offen") : "sieht nur das Profil selbst", kommt: K ? "nichts unterwegs" : "nicht gelesen", dran: L ? "nichts wartet" : "nicht gelesen", fertig: F ? "noch nichts" : "nicht gelesen" };
  const ng = [...(L ? [] : ["Laufende Abläufe"]), ...(signale ? signale.nichtGelesen : [])];
  const inhalt = (l, stufe, art, f) => liste(nurListe(l)).filter(istObj).map((x, i) => ({ id: `${art}:${stufe}:${txt(x.id)}:${i}`, art, name: txt(x.name || x.titel), stufe, stand: null, anzahl: null, links: [], ziel: null, ...(f ? f(x) : {}) })).filter((x) => x.name);
  const inhalte = [...inhalt(alt.signale, "signal", "signal"), ...inhalt(A.eigen, "dran", "ablauf"), ...inhalt(A.beteiligt, "kommt", "ablauf"),
    ...inhalt(alt.gesten, "dran", "geste", (x) => ({ ziel: /^\//.test(txt(x.link)) && Array.isArray(rechte) && rechte.includes(x.schirm) ? x.link : null }))];
  const offen = objekte.filter((o) => o.stufe === "dran"), spaet = offen.filter((o) => o.zustand === "blockiert").length;
  return { titel: alt.titel, frage: "Was wartet auf dieses Profil?", antwort: !L ? "Laufende Abläufe sind nicht gelesen" : !offen.length ? "Gerade wartet kein Ablauf" : `${offen.length === 1 ? "1 Ablauf wartet" : `${offen.length} Abläufe warten`}${spaet ? `, ${spaet} mit abgelaufener Frist` : ""}`,
    achse: { art: "fluss", stufen: PROFIL_STUFEN.map(([id, name, moebel]) => ({ id, name, moebel, leer: leer[id], text: null, inhalte: inhalte.filter((x) => x.stufe === id) })) }, objekte, inhalte, nichtGelesen: ng,
    eingang: { domaene: "signale", name: "Signale" }, ausgang: ziel === "teamleiter" ? { domaene: "profil/einsatzleiter", name: "Einsatzleitung" } : null };
}

/** La semaine d'un Teamleiter : les pièces de la Schicht (`W`), précédées d'une pièce avec tout ce que montrait son bâtiment d'Abläufe (`A`). */
export function mitAblaeufen(W, A) {
  const id = "ablaeufe", L = A.objekte.map((o) => ({ ...o, stufe: o.stufe == null ? null : id })), ng = A.nichtGelesen || [];
  const raum = { id, name: "Aufgaben und Abläufe", moebel: "pult", leer: ng.length ? `nicht gelesen: ${ng.join(", ")}` : "Gerade wartet kein Ablauf.", text: "Was auf dieses Profil wartet, was kommt und was diese Woche erledigt ist." };
  return { ...W, titel: A.titel, frage: "Steht die Woche, und was wartet auf dieses Profil?", antwort: `${W.antwort}. ${A.antwort}`, achse: { ...W.achse, stufen: [{ ...raum, inhalte: A.inhalte.map((x) => ({ ...x, stufe: id })) }, ...W.achse.stufen] },
    objekte: [...L, ...W.objekte], inhalte: [...A.inhalte.map((x) => ({ ...x, stufe: id })), ...(W.inhalte || [])], nichtGelesen: [...new Set([...ng, ...W.nichtGelesen])], eingang: A.eingang, ausgang: A.ausgang };
}
const KREIS = [["stoerungen", "Störungen", "fach"], ["sinne", "Sinne", "pult"], ["regler", "Regler", "tafel"], ["vorausschau", "Vorausschau", "tresor"], ["vorschlaege", "Vorschläge", "runde"], ["probe", "Probe", "buero"], ["haende", "Hände", "schalter"], ["stimme", "Stimme", "telefon"], ["gedaechtnis", "Gedächtnis", "akten"]];
const WERKSTATT = [["zeit", "Zeit", "tafel"], ["katalog", "Katalog", "fach"], ["netz", "Netz der Abläufe", "pult"], ["kanal", "Kommunikation", "telefon"], ["fenster", "Fenster der App", "buero"], ["umsetzung", "Umsetzung", "regal"]];
const familieVon = (alt, ziel) => (alt && FAMILIEN[alt.familie] ? alt.familie : FAMILIEN[ziel] ? ziel : null);

/** Le Zwilling (ou sa Werkstatt, selon la maison touchée dans la ville). `signale` = le modèle des signaux de la personne connectée. */
export function zwillingWeg({ alt, quellen, heute, kw, rechte, profil, ziel = null, signale = null, motor = null }) {
  if (!istObj(alt) || alt.verweigert) return null;
  const q = istObj(quellen) ? quellen : {}, fam = familieVon(alt, ziel), werk = WERKSTATT.some(([k]) => k === fam), plan = werk ? WERKSTATT : KREIS, da = new Set(plan.map(([k]) => k)), katalog = new Map();
  const d = q.dossiers, ketten = bueroSicht(profil) && istObj(d) && !istFehler(d) ? nurListe(d.ketten) : null, tag = isoTag(heute), g = kwGrenzen(kw);
  const D = ketten ? dranLesen(ketten, { heute: tag, teileAn: istObj(q.schalter) && q.schalter["netz:profil_teile_1206"] === true }) : null;
  const jeSchritt = new Map();   // un pas porté par plusieurs profils est UN objet
  for (const e of D ? D.dran : []) { const k = `${e.ketteId}:${e.nr}`; if (!jeSchritt.has(k)) jeSchritt.set(k, { e, profile: [] }); if (e.profil) jeSchritt.get(k).profile.push(e.profil); }
  const fertig = [];
  if (g) for (const x of ketten || []) for (const z of liste(x && x.lage)) { const a = istObj(z) && istObj(z.aufgabe) ? z.aufgabe : {}, am = [a.erledigtAm, a.erledigt_am, a.updated_at, a.updatedAt].map(isoTag).find(Boolean), f = x.kette && x.kette.kontext && x.kette.kontext.folge;
    if (istObj(z) && z.stand === "erledigt" && am && inKw(am, g)) fertig.push({ ketteId: txt(x.kette && x.kette.id), name: txt(f && f.modell && f.modell.name), nr: Number(z.nr), schritt: txt(z.titel), am }); }
  const o = [];
  const legen = (stufe, l) => { if (da.has(stufe)) o.push(...l); };
  legen("sinne", liste(signale && signale.objekte).map((x) => ({ ...x, stufe: "sinne" })));
  legen(werk ? "netz" : "haende", [...jeSchritt.values()].map(({ e, profile }) => ablaufObjekt(q, e, werk ? "netz" : "haende", "dran", { profile, rechte, katalog })));
  legen("vorausschau", liste(D && D.bald).map((e) => ablaufObjekt(q, e, "vorausschau", "bald", { profile: [e.profil].filter(Boolean), rechte, katalog, je: "bald:" })));
  legen("gedaechtnis", fertig.map((e) => ablaufObjekt(q, e, "gedaechtnis", "fertig", { rechte, katalog, je: "fertig:" })));
  const mo = zwillingMotor(motor, werk, da);
  for (const x of mo.objekte) legen(x.stufe, [x]);
  const gelesen = { ...mo.leer, sinne: signale && !signale.nichtGelesen.length ? "kein Signal offen" : null, haende: D ? "kein Schritt wartet" : null, netz: D ? "kein Ablauf läuft" : null, vorausschau: D ? "nichts kommt nach" : null, gedaechtnis: D && g ? "noch nichts erledigt" : null };
  const inhalte = [], text = {};
  for (const [k] of plan) {
    const Z = lesenInnenZwilling(q, { profil, heute, rechte, ziel: k }), kopf = `element:${FAMILIEN[k]}`;
    for (const x of liste(Z.objekte)) if (x.id === kopf) text[k] = txt(x.werte && x.werte.satz) || null; else inhalte.push({ id: `haus:${x.id}`, art: "haus", name: x.titel, stufe: k, stand: x.zustand === "programmiert" ? "gebaut" : "noch nicht gebaut", anzahl: null, links: [], ziel: /^\//.test(txt(x.werte && x.werte.link)) ? x.werte.link : null });
  }
  const stufen = plan.map(([id, name, moebel]) => ({ id, name, moebel, text: text[id] === "nicht gelesen" ? null : text[id], leer: gelesen[id] || "Stand nicht gelesen", inhalte: inhalte.filter((x) => x.stufe === id) }));
  const objekte = einmal(o);
  return { titel: werk ? "Werkstatt des Zwillings" : "Der Zwilling", start: fam, frage: werk ? "Womit arbeitet der Zwilling?" : "Was regelt der Zwilling gerade?", antwort: objekte.length ? undefined : !D ? "Laufende Abläufe sind nicht gelesen" : werk || !gelesen.sinne ? "Gerade läuft kein Ablauf" : "Gerade läuft kein Ablauf, kein Signal ist offen", achse: { art: "fluss", stufen }, objekte, inhalte,
    nichtGelesen: [...new Set([...(D ? [] : ["Laufende Abläufe"]), ...(werk ? [] : signale ? signale.nichtGelesen : ["Signale"]), ...mo.nichtGelesen])],
    eingang: werk ? null : { domaene: "signale", name: "Signale" }, ausgang: werk ? { domaene: "zwilling", name: "Der Zwilling" } : { domaene: "profil/einsatzleiter", name: "Einsatzleitung" } };
}
