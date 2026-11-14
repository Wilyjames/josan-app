// ============================================================
//  P2 B17 · couloir RAPPELS, 14.11.2026 — « abwesend » MONTRÉ AUSSI POUR LES
//  CONGÉS, POUR QU'ON NE DEVINE PLUS LA MALADIE.
//
//  LA DÉCISION. Le propriétaire a tranché OUI (DECISIONS-PROPRIETAIRE.md,
//  06:59Z, D-3) : montrer « abwesend » aussi pour les congés. M4/CTRL a
//  tranché la FORME (12:13Z, cas (a)) : le masque ne tombe QUE sur un lecteur
//  qui ne DÉCIDE pas ce type d'Antrag ; le Teamleiter qui décide les congés
//  garde « Urlaub ».
//
//  LA FUITE, MESURÉE. Le serveur masque déjà une Krankmeldung pour un lecteur
//  sans droit santé : il rend `typ: "abwesend"` (spec state:antraege, règle
//  personal.gesundheit_lesen | lohn.betraege_lesen), et l'écran écrit
//  « Abwesenheit » (parcours 085). Mais un congé, lui, s'écrit
//  « Urlaub / Abwesenheit ». Les deux mots ne sont donc PAS les mêmes, et
//  « Abwesenheit » tout court ne peut vouloir dire qu'une chose : une maladie.
//  Le masque du serveur ne masque rien, puisque le voisin se nomme autrement.
//
//  CE QUE JE MASQUE, ET CE QUE JE NE MASQUE PAS.
//   · `urlaub`, pour un lecteur qui ne décide pas `urlaub` → « Abwesenheit ».
//     C'est exactement ce qui ferme la déduction.
//   · `abwesend` → « Abwesenheit » déjà, inchangé.
//   · `krank` : INCHANGÉ, et c'est voulu. Un lecteur à qui le serveur rend
//     `typ: "krank"` A le droit santé — sinon il aurait reçu `abwesend`. Il
//     n'y a donc rien à lui cacher, et le détail (`pv`) le lui dit déjà :
//     masquer le seul libellé serait du théâtre, pas une protection.
//   · `tausch`, `vorschuss`, `gespraech`, `sonst` : ce ne sont pas des
//     absences. Rien à masquer.
//  Je ne touche NI `pv` NI `status` NI les dates : un congé garde sa période,
//  qui ne dit pas pourquoi. Élargir le masque sans ordre serait inventer.
//
//  SOUS AUS, L'ÉCRAN D'AUJOURD'HUI MOT POUR MOT — y compris quand l'appelant
//  ne passe aucun lecteur (clause ①). Le banc du parcours 085 continue donc de
//  tenir ses deux clauses sans changer d'un signe.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { antragZeile, ABWESENHEIT_MASKE_SCHALTER } from "../../modules/dispoteam/komm/kommRubriken.js";

const JETZT = Date.parse("2026-11-14T09:00:00Z");
const URLAUB = { id: "b17-u", typ: "urlaub", name: "Erfunden Urlaub", status: "eingereicht",
  erstellt: "2026-11-14T06:58:00Z", von: "2026-12-23", bis: "2027-01-02" };
const MASKIERT = { id: "b17-a", typ: "abwesend", name: "Erfunden Abwesend", status: "eingereicht",
  erstellt: "2026-11-14T06:58:00Z", von: "2026-11-14", bis: "2026-11-14" };
const KRANK = { ...URLAUB, id: "b17-k", typ: "krank", detail: "Krank 2026-11-14" };

/** Les droits injectés, comme KommRubriken les passe déjà : { <typ>: [<profils>] }. */
const DECIDE_URLAUB = { urlaub: ["teamleiter", "geschaeftsfuehrung"], krank: ["geschaeftsfuehrung"] };

describe("B17 ① sous AUS, l'écran d'aujourd'hui, au signe près", () => {
  it("sans lecteur du tout (l'appel d'aujourd'hui) : les libellés ne bougent pas", () => {
    expect(antragZeile(URLAUB, JETZT).typ.l).toBe("Urlaub / Abwesenheit");
    expect(antragZeile(MASKIERT, JETZT).typ.l).toBe("Abwesenheit");
    expect(antragZeile(KRANK, JETZT).typ.l).toBe("Krankmeldung (AU)");
  });

  it("avec un lecteur qui ne décide rien, mais l'interrupteur AUS : rien ne bouge", () => {
    const z = antragZeile(URLAUB, JETZT, { an: false, drole: "material", rechte: DECIDE_URLAUB });
    expect(z.typ.l).toBe("Urlaub / Abwesenheit");
    expect(z.titel).toBe("Erfunden Urlaub · Urlaub / Abwesenheit");
  });

  it("le reste de la ligne est identique mot pour mot, AUS comme EIN", () => {
    const aus = antragZeile(URLAUB, JETZT, { an: false, drole: "material", rechte: DECIDE_URLAUB });
    const ein = antragZeile(URLAUB, JETZT, { an: true, drole: "material", rechte: DECIDE_URLAUB });
    for (const k of ["id", "name", "ini", "tm", "pv"]) expect(ein[k], k).toEqual(aus[k]);
    expect(ein.status).toEqual(aus.status);
  });
});

describe("B17 ② sous EIN, un congé devient « Abwesenheit » pour qui ne le décide PAS", () => {
  it("le lecteur qui ne décide pas les congés lit le même mot que pour une absence masquée", () => {
    const u = antragZeile(URLAUB, JETZT, { an: true, drole: "material", rechte: DECIDE_URLAUB });
    const a = antragZeile(MASKIERT, JETZT, { an: true, drole: "material", rechte: DECIDE_URLAUB });
    expect(u.typ.l).toBe("Abwesenheit");
    expect(u.typ.l, "les deux doivent dire LE MÊME mot, sinon la déduction revient").toBe(a.typ.l);
    expect(u.titel).toBe("Erfunden Urlaub · Abwesenheit");
    expect(u.titel).not.toContain("Urlaub /");
  });

  it("l'ikone et la couleur sont celles de l'absence : rien ne trahit par la forme", () => {
    const u = antragZeile(URLAUB, JETZT, { an: true, drole: "material", rechte: DECIDE_URLAUB });
    const a = antragZeile(MASKIERT, JETZT, { an: true, drole: "material", rechte: DECIDE_URLAUB });
    expect(u.typ.i).toBe(a.typ.i);
    expect(u.typ.c).toBe(a.typ.c);
  });

  it("la période du congé reste lisible : des dates ne disent pas pourquoi", () => {
    const u = antragZeile(URLAUB, JETZT, { an: true, drole: "material", rechte: DECIDE_URLAUB });
    expect(u.pv).toContain("23.12.2026");
    expect(u.pv).toContain("02.01.2027");
  });
});

describe("B17 ③ TÉMOIN : le Teamleiter qui décide les congés garde « Urlaub »", () => {
  it("il décide urlaub : son libellé ne change pas d'un signe", () => {
    const z = antragZeile(URLAUB, JETZT, { an: true, drole: "teamleiter", rechte: DECIDE_URLAUB });
    expect(z.typ.l).toBe("Urlaub / Abwesenheit");
    expect(z.titel).toBe("Erfunden Urlaub · Urlaub / Abwesenheit");
  });

  it("la Geschäftsführung aussi — le masque n'est pas une règle de hiérarchie, c'est le DROIT", () => {
    expect(antragZeile(URLAUB, JETZT, { an: true, drole: "geschaeftsfuehrung", rechte: DECIDE_URLAUB }).typ.l)
      .toBe("Urlaub / Abwesenheit");
  });

  it("sans droits injectés, la même porte que l'écran Anträge tranche (antragEntscheidetWirklich)", () => {
    // `rechte` absent : kommRubriken retombe sur antragEntscheidetWirklich, comme antragFuerMich.
    const z = antragZeile(URLAUB, JETZT, { an: true, drole: "mitarbeiter" });
    expect(z.typ.l, "un Mitarbeiter ne décide aucun congé").toBe("Abwesenheit");
  });
});

describe("B17 ④ ce que le masque NE touche PAS", () => {
  it("une Krankmeldung reçue en clair garde son libellé : le lecteur a le droit santé", () => {
    const z = antragZeile(KRANK, JETZT, { an: true, drole: "material", rechte: DECIDE_URLAUB });
    expect(z.typ.l).toBe("Krankmeldung (AU)");
  });

  it("les types qui ne sont pas des absences ne sont jamais masqués", () => {
    for (const typ of ["tausch", "vorschuss", "gespraech", "sonst"]) {
      const avant = antragZeile({ ...URLAUB, typ }, JETZT).typ.l;
      const apres = antragZeile({ ...URLAUB, typ }, JETZT, { an: true, drole: "material", rechte: DECIDE_URLAUB }).typ.l;
      expect(apres, typ).toBe(avant);
    }
  });
});

describe("B17 ⑤ l'interrupteur : une clé, une fiche, lue par schalterAn", () => {
  const SRC = readFileSync(new URL("../../modules/dispoteam/komm/kommRubriken.js", import.meta.url), "utf8");
  const CODE = SRC.split("\n").filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join("\n");

  it("la clé est nommée une fois et lue par schalterAn", () => {
    expect(ABWESENHEIT_MASKE_SCHALTER).toBe("komm:abwesenheit_maske");
    expect((CODE.match(/"komm:abwesenheit_maske"/g) || []).length).toBe(1);
    expect(CODE).toMatch(/schalterAn\(ABWESENHEIT_MASKE_SCHALTER\)/);
  });

  it("la fiche du docs/schalter existe et nomme la clé", () => {
    const f = readFileSync(new URL("../../../docs/schalter/komm-abwesenheit-maske.md", import.meta.url), "utf8");
    expect(f).toMatch(/komm:abwesenheit_maske/);
    expect(f).toMatch(/Teamleiter/);
  });
});
