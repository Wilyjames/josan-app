// ============================================================
//  03.09.2026 — LES DECISIONS DE PROPRIETAIRE POSEES DANS src/legacy/App.jsx :
//  Q23 (le carburant se range par JOUR) et les trois renvois restes ouverts
//  de la vague 3 — (b) prevenir par ID, (c) relire les Nachweise apres le
//  retrait d'un homme, (d) la branche ambre morte de l'inventaire.
//
//  POURQUOI CE BANC LIT DU TEXTE. App.jsx ne s'importe pas dans un banc
//  (src/supabase.js touche `window` des le chargement) et ses fonctions
//  vivent DANS des composants React. Ce banc mesure donc le texte reel du
//  fichier — la ligne que l'ecran execute, jamais une reconstitution — et,
//  la ou une regle peut s'isoler (la repartition d'un mois, le plancher a
//  zero du stock), il la rejoue sur des donnees vraies.
// ============================================================
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { lagerInventar } from "../modules/material/logic.js";
import { quelle } from "./_quelle.js";   // T36 : App.jsx + écrans sortis (Stammdaten…)

const APP = quelle();

// ------------------------------------------------------------
//  Q23 — LE CARBURANT RANGE CHAQUE JOUR DANS SON MOIS.
//
//  CE QUE CELA REMPLACE, mot pour mot : `rowsAll.filter(r => r.monday &&
//  monthKey(r.monday) === mk)` — le mois d'une semaine ENTIERE valait le mois
//  de son LUNDI. Une semaine a cheval versait ses sept jours au mois du
//  lundi : la semaine du 31.08 au 06.09.2026 mettait SIX jours de septembre
//  dans le total d'AOUT — budget, comparaison au mois precedent et rapport
//  WhatsApp au chef compris.
//
//  LA SOURCE est le contrat de l'agent « geld » : `calcFuelWeek` rend
//  `proTag = { "YYYY-MM-DD": { km, l, eur } }` dont la somme vaut les totaux
//  de la semaine. L'ecran l'agrege par mois.
// ------------------------------------------------------------
describe("Q23 · le carburant se range par jour, pas par le lundi", () => {
  it("l'ancienne regle du lundi n'est plus le seul chemin", () => {
    // Elle survit — mais UNIQUEMENT en repli, et nommee comme tel.
    expect(APP).toContain("const proTagVon=(rec)=>(rec&&rec.proTag&&typeof rec.proTag===\"object\"&&!Array.isArray(rec.proTag))?rec.proTag:null;");
    expect(APP).not.toContain("const monthRows=(mk)=>rowsAll.filter(r=>r.monday&&monthKey(r.monday)===mk);");
    expect(APP).toContain("const monthRows=(mk)=>rowsAll.filter(r=>{const pt=proTagVon(r.rec);");
  });

  it("le total du mois additionne les JOURS de proTag", () => {
    expect(APP).toContain("Object.keys(pt).forEach(t=>{if(String(t).slice(0,7)!==mk)return;");
    expect(APP).toContain("const v=pt[t]||{};km+=+v.km||0;l+=+v.l||0;eur+=+v.eur||0;treffer=true;});");
  });

  it("une semaine SANS proTag retombe sur l'ancienne regle — ET LE DIT", () => {
    // Le repli lui-meme…
    expect(APP).toContain("else if(r.monday&&monthKey(r.monday)===mk){");
    expect(APP).toContain("km+=+r.rec.km||0;l+=+r.rec.l||0;eur+=+r.rec.eur||0;n++;altRegel++;}});");
    // … et le mot qui l'accompagne, a l'ecran (title) comme au rapport.
    expect(APP).toContain("const altRegelHinweis=(s)=>s&&s.altRegel");
    expect(APP).toContain("Woche(n) noch nach der alten Regel gezählt (ganze Woche im Monat des Montags) — neu berechnen verteilt sie auf die Tage.");
    expect(APP).toContain('<div className="kpis" title={altRegelHinweis(s)||undefined}>');
    // Le rapport WhatsApp porte le meme avertissement — il part au chef.
    // 03.09.2026 : la phrase passe desormais par tt() (le rapport WhatsApp est
    // traduit), mais c'est LA MEME CLEF que le `title` de l'ecran — un seul
    // avertissement, pas deux redactions qui divergeront.
    expect(APP).toContain("if(s.altRegel)t+=`\\n⚠ ${s.altRegel} ${tt(\"Woche(n) noch nach der alten Regel gezählt");
  });

  it("le rapport WhatsApp ne se contredit plus : la ligne d'une semaine dit la PART du mois", () => {
    // Avant, chaque ligne affichait le total de la SEMAINE pendant que la
    // « Summe » juste dessous n'en comptait qu'une partie.
    expect(APP).not.toContain("rs.forEach(r=>{t+=r.rec?`KW ${r.monday?String(isoWeek(r.monday)).padStart(2,\"0\"):\"?\"} · ${r.rec.km.toFixed(0)} km · ${euro(r.rec.eur)}\\n`");
    // 03.09.2026 : meme ligne, meme format — le libelle passe par tt().
    expect(APP).toContain("(tage<tageGesamt?` (${tage}/${tageGesamt} ${tt(\"Tage in diesem Monat\")})`:\"\")");
  });

  // LA MESURE DE LA DECISION. La regle d'agregation ecrite dans l'ecran est
  // « le mois d'un jour est `cle.slice(0,7)` » : on la rejoue sur la semaine
  // exactement citee par Proprietaire.
  it("MESURE — 31.08→06.09.2026 : 1 jour en aout, 6 en septembre, et la somme est intacte", () => {
    const proTag = {
      "2026-08-31": { km: 100, l: 8, eur: 14 },
      "2026-09-01": { km: 100, l: 8, eur: 14 },
      "2026-09-02": { km: 100, l: 8, eur: 14 },
      "2026-09-03": { km: 100, l: 8, eur: 14 },
      "2026-09-04": { km: 100, l: 8, eur: 14 },
      "2026-09-05": { km: 100, l: 8, eur: 14 },
      "2026-09-06": { km: 100, l: 8, eur: 14 },
    };
    const proMonat = (mk) => Object.keys(proTag)
      .filter((t) => t.slice(0, 7) === mk)
      .reduce((s, t) => ({ tage: s.tage + 1, km: s.km + proTag[t].km, eur: s.eur + proTag[t].eur }), { tage: 0, km: 0, eur: 0 });
    const august = proMonat("2026-08");
    const september = proMonat("2026-09");
    expect(august.tage).toBe(1);
    expect(september.tage).toBe(6);
    // L'ANCIENNE regle, pour le chiffre du dommage : le lundi 31.08 est en
    // aout, donc les SEPT jours (700 km, 98 €) y tombaient.
    expect(august.km).toBe(100);
    expect(september.km).toBe(600);
    // Rien ne se perd en route : la somme des deux mois vaut la semaine.
    expect(august.km + september.km).toBe(700);
    expect(august.eur + september.eur).toBe(98);
  });
});

// ------------------------------------------------------------
//  RENVOI (b) — ON PREVIENT PAR IDENTIFIANT, PLUS PAR NOM.
//
//  `maByName` rend le PREMIER homonyme de la liste. Chez deux « Muller »,
//  l'homme reellement retire ne recevait rien, et son homonyme recevait le
//  « du bist fuer diesen Einsatz NICHT mehr eingeplant » — la notification la
//  plus grave de l'app (`prioritaet:"kritisch"`) — a cote. Pire : la cle de
//  deduplication (`weekTag:bi:d:pi:id`) portait le meme mauvais id, donc le
//  vrai destinataire restait muet meme a la seconde tentative.
// ------------------------------------------------------------
describe("renvoi (b) · le retrait d'une Schicht se notifie par ID", () => {
  it("`meldeEntfernt` prend l'id, et `maByName` n'est plus qu'un repli", () => {
    // 30.09.2026 (W5, clauses 241/242) : un troisième argument, le MOTIF du
    // retrait (`entzugGrund`) ; l'id voyage toujours en cinquième position.
    expect(APP).toContain("const meldeEntfernt=(bi,pi,d,altName,altId,grund)=>{");
    expect(APP).toContain("const id=clean(altId)||maByName(data.stammdaten,clean(altName))?.id;if(!id)return;");
    // L'ancienne ligne — le nom seul — n'existe plus.
    expect(APP).not.toContain("const id=maByName(data.stammdaten,clean(altName))?.id;if(!id)return;");
  });

  it("les quatre appelants transmettent l'identifiant", () => {
    // 30.09.2026 (W5, clause 241 ①) : les quatre appelants passent par la
    // personne EFFECTIVE de la cellule (`effektiveZelle` : abgerechnet || gemeldet),
    // nom ET id ; la règle (l'id voyage) est la même, la forme a changé.
    // (1) le changement de personne dans la cellule, avec le motif du retrait
    expect(APP).toContain("meldeEntfernt(bi,pi,d,p.name,p.maId,entzugGrund(wechsel));");
    // (2) la corbeille de la cellule
    expect(APP).toContain("meldeEntfernt(bi,pi,d,eff.name,eff.maId);");
    // (3) la desactivation d'un jour entier
    expect(APP).toContain("betroffen.forEach(x=>meldeEntfernt(bi,x.pi,d,x.nm,x.id));}");
    expect(APP).toContain("return{pi,nm:eff.name,id:eff.maId};}).filter(x=>x.nm);");
    // (4) la suppression d'un bloc
    expect(APP).toContain("if(eff.name)meldeEntfernt(bi,pi,d,eff.name,eff.maId);});");
    // Plus AUCUN appel a quatre arguments ne subsiste.
    expect(APP.match(/meldeEntfernt\([^)]*\)/g).filter((c) => c.split(",").length < 5 && !c.includes("=>"))).toEqual([]);
  });
});

// ------------------------------------------------------------
//  RENVOI (c) — LES NACHWEISE ARCHIVES NE RESSUSCITENT PAS.
//
//  `verwaltungRepository.mitarbeiterEntfernt` archive AUSSI `state:qualis`
//  (decision du 02.09) — il ecrit DIRECTEMENT sur le magasin. L'ecran tenait
//  toujours l'ancienne liste en memoire ; le premier geste suivant dans
//  ZertPflege (`setQualis([...qualis, …])`) la reecrivait par-dessus, et
//  l'archivage etait defait en silence.
// ------------------------------------------------------------
describe("renvoi (c) · state:qualis est relu apres le retrait d'un Mitarbeiter", () => {
  it("l'ecran relit la source apres l'archivage, au lieu de garder sa copie", () => {
    // 05.09.2026, confirmation KONF2 (S33) — LA CITATION S'ALLONGE D'UN
    // ARGUMENT ; l'assertion de FOND ne bouge pas. La cascade transporte
    // maintenant le NOM du partant en plus de son identifiant : sans lui, une
    // Ausgabe saisie au nom libre (`empfaengerId: null`) restait dehors sans
    // marque (motif : material/repository.js, `mitarbeiterEntfernt`). On
    // continue de vérifier que l'appel part avec l'id ET l'auteur, et qu'il
    // enchaîne la relecture de `state:qualis` ci-dessous.
    // 17.09.2026 (Gate Sweep ⑤) — la cascade de l'Austritt porte son motif,
    // "Austritt" : l'appel de l'App est relu tel qu'il est écrit.
    expect(APP).toContain('if(m&&m.id)verwaltungRepository.mitarbeiterEntfernt(m.id,verlaufAkteur(),(m&&m.name)||null,"Austritt")');
    // 01.10.2026 (mission B3, commit 04b96a64, fusionnee dans v2-socle) : LE
    // REPLI DE LA RELECTURE PASSE DE `[]` A `null`. `state:qualis` a trois
    // etats (lib/qualisStand.js) : une relecture tombee ou absente ne doit plus
    // se lire « registre vide ». Ce que le banc prouve ne bouge pas : la
    // relecture part APRES l'archivage, et seule une LISTE remplace la copie
    // de l'ecran (ligne suivante, `Array.isArray`). Avec `null`, une clef
    // absente ne vide plus l'ecran : la garde est plus stricte, pas plus large.
    expect(APP).toContain('.then(()=>sGet("state:qualis",null))');
    expect(APP).not.toContain('.then(()=>sGet("state:qualis",[]))');
    // 23.12.2026 (976d306c5db) : la même relecture, puis celle des absences que le serveur vient de clore.
    expect(APP).toContain(".then((frisch)=>{if(Array.isArray(frisch)&&setQualis)setQualis(frisch);abwesenheitenNachlesen();})");
    // Le `catch` reste : une lecture qui echoue ne doit pas casser l'ecran.
    // 08.12.2026 (gros-1 n°2, commit 1304bed6b9) : le catch garde son
    // avertissement et, sous read_from["stamm:fix_gros1_1208"] (AN), DIT
    // l'echec par un toast. Il attrape toujours : l'ecran ne casse pas.
    expect(APP).toContain('.catch((e)=>{console.warn("[verwaltung] Dokumente des entfernten Mitarbeiters:",e&&e.message);if(stammSchalterAn(FIX_GROS1))toast(tt(kaskadeFehlerText(e)),"err");});}};');
  });
});

// ------------------------------------------------------------
//  RENVOI (d) — LA BRANCHE AMBRE MORTE DE « VERFUEGBAR ».
//
//  Elle disait `a.verfuegbar<0 ? C.amber : undefined` — un disponible NEGATIF
//  peint en ambre. Le 02.09, Proprietaire a tranche l'inverse dans
//  modules/material/logic.js : « un depot n'a pas de stock negatif ». Le
//  plancher est 0 des deux cotes de la fonction : la condition ne pouvait plus
//  etre vraie. Une condition qui ne peut pas se declencher n'avertit
//  personne — elle fait seulement croire que le cas est couvert.
// ------------------------------------------------------------
describe("renvoi (d) · la couleur ambre de l'inventaire est retiree, fait a l'appui", () => {
  it("le FAIT : `verfuegbar` ne descend plus sous zero, meme surcharge", () => {
    // 2 en stock, 8 dehors : l'ancienne soustraction rendait −6.
    const [artikel] = lagerInventar(
      [{ id: "a1", name: "Kabel", bestand: 2, mindest: 1, preis: 10 }],
      [{ name: "Kabel", menge: 8, status: "auf Baustelle" }],
    );
    expect(artikel.verfuegbar).toBe(0);
    expect(artikel.verfuegbar < 0).toBe(false);
  });

  it("la branche morte n'est plus dans l'ecran, et le rouge reste", () => {
    expect(APP).not.toContain("a.verfuegbar<0?C.amber:undefined");
    expect(APP).toContain('<td className="r mono b" data-l={tt("Verfügbar")} style={{color:a.unterMindest?kvFarbe(C.red):undefined}}>{a.verfuegbar}</td>');
  });
});
