// ============================================================
//  PLANSPIEL 1215 · LOT O8 — « Was läuft? », les 5 crans et « Zusehen », « Mein Platz », « Alles finden ».
//  Module PUR : aucun import React, aucun supabase, aucun fetch, aucune horloge (`heute` vient de l'hôte).
//  Signature : lesenLaeuft(quellen, { profil, heute, cran }) → { stand, eintraege, nichtGemessen }.
//
//  LES LECTURES EXISTANTES QU'IL ATTEND (`quellen`, toutes déjà faites par l'app ; l'hôte H1 les passe telles quelles) :
//   · quellen.liste          ← ablaufRepository.liste()  (src/modules/tagesbericht/ablaufRepository.js)
//                              → { ketten: [{ kette, lage }] } | { fehler }. Clés lues par l'app : state:ketten,
//                              state:koordination ; seuls les dossiers `funktion_folge` ; `lage` = folgeLage (ablauf.js).
//   · quellen.modelle        ← ablaufRepository.lesen()  (le même dépôt, `repo.lesen()` d'AblaufVerwaltung.jsx)
//                              → [{ id, name, archiviert, schritte: [{ nr, funktion_id, titel, frist_werktage }] }].
//   · quellen.verteilung     ← src/modules/tagesbericht/profilVerteilungV2.json (import par défaut ici ; clés
//                              netz:profil_verteilung_1207 et netz:profil_empfang_1206 « an » en prod). JAMAIS l'ancien
//                              katalogModelle-1204.gen.json#funktionen. Un pas que la v2 ne donne à aucun profil (ses 9
//                              « nicht_anwendbar » : 7 lohn, 2 vier_augen ; ou un pas absent de la v2) n'a PAS de profil déduit :
//                              il est routé « über die Funktion » (le serveur : ueber_funktion, celui qui porte la fonction ce
//                              jour) et dit « Wer die Funktion heute trägt » — décision REPRISE 15.12, la même qu'O1.
//   · quellen.glieder        ← GLIEDER     (src/modules/zwillingRegler/stundenKette.js) : les 7 maillons et leur profil.
//   · quellen.bedingungen    ← BEDINGUNGEN (src/modules/zwillingRegler/stundenKette.js) : les 8 conditions et leur profil.
//   · quellen.regelkreise    ← PROFIL_REGELKREISE (src/modules/zwillingRegler/etape4/profilRegelkreis.js:32) : rôle, glied(er),
//                              bedingung, regler, ziele — la place du profil telle que son écran « Mein Regelkreis » la dit.
//   · quellen.regelkreisNamen ← { glieder: GLIEDER, bedingungen: BEDINGUNGEN } du MÊME fichier (profilRegelkreis.js:19-27).
//   · quellen.ansichten      ← { regelkreis: leitstandAn() || regelkreisAn(), meinZwilling: raccord7An(),
//                              cockpit: cockpitAlleHier(drole) pour un profil hors Leitung (Leitung : le Cockpit de Tagesberichte),
//                              maZwilling: ma:zwilling_einfach_1213 et ma:mein_zwilling_sichtbar_1214, maErweitert:
//                              zwilling:ma_erweitert_1208 } — les mêmes conditions que Lage.jsx:435-436 et DeinStand.jsx.
//   · quellen.stufen         ← SELBST_STUFEN (src/modules/zwillingRegler/selbst/selbst.js) : les 5 crans, leur phrase.
//   · quellen.autopilot      ← { an: autopilotAn("netz"), stufe: autopilotStufe("netz") } (src/lib/autopilot/autopilot.js,
//                              domaine « netz » = Abläufe & Netz ; clé maîtresse zwilling:autopilot_1214).
//   · quellen.stufe5An       ← schalterAn("zwilling:stufe5_1213") (src/modules/zwillingRegler/stufe5/stand.js).
//   · quellen.katalog        ← katalogLesen() (src/modules/zwillingRegler/laden.js, RPC zwilling_katalog_lesen)
//                              → { zeilen: [{ id, d, m, e, v, art }] } | { fehler } — seulement pour « Alles finden ».
//  Une lecture absente ou tombée → son chiffre vaut null et elle est nommée dans `nichtGemessen` (jamais 0).
//
//  « LÄUFT GERADE » : DEUX NOMBRES DANS L'APP, UNE SEULE LECTURE.
//   Les deux viennent de ablaufRepository.liste(). La tuile « laufende Abläufe » de la Lage (digzwLage.js#ablaufLage)
//   compte `liste.ketten.length` : TOUS les dossiers `funktion_folge` jamais démarrés, y compris abgeschlossen et
//   abgebrochen (= les « Vorgänge »). La carte « Läuft gerade » du Netz-Cockpit (netzCockpit.js#cockpitSicht → laufKarte)
//   ne garde que les dossiers NI abgebrochen, NI sans étape, NI entièrement erledigt (= les « Dossiers » en route).
//   « Was läuft? » prend la seconde : c'est ce qui tourne MAINTENANT. La première est rendue à côté, nommée « Vorgänge
//   insgesamt », avec abgeschlossen et abgebrochen, pour que les deux chiffres de l'app se recoupent exactement.
//
//  La paie : un pas de la fonction Lohn (ou un Ablauf de paie) est gris, jamais joué, toujours « Stufe 1 ». Aucun montant.
//  Aucun nom de personne : ni porteur, ni « Anlass » (texte libre) ne sortent d'ici ; on dit la fonction et le profil.
// ============================================================
import VERTEILUNG_V2 from "../../tagesbericht/profilVerteilungV2.json";
// AUTOPILOT_REGEL (lib/autopilot/autopilot.js) n'est PAS importé : ce module tire supabase (garde H4 ④, REPRISE 15.12) ; l'hôte le donne dans quellen.autopilotRegel.
import { DROLE_LABEL } from "../../../lib/roles.js";

const liste = (x) => (Array.isArray(x) ? x : []);
const txt = (v) => (v == null ? "" : String(v).trim());
const istObj = (x) => !!x && typeof x === "object" && !Array.isArray(x);
const TAG = /^\d{4}-\d{2}-\d{2}$/;

export const NICHT_GEMESSEN = "nicht gemessen";
export const LOHN_FUNKTIONEN = Object.freeze(["personal_lohn"]);
const pname = (p) => (p ? DROLE_LABEL[p] || p : "");

export const LAEUFT_TEXT = Object.freeze({
  titel: "Was läuft?",
  laufen: "Gerade unterwegs",
  vorgaenge: "Vorgänge insgesamt",
  keinLauf: "Gerade läuft kein Ablauf.",
  zusehen: "Zusehen: der Zwilling arbeitet",
  platz: "Mein Platz",
  finden: "Alles finden",
  lohn: "Lohn: bleibt bei dir. Der Zwilling zeigt es nur.",
  stufe5: "Stufe 5 ist noch nicht freigeschaltet.",
  ohneLeseListe: "Abläufe konnten nicht geladen werden.",
});

// ce que le Zwilling fait d'un pas, selon l'« art » du cran (règle de l'app : ≤ 2 propose · 3 prépare et attend un Ja · ≥ 4 seul)
export const ART_TEXT = Object.freeze({
  aus: "Wie heute: du machst den Schritt selbst. Der Autopilot ist aus.",
  vorschlag: "Der Zwilling schlägt vor. Machen musst du.",
  ja: "Der Zwilling bereitet es vor und wartet auf dein Ja.",
  allein: "Der Zwilling macht es selbst. Du kannst widersprechen.",
  lohn: "Lohn: bleibt bei dir. Der Zwilling zeigt es nur.",
});

/** L'« art » d'un cran pour le domaine Abläufe, par la règle de l'app (AUTOPILOT_REGEL) ; null = inconnu. */
export function artVonStufe(n, { an = null, stufe5An = null, regel = null } = {}) {
  if (!Number.isInteger(n) || n < 1 || n > 5) return null;
  if (an === false) return "aus";
  if (an !== true) return null;
  if (n === 5 && stufe5An !== true) return null;
  if (!regel || !Number.isInteger(regel.ALLEIN) || !Number.isInteger(regel.NACH_JA)) return null;   // règle non transmise : inconnu
  if (n >= regel.ALLEIN) return "allein";
  if (n >= regel.NACH_JA) return "ja";
  return "vorschlag";
}

// ---------- qui tient un pas : Verteilung v2 (par Ablauf + numéro, ou par identité funktion_id + titel), sinon l'Abteilung ----------
function verteilungIndex(v) {
  const nachNr = new Map(), nachKennung = new Map(), offen = new Map();
  for (const o of liste(v && v.nicht_anwendbar)) if (o && o.ablauf_id) offen.set(`${o.ablauf_id}#${o.nr}`, txt(o.grund) || null);
  for (const a of liste(v && v.ablaeufe)) for (const s of liste(a && a.schritte)) {
    const ps = s.teile ? [...new Set(liste(s.teile).map((t) => txt(t.profil)).filter(Boolean))] : txt(s.profil) ? [txt(s.profil)] : [];
    nachNr.set(`${a.id}#${s.nr}`, ps);
    for (const k of liste(s.kennung)) nachKennung.set(`${txt(k.funktion_id)}|${txt(k.titel)}`, ps);
  }
  return { nachNr, nachKennung, offen };
}
const istLohnFunktion = (f) => LOHN_FUNKTIONEN.includes(txt(f)) || /lohn/i.test(txt(f));

export const UEBER_FUNKTION = "Wer die Funktion heute trägt";
function schrittProfile(ablaufId, s, VI) {
  const v = VI.nachNr.get(`${ablaufId}#${s.nr}`) || VI.nachKennung.get(`${txt(s.funktion_id)}|${txt(s.titel)}`);
  if (v && v.length) return { ps: v, quelle: "verteilung", ueberFunktion: false, grund: null };
  return { ps: [], quelle: "funktion", ueberFunktion: true, grund: VI.offen.get(`${ablaufId}#${s.nr}`) || null };
}

/** L'heure d'une tâche telle que la lecture la donne (aucune autre source) : ISO ou null. */
const ISO_ZEIT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/;
function zeitVon(a) { if (!istObj(a)) return null; for (const k of ["erledigtAm", "erledigt_am", "updated_at", "updatedAt"]) { const v = txt(a[k]); if (ISO_ZEIT.test(v)) return v; } return null; }

// ---------- « Was läuft? » : les dossiers en route (la même règle que netzCockpit.js#laufKarte) ----------
function dossierLesen({ kette, lage }, { heute, VI, profil }) {
  if (!istObj(kette) || kette.abgebrochen) return null;
  const z = liste(lage).filter(Boolean);
  if (!z.length) return null;
  const fertig = z.filter((x) => x.stand === "erledigt").length;
  if (fertig === z.length) return null;
  const m = (kette.kontext && kette.kontext.folge && kette.kontext.folge.modell) || {};
  const ablaufId = txt(m.id);
  const schritte = z.slice().sort((a, b) => Number(a.nr) - Number(b.nr)).map((s) => {
    const { ps, ueberFunktion, grund } = schrittProfile(ablaufId, s, VI);
    const lohn = istLohnFunktion(s.funktion_id) || ps.includes("lohn") || grund === "lohn";
    const frist = s.aufgabe && TAG.test(txt(s.aufgabe.deadline)) ? txt(s.aufgabe.deadline) : null;
    return { nr: Number(s.nr), titel: txt(s.titel), bei: txt(s.funktion_name) || txt(s.funktion_id) || "—", profile: lohn && !ueberFunktion ? ["lohn"] : ps, ueberFunktion, traeger: ueberFunktion ? UEBER_FUNKTION : null,
      stand: txt(s.stand) || null, frist, fristWerktage: Number.isFinite(Number(s.frist_werktage)) ? Number(s.frist_werktage) : null, lohn,
      ueberfaellig: s.stand === "offen" && !!frist && !!heute && frist < heute, am: zeitVon(s.aufgabe) };
  });
  const jetzt = schritte.find((s) => s.stand !== "erledigt") || null;
  // FIDÉLITÉ 16.12 : l'heure du dernier pas fait (la tâche du pas, lue telle quelle) ; absente → null (« Uhrzeit nicht gemessen »)
  const fertigAm = schritte.filter((s) => s.stand === "erledigt" && s.am).map((s) => s.am).sort().pop() || null;
  const i = jetzt ? schritte.indexOf(jetzt) : -1, naechster = i >= 0 ? schritte[i + 1] || null : null;
  const lohn = /lohn/i.test(ablaufId) || schritte.every((s) => s.lohn);
  const zustand = jetzt && jetzt.ueberfaellig ? "ueberfaellig" : jetzt && jetzt.stand === "wartet" ? "wartet" : "laeuft";
  return { art: "laeuft", key: txt(kette.id), ablauf: ablaufId || null, name: txt(m.name) || "Ablauf", fertig, gesamt: schritte.length,
    jetzt, naechster, zustand, seit: fertigAm, lohn: lohn || !!(jetzt && jetzt.lohn),
    duBistDran: !!(profil && jetzt && jetzt.profile.includes(profil)), bald: !!(profil && naechster && naechster.profile.includes(profil) && !(jetzt && jetzt.profile.includes(profil))),
    schritte };
}
const RANG = { ueberfaellig: 0, wartet: 1, laeuft: 2 };

/** Ce que le Zwilling fait sur un pas, au cran donné. */
function werMacht(schritt, art) {
  if (!schritt) return null;
  if (schritt.lohn) return { art: "lohn", text: ART_TEXT.lohn };
  if (schritt.stand === "erledigt") return { art: "erledigt", text: "Erledigt." };
  if (schritt.stand === "spaeter") return { art: "spaeter", text: "Kommt danach." };
  if (!art) return { art: null, text: `Wer handelt: ${NICHT_GEMESSEN}.` };
  return { art, text: ART_TEXT[art] };
}

// ---------- « Mein Platz » ----------
//  Source de la place d'un profil : son écran propre « Mein Regelkreis » (PROFIL_REGELKREISE, etape4/profilRegelkreis.js:32,
//  noms des maillons et conditions tels que cet écran les dit, profilRegelkreis.js:19-27). Sans elle : stundenKette.js.
//  Audit befund-profile.json (07c4f591f7) : la maquette se trompe ici ; on lit l'app, jamais la maquette.
const LEITUNG = ["chefin", "master"];
/** Les maillons du Mitarbeiter sur « Heute › Mein digitaler Zwilling » (src/modules/maHeute/maKette.js:40, ordre de la carte). */
export const MA_GLIEDER = Object.freeze(["Schicht", "Fahrt", "Unterkunft", "Material", "Dokumente"]);
const anOderNull = (v) => (typeof v === "boolean" ? v : null);
/** Les écrans propres d'un profil, tels que la prod les monte (Lage.jsx:435-436, cockpitAlle.js:27, DeinStand.jsx:193). */
function ansichtenVon(p, a) {
  const A = istObj(a) ? a : {};
  if (p === "mitarbeiter") return [
    { id: "ma.zwilling", titel: "Mein digitaler Zwilling", wo: "Heute", an: anOderNull(A.maZwilling), quelle: "src/modules/maHeute/components/DeinStand.jsx:193" },
    { id: "ma.alles", titel: "Mein digitaler Zwilling — Alles, was dich betrifft", wo: "Heute › Alles ansehen", an: anOderNull(A.maErweitert), quelle: "zwilling:ma_erweitert_1208" },
  ];
  return [
    { id: "regelkreis", titel: "Mein Regelkreis", wo: "Lage", an: anOderNull(A.regelkreis), quelle: "src/modules/smart/components/Lage.jsx:435" },
    { id: "mein_zwilling", titel: "Mein Zwilling", wo: "Lage", an: anOderNull(A.meinZwilling), quelle: "src/modules/smart/components/Lage.jsx:436" },
    LEITUNG.includes(p)
      ? { id: "cockpit", titel: "Cockpit", wo: "Tagesberichte › Team", an: anOderNull(A.cockpit), quelle: "src/modules/tagesbericht/components/NetzCockpit.jsx" }
      : { id: "cockpit", titel: "Cockpit · Mein Teil des Netzes", wo: "Tagesberichte", an: anOderNull(A.cockpit), quelle: "src/modules/tagesbericht/cockpitAlle.js:27" },
  ];
}
function maPlatz(laufend, ansichten) {
  return { art: "platz", profil: "mitarbeiter", name: "Mitarbeiter", lohn: false, rolle: null, regler: false,
    glieder: MA_GLIEDER.map((w, i) => ({ nr: i + 1, label: w })), bedingungen: [], ziele: { anzahl: 0, messbar: 0 },
    schritte: 0, ablaeufe: 0, weiterAn: [], dran: laufend ? [] : null, bald: laufend ? [] : null, duBistDran: laufend ? 0 : null,
    ansichten: ansichtenVon("mitarbeiter", ansichten),
    satz: `Du siehst auf „Heute“ deinen Stand: ${MA_GLIEDER.join(" · ")}. Einen Regelkreis mit Zielen hat nur ein Büro-Profil.` };
}
function platzLesen(p, { modelle, VI, glieder, bedingungen, laufend, regelkreise, rkNamen, ansichten }) {
  if (p === "mitarbeiter") return maPlatz(laufend, ansichten);
  const name = pname(p);
  const rk = istObj(regelkreise) && istObj(regelkreise[p]) ? regelkreise[p] : null;
  const gN = istObj(rkNamen) && istObj(rkNamen.glieder) ? rkNamen.glieder : null, bN = istObj(rkNamen) && istObj(rkNamen.bedingungen) ? rkNamen.bedingungen : null;
  let g = null, b = null;
  if (rk && gN && bN) {
    g = [...new Set([...liste(rk.glieder), ...(rk.glied ? [rk.glied] : [])])].map((k) => gN[k]).filter(Boolean).map((x) => ({ nr: x.nr, label: x.name })).sort((x, y) => x.nr - y.nr);
    b = rk.bedingung && bN[rk.bedingung] ? [{ key: rk.bedingung, label: bN[rk.bedingung] }] : [];
  } else {
    g = glieder ? glieder.filter((x) => x && x.profil === p).map((x) => ({ nr: x.nr, label: x.label })) : null;
    b = bedingungen ? bedingungen.filter((x) => x && x.profil === p).map((x) => ({ key: x.key, label: x.label })) : null;
  }
  const ziele = rk ? { anzahl: liste(rk.ziele).length, messbar: liste(rk.ziele).filter((z) => liste(z && z.regeln).length > 0).length } : null;
  let schritte = null, ablaeufe = null, weiterAn = null;
  if (modelle) {
    schritte = 0; const abl = new Set(), nach = {};
    for (const a of modelle) {
      const w = liste(a.schritte).slice().sort((x, y) => Number(x.nr) - Number(y.nr)).map((s) => schrittProfile(a.id, s, VI).ps);
      w.forEach((ps, n) => {
        if (!ps.includes(p)) return;
        schritte += 1; abl.add(a.id);
        const folge = w[n + 1] || [];
        for (const q of folge) if (q !== p && q !== "lohn") nach[q] = (nach[q] || 0) + 1; // garde:null-ok compteur (x || 0) + 1, pas une donnée absente
      });
    }
    ablaeufe = abl.size;
    weiterAn = Object.entries(nach).sort((x, y) => y[1] - x[1] || x[0].localeCompare(y[0])).map(([q, n]) => ({ profil: q, name: pname(q), anzahl: n }));
  }
  const dran = laufend ? laufend.filter((d) => d.duBistDran) : null, bald = laufend ? laufend.filter((d) => d.bald) : null;
  const lohn = p === "lohn";
  const halt = [g && g.length ? `Du hältst ${g.length === 1 ? "das Glied" : "die Glieder"} ${g.map((x) => `„${x.nr}. ${x.label}“`).join(" und ")}.` : "",
    b && b.length ? `Du lieferst die Bedingung ${b.map((x) => `„${x.label}“`).join(", ")}.` : "",
    rk && rk.regler ? "Du regelst das Gesamtziel." : "",
    g == null && b == null ? `Dein Glied: ${NICHT_GEMESSEN}.` : ""];
  const satz = lohn ? [...halt, "Die Lohnbuchhaltung bleibt außen. Der Zwilling zeigt ihre Schritte grau, spielt dort nichts durch und stellt dort nichts ein."].filter(Boolean).join(" ")
    : [...halt,
      ziele ? `${ziele.anzahl} ${ziele.anzahl === 1 ? "Ziel" : "Ziele"}, ${ziele.messbar} davon misst die App.` : `Deine Ziele: ${NICHT_GEMESSEN}.`,
      schritte == null ? `Deine Schritte: ${NICHT_GEMESSEN}.` : schritte ? `Du trägst ${schritte} ${schritte === 1 ? "Schritt" : "Schritte"} in ${ablaeufe} ${ablaeufe === 1 ? "Ablauf" : "Abläufen"}.` : "Du trägst keinen Schritt eines Ablaufs."]
      .filter(Boolean).join(" ");
  return { art: "platz", profil: p, name, lohn, rolle: rk ? txt(rk.rolle) : null, regler: !!(rk && rk.regler), glieder: g, bedingungen: b, ziele, schritte, ablaeufe, weiterAn,
    ansichten: ansichtenVon(p, ansichten),
    dran: dran ? dran.map((d) => d.key) : null, bald: bald ? bald.map((d) => d.key) : null,
    duBistDran: dran == null ? null : dran.length, satz };
}

// ---------- « Alles finden » : un index de tout ce que la ville montre ----------
export const FUND_GRUPPEN = Object.freeze([["profil", "Profile"], ["glied", "Kette der Stunde"], ["bedingung", "Bedingungen"], ["ablauf", "Abläufe"],
  ["schritt", "Schritte"], ["dossier", "Gerade unterwegs"], ["stufe", "Selbstständigkeit"], ["katalog", "Zeilen des Katalogs"]]);
const klein = (s) => txt(s).toLowerCase();
function indexBauen({ modelle, VI, glieder, bedingungen, laufend, stufen, katalog }) {
  const L = [], add = (gruppe, id, name, unter, lohn) => { if (txt(name)) L.push({ gruppe, id, name: txt(name), unter: txt(unter), text: klein(`${name} ${unter}`), lohn: !!lohn }); };
  Object.keys(DROLE_LABEL).forEach((p) => add("profil", `prof.${p}`, DROLE_LABEL[p], p === "lohn" ? "Lohn · nur sichtbar" : "Profil", p === "lohn"));
  liste(glieder).forEach((g) => add("glied", `g${g.nr}`, g.label, `Bahnhof ${g.nr} · ${pname(g.profil)}`, g.profil === "lohn"));
  liste(bedingungen).forEach((b) => add("bedingung", `bed.${b.key}`, b.label, `Bedingung · ${pname(b.profil)}`, false));
  liste(modelle).forEach((a) => {
    const lohnA = /lohn/i.test(txt(a.id));
    add("ablauf", `abl.${a.id}`, a.name || a.id, `${liste(a.schritte).length} Schritte`, lohnA);
    liste(a.schritte).forEach((s) => { const { ps, ueberFunktion, grund } = schrittProfile(a.id, s, VI), l = lohnA || istLohnFunktion(s.funktion_id) || ps.includes("lohn") || grund === "lohn";
      add("schritt", `abl.${a.id}#${s.nr}`, s.titel, `${a.name || a.id} · Schritt ${s.nr} · ${ueberFunktion ? UEBER_FUNKTION : ps.map(pname).join(", ")}`, l); });
  });
  liste(laufend).forEach((d) => add("dossier", `dossier.${d.key}`, d.name, `Schritt ${d.jetzt ? d.jetzt.nr : "—"} von ${d.gesamt}`, d.lohn));
  liste(stufen).forEach((s) => add("stufe", `stufe.${s.n}`, `Stufe ${s.n}: ${s.satz}`, "Selbstständigkeit", false));
  liste(katalog).forEach((z) => { const v = liste(z.v);
    add("katalog", `kat.${txt(z.id)}`, txt(z.e).replace(/^[^\p{L}\p{N}„(]+/u, ""), `${txt(z.d)}${v.length ? ` · ${v.slice(0, 3).map((p) => pname(p === "cockpit" ? "chefin" : p)).join(", ")}` : ""}`, v[0] === "lohn" || /lohn/i.test(txt(z.m))); });
  return L;
}

/** Chercher dans l'index : tous les mots doivent y être ; par groupe, d'abord ce qui commence par le mot, puis le plus court. */
export function finden(index, wort, { max = 7 } = {}) {
  const worte = klein(wort).split(/\s+/).filter(Boolean);
  if (!worte.length || klein(wort).length < 2) return { worte, gruppen: [], gesamt: 0 };
  const gef = liste(index).filter((x) => worte.every((w) => x.text.includes(w)));
  const gruppen = FUND_GRUPPEN.map(([g, titel]) => {
    const l = gef.filter((x) => x.gruppe === g).sort((x, y) => (klein(x.name).startsWith(worte[0]) ? 0 : 1) - (klein(y.name).startsWith(worte[0]) ? 0 : 1) || x.name.length - y.name.length || x.name.localeCompare(y.name));
    return l.length ? { gruppe: g, titel, anzahl: l.length, treffer: l.slice(0, max), weitere: Math.max(0, l.length - max) } : null;
  }).filter(Boolean);
  return { worte, gruppen, gesamt: gef.length };
}

// ============================================================
export function lesenLaeuft(quellen = {}, { profil = null, heute = "", cran = null } = {}) {
  const q = istObj(quellen) ? quellen : {};
  const nichtGemessen = [];
  const ng = (was, grund) => nichtGemessen.push({ was, text: `${was}: ${NICHT_GEMESSEN}`, grund });
  const tag = TAG.test(txt(heute)) ? txt(heute) : "";
  if (!tag) ng("Heute", "Kein Tag übergeben: „überfällig“ wird nicht geprüft.");

  const VI = verteilungIndex(istObj(q.verteilung) ? q.verteilung : VERTEILUNG_V2);
  const modelle = Array.isArray(q.modelle) ? q.modelle.filter((a) => a && !a.archiviert) : null;
  if (!modelle) ng("Vorlagen der Abläufe", "ablaufRepository.lesen() nicht gelesen.");
  const glieder = Array.isArray(q.glieder) ? q.glieder : null, bedingungen = Array.isArray(q.bedingungen) ? q.bedingungen : null;
  if (!glieder) ng("Kette der Stunde", "GLIEDER nicht übergeben.");
  if (!bedingungen) ng("Bedingungen", "BEDINGUNGEN nicht übergeben.");
  const stufenQ = Array.isArray(q.stufen) ? q.stufen : null;
  if (!stufenQ) ng("Stufen", "SELBST_STUFEN nicht übergeben.");

  // --- la lecture « Läuft gerade » ---
  const l = q.liste, gelesen = istObj(l) && !l.fehler && Array.isArray(l.ketten);
  if (!gelesen) ng("Läuft gerade", LAEUFT_TEXT.ohneLeseListe);
  const ketten = gelesen ? l.ketten : null;
  const prof = txt(profil) || null;
  const laufend = ketten ? ketten.map((k) => dossierLesen(k || {}, { heute: tag, VI, profil: prof })).filter(Boolean)
    .sort((a, b) => RANG[a.zustand] - RANG[b.zustand] || a.name.localeCompare(b.name) || a.key.localeCompare(b.key)) : null;
  const zaehl = (f) => (ketten ? ketten.filter((k) => k && istObj(k.kette) && f(k)).length : null);
  const vorgaenge = ketten ? ketten.length : null;
  const abgebrochen = zaehl((k) => !!k.kette.abgebrochen);
  const abgeschlossen = zaehl((k) => !k.kette.abgebrochen && liste(k.lage).length > 0 && liste(k.lage).every((z) => z && z.stand === "erledigt"));

  // --- le cran (Selbstständigkeit du domaine Abläufe) ---
  const ap = istObj(q.autopilot) ? q.autopilot : null, an = ap && typeof ap.an === "boolean" ? ap.an : null;
  if (an == null) ng("Autopilot", "autopilotAn(\"netz\") nicht gelesen.");
  const stufe5An = typeof q.stufe5An === "boolean" ? q.stufe5An : null;
  const appStufe = ap && Number.isInteger(ap.stufe) ? ap.stufe : null;
  const n = Number.isInteger(cran) && cran >= 1 && cran <= 5 ? cran : appStufe;
  if (n == null) ng("Stufe", "Keine Stufe gewählt und keine aus der App gelesen.");
  const art = n == null ? null : artVonStufe(n, { an, stufe5An, regel: istObj(q.autopilotRegel) ? q.autopilotRegel : null });
  const stufen = (stufenQ || [1, 2, 3, 4, 5].map((k) => ({ n: k, satz: null }))).map((s) => {
    const a = artVonStufe(s.n, { an, stufe5An, regel: istObj(q.autopilotRegel) ? q.autopilotRegel : null });
    return { art: "stufe", n: s.n, satz: s.satz ? txt(s.satz) : NICHT_GEMESSEN, gewaehlt: s.n === n, ausDerApp: s.n === appStufe,
      wirkung: a, text: s.n === 5 && an === true && stufe5An !== true ? LAEUFT_TEXT.stufe5 : a ? ART_TEXT[a] : `Wirkung: ${NICHT_GEMESSEN}.` };
  });

  // --- « Zusehen » : les pas de chaque dossier, dans l'ordre (les plus pressés d'abord), et qui agit au cran choisi ---
  const zusehen = laufend ? laufend.flatMap((d) => d.schritte.map((s) => ({ art: "zusehen", dossier: d.key, name: d.name, nr: s.nr, titel: s.lohn ? "Lohn · nur sichtbar" : s.titel,
    bei: s.lohn ? DROLE_LABEL.lohn : s.bei, traeger: s.traeger, stand: s.stand, lohn: s.lohn, jetzt: !!(d.jetzt && d.jetzt.nr === s.nr), wer: werMacht(s, d.lohn ? "lohn" : art) })))
    .map((x, i) => ({ ...x, folge: i + 1 })) : null;

  const eintraegeLaufen = laufend ? laufend.map((d) => ({ ...d, wer: werMacht(d.jetzt, d.lohn ? "lohn" : art),
    satz: `${d.name}: Schritt ${d.jetzt ? d.jetzt.nr : "—"} von ${d.gesamt}${d.jetzt ? ` · bei ${d.jetzt.lohn ? DROLE_LABEL.lohn : d.jetzt.bei}` : ""}${d.zustand === "ueberfaellig" ? " · überfällig" : d.zustand === "wartet" ? " · wartet auf die Weitergabe" : ""}.` })) : [];

  // --- « Mein Platz » ---
  let platz = null;
  if (prof) {
    const regelkreise = istObj(q.regelkreise) ? q.regelkreise : null, rkNamen = istObj(q.regelkreisNamen) ? q.regelkreisNamen : null;
    if (prof !== "mitarbeiter" && (!regelkreise || !rkNamen)) ng("Mein Regelkreis", "PROFIL_REGELKREISE nicht übergeben: Glieder aus stundenKette.js, Rolle und Ziele unbekannt.");
    if (!istObj(q.ansichten)) ng("Eigene Bildschirme", "Ob „Mein Regelkreis“, „Mein Überblick“ und das Cockpit montiert sind, wurde nicht übergeben.");
    if (!DROLE_LABEL[prof] && prof !== "mitarbeiter") ng("Mein Platz", `Profil „${prof}“ ist in der App unbekannt.`);
    else platz = platzLesen(prof, { modelle, VI, glieder, bedingungen, laufend, regelkreise, rkNamen, ansichten: q.ansichten });
  }

  // --- « Alles finden » ---
  const kat = q.katalog, katOk = istObj(kat) && !kat.fehler && Array.isArray(kat.zeilen);
  if (!katOk) ng("Zeilen des Katalogs", "katalogLesen() nicht gelesen: „Alles finden“ sucht ohne den Katalog.");
  const index = indexBauen({ modelle, VI, glieder, bedingungen, laufend, stufen: stufenQ, katalog: katOk ? kat.zeilen : null });

  const zahlen = {
    laeuft: laufend ? laufend.length : null,          // = netzCockpit.js#cockpitSicht().laufen.length (Netz-Cockpit « Läuft gerade »)
    vorgaenge,                                         // = digzwLage.js#ablaufLage « laufende Abläufe » (liste.ketten.length)
    abgeschlossen, abgebrochen,
    ueberfaellig: laufend ? laufend.filter((d) => d.zustand === "ueberfaellig").length : null,
    wartet: laufend ? laufend.filter((d) => d.zustand === "wartet").length : null,
    duBistDran: laufend && prof ? laufend.filter((d) => d.duBistDran).length : null,
    bald: laufend && prof ? laufend.filter((d) => d.bald).length : null,
    vorlagen: modelle ? modelle.length : null,
    ueberFunktion: modelle ? modelle.reduce((n, a) => n + liste(a.schritte).filter((x) => schrittProfile(a.id, x, VI).ueberFunktion).length, 0) : null,   // pas sans profil v2 : « Wer die Funktion heute trägt »
    gefunden: index.length,
  };
  const satz = !laufend ? `Läuft gerade: ${NICHT_GEMESSEN}.` : !laufend.length ? LAEUFT_TEXT.keinLauf
    : `${laufend.length} ${laufend.length === 1 ? "Ablauf ist" : "Abläufe sind"} unterwegs (von ${vorgaenge} Vorgängen insgesamt: ${abgeschlossen} abgeschlossen, ${abgebrochen} abgebrochen).`;

  return {
    stand: { tag: tag || null, profil: prof, cran: n, cranAusDerApp: appStufe, art, autopilot: an, gelesen: { liste: gelesen, modelle: !!modelle, katalog: katOk }, zahlen, satz },
    eintraege: [...eintraegeLaufen, ...stufen, ...(zusehen || []), ...(platz ? [platz] : [])],
    laeuft: eintraegeLaufen, stufen, zusehen, platz, index,
    nichtGemessen,
  };
}
