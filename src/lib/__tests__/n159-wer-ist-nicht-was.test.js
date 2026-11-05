// ============================================================
//  15.08 · DÉFAUT n°159 — « 👤 Administrator · Administrator ».
//
//  Le rôle écrit deux fois, la personne zéro fois. Mesuré en production sur
//  les 310 entrées vives du journal : **64 seulement nomment quelqu'un**.
//
//     Administrator ×100 · master ×20 · Kraftstoff ×7 · Geschäftsführung ×4
//     Einsatzleitung ×3 · Fahrgemeinschaft ×2 · Lohnbuchhaltung ×2   → 139 rôles
//     saat-panel ×60 · geo ×30 · stammdaten ×2                       → sous-systèmes
//     0c5fz6o · p99mdwp                                              → id bruts
//     [object Object] ×2                                             → un objet
//
//  Le cahier §1 demande DEUX valeurs — « utilisateur ayant effectué
//  l'action » ET son rôle. Quand l'appelant passe le rôle comme auteur, il
//  n'en reste qu'une, et c'est la question QUI — celle pour laquelle un
//  journal existe — qui disparaît.
//
//  CAUSE, famille (ii) — une valeur que personne ne lit : l'acteur de session
//  EST déclaré (setVerlaufAkteur, à chaque login et à chaque changement de
//  profil), et `akteur: DROLE_LABEL[drole]` l'écrasait. Le bon geste existait
//  déjà dans PraesenzKontrolle : `verlaufAkteur()?.name` (leçon 5).
//
//  RÉFÉRENCE de ce banc : le cahier §1 et les VRAIS libellés de rôles de
//  l'app (roles.js) — jamais la liste recopiée à la main.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../storage.js";
import { logEreignis, verlaufListe, setVerlaufAkteur, akteurPerson } from "../verlauf.js";
// vrais voisins : la table des rôles, et un repository qui trace pour de bon.
import { DROLE_LABEL, DISPO_ALLOW } from "../roles.js";
import { materialRepository } from "../../modules/material/repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur(null);
});

// ------------------------------------------------------------
//  ÉTAGE 1 — UNIT : la règle « un rôle n'est pas une personne ».
// ------------------------------------------------------------
describe("n°159 · UNIT — qui n'est pas quoi", () => {
  it("① aucun libellé de rôle de l'app ne passe pour une personne", () => {
    for (const label of Object.values(DROLE_LABEL))
      expect(akteurPerson(label), `« ${label} » accepté comme auteur`).toBeNull();
    for (const cle of Object.keys(DISPO_ALLOW))
      expect(akteurPerson(cle), `« ${cle} » accepté comme auteur`).toBeNull();
    expect(akteurPerson("dispo")).toBeNull();
  });

  it("② une personne passe — e-mail, nom, prénom", () => {
    expect(akteurPerson("wilfried_r@yahoo.fr")).toBe("wilfried_r@yahoo.fr");
    expect(akteurPerson("Alex Nguefack")).toBe("Alex Nguefack");
    expect(akteurPerson("  Anna  ")).toBe("Anna");
  });

  it("③ un objet ne devient JAMAIS « [object Object] » — on y cherche la personne", () => {
    expect(akteurPerson({ name: "Anna", rolle: "material" })).toBe("Anna");
    expect(akteurPerson({ email: "a@b.de" })).toBe("a@b.de");
    expect(akteurPerson({})).toBeNull();
    expect(String(akteurPerson({ name: "" }))).not.toContain("[object");
  });

  it("④ le rôle passé en auteur REJOINT sa vraie colonne au lieu de la case QUI", async () => {
    setVerlaufAkteur(null);                       // aucune session : le pire cas
    await logEreignis({ domaene: "unterkunft", aktion: "geloescht", akteur: "Administrator" });
    const e = (await verlaufListe("unterkunft"))[0];
    expect(e.akteur, "le rôle occupe encore la case de la personne").toBe("System");
    expect(e.rolle, "…et il n'a pas rejoint sa colonne").toBe("Administrator");
  });

  it("⑤ avec une session, c'est la PERSONNE qui est écrite — le rôle ne l'écrase plus", async () => {
    // 05.11.2026 · AUD-E1 : une ADRESSE n'est jamais l'auteur écrit (eintragBauen → autorAnzeige) ;
    // la personne de la session est donc nommée par son nom de profil, « Wilfried ».
    setVerlaufAkteur({ name: "Wilfried", rolle: "master" });
    await logEreignis({ domaene: "unterkunft", aktion: "angelegt", akteur: "Administrator" });
    const e = (await verlaufListe("unterkunft"))[0];
    expect(e.akteur).toBe("Wilfried");
    expect(e.rolle).toBe("master");
  });

  it("⑥ un sous-système reste nommé — « geo » ou « saat-panel » n'est pas un rôle déguisé", async () => {
    await logEreignis({ domaene: "app", aktion: "test", akteur: "geo" });
    expect((await verlaufListe("app"))[0].akteur).toBe("geo");
  });
});

// ------------------------------------------------------------
//  ÉTAGE 2 — KETTE : le vrai repository, le vrai lecteur, le vrai App.jsx.
// ------------------------------------------------------------
const NETT = (p) => readFileSync(new URL(p, import.meta.url), "utf8")
  .replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
const APP = NETT("../../legacy/App.jsx");

describe("n°159 · KETTE — de l'écran au journal, la personne survit", () => {
  it("⑦ module → journal → lecteur : un acte réel nomme la personne, pas son rôle", async () => {
    setVerlaufAkteur({ name: "Wilfried", rolle: "master" });
    const a = await materialRepository.inventarSpeichern({ rolle: "material", name: "P-Bank-159", kategorie: "sonstiges", bestand: 1 });
    const e = (await verlaufListe()).find((x) => x.ref === a.id);
    expect(e, "l'acte n'a pas tracé").toBeTruthy();
    expect(e.akteur).toBe("Wilfried");
    expect(e.rolle).toBe("master");
    // la case QUI ne contient jamais un libellé de rôle connu
    expect(Object.values(DROLE_LABEL)).not.toContain(e.akteur);
  });

  it("⑧ appelant → module : App.jsx ne passe plus le rôle comme auteur au journal", () => {
    const fautifs = [...APP.matchAll(/logEreignis\(\{[^}]{0,400}?akteur\s*:\s*([^,}]+)/g)]
      .map((m) => m[1].trim())
      .filter((v) => /\bdrole\b|DROLE_LABEL/.test(v));
    expect(fautifs, `App.jsx passe encore un rôle en auteur : ${fautifs.join(" · ")}`).toEqual([]);
  });

  it("⑨ le geste juste de PraesenzKontrolle reste la convention de la maison", () => {
    const pk = NETT("../../modules/durchfuehrung/components/PraesenzKontrolle.jsx");
    expect(pk, "la référence du bon geste a disparu").toMatch(/verlaufAkteur\(\)/);
  });
});
