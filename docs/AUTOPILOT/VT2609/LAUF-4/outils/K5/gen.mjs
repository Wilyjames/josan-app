// K5 · générateur des gestes MÉCANIQUES des jours 1 à 7 (familles répétitives
// et passes de couverture), et liste des gestes en prose laissés aux agents.
// Usage : node gen.mjs <repo> <outdir>
import { readFileSync, writeFileSync, existsSync, readdirSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const REPO = process.argv[2];
const OUT = process.argv[3];
const K5 = new URL(".", import.meta.url).pathname;
mkdirSync(OUT, { recursive: true });

const J = (p) => JSON.parse(readFileSync(join(REPO, p), "utf8"));
const DB = J("docs/AUTOPILOT/VT2609/DREHBUCH-14-TAGE.json");
const DS = J("src/__tests__/vt2609/welt/datensatz.json");
const GS = J("src/diagnose/gate-sweep.json");
const TAGE = DB.tage.slice(0, 7);

// ---------- portes et contrôles ----------
const TORE = new Map(GS.tore.map((t) => [t.porte, t]));
const PASSAGE = ["GOOD ACTOR", "DOUBLE CLICK", "IDEMPOTENCE", "AUDIT", "NOTIFICATION"];
const kontrollenVon = (tor) => {
  const t = TORE.get(tor);
  if (!t || !t.schreibend) return [];
  return PASSAGE.filter((k) => t.kontrollen[k] && t.kontrollen[k].stand === "gruen");
};

// ---------- le monde ----------
const MA = new Map(DS.mitarbeiter.map((m) => [m.testRolle, m]));
const MAID = new Map(DS.mitarbeiter.map((m) => [m.id, m]));
const BS = new Map(DS.baustellen.map((b) => [b.key, b]));
const BSNAME = new Map(DS.baustellen.map((b) => [b.name, b]));
const FZ = new Map(DS.fahrzeuge.map((f) => [f.kennzeichen, f]));
const ART = new Map(DS.material.artikel.map((a) => [a.name, a]));
const FUEL = new Map(DS.kosten.filter((k) => k.quelle === "kraftstoff").map((k) => [k.nr, k]));
const konto = (profil, M) => (profil === "mitarbeiter" ? `p-vt2609-${M.toLowerCase()}` : `p-rolle-${profil}`);
const akteur = (profil, M) => ({ profil, konto: konto(profil, M) });

// ---------- l'horloge ----------
const hm = (s) => { const [h, m] = s.split(":").map(Number); return h * 60 + m; };
const fmt = (min) => `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;
class Spur { constructor(start, schritt = 1) { this.t = hm(start); this.s = schritt; } next(n = 1) { const r = this.t; this.t += this.s * n; return r; } }

// ---------- la torkarte des fonctions (relevé Sonnet) ----------
const TK = new Map();
const tkDir = join(K5, "torkarte");
if (existsSync(tkDir)) for (const f of readdirSync(tkDir).filter((n) => n.endsWith(".json"))) {
  try { for (const e of JSON.parse(readFileSync(join(tkDir, f), "utf8"))) TK.set(e.deckt, e); } catch { /* fichier en cours */ }
}
const ABD = new Map(J("src/diagnose/seiten-abdeckung.json").zeilen.map((z) => [`funktion:${z.szenario}`, z]));
const ANKER = new Set(readFileSync(join(K5, "anker-welt.txt"), "utf8").split("\n"));

const tagFiles = {};
const offen = {};
const stats = { familien: {}, couverture: 0, offen: 0 };
const zaehle = (f) => { stats.familien[f] = (stats.familien[f] || 0) + 1; };

for (const T of TAGE) { tagFiles[T.datum] = []; offen[T.datum] = []; }
// le Mitarbeiter qui joue les passes de couverture du jour : un homme qui travaille ce jour-là, tournant d'un jour à l'autre
const COUV_MA = {};
TAGE.forEach((T, n) => {
  const arbeiten = DS.mitarbeiter.filter((m) => (DS.kalender.mitarbeiter[m.id].sonder || []).some((s) => s.datum === T.datum)).map((m) => m.testRolle);
  COUV_MA[T.datum] = arbeiten.length ? arbeiten[(n * 2) % arbeiten.length] : "M01";
});
// le contexte du monde d'un geste de couverture : l'homme du jour, sa Schicht, son véhicule, le mois
const KONTEXT = {};
for (const T of TAGE) {
  const M = COUV_MA[T.datum]; const ma = MA.get(M);
  const s = (DS.kalender.mitarbeiter[ma.id].sonder || []).find((x) => x.datum === T.datum) || {};
  const b = BS.get(s.baustelle) || DS.baustellen[0];
  const zu = DS.fahrzeugZuordnung.find((z) => z.maId === ma.id);
  const fz = zu ? DS.fahrzeuge.find((f) => f.id === zu.fahrzeugId) : DS.fahrzeuge[0];
  KONTEXT[T.datum] = { datum: T.datum, monat: T.datum.slice(0, 7), mitarbeiter: M, name: ma.name, baustelle: b.name, anr: b.anr, kunde: b.kunde,
    ...(s.von ? { schicht: `${s.von}-${s.bis}`, funktion: s.funktion } : {}), fahrzeug: fz.kennzeichen };
}
const eingabeVon = (tag, tor, label) => {
  const k = KONTEXT[tag]; const mod = String(tor).split(".")[0];
  const e = { datum: k.datum };
  if (/material/i.test(mod)) Object.assign(e, { artikel: "VT2609 Absperrmaterial", menge: 1, baustelle: k.baustelle, mitarbeiter: k.mitarbeiter });
  else if (/fuhrpark|kraftstoff/i.test(mod)) Object.assign(e, { fahrzeug: k.fahrzeug, mitarbeiter: k.mitarbeiter, baustelle: k.baustelle });
  else if (/unterkunft|distanz|entscheidung/i.test(mod)) Object.assign(e, { unterkunft: "VT2609-U01 Mannheim", mitarbeiter: k.mitarbeiter, monat: k.monat });
  else if (/lohn|buero|abschluss|statistik|rechnung|wirtschaft/i.test(mod)) Object.assign(e, { monat: k.monat, mitarbeiter: k.mitarbeiter, baustelle: k.baustelle });
  else if (/verwaltung|dossier|dokument|datencenter|dateien/i.test(mod)) Object.assign(e, { mitarbeiter: k.mitarbeiter, name: k.name });
  else Object.assign(e, { mitarbeiter: k.mitarbeiter, baustelle: k.baustelle, anr: k.anr, ...(k.schicht ? { schicht: k.schicht } : {}) });
  e.text = `VT2609 · ${label}`;
  return e;
};
const REZ = JSON.parse(readFileSync(join(K5, "rezepte.json"), "utf8"));
const fnVon = (anker) => { for (const [k, z] of ABD) if (z.anker === anker) return k; return null; };
const FN = (...ankers) => ankers.map(fnVon).filter(Boolean);
for (const T of TAGE) {
  const tag = T.datum;
  const G = tagFiles[tag];
  const at = (min, t = tag) => `${t}T${fmt(min)}`;
  const nextDay = (iso) => { const d = new Date(`${iso}T12:00:00`); d.setDate(d.getDate() + 1); return d.toISOString().slice(0, 10); };
  const L = {
    schicht: new Spur("04:30"), fg: new Spur("05:00"), bestaet: new Spur("05:15"),
    vorschussMa: new Spur("06:40"), krankMa: new Spur("05:45"), fuelMa: new Spur("06:30"),
    material: new Spur("07:00"), schulung: new Spur("07:30"), fuelFrei: new Spur("07:30"),
    kfz: new Spur("08:00"), krankGf: new Spur("08:30"), belegPruef: new Spur("09:00"),
    vorschussGf: new Spur("09:30"), abzug: new Spur("10:00", 2), statist: new Spur("11:00"),
    upMa: new Spur("12:00"), buero: new Spur("14:00", 2), beleg: new Spur("19:30"),
  };
  const herk = (p, i) => `DREHBUCH-14-TAGE.json#${tag}/${p}/${i}`;
  const push = (g) => { tagFiles[g.tag].push(g); return g; };
  const base = (o) => ({ quelle: "v3", tag, banc: { spielbar: true }, ecran: { spielbar: true }, ...o });

  // un premier passage pour les Schichten (le reste en dépend)
  const schichtId = new Map(); // `${M}|${B}|${von}` → id
  for (const [p, liste] of Object.entries(T.profile)) liste.forEach((g, i) => {
    if (p !== "einsatzleiter") return;
    const m = g.text.match(/^Schicht (M\d\d) · (VT2609-B0\d) [^·]+ · ([^·]+?) · (\d\d:\d\d)-(\d\d:\d\d)/);
    if (!m) return;
    const [, M, , funktion, von, bis] = m;
    const B = g.ref.baustelle; const b = BS.get(B); const ma = MA.get(M);
    const id = `${tag}|einsatzleiter|schicht-setzen|${M}-${B}-${von.replace(":", "")}#v3`;
    schichtId.set(`${M}|${B}|${von}`, id);
    const ausgleich = /Ausgleich dérivé/.test(g.text);
    push(base({
      id, uhr: at(L.schicht.next()), akteur: akteur("einsatzleiter"),
      herkunft: herk(p, i), tor: "planungRepository.writeWeekZusammengefuehrt",
      torOrt: "src/data/repositories/planung.js:812", aufruf: "src/legacy/App.jsx:2329",
      eingabe: { datum: tag, baustelle: b.name, anr: b.anr, kunde: b.kunde, mitarbeiter: M, name: ma.name,
        funktion: funktion.trim(), von, bis, abgerechnetAls: "", ...(ausgleich ? { ausgleich: true } : {}) },
      erwartet: { ergebnis: "ok", werte: [{ was: `Schicht ${M} ${tag} ${B}`, wert: `${von}-${bis} · ${funktion.trim()}` }] },
      lesen: [
        { profil: "einsatzleiter", schirm: "plan", anker: "wochenplan.zeile", wert: `${von}-${bis}` },
        { profil: "mitarbeiter", schirm: "plan", anker: "mitarbeiter-schicht-bestaetigen", zustand: "offen" },
        { profil: "fahrgemeinschaft", schirm: "fahrgemeinschaft", anker: "fg.vorschlag" },
      ],
      kontrollen: kontrollenVon("planungRepository.writeWeekZusammengefuehrt"),
      deckt: ["tor:planungRepository.writeWeekZusammengefuehrt", ...FN("einsatzleiter-plan-equipe-affecter")],
      kette: "T1", glied: 1,
      text: g.text,
    }));
    zaehle("schicht-setzen");
  });

  for (const [p, liste] of Object.entries(T.profile)) liste.forEach((g, i) => {
    const t = g.text;
    let m;
    const H = herk(p, i);
    const offenGeben = (teil = []) => { offen[tag].push({ herkunft: H, profil: p, index: i, ...g, schonStrukturiert: teil }); stats.offen += 1; };

    // — Schicht : déjà fait
    if (p === "einsatzleiter" && /^Schicht M\d\d · VT2609/.test(t)) return;

    // — la Schicht du Mitarbeiter : Bestätigung, Anwesenheit, Feierabend, Durchführung
    if (p === "mitarbeiter" && (m = t.match(/^(M\d\d) confirme sa Schicht \((B0\d) (\d\d:\d\d)-(\d\d:\d\d)\), Check-in, Feierabend ; l'Einsatzleitung constate \(Durchführung\)$/))) {
      const [, M, B, von, bis] = m; const ma = MA.get(M); const b = BS.get(B);
      const sid = schichtId.get(`${M}|${B}|${von}`);
      const obj = `${M}-${B}-${von.replace(":", "")}`;
      const nacht = hm(bis) <= hm(von);
      const tc = L.bestaet.next();
      const uU = Math.max(hm(von) - 15, tc + 1);
      const uV = Math.max(hm(von), uU + 1);
      const ende = hm(bis);
      const tagEnde = nacht ? nextDay(tag) : tag;
      const idB = `${tag}|mitarbeiter|schicht-bestaetigen|${obj}#v3`;
      push(base({
        id: idB, uhr: at(tc), akteur: akteur("mitarbeiter", M), herkunft: H,
        tor: "bestaetigungRepository.antwort", torOrt: "src/modules/bestaetigung/repository.js:303", aufruf: "src/legacy/App.jsx:12529",
        eingabe: { datum: tag, baustelle: b.name, schicht: `${von}-${bis}`, antwort: "bestaetigt", name: ma.name },
        erwartet: { ergebnis: "ok", werte: [{ was: `Bestätigung ${M} ${tag}`, wert: "bestätigt" }] },
        lesen: [
          { profil: "mitarbeiter", schirm: "plan", anker: "mitarbeiter-schicht-bestaetigen", zustand: "bestätigt" },
          { profil: "einsatzleiter", schirm: "plan", anker: "wochenplan.zeile", zustand: "bestätigt" },
          { profil: "einsatzleiter", schirm: "unbest", anker: "einsatzleiter-unbest-board-lecture", zustand: "bestätigt" },
          { profil: "verwaltung", schirm: "bestaetigungen", anker: "verwaltung-bestaetigungen" },
        ].filter((l) => ANKER.has(l.anker)),
        kontrollen: kontrollenVon("bestaetigungRepository.antwort"),
        deckt: ["tor:bestaetigungRepository.antwort", "funktion:BE|mitarbeiter|mitarbeiter-schicht-bestaetigen", "ma-tab:plan"],
        nach: sid ? [sid] : [], kette: "T1", glied: 2,
        text: `${M} confirme sa Schicht (${B} ${von}-${bis})`,
      }));
      const anw = (st, min, tg, label) => {
        const id = `${tg}|mitarbeiter|anwesenheit-${st}|${obj}#v3`;
        push({ ...base({
          id, tag: tg, uhr: at(min, tg), akteur: akteur("mitarbeiter", M), herkunft: H,
          tor: "App.mutiereAnwesen", torImSweep: false, torOrt: "src/legacy/App.jsx:2105", aufruf: "src/legacy/App.jsx:20345",
          eingabe: { schicht: `${tag} ${B} ${von}-${bis}`, status: st },
          erwartet: { ergebnis: "ok", werte: [{ was: `Anwesenheit ${M}`, wert: label }] },
          lesen: [
            { profil: "mitarbeiter", schirm: "heute", anker: "mitarbeiter-anwesenheit", zustand: label },
            { profil: "einsatzleiter", schirm: "durchfuehrung", anker: "df.zeile", zustand: label },
          ],
          kontrollen: [],
          deckt: ["funktion:BE|mitarbeiter|mitarbeiter-anwesenheit", "ma-tab:heute"],
          nach: [st === "unterwegs" ? idB : `${tag}|mitarbeiter|anwesenheit-${st === "vorort" ? "unterwegs" : "vorort"}|${obj}#v3`],
          kette: "T1", glied: 3,
          text: `${M} meldet « ${label} » (${B} ${von}-${bis})`,
        }) });
        return id;
      };
      anw("unterwegs", uU, tag, "unterwegs");
      anw("vorort", uV, tag, "vor Ort");
      const idF = anw("feierabend", ende, tagEnde, "Feierabend");
      const idD = `${tagEnde}|einsatzleiter|durchfuehrung-feststellen|${obj}#v3`;
      push({ ...base({
        id: idD, tag: tagEnde, uhr: at(Math.min(ende + 15, 23 * 60 + 59), tagEnde), akteur: akteur("einsatzleiter"), herkunft: H,
        tor: "durchfuehrungRepository.setzen", torOrt: "src/modules/durchfuehrung/repository.js:232",
        aufruf: "src/modules/durchfuehrung/components/DurchfuehrungBoard.jsx:212",
        eingabe: { schicht: `${tag} ${B} ${von}-${bis}`, name: ma.name, status: "durchgefuehrt", schichtDatum: tag },
        erwartet: { ergebnis: "ok", werte: [{ was: `Durchführung ${M} ${tag}`, wert: "durchgeführt" }] },
        lesen: [
          { profil: "einsatzleiter", schirm: "durchfuehrung", anker: "df.durchgefuehrt", zustand: "durchgeführt" },
          { profil: "lohn", schirm: "lohnauto", anker: "lohn-monat-ouvrir" },
          { profil: "statistiker", schirm: "finanzen", anker: "statistiker-pilotage" },
        ].filter((l) => ANKER.has(l.anker)),
        kontrollen: kontrollenVon("durchfuehrungRepository.setzen"),
        deckt: ["tor:durchfuehrungRepository.setzen", "ansicht:durchfuehrung"],
        nach: [idF], kette: "T1", glied: 4,
        text: `L'Einsatzleitung constate la Durchführung de la Schicht ${M} (${B} ${von}-${bis})`,
      }) });
      zaehle("schicht-mitarbeiter");
      return;
    }

    // — Bürotag (Lohn)
    if (p === "lohn" && (m = t.match(/^Bürotag (M\d\d) (\d\d:\d\d)-(\d\d:\d\d), saisi puis CONTRÔLÉ/))) {
      const [, M, von, bis] = m; const ma = MA.get(M);
      const t1 = L.buero.next();
      const id1 = `${tag}|lohn|buero-eintragen|${M}#v3`;
      push(base({ id: id1, uhr: at(t1), akteur: akteur("lohn"), herkunft: H,
        tor: "bueroRepository.eintragen", torOrt: "src/modules/lohn/buero.js:208", aufruf: "src/modules/lohn/components/BueroTab.jsx:370",
        eingabe: { maId: ma.id, mitarbeiter: M, datum: tag, von, bis, notiz: "Bürotag" },
        erwartet: { ergebnis: "ok", werte: [{ was: `Büro ${M} ${tag}`, wert: `${von}-${bis}` }] },
        lesen: [{ profil: "lohn", schirm: "lohnauto", anker: "lohn-buero-eintragen", wert: `${von}-${bis}` }],
        kontrollen: kontrollenVon("bueroRepository.eintragen"),
        deckt: ["tor:bueroRepository.eintragen"], kette: "T8", glied: 2,
        text: `Bürotag ${M} ${von}-${bis} saisi` }));
      push(base({ id: `${tag}|lohn|buero-pruefen|${M}#v3`, uhr: at(t1 + 1), akteur: akteur("lohn"), herkunft: H,
        tor: "bueroRepository.pruefen", torOrt: "src/modules/lohn/buero.js:373", aufruf: "src/modules/lohn/components/BueroTab.jsx:650",
        eingabe: { mitarbeiter: M, datum: tag, eintrag: `${von}-${bis}` },
        erwartet: { ergebnis: "ok", werte: [{ was: `Büro ${M} ${tag}`, wert: "geprüft" }] },
        lesen: [{ profil: "lohn", schirm: "lohnauto", anker: "lohn-buero-pruefen", zustand: "geprüft" },
          { profil: "lohn", schirm: "lohnauto", anker: "lohn-monat-ouvrir" }],
        kontrollen: kontrollenVon("bueroRepository.pruefen"),
        deckt: ["tor:bueroRepository.pruefen"], nach: [id1], kette: "T8", glied: 2,
        text: `Bürotag ${M} ${von}-${bis} contrôlé (bloc 15)` }));
      zaehle("buero"); return;
    }

    // — Kraftstoff-Anfrage (prose sous l'Einsatzleitung ; l'app l'envoie depuis l'écran de l'homme)
    if (p === "einsatzleiter" && (m = t.match(/^Kraftstoff-Anfrage nr (\d+) pour (M\d\d), (VT2609-B0\d) [^,·]+(?:, (\d+) €)? · (.+)$/))) {
      const [, nr, M, , betrag, fall] = m; const k = FUEL.get(+nr); const ma = MA.get(M); const b = BS.get(k.baustelle);
      push(base({ id: `${tag}|mitarbeiter|kraftstoff-anfrage|nr${nr}#v3`, uhr: at(L.fuelMa.next()), akteur: akteur("mitarbeiter", M), herkunft: H,
        tor: "kraftstoffRepository.einreichen", torOrt: "src/modules/kraftstoff/repository.js:2325", aufruf: "src/modules/kraftstoff/hooks.js:58",
        eingabe: { maId: ma.id, betragVorschlag: k.refus ? 100 : k.betrag, grund: k.bezeichnung, schicht: { baustelle: b.name, datum: tag }, anr: b.anr },
        erwartet: { ergebnis: "ok", werte: [{ was: `Anfrage nr ${nr}`, wert: `${k.refus ? 100 : k.betrag},00 €` }] },
        lesen: [{ profil: "kraftstoff", schirm: "fuel", anker: "kraftstoff-annehmen", zustand: "offen" },
          { profil: "mitarbeiter", schirm: "heute", anker: "mitarbeiter-kraftstoff-anfrage" }].filter((l) => ANKER.has(l.anker)),
        kontrollen: kontrollenVon("kraftstoffRepository.einreichen"),
        deckt: ["tor:kraftstoffRepository.einreichen", "funktion:BE|mitarbeiter|mitarbeiter-kraftstoff-anfrage"].filter((d) => !d.startsWith("funktion") || ABD.has(d)),
        kette: "T3", glied: 1,
        notiz: "La prose range cette Anfrage sous l'Einsatzleitung ; l'app l'envoie depuis l'écran du Mitarbeiter (kalender.js, 17.09.2026 : l'Einsatzleitung n'a pas la vue « fuel »). Le geste est donc joué sous le compte de l'homme.",
        text: `${M} envoie la Kraftstoff-Anfrage nr ${nr} (${b.name}${k.refus ? "" : ", " + k.betrag + " €"} · ${fall})` }));
      zaehle("kraftstoff-anfrage"); return;
    }
    if (p === "kraftstoff" && (m = t.match(/^Anfrage nr (\d+) libérée : (\d+) €$/))) {
      const [, nr, betrag] = m; const k = FUEL.get(+nr); const M = MAID.get(k.maId).testRolle;
      push(base({ id: `${tag}|kraftstoff|anfrage-annehmen|nr${nr}#v3`, uhr: at(L.fuelFrei.next()), akteur: akteur("kraftstoff"), herkunft: H,
        tor: "kraftstoffRepository.annehmen", torOrt: "src/modules/kraftstoff/repository.js:2480", aufruf: "src/modules/kraftstoff/hooks.js:195",
        eingabe: { anfrage: `nr ${nr}`, mitarbeiter: M, betragFreigegeben: +betrag, notiz: k.fall },
        erwartet: { ergebnis: "ok", werte: [{ was: `Freigabe nr ${nr}`, wert: `${betrag},00 €` }] },
        lesen: [{ profil: "kraftstoff", schirm: "fuel", anker: "kraftstoff-annehmen", zustand: "freigegeben" },
          { profil: "mitarbeiter", schirm: "heute", anker: "mitarbeiter-kraftstoff-anfrage", zustand: "freigegeben" }].filter((l) => ANKER.has(l.anker)),
        kontrollen: kontrollenVon("kraftstoffRepository.annehmen"),
        deckt: ["tor:kraftstoffRepository.annehmen", ...FN("kraftstoff-annehmen")],
        nach: (tag === k.datum) ? [`${tag}|mitarbeiter|kraftstoff-anfrage|nr${nr}#v3`] : [],
        kette: "T3", glied: 3, text: t }));
      zaehle("kraftstoff-annehmen"); return;
    }
    if (p === "kraftstoff" && (m = t.match(/^Anfrage nr (\d+) REFUSÉE : (.+)$/))) {
      const [, nr, fall] = m; const k = FUEL.get(+nr); const M = MAID.get(k.maId).testRolle;
      push(base({ id: `${tag}|kraftstoff|anfrage-ablehnen|nr${nr}#v3`, uhr: at(L.fuelFrei.next()), akteur: akteur("kraftstoff"), herkunft: H,
        tor: "kraftstoffRepository.ablehnen", torOrt: "src/modules/kraftstoff/repository.js:2497", aufruf: "src/modules/kraftstoff/hooks.js:196",
        eingabe: { anfrage: `nr ${nr}`, mitarbeiter: M, grund: k.fall },
        erwartet: { ergebnis: "ok", werte: [{ was: `Anfrage nr ${nr}`, wert: "abgelehnt" }] },
        lesen: [{ profil: "mitarbeiter", schirm: "heute", anker: "mitarbeiter-kraftstoff-anfrage", zustand: "abgelehnt" }].filter((l) => ANKER.has(l.anker)),
        kontrollen: kontrollenVon("kraftstoffRepository.ablehnen"),
        deckt: ["tor:kraftstoffRepository.ablehnen"], nach: [`${tag}|mitarbeiter|kraftstoff-anfrage|nr${nr}#v3`],
        kette: "T3", glied: 3, text: t }));
      zaehle("kraftstoff-ablehnen"); return;
    }
    if (p === "mitarbeiter" && (m = t.match(/^(M\d\d) dépose le Tankbeleg de l'Anfrage nr (\d+) : (\d+) €$/))) {
      const [, M, nr, beleg] = m; const k = FUEL.get(+nr);
      push(base({ id: `${tag}|mitarbeiter|tankbeleg-einreichen|nr${nr}#v3`, uhr: at(L.beleg.next()), akteur: akteur("mitarbeiter", M), herkunft: H,
        tor: "kraftstoffRepository.belegEinreichen", torOrt: "src/modules/kraftstoff/repository.js:2371", aufruf: "src/modules/kraftstoff/hooks.js:63",
        eingabe: { anfrage: `nr ${nr}`, belegBetrag: +beleg, tankstelle: "Shell A5", foto: "VT2609-Tankbeleg.jpg" },
        erwartet: { ergebnis: "ok", werte: [{ was: `Tankbeleg nr ${nr}`, wert: `${beleg},00 €` }] },
        lesen: [{ profil: "kraftstoff", schirm: "fuel", anker: "kraftstoff-tankbeleg-pruefen", wert: `${beleg},00 €` }].filter((l) => ANKER.has(l.anker)),
        kontrollen: kontrollenVon("kraftstoffRepository.belegEinreichen"),
        deckt: ["tor:kraftstoffRepository.belegEinreichen", ...FN("mitarbeiter-kraftstoff-beleg")], kette: "T3", glied: 4, text: t }));
      zaehle("tankbeleg"); return;
    }
    if (p === "kraftstoff" && (m = t.match(/^Beleg nr (\d+) contrôlé : (\d+) €/))) {
      const [, nr, beleg] = m; const k = FUEL.get(+nr);
      push(base({ id: `${tag}|kraftstoff|beleg-pruefen|nr${nr}#v3`, uhr: at(L.belegPruef.next()), akteur: akteur("kraftstoff"), herkunft: H,
        tor: "kraftstoffRepository.belegPruefen", torOrt: "src/modules/kraftstoff/repository.js:2510", aufruf: "src/modules/kraftstoff/hooks.js:203",
        eingabe: { beleg: `nr ${nr}`, betragFinal: +beleg },
        erwartet: { ergebnis: "ok", werte: [{ was: `Beleg nr ${nr}`, wert: `${beleg},00 €` }, ...(k.betrag > k.beleg ? [{ was: `Differenz nr ${nr}`, wert: `${k.betrag - k.beleg},00 €` }] : [])] },
        lesen: [{ profil: "kraftstoff", schirm: "fuel", anker: "kraftstoff-tankbeleg-pruefen", zustand: "geprüft" },
          { profil: "statistiker", schirm: "statkosten", anker: "statistiker-vorschlag-entscheiden" }].filter((l) => ANKER.has(l.anker)),
        kontrollen: kontrollenVon("kraftstoffRepository.belegPruefen"),
        deckt: ["tor:kraftstoffRepository.belegPruefen", ...FN("kraftstoff-tankbeleg-pruefen")], kette: "T3", glied: 5, text: t }));
      zaehle("beleg-pruefen"); return;
    }
    if (p === "kraftstoff" && (m = t.match(/^Lohnabzug proposé pour (M\d\d) : (\d+) € ; le Lohn confirme$/))) {
      const [, M, betrag] = m; const ma = MA.get(M); const t1 = L.abzug.next();
      const abz = (ma.abzuege || []).find((x) => x.art === "kraftstoff");
      const id1 = `${tag}|kraftstoff|lohnabzug-vorschlagen|${M}#v3`;
      push(base({ id: id1, uhr: at(t1), akteur: akteur("kraftstoff"), herkunft: H,
        tor: "kraftstoffRepository.lohnabzugVorschlagen", torOrt: "src/modules/kraftstoff/repository.js:2541", aufruf: "src/modules/kraftstoff/hooks.js:231",
        eingabe: { mitarbeiter: M, maId: ma.id, betrag: +betrag, ...(abz ? { monat: abz.monat, grund: abz.grund } : {}) },
        erwartet: { ergebnis: "ok", werte: [{ was: `Lohnabzug ${M}`, wert: `${betrag},00 €` }] },
        lesen: [{ profil: "lohn", schirm: "lohnauto", anker: "lohn-abzuege-kraftstoff-storno" }].filter((l) => ANKER.has(l.anker)),
        kontrollen: kontrollenVon("kraftstoffRepository.lohnabzugVorschlagen"),
        deckt: ["tor:kraftstoffRepository.lohnabzugVorschlagen", "funktion:BE|kraftstoff|kraftstoff-lohnabzug-vorschlagen"].filter((d) => !d.startsWith("funktion") || ABD.has(d)),
        kette: "T3", glied: 6, text: `Lohnabzug proposé pour ${M} : ${betrag} €` }));
      push(base({ id: `${tag}|lohn|lohnabzug-bestaetigen|${M}#v3`, uhr: at(t1 + 30), akteur: akteur("lohn"), herkunft: H,
        tor: "kraftstoffRepository.lohnabzugBestaetigen", torOrt: "src/modules/kraftstoff/repository.js:2542", aufruf: "src/modules/kraftstoff/hooks.js:365",
        eingabe: { mitarbeiter: M, betrag: +betrag, ...(abz ? { monat: abz.monat } : {}) },
        erwartet: { ergebnis: "ok", werte: [{ was: `Lohnabzug ${M}`, wert: "bestätigt" }] },
        lesen: [{ profil: "lohn", schirm: "lohnauto", anker: "lohn-monat-ouvrir", wert: `${betrag},00 €` },
          { profil: "kraftstoff", schirm: "fuel", anker: "kraftstoff-lohnabzug-vorschlagen", zustand: "bestätigt" }].filter((l) => ANKER.has(l.anker)),
        kontrollen: kontrollenVon("kraftstoffRepository.lohnabzugBestaetigen"),
        deckt: ["tor:kraftstoffRepository.lohnabzugBestaetigen"], nach: [id1], kette: "T3", glied: 10,
        text: `Le Lohn confirme le Lohnabzug de ${M} (${betrag} €)` }));
      zaehle("lohnabzug"); return;
    }

    // — Material : Ausgabe par QR
    if (p === "material" && (m = t.match(/^Ausgabe par QR : (\d+) × (VT2609 [^→]+?) → (VT2609-B0\d [^,]+), destinataire (M\d\d)$/))) {
      const [, menge, artName, bsName, M] = m; const ma = MA.get(M); const a = ART.get(artName);
      push(base({ id: `${tag}|material|ausgabe-qr|${a.id.replace("vt2609-art-", "")}-${M}#v3`, uhr: at(L.material.next()), akteur: akteur("material"), herkunft: H,
        tor: "materialRepository.bewegungBuchen", torOrt: "src/modules/material/repository.js:2266", aufruf: "src/modules/material/components/MaterialAktionSheet.jsx:176",
        eingabe: { artikel: artName, typ: "ausgabe", baustelle: bsName, menge: +menge, empfaenger: ma.name, empfaengerId: ma.id, uebergabeArt: "qr", zustand: "einsatzbereit" },
        erwartet: { ergebnis: "ok", werte: [{ was: `Ausgabe ${artName} → ${M}`, wert: `${menge} ${a.einheit}` }] },
        lesen: [{ profil: "material", schirm: "matverfolgung", anker: "material-rueckgabe-radar" },
          { profil: "mitarbeiter", schirm: "material", anker: "mitarbeiter-material-uebergabe" },
          { profil: "einsatzleiter", schirm: "plan", anker: "einsatzleiter-plan-material-auto" }].filter((l) => ANKER.has(l.anker)),
        kontrollen: kontrollenVon("materialRepository.bewegungBuchen"),
        deckt: ["tor:materialRepository.bewegungBuchen", "ansicht:matverfolgung"], kette: "T4", glied: 1, text: t }));
      zaehle("material-ausgabe"); return;
    }

    // — Fahrgemeinschaft confirmée depuis les Vorschläge
    if (p === "fahrgemeinschaft" && (m = t.match(/^Fahrgemeinschaft (VT2609-B0\d) [^·]+ · (\d\d:\d\d) · Fahrer (M\d\d) \(([^)]+)\) · Mitfahrer ([M\d, ]+) · Treffpunkt ([^·]+?)( · Problem : (M\d\d) meldet)?$/))) {
      const [, bkey, uhr, F, kz, mit, treff, , melder] = m;
      const b = BS.get(bkey.replace("VT2609-", ""));
      const id = `${tag}|fahrgemeinschaft|fg-bestaetigen|${bkey.replace("VT2609-", "")}-${F}#v3`;
      const tf = L.fg.next();
      push(base({ id, uhr: at(tf), akteur: akteur("fahrgemeinschaft"), herkunft: H,
        tor: "fahrgemeinschaftenRepository.bestaetigen", torOrt: "src/modules/fahrgemeinschaft/repository.js:721",
        aufruf: "src/modules/fahrgemeinschaft/components/FgVorschlaege.jsx:157",
        eingabe: { baustelle: b.name, datum: tag, abfahrtZeit: uhr, fahrer: F, kennzeichen: kz, mitfahrer: mit.split(", "), treffpunkt: treff.trim() },
        erwartet: { ergebnis: "ok", werte: [{ was: `Fahrgemeinschaft ${b.key} ${tag}`, wert: `Fahrer ${F} · ${mit}` }] },
        lesen: [{ profil: "fahrgemeinschaft", schirm: "fahrgemeinschaft", anker: "fg.vorschlag", zustand: "bestätigt" },
          { profil: "mitarbeiter", schirm: "heute", anker: "mitarbeiter-fahrgemeinschaft" },
          { profil: "einsatzleiter", schirm: "fahrgemeinschaft", anker: "einsatzleiter-fg-fahrer-fehlt" }].filter((l) => ANKER.has(l.anker)),
        kontrollen: kontrollenVon("fahrgemeinschaftenRepository.bestaetigen"),
        deckt: ["tor:fahrgemeinschaftenRepository.bestaetigen", "ansicht:fahrgemeinschaft", ...FN("fg-vorschlag-bestaetigen")], kette: "T9", glied: 3,
        text: t.replace(/ · Problem : M\d\d meldet$/, "") }));
      zaehle("fg-bestaetigen");
      if (melder) offenGeben([id]);
      return;
    }

    // — Statistiker : affectation d'une Kfz-Kosten
    if (p === "statistiker" && (m = t.match(/^Affecte la position « (.+) » \((\d+) €\) à (VT2609-B0\d [^,]+), manuell$/))) {
      const [, bez, betrag, bsName] = m;
      const n = G.filter((x) => x.id.startsWith(`${tag}|statistiker|kosten-zuordnen|`)).length + 1;
      push(base({ id: `${tag}|statistiker|kosten-zuordnen|${BSNAME.get(bsName).key}-${n}#v3`, uhr: at(L.statist.next()), akteur: akteur("statistiker"), herkunft: H,
        tor: "statistikRepository.zuordnungSetzen", torOrt: "src/modules/statistik/repository.js:794", aufruf: "src/modules/statistik/hooks.js:184",
        eingabe: { position: bez, betrag: +betrag, baustelle: bsName, status: "manuell", quelle: "fuhrpark" },
        erwartet: { ergebnis: "ok", werte: [{ was: `${bez} → ${BSNAME.get(bsName).key}`, wert: `${betrag},00 €` }] },
        lesen: [{ profil: "statistiker", schirm: "statzuord", anker: "statistiker-vorschlag-entscheiden", zustand: "manuell" },
          { profil: "gf", schirm: "finanzen", anker: "chefin-kosten-zuordnung" }].filter((l) => ANKER.has(l.anker)),
        kontrollen: kontrollenVon("statistikRepository.zuordnungSetzen"),
        deckt: ["tor:statistikRepository.zuordnungSetzen", "ansicht:statzuord", ...FN("statistiker-vorschlag-entscheiden")], kette: "T10", glied: 3, text: t }));
      zaehle("kosten-zuordnen"); return;
    }

    // — Fuhrpark : Kfz-Kosten et Ereignis
    if (p === "fuhrpark" && (m = t.match(/^Kfz-Kosten (\w+) · ([A-Z]+-VT \d+) · (.+) · (\d+) €$/))) {
      const [, art, kz, bez, betrag] = m;
      push(base({ id: `${tag}|fuhrpark|kfz-kosten|${kz.replace(/ /g, "")}-${art}#v3`, uhr: at(L.kfz.next()), akteur: akteur("fuhrpark"), herkunft: H,
        tor: "fuhrparkRepository.kfzKostenSpeichern", torOrt: "src/modules/fuhrpark/repository.js:1482", aufruf: "src/modules/fuhrpark/components/FuhrparkBereich.jsx:1914",
        eingabe: { fahrzeug: kz, art, bezeichnung: bez, betrag: +betrag, datum: tag },
        erwartet: { ergebnis: "ok", werte: [{ was: `${bez} ${kz}`, wert: `${betrag},00 €` }] },
        lesen: [{ profil: "fuhrpark", schirm: "fzkosten", anker: "fuhrpark-kfzkosten-erfassen" },
          { profil: "statistiker", schirm: "statzuord", anker: "statistiker-vorschlag-entscheiden", zustand: "offen" }].filter((l) => ANKER.has(l.anker)),
        kontrollen: kontrollenVon("fuhrparkRepository.kfzKostenSpeichern"),
        deckt: ["tor:fuhrparkRepository.kfzKostenSpeichern", "ansicht:fzkosten", ...FN("fuhrpark-kfzkosten-erfassen")], kette: "T10", glied: 2, text: t }));
      zaehle("kfz-kosten"); return;
    }
    if (p === "fuhrpark" && (m = t.match(/^Ereignis (\w+) · ([A-Z]+-VT \d+) ([^·]+) · (.+?) · (\d+) €$/))) {
      const [, typ, kz, , beschr, kosten] = m;
      push(base({ id: `${tag}|fuhrpark|ereignis|${kz.replace(/ /g, "")}-${typ}#v3`, uhr: at(L.kfz.next()), akteur: akteur("fuhrpark"), herkunft: H,
        tor: "fuhrparkRepository.ereignisSpeichern", torOrt: "src/modules/fuhrpark/repository.js:1480", aufruf: "src/modules/fuhrpark/components/FuhrparkBereich.jsx:1555",
        eingabe: { fahrzeug: kz, typ, datum: tag, beschreibung: beschr, kosten: +kosten },
        erwartet: { ergebnis: "ok", werte: [{ was: `Ereignis ${typ} ${kz}`, wert: `${kosten},00 €` }] },
        lesen: [{ profil: "fuhrpark", schirm: "fzereignis", anker: "fuhrpark-ereignis-anlegen" }].filter((l) => ANKER.has(l.anker)),
        kontrollen: kontrollenVon("fuhrparkRepository.ereignisSpeichern"),
        deckt: ["tor:fuhrparkRepository.ereignisSpeichern", "ansicht:fzereignis", ...FN("fuhrpark-ereignis-anlegen")], kette: "T10", glied: 4, text: t }));
      zaehle("fz-ereignis"); return;
    }

    // — Vorschuss
    if (p === "mitarbeiter" && (m = t.match(/^(M\d\d) demande un Vorschuss de (\d+) €$/))) {
      const [, M, betrag] = m; const ma = MA.get(M); const abz = (ma.abzuege || []).find((x) => x.art === "vorschuss" && x.beantragtAm === tag) || {};
      push(base({ id: `${tag}|mitarbeiter|vorschuss-antrag|${M}#v3`, uhr: at(L.vorschussMa.next()), akteur: akteur("mitarbeiter", M), herkunft: H,
        tor: "sonstigeAntraegeRepository.antragStellen", torOrt: "src/modules/antraege/repository.js:1600", aufruf: "src/modules/antraege/components/MaSonstigeAntraege.jsx:176",
        eingabe: { typ: "vorschuss", betrag: +betrag, grund: abz.grund || "Vorschuss" },
        erwartet: { ergebnis: "ok", werte: [{ was: `Vorschuss beantragt ${M}`, wert: `${betrag},00 €` }] },
        lesen: [{ profil: "mitarbeiter", schirm: "antr", anker: "mitarbeiter-vorschuss", wert: `${betrag},00 €` },
          { profil: "gf", schirm: "antr", anker: "chefin-vorschuss", zustand: "beantragt" }].filter((l) => ANKER.has(l.anker)),
        kontrollen: kontrollenVon("sonstigeAntraegeRepository.antragStellen"),
        deckt: ["tor:sonstigeAntraegeRepository.antragStellen", "funktion:BE|mitarbeiter|mitarbeiter-vorschuss"].filter((d) => !d.startsWith("funktion") || ABD.has(d)),
        kette: "T5", glied: 2, text: t }));
      zaehle("vorschuss-antrag"); return;
    }
    if (p === "gf" && (m = t.match(/^Vorschuss de (M\d\d) \((\d+) €\) genehmigt$/))) {
      const [, M, betrag] = m;
      push(base({ id: `${tag}|gf|vorschuss-entscheiden|${M}#v3`, uhr: at(L.vorschussGf.next()), akteur: akteur("gf"), herkunft: H,
        tor: "sonstigeAntraegeRepository.antragBearbeiten", torOrt: "src/modules/antraege/repository.js:1601", aufruf: "src/modules/antraege/components/SonstigeAntraegeBereich.jsx:80",
        eingabe: { antrag: `Vorschuss ${M}`, status: "genehmigt", notiz: "Vorschuss genehmigt" },
        erwartet: { ergebnis: "ok", werte: [{ was: `Vorschuss ${M}`, wert: "genehmigt" }] },
        lesen: [{ profil: "mitarbeiter", schirm: "antr", anker: "mitarbeiter-vorschuss", zustand: "genehmigt" },
          { profil: "lohn", schirm: "lohnauto", anker: "lohn-abzuege-vorschuss", wert: `${betrag},00 €` }].filter((l) => ANKER.has(l.anker)),
        kontrollen: kontrollenVon("sonstigeAntraegeRepository.antragBearbeiten"),
        deckt: ["tor:sonstigeAntraegeRepository.antragBearbeiten", "funktion:BE|gf|chefin-vorschuss"].filter((d) => !d.startsWith("funktion") || ABD.has(d)),
        nach: [`${tag}|mitarbeiter|vorschuss-antrag|${M}#v3`], kette: "T5", glied: 3, text: t }));
      zaehle("vorschuss-entscheiden"); return;
    }

    // — Abwesenheiten : Krankmeldung (AU), Urlaubsantrag, Sicherheitsunterweisung (UP)
    if (p === "mitarbeiter" && (m = t.match(/^(M\d\d) : (Krankmeldung \(AU\)|Urlaubsantrag) du (\d\d)\.(\d\d)\.$/))) {
      const [, M, typL] = m; const ma = MA.get(M); const typ = typL.startsWith("Krank") ? "krank" : "urlaub";
      const a = DS.kalender.mitarbeiter[ma.id].abwesenheit.find((x) => x.typ === typ && x.von === tag) || { von: tag, bis: tag };
      push(base({ id: `${tag}|mitarbeiter|abwesenheit-${typ}|${M}#v3`, uhr: at(L.krankMa.next()), akteur: akteur("mitarbeiter", M), herkunft: H,
        tor: "abwesenheitTor.erfassen", torOrt: "src/modules/abwesenheit/repository.js:97", aufruf: "src/legacy/App.jsx:19223",
        eingabe: { typ, von: a.von, bis: a.bis, grund: a.grund || (typ === "krank" ? "Krankmeldung mit AU" : "Urlaubsantrag"), ...(typ === "krank" ? { au: "VT2609-AU.pdf" } : {}) },
        erwartet: { ergebnis: "ok", werte: [{ was: `${typL} ${M}`, wert: "beantragt" }] },
        lesen: [{ profil: "mitarbeiter", schirm: "antr", anker: typ === "krank" ? "mitarbeiter-krank" : "mitarbeiter-urlaub", zustand: "beantragt" },
          { profil: "einsatzleiter", schirm: "antr", anker: typ === "krank" ? "einsatzleiter-antr-krank-decider" : "einsatzleiter-antr-urlaub-voir" }].filter((l) => ANKER.has(l.anker)),
        kontrollen: [], deckt: ["tor:abwesenheitTor.erfassen", "ansicht:abwesenheiten", ...FN(typ === "krank" ? "mitarbeiter-krank" : "mitarbeiter-urlaub")], kette: "T5", glied: typ === "krank" ? 1 : 7, text: t }));
      zaehle("abwesenheit-antrag"); return;
    }
    if (p === "gf" && (m = t.match(/^(Krankmeldung \(AU\)|Urlaubsantrag) de (M\d\d) : décision genehmigt$/))) {
      const [, typL, M] = m; const typ = typL.startsWith("Krank") ? "krank" : "urlaub";
      push(base({ id: `${tag}|gf|abwesenheit-entscheiden|${typ}-${M}#v3`, uhr: at(L.krankGf.next()), akteur: akteur("gf"), herkunft: H,
        tor: "abwesenheitTor.entscheiden", torOrt: "src/modules/abwesenheit/repository.js:132", aufruf: "src/legacy/App.jsx:12914",
        eingabe: { antrag: `${typL} ${M} ${tag}`, status: "genehmigt" },
        erwartet: { ergebnis: "ok", werte: [{ was: `${typL} ${M}`, wert: "genehmigt" }] },
        lesen: [{ profil: "mitarbeiter", schirm: "antr", anker: typ === "krank" ? "mitarbeiter-krank" : "mitarbeiter-urlaub", zustand: "genehmigt" },
          { profil: "mitarbeiter", schirm: "stunden", anker: "mitarbeiter-stunden" },
          { profil: "einsatzleiter", schirm: "plan", anker: "wochenplan.zeile", zustand: typ === "krank" ? "krank" : "Urlaub" },
          { profil: "lohn", schirm: "lohnauto", anker: "lohn-absenzen-lohn" }].filter((l) => ANKER.has(l.anker)),
        kontrollen: [], deckt: ["tor:abwesenheitTor.entscheiden"],
        nach: [`${tag}|mitarbeiter|abwesenheit-${typ}|${M}#v3`], kette: "T5", glied: typ === "krank" ? 5 : 7, text: t }));
      zaehle("abwesenheit-entscheiden"); return;
    }
    if (p === "verwaltung" && (m = t.match(/^Schulung de (M\d\d) enregistrée \(8 h\)$/))) {
      const [, M] = m; const ma = MA.get(M);
      const a = DS.kalender.mitarbeiter[ma.id].abwesenheit.find((x) => x.typ === "up" && x.von === tag) || { von: tag, bis: tag, grund: "Sicherheitsunterweisung (UP)" };
      push(base({ id: `${tag}|verwaltung|schulung-speichern|${M}#v3`, uhr: at(L.schulung.next()), akteur: akteur("verwaltung"), herkunft: H,
        tor: "verwaltungRepository.schulungSpeichern", torOrt: "src/modules/verwaltung/repository.js:3074", aufruf: "src/modules/verwaltung/components/VerwaltungBereich.jsx:1294",
        eingabe: { mitarbeiterId: ma.id, mitarbeiter: M, thema: a.grund || "Sicherheitsunterweisung (UP)", von: a.von, bis: a.bis, stundenProTag: 8 },
        erwartet: { ergebnis: "ok", werte: [{ was: `Schulung ${M} ${tag}`, wert: "8 h" }] },
        lesen: [{ profil: "verwaltung", schirm: "schulungen", anker: "verwaltung-schulung-anlegen" },
          { profil: "einsatzleiter", schirm: "plan", anker: "wochenplan.zeile", zustand: "UP" },
          { profil: "lohn", schirm: "lohnauto", anker: "lohn-monat-ouvrir" }].filter((l) => ANKER.has(l.anker)),
        kontrollen: kontrollenVon("verwaltungRepository.schulungSpeichern"),
        deckt: ["tor:verwaltungRepository.schulungSpeichern", "ansicht:schulungen", ...FN("verwaltung-schulung-anlegen")], kette: "T5", glied: 7, text: t }));
      zaehle("schulung"); return;
    }
    if (p === "mitarbeiter" && (m = t.match(/^(M\d\d) : Sicherheitsunterweisung \(UP\) du (\d\d)\.(\d\d)\.$/))) {
      const [, M] = m;
      push(base({ id: `${tag}|mitarbeiter|unterweisung-lesen|${M}#v3`, uhr: at(L.upMa.next()), akteur: akteur("mitarbeiter", M), herkunft: H,
        tor: null,
        eingabe: { datum: tag },
        erwartet: { ergebnis: "ok", werte: [{ was: `Plan ${M} ${tag}`, wert: "Sicherheitsunterweisung (UP), 8 h" }] },
        lesen: [{ profil: "mitarbeiter", schirm: "plan", anker: "mitarbeiter-schicht-bestaetigen", zustand: "UP" },
          { profil: "mitarbeiter", schirm: "stunden", anker: "mitarbeiter-stunden" }].filter((l) => ANKER.has(l.anker)),
        kontrollen: [], deckt: ["ma-tab:plan"], nach: [`${tag}|verwaltung|schulung-speichern|${M}#v3`], kette: "T5", glied: 7,
        notiz: "Côté Mitarbeiter, l'UP n'a pas de bouton : la Verwaltung l'enregistre (verwaltungRepository.schulungSpeichern, comme kalender.js) et l'homme la LIT dans son plan.",
        text: t }));
      zaehle("unterweisung-lesen"); return;
    }

    // — Chat d'équipe : groupe, réponse, privé avec pièce, édition et suppression sous 30 min, édition refusée au-delà
    if (p === "mitarbeiter" && (m = t.match(/^(M\d\d) écrit au chat d'équipe \((B0\d) (\d\d:\d\d)-(\d\d:\d\d)\) avec (M\d\d) :/))) {
      const [, M, B, von, bis, K] = m; const t0 = hm(von) + 60;
      const ob = `${M}-${B}`;
      const kon = (M2) => akteur("mitarbeiter", M2);
      const chat = (suffix, min, wer, tor, ein, erw, nach, txt, kontr = true) => push(base({
        id: `${tag}|mitarbeiter|chat-${suffix}|${ob}#v3`, uhr: at(min), akteur: kon(wer), herkunft: H,
        tor, torOrt: { "chatRepository.senden": "src/modules/chat/repository.js:592", "chatRepository.nachrichtBearbeiten": "src/modules/chat/repository.js:782", "chatRepository.nachrichtZuruecknehmen": "src/modules/chat/repository.js:786" }[tor],
        aufruf: { "chatRepository.senden": "src/modules/chat/hooks.js:46", "chatRepository.nachrichtBearbeiten": "src/modules/chat/hooks.js:56", "chatRepository.nachrichtZuruecknehmen": "src/modules/chat/hooks.js:62" }[tor],
        eingabe: ein, erwartet: erw,
        lesen: [{ profil: "mitarbeiter", schirm: "chat", anker: "mitarbeiter-chat-schicht" }],
        kontrollen: erw.ergebnis === "ok" && kontr ? kontrollenVon(tor) : [],
        deckt: [`tor:${tor}`, "ma-tab:chat"], nach, text: txt }));
      const g1 = `${tag}|mitarbeiter|chat-gruppe|${ob}#v3`;
      chat("gruppe", t0, M, "chatRepository.senden", { konversation: `Schicht ${B} ${tag} ${von}-${bis}`, text: `VT2609 · ${M} an das Team ${B}` }, { ergebnis: "ok" }, [], `${M} écrit au chat de groupe de sa Schicht (${B})`);
      chat("antwort", t0 + 3, K, "chatRepository.senden", { konversation: `Schicht ${B} ${tag} ${von}-${bis}`, text: `VT2609 · ${K} antwortet` }, { ergebnis: "ok" }, [g1], `${K} relit le message de groupe et répond`);
      chat("privat", t0 + 6, M, "chatRepository.senden", { konversation: `${M} ↔ ${K}`, text: `VT2609 · privat ${M} → ${K}`, datei: "VT2609-Anhang.pdf" }, { ergebnis: "ok" }, [g1], `${M} envoie un message privé avec pièce jointe à ${K}, qui le relit`);
      chat("bearbeiten", t0 + 10, M, "chatRepository.nachrichtBearbeiten", { nachricht: "privat", text: `VT2609 · privat ${M} → ${K} (bearbeitet)` }, { ergebnis: "ok", werte: [{ was: "Nachricht", wert: "bearbeitet" }] }, [`${tag}|mitarbeiter|chat-privat|${ob}#v3`], `${M} modifie son message sous 30 min`);
      chat("loeschen", t0 + 12, M, "chatRepository.nachrichtZuruecknehmen", { nachricht: "gruppe" }, { ergebnis: "ok", werte: [{ was: "Nachricht", wert: "zurückgenommen" }] }, [g1], `${M} supprime son message de groupe sous 30 min`);
      chat("bearbeiten-spaet", t0 + 45, M, "chatRepository.nachrichtBearbeiten", { nachricht: "privat", text: "VT2609 · zu spät" }, { ergebnis: "refus", motif: "délai de 30 minutes dépassé : la modification est refusée et le dit" }, [`${tag}|mitarbeiter|chat-bearbeiten|${ob}#v3`], `${M} tente de modifier au-delà de 30 min : refusé`);
      zaehle("chat"); return;
    }

    // — passes de couverture : une fonction, un geste
    if (/^Couverture · /.test(t) && (g.deckt || []).some((d) => d.startsWith("funktion:"))) {
      const funks = g.deckt.filter((d) => d.startsWith("funktion:"));
      const rest = g.deckt.filter((d) => !d.startsWith("funktion:"));
      const fehlend = funks.filter((d) => !TK.has(d));
      if (fehlend.length) { offen[tag].push({ herkunft: H, profil: p, index: i, ...g, couverturePending: true }); stats.offen += 1; return; }
      const PROF = ["master", "gf", "teamleiter", "einsatzleiter", "lohn", "verwaltung", "material", "fuhrpark", "kraftstoff", "unterkunft", "fahrgemeinschaft", "statistiker", "lnb", "projektmanager", "qm", "mitarbeiter"];
      funks.forEach((d, j) => {
        const e = TK.get(d); const z = ABD.get(d) || {};
        const anker = z.anker || d.split("|").pop();
        let prof = e.akteur === "chefin" ? "gf" : (e.akteur || p);
        if (!PROF.includes(prof)) prof = p;
        const M = prof === "mitarbeiter" ? (g.ref && g.ref.maId ? MAID.get(g.ref.maId).testRolle : COUV_MA[tag]) : null;
        const lesen = (e.lesen || []).filter((l) => l && PROF.includes(l.profil) && l.schirm && l.anker && ANKER.has(l.anker));
        if (!lesen.length) lesen.push({ profil: prof, schirm: z.schirm || (e.lesen && e.lesen[0] && e.lesen[0].schirm) || prof, anker });
        const tor = e.tor || null;
        const imSweep = tor ? TORE.has(tor) : false;
        if (!L["couv-" + prof]) L["couv-" + prof] = new Spur(prof === "mitarbeiter" ? "20:30" : "13:00");
        const rez = REZ[anker];
        push(base({
          id: `${tag}|${prof}|funktion|${anker}#v3`, uhr: at(L["couv-" + prof].next()), akteur: akteur(prof, M), herkunft: H,
          tor, ...(tor && !imSweep ? { torImSweep: false } : {}), ...(e.torOrt ? { torOrt: e.torOrt } : {}), ...(e.aufruf ? { aufruf: e.aufruf } : {}),
          ...(e.lesePorte ? { lesePorte: e.lesePorte } : {}),
          eingabe: tor ? eingabeVon(tag, tor, z.funktion || anker) : {},
          erwartet: { ergebnis: "ok" },
          lesen,
          kontrollen: imSweep ? kontrollenVon(tor) : [],
          deckt: [d, ...(imSweep ? [`tor:${tor}`] : []), ...(j === 0 ? rest : [])],
          rezept: { ...(rez ? { familie: rez.replace(/^scripts\/v10\/schirm\/proben\//, "") } : {}), anker: [anker] },
          ...(g.kette ? { kette: g.kette, glied: g.maillon } : {}),
          ...(e.sicher === false ? { notiz: `Relevé incertain : ${String(e.notiz || "").replace(/\u2014/g, ",")}` } : {}),
          text: `${z.funktion || anker}`,
        }));
      });
      stats.couverture += 1;
      return;
    }

    offenGeben();
  });
}

for (const [tag, G] of Object.entries(tagFiles)) {
  writeFileSync(join(OUT, `${tag}.vorlage.json`), JSON.stringify({ tag, quelle: "v3", gesten: G, offen: offen[tag] }, null, 1));
}
console.log(JSON.stringify(stats, null, 1));
for (const [tag, G] of Object.entries(tagFiles)) console.log(tag, "structurés", G.length, "offen", offen[tag].length);
