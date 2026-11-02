// BUGS-947 / L03 — S077-1 et S077-2 (planMerge.js)
//
// S077-1 : LE PONT DE POSITION SE DECALE AVEC UNE INSERTION.
//   Un Kasten sans `sid` POSE retombe sur son index, et `unpackWeek` lui pose
//   un sid DERIVE — qui est la position deguisee (`schichtId.js` le dit :
//   « pont de migration, pas un identifiant »). Des qu un cote insere un
//   Kasten devant, le Kasten de Nordstrecke de l un se fusionnait avec celui
//   de Suedtunnel de l autre : la modification du serveur atterrissait sur le
//   MAUVAIS chantier, et un conflit sortait sur une case que personne n avait
//   touchee deux fois. C est la regle ③ — « un Kasten insere par l un ne
//   decale pas les modifications de l autre » — qui tombait la ou elle est le
//   plus fragile.
//
// S077-2 : « MA VALEUR ETAIT UNE SUPPRESSION ».
//   `planKonfliktWahlSetzen` appelle `konfliktAnwenden` avec `k.meins`, et sur
//   un conflit « je l ai retire, le serveur l a garde » ce `meins` vaut
//   `null` : c est la SUPPRESSION qu il faut reposer. `ziel[k] = null`
//   ecrivait une entree NULLE dans `blocks`, `pers` ou `mat` au lieu de
//   retirer l element — et toute la maison compte ensuite des lignes.
import { describe, it, expect } from "vitest";
import { planZusammenfuehren, konfliktAnwenden } from "../../../lib/planMerge.js";
import { unpackWeek, packWeek, leererTag } from "../../../lib/woche.js";

const tief = (x) => JSON.parse(JSON.stringify(x));
const titel = (w) => (w.blocks || []).map((b) => (b.titles || []).find(Boolean) || "");

// ------------------------------------------------------------
//  S077-1 : des Kästen SANS aucun sid pose — donnees legacy.
// ------------------------------------------------------------
const kastenOhneSid = (name, uhrzeit) => ({
  addr: "", rechnr: "",
  titles: Array.from({ length: 7 }, () => name),
  days: Array.from({ length: 7 }, (_, d) => ({ uhrzeit: d === 1 ? uhrzeit : "", kunde: "", anr: "" })),
  pers: [], mat: [],
});
const wocheOhneSid = (blocks) => ({ tag: "2026-KW40", monday: "2026-09-28T00:00:00.000Z", blocks });

describe("S077-1 — un Kasten insere ne decale plus les Kästen sans identite", () => {
  it("la modification du serveur reste sur SON chantier", () => {
    const basis = wocheOhneSid([kastenOhneSid("Nordstrecke", "06:00-14:00"), kastenOhneSid("Suedtunnel", "07:00-15:00")]);
    const meins = tief(basis);
    meins.blocks.unshift(kastenOhneSid("Westbruecke", "05:00-13:00"));
    const server = tief(basis);
    server.blocks[1].days[1].uhrzeit = "08:00-16:00";

    const r = planZusammenfuehren(basis, meins, server);
    const heures = new Map(r.ergebnis.blocks.map((b) => [(b.titles || []).find(Boolean), b.days[1].uhrzeit]));
    expect(heures.get("Suedtunnel")).toBe("08:00-16:00");
    expect(heures.get("Nordstrecke")).toBe("06:00-14:00");
    expect(heures.get("Westbruecke")).toBe("05:00-13:00");
    // Et AUCUN conflit : personne n a touche la meme case deux fois.
    expect(r.konflikte).toEqual([]);
  });

  it("les trois Kästen sont la, aucun n a disparu", () => {
    const basis = wocheOhneSid([kastenOhneSid("Nordstrecke", "06:00-14:00"), kastenOhneSid("Suedtunnel", "07:00-15:00")]);
    const meins = tief(basis);
    meins.blocks.unshift(kastenOhneSid("Westbruecke", "05:00-13:00"));
    const server = tief(basis);
    server.blocks[1].days[1].uhrzeit = "08:00-16:00";
    expect(titel(planZusammenfuehren(basis, meins, server).ergebnis).sort())
      .toEqual(["Nordstrecke", "Suedtunnel", "Westbruecke"]);
  });

  it("une insertion du SERVEUR ne decale pas ma modification non plus", () => {
    const basis = wocheOhneSid([kastenOhneSid("Nordstrecke", "06:00-14:00"), kastenOhneSid("Suedtunnel", "07:00-15:00")]);
    const server = tief(basis);
    server.blocks.unshift(kastenOhneSid("Westbruecke", "05:00-13:00"));
    const meins = tief(basis);
    meins.blocks[1].days[1].uhrzeit = "09:00-17:00";

    const r = planZusammenfuehren(basis, meins, server);
    const heures = new Map(r.ergebnis.blocks.map((b) => [(b.titles || []).find(Boolean), b.days[1].uhrzeit]));
    expect(heures.get("Suedtunnel")).toBe("09:00-17:00");
    expect(heures.get("Nordstrecke")).toBe("06:00-14:00");
    expect(r.konflikte).toEqual([]);
  });

  it("un vrai conflit sur ces Kästen se voit toujours", () => {
    const basis = wocheOhneSid([kastenOhneSid("Nordstrecke", "06:00-14:00"), kastenOhneSid("Suedtunnel", "07:00-15:00")]);
    const meins = tief(basis); meins.blocks[1].days[1].uhrzeit = "09:00-17:00";
    const server = tief(basis); server.blocks[1].days[1].uhrzeit = "08:00-16:00";
    const r = planZusammenfuehren(basis, meins, server);
    expect(r.konflikte).toHaveLength(1);
    expect(r.konflikte[0].meins).toBe("09:00-17:00");
    expect(r.konflikte[0].server).toBe("08:00-16:00");
  });
});

// ------------------------------------------------------------
//  S077-2 : « garder la mienne » quand la mienne est une suppression.
// ------------------------------------------------------------
const sid = (n) => `s1-s0772-${n}`;
const zelle = (f = {}) => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "", ...f });
const zeile = (name) => ({ perDay: Array.from({ length: 7 }, () => zelle({ gemeldet: name })) });
function kasten(name, nr, { personen = [], material = [] } = {}) {
  return {
    addr: "", rechnr: "",
    titles: Array.from({ length: 7 }, () => name),
    days: Array.from({ length: 7 }, (_, d) => ({ ...leererTag(sid(`${nr}-${d}`)) })),
    pers: personen, mat: material,
  };
}
const woche = (blocks) => unpackWeek(packWeek({ tag: "2026-KW40", monday: "2026-09-28T00:00:00.000Z", blocks }));

describe("S077-2 — reposer une suppression RETIRE la ligne, elle n ecrit pas null", () => {
  it("une ligne de personnel que j avais retiree s en va vraiment", () => {
    const basis = woche([kasten("Nordstrecke", "A", {
      personen: [zeile("P-Aylin Kaya"), zeile("P-Tomasz Nowak")],
    })]);
    const meins = tief(basis); meins.blocks[0].pers.splice(0, 1);
    const server = tief(basis); server.blocks[0].pers[0].perDay[1].funktion = "325 BUEP";

    const r = planZusammenfuehren(basis, meins, woche(server.blocks));
    expect(r.konflikte).toHaveLength(1);
    expect(r.konflikte[0].meins).toBeNull();
    // Le serveur garde la ligne : rien d enregistre ne meurt tant que
    // personne n a choisi.
    expect(r.ergebnis.blocks[0].pers).toHaveLength(2);

    // Je tranche « garder la mienne » : ma valeur est une SUPPRESSION.
    const ang = konfliktAnwenden(r.ergebnis, r.konflikte[0].pfad, r.konflikte[0].meins);
    expect(ang.gesetzt).toBe(true);
    expect(ang.woche.blocks[0].pers).toHaveLength(1);
    // Et aucune entree NULLE n est restee dans le tableau.
    expect(ang.woche.blocks[0].pers.every((p) => p && typeof p === "object")).toBe(true);
    expect(ang.woche.blocks[0].pers[0].perDay[1].gemeldet).toBe("P-Tomasz Nowak");
  });

  it("une position de materiel que j avais retiree s en va vraiment", () => {
    const pos = (name, menge) => ({ tag: "Mo", name, menge, status: "geplant", standort: "Lager" });
    const basis = woche([kasten("Nordstrecke", "A", {
      material: [pos("P-ATWS", "2"), pos("P-Absperrgitter", "40")],
    })]);
    const meins = tief(basis); meins.blocks[0].mat.splice(0, 1);
    const server = tief(basis); server.blocks[0].mat[0].menge = "3";

    const r = planZusammenfuehren(basis, meins, woche(server.blocks));
    expect(r.konflikte).toHaveLength(1);
    expect(r.konflikte[0].meins).toBeNull();

    const ang = konfliktAnwenden(r.ergebnis, r.konflikte[0].pfad, r.konflikte[0].meins);
    expect(ang.gesetzt).toBe(true);
    expect(ang.woche.blocks[0].mat).toHaveLength(1);
    expect(ang.woche.blocks[0].mat.every((m) => m && typeof m === "object")).toBe(true);
    expect(ang.woche.blocks[0].mat[0].name).toBe("P-Absperrgitter");
  });

  it("dans un OBJET, null reste une valeur vide legitime", () => {
    const w = woche([kasten("Nordstrecke", "A")]);
    const r = konfliktAnwenden(w, "blocks.0.days.1.uhrzeit", null);
    expect(r.gesetzt).toBe(true);
    // « vide », « null » et « absent » sont le meme fait (regle ⑤).
    expect(r.woche.blocks[0].days[1].uhrzeit || "").toBe("");
    // Et les sept jours sont toujours la : rien n a ete retire du tableau.
    expect(r.woche.blocks[0].days).toHaveLength(7);
  });

  it("une valeur NON nulle se pose toujours, sans rien retirer", () => {
    const w = woche([kasten("Nordstrecke", "A")]);
    const r = konfliktAnwenden(w, "blocks.0.days.1.uhrzeit", "06:00-14:00");
    expect(r.woche.blocks[0].days[1].uhrzeit).toBe("06:00-14:00");
    expect(r.woche.blocks[0].days).toHaveLength(7);
  });
});
