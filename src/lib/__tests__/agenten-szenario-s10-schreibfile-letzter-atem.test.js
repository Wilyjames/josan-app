// ============================================================
//  S10 (et S07, S08, le même jour) · LA FRAPPE PERDUE AVEC LA PAGE.
//
//  MESURÉ À L'ÉCRAN le 05.09.2026, trois voies indépendantes, même Kasten :
//  « semis de noms sur le Kasten BS-KETTE-NORD/KW37 ne persiste pas — les
//  noms disparaissent à la navigation fraîche suivante ». Sans ce sol, le
//  mois de septembre d'Hasan (36,00 h) n'a jamais pu être établi, et sept
//  cellules du tableau d'impact de S10 sont restées NON LUES.
//
//  LA CAUSE, dans App.jsx : `saveWeekDebounced` posait un `setTimeout` de
//  400 ms — et RIEN ne le rattrapait. Le minuteur vit dans la page. Si la
//  page s'en va avant qu'il ne sonne (rechargement, fermeture d'onglet,
//  passage en arrière-plan, sortie de session), la frappe des 400 dernières
//  millisecondes n'est JAMAIS partie au magasin. Sans un mot : le §14.3
//  avait donné une voix à l'écriture qui ÉCHOUE, pas à celle qui n'a jamais
//  eu lieu.
//
//  Ce n'est pas une affaire de sonde. Un planificateur qui pose un nom et
//  ferme son onglet dans la seconde perd la cellule, et l'écran lui avait
//  montré qu'elle était là.
//
//  Ce banc épingle la file (src/lib/schreibfile.js) : elle retarde, elle
//  garde UNE valeur par clé, et surtout elle sait se VIDER sur ordre —
//  c'est le dernier souffle que l'écran branche sur `pagehide`, sur le
//  passage en arrière-plan et sur son démontage.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { schreibFile } from "../schreibfile.js";

beforeEach(() => { vi.useFakeTimers(); });
afterEach(() => { vi.useRealTimers(); });

const bau = (o = {}) => {
  const geschrieben = [];
  const file = schreibFile({ verzoegerung: 400,
    schreiben: async (k, w) => { geschrieben.push([k, w]); }, ...o });
  return { file, geschrieben };
};

describe("S10 · la file d'écriture du Wochenplan", () => {
  it("① le repos de la frappe : rien ne part avant 400 ms, tout part après", async () => {
    const { file, geschrieben } = bau();
    file.plane("KW37", { tag: "KW37", name: "Hasan Yilmaz" });
    expect(geschrieben, "on n'écrit pas à chaque touche").toEqual([]);
    await vi.advanceTimersByTimeAsync(399);
    expect(geschrieben).toEqual([]);
    await vi.advanceTimersByTimeAsync(2);
    expect(geschrieben).toEqual([["KW37", { tag: "KW37", name: "Hasan Yilmaz" }]]);
  });

  it("② LE DÉFAUT MESURÉ : sans dernier souffle, la frappe des 400 ms meurt avec la page", async () => {
    const { file, geschrieben } = bau();
    file.plane("KW37", { name: "Hasan Yilmaz" });
    // La page s'en va ici. Le minuteur n'a pas sonné — c'est exactement ce
    // que voyaient les trois sondes : la cellule était à l'écran, elle
    // n'était nulle part ailleurs.
    expect(file.hatOffene("KW37"), "elle est encore EN ATTENTE, pas écrite").toBe(true);
    expect(geschrieben).toEqual([]);
    // …et le remède : on la vide.
    expect(await file.spuelen()).toBe(1);
    expect(geschrieben).toEqual([["KW37", { name: "Hasan Yilmaz" }]]);
    expect(file.hatOffene("KW37")).toBe(false);
  });

  it("③ vider n'écrit pas deux fois : le minuteur qui restait ne repasse pas", async () => {
    const { file, geschrieben } = bau();
    file.plane("KW37", { name: "Hasan" });
    await file.spuelen();
    await vi.advanceTimersByTimeAsync(1000);
    expect(geschrieben.length, "une seule écriture, pas deux").toBe(1);
  });

  it("④ une clé ne porte qu'UNE valeur en attente — la dernière frappe gagne", async () => {
    const { file, geschrieben } = bau();
    file.plane("KW37", { name: "H" });
    file.plane("KW37", { name: "Ha" });
    file.plane("KW37", { name: "Hasan Yilmaz" });
    expect(file.offeneSchluessel()).toEqual(["KW37"]);
    await vi.advanceTimersByTimeAsync(500);
    expect(geschrieben).toEqual([["KW37", { name: "Hasan Yilmaz" }]]);
  });

  it("⑤ plusieurs semaines partent ensemble, et `spuelen` les nomme toutes", async () => {
    const { file, geschrieben } = bau();
    file.plane("KW37", { a: 1 }); file.plane("KW38", { a: 2 }); file.plane("KW39", { a: 3 });
    expect(file.offeneSchluessel().sort()).toEqual(["KW37", "KW38", "KW39"]);
    expect(await file.spuelen()).toBe(3);
    expect(geschrieben.map((x) => x[0]).sort()).toEqual(["KW37", "KW38", "KW39"]);
    expect(file.offeneSchluessel()).toEqual([]);
  });

  it("⑥ on peut vider UNE clé sans toucher aux autres", async () => {
    const { file, geschrieben } = bau();
    file.plane("KW37", { a: 1 }); file.plane("KW38", { a: 2 });
    expect(await file.spuelen("KW37")).toBe(1);
    expect(geschrieben).toEqual([["KW37", { a: 1 }]]);
    expect(file.hatOffene("KW38")).toBe(true);
  });

  it("⑦ vider une file vide ne fait rien et ne lève rien", async () => {
    const { file, geschrieben } = bau();
    expect(await file.spuelen()).toBe(0);
    expect(await file.spuelen("KW99")).toBe(0);
    expect(geschrieben).toEqual([]);
  });

  it("⑧ §14.3 — une écriture qui échoue PARLE, et ne fait jamais tomber l'appelant", async () => {
    const stimmen = [];
    const file = schreibFile({ verzoegerung: 400,
      schreiben: async () => { throw new Error("Serverfehler"); },
      aufFehler: (e, k) => stimmen.push([k, e.message]) });
    file.plane("KW37", { a: 1 });
    await expect(file.spuelen()).resolves.toBe(1);
    expect(stimmen).toEqual([["KW37", "Serverfehler"]]);
    // …et la clé ne reste pas coincée : l'écran a été prévenu, la file est nette.
    expect(file.hatOffene("KW37")).toBe(false);
  });

  it("⑨ une frappe qui arrive PENDANT une écriture longue n'est pas mangée par sa fin", async () => {
    let loesen;
    const geschrieben = [];
    const file = schreibFile({ verzoegerung: 400,
      schreiben: (k, w) => new Promise((r) => { geschrieben.push([k, w]); loesen = r; }) });
    file.plane("KW37", { name: "Hasan" });
    const p = file.spuelen();                    // écriture partie, pas revenue
    file.plane("KW37", { name: "Hasan Yilmaz" }); // il continue de taper
    loesen();
    await p;
    expect(file.hatOffene("KW37"), "la nouvelle frappe attend toujours son tour").toBe(true);
    await vi.advanceTimersByTimeAsync(500);
    expect(geschrieben).toEqual([["KW37", { name: "Hasan" }], ["KW37", { name: "Hasan Yilmaz" }]]);
  });

  it("⑩ `hatOffene` est la garde anti-écho du 06.08 : « cette semaine est en cours de frappe »", async () => {
    const { file } = bau();
    expect(file.hatOffene("KW37")).toBe(false);
    file.plane("KW37", { a: 1 });
    expect(file.hatOffene("KW37"), "l'écho du serveur ne doit pas écraser la frappe").toBe(true);
    await vi.advanceTimersByTimeAsync(500);
    expect(file.hatOffene("KW37"), "écrite : la relecture peut reprendre").toBe(false);
  });
});
