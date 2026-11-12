// ============================================================
//  SIM5 · KRAFTSTOFF, 3e REGLE — LE TREFFPUNKT SE PROPOSE, JAMAIS NE S'IMPOSE.
//
//  UMGESTELLT AM 01.11. (r363.8, K1-BAU-FUELZIEL). Inhaber, 01.11. 02:03 Paris
//  (Nachricht an den Koordinator K1, Screenshot MA « Neue Anfrage » ; Auftrag
//  K1-BAU-FUELZIEL) : « Quand on fait le anfrage pour le carburant et qu'on
//  choisit une mission qui est dans le wochebplan, le ziel adresse de la
//  mission, c'est le treffpunkt qui est entré dans le Warenplan concernant
//  cette mission. Corrige »
//  Der neuere Wortlaut geht vor : der Treffpunkt DER GEWAEHLTEN SCHICHT, wenn
//  er eine Adresse ist, WIRD die Ziel-Adresse (Bloc ④ unten,
//  `zielBeiSchichtwahl`). NICHT abgeschwaecht : was keine Adresse ist — eine
//  Uhrzeit, ein Name, ein blosser Link —, wird weiterhin NIE eingesetzt
//  (Bloecke ① bis ③ unveraendert, ④ verschaerft sie fuer das Einsetzen).
//  Das Feld bleibt aenderbar ; eine Aenderung des MA bleibt.
//
//  le propriétaire, 22.10 a 23 h 45 : « les adresses des chantier sont pour la plus
//  par les adresse donner dans le treffpunkt... dans le anfrage de carburant
//  ca doit donner la possibilite d ubernehmen le treffpunkt quand il s agit
//  d un chantier » — « ca doit proposer le treffpunkt qui est lier au
//  chantier ».
//
//  MESURE : le mot « Treffpunkt » est ABSENT du module kraftstoff. Il vit
//  ailleurs — la bibliotheque src/lib/treffpunkt.js et le champ `tp` d'une
//  cellule de plan (woche.js leererTag). La maison le connait ; la Tankanfrage
//  ne le connait pas. C'est un LIEN a faire, pas une donnee a creer.
//
//  ET LA MAISON NOMME ELLE-MEME LE PIEGE (App.jsx:373) : « le Treffpunkt est
//  un champ LIBRE — parfois une adresse, parfois… ». dispoImport.js compte
//  CENT QUATRE-VINGT-DIX-NEUF cellules du genre « Treffpunkt: 07:00 ».
//  Proposer le `tp` tel quel remplirait une Tankanfrage avec UNE HEURE.
//
//  D'ou une lecture CONSERVATRICE : elle rend une adresse seulement quand elle
//  en reconnait une, et `null` sinon — et `null` veut dire « rien a proposer »,
//  donc l'ecran n'affiche AUCUN bouton, plutot qu'un bouton qui colle 07:00
//  dans une adresse.
//
//  AUCUNE AUTORITE NEUVE : la PLZ vient de `plzVon` (lib/geo.js), le decoupage
//  du lien de `treffpunktTeile` (lib/treffpunkt.js). Je n'ecris pas un second
//  juge de code postal a cote du leur (n°326).
// ============================================================
import { describe, it, expect } from "vitest";
import { treffpunktAdresse, treffpunktFuerBaustelle, TREFFPUNKT_GRUND,
  treffpunktZiel, zielBeiSchichtwahl, ZIEL_QUELLE } from "../treffpunkt.js";
import { plzVon } from "../../../lib/geo.js";

// Une cellule de plan telle que la maison l'ecrit (woche.js leererTag).
const zelle = (baustelle, tp, d = "2026-11-04") => ({ baustelle, tp, d });

describe("Treffpunkt ① — ce qui n'est PAS une adresse ne se propose pas", () => {
  it("① une HEURE NUE est refusee — les 199 cellules « Treffpunkt: 07:00 »", () => {
    for (const t of ["07:00", "7:00", "07.00", "07:00 Uhr", "6:30 h"]) {
      const r = treffpunktAdresse(t);
      expect(r && r.adresse, `« ${t} » ne doit pas devenir une adresse`).toBeFalsy();
      expect(r && r.grund).toBe(TREFFPUNKT_GRUND.zeit);
    }
  });

  it("② un NOM SEUL est refuse : « Herr Berger » n'est pas un lieu", () => {
    const r = treffpunktAdresse("Herr Berger");
    expect(r && r.adresse).toBeFalsy();
    expect(r && r.grund).toBe(TREFFPUNKT_GRUND.ohneStrasse);
  });

  it("③ un champ vide ne rend RIEN du tout", () => {
    expect(treffpunktAdresse("")).toBe(null);
    expect(treffpunktAdresse(null)).toBe(null);
    expect(treffpunktAdresse("   ")).toBe(null);
  });
});

describe("Treffpunkt ② — ce qui EST une adresse se propose", () => {
  it("④ une adresse avec son code postal, et la PLZ vient de la maison", () => {
    const t = "Bahnhofstr. 12, 67346 Speyer";
    const r = treffpunktAdresse(t);
    expect(r.adresse).toBe(t);
    expect(r.plz).toBe(plzVon(t));   // l'autorite est `plzVon`, pas un motif a moi
    expect(r.plz).toBe("67346");
  });

  it("⑤ une rue avec son numero, sans code postal, suffit", () => {
    const r = treffpunktAdresse("Rheinhafenstr. 4");
    expect(r.adresse).toBe("Rheinhafenstr. 4");
    expect(r.plz).toBe("");
  });

  it("⑥ un LIEN de carte voyage, mais il ne devient pas un texte d'adresse", () => {
    const r = treffpunktAdresse("https://maps.example.com/?q=51.2,6.8");
    expect(r.adresse, "une URL ne se colle pas dans un champ adresse").toBeFalsy();
    expect(r.url).toContain("maps.example.com");
    expect(r.grund).toBe(TREFFPUNKT_GRUND.nurLink);
  });

  it("⑦ texte ET lien : le TEXTE est juge, le lien voyage a cote", () => {
    const r = treffpunktAdresse("Bahnhofstr. 12, 67346 Speyer https://maps.example.com/x");
    expect(r.adresse).toBe("Bahnhofstr. 12, 67346 Speyer");
    expect(r.url).toContain("maps.example.com");
  });
});

describe("Treffpunkt ③ — le Treffpunkt LIE AU CHANTIER", () => {
  const plan = [
    zelle("Speyer Bf", "Bahnhofstr. 12, 67346 Speyer"),
    zelle("Speyer Bf", "Bahnhofstr. 12, 67346 Speyer", "2026-11-05"),
    zelle("Karlsruhe Gbf", "Rheinhafenstr. 4"),
    zelle("Speyer Bf", "07:00", "2026-11-06"),
    zelle("Woerth", ""),
  ];

  it("⑧ il ne lit QUE les cellules de ce chantier", () => {
    const r = treffpunktFuerBaustelle({ baustelle: "Karlsruhe Gbf", eintraege: plan });
    expect(r.adresse).toBe("Rheinhafenstr. 4");
    expect(r.eindeutig).toBe(true);
  });

  it("⑨ une HEURE parmi les cellules ne pollue pas la proposition", () => {
    const r = treffpunktFuerBaustelle({ baustelle: "Speyer Bf", eintraege: plan });
    expect(r.adresse).toBe("Bahnhofstr. 12, 67346 Speyer");
    expect(r.eindeutig).toBe(true);
    expect(r.adresse).not.toContain("07:00");
  });

  it("⑩ DEUX adresses differentes pour un chantier : RIEN n'est impose", () => {
    const deux = [...plan, zelle("Speyer Bf", "Industriestr. 9, 67346 Speyer", "2026-11-07")];
    const r = treffpunktFuerBaustelle({ baustelle: "Speyer Bf", eintraege: deux });
    expect(r.eindeutig).toBe(false);
    expect(r.adresse, "en cas de desaccord, l'ecran DEMANDE au lieu de choisir").toBe(null);
    expect(r.kandidaten.length).toBe(2);
    expect(r.kandidaten).toEqual(expect.arrayContaining(["Bahnhofstr. 12, 67346 Speyer",
      "Industriestr. 9, 67346 Speyer"]));
  });

  it("⑪ un chantier sans aucun Treffpunkt lisible ne rend RIEN", () => {
    expect(treffpunktFuerBaustelle({ baustelle: "Woerth", eintraege: plan })).toBe(null);
    expect(treffpunktFuerBaustelle({ baustelle: "Inconnu", eintraege: plan })).toBe(null);
    expect(treffpunktFuerBaustelle({ baustelle: "", eintraege: plan })).toBe(null);
  });

  it("⑫ et le chantier se reconnait comme la maison reconnait un nom", () => {
    // `gleicherName` : les espaces et la casse ne font pas deux chantiers.
    const r = treffpunktFuerBaustelle({ baustelle: "  speyer bf ", eintraege: plan });
    expect(r && r.adresse).toBe("Bahnhofstr. 12, 67346 Speyer");
  });
});


describe("Treffpunkt ④ — 01.11. : die Adresse der Schicht WIRD das Ziel, die Uhrzeit nie", () => {
  const s = (tp, zielAdresse = "Werkstr. 1, 67346 Speyer") => ({ schichtId: "x", baustelle: "Speyer Bf", tp, zielAdresse });

  it("⑬ eine Adress-Treffpunkt wird ohne Klick Ziel-Adresse", () => {
    const r = zielBeiSchichtwahl({ schicht: s("Bahnhofstr. 12, 67346 Speyer"), entwurf: {} });
    expect(r).toEqual({ zielAdresse: "Bahnhofstr. 12, 67346 Speyer", zielQuelle: ZIEL_QUELLE.treffpunkt });
  });

  it("⑭ JEDE Uhrzeit-Form bleibt draussen — auch mit Etikett, das `treffpunktAdresse` als Text gelten liesse", () => {
    for (const t of ["07:00", "7:00", "07.00", "07:00 Uhr", "6:30 h", "Treffpunkt: 07:00",
      "Treffpunkt 07:00 Uhr", "Montag 19.1.2026 22:00", "Treffpunkt 7 Uhr"]) {
      expect(treffpunktZiel(t), `« ${t} » darf nie Ziel werden`).toBe(null);
      expect(zielBeiSchichtwahl({ schicht: s(t), entwurf: {} }).zielQuelle).toBe(ZIEL_QUELLE.baustelle);
    }
  });

  it("⑮ Name ohne Strasse, leer, blosser Link : nie als TEXT eingesetzt (die URL nie)", () => {
    for (const t of ["Herr Berger", "", "https://maps.example.com/?q=51.2,6.8"])
      expect(zielBeiSchichtwahl({ schicht: s(t), entwurf: {} }).zielQuelle).toBe(ZIEL_QUELLE.baustelle);
  });

  it("⑯ das Feld bleibt beim MA : ein selbst geaendertes Ziel ueberlebt den Schichtwechsel", () => {
    const entwurf = { schichtId: "alt", zielAdresse: "Eigene Str. 3, 67346 Speyer", zielQuelle: ZIEL_QUELLE.manuell };
    expect(zielBeiSchichtwahl({ schicht: s("Bahnhofstr. 12, 67346 Speyer"), entwurf }).zielAdresse)
      .toBe("Eigene Str. 3, 67346 Speyer");
  });
});
