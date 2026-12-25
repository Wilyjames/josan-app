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
import { lnStrukturSetzen, kopfZahlen, ersterSatz, tankbelegeTeilen, LN_SEGS_NEU, LN_NEU_LABEL, ausDateien, ohneDateien, zuPruefenFile, LN_ZONEN, LN_STRUKTUR_ANKER } from "../../modules/ln/lnStruktur.js";
import { lmvVorC, boxVorC, PAARE_C, PAARE_C_BOX } from "../../modules/ln/__tests__/_ln-struktur-c.js";
import LnManagementView from "../../modules/ln/components/LnManagementView.jsx";
import LnStrukturKopf, { LnStrukturReiter } from "../../modules/ln/components/LnStrukturKopf.jsx";
import LnStrukturSicht from "../../modules/ln/components/LnStrukturSicht.jsx";
import { ErledigtHuelle } from "../../modules/ln/components/LnErledigt.jsx";
import * as M from "../../modules/ln/management.js";
import { modulBandGlieder } from "../../modules/gemeinsam/enteteModell.js";
import { LN_REITER_LABEL } from "../../modules/ln/lnBereiche.js";
import { LN_MODUL_CSS } from "../../styles/lnModul.js";
import { LnSec } from "../../modules/ln/components/LnSec.jsx";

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
/** Les gestes d'une carte : chaque bouton, par son ancre (sinon son libellé), avec disabled et title — trié. */
const ohneTags = (x) => x.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
const attr = (a, n) => { const m = a.match(new RegExp(` ${n}="([^"]*)"`)); return m ? m[1] : ""; };
const gesten = (h) => [...h.matchAll(/<button([^>]*)>([\s\S]*?)<\/button>/g)]
  .map(([, a, inn]) => `${attr(a, "data-anker") ? "@" + attr(a, "data-anker") : ohneTags(inn)} | ${/ disabled=""/.test(a) ? "aus" : "an"} | ${attr(a, "title")}`).sort();
const knoepfe = (h) => [...h.matchAll(/<button([^>]*)>([\s\S]*?)<\/button>/g)].map(([, , inn]) => ohneTags(inn));
const ankerListe = (h) => [...h.matchAll(/data-anker="([^"]+)"/g)].map((m) => m[1]).sort();

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setActiveLang("de"); queryClient.clear(); });
afterEach(() => lnStrukturSetzen(null));

describe("① AUS : l'écran d'hier", () => {
  it("la vue d'avant C se reconstruit à l'octet (la vue livrée par A) ; chaque ajout porte la garde", () => {
    const v = lmvVorC(lies(VUE));
    expect(md5(v)).toBe("c87f2331e3346311baa3027081c4c901");
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    for (const [jetzt, vorher] of [...PAARE_C, ...PAARE_C_BOX]) {
      expect(jetzt, jetzt.slice(0, 80)).toMatch(/strukturAn|lnStrukturAn|LnStruktur|kompakt|ErledigtHuelle/);
      expect(jetzt.length).toBeGreaterThan(vorher.length);   // C n'enlève rien : il ajoute, sous la garde
    }
    // C-2 : BoxKarte d'avant C, à l'octet (celle livrée par A) ; `kompakt` n'est vrai que depuis « Fehlend » (LnStrukturSicht)
    expect(md5(boxVorC(lies("src/modules/ln/components/BoxKarte.jsx")))).toBe("c2fb798825436a100ed8601baec7a545");
    expect(lies(VUE).match(/BoxCard\(box, true\)/g)).toHaveLength(1);
    expect(lies(VUE)).toContain("boxKarte={(box) => BoxCard(box, true)} fokusKey={fokusKey}");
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
  it("C-3 : sans bande du Ressort, l'en-tête et la barre de CHAQUE module (ModulKopf + ModulBereiche) ; plus de tuiles ni de cartes ; on entre sur « Zu prüfen »", () => {
    lnStrukturSetzen(true);
    const h = rendre();
    const a = anker(h);
    for (const x of ["ln.kopf", "ln.bereiche", "ln.struktur.pruefen"]) expect(a.has(x), x).toBe(true);
    for (const z of LN_ZONEN) expect(a.has(`ln.bereich-${z.id}`), z.id).toBe(true);
    expect(h).toContain('<header class="mod-kopf" data-anker="ln.kopf">');
    expect(h).toContain('<nav class="mod-bereiche no-print"');
    for (const weg of ["ln.kopf-zahlen", "ln.kopf-pruefen", "ln.kopf-woche", "ln-bereich"]) expect(h, weg).not.toContain(weg);
    expect(h).not.toMatch(/class="warn-gross"|ln-kopf-ring|class="kpis"|>Ohne RE<|Tage komplett/);
    expect(h).not.toContain("Fehlende anmahnen");   // C-3 : le geste vit dans la section Fehlend
  });
  it("C-3 : la tête — la phrase du stand, les compteurs « à faire » en pastille ; sous la bande du Ressort : rien ; Fehlende anmahnen dans Fehlend", () => {
    const z = kopfZahlen({ bilanz: { zuPruefen: 1, ohneRe: 2, komplett: 3, gesamt: 10 }, boxBilanz: { ohneLn: 2 }, rgBilanz: { vorschlag: 1 }, pruefenAnzahl: 2 });
    const kopf = (p) => renderToStaticMarkup(createElement(LnStrukturKopf, { wocheTag: TAG, zahlen: z, seg: "fehlend", onWahl: () => {}, ...p }));
    const h = kopf({});
    expect(h).toContain("2 zu prüfen · 2 fehlend · 3 in der Abrechnung offen");
    expect([...h.matchAll(/<span class="mod-bereich-zahl"[^>]*>(\d+)<\/span>/g)].map((m) => m[1])).toEqual(["2", "2", "3"]);
    expect(h).toMatch(/data-anker="ln\.bereich-fehlend"[^>]*>|class="ln-card mod-bereich an"[^>]*data-anker="ln\.bereich-fehlend"/);
    expect(kopf({ laedt: true })).not.toContain("mod-bereich-zahl");
    expect(kopf({ band: true })).toBe("");
    expect(kopf({ zahlen: { ...z, pruefenMindestens: true } })).toContain("≥ 2 zu prüfen");
    expect(h).not.toMatch(/€|EUR\b/);
    // la ligne discrète de la zone Woche (la tuile « Tage komplett » est partie)
    const w = renderToStaticMarkup(createElement(LnStrukturReiter, { seg: "praesenz", setSeg: () => {}, hinweis: { woche: "3/10 Tage komplett" } }));
    expect(w).toContain('data-anker="ln.struktur.hinweis-woche"');
    expect(w).toContain("3/10 Tage komplett");
    expect(renderToStaticMarkup(createElement(LnStrukturReiter, { seg: "re", setSeg: () => {}, hinweis: { woche: "x" } }))).not.toContain("hinweis-woche");
    // « Fehlende anmahnen » : un bouton d'en-tête de la section Fehlend, le geste d'hier
    let geklickt = 0;
    const f = renderToStaticMarkup(createElement(LnStrukturSicht, { seg: "fehlend", wocheTag: TAG, karte: () => null, boxKarte: () => null, onAnmahnen: () => { geklickt += 1; } }));
    expect(f).toMatch(/<span class="sec-act"><button type="button" class="btn-dark no-print" data-anker="ln\.kopf-anmahnen"><svg class="ln-ikon"[^>]*>[\s\S]*?<\/svg>Fehlende anmahnen<\/button>/);   // M13 (04.12) format LN, règle 9 du cahier M3 : l'icône du module à la place de l'emoji ⏰ ; même bouton, même ancre, même place
    expect(geklickt).toBe(0);
    expect(lies(VUE)).toContain("onAnmahnen={() => mgmt.anmahnen()}");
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
  it("la BoxCard de chaque box : « Fehlend » (rangée, C-2) a les MÊMES gestes et les MÊMES droits que « Ohne LN (Zeitraum) » d'hier, pour chaque profil", () => {
    //  C-2 : la carte n'est plus la même au caractère près (encart Vorschlag en une ligne, « Zuordnen … » et « ⓘ » repliés) ;
    //  on compare donc ses GESTES : chaque bouton (par son ancre, sinon son libellé), avec son état (disabled) et son titre,
    //  le même nombre de fois ; et toutes les ancres d'hier. Teamleiter : les siens d'hier (anfordern / erinnern), pas un de plus.
    let verglichen = 0; let kompakt = 0;
    for (const drole of ROLLEN) {
      lnStrukturSetzen(false); const alt = rendre({ drole });
      lnStrukturSetzen(true); const neu = rendre({ drole, lnZiel: { key: "", unteransicht: "zeitraum", t: 9 } });
      expect(neu).toContain("ln.struktur.fehlend");
      for (const bi of [0, 1]) {
        const k = `box:${TAG}|${bi}|box`;
        const a = karte(alt, k);
        if (!a) continue;
        const n = karte(neu, k);
        expect(n, `${drole} ${k}`).not.toBe(null);
        expect(gesten(n), `${drole} ${k}`).toEqual(gesten(a));
        expect(ankerListe(n).filter((x) => !x.startsWith("ln.struktur.")), `${drole} ${k}`).toEqual(ankerListe(a));
        expect(kontaktLinks(n)).toEqual(kontaktLinks(a));
        if (n.includes("ln.struktur.zuordnen")) kompakt += 1;
        verglichen += 1;
      }
    }
    expect(verglichen).toBeGreaterThanOrEqual(ROLLEN.length);
    expect(kompakt, "l'encart rangé est bien exercé").toBeGreaterThan(0);
  });
  it("C-2 · l'encart Vorschlag rangé : une ligne + Akzeptieren ; visibles anfordern/erinnern et hochladen ; le reste dans « Zuordnen … », dans l'ordre d'hier", () => {
    lnStrukturSetzen(false); const alt = karte(rendre({ drole: "lnb" }), `box:${TAG}|0|box`);
    lnStrukturSetzen(true); const neu = karte(rendre({ drole: "lnb", lnZiel: { key: "", unteransicht: "zeitraum", t: 9 } }), `box:${TAG}|0|box`);
    const v = neu.slice(neu.indexOf('data-anker="ln.struktur.vorschlag"'));
    const zeile = v.slice(0, v.indexOf('class="rowbtns no-print ln-struktur-weiter"'));
    expect(zeile).toContain("lnb-box-akzeptieren");
    const sichtbar = v.slice(v.indexOf('class="rowbtns no-print ln-struktur-weiter"'), v.indexOf('data-anker="ln.struktur.zuordnen"'));
    expect(knoepfe(sichtbar)).toEqual(["LN anfordern", "LN selbst hochladen"]);   // M13 (04.12) format LN, règle 9 : les emoji 📨 🗂 deviennent les icônes du module (une par bouton, ci-dessous) ; mêmes libellés, même ordre
    expect((sichtbar.match(/<svg class="ln-ikon"/g) || []).length).toBe(2);
    const zu = v.slice(v.indexOf('data-anker="ln.struktur.zuordnen"'), v.indexOf('data-anker="ln.struktur.vorschlag-info"'));
    expect(zu.replace(/<details class="ln-struktur-info-zu" $/, "")).not.toMatch(/<details|<summary/);   // M13 HOTFIX (04.12, « où est le zuordnung des LN ? », plan validé par M3 16:48Z) : plus de repli du tout — les gestes de Zuordnung sont visibles dans la carte (avant : « pas ouvert par défaut »)
    expect(zu).toMatch(/^data-anker="ln\.struktur\.zuordnen"><span class="ln-struktur-zu-t">Zuordnen:<\/span>/);
    expect(knoepfe(zu)).toEqual(["Manuell zuordnen", "Zeitraum auf alle Baustellen", "Nach A-Nummer", "Aus Datencenter zuordnen"]);   // M13 (04.12) format LN, règle 9 : 🗓 🗓 🔑 🗄 → icônes du module ; mêmes libellés, même ordre
    expect((zu.match(/<svg class="ln-ikon"/g) || []).length).toBe(4);
    // l'ordre d'hier, sans les visibles
    const hier = knoepfe(alt.slice(alt.indexOf("Vorschlag Leistungszeitraum"))).filter((x) => /Manuell|alle Baustellen|A-Nummer|Datencenter/.test(x));
    expect(hier.slice(0, 4)).toEqual(knoepfe(zu));
    // l'explication et l'historique des remises : repliés, présents
    expect(v).toMatch(/<details class="ln-struktur-info-zu" data-anker="ln\.struktur\.vorschlag-info"><summary/);
    expect(v).toContain("Ein LN je Baustellenbox über den ganzen Zeitraum.");
    expect(v).toContain("lnb-box-einreichungen");
    // AUS / hors Fehlend : l'encart d'hier, inchangé
    expect(alt).not.toContain("ln.struktur.");
  });
  it("les nouveaux fichiers ne relisent aucun droit : les gestes restent ceux des cartes et des panneaux d'hier", () => {
    for (const f of ["src/modules/ln/components/LnStrukturSicht.jsx", "src/modules/ln/components/LnStrukturKopf.jsx", "src/modules/ln/lnStruktur.js"]) {
      const s = lies(f).replace(/\/\/.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "");
      expect(s, f).not.toMatch(/darf[A-Z(]|roles\.js|drole|schreibRechte|repository|supabase/);
    }
    // la vue passe ses cartes, telles quelles
    const v = lies(VUE);
    expect(v).toContain("karte={(e) => EintragCard(e)} boxKarte={(box) => BoxCard(box, true)}");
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
    expect(lies(VUE)).toContain('hinweis={{ ausgabe: arZp.andere > 0 ? <span data-anker="ln-ar-andere-wochen">+{arZp.andere} {tt("in anderen Wochen")}</span> : ""');   // 25.12.2026 (Chef) : « Ausgabe · Rückgabe » est de nouveau une entrée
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
    // C-2 (e) : la lecture du Postfach reste entière (ses autres vues, ses compteurs) ; seule la vue Eingang perd les pièces de la file
    expect(pf).toContain("() => (clean(baustelleKey) ? fuerBaustelle(lesungAlle, baustelleKey) : lesungAlle),");
    expect(pf.match(/ohneDateien\(/g)).toHaveLength(1);
    expect(pf).toContain("{sicht === SICHT_EINGANG && (<LnEingangTafel lesung={ohneDateien(lesung, ausschliessenDateien)} ");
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
    expect(panels).toHaveLength(1);   // 25.12.2026 (Chef) : une seule fois, en haut de chaque onglet, comme avant la nouvelle structure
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

describe("C-2 · l'aide de chaque zone : une ligne, le reste derrière « ⓘ »", () => {
  it("sous AN : la première phrase seule, « ⓘ » replié ; AUS : le paragraphe d'hier, entier", () => {
    const SUB = "Erste Zeile der Hilfe. Und hier der lange Rest, der nur auf Wunsch erscheint.";
    lnStrukturSetzen(true);
    const an = renderToStaticMarkup(createElement(LnSec, { n: "07", t: "T", sub: SUB, anker: "x" }, "k"));
    expect(an).toContain('<span class="ln-struktur-sub-kurz">Erste Zeile der Hilfe.</span>');
    expect(an).toContain('data-anker="ln.struktur.info"');
    expect(an).not.toContain("der lange Rest");
    expect(ersterSatz("Ohne Punkt — mit Strich")).toBe("Ohne Punkt");
    expect(ersterSatz("Kurz")).toBe("Kurz");
    const kurz = renderToStaticMarkup(createElement(LnSec, { n: "07", t: "T", sub: "Kurz.", anker: "x" }, "k"));
    expect(kurz).not.toContain("ln.struktur.info");   // rien à déplier : pas de « ⓘ »
    lnStrukturSetzen(false);
    const aus = renderToStaticMarkup(createElement(LnSec, { n: "07", t: "T", sub: SUB, anker: "x" }, "k"));
    expect(aus).toContain(`<div class="sec-sub">${SUB}</div>`);
    expect(aus).not.toContain("ln-struktur");
  });
  it("dans l'écran sous AN, chaque section a sa ligne et son « ⓘ »", () => {
    lnStrukturSetzen(true);
    const h = rendre({ lnZiel: { key: "", unteransicht: "zeitraum", t: 9 } });
    expect(h).toContain('<span class="ln-struktur-sub-kurz">Je Baustelle der Leistungszeitraum ohne Leistungsnachweis.</span>');
    expect(h).not.toContain("Die Tage ohne LN öffnen ihre Karte.");
  });
});


describe("C-2 · « Fehlend » : les boxes sans LN ; celles qui n'attendent que leur RE, repliées ; chaque box une fois", () => {
  it("la liste ouverte = les boxes sans LN ; « LN liegt vor, RE fehlt noch » replié ; aucune box deux fois", () => {
    lnStrukturSetzen(true);
    const h = rendre({ lnZiel: { key: "", unteransicht: "zeitraum", t: 9 } });
    const keys = [...h.matchAll(/data-such-key="(box:[^"]+)"/g)].map((m) => m[1]);
    expect(keys.length).toBeGreaterThan(0);
    expect(keys.length).toBe(new Set(keys).size);
    const i = h.indexOf('data-anker="ln.struktur.nur-re"');
    const offen = i < 0 ? h : h.slice(0, i);
    for (const k of [...offen.matchAll(/data-such-key="(box:[^"]+)"/g)].map((m) => m[1])) {
      const karteHtml = karte(h, k);
      expect(karteHtml, k).toMatch(/ohne LN|LN\?/);
    }
    if (i >= 0) expect(h.slice(i - 200, i + 200)).not.toMatch(/<details[^>]*data-anker="ln\.struktur\.nur-re"[^>]*open/);
  });
});

describe("C-2 · revue M3 (a)–(h)", () => {
  it("(a) la file compte TOUTES ses sources : le Postfach et les retours signés entrent dans le chiffre et la liste", () => {
    const W = "24.08-30.08";
    const zur = { id: "z1", rueckmeldung: { am: "2026-08-25" } };
    const dossiers = [zur, { id: "p1", dateien: [{ fileId: "f-p" }] }, { id: "p2", dateien: [{ fileId: "f-x" }] }];
    const offen = (d) => d.id !== "p2" || false;   // p2 : déjà traité
    const r = zuPruefenFile({ liste: [], maAnfragen: [], dossiers, offen, woche: W });
    expect(r.anzahl).toBe(2);                         // un document présent SEULEMENT dans le Postfach compte
    expect(kopfZahlen({ pruefenAnzahl: r.anzahl }).pruefen).toBe(2);
    // la vue : le chiffre suit la file ; le ✓ « Nichts zu prüfen » ne se dit que Postfach lu ; sinon « wird gelesen » / le refus
    const v = lies(VUE);
    expect(v).toContain("dossiers: lnDossiers.lesung ? lnDossiers.lesung.dossiers : [], offen: (d) => eingangOffen(d) || (zurueck || []).includes(d), woche: week && week.tag");
    expect(v).toContain("pruefenAnzahl: strukturFile.anzahl, pruefenVollstaendig: !!lnDossiers.lesung && !lnDossiers.fehler");
    const sicht = lies("src/modules/ln/components/LnStrukturSicht.jsx");
    expect(sicht).toContain("{f.anzahl === 0 && (vollstaendig");
    // la tête : « ≥ n » quand une source manque
    const k = renderToStaticMarkup(createElement(LnStrukturKopf, { zahlen: kopfZahlen({ pruefenAnzahl: 3, pruefenVollstaendig: false }) }));
    expect(k).toContain("≥ 3 zu prüfen");
  });
  it("(a) rendu : Postfach pas encore lu (requêtes en attente) → aucun ✓ faux ; vide et non lu → « wird gelesen »", () => {
    lnStrukturSetzen(true);
    const h = rendre();
    expect(h).toContain('data-anker="ln.struktur.baustelle"');
    expect(h).not.toContain("Nichts zu prüfen");
    const leer = renderToStaticMarkup(createElement(LnStrukturSicht, { seg: "pruefen", wocheTag: TAG, file: zuPruefenFile({}), karte: () => null, boxKarte: () => null, postfachGelesen: false }));
    expect(leer).toContain('data-anker="ln.struktur.postfach-unbekannt"');
    expect(leer).not.toContain("Nichts zu prüfen");
    const gelesen = renderToStaticMarkup(createElement(LnStrukturSicht, { seg: "pruefen", wocheTag: TAG, file: zuPruefenFile({}), karte: () => null, boxKarte: () => null, postfachGelesen: true }));
    expect(gelesen).toContain("Nichts zu prüfen");
    const refus = renderToStaticMarkup(createElement(LnStrukturSicht, { seg: "pruefen", wocheTag: TAG, file: zuPruefenFile({}), karte: () => null, boxKarte: () => null, postfachGelesen: true, postfachFehler: "42501" }));
    expect(refus).not.toContain("Nichts zu prüfen");
    expect(refus).toContain("Postfach nicht lesbar");
  });
  it("(f) la bande du Ressort sous AN : les titres des zones ; chaque sous-onglet a un libellé, aucun id brut", () => {
    const g = modulBandGlieder({ bereiche: LN_ZONEN, aktiv: "pruefen", onWahl: () => {} });
    expect(g.map((x) => x.label)).toEqual(["Zu prüfen", "Ausgabe · Rückgabe", "Fehlend", "Abrechnung", "Woche", "Archiv"]);
    for (const z of LN_ZONEN) for (const sg of z.segs) expect(LN_NEU_LABEL[sg] || LN_REITER_LABEL[sg], sg).toBeTruthy();
    expect(lies("src/modules/ln/components/LnStrukturKopf.jsx")).toContain("reiterLabel={{ ...LN_REITER_LABEL, ...LN_NEU_LABEL }}");
    // C-3 : les compteurs « à faire » sont peints par ZentraleBand (enteteModell.js intact) ; LMV les annonce dans `zahlen`
    expect(g.some((x) => "zahl" in x)).toBe(false);
    expect(readFileSync("src/modules/gemeinsam/ZentraleBand.jsx", "utf8")).toContain("glieder: [...bandGlieder(mb), ");
    const reiter = renderToStaticMarkup(createElement(LnStrukturReiter, { seg: "re", setSeg: () => {} }));
    expect(reiter).toContain(">RE setzen<");
    expect(reiter).not.toMatch(/>re</);
  });
  it("(g) chaque règle de la feuille LN-STRUKTUR une seule fois", () => {
    const css = LN_MODUL_CSS.slice(LN_MODUL_CSS.indexOf("/* M9 (03.12) LN-STRUKTUR D")).replace(/\/\*[\s\S]*?\*\//g, "");
    const sel = [...css.matchAll(/^([^{}\n/@][^{}\n]*)\{/gm)].map((m) => m[1].trim());
    expect(sel.length).toBeGreaterThan(10);
    expect(sel.length).toBe(new Set(sel).size);
    expect(css).not.toMatch(/position:(fixed|sticky)|z-index|transform/);
  });
  it("(h) la clé repasse AUS sur un onglet neuf : retour à l'onglet de départ d'hier", () => {
    expect(lies(VUE)).toContain('else if (!strukturAn && LN_SEGS_NEU.includes(seg)) setSeg(ordreAn ? LN_ORDRE_START : "zeitraum");');
    expect(LN_SEGS_NEU).toEqual(["pruefen", "projekte", "fehlend", "re", "entscheidungen"]);   // 24.12.2026 (ordre du Chef) : + « projekte »
  });
});

describe("C-2 · un envoi de MA sans fichier de box = la pièce de son jour : une fois dans la file (rendu)", () => {
  it("le jour reçu de Baustelle-2 (envoyé par un MA) est une carte ; « Neue LN von Mitarbeitern » ne le répète pas", () => {
    lnStrukturSetzen(true);
    const h = rendre();
    expect(h).toContain(`data-key="${lnKey(TAG, 1, 2)}"`);
    expect(h).not.toContain("Neue LN von Mitarbeitern");
  });
});


describe("règle « erledigt » (propriétaire 03.12) : réglé → sort du « à faire », descend dans « ✓ Erledigt » ; reprise → revient", () => {
  //  Le monde : les VRAIES fonctions de la vue (management.js), une semaine, des lnState successifs — comme l'écran les reçoit
  //  après chaque geste (la carte écrit, lnState change, la vue se recalcule : sans rechargement).
  const welt = (lnState, mutWoche = () => {}) => {
    const w = woche(); mutWoche(w);
    const liste = M.lnManagementListe(w, lnState, null);
    const boxen = M.lnBaustellenboxen(w, lnState, null);
    const file = zuPruefenFile({ liste, woche: TAG });
    const z = kopfZahlen({ bilanz: M.mgmtBilanz(liste), boxBilanz: M.boxenBilanz(boxen), rgBilanz: {}, pruefenAnzahl: file.anzahl,
      reOffen: liste.filter((e) => (e.nachweisPflichtig ?? e.zaehlt) && e.needsRe && !e.needsLn).length });
    const props = { wocheTag: TAG, file, liste, arbeit: M.arbeitsliste(liste), boxArbeit: M.boxenArbeitsliste(boxen), boxen, boxBilanz: M.boxenBilanz(boxen),
      karte: (e) => createElement("i", { "data-karte": e.key }), boxKarte: (b) => createElement("i", { "data-boxkarte": b.key }), postfachGelesen: true };
    const sicht = (seg) => renderToStaticMarkup(createElement(LnStrukturSicht, { ...props, seg }));
    return { z, sicht };
  };
  /** [« à faire » (avant le bloc Erledigt), « Erledigt »] d'une zone rendue. */
  const teile = (h) => { const i = h.indexOf("ln-struktur-erledigt"); return i < 0 ? [h, ""] : [h.slice(0, h.lastIndexOf("<details", i)), h.slice(h.lastIndexOf("<details", i))]; };
  const K = lnKey(TAG, 0, 1);
  beforeEach(() => lnStrukturSetzen(true));

  it("Zu prüfen : angenommen → hors de la file, dans Erledigt (avec qui/quand), compteur −1 ; zurückgenommen → revient", () => {
    const vor = welt(LN);
    const [afVor, erlVor] = teile(vor.sicht("pruefen"));
    expect(afVor).toContain(`data-key="${K}"`);
    expect(erlVor).not.toContain(`data-key="${K}"`);
    const nach = welt({ ...LN, [K]: { ...LN[K], st: "geprueft", pruefer: "LN-Management", pruefTs: "2026-11-10T09:30:00.000Z" } });
    const [afNach, erlNach] = teile(nach.sicht("pruefen"));
    expect(afNach).not.toContain(`data-key="${K}"`);
    expect(erlNach).toContain(`data-key="${K}"`);
    expect(erlNach).toMatch(/angenommen · LN-Management · 10\.11\. \d\d:30/);
    expect(erlNach).toMatch(/<details class="ln-done ln-struktur-mehr ln-struktur-erledigt" data-anker="ln\.struktur\.erledigt-pruefen" data-n="\d+"><summary class="fns">✓ Erledigt \(\d+\) · diese Woche<\/summary>/);
    expect(nach.z.pruefen).toBe(vor.z.pruefen - 1);
    // reprise : le jour redevient « reçu » → il revient dans la file, le compteur aussi
    const zurueck = welt(LN);
    expect(teile(zurueck.sicht("pruefen"))[0]).toContain(`data-key="${K}"`);
    expect(zurueck.z.pruefen).toBe(vor.z.pruefen);
    // abgelehnt : même règle
    const abg = welt({ ...LN, [K]: { ...LN[K], st: "abgelehnt", motiv: "x", pruefer: "LN-Management", pruefTs: "2026-11-10T10:00:00.000Z" } });
    expect(teile(abg.sicht("pruefen"))[1]).toMatch(new RegExp(`data-key="${K.replace(/[|.]/g, "\\$&")}"[\\s\\S]*abgelehnt`));
    expect(abg.z.pruefen).toBe(vor.z.pruefen - 1);
  });

  it("Fehlend : la box reçoit son LN (zugeordnet) → hors de la liste, dans Erledigt, compteur −1 ; aufgehoben → revient", () => {
    const vor = welt({});
    const box = `${TAG}|1|box`;
    const [afVor] = teile(vor.sicht("fehlend"));
    expect(afVor).toContain(`data-boxkarte="${box}"`);
    // la box reçoit son LN : chaque jour coché « LN » au plan (la vérité « LN liegt vor »)
    const nach = welt({}, (w) => { for (let d = 0; d < 5; d++) w.blocks[1].days[d].ln = "X"; });
    const [afNach, erlNach] = teile(nach.sicht("fehlend"));
    expect(afNach).not.toContain(`data-boxkarte="${box}"`);
    expect(erlNach).toContain(`data-boxkarte="${box}"`);
    expect(nach.z.fehlend).toBe(vor.z.fehlend - 4);   // S5 23.12 : la pastille compte les Schichten finies sans LN (le nombre du menu), pas les boxes : cette box en portait quatre
    // reprise (Zuordnung aufheben) : la box redevient sans LN → elle revient
    const zurueck = welt({});
    expect(teile(zurueck.sicht("fehlend"))[0]).toContain(`data-boxkarte="${box}"`);
    expect(zurueck.z.fehlend).toBe(vor.z.fehlend);
  });

  it("Abrechnung › RE setzen : RE gesetzt → hors de la liste, dans Erledigt, compteur −1 ; RE retiré → revient", () => {
    // le jour 1|3 a son LN (coché au plan) mais pas de RE
    const mitLn = (w) => { w.blocks[1].days[3].ln = "X"; };
    const T = lnKey(TAG, 1, 3);
    const vor = welt({}, mitLn);
    expect(teile(vor.sicht("re"))[0]).toContain(`data-key="${T}"`);
    const nach = welt({}, (w) => { mitLn(w); w.blocks[1].days[3].re = "X"; });
    const [afNach, erlNach] = teile(nach.sicht("re"));
    expect(afNach).not.toContain(`data-key="${T}"`);
    expect(erlNach).toContain(`data-key="${T}"`);
    expect(erlNach).toContain("RE gesetzt");
    expect(nach.z.abrechnung).toBe(vor.z.abrechnung - 1);
    expect(teile(welt({}, mitLn).sicht("re"))[0]).toContain(`data-key="${T}"`);
  });

  it("Abrechnung › Rechnungen et Tankbelege : la section « fait » d'hier descend dans « ✓ Erledigt » sous AN ; AUS : telle quelle", () => {
    const ra = lies("src/modules/ln/components/RechnungAbgleich.jsx");
    expect(ra).toContain('<ErledigtHuelle n={fertig.length} anker="ln.struktur.erledigt-rechnung"><Sec n="✓" t={`Zugeordnet (${fertig.length})`}');
    // 23.12.2026 : une facture dont un jour attend son RE reste au-dessus, hors d'« Erledigt » (sous AN seulement)
    expect(ra).toContain("const reOffene = lnStrukturAn() ? zugeordnet.filter((e) => !e.reGesetzt) : [], fertig = reOffene.length ? zugeordnet.filter((e) => e.reGesetzt) : zugeordnet;");
    expect(ra.indexOf("{reOffene.length > 0 && <Sec")).toBeLessThan(ra.indexOf("<ErledigtHuelle n={fertig.length}"));
    expect(ra).toContain("</Sec></ErledigtHuelle>");
    const v = lies(VUE);
    expect(v).toContain('<ErledigtHuelle n={tankbelege.length - offen.length - vorschlaegeOffen.length} anker="ln.struktur.erledigt-tankbelege"><Sec n="🛠" t={`Tankbelege pro Baustellenkasten (${proKasten.length})`}');
    // le compteur Abrechnung : seul le « à faire » (Rechnungen à confirmer, RE setzen, Tankbelege sans Kasten)
    expect(kopfZahlen({ rgBilanz: { vorschlag: 1, manuell: 2 }, reOffen: 3, tankOffen: 4 }).abrechnung).toBe(10);
    // la coque : AUS → les enfants tels quels ; AN → repliée, non paresseuse (les gestes de reprise sont dans la page)
    const kind = createElement("b", { "data-x": "1" }, "x");
    lnStrukturSetzen(false);
    expect(renderToStaticMarkup(createElement(ErledigtHuelle, { n: 2 }, kind))).toBe('<b data-x="1">x</b>');
    lnStrukturSetzen(true);
    const an = renderToStaticMarkup(createElement(ErledigtHuelle, { n: 2 }, kind));
    expect(an).toMatch(/^<details class="ln-done ln-struktur-mehr ln-struktur-erledigt"/);
    expect(an).not.toMatch(/<details[^>]*open/);
    expect(an).toContain('<b data-x="1">x</b>');
  });
});

describe("C-2 · Tankbeleg en Vorschlag (M3 03.12) : une décision attend → « à faire », compte dans tankOffen", () => {
  const tb = (id, zugeordnet, vorschlagOffen = false) => ({ belegId: id, zugeordnet, vorschlagOffen, baustelleKey: zugeordnet ? "k1" : null });
  it("partage pur : offen / vorschlaege / erledigt ; aFaire = offen + vorschlaege", () => {
    const t = tankbelegeTeilen([tb("a", false), tb("b", true, true), tb("c", true), tb("d", true, true)]);
    expect(t.offen.map((b) => b.belegId)).toEqual(["a"]);
    expect(t.vorschlaege.map((b) => b.belegId)).toEqual(["b", "d"]);
    expect(t.erledigt.map((b) => b.belegId)).toEqual(["c"]);
    expect(t.aFaire).toBe(3);
    expect(tankbelegeTeilen(null).aFaire).toBe(0);
  });
  it("geste freigeben → le Vorschlag sort du « à faire » (compteur −1), descend dans Erledigt ; verwerfen (plus de Kasten) → reste à faire", () => {
    const vor = tankbelegeTeilen([tb("a", false), tb("b", true, true)]);
    const frei = tankbelegeTeilen([tb("a", false), tb("b", true, false)]);
    const weg = tankbelegeTeilen([tb("a", false), tb("b", false)]);
    expect(frei.aFaire).toBe(vor.aFaire - 1);
    expect(frei.erledigt.map((b) => b.belegId)).toEqual(["b"]);
    expect(weg.aFaire).toBe(vor.aFaire);
    expect(kopfZahlen({ tankOffen: vor.aFaire }).abrechnung - kopfZahlen({ tankOffen: frei.aFaire }).abrechnung).toBe(1);
  });
  it("la vue : sous AN, la ligne Vorschlag (freigeben / verwerfen, même droit) est dans « à faire », hors du pli ; compteurs = aFaire", () => {
    const v = lies(VUE);
    expect(v).toContain("const vorschlaegeOffen = lnStrukturAn() ? tankbelegeTeilen(tankbelege).vorschlaege : [];");
    expect(v).toContain("tankbelegeProKasten(lnStrukturAn() ? tankbelege.filter((b) => !vorschlaegeOffen.includes(b)) : tankbelege)");
    const zeile = v.slice(v.indexOf("{lnStrukturAn() && vorschlaegeOffen.map("), v.indexOf("</Sec>", v.indexOf("{lnStrukturAn() && vorschlaegeOffen.map(")));
    expect(zeile).toContain('data-anker="ln.struktur.tankbeleg-vorschlag"');
    expect(zeile).toContain('{darfFreigeben && <button className="linkbtn" onClick={() => mgmt.tankbelegZuordnungFreigeben(b)} data-anker="ln.ln-management.tankbeleg-zuordnung-freigeben">');
    expect(zeile).toContain('{darfFreigeben && <button className="linkbtn del" onClick={() => mgmt.tankbelegZuordnungVerwerfen(b)} data-anker="ln.ln-management.tankbeleg-zuordnung-verwerfen">');
    expect(v).toContain("tankOffen: tankbelegeTeilen(tankbelege).aFaire");
    expect(v).toContain("tankbelege: tankbelegeTeilen(tankbelege).aFaire");
  });
});

describe("revue M3 (03.12) ② ③ : le juge de LnZentrale, « → neuer LN unter Fehlend », jamais une clé brute", () => {
  const sicht = (liste, seg = "pruefen") => {
    lnStrukturSetzen(true);
    return renderToStaticMarkup(createElement(LnStrukturSicht, { seg, wocheTag: TAG, file: zuPruefenFile({ liste }), liste, karte: () => null, boxKarte: () => null, postfachGelesen: true }));
  };
  it("② un jour « akzeptiert » sans pièce acceptée (lnRecAkzeptiert faux) n'est PAS Erledigt — il reste à prüfen (revue C-3 ③) ; acceptée → Erledigt", () => {
    const ok = { key: "k-ok", d: 1, dd: new Date("2026-11-10T00:00:00Z"), lnStatus: "akzeptiert", rec: { st: "geprueft" } };
    const faux = { key: "k-faux", d: 2, dd: new Date("2026-11-11T00:00:00Z"), lnStatus: "akzeptiert", rec: { st: "hochgeladen" } };
    const h = sicht([ok, faux]);
    expect(h).toContain('data-key="k-ok"');
    expect(h.match(/data-key="k-faux"/g)).toHaveLength(1);   // dans la file, une fois — pas dans Erledigt
    expect(h).toContain("Entscheidung fehlt");
    expect(sicht([ok, faux], "entscheidungen")).not.toContain('data-key="k-faux"');
  });
  it("② un jour « abgelehnt » reste Erledigt (décision prise) et sa ligne dit « → neuer LN unter Fehlend »", () => {
    const ab = { key: "k-ab", d: 3, dd: new Date("2026-11-12T00:00:00Z"), lnStatus: "abgelehnt", rec: { st: "abgelehnt" } };
    const h = sicht([ab]);
    expect(h).toContain('data-key="k-ab"');
    expect(h).toContain("→ neuer LN unter Fehlend");
  });
  it("③ sans libellé de jour, la ligne dit « Tag unbekannt » — jamais la clé", () => {
    const roh = { key: "09.11-15.11|0|1", lnStatus: "abgelehnt", rec: { st: "abgelehnt" } };
    const h = sicht([roh]);
    expect(h).toContain("Tag unbekannt");
    expect(h).not.toContain("<b>09.11-15.11|0|1</b>");
    const quelle = lies("src/modules/ln/components/LnStrukturSicht.jsx");
    expect(quelle).not.toMatch(/\|\|\s*e\.key\s*\}/);
    expect(quelle).not.toMatch(/\|\|\s*t\.key\s*\}/);
  });
});
