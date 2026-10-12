// ============================================================
//  n°481 — UN ÉQUIPAGE « PROBLEM » RETIRAIT LA PAROLE AUX DEUX AUTRES.
//
//  Trouvé le 12.10.2026 en contrôlant l'héritage du lot K8 (constat VT2609
//  n°23, jugé « partiel » : la cloche qui nomme celui qui se décommande a bien
//  été ajoutée le 11.09 par `mitfahrtAbsagen`, mais les deux boutons, eux,
//  n'ont pas changé).
//
//  CE QUI SE PASSAIT. « ✓ Ich komme » et « ↩ Doch nicht mitfahren » ne se
//  montaient que pour `f.status === "Bestätigt"`. Dès qu'UN passager se
//  décommandait, la pièce passait en « Problem » — et le conducteur et l'AUTRE
//  passager perdaient du même coup le droit de dire qu'ils viennent, ou de
//  reprendre leur engagement. Le refus d'un homme retirait la parole aux deux
//  autres, alors que ce sont justement eux que la Planung doit entendre pour
//  savoir si la voiture part.
//
//  CE BANC MESURE D'ABORD LA PORTE, parce que c'est ce qui autorise le
//  correctif : ni `empfangBestaetigen` ni `empfangZurueckziehen` n'ont jamais
//  regardé le statut (elles gardent le mois clos et l'existence de la pièce).
//  Le bouton ne promet donc aucune écriture qui serait refusée — c'était
//  l'écran, et lui seul, qui fermait la porte.
//
//  ET LA CARTE NOMME ENFIN CELUI QUI S'EST DÉCOMMANDÉ, avec son motif : la
//  pastille rouge « Problem » disait qu'il se passait quelque chose sans dire
//  quoi, et c'est la moitié du constat qui restait ouverte. Les deux noms
//  viennent des portes qui les ont écrits (`absagen`, `empfangZurueckgezogen`).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { MEM, setDemo } from "../lib/storage.js";
import { fahrgemeinschaftenRepository, FAHRGN_KEY } from "../modules/fahrgemeinschaft/repository.js";
import { sSet } from "../lib/storage.js";
import { tt, setActiveLang } from "../i18n.js";

const RACINE = join(import.meta.dirname, "..", "..");
const APP = readFileSync(join(RACINE, "src/legacy/App.jsx"), "utf8");
/** Le panneau « MEINE FAHRGEMEINSCHAFT » du profil Mitarbeiter, seul. */
const PANNEAU = (() => {
  const i = APP.indexOf("function MaFahrgemeinschaftPanel(");
  expect(i, "le panneau est encore là").toBeGreaterThan(0);
  return APP.slice(i, APP.indexOf("function MaFahrzeugPanel(", i));
})();

const FG = { id: "fg-n481", datum: "2026-12-02", baustelle: "VT2609-B06", status: "Problem",
  plaetze: 4, fahrer: { maId: "m01", name: "Anna Bauer" },
  mitfahrer: [{ maId: "m02", name: "Bernd Klein" }, { maId: "m03", name: "Cem Yilmaz" }],
  absagen: { m03: { ts: "2026-12-01T18:00:00.000Z", grund: "Kind krank", name: "Cem Yilmaz" } },
  empfangen: {} };

describe("n°481 · « Problem » ne retire pas la parole au reste de l'équipage", () => {
  beforeEach(async () => {
    setDemo(false); for (const k of Object.keys(MEM)) delete MEM[k];
    await sSet(FAHRGN_KEY, { fahrgemeinschaften: [FG] });
  });

  it("① la PORTE accepte « Ich komme » sur un équipage en Problem — elle l'a toujours accepté", async () => {
    const neu = await fahrgemeinschaftenRepository.empfangBestaetigen(FG.id,
      { maId: "m02", name: "Bernd Klein" }, "Bernd Klein");
    expect(neu.empfangen.m02, "l'engagement est écrit").toBeTruthy();
    expect(neu.status, "et le statut de l'équipage ne bouge pas").toBe("Problem");
  });

  it("② et elle accepte la reprise de l'engagement, avec son motif obligatoire", async () => {
    await fahrgemeinschaftenRepository.empfangBestaetigen(FG.id, { maId: "m02", name: "Bernd Klein" }, "Bernd Klein");
    await expect(fahrgemeinschaftenRepository.empfangZurueckziehen(FG.id,
      { maId: "m02", name: "Bernd Klein" }, "", "Bernd Klein"), "jamais muette").rejects.toThrow(/Grund/);
    const neu = await fahrgemeinschaftenRepository.empfangZurueckziehen(FG.id,
      { maId: "m02", name: "Bernd Klein" }, "Zug verpasst", "Bernd Klein");
    expect(neu.empfangen.m02).toBeUndefined();
    expect(neu.empfangZurueckgezogen.m02.grund).toBe("Zug verpasst");
    expect(neu.status).toBe("Problem");
  });

  it("③ L'ÉCRAN ne ferme plus la porte : les deux boutons vivent aussi en Problem", () => {
    expect(PANNEAU).toContain('const lebt=f.status==="Bestätigt"||f.status==="Problem";');
    expect(PANNEAU, "« Ich komme »").toContain('{!(f.empfangen||{})[me?.id||clean(name)]&&lebt&&');
    expect(PANNEAU, "« Doch nicht mitfahren »").toContain('{!!(f.empfangen||{})[me?.id||clean(name)]&&lebt&&');
    expect(PANNEAU, "l'ancienne condition de statut est partie")
      .not.toContain('(f.empfangen||{})[me?.id||clean(name)]&&f.status==="Bestätigt"&&');
  });

  it("④ la carte NOMME celui qui s'est décommandé, et son motif, des deux portes", () => {
    expect(PANNEAU).toContain("Object.values(f.absagen||{})");
    expect(PANNEAU).toContain("Object.values(f.empfangZurueckgezogen||{})");
    const i = PANNEAU.indexOf('data-anker="ma-fg-abgesprungen"');
    expect(i, "la rangée est rendue").toBeGreaterThan(0);
    const bloc = PANNEAU.slice(PANNEAU.lastIndexOf("{!!abgesprungen.length", i), PANNEAU.indexOf("</div>}", i));
    expect(bloc, "le nom").toContain("x.name");
    expect(bloc, "et le motif entre parenthèses").toContain("x.grund");
    expect(bloc, "et ce que l'homme doit en conclure")
      .toContain('tt("Die Einsatzleitung organisiert neu; deine Zusage gilt weiter.")');
  });

  it("⑤ les deux phrases neuves existent dans les six langues", () => {
    for (const langue of ["de", "fr", "en", "tr", "pl", "ro"]) {
      setActiveLang(langue);
      for (const cle of ["Abgesagt", "Die Einsatzleitung organisiert neu; deine Zusage gilt weiter."]) {
        const mot = tt(cle);
        expect(mot, `${cle} en ${langue}`).toBeTruthy();
        if (langue !== "de") expect(mot, `${cle} en ${langue}`).not.toBe(cle);
      }
    }
    setActiveLang("de");
  });
});
