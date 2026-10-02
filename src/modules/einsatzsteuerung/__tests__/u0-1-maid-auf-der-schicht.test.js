// ============================================================
//  E0 · U0.1 — LA SCHICHT PORTE LE maId À CÔTÉ DU NOM.
//
//  Source : KONZEPT-EINSATZSTEUERUNG-360, prérequis 1 et constat ③ —
//
//      « `week.blocks[bi].pers[pi].perDay[d].gemeldet` contient une chaîne.
//        Tout croisement 360° (Unterkunft par `maId`, Fahrzeug par
//        `mitarbeiterId`, Notation par `maId`) passe par `maByName`. Deux
//        homonymes, une orthographe corrigée, et le cockpit attribue en
//        silence un coût, un lit et une note à la mauvaise personne. »
//
//  Et la garde n°8 du registre §8 :
//      « Un homonyme reçoit le coût, le lit et la note d'un autre
//        → `maId` porté par la Schicht — prérequis, pas fonctionnalité. »
//
//  Ce banc verrouille la FAMILLE, pas un cas :
//
//   F1  l'identifiant écrit fait foi — même quand un homonyme le PRÉCÈDE
//       dans stammdaten (`maByName` est un `find`, il rend toujours le
//       premier : c'est exactement le défaut).
//   F2  une cellule SANS identifiant se lit par le nom. Aucune semaine
//       enregistrée n'est migrée — la compatibilité est en LECTURE.
//   F3  un nom ambigu sans identifiant se résout quand même, mais se
//       déclare NON UNIVOQUE. Il ne choisit pas en silence.
//   F4  deux champs portent un nom (`gemeldet`, `abgerechnet`) donc DEUX
//       portent un identifiant. `abgerechnet` prime — même convention que
//       `weekEinsaetze` (`name = ab || gm`).
//   F5  un identifiant qui ne désigne plus personne ne retombe JAMAIS sur
//       le nom : ce repli rendrait précisément l'homonyme. Il dit qu'il ne
//       sait pas, et pourquoi.
//   F6  à l'écriture : un nom univoque pose son identifiant ; un nom
//       ambigu n'en pose AUCUN. Poser le premier cimenterait le défaut.
//   F7  la sérialisation transporte les identifiants, et une semaine
//       ancienne (cellules à 4 cases) se relit sans perte.
//   F8  « Team vom Vortag » recopie l'identifiant avec le nom — il écrit
//       par `mut`, hors de `setP` : c'est la deuxième porte d'écriture.
//
//  F9 et F10 sont venues APRÈS, de l'écran (défaut n°152) : le banc ne
//  pouvait pas les inventer, parce que le trou n'était pas dans la règle
//  d'écriture mais dans la liste de noms que l'écran proposait.
//
//   F9  la liste distingue les homonymes — et seulement eux.
//   F10 choisir une entrée distinguée écrit le nom NU + le bon identifiant.
//
//  Aucune assertion n'est tirée de l'implémentation : elle n'existait pas
//  quand ce fichier a été écrit.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  maSuchen, idFuerName, namensPatch, namensListe, personDerZelle, ID_FELD,
} from "../logic.js";
import { packWeek, unpackWeek } from "../../../lib/woche.js";
import { teamVomVortagAnwenden } from "../../../lib/vortag.js";

// Deux hommes, le même nom. L'ordre compte : `maByName` rend TOUJOURS
// « ma-alt » — c'est le premier de la liste.
const SD = {
  mitarbeiter: [
    { id: "ma-alt", name: "Thomas Müller", start: "Musterweg 5, Flörsheim" },
    { id: "ma-neu", name: "Thomas Müller", start: "Hafenstrasse 1, Hamburg" },
    { id: "ma-solo", name: "Anna Weber", start: "Beispielweg 7, Rodgau" },
  ],
};

const zelle = (o = {}) => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "", ...o });

describe("U0.1 — l'identifiant sur la Schicht", () => {
  it("F1 · l'identifiant écrit fait foi, même quand l'homonyme le précède", () => {
    const p = personDerZelle(SD, zelle({ gemeldet: "Thomas Müller", maId: "ma-neu" }));
    expect(p.ma?.id).toBe("ma-neu");
    expect(p.quelle).toBe("id");
    expect(p.eindeutig).toBe(true);
  });

  it("F2 · sans identifiant, le nom suffit — les semaines enregistrées ne sont pas migrées", () => {
    const p = personDerZelle(SD, zelle({ gemeldet: "Anna Weber" }));
    expect(p.ma?.id).toBe("ma-solo");
    expect(p.quelle).toBe("name");
    expect(p.eindeutig).toBe(true);
  });

  it("F3 · un nom ambigu sans identifiant se déclare non univoque", () => {
    const p = personDerZelle(SD, zelle({ gemeldet: "Thomas Müller" }));
    expect(p.quelle).toBe("name");
    expect(p.eindeutig).toBe(false);
    expect(p.grund).toBeTruthy();
    // il rend un candidat pour ne pas éteindre l'écran, mais il ne prétend
    // pas savoir lequel — c'est la différence avec `maByName`.
    expect(maSuchen(SD, "Thomas Müller")).toHaveLength(2);
  });

  it("F4 · `abgerechnet` prime, et porte son PROPRE identifiant", () => {
    const p = personDerZelle(SD, zelle({
      gemeldet: "Thomas Müller", maId: "ma-alt",
      abgerechnet: "Thomas Müller", abMaId: "ma-neu",
    }));
    expect(p.ma?.id).toBe("ma-neu");
    expect(p.feld).toBe("abgerechnet");
    expect(ID_FELD.gemeldet).not.toBe(ID_FELD.abgerechnet);
  });

  it("F5 · un identifiant qui ne désigne plus personne ne retombe pas sur le nom", () => {
    const p = personDerZelle(SD, zelle({ gemeldet: "Thomas Müller", maId: "ma-geloescht" }));
    expect(p.ma).toBeNull();
    expect(p.quelle).toBe("unbekannt");
    expect(p.grund).toBeTruthy();
  });

  it("F6 · à l'écriture : nom univoque → identifiant posé ; nom ambigu → aucun", () => {
    expect(idFuerName(SD, "Anna Weber")).toBe("ma-solo");
    expect(idFuerName(SD, "Thomas Müller")).toBe("");
    expect(idFuerName(SD, "Niemand")).toBe("");

    expect(namensPatch(SD, "gemeldet", "Anna Weber")).toEqual({ gemeldet: "Anna Weber", maId: "ma-solo" });
    expect(namensPatch(SD, "gemeldet", "Thomas Müller")).toEqual({ gemeldet: "Thomas Müller", maId: "" });
    expect(namensPatch(SD, "abgerechnet", "Anna Weber")).toEqual({ abgerechnet: "Anna Weber", abMaId: "ma-solo" });
    // effacer le nom efface l'identifiant : une cellule vide ne garde
    // jamais la trace de qui l'occupait.
    expect(namensPatch(SD, "gemeldet", "")).toEqual({ gemeldet: "", maId: "" });
  });

  it("F7 · la sérialisation transporte les identifiants, l'ancien format se relit", () => {
    const w = {
      tag: "KW33", monday: "18.08.2026",
      blocks: [{
        addr: "", rechnr: "", titles: ["Frankfurt", "", "", "", "", "", ""],
        days: Array(7).fill(null).map(() => ({ uhrzeit: "", kunde: "", anr: "" })),
        pers: [{ perDay: Array(7).fill(null).map(() => zelle()) }],
        mat: [],
      }],
    };
    w.blocks[0].pers[0].perDay[0] = zelle({
      funktion: "Sakra", gemeldet: "Thomas Müller", maId: "ma-neu",
      abgerechnet: "Anna Weber", abMaId: "ma-solo",
    });
    const rt = unpackWeek(packWeek(w)).blocks[0].pers[0].perDay[0];
    expect(rt.maId).toBe("ma-neu");
    expect(rt.abMaId).toBe("ma-solo");

    // une semaine d'AVANT ce jour : la cellule n'a que quatre cases.
    const alt = unpackWeek({
      tag: "KW20", monday: null,
      blocks: [{ t: ["Alt"], d: [], p: [[["Sakra", "Anna Weber", "", ""]]], m: [] }],
    }).blocks[0].pers[0].perDay[0];
    expect(alt.gemeldet).toBe("Anna Weber");
    // aucun identifiant enregistré → aucun champ inventé à la relecture,
    // et la lecture retombe sur le nom. C'est toute la compatibilité.
    expect(alt.maId || "").toBe("");
    expect(personDerZelle(SD, alt).quelle).toBe("name");
    expect(personDerZelle(SD, alt).ma?.id).toBe("ma-solo");
  });

  // ---- mesuré à l'écran le 14.08 sur josan-cockpit.de, défaut n°152 ----
  // Le datalist `k2-manames` rendait « Dorian Hellmann » DEUX FOIS, chaînes
  // identiques. Écrire l'identifiant seulement pour les noms univoques
  // revenait donc à l'écrire quand il ne sert à rien et jamais quand il sert.
  it("F9 · la liste de noms distingue les homonymes, et ELLE SEULE", () => {
    const liste = namensListe(SD);
    // le nom porté par une seule personne ne bouge pas d'un caractère
    const solo = liste.find((e) => e.maId === "ma-solo");
    expect(solo.wert).toBe("Anna Weber");
    expect(solo.mehrfach).toBe(false);
    // les deux homonymes deviennent deux entrées DIFFÉRENTES
    const doppel = liste.filter((e) => e.name === "Thomas Müller");
    expect(doppel).toHaveLength(2);
    expect(doppel[0].wert).not.toBe(doppel[1].wert);
    expect(new Set(liste.map((e) => e.wert)).size).toBe(liste.length);
  });

  it("F10 · choisir une entrée distinguée écrit le nom NU + le bon identifiant", () => {
    const zweite = namensListe(SD).filter((e) => e.name === "Thomas Müller")[1];
    const patch = namensPatch(SD, "gemeldet", zweite.wert);
    // la cellule ne contient JAMAIS le discriminant : aucun lecteur par nom
    // (Unterkunft, Fahrgemeinschaft, Bestätigung, Lohn) ne change de clé.
    expect(patch.gemeldet).toBe("Thomas Müller");
    expect(patch.maId).toBe(zweite.maId);
    expect(personDerZelle(SD, zelle(patch)).ma?.id).toBe(zweite.maId);
    expect(personDerZelle(SD, zelle(patch)).quelle).toBe("id");
  });

  // ---- revue d'etape E0 : le discriminant n'etait pas garanti unique ----
  it("F11 · deux homonymes de la MEME commune restent distinguables", () => {
    // Le pire cas de la correction du n°152 : si le discriminant collisionne,
    // la liste rend deux entrees identiques ET `namensPatch` ecrit l'identifiant
    // du PREMIER en silence. La cellule devient alors certaine et fausse —
    // strictement pire que l'ambiguite d'origine, qui se declarait au moins.
    const SD2 = {
      mitarbeiter: [
        { id: "t1", name: "Tom Fischer", start: "Hafenstrasse 1, Hamburg", tel: "0401" },
        { id: "t2", name: "Tom Fischer", start: "Poststrasse 9, Hamburg", tel: "0402" },
      ],
    };
    const liste = namensListe(SD2);
    expect(new Set(liste.map((e) => e.wert)).size, "aucune entree en double").toBe(2);
    // et chaque entree ramene SON homme, pas le premier venu
    for (const e of liste) {
      expect(namensPatch(SD2, "gemeldet", e.wert).maId).toBe(e.maId);
    }
  });

  it("F12 · meme sans commune ni telephone, la liste reste univoque", () => {
    const SD3 = { mitarbeiter: [{ id: "x1", name: "Ali" }, { id: "x2", name: "Ali" }] };
    const liste = namensListe(SD3);
    expect(new Set(liste.map((e) => e.wert)).size).toBe(2);
    expect(namensPatch(SD3, "gemeldet", liste[1].wert).maId).toBe("x2");
  });

  it("F8 · « Team vom Vortag » recopie l'identifiant avec le nom", () => {
    const block = {
      titles: Array(7).fill("Frankfurt"),
      days: Array(7).fill(null).map(() => ({ uhrzeit: "07:00-16:00" })),
      pers: [{
        perDay: [
          zelle({ funktion: "Sakra", gemeldet: "Thomas Müller", maId: "ma-neu" }),
          zelle(),
          zelle(), zelle(), zelle(), zelle(), zelle(),
        ],
      }],
    };
    const { namen } = teamVomVortagAnwenden(block, 0, 1, {});
    expect(namen).toEqual(["Thomas Müller"]);
    // sans cette ligne, le lendemain repartait sur l'homonyme.
    expect(block.pers[0].perDay[1].maId).toBe("ma-neu");
  });
});
