// ============================================================
//  P71 (train 41, couloir C-KOMM) — RAPPELS, 14.11.2026.
//
//  L'ITEM, mot pour mot (registre TRAIN-41.txt l.101, PLAN-3 l.96) :
//  « Notifications : faecherBasis ne replie le profil qu'après le préfixe ;
//  aufgabe:<id>:<rôle>:status plus fusionné entre rôles ».
//
//  M4 (17:45Z) : P71 est ABSENT du candidat. Mesuré : sur de9ab99c9b comme
//  sur 62841b3bc4, `src/modules/notifications/repository.js:2356` porte
//  encore `if (id.includes(mitte)) return id.replace(mitte, ":")` — le profil
//  est replié OÙ QU'IL SOIT dans l'id. L'écriture existe chez M2
//  (m2/train33-candidat-1111 @5bef8e723a) et n'a pas été reprise.
//
//  POURQUOI C'EST UN DÉFAUT. Le repli (« chez l'Administrator seul, un fait
//  éventaillé se lit une fois », Wortlaut 477 / BUGS-947 S181-7) ne vaut que
//  pour des COPIES d'un même fait, reconnues par l'adresse collée à l'id :
//   · `<base>:<profil>` — le suffixe d'adresse ;
//   · `<préfixe>:<profil>:<objet>` — uk-leerstand / uk-bedarf, où le profil
//     tient la place du destinataire, juste après le préfixe.
//  Or `aufgabe:<id>:<rôle>:status` (ereignisse.js l.1391, 1413, 1426) n'est
//  pas une copie : le rôle y désigne l'ABTEILUNG PORTEUSE, et l'id est
//  propre à elle (koordination/repository.js:931 le retire par ce rôle). En
//  repliant au milieu sans regarder OÙ, deux Abteilungen porteuses d'une même
//  Aufgabe reçoivent la même base `aufgabe:<id>:status` : chez
//  l'Administrator, deux dettes se lisent comme une seule.
//
//  CE BANC EST ÉCRIT ROUGE D'ABORD, sur le code non corrigé, et il mesure le
//  COMPORTEMENT par les vraies fonctions (les émetteurs de `ereignisse.js`,
//  le repli exporté `faecherZusammenfassen`), jamais la source.
// ============================================================
import { describe, it, expect } from "vitest";
import { faecherZusammenfassen } from "../../modules/notifications/repository.js";
import { aufgabeUrteilNotif, aufgabePruefungAufgehobenNotif } from "../../modules/notifications/ereignisse.js";

const AM = "2026-11-14T08:00:00.000Z";
const datiert = (n) => ({ ...n, created_at: AM });
const ids = (liste) => faecherZusammenfassen(liste).map((n) => n.id).sort();

describe("P71 ① — `aufgabe:<id>:<rôle>:status` n'est pas une copie : deux rôles, deux lignes", () => {
  it("la même Aufgabe rendue à deux Abteilungen porteuses se lit DEUX fois", () => {
    const was = { aufgabeId: "a7", titel: "Monatsabschluss", status: "unzureichend",
      nachbesserung: "Belege fehlen" };
    const lohn = datiert(aufgabeUrteilNotif("lohn", was));
    const kraft = datiert(aufgabeUrteilNotif("kraftstoff", was));
    // le décor est bien celui du défaut : même typ, même titre, même texte — seul le rôle change
    expect(lohn.id).toBe("aufgabe:a7:lohn:status");
    expect(kraft.id).toBe("aufgabe:a7:kraftstoff:status");
    expect(lohn.an).toBe("dispo:lohn");
    expect(kraft.an).toBe("dispo:kraftstoff");
    expect([lohn.typ, lohn.titel, lohn.text]).toEqual([kraft.typ, kraft.titel, kraft.text]);
    expect(ids([lohn, kraft]), "deux Abteilungen, deux dettes — rien ne se replie")
      .toEqual(["aufgabe:a7:kraftstoff:status", "aufgabe:a7:lohn:status"]);
  });

  it("l'Endabnahme levée ne se replie pas non plus entre rôles", () => {
    const was = { aufgabeId: "a9", titel: "Jahreswartung", status: "erledigt", grund: "Nachweis fehlt" };
    const a = datiert(aufgabePruefungAufgehobenNotif("verwaltung", was));
    const b = datiert(aufgabePruefungAufgehobenNotif("unterkunft", was));
    expect([a.typ, a.titel, a.text]).toEqual([b.typ, b.titel, b.text]);
    expect(ids([a, b])).toEqual(["aufgabe:a9:unterkunft:status", "aufgabe:a9:verwaltung:status"]);
  });
});

describe("P71 ② — ce qui se repliait se replie encore (aucun repli perdu)", () => {
  it("`<préfixe>:<profil>:<objet>` — le profil JUSTE après le préfixe : une seule ligne", () => {
    //  la forme de uk-leerstand (unterkunft/glocken.js) : deux services prévenus du MÊME fait
    const fait = { typ: "uk_leerstand", prioritaet: "info", titel: "Leerstand: Haus ohne Belegung",
      text: "Haus Test · 6 Plätze · 900 €/Monat", created_at: AM };
    const u = { ...fait, id: "uk-leerstand:unterkunft:uk-t1", an: "dispo:unterkunft" };
    const v = { ...fait, id: "uk-leerstand:verwaltung:uk-t1", an: "dispo:verwaltung" };
    const g = faecherZusammenfassen([u, v]);
    expect(g, "un fait éventaillé se lit une fois").toHaveLength(1);
    expect(g[0].id).toMatch(/^uk-leerstand:/);
  });

  it("`<base>:<profil>` — le suffixe d'adresse : une seule ligne", () => {
    const fait = { typ: "ziel_rueckmeldung", prioritaet: "info", titel: "Ziel beantwortet",
      text: "Ziel „Q4“ beantwortet", created_at: AM };
    const a = { ...fait, id: "ziel:z1:lohn", an: "dispo:lohn" };
    const b = { ...fait, id: "ziel:z1:kraftstoff", an: "dispo:kraftstoff" };
    expect(faecherZusammenfassen([a, b])).toHaveLength(1);
  });

  it("un destinataire qui n'est pas un profil `dispo:` n'est JAMAIS replié", () => {
    const fait = { typ: "anschlag", prioritaet: "info", titel: "Anschlag", text: "Text", created_at: AM };
    const a = { ...fait, id: "ansch:1:ma", an: "ma:*" };
    const b = { ...fait, id: "ansch:1:ma2", an: "ma:*" };
    expect(faecherZusammenfassen([a, b])).toHaveLength(2);
  });
});
