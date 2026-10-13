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
    // LA LOI N'EST PAS « TOUT EST VERT », C'EST « RIEN N'EST ROUGE » : un geste
    // que le Drehbuch écarte avec son motif (`ecran.spielbar: false`) est un
    // SKIP, et l'exiger vert ferait rougir ce banc parce qu'un autre lot a
    // écarté un geste, ce qui n'est pas une régression de l'écran. Train 24 :
    // 111 ANKER_OK et 1 SKIP (la cascade de l'Austritt, qui n'a pas de bouton
    // propre) ; 109 sur 109 le 12.10 au soir.
    expect(r.zaehler.ANKER_OK + (r.zaehler.SKIP || 0)).toBe(r.anzahl);
    expect(Object.keys(r.zaehler).sort()).toEqual(["ANKER_OK", "SKIP"]);
    for (const u of r.ursachen) expect(u.statut, u.id).toBe("SKIP");
    for (const u of r.ursachen) expect(String(u.grund), u.id).not.toBe("");
    expect(r.ursachen.filter((u) => u.statut !== "SKIP")).toEqual([]);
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
