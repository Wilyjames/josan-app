// ============================================================
//  09.11.2026 · ANFR-1 — « au niveau des Anträge le css et texte doit être
//  plus premium.. ça doit être mieux sortiert et mieux dargestellt. »
//  (Wilfrid, propriétaire, pour Team Dispo › Anfragen.)
//
//  Ce banc verrouille le NOUVEAU rendu voulu, aussi strictement que l'ancien :
//   · MIEUX TRIÉ : la file se lit en trois bandes — Dringend, Diese Woche,
//     Neu —, une bande vide ne paraît pas, et l'ordre DANS la bande reste
//     celui de la file (le plus ancien devant) ;
//   · les puces de filtre tiennent UNE seule rangée : une Art sans demande
//     se retire (elle revient dès qu'elle a quelque chose), la puce choisie
//     reste toujours là ;
//   · MIEUX PRÉSENTÉ : l'âge de la demande s'écrit court (« 20 Tage ») et la
//     phrase entière reste pour le lecteur d'écran ;
//   · palette BLEU NUIT + OR (consigne de Wilfrid pour Team Dispo), clair ET
//     sombre, bureau ET téléphone ;
//   · aucune perte de fonction : mêmes gestes (Antworten / Archivieren /
//     Öffnen), mêmes ancres, même recherche.
// ============================================================
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import {
  GRUPPEN, gruppiereWarteschlange, sortiereWarteschlange, warteKurz, wartetSeitText,
} from "../warteschlange.js";
import { Zeile, Band } from "../components/MitteilungenZentrale.jsx";
import { MITTEILUNGEN_CSS } from "../../../styles/mitteilungen.js";

const JETZT = new Date("2026-11-09T12:00:00Z");
const vor = (std) => new Date(+JETZT - std * 3600e3).toISOString();
const echt = (std) => new Date(Date.now() - std * 3600e3 - 60e3).toISOString();   // les rendus lisent l'heure vraie (new Date())
const zeile = (o) => ({ id: "x", art: "nachricht", maName: "Jan Novak", titel: "an Kraftstoff", detail: "", seit: null, faellig: null, baustelle: "", kw: "", prioritaet: 1, stufe: "frisch", ungelesen: 0, aktionen: [{ id: "antworten", label: "Antworten" }, { id: "archivieren", label: "Archivieren" }], ziel: { view: "msgs" }, ...o });

const QUELL = readFileSync(new URL("../components/MitteilungenZentrale.jsx", import.meta.url), "utf8");

// ---------------------------------------------------------------- mieux trié
describe("ANFR-1 · mieux sortiert : la file se lit en trois bandes", () => {
  it("trois bandes, dans cet ordre, sur la dringlichkeit déjà calculée — aucune règle nouvelle", () => {
    expect(GRUPPEN.map((g) => g.id)).toEqual(["dringend", "bald", "neu"]);
    expect(GRUPPEN.map((g) => g.prio)).toEqual([3, 2, 1]);
    expect(GRUPPEN.map((g) => g.titel)).toEqual(["Dringend", "Diese Woche", "Neu"]);
  });
  it("chaque ligne tombe dans la bande de sa priorité, et l'ordre de la file est gardé dans la bande", () => {
    const zz = [
      zeile({ id: "n1", prioritaet: 1, seit: vor(2) }),
      zeile({ id: "d1", prioritaet: 3, seit: vor(72) }),
      zeile({ id: "b1", prioritaet: 2, seit: vor(30) }),
      zeile({ id: "d2", prioritaet: 3, seit: vor(96) }),
      zeile({ id: "n2", prioritaet: 1, seit: vor(1) }),
    ];
    const b = gruppiereWarteschlange(zz);
    expect(b.map((g) => g.id)).toEqual(["dringend", "bald", "neu"]);
    expect(b[0].zeilen.map((z) => z.id)).toEqual(["d2", "d1"]);   // le plus ancien devant
    expect(b[1].zeilen.map((z) => z.id)).toEqual(["b1"]);
    expect(b[2].zeilen.map((z) => z.id)).toEqual(["n1", "n2"]);
  });
  it("une bande vide ne paraît pas ; aucune ligne ne se perd, aucune ne se double", () => {
    const zz = [zeile({ id: "a", prioritaet: 3, seit: vor(72) }), zeile({ id: "b", prioritaet: 3, seit: vor(50) })];
    const b = gruppiereWarteschlange(zz);
    expect(b.map((g) => g.id)).toEqual(["dringend"]);
    expect(gruppiereWarteschlange([])).toEqual([]);
    const viele = [1, 2, 3].flatMap((p) => [0, 1].map((i) => zeile({ id: `p${p}-${i}`, prioritaet: p, seit: vor(p * 10 + i) })));
    const platt = gruppiereWarteschlange(viele).flatMap((g) => g.zeilen.map((z) => z.id));
    expect(platt.length).toBe(viele.length);
    expect(new Set(platt).size).toBe(viele.length);
    expect(platt).toEqual(sortiereWarteschlange(viele).map((z) => z.id));   // le même ordre qu'avant, seulement nommé
  });
  it("dans la bande « Dringend », la ligne ne répète plus le mot : la bande le dit une fois", () => {
    const b = gruppiereWarteschlange([zeile({ id: "a", prioritaet: 3, seit: echt(72), stufe: "lange" })])[0];
    const h = renderToStaticMarkup(<Band g={b} onAktion={() => {}} busy={false} />);
    expect(h).toMatch(/class="mz-band-titel">Dringend</);
    expect(h).not.toMatch(/class="mz-dringend"/);
    expect(h).toMatch(/data-prio="3"/);   // le filet rouge de la ligne reste
    const seule = renderToStaticMarkup(<Zeile z={zeile({ prioritaet: 3, seit: echt(72), stufe: "lange" })} onAktion={() => {}} busy={false} />);
    expect(seule).toMatch(/class="mz-dringend">Dringend</);   // hors bande, la ligne le dit elle-même
  });
  it("la bande porte son nom, sa phrase et son compte — pas un chiffre nu", () => {
    const b = gruppiereWarteschlange([zeile({ id: "a", prioritaet: 3, seit: vor(72) })])[0];
    const h = renderToStaticMarkup(<Band g={b} onAktion={() => {}} busy={false} />);
    expect(h).toMatch(/data-gruppe="dringend"/);
    expect(h).toMatch(/class="mz-band-titel">Dringend</);
    expect(h).toMatch(/class="mz-band-n">1</);
    expect(h).toMatch(/class="mz-band-unter">überfällig, heute oder morgen fällig, krankgemeldet oder seit 2 Tagen offen</);   // A2-partiels-35 : épingle suivie (OUI M1 07:56Z), le texte dit la règle p=3
    expect(h).toMatch(/data-anker="mitteilungen\.band\.dringend"/);
  });
});

// ------------------------------------------------- filtres et recherche
describe("ANFR-1 · les filtres sur UNE rangée, les comptes discrets", () => {
  it("une Art sans demande se retire ; « Alle » et la puce choisie restent", () => {
    expect(QUELL).toMatch(/\.filter\(\(c\) => c\.id === "alle" \|\| c\.n > 0 \|\| c\.id === artGueltig\)/);
    expect(QUELL).toMatch(/const versteckt = schlange\.arten\.length \+ 1 - chips\.length;/);
    expect(QUELL).toMatch(/versteckt > 0 && <span className="mz-filter-ruhig"/);
  });
  it("la rangée ne se casse plus en deux : elle défile", () => {
    expect(MITTEILUNGEN_CSS).toMatch(/\.mz-filter\{[^}]*flex-wrap:nowrap[^}]*overflow-x:auto/);
    expect(MITTEILUNGEN_CSS).not.toMatch(/\.mz-filter\{[^}]*flex-wrap:wrap/);
    // la barre, elle, cède : quand la place manque la recherche passe dessous et les puces prennent toute la rangée
    expect(MITTEILUNGEN_CSS).toMatch(/\.mz-leiste\{[^}]*flex-wrap:wrap/);
    expect(MITTEILUNGEN_CSS).toMatch(/\.mz-filter\{[^}]*flex:1 1 360px/);
  });
  it("la recherche est une pille dans la même barre, son étiquette crie plus (elle reste pour le lecteur d'écran)", () => {
    expect(QUELL).toMatch(/className="mz-suche-ic"/);
    expect(QUELL).toMatch(/<span className="mz-suche-lbl">\{tt\("Mitarbeiter suchen"\)\}<\/span>/);
    expect(QUELL).toMatch(/data-anker="mitteilungen\.suche"/);
    expect(MITTEILUNGEN_CSS).toMatch(/\.mz-suche-lbl\{[^}]*clip-path:inset\(50%\)/);
    expect(MITTEILUNGEN_CSS).toMatch(/\.mz-suche\{[^}]*border-radius:999px/);
    expect(MITTEILUNGEN_CSS).not.toMatch(/\.mz-suche-lbl\{[^}]*text-transform:uppercase/);
  });
});

// ------------------------------------------------- texte plus fin
describe("ANFR-1 · le texte plus fin, le sens entier", () => {
  it("l'âge s'écrit court : eben, Min., Std., 1 Tag, N Tage", () => {
    expect(warteKurz(vor(0), JETZT)).toBe("eben");
    expect(warteKurz(new Date(+JETZT - 20 * 60e3).toISOString(), JETZT)).toBe("20 Min.");
    expect(warteKurz(vor(3), JETZT)).toBe("3 Std.");
    expect(warteKurz(vor(26), JETZT)).toBe("1 Tag");
    expect(warteKurz(vor(20 * 24), JETZT)).toBe("20 Tage");
    expect(warteKurz(null, JETZT)).toBe("");
    expect(warteKurz("pas une date", JETZT)).toBe("");
  });
  it("« wartet seit 20 Tagen » n'encombre plus la ligne, mais reste pour le lecteur d'écran", () => {
    const h = renderToStaticMarkup(<Zeile z={zeile({ seit: echt(20 * 24), stufe: "lange", prioritaet: 3 })} onAktion={() => {}} busy={false} />);
    expect(h).toMatch(/class="mz-seit" data-stufe="lange" aria-label="wartet seit 20 Tagen" title="wartet seit 20 Tagen">20 Tage</);
    expect(h).not.toMatch(/>wartet seit 20 Tagen</);
    expect(wartetSeitText(vor(20 * 24), JETZT)).toBe("seit 20 Tagen");   // la phrase entière vit toujours
  });
  it("hiérarchie : qui, quoi, pour quelle Abteilung, depuis quand — et rien de vide n'est dessiné", () => {
    const h = renderToStaticMarkup(<Zeile z={zeile({ seit: echt(1), detail: "Diesel für den Bagger", baustelle: "Baustelle Nord", kw: "KW 46" })} onAktion={() => {}} busy={false} />);
    expect(h).toMatch(/class="mz-avatar" aria-hidden="true">JN</);
    expect(h).toMatch(/class="mz-name">Jan Novak</);
    expect(h).toMatch(/class="mz-chip" data-art="nachricht"/);
    expect(h).toMatch(/class="mz-titel">an Kraftstoff</);
    expect(h).toMatch(/class="mz-detail">Diesel für den Bagger</);
    expect(h).toMatch(/class="mz-ort">Baustelle Nord<.*class="mz-kw">KW 46</);
    const nackt = renderToStaticMarkup(<Zeile z={zeile({ seit: echt(1) })} onAktion={() => {}} busy={false} />);
    expect(nackt).not.toMatch(/mz-meta/);
    expect(nackt).not.toMatch(/mz-detail/);
  });
});

// ------------------------------------------------- aucune perte de fonction
describe("ANFR-1 · aucune perte de fonction, aucune ancre perdue", () => {
  it("les mêmes gestes, la première action première, la stille seconde", () => {
    const h = renderToStaticMarkup(<Zeile z={zeile({ seit: echt(1) })} onAktion={() => {}} busy={false} />);
    expect(h).toMatch(/class="mz-btn mz-btn-prim" data-anker="mitteilungen\.aktion\.antworten"[^>]*>Antworten</);
    expect(h).toMatch(/class="mz-btn mz-btn-leise" data-anker="mitteilungen\.aktion\.archivieren"[^>]*>Archivieren</);
    const off = renderToStaticMarkup(<Zeile z={zeile({ aktionen: [{ id: "oeffnen", label: "Öffnen", ziel: "fuel" }] })} onAktion={() => {}} busy={false} />);
    expect(off).toMatch(/data-anker="mitteilungen\.aktion\.oeffnen"[^>]*>Öffnen</);
  });
  it("busy désarme les boutons, l'ancre de la ligne et les pastilles restent", () => {
    const h = renderToStaticMarkup(<Zeile z={zeile({ id: "q7", prioritaet: 3, ungelesen: 4, seit: echt(72), stufe: "lange" })} onAktion={() => {}} busy />);
    expect(h).toMatch(/data-anker="mitteilungen\.zeile\.q7"/);
    expect(h).toMatch(/data-art="nachricht" data-prio="3" data-stufe="lange"/);
    expect(h).toMatch(/class="mz-dringend">Dringend</);
    expect(h).toMatch(/class="mz-ungelesen" aria-label="4 ungelesen">4</);
    expect(h.match(/disabled=""/g).length).toBe(2);
  });
  it("la file, les bandes, la recherche et les filtres gardent leurs ancres", () => {
    for (const a of ["mitteilungen.schlange", "mitteilungen.suche", "mitteilungen.filter.", "mitteilungen.zeile.", "mitteilungen.aktion.", "mitteilungen.faden"]) {
      expect(QUELL).toContain(a);
    }
    expect(QUELL).toMatch(/gruppiereWarteschlange\(sichtbar\)/);
    expect(QUELL).toMatch(/baender\.map\(\(g\) => <Band key=\{g\.id\}/);
  });
});

// ------------------------------------------------- la palette, clair et sombre
describe("ANFR-1 · ultra premium : bleu nuit + or, clair et sombre, bureau et téléphone", () => {
  it("la palette de Team Dispo : nuit et or, avec repli de la maison", () => {
    expect(MITTEILUNGEN_CSS).toMatch(/--mz-nacht:var\(--rf-k-nacht,var\(--tm-nacht,var\(--tinte\)\)\)/);
    expect(MITTEILUNGEN_CSS).toMatch(/--mz-gold-hell:var\(--tm-gold-hell,var\(--akzent\)\)/);
    expect(MITTEILUNGEN_CSS).toMatch(/\.mz-btn-prim\{background:var\(--mz-nacht\);color:var\(--mz-gold-hell\)/);
    expect(MITTEILUNGEN_CSS).toMatch(/\.mz-filter-chip\.an\{background:var\(--mz-nacht\);border-color:var\(--mz-nacht\);color:var\(--mz-gold-hell\)/);
    expect(MITTEILUNGEN_CSS).toMatch(/\.mz-name\{[^}]*color:var\(--mz-ink\)/);
  });
  it("le panneau gagne sur la feuille refonte SANS y toucher : ses règles portent « .mz-zentrale.rf-komm-msgs » (0,3,0)", () => {
    // styles/refonte/kommunikation.js écrit « .rf-komm-msgs .mz-* » (0,2,0) et vient APRÈS dans qualitaet.js.
    // Le panneau Anfragen est à ANFR-1, la feuille refonte ne l'est pas : on ne l'édite pas, on la dépasse.
    const refonte = readFileSync(new URL("../../../styles/refonte/kommunikation.js", import.meta.url), "utf8");
    const miennes = [".mz-btn-prim", ".mz-zeile", ".mz-filter-chip", ".mz-avatar", ".mz-schlange", ".mz-leiste", ".mz-detail", ".mz-chip", ".mz-dringend", ".mz-filter", ".mz-btn-leise", ".mz-titel", ".mz-meta", ".mz-btn", ".mz-liste"];
    for (const k of miennes) {
      if (!refonte.includes(".rf-komm-msgs " + k)) continue;   // seulement celles que refonte écrit aussi
      // .mz-faden (le fil de réponse) reste à la feuille refonte : c'est la coque de chat, pas le panneau.
      expect(MITTEILUNGEN_CSS, k).toContain(".mz-zentrale.rf-komm-msgs " + k);
    }
    // la file ne se coupe plus en autant d'ascenseurs qu'il y a de bandes : UN seul défilement,
    // celui du panneau de Team ; aucune bande ne borne sa propre hauteur (styles/scrollFein.js bornait .mz-liste).
    expect(MITTEILUNGEN_CSS).toMatch(/\.mz-zentrale\.rf-komm-msgs \.mz-liste\{[^}]*max-height:none;overflow:visible/);
    expect(MITTEILUNGEN_CSS).not.toMatch(/\.mz-baender\{[^}]*max-height/);
    expect(MITTEILUNGEN_CSS).not.toMatch(/\.mz-baender\{[^}]*overflow/);
  });
  it("en sombre, le nuit devient la tinte de la maison — jamais du navy sur du sombre", () => {
    expect(MITTEILUNGEN_CSS).toMatch(/\[data-theme=dark\] \.mz-zentrale\.rf-komm-msgs\{--mz-ink:var\(--tinte\)/);
    for (const k of [".mz-btn-prim", ".mz-filter-chip.an", ".mz-avatar", ".mz-zeile", ".mz-band-titel", ".mz-suche", ".mz-schlange"]) {
      expect(MITTEILUNGEN_CSS, k).toContain("[data-theme=dark] .mz-zentrale.rf-komm-msgs " + k);
    }
  });
  it("le téléphone a sa coupe : actions pleine largeur, détail sur deux lignes, filtres qui défilent", () => {
    const tel = MITTEILUNGEN_CSS.slice(MITTEILUNGEN_CSS.indexOf("@media (max-width:620px)"));
    expect(tel).toMatch(/\.mz-aktionen\{grid-column:1\/-1/);
    expect(tel).toMatch(/\.mz-detail\{white-space:normal/);
    expect(tel).toMatch(/\.mz-zeile\{grid-template-columns:36px minmax\(0,1fr\)/);
    expect(tel).toMatch(/\.mz-suche\{flex:1 1 100%\}/);
  });
  it("les règles de la maison tiennent : pas de hex, pas de verlauf, pas de fixed/sticky, pas de z-index, pas de transform, pas de px de police", () => {
    expect(MITTEILUNGEN_CSS).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(MITTEILUNGEN_CSS).not.toMatch(/gradient\(/);
    expect(MITTEILUNGEN_CSS).not.toMatch(/position:\s*(fixed|sticky)/);
    expect(MITTEILUNGEN_CSS).not.toMatch(/z-index/);
    expect(MITTEILUNGEN_CSS).not.toMatch(/(^|[;{\s])transform:/);
    expect(MITTEILUNGEN_CSS).not.toMatch(/font-size:\s*\d/);
    expect(MITTEILUNGEN_CSS).not.toMatch(/!important/);
  });
  it("les trois bandes ont chacune leur point de couleur, la file garde son souffle", () => {
    expect(MITTEILUNGEN_CSS).toMatch(/\.mz-band\[data-gruppe="dringend"\] \.mz-band-punkt\{background:var\(--mz-rot\)\}/);
    expect(MITTEILUNGEN_CSS).toMatch(/\.mz-band\[data-gruppe="bald"\] \.mz-band-punkt\{background:var\(--mz-gold\)\}/);
    expect(MITTEILUNGEN_CSS).toMatch(/\.mz-band\[data-gruppe="neu"\] \.mz-band-punkt\{background:color-mix/);
    expect(MITTEILUNGEN_CSS).toMatch(/\.mz-baender\{display:flex;flex-direction:column;gap:18px/);
  });
});
