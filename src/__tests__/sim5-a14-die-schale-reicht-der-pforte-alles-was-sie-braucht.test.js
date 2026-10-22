// ============================================================
//  A14 · CE QUE LA COQUE DOIT À LA PORTE — ET CE QU'ELLE NE LUI DOIT PAS
//
//  La coordination m'a assigné « A14 côté App.jsx : la porte qui horodate, le
//  Verlauf, et le branchement `pruefungen` / `onPunktGeprueft` ». **La mesure
//  dit que la prémisse est fausse sur cette maison**, et ce banc l'établit
//  pour que personne n'ait à la refaire :
//
//   · `<Checkliste>` n'est PAS monté depuis `App.jsx` : il l'est depuis
//     `src/modules/phasec/PhaseCSchirme.jsx:885` ;
//   · ses gestes voisins (`onAkteAnlegen`, `onEntwurfSpeichern`) sont
//     fabriqués DANS le module phasec, chacun sous SON droit — c'est le motif
//     de la maison, et `onPunktGeprueft` est de la même famille ;
//   · la porte, elle, doit vivre dans `_projekteRepositoryRoh` : le contrat du
//     lot C l'a mesuré (piège ③ — le balayeur de portes ne résout que
//     `_<repo>Roh.<méthode>`, et factoriser ailleurs a déjà fait passer SEPT
//     contrôles de `grün` à `ohne` sur ABW-CHAT-203-01).
//
//  Écrire la porte ou le geste dans `App.jsx` parce qu'on me l'a demandé
//  aveuglerait donc l'instrument qui surveille les portes — et contredirait
//  le motif de l'écran. **Ce que la coque doit, elle le donne déjà.**
//
//  Ce banc n'est donc pas une correction : c'est une GARDE. Il tient la
//  chaîne du côté qui est le mien, pour que les cinq entrées que la porte
//  réclame ne disparaissent pas en silence d'ici à ce qu'elle existe.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const APP = readFileSync("src/legacy/App.jsx", "utf8");
const SCHIRME = readFileSync("src/modules/phasec/PhaseCSchirme.jsx", "utf8");

/** Le bloc d'un élément JSX, de sa balise ouvrante au `>` qui la referme —
 *  par appariement d'accolades, donc insensible aux props ajoutées. Aucune
 *  longueur n'est écrite ici (chantier des fenêtres, 17.10). */
function balise(src, nom) {
  // La balise peut être suivie d'une espace OU d'un retour à la ligne : chez
  // moi `<PhaseCTor data={data}`, dans phasec `<Checkliste\n weeks={weeks}`.
  // Exiger l'espace rendait `null` sur la seconde, et le banc concluait que
  // l'écran n'avait pas ses gestes — la mesure, pas le fait.
  const m = new RegExp(`<${nom}[\\s/>]`).exec(src);
  if (!m) return null;
  const i = m.index;
  let p = 0;
  for (let j = i; j < src.length; j++) {
    if (src[j] === "{") p++;
    else if (src[j] === "}") p--;
    else if (src[j] === ">" && !p) return src.slice(i, j + 1);
  }
  return null;
}

describe("A14 · la coque donne à l'hôte tout ce que la porte réclame", () => {
  const tor = balise(APP, "PhaseCTor");

  it("① l'hôte de la Phase C est bien monté par la coque", () => {
    expect(tor, "<PhaseCTor …> introuvable dans App.jsx").toBeTruthy();
  });

  it("② les cinq entrées que le contrat nomme sont déjà passées", () => {
    // `akteur` et `schreibRechte` sont ce dont la porte a besoin pour poser
    // `geprueftVon` / `rolle` et pour juger `darfSchreiben` ; l'écran, lui, ne
    // doit NI les connaître ni les choisir (contrat §2).
    expect(tor).toMatch(/data=\{data\}/);
    expect(tor).toMatch(/drole=\{drole\}/);
    expect(tor).toMatch(/akteur=\{/);
    expect(tor).toMatch(/unterzeichner=\{/);
    expect(tor).toMatch(/schreibRechte=\{/);
  });

  it("③ le nom vient de la SESSION, jamais d'un argument d'écran", () => {
    // contrat §2 : « un nom passé par la vue serait un nom qu'un appelant peut
    // choisir ». La coque le prend à `verlaufAkteur()` / `akteurPerson`.
    const m = /akteur=\{([^}]*)\}/.exec(tor);
    expect(m, "la ligne `akteur` est lisible").toBeTruthy();
    expect(m[1]).toMatch(/akteurPerson\(verlaufAkteur\(\)\)/);
  });
});

describe("A14 · ce qui n'est PAS à la coque, mesuré", () => {
  it("④ l'écran de la Checkliste n'est pas monté par App.jsx", () => {
    expect(APP, "aucun <Checkliste …> dans la coque").not.toMatch(/<Checkliste[\s/>]/);
    expect(SCHIRME, "il est monté par le module phasec").toMatch(/<Checkliste\s/);
  });

  it("⑤ ses gestes voisins vivent dans le module, chacun sous son droit", () => {
    const ckl = balise(SCHIRME, "Checkliste");
    expect(ckl).toBeTruthy();
    expect(ckl, "onAkteAnlegen est passé sous SON droit").toMatch(/onAkteAnlegen=\{kannAkteAnlegen \?/);
    expect(ckl, "onEntwurfSpeichern aussi").toMatch(/onEntwurfSpeichern=\{kannEntwurfLegen \?/);
    // `onPunktGeprueft` est de la même famille : sa place est là, pas chez moi.
  });

  it("⑥ et la porte n'existe encore nulle part — c'est ce qui reste dû", () => {
    // Le jour où elle existe, cette clause tombe et doit être réécrite dans le
    // lot qui la pose : elle ne garde pas une absence, elle la DATE.
    const projekte = readFileSync("src/modules/projekte/repository.js", "utf8");
    expect(projekte).not.toMatch(/punktGeprueft/);
    expect(APP, "et surtout : pas de porte improvisée dans la coque")
      .not.toMatch(/punktGeprueft/);
  });
});
