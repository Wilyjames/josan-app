// ============================================================
//  JOSAN-P1-017 — « TEAM VOM VORTAG » REPLANIFIAIT UN SALARIÉ EN CONGÉ
//  APPROUVÉ — ET LE LUI NOTIFIAIT (06.08.2026).
//
//  L'application a DEUX verrous de planification, et ils disent des choses
//  différentes :
//   · `planbarGrund(nom, fonction)` — les DOCUMENTS (Bloc 9) : un
//     Sicherungsposten-Schein expiré rend le Mitarbeiter non planifiable ;
//   · `absenzGrund(nom, jour)` — les ABSENCES approuvées (Bloc 10) : Urlaub
//     ou Krank `genehmigt`, Schulung von-bis, « nicht verfügbar ».
//
//  La saisie manuelle (`setP`) consulte LES DEUX. « Team vom Vortag » écrit
//  directement dans la semaine, en contournant `setP`, et ne consultait que
//  le premier. Daniel en congé approuvé du mardi au vendredi était donc
//  recopié sur le mardi d'un simple clic — puis recevait « Neue Schicht
//  zugewiesen » par-dessus son congé.
//
//  Rien ne plantait, rien n'avertissait : le bouton annonçait fièrement
//  « ✓ Team vom Vortag übernommen (3) ».
//
//  Une règle appliquée à un endroit et ignorée à l'autre — la même famille
//  que le n°75 (le réglage de blocage lu par quatre écrans et pas le
//  cinquième). Ces tests éprouvent le garde-fou là où il vit : la fonction
//  pure `teamVomVortagAnwenden`, à qui l'écran passe désormais les DEUX
//  règles réunies.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { teamVomVortagAnwenden } from "../lib/vortag.js";

/** Un Kasten avec trois personnes au jour `p`, rien au jour `d`. */
function block(noms) {
  return {
    titles: Array.from({ length: 7 }, () => "Kaiserslautern Hbf"),
    days: Array.from({ length: 7 }, () => ({ uhrzeit: "07:00-15:00", kunde: "InfraGo", anr: "A-1", status: "" })),
    pers: noms.map((n) => ({
      perDay: Array.from({ length: 7 }, (_, i) => (i === 0
        ? { gemeldet: n, abgerechnet: "", funktion: "100 SI" }
        : { gemeldet: "", abgerechnet: "", funktion: "" })),
    })),
    mat: [],
  };
}

const EQUIPE = ["Daniel Hebinger", "Teddy Noumsi", "Bertan Bogazkaya"];

describe("le verrou des ABSENCES compte autant que celui des documents", () => {
  it("sans aucun verrou, toute l'équipe est reprise", () => {
    const b = block(EQUIPE);
    const { namen: noms } = teamVomVortagAnwenden(b, 0, 1, {});
    expect(noms).toEqual(EQUIPE);
    expect(b.pers[0].perDay[1].gemeldet).toBe("Daniel Hebinger");
  });

  it("celui qui est en congé approuvé N'EST PAS repris", () => {
    // C'était le défaut : le seul verrou consulté était celui des documents,
    // et les documents de Daniel sont parfaitement valides.
    const b = block(EQUIPE);
    const documents = () => null;                       // rien à redire côté papiers
    const absence = (n) => (n === "Daniel Hebinger" ? "Urlaub genehmigt · 04.08 – 08.08" : null);
    const { namen: noms } = teamVomVortagAnwenden(b, 0, 1,
      { darfName: (n, fn) => !documents(n, fn) && !absence(n) });
    expect(noms, "Daniel est en congé — il ne doit pas revenir sur le plan")
      .toEqual(["Teddy Noumsi", "Bertan Bogazkaya"]);
    expect(b.pers[0].perDay[1].gemeldet, "sa case reste VIDE").toBe("");
  });

  it("il n'est pas non plus dans la liste notifiée", () => {
    // La liste rendue sert aussi à envoyer « Neue Schicht zugewiesen ».
    // Absent de la liste = pas de notification par-dessus son congé.
    const b = block(EQUIPE);
    const { namen: noms, abgelehnt } = teamVomVortagAnwenden(b, 0, 1,
      { darfName: (n) => n !== "Daniel Hebinger" });
    expect(noms).not.toContain("Daniel Hebinger");
    // n°189 : absent de la liste notifiée, mais PLUS absent de tout. Écarter
    // sans notifier était juste ; écarter sans le dire ne l'était pas.
    expect(abgelehnt.map((a) => a.name)).toEqual(["Daniel Hebinger"]);
  });

  it("les deux verrous se cumulent : documents OU absence suffit à écarter", () => {
    const b = block(EQUIPE);
    const documents = (n) => (n === "Teddy Noumsi" ? "ATWS-Schein (abgelaufen)" : null);
    const absence = (n) => (n === "Daniel Hebinger" ? "Krank genehmigt" : null);
    const { namen: noms } = teamVomVortagAnwenden(b, 0, 1,
      { darfName: (n, fn) => !documents(n, fn) && !absence(n) });
    expect(noms).toEqual(["Bertan Bogazkaya"]);
  });

  it("la FONCTION est reprise même quand la personne est écartée", () => {
    // Le Kasten garde sa structure : l'Einsatzleiter voit la ligne prévue et
    // sait qu'il lui manque quelqu'un. Écarter n'est pas effacer.
    const b = block(EQUIPE);
    teamVomVortagAnwenden(b, 0, 1, { darfName: (n) => n !== "Daniel Hebinger" });
    expect(b.pers[0].perDay[1].funktion, "la fonction reste, le nom pas").toBe("100 SI");
    expect(b.pers[0].perDay[1].gemeldet).toBe("");
  });

  it("une case déjà occupée n'est jamais écrasée", () => {
    const b = block(EQUIPE);
    b.pers[0].perDay[1] = { gemeldet: "Franck Nami", abgerechnet: "", funktion: "100 SI" };
    teamVomVortagAnwenden(b, 0, 1, {});
    expect(b.pers[0].perDay[1].gemeldet, "le Vorschlag ne remplit que le vide").toBe("Franck Nami");
  });
});

describe("l'écran passe bien les DEUX règles", () => {
  it("App.jsx passe darfName par LA PORTE — les deux règles, en un seul appel", () => {
    // Test structurel : c'est le CÂBLAGE qui était fautif, pas la fonction.
    // U0.2 — la preuve a change de forme parce que l'architecture a change :
    // il n'y a plus DEUX verrous a reunir, il y a UNE porte a appeler. Si
    // quelqu'un rebranche « Team vom Vortag » ailleurs, ce test tombe.
    const src = fs.readFileSync(path.resolve(process.cwd(), "src/legacy/App.jsx"), "utf8");
    const appel = src.slice(src.indexOf("teamVomVortagAnwenden(w.blocks[bi]"));
    const bloc = appel.slice(0, 220);
    expect(bloc, "le Vorschlag passe par la porte").toContain("tuerFuerName");
    // et les deux anciens verrous n'existent plus : absorbes, pas doubles.
    expect(src, "planbarGrund absorbe").not.toContain("const planbarGrund=");
    expect(src, "absenzGrund absorbe").not.toContain("const absenzGrund=");
  });
});
