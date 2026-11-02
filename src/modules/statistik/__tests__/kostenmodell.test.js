// ============================================================
//  LE MODÈLE DE COÛTS — Wortlaut 25.07 (26) et (27)
//
//  « le kostenzuronung est falsh .. le kfz doit se pauschaliser sur tout les
//    chantier .. les kfz versicherung sont des kostens qui sont paushaliser ..
//    on ne peut pas paushaliser ces kosten .. il doit avoir un panel ou on
//    choisit les kosten et on defini ceux qui sont pauschaliser ou ceux qui
//    sont distribuer un un chantier particulier ( A-nummer , meme nom ) sur
//    une periode precise etc »
//  « il en ai de meme pour les psa kleidung .. on doit pouvoir avoir un
//    inventaire de kosten .. einstellen comment ces kostens wirken .. ensuite
//    on a le vorschlag »
//
//  Ce qui se joue ici, c'est la VÉRITÉ D'UNE MARGE. Un coût mal réparti ne
//  fait rien planter : il rend un chantier rentable sur le papier alors qu'il
//  perd de l'argent. On ne s'en aperçoit qu'à la fin de l'année.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  KOSTEN_WIRKUNG, KOSTENMODELL_STANDARD, WIRKUNG_META, wirkungMeta,
  kostenmodell, wirkungFuer, kostenInventar, zielBaustelleVon, giltInZeitraum,
  kostenVorschlag, effektiveZuordnung, kostenZuordnungListe,
} from "../logic.js";

const kfzVersicherung = { id: "v1", kategorie: "steuern", bezeichnung: "Kfz-Versicherung KL-JS 100", betrag: 1200 };
const psa = { id: "p1", kategorie: "psa_kleidung", bezeichnung: "PSA-Bestellung: Handschuhe ×20", betrag: 180 };
const materialKosten = { id: "m1", kategorie: "material", bezeichnung: "Absperrgitter", betrag: 440, baustelle: "Speyer Bf" };

describe("Le modèle par défaut — ce que la maison tient pour juste", () => {
  it("les véhicules et leurs assurances se pauschalisent sur TOUS les chantiers", () => {
    // C'est le cœur du Wortlaut : « le kfz doit se pauschaliser sur tout les
    // chantier .. les kfz versicherung sont des kostens qui sont paushaliser ».
    expect(KOSTENMODELL_STANDARD.steuern, "assurances & taxes KFZ").toBe("pauschal_tage");
    expect(KOSTENMODELL_STANDARD.leasing, "un véhicule loué sert tout le monde").toBe("pauschal_tage");
    expect(wirkungFuer(kfzVersicherung), "une assurance KFZ se pauschalise").toBe("pauschal_tage");
    const v = kostenVorschlag(kfzVersicherung);
    expect(v.pauschal, "…et le Vorschlag le dit").toBe(true);
    expect(v.baustelle, "…sans viser un chantier").toBeNull();
  });

  it("la PSA et les vêtements se pauschalisent aussi — ils suivent l'homme", () => {
    expect(wirkungFuer(psa)).toBe("pauschal_tage");
    expect(kostenVorschlag(psa).pauschal).toBe(true);
  });

  it("le matériel, lui, appartient au chantier où il part", () => {
    expect(KOSTENMODELL_STANDARD.material).toBe("direkt");
    const v = kostenVorschlag(materialKosten);
    expect(v.pauschal, "un coût matériel n'est pas dilué sur les autres").toBe(false);
    expect(v.baustelle).toBe("Speyer Bf");
  });

  it("chaque règle porte un libellé lisible — le panneau doit pouvoir s'écrire", () => {
    for (const w of KOSTEN_WIRKUNG) {
      expect(WIRKUNG_META[w], `règle ${w} définie`).toBeTruthy();
      expect(WIRKUNG_META[w].label, `règle ${w} nommée`).toBeTruthy();
    }
    expect(wirkungMeta("erfunden").label, "une règle inconnue retombe sur le standard")
      .toBe(WIRKUNG_META.pauschal_tage.label);
  });
});

describe("Régler le modèle — « einstellen comment ces kosten wirken »", () => {
  it("ce qu'on règle change le Vorschlag, et rien d'autre", () => {
    // Le patron décide que la PSA se répartit au chiffre d'affaires.
    const einst = { kostenmodell: { psa_kleidung: "pauschal_umsatz" } };
    const m = kostenmodell(einst);
    expect(m.psa_kleidung, "① la règle réglée s'applique").toBe("pauschal_umsatz");
    expect(m.steuern, "② les autres catégories ne bougent pas").toBe("pauschal_tage");
    expect(wirkungFuer(psa, m)).toBe("pauschal_umsatz");
  });

  it("une règle inventée est ignorée — jamais propagée", () => {
    const m = kostenmodell({ kostenmodell: { steuern: "n'importe quoi" } });
    expect(m.steuern, "on retombe sur le standard").toBe("pauschal_tage");
  });

  it("un réglage absent ne casse rien", () => {
    expect(kostenmodell(null).steuern).toBe("pauschal_tage");
    expect(kostenmodell({}).material).toBe("direkt");
  });

  it("ce qui est écrit SUR une position prime sur le modèle", () => {
    // Sinon régler la catégorie écraserait une décision prise à la main sur un
    // cas précis — et personne ne comprendrait pourquoi son choix a disparu.
    const einst = { kostenmodell: { steuern: "pauschal_tage" } };
    const eigen = { ...kfzVersicherung, wirkung: "direkt", baustelle: "Speyer Bf" };
    expect(wirkungFuer(eigen, kostenmodell(einst)), "la position garde SA règle").toBe("direkt");
    expect(kostenVorschlag(eigen, kostenmodell(einst)).baustelle).toBe("Speyer Bf");
  });

  it("une position qui NOMME son chantier y va — le modèle ne la dilue jamais", () => {
    // Régression trouvée le 25.07 en branchant le modèle : une facture qu'un
    // humain a pris la peine d'affecter à Speyer se retrouvait pauschalisée
    // sur toute la maison parce que sa catégorie était réglée en pauschal.
    // Le plus PRÉCIS gagne : le modèle n'est un défaut que pour les positions
    // qui ne disent rien.
    const einst = { kostenmodell: { psa_kleidung: "pauschal_tage" } };
    const genannt = { id: "k", kategorie: "psa_kleidung", betrag: 90, baustelle: "Speyer Bf" };
    expect(wirkungFuer(genannt, kostenmodell(einst))).toBe("direkt");
    expect(kostenVorschlag(genannt, kostenmodell(einst)).baustelle).toBe("Speyer Bf");
    // …et une position sans catégorie du tout, mais avec un chantier, aussi.
    expect(wirkungFuer({ id: "x", betrag: 120, baustelle: "Speyer Bf" })).toBe("direkt");
    // L'A-Nummer seule suffit à faire d'elle un coût direct.
    expect(wirkungFuer({ id: "y", kategorie: "steuern", zielAnr: "A-2270" })).toBe("direkt");
    // Mais une position muette suit bien le modèle.
    expect(wirkungFuer({ id: "z", kategorie: "psa_kleidung" }, kostenmodell(einst))).toBe("pauschal_tage");
  });

  it("les anciennes positions (verteilungsregel) continuent de marcher", () => {
    // Rétrocompatibilité : rien de ce qui est déjà saisi ne doit changer de sens.
    expect(wirkungFuer({ kategorie: "frei", verteilungsregel: "umsatzanteil" })).toBe("pauschal_umsatz");
    expect(wirkungFuer({ kategorie: "frei", verteilungsregel: "aufteilen" })).toBe("aufteilen");
    expect(wirkungFuer({ kategorie: "frei", verteilungsregel: "direkt", baustelle: "Speyer Bf" })).toBe("direkt");
    // « direkt » sans cible ne veut rien dire : le modèle tranche.
    expect(wirkungFuer({ kategorie: "steuern", verteilungsregel: "direkt" }),
      "un « direkt » vide retombe sur le modèle").toBe("pauschal_tage");
  });
});

describe("L'inventaire des coûts — le panneau du Wortlaut", () => {
  it("il montre chaque catégorie, sa règle, son poids et ce qui lui échappe", () => {
    const positionen = [
      kfzVersicherung, psa, materialKosten,
      { id: "v2", kategorie: "steuern", betrag: 800 },
      { id: "x1", kategorie: "ausbildung", betrag: 300, wirkung: "direkt", baustelle: "Homburg" },
    ];
    const inv = kostenInventar({ positionen, kostenPositionen: positionen });

    const steuern = inv.find((z) => z.kategorie === "steuern");
    expect(steuern.anzahl, "① deux positions").toBe(2);
    expect(steuern.summe, "② 2 000 € au total").toBe(2000);
    expect(steuern.wirkung, "③ pauschalisées").toBe("pauschal_tage");
    expect(steuern.istStandard, "④ et c'est le réglage d'origine").toBe(true);

    const ausb = inv.find((z) => z.kategorie === "ausbildung");
    expect(ausb.eigeneRegel,
      "⑤ on voit combien de positions échappent au modèle — sinon on croit régler pour rien").toBe(1);

    // ⑥ trié par poids : ce qui coûte le plus se règle en premier
    expect(inv[0].kategorie).toBe("steuern");
  });

  it("une catégorie réglée n'est plus « standard », et ça se voit", () => {
    const inv = kostenInventar({
      kostenPositionen: [psa],
      einstellungen: { kostenmodell: { psa_kleidung: "direkt" } },
    });
    const p = inv.find((z) => z.kategorie === "psa_kleidung");
    expect(p.wirkung).toBe("direkt");
    expect(p.istStandard, "l'écart au standard est signalé").toBe(false);
  });

  it("l'inventaire existe même sans un seul coût saisi", () => {
    const inv = kostenInventar({});
    expect(inv.length, "toutes les catégories sont réglables d'avance").toBeGreaterThan(4);
    expect(inv.every((z) => z.anzahl === 0)).toBe(true);
  });
});

describe("« un chantier particulier (A-nummer, meme nom) »", () => {
  const baustellen = [
    { baustelle: "Speyer Bf", anr: "A-2270" },
    { baustelle: "Homburg", anr: "A-2280" },
  ];

  it("l'A-Nummer désigne le chantier, et elle prime sur le nom", () => {
    // L'A-Nr est l'identifiant du client : il ne change pas. Le nom, lui, se
    // retape et se corrige — s'y fier seul, c'est perdre le coût au premier
    // « Speyer Bf. » avec un point.
    expect(zielBaustelleVon({ zielAnr: "A-2270" }, baustellen), "① par A-Nr").toBe("Speyer Bf");
    expect(zielBaustelleVon({ zielAnr: "A-2280", baustelle: "Speyer Bf" }, baustellen),
      "② l'A-Nr gagne contre un nom qui la contredit").toBe("Homburg");
    expect(zielBaustelleVon({ baustelle: "Homburg" }, baustellen), "③ sans A-Nr, le nom").toBe("Homburg");
  });

  it("une A-Nummer introuvable n'est affectée à PERSONNE", () => {
    // Le pire serait de la poser au hasard sur un chantier : le coût
    // apparaîtrait chez quelqu'un qui ne l'a pas engagé.
    expect(zielBaustelleVon({ zielAnr: "A-9999" }, baustellen)).toBeNull();
    const v = kostenVorschlag({ id: "k", kategorie: "material", zielAnr: "A-9999" }, null, baustellen);
    expect(v.offen, "④ ça devient une question posée à l'humain").toBe(true);
    expect(v.label, "…et le label dit laquelle").toContain("A-9999");
  });

  it("« sur une periode precise » : hors de la fenêtre, le coût ne compte pas", () => {
    const kp = { id: "k", kategorie: "material", baustelle: "Speyer Bf", von: "2026-07-01", bis: "2026-07-15" };
    expect(giltInZeitraum(kp, "2026-07-10"), "① dans la fenêtre").toBe(true);
    expect(giltInZeitraum(kp, "2026-07-01"), "② le premier jour compte").toBe(true);
    expect(giltInZeitraum(kp, "2026-07-15"), "③ le dernier aussi").toBe(true);
    expect(giltInZeitraum(kp, "2026-07-16"), "④ le lendemain, non").toBe(false);
    expect(giltInZeitraum(kp, "2026-06-30"), "⑤ la veille non plus").toBe(false);
    expect(giltInZeitraum({ id: "k" }, "2026-07-10"), "⑥ sans fenêtre, toujours valable").toBe(true);
  });
});

describe("« Gemeinkosten » — ce qui ne doit peser sur aucun chantier", () => {
  const gemein = { id: "g1", kategorie: "frei", bezeichnung: "Steuerberater", betrag: 2400, wirkung: "nicht_umlegen" };

  it("un coût réglé « nicht umlegen » ne touche aucune Baustelle", () => {
    const v = kostenVorschlag(gemein);
    expect(v.nichtUmlegen).toBe(true);
    expect(v.pauschal, "il n'est pas non plus pauschalisé — c'est autre chose").toBe(false);
    expect(v.baustelle).toBeNull();
  });

  it("une décision de Zuordnung ne le rattrape pas par mégarde", () => {
    // « bestätigt » sur un Gemeinkosten ne doit pas soudain le répartir.
    const eff = effektiveZuordnung(gemein, { status: "bestaetigt" });
    expect(eff.nichtUmlegen, "il reste hors des chantiers").toBe(true);
    // Mais un humain qui l'affecte EXPLICITEMENT à un chantier a le dernier mot.
    const manuell = effektiveZuordnung(gemein, { status: "manuell", baustelle: "Speyer Bf" });
    expect(manuell.baustelle, "une décision explicite, elle, passe").toBe("Speyer Bf");
    expect(manuell.nichtUmlegen).toBeFalsy();
  });
});

describe("La file du Statistiker reflète le modèle", () => {
  it("changer le modèle change les Vorschläge de la file — sans toucher aux décisions", () => {
    const positionen = [kfzVersicherung, psa];
    const decisions = { p1: { status: "manuell", baustelle: "Speyer Bf" } };

    const avant = kostenZuordnungListe({ kostenPositionen: positionen, decisions });
    const psaAvant = avant.find((z) => z.id === "p1");
    expect(psaAvant.zielBaustelle, "① la décision manuelle tient").toBe("Speyer Bf");

    const apres = kostenZuordnungListe({
      kostenPositionen: positionen, decisions,
      einstellungen: { kostenmodell: { steuern: "pauschal_umsatz" } },
    });
    expect(apres.find((z) => z.id === "v1").wirkung, "② l'assurance suit le nouveau modèle")
      .toBe("pauschal_umsatz");
    expect(apres.find((z) => z.id === "p1").zielBaustelle,
      "③ …et la décision manuelle n'a pas bougé d'un pouce").toBe("Speyer Bf");
  });

  it("chaque ligne porte sa règle en clair — on doit pouvoir la lire, pas la deviner", () => {
    const liste = kostenZuordnungListe({ kostenPositionen: [kfzVersicherung, materialKosten] });
    for (const z of liste) {
      expect(z.wirkung, `${z.id} porte sa règle`).toBeTruthy();
      expect(KOSTEN_WIRKUNG.includes(z.wirkung), `${z.id} : règle connue`).toBe(true);
    }
  });
});
