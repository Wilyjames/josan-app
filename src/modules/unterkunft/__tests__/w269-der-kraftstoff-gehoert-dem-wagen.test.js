// ============================================================
//  01.10.2026 — LE CARBURANT APPARTIENT À LA VOITURE, PAS AU PASSAGER.
//  Dernier cas ouvert du §8 du concept Unterkunft et Tankgeld qui coûtait de
//  l'argent : « La Fahrgemeinschaft : carburant par véhicule et trajet,
//  hébergement selon les personnes. »
//
//  CE QUE LE DÉFAUT FAISAIT. Le signal de coût de la clause 269 chiffre le
//  prix d'un jour de route ainsi (tankgeld.js, `tagesKosten`) : d'abord les
//  demandes de Tank que l'homme a lui-même déposées — un fait sur lui —,
//  sinon la distance × la règle de trajet. La seconde branche suppose qu'il
//  CONDUIT. Pour celui qui monte à côté elle est fausse deux fois : il ne
//  paie rien, et le carburant de cette voiture est déjà compté chez son
//  conducteur. Une voiture de quatre hommes faisait donc apparaître la même
//  route QUATRE fois dans les signaux, et trois de ces quatre hommes
//  pouvaient se voir reprocher un coût qui n'était pas le leur. C'est la même
//  famille que le reproche faux du lit d'un autre chantier, corrigé le même
//  jour : un écran qui dit autre chose que la vérité du magasin, sur une
//  décision d'argent.
//
//  CE QUI LE PROUVE DANS LE MAGASIN, ET NON DANS MON OPINION :
//  `kraftstoffKonflikte` (fahrgemeinschaft/logic.js) signale depuis
//  longtemps le cas « covoiturage validé avec N véhicules, mais plus de N
//  demandes de carburant séparées ». La maison sait donc déjà qu'UNE VOITURE
//  PORTE UNE DÉPENSE. Cette correction ne fait qu'appliquer sa propre règle
//  là où le signal de coût ne la lisait pas.
//
//  CE QUI NE CHANGE PAS, et il faut le mesurer aussi :
//    · un covoiturage seulement PROPOSÉ ne compte pas. Tant qu'il n'est pas
//      validé, personne n'est monté dans la voiture de personne ;
//    · ses PROPRES demandes de Tank gardent la priorité. Un fait ne se raye
//      pas au nom d'une règle — et s'il en a déposé en étant passager,
//      `kraftstoffKonflikte` le signale déjà comme un conflit ;
//    · l'hébergement reste PAR PERSONNE : s'il faut un lit, il en faut un
//      pour le passager aussi ;
//    · sans la lecture du magasin des voitures, on ne conclut rien :
//      `gemessen: false`, et le signal se comporte comme avant.
//
//  Aucune donnée personnelle : noms inventés (« … Muster »), chantier
//  « Musterstadt ».
// ============================================================
import { describe, it, expect } from "vitest";
import { rolleAufTagen } from "../../fahrgemeinschaft/logic.js";
import { tagesKosten, planSignal } from "../tankgeld.js";

const FAHRER = "Lena Muster";
const MITFAHRER = "Jonas Muster";
const BS = "Musterstadt Nord";
const TAGE = ["2099-10-01", "2099-10-02", "2099-10-03", "2099-10-04", "2099-10-05"];
const REGELN = { fahrtRegel: "tankgeld", verbrauchL100: 8, preisEurL: 2 };

/** Une Fahrgemeinschaft VALIDÉE d'un jour : un conducteur, un passager. */
const fgTag = (datum, status = "Bestätigt") => ({
  id: "fg-" + datum, datum, baustelle: BS, status, plaetze: 4,
  fahrer: { maId: "ma-f", name: FAHRER },
  mitfahrer: [{ maId: "ma-m", name: MITFAHRER }],
});
const FG = TAGE.map((t) => fgTag(t));

describe("Le rôle dans la voiture, lu à la source du Wochenplan", () => {
  it("le conducteur est conducteur sur ses cinq jours", () => {
    const r = rolleAufTagen({ fahrgemeinschaften: FG, maIdOderName: FAHRER, tage: TAGE, baustelle: BS });
    expect(r.gemessen).toBe(true);
    expect(r.fahrer).toBe(5);
    expect(r.mitfahrer).toBe(0);
    expect(r.nurMitfahrer).toBe(false);
  });

  it("le passager est passager, et JAMAIS conducteur", () => {
    const r = rolleAufTagen({ fahrgemeinschaften: FG, maIdOderName: MITFAHRER, tage: TAGE, baustelle: BS });
    expect(r.mitfahrer).toBe(5);
    expect(r.fahrer).toBe(0);
    expect(r.nurMitfahrer).toBe(true);
  });

  it("un covoiturage seulement PROPOSÉ ne fait de personne un passager", () => {
    const r = rolleAufTagen({ fahrgemeinschaften: [], vorschlaege: FG.map((f) => ({ ...f, status: "Vorschlag" })),
      maIdOderName: MITFAHRER, tage: TAGE, baustelle: BS });
    expect(r.gemessen).toBe(true);
    expect(r.mitfahrer).toBe(0);
    expect(r.nurMitfahrer).toBe(false);
    expect(r.ohne).toBe(5);
  });

  it("un covoiturage NON VALIDÉ dans la liste des validées ne compte pas non plus", () => {
    const r = rolleAufTagen({ fahrgemeinschaften: FG.map((f) => ({ ...f, status: "Abgelehnt" })),
      maIdOderName: MITFAHRER, tage: TAGE, baustelle: BS });
    expect(r.nurMitfahrer).toBe(false);
    expect(r.ohne).toBe(5);
  });

  it("un jour sans voiture reste un jour sans voiture, et il se compte", () => {
    const r = rolleAufTagen({ fahrgemeinschaften: [fgTag(TAGE[0])], maIdOderName: MITFAHRER, tage: TAGE, baustelle: BS });
    expect(r.mitfahrer).toBe(1);
    expect(r.ohne).toBe(4);
    // Passager un jour sur cinq : son carburant des quatre autres jours EST
    // le sien. `nurMitfahrer` ne dit pas « il a covoituré une fois ».
    expect(r.nurMitfahrer).toBe(true);
  });

  it("MAGASIN NON LU : on ne conclut rien — gemessen false, et null n'est pas []", () => {
    const r = rolleAufTagen({ fahrgemeinschaften: null, maIdOderName: MITFAHRER, tage: TAGE });
    expect(r.gemessen).toBe(false);
    expect(r.nurMitfahrer).toBe(false);
    const vide = rolleAufTagen({ fahrgemeinschaften: [], maIdOderName: MITFAHRER, tage: TAGE });
    expect(vide.gemessen).toBe(true);
    expect(vide.ohne).toBe(5);
  });

  it("une autre Baustelle le même jour ne le fait pas monter dans cette voiture", () => {
    const r = rolleAufTagen({ fahrgemeinschaften: FG, maIdOderName: MITFAHRER, tage: TAGE,
      baustelle: "Musterstadt Süd" });
    expect(r.mitfahrer).toBe(0);
    expect(r.ohne).toBe(5);
  });
});

describe("Le coût d'un jour de route n'est plus celui d'une voiture qu'il ne paie pas", () => {
  it("sans covoiturage : la distance × la règle chiffre bien sa route", () => {
    const k = tagesKosten({ kmEinfach: 250, regeln: REGELN });
    expect(k.quelle).toBe("regel");
    expect(k.proTag).toBeGreaterThan(0);
  });

  it("PASSAGER : la branche « distance × règle » est FERMÉE, et elle dit pourquoi", () => {
    const k = tagesKosten({ kmEinfach: 250, regeln: REGELN, nurMitfahrer: true });
    expect(k.proTag).toBe(null);
    expect(k.quelle).toBe("mitfahrer");
    expect(k.formel).toMatch(/Kraftstoff gehört zur Fahrt des Fahrers/);
  });

  it("mais SES PROPRES demandes de Tank gardent la priorité : un fait ne se raye pas", () => {
    const k = tagesKosten({ verlaufProTag: 87.5, kmEinfach: 250, regeln: REGELN, nurMitfahrer: true });
    expect(k.proTag).toBe(87.5);
    expect(k.quelle).toBe("tank");
  });
});

describe("Le signal ne reproche plus à un passager un coût qui n'est pas le sien", () => {
  // Cinq jours, 250 km : au-dessus des deux seuils de la clause 273 si la
  // route est la sienne.
  const SANS_FG = tagesKosten({ kmEinfach: 250, regeln: REGELN });
  const EN_PASSAGER = tagesKosten({ kmEinfach: 250, regeln: REGELN, nurMitfahrer: true });

  it("conducteur : la famille Coût parle, avec son montant", () => {
    const s = planSignal({ proTag: SANS_FG.proTag, planTage: 5, kostenQuelle: SANS_FG.quelle, regeln: REGELN });
    expect(s.aktiv).toBe(true);
    expect(s.familien).toContain("kosten");
    expect(s.gruende.join(" · ")).toMatch(/täglich pendeln/);
  });

  it("passager : la famille Coût SE TAIT — aucun montant ne lui est imputé", () => {
    const s = planSignal({ proTag: EN_PASSAGER.proTag, planTage: 5, kostenQuelle: EN_PASSAGER.quelle, regeln: REGELN });
    expect(s.familien).not.toContain("kosten");
    expect(s.gruende.join(" · ")).not.toMatch(/täglich pendeln ≈/);
  });

  it("et son silence S'EXPLIQUE, au lieu de se lire « rien à signaler »", () => {
    const s = planSignal({ proTag: EN_PASSAGER.proTag, planTage: 5, kostenQuelle: EN_PASSAGER.quelle, regeln: REGELN });
    expect(s.mitfahrer).toBe(true);
    expect(s.gruende.join(" · ")).toMatch(/Mitfahrer/);
    expect(s.gruende.join(" · ")).toMatch(/kein eigener Fahrtpreis/);
  });

  it("le mot juste pour le repos : il ne CONDUIT pas, et la phrase ne le dit plus", () => {
    // LA QUESTION QUE CE CAS LAISSAIT OUVERTE EST TRANCHÉE (décision 47, le
    // 01.10 au soir) : le repos d'un passager se déclenche à un seuil DOUBLE
    // de celui du conducteur. Donc plus à cinq jours — à dix. Le mot juste,
    // qui est l'objet de ce cas, ne change pas d'un signe.
    const s = planSignal({ proTag: EN_PASSAGER.proTag, planTage: 10, kostenQuelle: EN_PASSAGER.quelle, regeln: REGELN });
    expect(s.familien).toContain("ruhe");
    expect(s.ruheSchwelle).toBe(10);
    const ligne = s.gruende.find((g) => /Tage in Folge/.test(g));
    expect(ligne).toMatch(/als Mitfahrer/);
    expect(ligne).toMatch(/er fährt nicht selbst/);
    // Et à CINQ jours il ne dit plus rien : c'est là que la décision 47 se voit.
    const fuenf = planSignal({ proTag: EN_PASSAGER.proTag, planTage: 5,
      kostenQuelle: EN_PASSAGER.quelle, regeln: REGELN });
    expect(fuenf.familien).not.toContain("ruhe");
  });

  it("conducteur sur cinq jours : la phrase du repos parle bien de conduire", () => {
    const s = planSignal({ proTag: SANS_FG.proTag, planTage: 5, kostenQuelle: SANS_FG.quelle, regeln: REGELN });
    const ligne = s.gruende.find((g) => /Tage in Folge/.test(g));
    expect(ligne).not.toMatch(/als Mitfahrer/);
  });

  it("un lit ICI éteint tout, passager ou non : il n'a rien à comparer", () => {
    const s = planSignal({ proTag: EN_PASSAGER.proTag, planTage: 5, kostenQuelle: EN_PASSAGER.quelle,
      unterkunftVorhanden: { id: "u", name: "Haus Muster" }, regeln: REGELN });
    expect(s.aktiv).toBe(false);
  });
});

// ============================================================
//  LES TROIS APPELANTS, ÉPINGLÉS PAR LEUR SOURCE. Même raison que pour le
//  lit d'un autre chantier : le défaut vivait dans les écrans, pas dans le
//  calcul. Une correction qui ne garde que la couche pure se défait au
//  premier écran qui oublie de passer le rôle.
// ============================================================
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
const lis = (rel) => readFileSync(fileURLToPath(new URL(rel, import.meta.url)), "utf8");

describe("Les écrans passent le rôle, et le lisent à la bonne source", () => {
  it("l'onglet Entscheidung ferme la branche pour un passager", () => {
    // WORTLAUT 322 — le calcul du signal a quitté l'écran pour `pruefung.js`,
    // parce que le veilleur d'arrière-plan doit faire tourner LE MÊME. Le fait
    // vérifié ici n'a pas bougé d'un signe ; il se vérifie maintenant en deux
    // endroits, et les DEUX comptent :
    //   · la fermeture de la branche, là où elle est écrite ;
    //   · et le fait que l'écran appelle bien cette fonction — sans quoi la
    //     correction « ne garde que la couche pure » que ce banc dénonce dans
    //     son en-tête serait exactement ce qui se passerait.
    const calcul = lis("../pruefung.js");
    expect(calcul).toMatch(/const nurMitfahrer = !!\(f\.fgRolle && f\.fgRolle\.gemessen && f\.fgRolle\.nurMitfahrer\)/);
    expect(calcul).toMatch(/tagesKosten\(\{ verlaufProTag: f\.tankProTag, kmEinfach: f\.routeKm,\s*regeln, nurMitfahrer \}\)/);
    expect(calcul).toMatch(/kostenQuelle: kosten\.quelle/);
    const ecran = lis("../components/UnterkunftEntscheidung.jsx");
    expect(ecran, "l'écran doit appeler le calcul partagé, pas en garder une copie")
      .toMatch(/signalFuerFall\(\{ fall: f, regeln \}\)/);
    expect(ecran, "et il ne doit plus recalculer le signal lui-même")
      .not.toMatch(/planSignal\(\{/);
  });

  it("UnterkunftBereich lit les Fahrgemeinschaften VALIDÉES, pas l'autre magasin", () => {
    // WORTLAUT 322 — la Prüfung a quitté le rendu pour `pruefung.js` (elle
    // doit tourner SANS que personne ouvre l'écran). Le fait vérifié ici n'a
    // pas changé ; seul le fichier qui le porte a changé.
    // CE CAS REGARDE DEUX FICHIERS, et c'est juste : le dépôt est LU par
    // l'écran (c'est lui qui interroge), et le rôle est CALCULÉ par la
    // Prüfung (c'est elle qui juge). Les mettre tous les deux sur le même
    // fichier ferait passer l'un des deux faits à la trappe.
    const ecran = lis("../components/UnterkunftBereich.jsx");
    const src = lis("../pruefung.js");
    expect(ecran).toMatch(/fahrgemeinschaftenRepository/);
    expect(src).toMatch(/fgRolle: rolleAufTagen\(\{ fahrgemeinschaften, vorschlaege: fgVorschlaege/);
    // Le magasin des Fahrten (`state:fahrgemeinschaft`) donnerait un SECOND
    // avis sur « qui conduit » : il ne doit entrer dans NI l'un NI l'autre.
    expect(ecran).not.toMatch(/fahrgemeinschaftRepository[^e]/);
    expect(src).not.toMatch(/fahrgemeinschaftRepository[^e]/);
  });

  it("le repère ⛽ du Wochenplan le passe aussi, et refuse de conclure sans lecture", () => {
    const src = lis("../../../legacy/App.jsx");
    expect(src).toMatch(/const rolle=rolleAufTagen\(\{fahrgemeinschaften:fgQ\.isSuccess\?fgListe:null/);
    expect(src).toMatch(/nurMitfahrer:rolle\.gemessen&&rolle\.nurMitfahrer/);
  });
});
