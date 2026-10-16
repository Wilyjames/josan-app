// ============================================================
//  BUGS-947 / L12 · S091-5 (MEDIUM) — « SEPT HEURES, MAIS OU ? ».
//
//  `schichtStartIso` posait l'heure du plan par `d.setHours(+h, +min)`, donc
//  DANS LE FUSEAU DE L'APPAREIL. Le plan, lui, ecrit « 07:00-15:00 » comme
//  heure de chantier : l'heure murale allemande. Sur un telephone qui n'est
//  pas a Berlin — un appareil mal regle, un conge a l'etranger, le conteneur
//  du CI en UTC — le debut planifie partait d'une a plusieurs heures a cote.
//
//  Et il n'alimente pas un affichage : `puenktlichkeit` en tire les MINUTES
//  d'ecart, qui descendent dans la NOTE du salarie (§2.6, composante
//  Puenktlichkeit). Deux heures de decalage, et un homme arrive a l'heure est
//  note « spaet » sans une erreur a l'ecran. C'est la panne que le dossier
//  appelle « un faux chiffre plausible qui passe tous les controles ».
//
//  COMMENT CE BANC PROUVE QUE LE CODE NOMME BERLIN, et pas que le conteneur
//  y est : il compare a des INSTANTS ABSOLUS. « 07:00 a Berlin » vaut
//  06:00 UTC en hiver (CET, +01:00) et 05:00 UTC en ete (CEST, +02:00). Un
//  code qui heriterait le fuseau ambiant rendrait 07:00Z sous TZ=UTC. Le
//  verdict est donc le meme sous les deux fuseaux — c'est l'exigence de la
//  coordination, et c'est ce que mesure la clause ⑤.
// ============================================================
import { describe, it, expect } from "vitest";
import { schichtStartIso, berlinWandMs, puenktlichkeit } from "../../../modules/antraege/logic.js";

// Le jour tel que `dayDate` le construit : une Date aux CHAMPS DE CALENDRIER
// locaux, exactement l'unique appelant (MaSonstigeAntraege l.37).
const tag = (iso) => new Date(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10));

describe("S091-5 · l'heure du plan est l'heure murale de Berlin", () => {
  it("① en hiver, 07:00 a Berlin vaut 06:00 UTC (CET)", () => {
    expect(schichtStartIso(tag("2026-03-15"), "07:00-15:00")).toBe("2026-03-15T06:00:00.000Z");
    expect(schichtStartIso(tag("2026-01-07"), "06:30-14:30")).toBe("2026-01-07T05:30:00.000Z");
  });

  it("② en ete, la MEME heure murale vaut 05:00 UTC (CEST)", () => {
    expect(schichtStartIso(tag("2026-07-15"), "07:00-15:00")).toBe("2026-07-15T05:00:00.000Z");
  });

  it("③ les deux dimanches du changement d'heure tombent du bon cote", () => {
    // 29.03.2026 : l'heure d'ete commence a 02:00 — 07:00 est deja CEST.
    expect(schichtStartIso(tag("2026-03-29"), "07:00")).toBe("2026-03-29T05:00:00.000Z");
    // 25.10.2026 : elle finit a 03:00 — 07:00 est de nouveau CET.
    expect(schichtStartIso(tag("2026-10-25"), "07:00")).toBe("2026-10-25T06:00:00.000Z");
  });

  it("④ l'heure par defaut (sans Uhrzeit lisible) est 07:00 de Berlin, pas de la machine", () => {
    expect(schichtStartIso(tag("2026-03-15"), "")).toBe("2026-03-15T06:00:00.000Z");
    expect(schichtStartIso(tag("2026-07-15"), "ganztags")).toBe("2026-07-15T05:00:00.000Z");
  });

  it("⑤ la chaine d'un jour se lit telle quelle, et rien ne depend du fuseau ambiant", () => {
    // Aucune de ces valeurs ne contient d'heure : un code qui lirait le fuseau
    // de la machine donnerait un autre instant selon TZ. Le banc est joue sous
    // TZ=Europe/Berlin ET sous TZ=UTC, avec le meme verdict.
    expect(schichtStartIso("2026-03-15", "07:00")).toBe("2026-03-15T06:00:00.000Z");
    expect(schichtStartIso("2026-03-15T00:00:00.000Z", "07:00")).toBe("2026-03-15T06:00:00.000Z");
    expect(berlinWandMs("2026-07-15", 7, 0)).toBe(Date.parse("2026-07-15T05:00:00.000Z"));
    expect(berlinWandMs("2026-01-07", 0, 0)).toBe(Date.parse("2026-01-06T23:00:00.000Z"));
  });

  it("⑥ ce qui est illisible rend null, et ne refuse donc rien", () => {
    expect(schichtStartIso(null, "07:00")).toBe(null);
    expect(schichtStartIso("", "07:00")).toBe(null);
    expect(schichtStartIso("Montag", "07:00")).toBe(null);
    expect(berlinWandMs("2026-13", 7, 0)).toBe(null);
  });
});

describe("S091-5 · ce que le decalage COUTAIT a la note", () => {
  it("⑦ un homme arrive a 07:03 de Berlin reste « puenktlich »", () => {
    const start = schichtStartIso(tag("2026-07-15"), "07:00-15:00");
    // 07:03 heure de Berlin en ete = 05:03 UTC.
    const p = puenktlichkeit("2026-07-15T05:03:00.000Z", start);
    expect(p.minuten).toBe(3);
    expect(p.stufe).toBe("puenktlich");
  });

  it("⑧ et le code d'avant, sous TZ=UTC, l'aurait note « spaet » de deux heures", () => {
    // L'ancien calcul posait 07:00 dans le fuseau de la machine : sous
    // TZ=UTC cela donne 07:00Z. Mesure de ce qu'il produisait, pour que le
    // cout du defaut reste au banc meme apres sa reparation.
    const alt = "2026-07-15T07:00:00.000Z";
    const p = puenktlichkeit("2026-07-15T05:03:00.000Z", alt);
    expect(p.minuten, "deux heures d'avance inventees").toBe(-117);
    // L'autre sens — un appareil a l'est — est celui qui COUTE : il invente
    // du retard sur un homme ponctuel.
    const ost = puenktlichkeit("2026-07-15T05:03:00.000Z", "2026-07-14T19:00:00.000Z");
    expect(ost.stufe).toBe("spaet");
  });
});
