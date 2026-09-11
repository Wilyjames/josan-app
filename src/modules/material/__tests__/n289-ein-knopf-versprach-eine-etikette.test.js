// ============================================================
//  n°289 — UN BOUTON PROMETTAIT UNE ÉTIQUETTE ET OUVRAIT UNE PAGE VIDE.
//
//  MESURÉ EN PRODUCTION (chunk `index-B2n9kXbV.js`, profil
//  Geschäftsführung), les DEUX chemins d'impression :
//
//  ① UNITAIRE — 20.08, TEST 60 clause ⑤.
//     Catégorie « Sonstiges » en Einzel-QR, article « Box » (M-STDBOX,
//     Bestand 0) : la carte écrit « EINZEL-QR AKTIV · 0 ETIKETTEN » et
//     propose pourtant « 🖨 Einzeletikett ». Au clic, une fenêtre
//     s'ouvre, titrée « Material-Etiketten · Box », contenant
//     0 élément `.etikett` — rien qu'un bouton « Drucken ».
//
//  ② GROUPÉ — 20.08, mesuré CE tick, le chemin qui manquait.
//     Einzel-QR activé sur « ATWS / Warnsysteme » : les QUATRE articles
//     ATWS du Baustellen-Lager (M-ATWSSE, M-WSSETD, M-OLLNER, M-LNERTD)
//     affichent « EINZEL-QR AKTIV · 0 ETIKETTEN ». « Nach Kategorie »
//     → « ATWS / Warnsysteme » → « 🖨 Etiketten drucken » (ACTIF) :
//        · fenêtre ouverte, titre « Material-Etiketten · atws » ;
//        · `.etikett` : 0 élément · `.grid` innerHTML : 0 caractère ;
//        · `svg` : 0 · texte de la page : « Drucken », rien d'autre ;
//        · toasts captés par observateur armé AVANT le geste : 0.
//     Console error : 0. Réseau : 1 077 requêtes /rest/v1/, TOUTES 200.
//     Sol rendu : les six interrupteurs Einzel-QR décochés, 0 chip.
//
//  ③ VÉRIFIÉ, PAS SUPPOSÉ — les deux appels du FUHRPARK.
//     `FuhrparkBereich.jsx` l.721 (Übergabe-Protokolle) et l.844
//     (Auto ↔ Mitarbeiter) écrivent leur item EN DUR. Joués à l'écran
//     sur DA-AB 1070 : 1 `.etikett`, 1 `svg`, titre
//     « Fahrzeug-QR · DA-AB 1070 ». La liste ne peut pas y être vide.
//
//  LA CAUSE — famille (ii), UNE VALEUR QUE PERSONNE NE LIT.
//  Le garde-fou comptait les ARTICLES sélectionnés (`auswahl.length`),
//  jamais les ÉTIQUETTES produites : `labels` était calculé à la ligne
//  SUIVANTE et n'était consulté nulle part. Quatre articles passent la
//  porte, zéro étiquette sort. Et `druckeQrEtiketten` rendait déjà un
//  booléen que pas un seul de ses quatre appelants ne relisait : la
//  fenêtre bloquée se taisait exactement de la même façon.
//
//  LE SOLL N'EST PAS TIRÉ DU CODE CORRIGÉ :
//   · les comptes viennent de l'ÉCRAN (« 0 ETIKETTEN » sur cinq cartes,
//     « 0 » élément `.etikett` dans les deux fenêtres, « 1 » côté
//     Fuhrpark) ;
//   · la conduite à tenir vient de la loi du 09.08, déjà appliquée au
//     n°288 : un refus exige son motif — le bouton se ferme ET l'écran
//     nomme la raison, au lieu d'ouvrir une page blanche en silence.
//
//  TROIS ÉTAGES :
//   UNIT  — la règle du module par sa surface exportée
//           (`etikettenAnzahl` bâtie sur `qrEinheiten`).
//   ÉCRAN — le dépôt n'a NI jsdom NI testing-library : aucune porte ne
//           rend un composant au banc. Le garde-fou manquant est donc
//           prouvé sur la SOURCE des écrans — un banc purement
//           fonctionnel laisserait revenir le défaut intact, puisque la
//           fonction pure, elle, était déjà juste.
//   KETTE — les vrais voisins, dans les deux sens :
//           · AMONT `material/logic.js` (règle) → `druckeQrEtiketten`
//             (porte réelle, `window.open` stubbé — I/O seulement) ;
//           · AVAL  la porte → l'écran : le motif qu'elle rend est une
//             clé i18n livrée en de/fr/en/tr/pl/ro, et le compte que
//             l'écran affiche PRÉDIT le nombre d'étiquettes imprimées.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import {
  etikettenAnzahl, qrEinheiten, matArtikelCode, matKategorieLabel, matKategorieIcon,
} from "../logic.js";
import { matDeepLink } from "../../../lib/qr.js";
import { druckeQrEtiketten, etikettenFehler } from "../../../components/QrCode.jsx";
import I18N from "../../../i18n.auto.js";

const VERFOLGUNG = readFileSync(new URL("../components/MaterialVerfolgung.jsx", import.meta.url), "utf8");
const SHEET = readFileSync(new URL("../components/MaterialAktionSheet.jsx", import.meta.url), "utf8");
const FUHRPARK = readFileSync(new URL("../../fuhrpark/components/FuhrparkBereich.jsx", import.meta.url), "utf8");

// Les quatre articles ATWS relus À L'ÉCRAN le 20.08 (Baustellen-Lager),
// et les deux témoins « Sonstiges » de la même grille.
const ATWS = [
  { id: "std-atws-se", name: "ATWS SE", kategorie: "atws", gruppe: "ATWS", bestand: 0 },
  { id: "std-atws-se-td", name: "ATWS SE TD", kategorie: "atws", gruppe: "ATWS", bestand: 0 },
  { id: "std-atws-zollner", name: "ATWS Zollner", kategorie: "atws", gruppe: "ATWS", bestand: 0 },
  { id: "std-atws-zollner-td", name: "ATWS Zollner TD", kategorie: "atws", gruppe: "ATWS", bestand: 0 },
];
const BOX = { id: "std-box", name: "Box", kategorie: "sonstiges", gruppe: "Boxen", bestand: 0 };
const KEGEL = { id: "8437e1c3-1789-4b3f-974c-2f37c4dafd86", name: "P-TEST40-Kegel", kategorie: "sonstiges", gruppe: "Sonstiges", bestand: 10 };

// L'écran fabrique ses étiquettes ainsi (MaterialVerfolgung#etikettenListe) :
// le banc rejoue LE MÊME assemblage avec les VRAIES fonctions du module.
const etikettenListe = (auswahl, einzel) => auswahl.flatMap((a) => qrEinheiten(a, einzel).map((nr) => ({
  value: matDeepLink(a.id, "https://josan-cockpit.de", nr), name: a.name + (nr ? ` ${nr}` : ""),
  code: matArtikelCode(a) + (nr ? `-${String(nr).padStart(3, "0")}` : ""),
  sub: `${a.gruppe || matKategorieLabel(a.kategorie)} · ${matKategorieLabel(a.kategorie)}`, badge: matKategorieIcon(a.kategorie),
})));

// ── stub d'I/O UNIQUEMENT : la fenêtre du navigateur. La porte réelle,
//    elle, n'est pas mockée — c'est elle qu'on mesure.
let fenster;
beforeEach(() => {
  fenster = null;
  globalThis.window = {
    open: () => {
      fenster = { html: "", ferme: false };
      return {
        document: {
          write: (s) => { fenster.html += s; },
          close: () => { fenster.ferme = true; },
        },
      };
    },
  };
});
afterEach(() => { delete globalThis.window; });

const zaehleEtiketten = (html) => (html.match(/class="etikett"/g) || []).length;

// ════════════════════════════════════════════════════════════
describe("n°289 · UNIT — combien d'étiquettes cette sélection produit-elle", () => {
  it("① un article en Einzel-QR à Bestand 0 en produit ZÉRO (« Box », mesuré à l'écran)", () => {
    expect(etikettenAnzahl(BOX, { sonstiges: true })).toBe(0);
  });

  it("② les QUATRE articles ATWS en produisent ZÉRO à eux quatre — et c'est là que le garde-fou se trompait", () => {
    // Le piège exact : la sélection n'est PAS vide (4 articles), la planche l'est.
    expect(ATWS.length).toBe(4);
    expect(etikettenAnzahl(ATWS, { atws: true })).toBe(0);
  });

  it("③ hors Einzel-QR, chaque article vaut UNE étiquette — quel que soit son Bestand", () => {
    expect(etikettenAnzahl(BOX, {})).toBe(1);
    expect(etikettenAnzahl(ATWS, {})).toBe(4);
    expect(etikettenAnzahl(KEGEL, {})).toBe(1);
  });

  it("④ en Einzel-QR, le compte suit le Bestand (P-TEST40-Kegel : 10 pièces → 10 étiquettes Nr. 1–10)", () => {
    expect(etikettenAnzahl(KEGEL, { sonstiges: true })).toBe(10);
    expect(qrEinheiten(KEGEL, { sonstiges: true })).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  });

  // Q56 (02.09.2026, agents) — « l'imprimeuse produit des numéros d'unité que
  // le comptoir refusera toujours » : `qrAnzahl: 10` sur un Bestand de 3
  // imprimait Nr. 1-10, dont sept qu'aucune Ausgabe ne pouvait booker.
  // Wilfrid a tranché « bug franc » : `qrAnzahl` prime toujours sur le switch
  // de CATÉGORIE — il dit COMBIEN d'étiquettes on tire — mais le BESTAND
  // reste le plafond, la règle que la clause ① tenait déjà pour l'autre
  // branche (« 0 Bestand → 0 étiquette »). Les deux branches l'appliquent.
  it("⑤ `qrAnzahl` prime sur le Bestand (« 10 ordis → 10 étiquettes ») et un article sans rien vaut 1", () => {
    expect(etikettenAnzahl({ ...BOX, bestand: 5, qrAnzahl: 3 }, { sonstiges: true })).toBe(3);
    // …et sous le plafond : Bestand 0 ne produit aucune étiquette, comme en ①.
    expect(etikettenAnzahl({ ...BOX, qrAnzahl: 3 }, { sonstiges: true })).toBe(0);
    expect(etikettenAnzahl(null, { sonstiges: true })).toBe(0);
    expect(etikettenAnzahl([], { sonstiges: true })).toBe(0);
  });

  it("⑥ un article mixte : le total est la SOMME des unités, pas le nombre d'articles", () => {
    // Deux articles, l'un à 0 pièce et l'autre à 10 : le garde-fou d'avant
    // lisait « 2 », la planche en porte 10.
    expect(etikettenAnzahl([BOX, KEGEL], { sonstiges: true })).toBe(10);
  });
});

// ════════════════════════════════════════════════════════════
describe("n°289 · KETTE amont — la règle du module → la porte d'impression réelle", () => {
  it("① zéro étiquette : la porte REFUSE, ne touche PAS à la fenêtre, et NOMME son motif", () => {
    const labels = etikettenListe(ATWS, { atws: true });
    expect(labels.length).toBe(etikettenAnzahl(ATWS, { atws: true })); // règle ≡ planche
    expect(labels.length).toBe(0);
    const fehler = druckeQrEtiketten(labels, { titel: "Material-Etiketten · ATWS / Warnsysteme" });
    expect(fehler).toBe("Keine Etiketten für diese Auswahl — nichts zu drucken");
    // La mesure de production : une fenêtre S'OUVRAIT. Plus jamais.
    expect(fenster).toBe(null);
  });

  it("② une seule étiquette (« Box » hors Einzel-QR) : la porte ouvre et écrit UN `.etikett`", () => {
    const labels = etikettenListe([BOX], {});
    expect(labels.length).toBe(1);
    expect(druckeQrEtiketten(labels, { titel: "Material-Etiketten · Box" })).toBe(null);
    expect(zaehleEtiketten(fenster.html)).toBe(1);
    expect(fenster.ferme).toBe(true);
    expect(fenster.html).toContain("Material-Etiketten · Box");
  });

  it("③ dix étiquettes : le compte que l'écran affiche PRÉDIT le nombre imprimé, un pour un", () => {
    const einzel = { sonstiges: true };
    const annonce = etikettenAnzahl(KEGEL, einzel);  // ce que la carte écrit
    const labels = etikettenListe([KEGEL], einzel);
    expect(druckeQrEtiketten(labels, { titel: "Material-Etiketten · P-TEST40-Kegel" })).toBe(null);
    expect(zaehleEtiketten(fenster.html)).toBe(annonce);
    expect(zaehleEtiketten(fenster.html)).toBe(10);
    // Les codes d'unité imprimés sont ceux du n°287 : M-DAFD86-001 … -010.
    expect(fenster.html).toContain("M-DAFD86-001");
    expect(fenster.html).toContain("M-DAFD86-010");
  });

  it("④ la fenêtre bloquée est un refus, pas un silence (le booléen que personne ne lisait)", () => {
    globalThis.window = { open: () => null };
    const labels = etikettenListe([BOX], {});
    expect(druckeQrEtiketten(labels)).toBe("Druckfenster blockiert — bitte Pop-ups für diese Seite erlauben");
  });

  it("⑤ le juge de la porte est le MÊME pour tous ses appelants (Material comme Fuhrpark)", () => {
    expect(etikettenFehler([])).toBe("Keine Etiketten für diese Auswahl — nichts zu drucken");
    expect(etikettenFehler(null)).toBe("Keine Etiketten für diese Auswahl — nichts zu drucken");
    expect(etikettenFehler([{ value: "x", name: "y", code: "z" }])).toBe(null);
  });

  it("⑥ Fuhrpark — l'item écrit en dur produit UNE étiquette (mesuré sur DA-AB 1070)", () => {
    const item = [{ value: "https://josan-cockpit.de/?fz=abc", name: "DA-AB 1070", code: "DA-AB 1070", sub: "Scannen: Übernahme / Rückgabe in der App", badge: "🚗" }];
    expect(etikettenFehler(item)).toBe(null);
    expect(druckeQrEtiketten(item, { titel: "Fahrzeug-QR · DA-AB 1070" })).toBe(null);
    expect(zaehleEtiketten(fenster.html)).toBe(1);
  });
});

// ════════════════════════════════════════════════════════════
describe("n°289 · KETTE aval — la porte → l'écran (le motif doit être montrable)", () => {
  const MOTIFS = [
    "Keine Etiketten für diese Auswahl — nichts zu drucken",
    "Druckfenster blockiert — bitte Pop-ups für diese Seite erlauben",
    "Kein Bestand — keine Einzel-Etiketten",
  ];

  it("① chaque motif est livré dans les CINQ langues (de/fr/en/tr/pl/ro)", () => {
    for (const langue of ["fr", "en", "tr", "pl", "ro"]) {
      for (const motif of MOTIFS) {
        expect(I18N[langue][motif], `${langue} · ${motif}`).toBeTruthy();
        expect(I18N[langue][motif]).not.toBe(motif);
      }
    }
  });

  it("② le motif que la porte RETOURNE est exactement celui que l'écran sait traduire", () => {
    const rendu = druckeQrEtiketten([], { titel: "x" });
    expect(MOTIFS).toContain(rendu);
    expect(I18N.fr[rendu]).toBe("Aucune étiquette pour cette sélection — rien à imprimer");
  });
});

// ════════════════════════════════════════════════════════════
describe("n°289 · ÉCRAN — le garde-fou lit les étiquettes, plus les articles", () => {
  it("① le garde-fou ne juge plus sur `auswahl.length` seul : la sélection est comptée en ÉTIQUETTES", () => {
    expect(VERFOLGUNG).toContain("etikettenAnzahl(druckAuswahl, mat.qrEinzelKategorien)");
    expect(VERFOLGUNG).toMatch(/const\s+druckEtiketten\s*=/);
  });

  it("② le bouton d'impression GROUPÉE se ferme quand la planche serait vide", () => {
    expect(VERFOLGUNG).toContain("disabled={druckGesperrt || !druckEtiketten}");
  });

  it("③ … et il NOMME son motif (loi du 09.08), au lieu d'ouvrir une page blanche", () => {
    expect(VERFOLGUNG).toContain("!druckGesperrt && !druckEtiketten");
    expect(VERFOLGUNG).toContain("Keine Etiketten für diese Auswahl — nichts zu drucken");
  });

  it("④ le bouton UNITAIRE ne promet plus « Einzeletikett » à Bestand 0 — il se ferme et dit pourquoi", () => {
    expect(VERFOLGUNG).toContain("const n=etikettenAnzahl(a,mat.qrEinzelKategorien)");
    // 11.09.2026 (S38) — `\s+` interdisait tout attribut entre les deux ; le
    // `title` du refus, posé ce jour-là, n'en est pas un de plus au hasard :
    // c'est CE cas-ci qui l'exigeait, en toutes lettres, depuis le n°289.
    expect(VERFOLGUNG).toMatch(/disabled=\{!n\}[\s\S]{0,140}?onClick=\{\(\) => etikettenDrucken\(a\)\}/);
    expect(VERFOLGUNG).toContain('title={n ? "" : tt("Kein Bestand — keine Einzel-Etiketten")}');
    expect(VERFOLGUNG).toContain("Kein Bestand — keine Einzel-Etiketten");
  });

  it("⑤ les QUATRE appelants de la porte relisent son motif — plus un seul retour jeté", () => {
    // Mesuré à HEAD avant correction : 4 appels (Verfolgung 1, Sheet 1,
    // Fuhrpark 2), 0 retour lu. Un appel dont le retour tombe par terre est
    // exactement le défaut nommé ici, une porte plus loin.
    const appels = (s) => (s.match(/druckeQrEtiketten\(/g) || []).length;
    const lus = (s) => (s.match(/(?:const|let)\s+\w+\s*=\s*druckeQrEtiketten\(/g) || []).length;
    expect(appels(VERFOLGUNG) + appels(SHEET) + appels(FUHRPARK)).toBe(4);
    for (const [nom, src] of [["Verfolgung", VERFOLGUNG], ["Sheet", SHEET], ["Fuhrpark", FUHRPARK]]) {
      expect(lus(src), `${nom} : ${lus(src)} retour(s) lu(s) sur ${appels(src)} appel(s)`).toBe(appels(src));
    }
  });

  it("⑥ le titre de la planche porte le LIBELLÉ de la catégorie, plus sa clé brute (« atws »)", () => {
    expect(VERFOLGUNG).toContain('druckArt === "kategorie" ? tt(matKategorieLabel(druckWert)) : druckWert');
  });

  it("⑦ aucun écran ne recopie le texte du refus : il vient de la porte, qui est seule à le dire", () => {
    // Le motif de planche vide n'est écrit QU'à un endroit dans les sources
    // d'écran : là où l'écran affiche l'état de la sélection. La porte, elle,
    // le RETOURNE — les trois autres écrans ne font que le traduire.
    for (const src of [SHEET, FUHRPARK]) {
      expect(src).not.toContain("Keine Etiketten für diese Auswahl");
      expect(src).toContain("toast(tt(f");
    }
  });
});
