// ============================================================
//  BUGS-947 · L04 · S065-5 et S086-1 — DEUX GESTES QUI EN FAISAIENT TROP.
//
//  S065-5 (`src/lib/geduldigesFeld.js`) — `urteilen` posait la valeur acceptee
//  dans `schreibungen` sans toucher a `extern`. Le choix dans la liste juge
//  donc tout de suite (une ecriture), puis la sortie du champ compare
//  `z.text` a `z.extern` — toujours l ANCIENNE valeur — et juge une SECONDE
//  fois : taper « Anna » avec la proposition ["Anna"] puis quitter le champ
//  ecrivait deux fois. `GeduldigesFeld.jsx` l.90 compensait de son cote ;
//  lecon 21 : quand l appelant doit compenser, la faute n est pas chez lui.
//
//  S086-1 (`src/lib/tagDuplizieren.js`) — en mode « ecraser », `VERLEBT_TAG`
//  partait quelles que soient les parts cochees : une copie du seul MATERIEL
//  effacait le statut, le « kritisch », le LN, le LO et le RE du jour cible.
//  Et « geplant » / « kopiertVon » se posaient meme quand rien n avait ete
//  copie.
// ============================================================
import { describe, it, expect } from "vitest";
import { tippfolge, feldStart, feldSchritt } from "../../../lib/geduldigesFeld.js";
import { tagUebertragen, DUP_MODUS } from "../../../lib/tagDuplizieren.js";

describe("BUGS-947 L04 · S065-5 · une valeur acceptee ne s ecrit qu une fois", () => {
  it("① taper « Anna » avec la proposition, puis quitter le champ : UNE ecriture", () => {
    const r = tippfolge("", "Anna", { vorschlaege: ["Anna"], abschluss: "verlassen" });
    expect(r.waehrendDerFrappe.schreibungen, "le choix dans la liste juge tout de suite").toBe(1);
    expect(r.zustand.schreibungen, "et la sortie du champ ne rejuge pas").toEqual(["Anna"]);
    expect(r.zustand.urteile, "un seul jugement").toBe(1);
  });

  it("② la frappe ne juge toujours RIEN tant que le mot n est pas fini", () => {
    // « Anna » n'est qu'un DEBUT de « Annabelle » : aucune porte n'a a se
    // prononcer, et la frappe ne declenche ni jugement ni message.
    const r = tippfolge("", "Anna", { vorschlaege: ["Annabelle"], abschluss: null });
    expect(r.waehrendDerFrappe.urteile, "zero jugement avant le mot entier").toBe(0);
    expect(r.waehrendDerFrappe.meldungen).toBe(0);
    expect(r.waehrendDerFrappe.schreibungen).toBe(0);
  });

  it("③ un refus laisse le texte ET ne pose rien dans `extern`", () => {
    const r = tippfolge("", "Anna", { vorschlaege: ["Anna"], pruefen: () => "Nicht im Katalog" });
    expect(r.zustand.text, "le texte tape reste le texte tape").toBe("Anna");
    expect(r.zustand.refus).toBe("Nicht im Katalog");
    expect(r.zustand.schreibungen, "rien n est ecrit tant que la porte refuse").toEqual([]);
  });

  it("④ « rien n a change » se juge sur la valeur acceptee, pas sur l ancienne", () => {
    let z = feldStart("");
    z = feldSchritt(z, { art: "tippen", text: "Anna" }, { vorschlaege: ["Anna"] });
    expect(z.extern, "une valeur acceptee EST desormais la valeur du champ").toBe("Anna");
    z = feldSchritt(z, { art: "verlassen" }, { vorschlaege: ["Anna"] });
    expect(z.schreibungen).toEqual(["Anna"]);
  });
});

const jour = (extra = {}) => ({
  uhrzeit: "06:00 - 14:00", kunde: "Musterkunde", anr: "A-1", ln: "LN-7", lo: "LO-3", re: "RE-9",
  status: "durchgefuehrt", kritisch: "ja", tp: "Treffpunkt", ap: "Ansprechpartner", ...extra });

const kastenQuelle = () => ({ titles: Array(7).fill("Musterstadt"),
  days: Array(7).fill(null).map(() => jour()),
  pers: [], mat: [{ tag: 0, name: "Helm", menge: 2, einheit: "St" }] });

const kastenZiel = () => ({ titles: Array(7).fill("Musterstadt"),
  days: [jour({ ln: "LN-ALT", status: "abgerechnet", kritisch: "nein", lo: "LO-ALT", re: "RE-ALT" }),
    ...Array(6).fill(null).map(() => jour())],
  pers: [], mat: [] });

describe("BUGS-947 L04 \u00b7 S086-1 \u00b7 une copie de materiel seul ne touche pas au vecu", () => {
  it("\u2464 en mode \u00ab ecraser \u00bb avec la seule part MATERIEL, le LN et le statut du jour cible restent", () => {
    const r = tagUebertragen(kastenQuelle(), 0, kastenZiel(), 0,
      { modus: DUP_MODUS.UEBERSCHREIBEN, teile: { infos: false, team: false, material: true } });
    expect(r.refus, "le geste passe").toBeFalsy();
    expect(r.kopiert.material, "les deux casques sont bien copies").toBe(1);
    const d = r.block.days[0];
    expect(d.ln, "un LN n est pas efface par une copie de deux casques").toBe("LN-ALT");
    expect(d.status).toBe("abgerechnet");
    expect(d.kritisch).toBe("nein");
    expect(d.lo).toBe("LO-ALT");
    expect(d.re).toBe("RE-ALT");
  });

  it("\u2465 la part INFOS, elle, fait bien du jour cible un autre jour planifie", () => {
    const r = tagUebertragen(kastenQuelle(), 0, kastenZiel(), 0,
      { modus: DUP_MODUS.UEBERSCHREIBEN, teile: { infos: true, team: false, material: false } });
    const d = r.block.days[0];
    expect(d.ln, "le vecu du jour cible repart a vide").toBe("");
    expect(d.status).toBe("");
    expect(d.uhrzeit, "et les infos sont bien copiees").toBe("06:00 - 14:00");
  });

  it("\u2466 aucune part cochee n affirme rien : ni \u00ab geplant \u00bb, ni \u00ab copie de \u00bb", () => {
    const r = tagUebertragen(kastenQuelle(), 0, kastenZiel(), 0,
      { modus: DUP_MODUS.UEBERSCHREIBEN, teile: { infos: false, team: false, material: false } });
    expect(r.kopiert && r.kopiert.infos, "rien n a ete copie").toBeFalsy();
    expect(r.block.days[0].ln, "et rien n a ete efface").toBe("LN-ALT");
    expect(r.block.days[0].status).toBe("abgerechnet");
    expect(r.block.days[0].marken && r.block.days[0].marken.kopiertVon,
      "et rien n affirme que ce jour vient d ailleurs").toBeFalsy();
  });
});
