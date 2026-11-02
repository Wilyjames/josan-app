// ============================================================
//  LAUF 4 · K9 · LA RÉPÉTITION À SEC, SANS NAVIGATEUR (Wortlaut 540, Wortlaut 541).
//
//  Demande de la phase F : prouver que l'exécuteur traverse des JOURS ENTIERS
//  à blanc. Le jeu à blanc réel demande la copie figée, les trente états de
//  session et un Chrome, qui vivent sur le PC ; cette répétition joue les
//  mêmes jours sur la doublure.
//
//  CE BANC GARDE SURTOUT CE QUI REND LA RÉPÉTITION HONNÊTE : la scène est
//  construite depuis le geste, donc elle ne peut pas servir à dire que l'app
//  va bien. Un rouge ici est une faute du Drehbuch ou de l'exécuteur ; un vert
//  ne dit rien de l'app. Et la scène ne doit jamais être construite à partir
//  d'un geste pour masquer un rouge : les deux épreuves ④ et ⑤ tiennent les
//  deux côtés de cette ligne.
// ============================================================
import { describe, it, expect } from "vitest";
import { szenenVonTag, probeTag, BASIS } from "../../../scripts/v10/lauf4/ecran/probe.mjs";
import { liesDrehbuch } from "../../../scripts/v10/lauf4/geste-schema.mjs";

const geste = (extra = {}) => ({
  id: "2026-12-14|einsatzleiter|x|B01", tag: "2026-12-14", uhr: "2026-12-14T06:00", quelle: "v3",
  akteur: { profil: "einsatzleiter", konto: "p-rolle-einsatzleiter" }, tor: null,
  erwartet: { ergebnis: "ok" }, deckt: ["tor:x"], text: "t", lesen: [], rezept: { schirm: "durchfuehrung" }, ...extra,
});

describe("LAUF 4 · K9 · la répétition à sec de l'écran, sans navigateur", () => {
  it("① la scène d'un jour sort du geste : un compte par acteur et par lecteur, son menu, ses ancres", () => {
    const { szenen: s } = szenenVonTag([
      geste({ rezept: { schirm: "durchfuehrung", schritte: [{ klick: "df-knopf" }, { fuelle: "df-feld", wert: "7" }] } }),
      geste({
        id: "2026-12-14|lohn|y|M03", akteur: { profil: "lohn", konto: "p-rolle-lohn" },
        rezept: { schirm: "lohnauto" }, lesen: [{ profil: "lohn", schirm: "lohnauto", anker: "lohn-summe", wert: "1 234" }],
      }),
    ]);
    expect(Object.keys(s).sort()).toEqual(["p-rolle-einsatzleiter", "p-rolle-lohn"]);
    expect(s["p-rolle-einsatzleiter"].menue).toContain("durchfuehrung");
    expect(Object.keys(s["p-rolle-einsatzleiter"].anker).sort()).toEqual(["df-feld", "df-knopf"]);
    expect(s["p-rolle-einsatzleiter"].anker["df-feld"][0].wert).toBe("7");
    // la valeur qu'un lecteur attend est déclarée telle quelle : c'est ce qui
    // rend la lecture tautologique, et c'est assumé (épreuve ⑤)
    expect(s["p-rolle-lohn"].anker["lohn-summe"][0].text).toBe("1 234");
  });

  it("② un onglet du Mitarbeiter porte l'app du Mitarbeiter, et une ancre résolue est déclarée sous ses deux noms", () => {
    const { szenen: s } = szenenVonTag([geste({
      id: "2026-12-14|mitarbeiter|z|M03", akteur: { profil: "mitarbeiter", konto: "p-vt2609-m03" },
      rezept: { schirm: "heute" }, lesen: [{ profil: "mitarbeiter", schirm: "heute", anker: "ma-heute-liste" }],
    })]);
    const m = s["p-vt2609-m03"];
    expect(m.maApp).toBe(true);                        // sinon « l'écran ma/heute n'est pas au menu de ce profil »
    expect(m.menue).toContain("ma/heute");
    // la table du LAUF 3 résout `lage` en `lage.schirm` : les deux sont là
    const { szenen: l } = szenenVonTag([geste({ lesen: [{ profil: "einsatzleiter", schirm: "lage", anker: "lage" }] })]);
    const a = Object.keys(l["p-rolle-einsatzleiter"].anker);
    expect(a).toContain("lage");
    expect(a.some((x) => x.startsWith("lage."))).toBe(true);
  });

  it("③ un jour entier se traverse, la garde réseau est posée, et rien ne sort", async () => {
    const r = await probeTag("2026-12-14");
    expect(r.schema).toEqual([]);
    expect(r.anzahl).toBeGreaterThan(100);
    // CE QUI EST TENU ICI EST UNE IDENTITÉ ENTRE DEUX SOURCES INDÉPENDANTES, et
    // non un compte. L'ancienne forme était `ANKER_OK === anzahl`, c'est-à-dire
    // « tout est vert » : elle a rougi au train 24 par « expected 111 to be
    // 112 », ce qui ne disait NI laquelle, NI si c'était une ancre perdue (une
    // régression de l'app) ou un geste écarté (l'évolution normale du
    // Drehbuch). Les deux remèdes sont opposés, et le rouge ne les distinguait
    // pas. Mesuré ensuite : c'était un geste écarté par `dafea991d` (« les
    // trois corrections de sol »), la cascade de l'Austritt qui n'a pas de
    // bouton propre.
    //
    // LA LOI : l'ENSEMBLE des gestes que la répétition ne rend pas ANKER_OK
    // est EXACTEMENT l'ensemble des gestes que le Drehbuch lui-même déclare
    // injouables à l'écran (`ecran.spielbar === false`). Les deux côtés
    // viennent de sources différentes, donc l'identité a du contenu :
    //   · une ancre qui disparaît fait un ANKER_FEHLT à gauche et rien à
    //     droite, et le rouge NOMME le geste ;
    //   · un lot qui écarte un geste de plus bouge les deux côtés ensemble, et
    //     le banc reste vert, ce qui est juste : ce n'est pas une régression.
    // Aucun littéral, donc rien à recalibrer au prochain train.
    const { gesten } = liesDrehbuch();
    const ausgeschlossen = new Set(gesten
      .filter((g) => g.tag === "2026-12-14" && g.ecran && g.ecran.spielbar === false)
      .map((g) => g.id));
    // 15.10, relevé de K12 : ce banc appelait cet ensemble « nichtGruen », et il
    // contredisait son propre instrument — `probe.mjs:245` compte un SKIP parmi
    // les VERTS (`["ANKER_OK", "SKIP", "schon"]`, sortie 0), et son en-tête le
    // dit depuis le premier jour. L'ensemble n'est pas « non vert » : c'est
    // l'ensemble des gestes que la répétition ne TRAVERSE pas. La loi tenue ne
    // change pas d'un iota, seul son nom cesse de mentir.
    const nichtDurchlaufen = new Set(r.alle_ursachen.map((u) => u.id));
    expect([...nichtDurchlaufen].sort()).toEqual([...ausgeschlossen].sort());
    expect(r.zaehler.ANKER_OK).toBe(r.anzahl - ausgeschlossen.size);
    // et chaque écarté porte son motif et son statut : un SKIP n'est pas un vert muet
    for (const u of r.alle_ursachen) {
      expect(u.statut, u.id).toBe("SKIP");
      expect(String(u.grund).trim(), u.id).not.toBe("");
    }
    expect(r.alle_ursachen.filter((u) => u.statut !== "SKIP")).toEqual([]);
    expect(r.beweis).toBe(r.anzahl);                        // une ligne BEWEIS par geste
    expect(r.netz).toEqual({ abgewiesen: 0, durchgelassen: 0 });
    expect(BASIS).toBe("http://lauf4.staging.localhost:4609");
  }, 60000);

  it("④ un geste que la répétition ne peut pas jouer rougit quand même : la scène ne le sauve pas", async () => {
    // Une porte sans pas, sans famille et sans ancre : la scène n'a rien à
    // déclarer, et le refus nommé tombe (rezepte.mjs). Si la scène pouvait
    // inventer une ancre, ce rouge disparaîtrait et la répétition ne vaudrait
    // plus rien.
    const { szenen: s } = szenenVonTag([geste({ tor: "planungRepository.writeWeek", rezept: { schirm: "plan" } })]);
    expect(Object.keys(s["p-rolle-einsatzleiter"].anker)).toEqual([]);
  });

  it("⑤ la répétition dit elle-même ce qu'elle ne prouve pas", async () => {
    // La phrase compte autant que le résultat : sans elle, un vert de la
    // doublure se lirait comme un vert de l'app.
    const { probeFenster } = await import("../../../scripts/v10/lauf4/ecran/probe.mjs");
    const r = await probeFenster({ tage: ["2026-12-14"] });
    expect(r.quoi).toMatch(/SANS NAVIGATEUR/);
    expect(r.quoi).toMatch(/tout rouge ici est une faute du Drehbuch ou de l'exécuteur, jamais de l'app/);
    expect(r.quoi).toMatch(/un vert ne dit rien de l'app/);
    expect(r.quoi).toMatch(/se joue sur le PC/);
    expect(r.tage).toEqual(["2026-12-14"]);
  }, 60000);
});
