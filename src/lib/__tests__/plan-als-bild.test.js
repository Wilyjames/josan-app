// ============================================================
//  12.10.2026 — LE PLAN DE LA SEMAINE EN IMAGE (WhatsApp).
//
//  Wilfrid : « retravailler le Inhalt du WhatsApp de telle sorte que ce soit
//  le screenshot du Baustellenkasten avec toutes les infos qui sont dans le
//  texte actuel ; qu'ils reçoivent plutôt une image avec tout ».
//
//  Ce banc tient trois promesses : l'image est lue du MÊME modèle que le
//  texte (rien de ce que le texte dit ne manque à l'image), une ligne par
//  jour travaillé avec son état, et, au PC, le chat du BON numéro ouvert
//  sans texte, l'image ou le texte formaté prêts à coller (Wilfrid, 12.10 :
//  « le bon chat + Ctrl+V »).
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { planModell, planNachricht, planBildBegleittext, PLAN_BITTE, teamText } from "../planNachricht.js";
import { planBildLayout, kartenRubriken, bandStuecke, initialen, umbrechen, BILD_BREITE, MAX_VERHAELTNIS } from "../planBild.js";
import { emptyBlock, weekEinsaetze } from "../woche.js";

const MO = 0, DI = 1;
const SD = { mitarbeiter: [{ id: "m1", name: "Ali Arbeiter", tel: "49111" },
  { id: "m2", name: "Sam Sakra", tel: "49222" }] };
const mkPers = (funktion, name) => {
  const perDay = Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" }));
  [MO, DI].forEach((d) => { perDay[d] = { funktion, gemeldet: name, abgerechnet: "", auto: "" }; });
  return { perDay };
};
function woche(statusMontag = "") {
  const b = emptyBlock();
  b.addr = "Bahnhofstr. 1, 50667 Köln";
  [MO, DI].forEach((d) => {
    b.titles[d] = "P-BAU-BILD";
    b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "DB Netz", anr: "A-270",
      tp: "Parkplatz Nord", ap: "Herr Bauleiter", kritisch: "JA" };
  });
  b.days[MO].status = statusMontag;
  // 21.10.2026, Wortlaut 552 : seuls le Sakra, le SAS et le BÜP reçoivent TOUT. Ce
  // banc juge que l image dit tout ce que dit le texte : son homme tient le BÜP.
  b.pers = [mkPers("325 BÜP", "Ali Arbeiter"), mkPers("150 SA", "Sam Sakra")];
  b.mat = [{ tag: MO, name: "Warnkegel", menge: 3, standort: "LKW 7" }];
  return { tag: "17.08-23.08.26", monday: new Date(2026, 7, 17).toISOString(), blocks: [b] };
}
const T = (s) => s;
const messe = (s) => String(s).length * 14; // une largeur fictive, régulière

describe("le plan en image dit tout ce que dit le texte", () => {
  const w = woche();
  const eins = weekEinsaetze(w);
  const P = planModell("Ali Arbeiter", w, eins, 0, { "0_0": "Warnweste Pflicht" }, SD);
  const text = planNachricht("Ali Arbeiter", w, eins, 0, { "0_0": "Warnweste Pflicht" }, SD);
  const alles = (e) => kartenRubriken(e, T).flatMap((r) => [r.titel, ...r.zeilen.map((z) => z.text)]).join("\n");

  // Wilfrid, 12.10.2026 : « l'agenda ne doit pas montrer les jours vides ».
  it("un agenda : une carte par Schicht TRAVAILLÉE, dans l'ordre, et aucun jour vide", () => {
    const L = planBildLayout(P, T, messe);
    expect(L.karten.map((k) => k.tag)).toEqual([MO, DI]);
    const [k0, k1] = L.karten;
    expect(L.spalten, "deux jours travaillés, deux colonnes").toBe(2);
    expect(k1.spalte, "chaque journée est une COLONNE, pas une ligne").toBe(k0.spalte + 1);
    expect(k1.x).toBeGreaterThan(k0.x);
    expect(k1.y, "et les deux colonnes partent de la même ligne").toBe(k0.y);
    for (const k of L.karten) {
      expect(k.texte.some((t) => /P-BAU-BILD/.test(t))).toBe(true);
      expect(k.texte.some((t) => /frei/i.test(t))).toBe(false);
    }
    expect(L.breite).toBe(BILD_BREITE);
    expect(L.hoehe).toBeGreaterThan(k1.y + k1.hoehe);
  });

  // Wilfrid, 12.10 au soir : « le titre c'est plutôt Josan-Cockpit ; la photo
  // doit être personnalisée au Mitarbeiter ».
  it("l'en-tête porte Josan-Cockpit et appelle l'homme par son prénom, avec ses initiales", () => {
    const L = planBildLayout(P, T, messe);
    const texte = L.ops.filter((o) => o.art === "text").flatMap((o) => o.zeilen);
    expect(texte).toContain("JOSAN-COCKPIT");
    expect(texte).toContain("Hallo Ali,");
    expect(texte.join("\n")).not.toMatch(/BAHNBETRIEB/i);
    expect(L.ops.find((o) => o.art === "avatar").text).toBe("AA");
    expect(initialen("Sam")).toBe("SA");
    // sa fonction à lui, sur chaque carte
    // la fonction est une pastille dorée : le mot « Funktion » ne se répète
    // plus, la valeur suffit (c'est ce que « premium » voulait dire)
    for (const k of L.karten) expect(k.texte).toContain("325 BÜP");
  });

  it("l'état de la réponse se lit sur la carte (pastille et liseré)", () => {
    // le juge du board : lundi confirmé, mardi en attente
    const statusVon = (e) => (e.tag === MO ? "bestaetigt" : "offen");
    const Ps = planModell("Ali Arbeiter", w, eins, 0, {}, SD, { statusVon });
    const [mo, di] = planBildLayout(Ps, T, messe).karten;
    expect(mo.zustand).toBe("gruen");
    expect(mo.marke.text).toBe("bestätigt");
    expect(di.zustand).toBe("offen");
    expect(di.marke.text).toBe("Noch nicht bestätigt");
  });

  it("sans état connu, l'image n'affirme AUCUN vert (mesuré le 12.10 : « offen » sortait « bestätigt »)", () => {
    const ohne = planModell("Ali Arbeiter", w, eins.map((e) => ({ ...e, unbestaetigt: false })), 0, {}, SD);
    for (const k of planBildLayout(ohne, T, messe).karten) {
      expect(k.zustand).toBe("neutral");
      expect(k.marke).toBe(null);
    }
  });

  it("la phrase de fin est celle de Wilfrid, partout", () => {
    expect(PLAN_BITTE).toBe("Bitte kurz bestätigen. Vielen Dank.");
    expect(text).toContain(PLAN_BITTE);
    expect(planBildLayout(P, T, messe).fuss).toBe(PLAN_BITTE);
  });

  it("chaque information du texte a sa place sur la carte", () => {
    const karte = alles(P.tage[0].einsaetze[0]);
    for (const s of ["DB Netz · A-Nr. A-270", "Bahnhofstr. 1, 50667 Köln", "Parkplatz Nord",
      "Herr Bauleiter", "Warnkegel ×3 (LKW 7)", "Warnweste Pflicht", "KRITISCHER EINSATZ"]) {
      expect(text, `le texte porte « ${s} »`).toContain(s);
      expect(karte, `la carte porte « ${s} »`).toContain(s);
    }
    const [mo] = planBildLayout(P, T, messe).karten;
    expect(mo.texte.join("\n")).toContain("07:00-15:00");
    expect(mo.texte.join("\n")).toContain("P-BAU-BILD");
  });

  // Wilfrid, 12.10 au soir : « les noms de la Team doivent avoir également
  // leur fonction ».
  it("chaque nom de l'équipe porte sa fonction, au texte comme à l'image", () => {
    const e = P.tage[0].einsaetze[0];
    expect(e.team).toEqual([{ name: "Sam Sakra", tel: "49222", funktion: "150 SA", zweitfunktion: "", sakra: true, auto: false }]);
    expect(teamText(e.team[0])).toBe("Sam Sakra ⭐ (150 SA · +49222)");
    expect(text).toContain("👥 Team: Sam Sakra ⭐ (150 SA · +49222)");
    expect(alles(e), "l image ne porte aucune émoticône : le Sakra a sa rubrique").toContain("Team: Sam Sakra (150 SA · +49222)");
    expect(teamText({ name: "Ohne Tel", tel: "", funktion: "100 SI" })).toBe("Ohne Tel (100 SI)");
    expect(teamText({ name: "Nur Name", tel: "", funktion: "" })).toBe("Nur Name");
  });

  // « toutes les infos autour de la Schicht (Treffpunkt, Ansprechpartner usw.) » :
  // le Zusatz du Kasten (contacts, Einweisung, Betra, SiPla, consignes).
  it("le Zusatz du jour (contacts, Einweisung, Betra, SiPla, consignes) va au texte et à l'image", () => {
    const wz = woche();
    wz.blocks[0].days[MO].z = {
      artDerArbeit: "Gleisumbau", betra: "BETRA 4711", sipla: "SiPla v3", unterlagen: "Lageplan",
      kontakte: [{ art: "einweisung_sas", name: "Frau Weiche", tel: "0170 1234", ort: "Stellwerk", zeit: "06:45" }],
      einweisung: { pflicht: true, status: "geplant", zeit: "06:30" },
      hinweise: [{ text: "Gleis 3 gesperrt", kritisch: true }, { text: "Schlüssel beim Pförtner" }],
      bemerkungen: [{ text: "Parkplatz knapp" }],
    };
    const ez = weekEinsaetze(wz);
    const Pz = planModell("Ali Arbeiter", wz, ez, 0, {}, SD);
    const tz = planNachricht("Ali Arbeiter", wz, ez, 0, {}, SD);
    const karte = alles(Pz.tage[0].einsaetze[0]);
    // le TEXTE WhatsApp garde ses émoticônes ; la CARTE, elle, nomme par un
    // libellé — « 📍 Treffpunkt: … » devenait « TREFFPUNKT » puis la valeur,
    // et c'est ce qui l'a rendue premium (Wilfrid, 13.10).
    for (const s of ["🛠 Art der Arbeit: Gleisumbau", "📞 Einweisung SAS: Frau Weiche · 0170 1234 · Stellwerk · 06:45",
      "🎓 Einweisung: Pflicht · geplant · 06:30", "📑 Betra: BETRA 4711", "📐 SiPla: SiPla v3",
      "📎 Unterlagen: Lageplan", "⚠️ Gleis 3 gesperrt", "⚑ Schlüssel beim Pförtner", "📝 Parkplatz knapp"])
      expect(tz, `le texte porte « ${s} »`).toContain(s);
    for (const s of ["Art der Arbeit: Gleisumbau", "Einweisung SAS: Frau Weiche · 0170 1234 · Stellwerk · 06:45",
      "Einweisung: Pflicht · geplant · 06:30", "Betra: BETRA 4711", "SiPla: SiPla v3",
      "Unterlagen: Lageplan", "Gleis 3 gesperrt", "Schlüssel beim Pförtner", "Parkplatz knapp"])
      expect(karte, `la carte porte « ${s} »`).toContain(s);
    expect(karte, "aucune émoticône ne reste sur la carte").not.toMatch(/\p{Extended_Pictographic}/u);
    // le mardi n'a pas de Zusatz : il n'en invente pas
    expect(alles(Pz.tage[1].einsaetze[0])).not.toContain("Gleisumbau");
  });

  // Wilfrid, 12.10 : « un texte lunaire qui n'a rien à voir » — les routes en
  // longues URL noyaient l'image. L'image porte le plan ; la légende la nomme.
  it("ni l'image ni sa légende ne portent d'URL ; la légende tient en trois lignes", () => {
    const mitRoute = woche();
    mitRoute.blocks[0].days[MO].tp = "https://maps.google.com/?q=50.94,6.95";
    const ein2 = weekEinsaetze(mitRoute);
    const P2 = planModell("Ali Arbeiter", mitRoute, ein2, 0, {}, SD);
    const e = P2.tage[0].einsaetze[0];
    expect(e.route).not.toBe("");
    const L = planBildLayout(P2, T, messe);
    const bild = [...L.karten.flatMap((k) => k.texte), alles(e)].join("\n");
    expect(bild).not.toContain("https://");
    expect(bild).not.toContain("Route");
    const begleit = planBildBegleittext("Ali Arbeiter", mitRoute, ein2, 0, {}, SD);
    expect(begleit).toBe(`*Josan-Cockpit · Einsatzplan KW ${P2.kw}*\nAli Arbeiter\n\n${PLAN_BITTE}`);
  });

  it("un jour annulé est une carte grise, sans consigne (n°270)", () => {
    const wa = woche("Ausfallschicht bezahlt");
    const Pa = planModell("Ali Arbeiter", wa, weekEinsaetze(wa), 0, {}, SD);
    const [mo] = planBildLayout(Pa, T, messe).karten;
    expect(mo.zustand).toBe("ausfall");
    expect(mo.marke).toBe(null);
    const felder = [...mo.texte, alles(Pa.tage[0].einsaetze[0])].join("\n");
    expect(felder).toContain("Bitte nicht anreisen.");
    expect(felder).not.toContain("07:00-15:00");
    expect(felder).not.toContain("Funktion:");
  });

  // « pas trop serrée, spacieuse » : la bande respire, et rien ne déborde.
  it("aucun texte ne sort de l'image, et une bande a de la place", () => {
    const L = planBildLayout(P, T, messe);
    for (const o of L.ops.filter((x) => x.art === "text" && !x.mitte))
      o.zeilen.forEach((z, i) => expect(o.x + (i && o.einzug ? o.einzug : 0) + messe(z), z).toBeLessThanOrEqual(BILD_BREITE));
    // une bande horizontale est bien plus basse qu'une carte en colonne — c'est
    // ce qui fait tenir la semaine sur une photo — mais elle garde son air.
    expect(Math.min(...L.karten.map((k) => k.hoehe))).toBeGreaterThan(240);
    expect(L.hoehe / L.breite).toBeLessThanOrEqual(MAX_VERHAELTNIS);
  });

  // Wilfrid, 13.10.2026, en urgence : « les jours du Mitarbeiter doivent
  // suffire sur UNE photo », « les Schichten peuvent être alignées sur
  // l'horizontale », « la photo ne doit pas être de mauvaise qualité ».
  it("une semaine ENTIÈRE tient sur UNE photo, à une proportion que le téléphone ouvre pleine largeur", () => {
    const wl = woche();
    const b = wl.blocks[0];
    for (let d = 0; d < 7; d++) {
      b.titles[d] = "P-BAU-BILD";
      b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "DB Netz", anr: "A-270", tp: "Parkplatz Nord", ap: "Herr Bauleiter" };
      b.pers.forEach((p) => { p.perDay[d] = { ...p.perDay[MO] }; });
    }
    const L = planBildLayout(planModell("Ali Arbeiter", wl, weekEinsaetze(wl), 0, {}, SD), T, messe);
    expect(L.karten, "sept Schichten, sept bandes").toHaveLength(7);
    expect(L.karten.map((k) => k.tag)).toEqual([0, 1, 2, 3, 4, 5, 6]);
    expect(L.hoehe / L.breite, "la proportion d'une photo, pas d'une bande").toBeLessThanOrEqual(MAX_VERHAELTNIS);
    // une seule feuille : un seul en-tête, une seule demande, aucun numéro de page
    const texte = L.ops.filter((o) => o.art === "text").flatMap((o) => o.zeilen);
    expect(texte.filter((t) => t === "JOSAN-COCKPIT")).toHaveLength(1);
    expect(texte.filter((t) => t === PLAN_BITTE)).toHaveLength(1);
    expect(texte.join("\n")).not.toMatch(/\d+ \/ \d+/);
    expect(L.ops.filter((o) => o.art === "avatar")).toHaveLength(1);
    // la qualité : large pour rester net au pouce, et jamais sous le plancher
    expect(L.breite).toBeGreaterThanOrEqual(1700);
    expect(L.dichte).toBeGreaterThanOrEqual(0.82);
  });

  it("une semaine courte reste AÉRÉE — la densité ne se resserre que si elle doit", () => {
    const kurz = planBildLayout(P, T, messe);
    expect(kurz.dichte, "deux Schichten : aucune raison de serrer").toBe(1);
    expect(kurz.hoehe / kurz.breite).toBeLessThanOrEqual(MAX_VERHAELTNIS);
  });

  // « le récapitulatif de Schicht se fait sur l'horizontal »
  it("le récapitulatif d'une Schicht court sur l'horizontale, et n'oublie rien du texte", () => {
    const e = P.tage[0].einsaetze[0];
    const { lauf, marken } = bandStuecke(e, T, "Ali");
    // tout ce que les rubriques disent se retrouve, soit en ligne, soit marqué
    const tout = [...lauf, ...marken.map((m) => m.text)].join("\n");
    for (const s of ["DB Netz · A-Nr. A-270", "Bahnhofstr. 1, 50667 Köln", "Parkplatz Nord",
      "Herr Bauleiter", "Sam Sakra (150 SA · +49222)", "Warnkegel ×3 (LKW 7)",
      "Warnweste Pflicht", "KRITISCHER EINSATZ"]) expect(tout, s).toContain(s);
    // ce qui doit sauter aux yeux ne se noie PAS dans la ligne
    expect(marken.map((m) => m.art)).toContain("kritisch");
    expect(lauf.join("\n")).not.toContain("KRITISCHER EINSATZ");
    expect(lauf.join("\n")).not.toContain("Warnweste Pflicht");
    // et une Schicht annulée ne dit que son annulation
    const wa = woche("Ausfallschicht bezahlt");
    const Pa = planModell("Ali Arbeiter", wa, weekEinsaetze(wa), 0, {}, SD);
    const sa = bandStuecke(Pa.tage[0].einsaetze[0], T, "Ali");
    expect(sa.marken.some((m) => m.art === "ausfall")).toBe(true);
    expect([...sa.lauf, ...sa.marken.map((m) => m.text)].join("\n")).toContain("Bitte nicht anreisen.");
  });

  it("une ligne trop longue se coupe sans dépasser la carte", () => {
    const zeilen = umbrechen("Ein sehr langer Treffpunkt mit vielen Wörtern hinter dem Bahnhof", 200, messe);
    expect(zeilen.length).toBeGreaterThan(1);
    for (const z of zeilen) expect(messe(z)).toBeLessThanOrEqual(200);
    const ohneLeer = umbrechen("Bahnhofstrasse-ohne-Leerzeichen-sehr-lang", 140, messe);
    for (const z of ohneLeer) expect(messe(z)).toBeLessThanOrEqual(140);
  });
});

describe("l'écran WhatsApp : le bon chat, puis Strg+V", () => {
  const APP = fs.readFileSync(path.resolve(process.cwd(), "src/legacy/App.jsx"), "utf8");
  const stueck = (deb, fin) => { const i = APP.indexOf(deb); return i < 0 ? "" : APP.slice(i, APP.indexOf(fin, i) + fin.length); };
  const bild = stueck("const bildSenden=async()=>{", "senden.\"));};");
  const text = stueck("const textSenden=async(ev)=>{", "senden.\"));};");
  it("le chat s'ouvre sur le BON numéro et SANS texte (au PC, le texte d'accompagnement était « lunaire »)", () => {
    expect(APP).toMatch(/const chatOeffnen=\(\)=>window\.open\(waLink\(curTel,""\),"_blank","noopener"\)/);
  });
  // Wilfrid, 13.10.2026 : « c'est important qu'on puisse envoyer la photo en
  // 1 clic ». UNE photo, donc UN geste : plus de page à enchaîner.
  it("l'image part d'UN SEUL clic : partagée au téléphone, copiée et le chat ouvert au PC", () => {
    expect(bild).not.toBe("");
    expect(APP).toMatch(/planBildBlob\(curModell,T,document,\{monatsName\}\)/);
    expect(bild).toMatch(/if\(amTelefon\(\)&&navigator\.canShare&&navigator\.canShare\(\{files:\[datei\]\}\)\)/);
    expect(bild).toMatch(/navigator\.share\(\{files:\[datei\],text:curBegleit\}\)/);
    expect(bild).toMatch(/navigator\.clipboard\.write\(\[new window\.ClipboardItem\(\{"image\/png":bild\.blob\}\)\]\)/);
    expect(bild).toMatch(/if\(!kopiert\)ladeBild\(datei\);\s*chatOeffnen\(\);\s*gesendet\(\);/);
    // plus aucune suite à enchaîner : le bouton ne compte plus de pages
    expect(APP).not.toContain("naechsteSeite");
    expect(APP).not.toContain("kopierStand");
    expect(APP).toMatch(/🖼 <span>\{bildBereit\?tt\("Als Bild senden"\):tt\("Wird geladen …"\)\}<\/span>/);
  });
  it("le texte formaté : copié au PC (émoticônes et gras intacts au collage), puis le chat ; au téléphone, le lien", () => {
    expect(text).not.toBe("");
    expect(text).toMatch(/if\(amTelefon\(\)\)\{gesendet\(\);return;\}/);
    expect(text).toMatch(/navigator\.clipboard\.writeText\(curMsg\)/);
    expect(text).toMatch(/chatOeffnen\(\);/);
    expect(APP).toMatch(/onClick=\{textSenden\}/);
  });
  it("la consigne reste affichée sous les boutons, et l'envoi pose la date d'envoi", () => {
    expect(APP).toMatch(/kopiertHinweis&&kopiertHinweis\.fuer===cur&&<div className="hint wax-kopiert no-print">/);
    expect(bild).toMatch(/gesendet\(\)/);
    // 06.11.2026 · recalé, diffs NOMMÉS et VOULUS : 12226e080 (LAUF 4 · ma-erreichbarkeit,
    // tour 6, règle B1' du coordinateur) puis ba638f50a (tour 8, m1). L'envoi pose
    // toujours la date d'envoi, sur l'état courant (`...waState`), mais seulement sous les
    // clés que le texte envoyé solde vraiment (`waEintraege`) : `curKey` seul marquait
    // « reçues » les cellules d'un homonyme absentes du texte. Le comportement de
    // `waEintraege` est gardé par src/__tests__/ma-erreichbarkeit/tour8-mj1b-m1-m2.test.jsx.
    // Tour 9 (même lot) : le geste passe par `waGesendet` — la liste des orphelines part
    // d'abord dans state:wa_ohne, puis les clés ; un refus se DIT (toast) et ne pose rien.
    // Comportement : src/__tests__/ma-erreichbarkeit/tour9-wa-ohne-kv-spiegel-pglite.test.js.
    expect(APP).toContain('const gesendet=()=>{waGesendet({week,eins,name:cur,stammdaten:data.stammdaten,waState,setWaState}).then((ok)=>{if(ok===false)toast(tt("Sendezeit nicht gespeichert — bitte erneut senden."),"err");});};');
  });
});
