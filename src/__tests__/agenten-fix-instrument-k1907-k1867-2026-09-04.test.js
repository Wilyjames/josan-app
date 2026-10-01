// ============================================================
//  BANC · LES DEUX INSTRUMENTS DE LA RONDE 7 — 04.09.2026
//
//    K-1907 · SCHIRM · la sonde a9-r18-antraege-oeil lisait `disabled`
//             AU REPOS et accusait huit refus qui reclament pourtant leur
//             motif APRES le clic. Le jugement connait desormais LES DEUX
//             formes conformes, et il se prend sur ce qui arrive.
//    K-1867 · OEIL · le flottement de la cellule handy. Le differeur de
//             pixels qui l'a nomme vit maintenant au depot, avec ses
//             chiffres, au lieu de mourir avec le couloir qui l'a joue.
//
//  Ce banc ne relit pas des sources : il fait tourner le code repare —
//  contre la VRAIE boite de la maison rendue par react-dom/server, et
//  contre les DEUX captures reelles gardees cote a cote au depot.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import Bestaetigen from "../components/Bestaetigen.jsx";
import { ablehnenUrteil, ablehnenSatz } from "../../scripts/v10/schirm/proben/_a9-ablehnen.mjs";
import { diffUrteil, signatur, pngLesen } from "../../scripts/v10/oeil/pixel-diff.mjs";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

// ------------------------------------------------------------
//  K-1907 — LES DEUX FORMES CONFORMES, ET LES QUATRE QUI MENTENT.
// ------------------------------------------------------------
describe("K-1907 · un refus est conforme sous DEUX formes, pas une", () => {
  it("① gesperrt au repos : le bouton inactif tient la loi, et rien n'est clique", () => {
    const u = ablehnenUrteil({ texte: "Ablehnen", disabled: true, dialog: null });
    expect(u.ok).toBe(true);
    expect(u.form).toBe("gesperrt_am_ruhepunkt");
  });

  it("② pflichtdialog : le bouton ACTIF dont le clic reclame le motif tient la loi AUSSI", () => {
    const u = ablehnenUrteil({
      texte: "→ ablehnen", disabled: false,
      dialog: { da: true, felder: 1, pflichtfeld: true, ok_gesperrt: true,
        ok_text: "Ablehnen", ok_titel: "Bitte das Pflichtfeld ausfüllen" },
    });
    expect(u.ok).toBe(true);
    expect(u.form).toBe("pflichtdialog");
    // C'EST LE ROUGE QUI TOMBE : l'ancienne sonde le declarait fautif sur
    // le seul `disabled: false`.
    expect(u.grund).toMatch(/refuse de valider a vide/);
  });
});

describe("K-1907 · les quatre formes qui ne tiennent PAS la loi restent rouges", () => {
  const cas = [
    ["ein_klick", { da: false }],
    ["dialog_ohne_feld", { da: true, felder: 0, pflichtfeld: false, ok_gesperrt: false }],
    ["feld_ohne_pflicht", { da: true, felder: 1, pflichtfeld: false, ok_gesperrt: false }],
    ["pflicht_ohne_sperre", { da: true, felder: 1, pflichtfeld: true, ok_gesperrt: false }],
  ];
  for (const [forme, dialog] of cas) {
    it(`« ${forme} » est refuse et se NOMME`, () => {
      const u = ablehnenUrteil({ texte: "→ ablehnen", disabled: false, dialog });
      expect(u.ok).toBe(false);
      expect(u.form).toBe(forme);
      expect(String(u.grund).length).toBeGreaterThan(20);
    });
  }

  it("la phrase du rapport nomme les fautifs, jamais un compte seul", () => {
    const phrase = ablehnenSatz([
      ablehnenUrteil({ texte: "A", disabled: true, dialog: null }),
      ablehnenUrteil({ texte: "B", disabled: false, dialog: { da: false } }),
    ]);
    expect(phrase).toMatch(/FAUTIFS/);
    expect(phrase).toMatch(/"t":"B"/);
    expect(phrase).not.toMatch(/"t":"A"/);
  });
});

// ------------------------------------------------------------
//  K-1907 — ET LA VRAIE BOITE DE LA MAISON, RENDUE.
//  Le jugement ne vaut que s'il decrit ce que `frage({eingabe:{pflicht}})`
//  MET REELLEMENT a l'ecran. On rend donc le composant et on lit son
//  balisage : le champ obligatoire y est marque, et le bouton de
//  validation y est `disabled`. Le `befund` mis au jugement est le
//  MIROIR de ce balisage — pas une supposition.
// ------------------------------------------------------------
describe("K-1907 · le miroir : la boite rendue porte bien ce que le jugement lit", () => {
  const html = renderToStaticMarkup(createElement(Bestaetigen, {
    titel: "Antrag ablehnen?",
    text: "Max Muster · 01.09.",
    okLabel: "Ablehnen",
    eingabe: { label: "Grund der Ablehnung (geht an den Antragsteller)", pflicht: true, mehrzeilig: true },
    onOk: () => {}, onAbbrechen: () => {},
  }));

  it("la boite est un dialogue modal, avec un champ de saisie", () => {
    expect(html).toMatch(/role="dialog"/);
    // 30.09.2026 : `frage-bg` s'ajoute, qui pose la question au-dessus du
    // voile de la phase C (styles.js, .modal-bg.frage-bg) ; l'enveloppe reste
    // `.modal-bg` avec son rôle, que le jugement lit.
    expect(html).toMatch(/class="modal-bg frage-bg"/);
    expect(html).toMatch(/<textarea/);
  });

  it("le champ obligatoire est MARQUE (l'etoile de bestaetigenLabel)", () => {
    expect(html).toMatch(/\*/);
  });

  // ATTENTION AU MOT `disabled` DANS UN BALISAGE : React rend AUSSI
  // `aria-disabled="false"`. Un `/disabled/` naif dit « ferme » sur un
  // bouton OUVERT — c'est la meme famille d'erreur que K-1907 lui-meme
  // (lire un mot au lieu d'un etat). On lit donc l'ATTRIBUT BOOLEEN.
  const ferme = (balise) => /\sdisabled(=""|\s|>)/.test(balise);

  it("le bouton de validation est FERME tant que le motif est vide", () => {
    const prim = html.match(/<button[^>]*btn-prim[^>]*>/);
    expect(prim).not.toBeNull();
    expect(ferme(prim[0])).toBe(true);
    expect(prim[0]).toMatch(/aria-disabled="true"/);
  });

  it("le jugement, nourri du MIROIR de ce balisage, rend « conforme »", () => {
    const prim = html.match(/<button[^>]*btn-prim[^>]*>/)[0];
    const befund = {
      texte: "→ ablehnen", disabled: false,
      dialog: {
        da: /role="dialog"/.test(html),
        felder: (html.match(/<textarea|<input/g) || []).length,
        pflichtfeld: /<textarea|<input/.test(html) && /\*/.test(html),
        ok_gesperrt: ferme(prim),
        ok_text: "Ablehnen", ok_titel: null,
      },
    };
    expect(ablehnenUrteil(befund).ok).toBe(true);
    expect(ablehnenUrteil(befund).form).toBe("pflichtdialog");
  });

  it("et sans `pflicht`, la MEME boite ne satisfait plus la loi du refus", () => {
    const libre = renderToStaticMarkup(createElement(Bestaetigen, {
      titel: "Antrag ablehnen?", okLabel: "Ablehnen",
      eingabe: { label: "Grund", pflicht: false }, onOk: () => {}, onAbbrechen: () => {},
    }));
    const prim = libre.match(/<button[^>]*btn-prim[^>]*>/)[0];
    expect(ferme(prim)).toBe(false);
    expect(prim).toMatch(/aria-disabled="false"/);
    const u = ablehnenUrteil({ texte: "→ ablehnen", disabled: false,
      dialog: { da: true, felder: 1, pflichtfeld: false, ok_gesperrt: false } });
    expect(u.ok).toBe(false);
  });
});

// ------------------------------------------------------------
//  K-1867 — LE DIFFEREUR, ET LES DEUX CAPTURES REELLES.
// ------------------------------------------------------------
describe("K-1867 · le differeur de pixels rend l'ampleur, la boite ET l'intensite", () => {
  const trame = (w, h, remplir) => {
    const data = new Uint8Array(w * h * 4).fill(255);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) remplir(data, (y * w + x) * 4, x, y);
    return { width: w, height: h, data };
  };

  it("deux images identiques : aucun pixel, aucune boite", () => {
    const a = trame(8, 8, () => {});
    const u = diffUrteil(a, trame(8, 8, () => {}));
    expect(u.identisch).toBe(true);
    expect(u.differents).toBe(0);
    expect(u.boite).toBeNull();
    expect(u.signature).toMatch(/identique/);
  });

  it("deux tailles differentes ne se diffusent pas — on le DIT", () => {
    const u = diffUrteil(trame(8, 8, () => {}), trame(9, 8, () => {}));
    expect(u.messbar).toBe(false);
    expect(u.grund).toMatch(/tailles differentes/);
  });

  it("un ecart LOCALISE (quelques lignes) ne se confond pas avec un fond", () => {
    const a = trame(100, 100, () => {});
    const b = trame(100, 100, (d, i, x, y) => { if (y >= 10 && y < 14) d[i] = 0; });
    const u = diffUrteil(a, b);
    expect(u.plein_cadre).toBe(false);
    expect(u.boite).toEqual({ x0: 0, y0: 10, x1: 99, y1: 13, breite: 100, hoehe: 4 });
    expect(u.zeilen).toBe(4);
    expect(u.signature).toMatch(/LOCALISE/);
  });

  it("un ecart PLEIN CADRE de faible amplitude est nomme pour ce qu'il est", () => {
    const a = trame(50, 50, () => {});
    const b = trame(50, 50, (d, i) => { d[i] = 200; d[i + 1] = 200; d[i + 2] = 200; });
    const u = diffUrteil(a, b);
    expect(u.plein_cadre).toBe(true);
    expect(u.prozent).toBe(100);
    expect(u.delta_max).toBe(55);
    expect(u.signature).toMatch(/FAIBLE AMPLITUDE/);
    expect(u.signature).toMatch(/jamais un antialiasing/);
  });

  it("la phrase ne se prononce jamais toute seule : elle suit les chiffres", () => {
    expect(signatur({ differents: 0 })).toMatch(/identique/);
    expect(signatur({ differents: 9, part: 0.9, pleinCadre: true, zeilen: 100, hoehe: 100, deltaMax: 250 }))
      .toMatch(/FORTE AMPLITUDE/);
  });
});

describe("K-1867 · LA PIECE : les deux captures handy gardees au depot", () => {
  const dossier = join(RACINE, "docs", "AUTOPILOT", "V10", "BILDER", "2026-09-04");
  const a = join(dossier, "oeil-k1867-handy-1b0c8ff1d77abbef.png");
  const b = join(dossier, "oeil-k1867-handy-b3a13a33ae8aebd3.png");
  const la = existsSync(a) && existsSync(b);

  it("les deux variantes sont AU DEPOT, cote a cote — sans elles rien ne se rejoue", () => {
    expect(la).toBe(true);
    expect(readFileSync(a).length).toBeGreaterThan(1000);
    expect(readFileSync(b).length).toBeGreaterThan(1000);
  });

  it("le diff rend, au chiffre pres, ce que la piece du jour affirme", async () => {
    if (!la) return;
    const u = diffUrteil(await pngLesen(a), await pngLesen(b));
    expect(u.messbar).toBe(true);
    expect({ w: u.breite, h: u.hoehe }).toEqual({ w: 375, h: 812 });
    expect(u.differents).toBe(241853);
    expect(u.total).toBe(304500);
    expect(u.prozent).toBe(79.43);
    expect(u.plein_cadre).toBe(true);
    expect(u.boite).toEqual({ x0: 0, y0: 0, x1: 374, y1: 811, breite: 375, hoehe: 812 });
    expect(u.zeilen).toBe(812);
    expect(u.spalten).toBe(375);
    expect(u.delta_max).toBe(81);
    expect(u.delta_moyen).toBe(5.38);
    // LA CONCLUSION QUE CES CHIFFRES AUTORISENT — et c'est elle qui a
    // ecarte l'antialiasing et la police, puis oriente la reparation du
    // gel vers la SURFACE DE FOND.
    expect(u.signature).toMatch(/FAIBLE AMPLITUDE sur tout le cadre/);
  }, 30000);
});
