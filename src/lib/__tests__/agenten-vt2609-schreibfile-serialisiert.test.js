// ============================================================
//  VT2609 · LA FILE D'ÉCRITURE SÉRIALISE PAR CLÉ (11.09.2026).
//
//  Le défaut, trouvé par la campagne sur le staging : quinze Schichten
//  posées d'affilée dans la même semaine, cinq passent, dix se font refuser
//  « Daten wurden zwischenzeitlich geändert ». Ce message n'arrive qu'après
//  les dix reprises de la garde de version : deux écritures de la MÊME clé
//  volaient ensemble et se disputaient la version.
//
//  Ces bancs épinglent la garde, et seulement elle :
//   · deux écritures de la même clé ne sont JAMAIS en vol ensemble ;
//   · la valeur qui part en second est la DERNIÈRE posée, pas une valeur
//     intermédiaire (la règle « la dernière frappe gagne » tient) ;
//   · deux clés DIFFÉRENTES ne s'attendent pas (aucune sérialisation globale) ;
//   · une écriture qui échoue ne bloque pas la suivante (la garde se rend
//     dans un `finally`, jamais après le dernier `await`).
// ============================================================
import { describe, it, expect } from "vitest";
import { schreibFile } from "../schreibfile.js";

/** Un `schreiben` de banc qui tient la main : chaque appel rend une promesse
 *  qu'on dénoue à la demande, et le banc voit combien d'écritures sont en vol. */
function schreiberMitHand() {
  const vols = [];
  let gleichzeitig = 0, maxGleichzeitig = 0;
  const schreiben = (k, wert) => {
    gleichzeitig += 1;
    maxGleichzeitig = Math.max(maxGleichzeitig, gleichzeitig);
    let loesen, ablehnen;
    const p = new Promise((res, rej) => { loesen = res; ablehnen = rej; });
    const vol = { k, wert, fertig: () => { gleichzeitig -= 1; loesen(); }, gescheitert: (e) => { gleichzeitig -= 1; ablehnen(e); } };
    vols.push(vol);
    return p;
  };
  return { schreiben, vols, max: () => maxGleichzeitig, imFlug: () => gleichzeitig };
}

const pause = () => new Promise((r) => setTimeout(r, 0));

describe("VT2609 · la file d'écriture sérialise par clé", () => {
  it("ne met jamais deux écritures de la MÊME clé en vol ensemble", async () => {
    const s = schreiberMitHand();
    const file = schreibFile({ schreiben: s.schreiben, verzoegerung: 400 });

    file.plane("plan:2026-09-21", { schichten: 1 });
    const premier = file.spuelen("plan:2026-09-21");
    await pause();
    expect(s.vols.length, "la première écriture est partie").toBe(1);

    // Une seconde valeur arrive PENDANT que la première vole.
    file.plane("plan:2026-09-21", { schichten: 2 });
    const second = file.spuelen("plan:2026-09-21");
    await pause();
    expect(s.vols.length, "la seconde n'est PAS partie tant que la première vole").toBe(1);
    expect(s.imFlug(), "une seule écriture en vol").toBe(1);

    s.vols[0].fertig();
    await premier;
    await pause();
    expect(s.vols.length, "la seconde part quand la première est finie").toBe(2);
    expect(s.vols[1].wert, "et elle porte la DERNIÈRE valeur posée").toEqual({ schichten: 2 });

    s.vols[1].fertig();
    await second;
    expect(s.max(), "jamais deux en vol pour la même clé").toBe(1);
  });

  it("écrit la DERNIÈRE valeur, jamais les intermédiaires, quand plusieurs arrivent pendant un vol", async () => {
    const s = schreiberMitHand();
    const file = schreibFile({ schreiben: s.schreiben, verzoegerung: 400 });

    file.plane("state:material", { n: 1 });
    const premier = file.spuelen("state:material");
    await pause();

    file.plane("state:material", { n: 2 });
    file.plane("state:material", { n: 3 });
    file.plane("state:material", { n: 4 });
    const dernier = file.spuelen("state:material");
    await pause();
    expect(s.vols.length, "rien de plus n'est parti pendant le vol").toBe(1);

    s.vols[0].fertig();
    await premier;
    await pause();
    expect(s.vols.length, "une seule écriture pour les trois frappes retenues").toBe(2);
    expect(s.vols[1].wert, "la dernière frappe gagne").toEqual({ n: 4 });
    s.vols[1].fertig();
    await dernier;
  });

  it("ne fait pas attendre deux clés DIFFÉRENTES l'une derrière l'autre", async () => {
    const s = schreiberMitHand();
    const file = schreibFile({ schreiben: s.schreiben, verzoegerung: 400 });

    // Le chemin normal : chaque clé a son propre minuteur, donc son propre
    // départ. (`spuelen()` SANS clé, lui, vide les clés l'une après l'autre :
    // c'est le dernier souffle de la page, pas la vie courante.)
    file.plane("plan:2026-09-21", { a: 1 });
    file.plane("state:fuelreq", { b: 1 });
    const un = file.spuelen("plan:2026-09-21");
    const deux = file.spuelen("state:fuelreq");
    await pause();
    expect(s.vols.length, "les deux clés partent ensemble").toBe(2);
    expect(s.imFlug(), "aucune sérialisation entre clés différentes").toBe(2);
    s.vols[0].fertig(); s.vols[1].fertig();
    await Promise.all([un, deux]);
  });

  it("une écriture qui ÉCHOUE ne bloque pas la suivante de la même clé", async () => {
    const s = schreiberMitHand();
    const gesehen = [];
    const file = schreibFile({ schreiben: s.schreiben, verzoegerung: 400, aufFehler: (e, k) => gesehen.push(`${k}: ${e.message}`) });

    file.plane("plan:2026-09-21", { a: 1 });
    const premier = file.spuelen("plan:2026-09-21");
    await pause();
    file.plane("plan:2026-09-21", { a: 2 });
    const second = file.spuelen("plan:2026-09-21");
    await pause();

    s.vols[0].gescheitert(new Error("Daten wurden zwischenzeitlich geändert."));
    await premier;
    await pause();
    expect(gesehen, "l'échec a une voix").toHaveLength(1);
    expect(s.vols.length, "la suivante part quand même").toBe(2);
    expect(s.vols[1].wert).toEqual({ a: 2 });
    s.vols[1].fertig();
    await second;
  });
});
