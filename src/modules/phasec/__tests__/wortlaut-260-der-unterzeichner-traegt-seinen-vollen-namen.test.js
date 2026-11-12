// ============================================================
//  Wortlaut 260 (30.09.2026) — LE SIGNATAIRE DE LA DISPO PORTE SON NOM COMPLET.
//
//  LE FAIT, mesuré par la fenêtre voisine sur 65f81646 : la personne qui signe
//  dans l'hôte de la Dispo était `akteurPerson(verlaufAkteur())`, et App.jsx
//  déclare cet acteur avec `dispoVorname(...)` — le PRÉNOM seul, fait pour
//  « Guten Morgen ». La zone Einsatzleitung aurait imprimé « Egon ·
//  30.09.2026 », ce qui ne nomme personne.
//
//  LA SORTIE (option a, convenue entre les deux fenêtres) : App.jsx passe à
//  PhaseCTor un `unterzeichner = { name, maId, drole }` bâti sur le NOM du
//  profil Dispo (`unterzeichnerName`, roles.js), sinon l'e-mail du compte,
//  avec le Mitarbeiter rattaché au compte ; PhaseCSchirme le préfère et garde
//  la personne de session en repli. Un rôle ne signe jamais, un tiret non plus.
//
//  CHANGEMENT DE RÈGLE — 06.11.2026, le propriétaire (via la coordination du LAUF 4) :
//  « nom tiré de l'e-mail ». Il REMPLACE le Wortlaut 260 du 30.09 (« le nom
//  complet, sinon son e-mail »). Désormais : nom du profil → nom tiré de
//  l'e-mail (nameAusEmail) → rien. Ce qui ne change pas : une signature ne
//  montre jamais une adresse, jamais un rôle, jamais un tiret.
//
//  Ce banc lit la source des deux hôtes (le montage d'App.jsx n'est monté par
//  aucun banc) et joue `unterzeichnerName` sur des profils inventés.
// ============================================================
import { describe, it, expect } from "vitest";
import process from "node:process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { unterzeichnerName, dispoName, dispoVorname } from "../../../lib/roles.js";

const lis = (p) => readFileSync(resolve(process.cwd(), p), "utf8");

describe("Wortlaut 260 · le nom complet du profil Dispo", () => {
  it("unterzeichnerName rend le nom ENTIER du profil, sinon le nom tiré de l'e-mail (règle du 06.11.2026), sinon rien — jamais une adresse, un rôle ni un tiret", () => {
    const profile = { "egon.muster@beispiel.test": { name: " Egon Muster " } };
    expect(unterzeichnerName("Egon.Muster@beispiel.test", profile)).toBe("Egon Muster");
    expect(dispoVorname("egon.muster@beispiel.test", profile), "le prénom du Verlauf, inchangé").toBe("Egon");
    expect(unterzeichnerName("niemand@beispiel.test", profile)).toBe("Niemand");   // 06.11.2026 (le propriétaire) : le nom tiré de l'e-mail, plus l'adresse
    expect(unterzeichnerName("verwaltung@beispiel.test", {})).toBe("");                 // une adresse de fonction ne signe pas : pas de rôle
    expect(unterzeichnerName("p.nom@beispiel.test", { "p.nom@beispiel.test": { name: "p.nom@beispiel.test" } })).toBe("P. Nom");
    expect(unterzeichnerName("", profile)).toBe("");
    expect(unterzeichnerName(null, null)).toBe("");
    // `dispoName` (l'annuaire) rend un libellé de rôle ou « Kollege » (06.11.2026,
    // avant « — ») quand il ne sait pas : c'est pourquoi la signature ne passe PAS par lui.
    expect(dispoName("", null)).toBe("Kollege");
  });

  it("App.jsx passe `unterzeichner` à PhaseCTor : le nom complet, le Mitarbeiter du compte, le profil", () => {
    const app = lis("src/legacy/App.jsx");
    const i = app.indexOf("<PhaseCTor ");
    expect(i, "PhaseCTor est monté dans App.jsx").toBeGreaterThan(0);
    const montage = app.slice(i, app.indexOf("/>", i));
    expect(montage).toContain("unterzeichner={{name:unterzeichnerName(props.account?.email,props.dispoProfiles),");
    expect(montage).toContain("maId:props.account?.mitarbeiter_id||null");
    expect(montage).toContain("drole}}");
    // La ligne de l'acteur de session, elle, garde le prénom : le Verlauf ne change pas.
    expect(app).toContain("setVerlaufAkteur({name:dispoVorname(account?.email,dispoProfiles)||dispoName(account?.email,dispoProfiles,null)");
  });

  it("PhaseCSchirme préfère le signataire passé par l'hôte et garde la personne de session en repli", () => {
    const src = lis("src/modules/phasec/PhaseCSchirme.jsx");
    expect(src).toContain("unterzeichner: unterzeichnerVonOben = null");
    const i = src.indexOf("const unterzeichner = unterzeichnerVonOben && clean(unterzeichnerVonOben.name)");
    expect(i).toBeGreaterThan(0);
    const bloc = src.slice(i, src.indexOf("});", i) + 3);
    expect(bloc).toContain("name: clean(unterzeichnerVonOben.name)");
    expect(bloc).toContain("maId: unterzeichnerVonOben.maId || null");
    expect(bloc).toContain(": { name: akteurPerson(verlaufAkteur()) || \"\", maId: null, drole }");
    // PhaseCTor ne filtre pas ses props : ce que l'hôte passe arrive à l'écran.
    expect(lis("src/modules/phasec/PhaseCTor.jsx")).toContain("<PhaseCSchirme {...props} ziel={ziel} />");
  });
});
