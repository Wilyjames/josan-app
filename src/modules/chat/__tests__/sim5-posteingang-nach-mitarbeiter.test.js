// ============================================================
//  SIM5 lot postfach-profile — LE SECOND AXE DE LA BOÎTE : PAR MITARBEITER.
//
//  ORDRE DE LE PROPRIÉTAIRE (24.10.2026) : « le Postfach général doit devenir des
//  sous-Postfächer PAR PROFIL et PAR MITARBEITER ».
//
//  CE QUI EXISTE DÉJÀ, et que ce banc ne refait pas : l'axe PAR PROFIL. La
//  cloche a ses sous-Postfächer depuis le lot `t9-postfach-profile`
//  (notifications/postfach.js : `dispo:<drole>`, `ma:<id>`, `konto:<id>`,
//  l'union `allgemein`), et l'écran de réception de la Disposition est borné
//  au profil du lecteur depuis le n°440 (`chatAbteilungenFuer`), avec un
//  filtre par Abteilung depuis le train 13.
//
//  LE TROU. Cet écran ne classe JAMAIS par expéditeur. Un homme qui a écrit à
//  trois Abteilungen fait trois lignes qu'aucune vue ne rassemble : « les
//  messages de Dorian » ne se lisent nulle part, alors que chaque fil porte
//  déjà `wer` et `maId` (repository, `abteilungPosteingang`). Le classement
//  manquant est une LECTURE de ce qui est là — aucune table, aucune migration.
//
//  CE QUE CE BANC GARDE :
//   ① un homme = une entrée, quel que soit le nombre d'Abteilungen qu'il a
//      écrites, et ses non-lus s'ADDITIONNENT (c'est le chiffre qui dit à qui
//      répondre d'abord) ;
//   ② l'ordre est celui de l'urgence réelle : le dernier mot le plus récent
//      d'abord — jamais l'alphabet, qui ne dit rien de ce qui attend ;
//   ③ l'archive ne pèse pas dans le compte des non-lus d'un homme : une
//      affaire classée n'attend pas de réponse (train 13) ;
//   ④ `maId` identifie l'homme quand il existe, le nom sinon — deux hommes
//      homonymes au registre partagent déjà une boîte (S099-5), et ce banc
//      interdit de les FONDRE une seconde fois quand les ids diffèrent ;
//   ⑤ la vue ne touche à rien : la liste reçue est rendue intacte (aucune
//      mutation sur place), parce qu'un filtre d'écran n'écrit pas.
// ============================================================
import { describe, it, expect } from "vitest";
import { posteingangNachMitarbeiter } from "../logic.js";

/** Un fil tel que `abteilungPosteingang` le rend — les champs qui comptent. */
const faden = (o) => ({
  konvId: o.konvId || ("a_" + o.abteilungId + "_" + (o.wer || "x")),
  abteilungId: o.abteilungId, abteilung: { id: o.abteilungId, label: o.abteilungId, ikone: "•" },
  wer: o.wer, maId: o.maId === undefined ? null : o.maId,
  anzahl: o.anzahl || 1, ungelesen: o.ungelesen || 0,
  letzteTs: o.letzteTs || null, letzterText: o.letzterText || "",
  archiviert: !!o.archiviert,
});

describe("SIM5 · la boîte de la Dispo se classe AUSSI par Mitarbeiter", () => {
  it("① un homme = une entrée, et ses non-lus s'additionnent sur ses Abteilungen", () => {
    const grp = posteingangNachMitarbeiter([
      faden({ abteilungId: "lohn", wer: "M01 Dorian Hellmann", maId: "m01", ungelesen: 2,
        letzteTs: "2026-10-24T09:00:00.000Z" }),
      faden({ abteilungId: "fuhrpark", wer: "M01 Dorian Hellmann", maId: "m01", ungelesen: 1,
        letzteTs: "2026-10-24T11:00:00.000Z" }),
      faden({ abteilungId: "lohn", wer: "M02 Emre Kaya", maId: "m02", ungelesen: 0,
        letzteTs: "2026-10-23T08:00:00.000Z" }),
    ]);
    expect(grp.map((g) => g.wer)).toEqual(["M01 Dorian Hellmann", "M02 Emre Kaya"]);
    expect(grp[0].ungelesen, "les non-lus de ses deux Abteilungen").toBe(3);
    expect(grp[0].faeden.length, "ses deux fils tiennent sous son nom").toBe(2);
    expect(grp[0].letzteTs, "sa ligne porte son dernier mot, pas le premier")
      .toBe("2026-10-24T11:00:00.000Z");
    expect(grp[1].ungelesen).toBe(0);
  });

  it("② l'ordre est celui du dernier mot — l'urgence, jamais l'alphabet", () => {
    const grp = posteingangNachMitarbeiter([
      faden({ abteilungId: "lohn", wer: "Anton Albers", maId: "a1",
        letzteTs: "2026-10-20T07:00:00.000Z" }),
      faden({ abteilungId: "lohn", wer: "Zoran Zilic", maId: "z9",
        letzteTs: "2026-10-24T18:30:00.000Z" }),
    ]);
    expect(grp.map((g) => g.wer)).toEqual(["Zoran Zilic", "Anton Albers"]);
  });

  it("③ une affaire classée ne compte pas comme un non-lu qui attend", () => {
    const grp = posteingangNachMitarbeiter([
      faden({ abteilungId: "lohn", wer: "M01 Dorian Hellmann", maId: "m01", ungelesen: 4,
        archiviert: true, letzteTs: "2026-10-24T09:00:00.000Z" }),
      faden({ abteilungId: "fuhrpark", wer: "M01 Dorian Hellmann", maId: "m01", ungelesen: 1,
        letzteTs: "2026-10-24T10:00:00.000Z" }),
    ]);
    expect(grp.length).toBe(1);
    expect(grp[0].ungelesen, "seul le fil ouvert attend une réponse").toBe(1);
    expect(grp[0].faeden.length, "le fil archivé reste sous son nom, il n'est pas perdu").toBe(2);
  });

  it("④ deux hommes que le registre distingue ne sont pas fondus par leur nom", () => {
    const grp = posteingangNachMitarbeiter([
      faden({ konvId: "a_lohn_dorian", abteilungId: "lohn", wer: "Dorian Hellmann", maId: "m01",
        ungelesen: 1, letzteTs: "2026-10-24T09:00:00.000Z" }),
      faden({ konvId: "a_fuhrpark_dorian", abteilungId: "fuhrpark", wer: "Dorian Hellmann",
        maId: "m77", ungelesen: 1, letzteTs: "2026-10-24T10:00:00.000Z" }),
    ]);
    expect(grp.length, "deux ids, deux hommes").toBe(2);
    expect(grp.map((g) => g.id)).toEqual(["m77", "m01"]);
  });

  it("④ bis un fil sans maId se range sous son nom, et n'avale pas celui d'un autre", () => {
    const grp = posteingangNachMitarbeiter([
      faden({ abteilungId: "lohn", wer: "Ancien Parti", maId: null, ungelesen: 2,
        letzteTs: "2026-10-24T09:00:00.000Z" }),
      faden({ abteilungId: "ln", wer: "Ancien Parti", maId: null, ungelesen: 1,
        letzteTs: "2026-10-24T09:30:00.000Z" }),
      faden({ abteilungId: "lohn", wer: "Autre Homme", maId: null,
        letzteTs: "2026-10-22T09:00:00.000Z" }),
    ]);
    expect(grp.length).toBe(2);
    expect(grp[0].wer).toBe("Ancien Parti");
    expect(grp[0].ungelesen).toBe(3);
  });

  it("⑤ la vue n'écrit rien : la liste reçue sort intacte", () => {
    const liste = [
      faden({ abteilungId: "lohn", wer: "M01 Dorian Hellmann", maId: "m01", ungelesen: 2,
        letzteTs: "2026-10-24T09:00:00.000Z" }),
    ];
    const avant = JSON.stringify(liste);
    posteingangNachMitarbeiter(liste);
    expect(JSON.stringify(liste), "le groupement est une lecture").toBe(avant);
  });

  it("⑥ une boîte vide, une liste absente : aucune entrée, aucune exception", () => {
    expect(posteingangNachMitarbeiter([])).toEqual([]);
    expect(posteingangNachMitarbeiter(null)).toEqual([]);
    expect(posteingangNachMitarbeiter(undefined)).toEqual([]);
  });
});
