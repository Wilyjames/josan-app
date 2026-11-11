// ============================================================
//  BUGS-947 / L14 — LES MEDIUM DES ECRANS.
//
//  S093-7 — le bouton « Wirksamkeit prüfen » exigeait `!n.wirksamkeit`, et
//    aucun geste de cet ecran ne remet ce champ a zero : une fois la
//    verification concluant NON, le dossier ne pouvait plus etre verifie
//    depuis cet ecran, et la cloture refusait pour toujours.
//  S094-1 — l option de « Erklärung anfordern » portait `m.name || m.id` et le
//    find rapprochait sur cette valeur : deux salaries homonymes faisaient
//    toujours partir la question au PREMIER des deux.
//  S182-3 — la pastille de la carte des obligations ne regardait que les
//    lignes BLOQUANTES et les inconnues : une ligne FEHLT non bloquante
//    laissait un « gedeckt » vert au-dessus d un detail rouge.
//  S093-1 — le formulaire de la Gleissicherung etait keye par
//    `${aNummer}:${mappe.version}` : tout autre enregistrement le remontait et
//    jetait la saisie en cours.
//
//  UN BANC N EST PAS UN NAVIGATEUR : on mesure le MARQUAGE rendu, pas le pixel.
//  MONDE INVENTE : « Musterstadt Hbf », « Theo Muster », « Gerda Muster ».
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { _resetDemo } from "../../../modules/notifications/repository.js";
import {
  nichtkonformitaetenRepository as REGISTER, NK_QK,
} from "../../../lib/audit/nichtkonformitaeten.js";
import NkRegister from "../../../modules/audit/components/NkRegister.jsx";
import PflichtenDeckung from "../../../modules/pflichten/components/PflichtenDeckung.jsx";

const ZIEL = { art: "akte", id: "AKTE-2026-0042", bezeichnung: "Musterstadt Hbf" };
const T = (h) => `2026-10-0${h}T08:00:00.000Z`;

const rendre = (Comp, props, qd) => {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  if (qd) for (const [k, v] of qd) qc.setQueryData(k, v);
  return renderToStaticMarkup(createElement(
    QueryClientProvider, { client: qc }, createElement(Comp, props)));
};

const erfassen = () => REGISTER.erfassen({
  herkunft: "kontrolle", herkunftRef: "KON-1", ziel: ZIEL,
  titel: "GSM-R-Gerat fehlte bei der Kontrolle", jetzt: T(1),
});

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  _resetDemo();
  setVerlaufAkteur({ name: "Gerda Muster", drole: "chefin" });
});
afterEach(() => { setVerlaufAkteur(null); setDemo(false); });

// ------------------------------------------------------------
describe("S093-7 — apres un « NON », le bouton de verification revient", () => {
  /** Un dossier dont la verification a conclu NON, tel que la liste le rend. */
  async function nichtWirksam() {
    const { nichtkonformitaet: n } = await erfassen();
    const m = await REGISTER.massnahmeHinzufuegen({ id: n.id, text: "Erster Versuch",
      verantwortlich: "Theo Muster", frist: "2026-10-10", jetzt: T(2) });
    await REGISTER.korrekturMelden({ id: n.id, massnahmeId: m.massnahme.id, jetzt: T(3) });
    await REGISTER.wirksamkeitPruefen({ id: n.id, wirksam: false, nachweis: "Foto", jetzt: T(4) });
    return REGISTER.liste();
  }

  it("le geste est OUVERT quand le verdict n'est pas « wirksam »", async () => {
    const liste = await nichtWirksam();
    const html = rendre(NkRegister, { drole: "qm", offenId: liste[0].id }, [[NK_QK, liste]]);
    expect(html, "le bouton de verification est a l ecran")
      .toContain('data-anker="nk.geste.wirksamkeit"');
  });

  it("une efficacite CONFIRMEE le ferme — ce n'est plus la question", async () => {
    const { nichtkonformitaet: n } = await erfassen();
    const m = await REGISTER.massnahmeHinzufuegen({ id: n.id, text: "x",
      verantwortlich: "Theo Muster", frist: "2026-10-10", jetzt: T(2) });
    await REGISTER.korrekturMelden({ id: n.id, massnahmeId: m.massnahme.id, jetzt: T(3) });
    await REGISTER.wirksamkeitPruefen({ id: n.id, wirksam: true, nachweis: "Foto", jetzt: T(4) });
    const liste = await REGISTER.liste();
    const html = rendre(NkRegister, { drole: "qm", offenId: liste[0].id }, [[NK_QK, liste]]);
    expect(html).not.toContain('data-anker="nk.geste.wirksamkeit"');
  });

  it("la source nomme la condition par le VERDICT, non par la presence du champ", () => {
    const src = readFileSync(new URL("../../../modules/audit/components/NkRegister.jsx",
      import.meta.url), "utf8");
    const bloc = src.slice(src.indexOf("nk.geste.wirksamkeit") - 400,
      src.indexOf("nk.geste.wirksamkeit"));
    expect(bloc, "une porte qui ne regarde que la presence du champ se referme a vie")
      .toMatch(/n\.wirksamkeit\.wirksam !== true/);
  });
});

// ------------------------------------------------------------
describe("S094-1 — deux homonymes ne se confondent plus", () => {
  const HOMONYMES = [
    { id: "MA-1", name: "Theo Muster" },
    { id: "MA-2", name: "Theo Muster" },
  ];

  it("chaque option porte son IDENTIFIANT, non le nom partage", async () => {
    const { nichtkonformitaet: n } = await erfassen();
    const liste = await REGISTER.liste();
    const html = rendre(NkRegister, { drole: "qm", offenId: n.id, mitarbeiter: HOMONYMES },
      [[NK_QK, liste]]);
    const panel = html.slice(html.indexOf("nk.panel.erklaerung-person"));
    if (panel) {
      expect(html).not.toMatch(/<option value="Theo Muster"/);
    }
    // La source porte la regle, que le panneau soit ouvert ou non a ce rendu.
    const src = readFileSync(new URL("../../../modules/audit/components/NkRegister.jsx",
      import.meta.url), "utf8");
    expect(src, "l option porte l identifiant").toMatch(/<option key=\{m\.id\} value=\{m\.id\}>/);
    expect(src, "et le rapprochement se fait par l identifiant")
      .toMatch(/find\(\(m\) => m && m\.id === verantwortlich\)/);
    expect(src, "plus aucune option ne porte le nom comme valeur")
      .not.toMatch(/value=\{m\.name \|\| m\.id\}/);
  });
});

// ------------------------------------------------------------
describe("S182-3 — une ligne non couverte ne laisse plus un vert au-dessus", () => {
  const PERSON = { art: "person", id: "ma-1", name: "Theo Muster" };
  const JETZT = new Date("2026-10-01T08:00:00Z");
  // Un type OBLIGATOIRE dont aucune piece n existe : l obligation se lit
  // « fehlt » et elle n est PAS bloquante (`blockierend: false`) — donc ni
  // `score.blockierend.anzahl` ni `score.unbekannt` ne la voyaient.
  const TYP = { id: "typ-1", name: "G25-Untersuchung Beispiel", kategorie: "medizinisch", pflicht: true };

  const peindre = (quellen, nachweise) => renderToStaticMarkup(createElement(
    PflichtenDeckung, { objekt: PERSON, jetzt: JETZT, quellen, nachweiseFuer: () => nachweise }));

  const pastille = (html) => {
    const i = html.indexOf('data-anker="pflichten.kopf"');
    return html.slice(i, i + 500);
  };

  // 11.11.2026 (revue pflichten, 046-5) : 0 obligation couverte sur 1 n'est pas
  // « teilweise » — la pastille dit le pire résultat non couvert, ici « Nachweis
  // fehlt » en rouge, comme la ligne. Aussi strict qu'avant : jamais de vert.
  it("FEHLT non bloquant : la pastille ne reste pas verte, elle dit « Nachweis fehlt » (0 couverte n'est pas « teilweise »)", () => {
    const chip = pastille(peindre({ dokumentTypen: [TYP], maDokumente: [], funktionen: [] }, []));
    expect(chip, "plus de vert au-dessus d une ligne rouge").not.toMatch(/kf-chip gruen/);
    expect(chip).toMatch(/kf-chip rot/);
    expect(chip).toContain("Nachweis fehlt");
    expect(chip).not.toContain("teilweise gedeckt");
  });

  it("le detail, lui, disait deja rouge — les deux etages s'accordent enfin", () => {
    const html = peindre({ dokumentTypen: [TYP], maDokumente: [], funktionen: [] }, []);
    expect(html, "la ligne est rouge dans le detail").toContain("kf-item rot");
    expect(pastille(html), "et le haut ne dit plus le contraire").not.toMatch(/kf-chip gruen/);
  });

  it("tout couvert : le vert reste le vert", () => {
    const chip = pastille(peindre({
      dokumentTypen: [TYP],
      maDokumente: [{ id: "d1", typId: TYP.id, ablaufAm: "2027-06-30",
        pruefung: { status: "geprueft" } }],
      funktionen: [],
    }, [{ id: "d1", typId: TYP.id, gueltigBis: "2027-06-30", pruefung: "geprueft" }]));
    expect(chip).toMatch(/kf-chip gruen/);
    expect(chip).toContain("gedeckt");
  });

  it("rien de mesure : le bleu « nicht gemessen » ne bouge pas", () => {
    const chip = pastille(renderToStaticMarkup(createElement(
      PflichtenDeckung, { objekt: PERSON, jetzt: JETZT })));
    expect(chip).toContain("nicht gemessen");
    expect(chip).not.toMatch(/kf-chip orange/);
  });
});

// ------------------------------------------------------------
describe("S093-1 — la saisie de la Gleissicherung survit a l'enregistrement d'a cote", () => {
  const src = () => readFileSync(new URL("../../../modules/audit/components/AuditMappe.jsx",
    import.meta.url), "utf8");

  it("la clef du formulaire ne porte plus la version de la mappe", () => {
    expect(src(), "une clef qui change remonte le composant et jette la saisie")
      .not.toMatch(/<GleisFormular key=\{`\$\{k\.aNummer\}:\$\{mappe\.version\}`\}/);
    expect(src()).toMatch(/<GleisFormular key=\{k\.aNummer\}/);
  });

  it("le formulaire ne reprend le magasin que s'il n'a pas ete touche", () => {
    const s = src();
    expect(s, "la garde existe").toMatch(/if \(!beruehrt\)/);
    expect(s, "et le premier geste la pose").toMatch(/setBeruehrt\(true\)/);
    expect(s, "et l envoi la leve").toMatch(/setBeruehrt\(false\)/);
  });
});
