// ============================================================
//  M9 (03.12) LN-STRUKTUR C — la nouvelle structure dans l'écran, sous la clé ln:struktur_1203 (AUS). DONNÉES INVENTÉES.
//   ① AUS : la vue d'avant C se reconstruit À L'OCTET (md5 de la vue livrée par A) ; chaque ajout porte la garde ;
//      rendu : aucune trace de la nouvelle structure, l'écran d'hier (Bereiche, onglet « Ohne LN (Zeitraum) »)
//   ② AN : la tête = quatre chiffres + « Fehlende anmahnen », rien d'autre ; on entre sur « Zu prüfen » ; les zones
//      fermées ne sont pas rendues (ni Postfach, ni Fehlend) ; aucun montant
//   ③ AUCUN GESTE PERDU, DROITS IDENTIQUES : pour chaque jour et chaque profil, la carte du jour sous AN = la carte
//      d'hier, au caractère près (le contact seulement replié) ; pour chaque box, la BoxCard de « Fehlend » = celle de
//      « Ohne LN (Zeitraum) » ; aucun droit n'est relu par les nouveaux fichiers
//   ④ les liens d'hier (lnZiel, cloches, recherche) : un onglet d'hier mène à sa zone, l'ancre de l'onglet est gardée
//   ⑤ un document UNE fois : l'Eingang du Postfach monté dans « Zu prüfen » ne remontre pas un fichier déjà dans la file
//   ⑥ la paie : aucun taux, montant ni Zeiterfassung dans les nouveaux fichiers ; LnPruefPanel reçoit les props d'hier
//   ⑦ aucune ancre renommée
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { MEM } from "../../lib/storage.js";
import { queryClient } from "../../data/queryClient.js";
import { setActiveLang } from "../../i18n.js";
import { emptyBlock } from "../../lib/woche.js";
import { lnKey } from "../../modules/ln/logic.js";
import { lnStrukturSetzen, kopfZahlen, ausDateien, ohneDateien, zuPruefenFile, LN_ZONEN, LN_STRUKTUR_ANKER } from "../../modules/ln/lnStruktur.js";
import { lmvVorC, PAARE_C } from "../../modules/ln/__tests__/_ln-struktur-c.js";
import LnManagementView from "../../modules/ln/components/LnManagementView.jsx";
import LnStrukturKopf from "../../modules/ln/components/LnStrukturKopf.jsx";

const lies = (f) => readFileSync(f, "utf8");
const VUE = "src/modules/ln/components/LnManagementView.jsx";
const md5 = (s) => createHash("md5").update(s).digest("hex");

const TAG = "09.11-15.11";
const MONTAG = new Date("2026-11-09T00:00:00.000Z").toISOString();
function woche() {
  const mk = (t, ap) => {
    const b = emptyBlock(); b.addr = "Adresse-" + t;
    for (let d = 0; d < 5; d++) { b.titles[d] = "Baustelle-" + t; b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "Kunde-" + t, anr: "A-000" + t, ap }; }
    b.pers = [{ perDay: Array(7).fill(null).map((_, d) => ({ funktion: d < 5 ? "150 SA" : "", gemeldet: d < 5 ? "MA-1" : "", abgerechnet: "", auto: "" })) }];
    return b;
  };
  const w = { tag: TAG, monday: MONTAG, blocks: [mk("1", "AP-1, 0170 0000000"), mk("2", "")] };
  w.blocks[1].days[3].ln = "X";   // un jour déjà coché
  return w;
}
const LN = {
  [lnKey(TAG, 0, 1)]: { st: "hochgeladen", quelle: "sakra", fileId: "f-1", fname: "ln-1.pdf" },        // reçu : à prüfen
  [lnKey(TAG, 1, 2)]: { st: "hochgeladen", quelle: "mitarbeiter", fileId: "f-2", fname: "ln-2.pdf" },  // envoyé par un MA
  [lnKey(TAG, 0, 4)]: { st: "abgelehnt", quelle: "sakra", fileId: "f-3", fname: "ln-3.pdf", motiv: "unleserlich" },
};
const rendre = (extra = {}) => {
  const w = woche();
  return renderToStaticMarkup(createElement(QueryClientProvider, { client: queryClient },
    createElement(LnManagementView, { data: { weeks: [w], stammdaten: { mitarbeiter: [{ id: "ma-1", name: "MA-1" }] } },
      week: w, wi: 0, lnState: LN, setLnState: () => {}, updateWeek: () => {}, msgs: [], setMsgs: () => {},
      toast: () => {}, akteur: "LN-Management", drole: "lnb", ...extra })));
};
const anker = (h) => new Set([...h.matchAll(/data-anker="([^"]+)"/g)].map((m) => m[1]));
/** Le nœud `<div data-such-key="…">…</div>` entier (divs équilibrées). */
function karte(h, such) {
  const i = h.indexOf(`<div data-such-key="${such}"`);
  if (i < 0) return null;
  const re = /<div\b|<\/div>/g; re.lastIndex = i; let tief = 0, m;
  while ((m = re.exec(h))) { tief += m[0] === "</div>" ? -1 : 1; if (tief === 0) return h.slice(i, re.lastIndex); }
  return null;
}
/** Le contact : ouvert hier, replié sous AN — mêmes liens. On compare la carte sans lui, et ses liens à part. */
const ohneKontakt = (k) => k.replace(/<span class="ln-contact">[\s\S]*?<\/span>(?=<|$)/g, "§K").replace(/<details class="ln-contact ln-contact-zu"[\s\S]*?<\/details>/g, "§K");
const kontaktLinks = (k) => [...k.matchAll(/href="((?:tel|mailto):[^"]+)"/g)].map((m) => m[1]).sort();

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setActiveLang("de"); queryClient.clear(); });
afterEach(() => lnStrukturSetzen(null));

describe("① AUS : l'écran d'hier", () => {
  it("la vue d'avant C se reconstruit à l'octet (la vue livrée par A) ; chaque ajout porte la garde", () => {
    const v = lmvVorC(lies(VUE));
    expect(md5(v)).toBe("c87f2331e3346311baa3027081c4c901");
    expect(v.split("\n").length - 1).toBe(1263);
    for (const [jetzt, vorher] of PAARE_C) {
      expect(jetzt, jetzt.slice(0, 80)).toMatch(/strukturAn|lnStrukturAn|LnStruktur/);
      expect(jetzt.length).toBeGreaterThan(vorher.length);   // C n'enlève rien : il ajoute, sous la garde
    }
  });
  it("rendu AUS : aucune trace de la nouvelle structure ; les Bereiche et l'onglet d'hier", () => {
    lnStrukturSetzen(false);
    for (const z of [{}, { lnZiel: { key: lnKey(TAG, 0, 1), t: 1 } }]) {
      const h = rendre(z);
      expect(h).not.toMatch(/ln\.struktur|data-ln-struktur|data-ln-zone|ln\.kopf-zahlen/);
      for (const b of ["eingang", "zuordnung", "vorbereitung", "abrechnung", "archiv"]) expect(h).toContain(`data-anker="ln.bereich-${b}"`);
      expect(h).toContain('data-anker="ln-volet-praesenz"');
    }
    expect(rendre()).toContain("Baustellen­boxen ohne LN");
  });
});

describe("② AN : la tête et les zones", () => {
  it("quatre chiffres + « Fehlende anmahnen » ; plus de tuiles d'hier, de bandeau, d'alerte ; on entre sur « Zu prüfen »", () => {
    lnStrukturSetzen(true);
    const h = rendre();
    const a = anker(h);
    // les compteurs se lisent encore (Dokumentenablage) : « … », comme LnKopf hier — aucun pas proposé tant qu'on ne sait pas
    for (const x of ["ln.kopf", "ln.kopf-zahlen", "ln.kopf-anmahnen", "ln.kopf-pruefen", "ln.kopf-fehlend", "ln.kopf-abrechnung", "ln.kopf-woche", "ln.struktur.pruefen"]) expect(a.has(x), x).toBe(true);
    for (const z of LN_ZONEN) expect(a.has(`ln.bereich-${z.id}`), z.id).toBe(true);
    expect(h).not.toMatch(/class="warn-gross"|ln-kopf-ring|ln-kopf-satz|>Ohne RE</);
    expect(h.match(/Fehlende anmahnen/g)).toHaveLength(1);   // un seul bouton : le doublon de la barre est parti
  });
  it("la tête seule : les chiffres de kopfZahlen, chacun ouvre sa zone ; le pas = la file, sinon ce qui manque", () => {
    const zonen = [];
    const kopf = (zahlen, laedt = false) => LnStrukturKopf({ wocheTag: TAG, zahlen, laedt, onZone: (z) => zonen.push(z), onAnmahnen: () => zonen.push("anmahnen") });
    const z = kopfZahlen({ bilanz: { zuPruefen: 1, ohneRe: 2, komplett: 3, gesamt: 10 }, boxBilanz: { ohneLn: 2 }, rgBilanz: { vorschlag: 1 }, pruefenAnzahl: 2 });
    const h = renderToStaticMarkup(kopf(z));
    expect([...h.matchAll(/<div class="kv[^"]*">([^<]*)<\/div>/g)].map((m) => m[1])).toEqual(["2", "2", "3", "3/10"]);
    expect(h).toMatch(/data-anker="ln\.kopf-schritt"[^>]*>(?:(?!data-anker)[\s\S])*?>Zu prüfen</);
    expect(renderToStaticMarkup(kopf({ ...z, pruefen: 0 }))).toMatch(/data-anker="ln\.kopf-schritt"[^>]*>(?:(?!data-anker)[\s\S])*?>Fehlend</);
    expect(renderToStaticMarkup(kopf({ ...z, pruefen: 0, fehlend: 0 }))).not.toContain("ln.kopf-schritt");
    expect(renderToStaticMarkup(kopf(z, true))).not.toContain("ln.kopf-schritt");
    // les gestes : chaque tuile ouvre sa zone, le bouton relance (le geste d'hier, passé par la vue)
    const knoten = []; const lauf = (el) => { if (!el || typeof el !== "object") return; if (Array.isArray(el)) return el.forEach(lauf); if (el.props) { knoten.push(el); lauf(el.props.children); } };
    lauf(kopf(z));
    for (const k of knoten) if (k.props.onOpen) k.props.onOpen();
    knoten.find((k) => k.props["data-anker"] === "ln.kopf-anmahnen").props.onClick();
    expect(zonen).toEqual(["pruefen", "fehlend", "abrechnung", "woche", "anmahnen"]);
    expect(h).not.toMatch(/€|EUR\b/);
  });
  it("les zones fermées ne sont pas rendues : ni Fehlend, ni le Postfach (replié, lu seulement ouvert)", () => {
    lnStrukturSetzen(true);
    const h = rendre();
    expect(h).not.toContain("ln.struktur.fehlend");
    expect(h).not.toContain('data-anker="ln.postfach"');
    expect(h).not.toContain("ln-postfach.filter");
    expect(h).toContain('data-anker="ln.struktur.postfach-eingang"');
    expect(h).not.toMatch(/<details[^>]*data-anker="ln\.struktur\.postfach-eingang"[^>]*open/);
  });
  it("aucun montant dans la tête ni dans « Zu prüfen »", () => {
    lnStrukturSetzen(true);
    const h = rendre();
    expect(h).not.toMatch(/€|EUR\b|Stundensatz|Zeiterfassung/);
  });
});

describe("③ aucun geste perdu, droits identiques — carte par carte, profil par profil", () => {
  const ROLLEN = ["lnb", "master", "chefin", "verwaltung", "einsatzleiter", "teamleiter", "mitarbeiter"];
  it("la carte de chaque jour : sous AN (file ou lien) = hier, au caractère près ; le contact replié, mêmes liens", () => {
    let verglichen = 0;
    for (const drole of ROLLEN) for (const bi of [0, 1]) for (let d = 0; d < 5; d++) {
      const key = lnKey(TAG, bi, d);
      const z = { drole, lnZiel: { key, t: 1 + d + 10 * bi } };
      lnStrukturSetzen(false); const alt = karte(rendre(z), `tag:${key}`);
      lnStrukturSetzen(true); const neu = karte(rendre(z), `tag:${key}`);
      if (!alt) { expect(neu, `${drole} ${key} : hier absente, aujourd'hui aussi`).toBe(null); continue; }
      expect(neu, `${drole} ${key}`).not.toBe(null);
      expect(ohneKontakt(neu), `${drole} ${key}`).toBe(ohneKontakt(alt));
      expect(kontaktLinks(neu)).toEqual(kontaktLinks(alt));
      verglichen += 1;
    }
    expect(verglichen).toBeGreaterThanOrEqual(ROLLEN.length * 8);
  });
  it("la BoxCard de chaque box : « Fehlend » = « Ohne LN (Zeitraum) » d'hier, pour chaque profil (Teamleiter : anfordern/erinnern, comme hier)", () => {
    let verglichen = 0;
    for (const drole of ROLLEN) {
      lnStrukturSetzen(false); const alt = rendre({ drole });
      lnStrukturSetzen(true); const neu = rendre({ drole, lnZiel: { key: "", unteransicht: "zeitraum", t: 9 } });
      expect(neu).toContain("ln.struktur.fehlend");
      for (const bi of [0, 1]) {
        const k = `box:${TAG}|${bi}|box`;
        const a = karte(alt, k);
        if (!a) continue;
        expect(ohneKontakt(karte(neu, k)), `${drole} ${k}`).toBe(ohneKontakt(a));
        verglichen += 1;
      }
    }
    expect(verglichen).toBeGreaterThanOrEqual(ROLLEN.length);
  });
  it("les nouveaux fichiers ne relisent aucun droit : les gestes restent ceux des cartes et des panneaux d'hier", () => {
    for (const f of ["src/modules/ln/components/LnStrukturSicht.jsx", "src/modules/ln/components/LnStrukturKopf.jsx", "src/modules/ln/lnStruktur.js"]) {
      const s = lies(f).replace(/\/\/.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "");
      expect(s, f).not.toMatch(/darf[A-Z(]|roles\.js|drole|schreibRechte|repository|supabase/);
    }
    // la vue passe ses cartes, telles quelles
    const v = lies(VUE);
    expect(v).toContain("karte={(e) => EintragCard(e)} boxKarte={(box) => BoxCard(box)}");
  });
});

describe("④ les liens d'hier mènent à leur zone ; les ancres des onglets restent", () => {
  it("lnZiel postfach → Archiv, l'onglet Postfach ouvert, son ancre ; zeitraum → Fehlend ; un jour → Zu prüfen", () => {
    lnStrukturSetzen(true);
    const p = rendre({ lnZiel: { key: "", unteransicht: "postfach", t: 3 } });
    expect(p).toMatch(/<button type="button" class="on" data-anker="ln-volet-postfach" data-ln-seg="postfach">/);
    expect(p).toContain('data-ln-zone="archiv"');
    expect(p).toContain('data-anker="ln.postfach"');
    expect(rendre({ lnZiel: { key: "", unteransicht: "zeitraum", t: 4 } })).toContain("ln.struktur.fehlend");
    expect(rendre({ lnZiel: { key: lnKey(TAG, 1, 0), t: 5 } })).toContain('data-anker="ln.struktur.ziel"');   // jour hors file : la carte en tête
  });
  it("les ancres du bandeau d'hier sont portées par le même onglet", () => {
    expect(LN_STRUKTUR_ANKER).toEqual({ ar: "ln-volet-ausgabe-rueckgabe", praesenz: "ln-volet-praesenz", postfach: "ln-volet-postfach", dossier: "ln-volet-dossier" });
    expect(lies(VUE)).toContain('<span className="fns" data-anker="ln-ar-andere-wochen"> +{arZp.andere} {tt("in anderen Wochen")}</span> : null }}');
  });
});

describe("⑤ un document une fois : la file et l'Eingang du Postfach", () => {
  it("l'Eingang monté dans « Zu prüfen » retire les fichiers déjà dans la file (carte, envoi MA via boxRec, retour signé)", () => {
    const W = "24.08-30.08";
    const file = zuPruefenFile({
      liste: [{ key: `${W}|0|0`, bi: 0, lnStatus: "eingereicht", rec: { fileId: "f-karte" } }],
      maAnfragen: [{ id: "m:x", box: { key: `${W}|5|box`, tage: [], boxRec: { fileId: "f-ma" } } }],
    });
    const aus = ausDateien(file, [{ id: "z", dateien: [{ fileId: "f-zurueck" }] }]);
    expect([...aus].sort()).toEqual(["f-karte", "f-ma", "f-zurueck"]);
    const lesung = { dossiers: [
      { id: "d1", dateien: [{ fileId: "f-karte" }] }, { id: "d2", dateien: [{ fileId: "f-ma" }] },
      { id: "d3", dateien: [{ fileId: "f-zurueck" }] }, { id: "d4", dateien: [{ fileId: "f-neu" }] }], andere: 1 };
    const r = ohneDateien(lesung, aus);
    expect(r.dossiers.map((d) => d.id)).toEqual(["d4"]);
    expect(r.andere).toBe(1);
    const alle = [...file.karten.flatMap((e) => [e.rec.fileId]), "f-ma", "f-zurueck", ...r.dossiers.flatMap((d) => d.dateien.map((x) => x.fileId))];
    expect(alle.length).toBe(new Set(alle).size);
  });
  it("sans ensemble : la lecture du Postfach est le MÊME objet (rien ne bouge à AUS, ni dans l'onglet Postfach)", () => {
    const l = { dossiers: [{ id: "a" }] };
    expect(ohneDateien(l, null)).toBe(l);
    expect(ohneDateien(l, new Set())).toBe(l);
    const pf = lies("src/modules/ln/components/LnPostfach.jsx");
    expect(pf).toContain('sichtAnfang = "", achseAnfang = "", ausschliessenDateien = null,');
    expect(pf).toContain("() => ohneDateien(clean(baustelleKey) ? fuerBaustelle(lesungAlle, baustelleKey) : lesungAlle, ausschliessenDateien),");
    // seul « Zu prüfen » le passe ; l'onglet Postfach d'hier ne le reçoit pas
    expect((lies(VUE).match(/ausschliessenDateien=/g) || []).length).toBe(1);
    expect(lies(VUE)).toContain('sichtAnfang="eingang" ausschliessenDateien={aus} />}');
  });
});

describe("⑥ la paie", () => {
  it("les nouveaux fichiers : aucun taux, montant ni Zeiterfassung ; LnPruefPanel reçoit les props d'hier, rien d'autre", () => {
    for (const f of ["src/modules/ln/components/LnStrukturSicht.jsx", "src/modules/ln/components/LnStrukturKopf.jsx"]) {
      const s = lies(f).replace(/\/\/.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "");
      expect(s, f).not.toMatch(/€|betrag|stundensatz|stundenlohn|lohnsatz|zeiterfassung|zeitbefund|\bkosten\b|preis/i);
      expect(s, f).not.toMatch(/from "[^"]*(lohn|zeitbefund|zeiterfassung|abwesenheit)[^"]*"/);
    }
    const panels = lies(VUE).match(/<LnPruefPanel [^>]*\/>/g);
    expect(panels).toHaveLength(2);
    for (const p of panels) expect(p).toBe("<LnPruefPanel liste={mgmt.liste || []} alleWochen={mgmt.alleWochenListe || mgmt.liste || []} />");
  });
});

describe("⑦ aucune ancre renommée", () => {
  it("chaque ancre littérale de la vue d'avant C est encore dans la vue", () => {
    const v = lies(VUE);
    const lit = (s) => new Set([...s.matchAll(/(?:data-anker|anker)=["{]"?([a-zA-Z0-9._-]+)"/g)].map((m) => m[1]));
    const vorher = lit(lmvVorC(v)); const jetzt = lit(v);
    expect(vorher.size).toBeGreaterThan(10);
    for (const a of vorher) expect(jetzt.has(a), a).toBe(true);
  });
});
