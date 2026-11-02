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
//   · la porte, elle, doit vivre dans le repository du module projets, comme
//     une MÉTHODE d'un objet `…Repository` exporté (piège ③ du contrat du lot
//     C : factoriser une écriture hors d'une telle méthode a déjà fait passer
//     SEPT contrôles de `grün` à `ohne` sur ABW-CHAT-203-01).
//
//     PRÉCISION MESURÉE LE 22.10 PAR LE LOT C, en posant la porte : la forme
//     `_<repo>Roh` n'est PAS ce que le balayeur exige — `aktenRepository` est
//     un objet exporté nu, sans `mitWache` ni suffixe `Roh`, et ses quatre
//     méthodes figurent bel et bien dans `gate-sweep.json`
//     (`aktenRepository.setzen`, `.konsolidieren`, `.lesen`, `.list`). Ce que
//     le balayeur résout, c'est `<repoExporté>.<méthode>` ; ce qu'il perd,
//     c'est une écriture SORTIE de la méthode. Mon contrat disait la forme,
//     là où la règle est le lieu. Corrigé ici et dans le contrat.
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

  //  ⑥ RÉÉCRITE LE 22.10.2026 PAR LE LOT C, qui a posé la porte.
  //
  //  La clause d'O1 disait « la porte n'existe encore nulle part », et elle
  //  portait sa propre consigne : « le jour où elle existe, cette clause tombe
  //  et doit être réécrite dans le lot qui la pose : elle ne garde pas une
  //  absence, elle la DATE ». Ce jour est arrivé — la porte est
  //  `aktenRepository.punktGeprueft` (banc
  //  `src/modules/projekte/__tests__/sim5-a14-die-pforte-zeichnet-ab.test.js`).
  //
  //  Ce que la clause garde MAINTENANT est ce qu'elle gardait vraiment : non
  //  pas une absence, mais le PARTAGE. La porte est au module, et la coque
  //  n'en improvise pas une.
  it("⑥ la porte existe — au module des projets, et jamais dans la coque", () => {
    const projekte = readFileSync("src/modules/projekte/repository.js", "utf8");
    expect(projekte, "la porte est là").toMatch(/punktGeprueft/);
    expect(projekte, "et c'est une méthode d'un repository exporté, que le balayeur résout")
      .toMatch(/\n\s*async punktGeprueft\([^\n]*\)\s*\{/);
    expect(APP, "et surtout : pas de porte improvisée dans la coque")
      .not.toMatch(/punktGeprueft/);
    // Le geste, lui, est au module phasec, avec ses frères — clause ⑤.
    expect(SCHIRME, "le geste est câblé là où vivent ses frères").toMatch(/punktGeprueft/);
  });
});
