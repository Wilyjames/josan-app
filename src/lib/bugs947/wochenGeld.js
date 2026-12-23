// ============================================================
//  BUGS-947 · L01 — CE QU'UNE SEMAINE A ENCAISSE.
//  (annexe A.2 du rapport L16, ligne « App.jsx LL1811 », et la moitie
//   restante du defaut n°53.)
//
//  CE QUI ETAIT FAUX. Le bandeau « Kosten » d'une semaine de PlanEdit
//  faisait son total des recettes ainsi :
//
//      const rech=(normFin(fin).rechnungen||[])
//        .filter(r=>r.anr&&anrs.has(clean(r.anr)))
//        .reduce((s,r)=>s+(+r.betrag||0),0);
//
//  Deux fautes dans une ligne :
//
//  ① IL NE LISAIT QUE LES SAISIES A LA MAIN. `fin.rechnungen`, ce sont les
//     factures tapees dans l'ecran Finanzen. Le Rechnungsausgang IMPORTE
//     vit ailleurs : `rechnreg.rows`, avec son montant encaisse
//     `eingNetto` et son statut (« bez. », « offen », « Storniert »). Une
//     semaine dont toutes les factures venaient de l'import annoncait donc
//     zero recette, et son solde annoncait une perte qui n'existait pas.
//
//  ② IL N'AVAIT AUCUNE BORNE DE TEMPS. Une facture posee sur une A-Nummer
//     presente en KW10 et en KW11 etait comptee ENTIERE dans les deux : le
//     meme argent deux fois, et la somme des semaines ne faisait plus
//     l'annee. (Le defaut n°53 du rapport ; la borne de date des saisies
//     manuelles a ete posee a part, c'est ici qu'elle devient une regle.)
//
//  LES TROIS REGLES DE LA MAISON QUE CE FICHIER NE REINVENTE PAS :
//
//  · `isRegStorno` — un storno n'est pas de l'argent. Meme lecture que le
//    moteur `buildGeld` (lib/geld.js), ou le `return` sur storno precede
//    l'enregistrement.
//  · n°280 — « une saisie manuelle qui porte le numero d'une facture
//    VIVANTE du registre ne compte pas une seconde fois ». La maison a
//    deja un nom pour cela, `registerNummern`, et c'est lui qui est
//    appele : pas un second filtre recopie qui derivera.
//  · la semaine se compte en JOURS DE CALENDRIER (`inWoche`), jamais en
//    168 heures : en Europe/Berlin deux semaines par an n'en font pas 168.
//
//  LE PRORATA, ET POURQUOI IL EST EGAL. Une Sammelrechnung porte une
//  PERIODE (`von`..`bis`) qui peut couvrir plusieurs semaines. La compter
//  entiere dans chacune ramene la faute ②. La repartir au prorata des
//  HEURES de chaque semaine serait plus juste — mais ces heures ne sont pas
//  dans la facture, et les deduire du plan ferait de ce total une
//  estimation qui change quand le plan change, ce qu'un encaissement ne
//  fait pas. On partage donc EGALEMENT entre les semaines de calendrier que
//  la periode couvre : la somme des semaines refait exactement la facture,
//  ce que l'ancien calcul ne faisait pas. Une ligne sans periode garde sa
//  date de prestation (`leistungsdatum`, sinon `datum`) et ne tombe que
//  dans une semaine.
//
//  CE QUE CE FICHIER NE REPARE PAS, ET QUI APPARTIENT A LA COORDINATION.
//  Une Sammelrechnung dont les A-Nummern sont PARTAGEES entre ce
//  Baustellenkasten et un autre est comptee ici en entier des que l'une
//  d'elles vise ce Kasten. La repartir demanderait de savoir ce que chaque
//  A-Nummer vaut dans la facture, et la facture ne le dit pas. C'est le
//  meme manque que `buildGeld` nomme sous « unmatched » : une seule
//  autorite devrait trancher, et elle n'est pas dans cet ecran.
// ============================================================
import { clean } from "../format.js";
import { isRegStorno, registerNummern, gutschriftenMindern } from "../geld.js";
import { inWoche } from "./wochenFinden.js";

// ------------------------------------------------------------
//  POURQUOI CE FICHIER N'APPELLE PAS `revDate`.
//
//  `lib/dates.js:59` fait `new Date(x)`. Pour un jour nu — « 2026-10-05 »,
//  la forme de `datum`, `von`, `bis` et `leistungsdatum` — cela rend
//  MINUIT UTC. A Berlin c'est 01:00 ou 02:00 le MEME jour, et rien ne se
//  voit ; a l'ouest de l'UTC c'est la VEILLE, et la facture change de
//  semaine. C'est le defaut n°44 du rapport L16, et il est dans
//  `lib/dates.js` — hors du perimetre de ce lot, route a L04.
//
//  Je ne construis pas une regle d'argent sur un defaut connu. Ce fichier
//  lit donc un jour nu comme un jour LOCAL, et laisse passer tout le reste
//  (un horodatage ISO complet, comme `week.monday`, porte son instant et
//  doit le garder). Mesure : le banc joue les memes cas sous
//  Europe/Berlin, UTC et America/Los_Angeles, et donne les memes totaux.
// ------------------------------------------------------------
const NUR_TAG=/^(\d{4})-(\d{2})-(\d{2})$/;

/** Une date lisible : un jour nu devient minuit LOCAL, pas minuit UTC. */
export function tagVon(x){
  if(x instanceof Date)return isNaN(x)?null:x;
  if(typeof x!=="string")return null;
  const m=NUR_TAG.exec(x.trim());
  if(m)return new Date(+m[1],+m[2]-1,+m[3]);
  const d=new Date(x);
  return isNaN(d)?null:d;
}

/** Le lundi 00:00 de la semaine de `d`, en jours de calendrier. */
export function montagVon(d){
  const x=tagVon(d);
  if(!x)return null;
  const m=new Date(x);
  m.setHours(0,0,0,0);
  m.setDate(m.getDate()-((m.getDay()+6)%7));
  return m;
}

/** Les lundis des semaines que couvre la periode `von`..`bis` (bornes
 *  comprises). Une periode absente ou illisible rend []. */
export function montageDerPeriode(von,bis){
  const a=montagVon(von),b=montagVon(bis);
  if(!a||!b||b<a)return [];
  const out=[];
  for(const m=new Date(a);m<=b;m.setDate(m.getDate()+7))out.push(new Date(m));
  return out;
}

/** Les A-Nummern d'une ligne, une Sammelrechnung comprise. */
export function anrsDerZeile(row){
  return String((row&&row.anr)||"").split(/[,;]+/).map(s=>clean(s)).filter(Boolean);
}

/** Ce qu'une ligne apporte a la semaine qui commence a `montag`.
 *  Rend 0 si la ligne ne tombe pas dedans. */
function anteil(row,betrag,montag){
  if(!betrag)return 0;
  const monde=montageDerPeriode(row&&row.von,row&&row.bis);
  if(monde.length){
    return monde.some(m=>m.getTime()===montag.getTime())?betrag/monde.length:0;
  }
  const d=tagVon((row&&row.leistungsdatum)||(row&&row.datum));
  return (d&&inWoche(d,montag))?betrag:0;
}

/** Ce que la semaine qui commence a `montag` a encaisse sur ces A-Nummern.
 *  `fin` = Finanzen normalise (saisies a la main), `rechnreg` = le
 *  Rechnungsausgang importe. Le resultat est arrondi au cent. */
export function wochenEinnahmen({fin,rechnreg,anrs,montag}={}){
  const mo=montagVon(montag);
  if(!mo)return 0;
  const ziel=new Set([...(anrs||[])].map(a=>clean(a)).filter(Boolean));
  if(!ziel.size)return 0;
  const rows=(rechnreg&&rechnreg.rows)||[];
  const lebend=registerNummern(rows);
  // 23.12.2026 : la Gutschrift mindert ici comme dans la Rentabilité et Finanzen (même règle, geld.js) — l'écran disait 2.400 € à côté de 1.900 €.
  const gut=gutschriftenMindern(rows);
  let s=0;
  rows.forEach(r=>{
    if(!r||isRegStorno(r.status))return;
    if(!anrsDerZeile(r).some(a=>ziel.has(a)))return;
    s+=anteil(r,(+r.eingNetto||0)-(gut.jeZeile.get(r)||0)/100,mo);});
  gut.ohneBezug.forEach(o=>{if(anrsDerZeile(o.row).some(a=>ziel.has(a)))s-=anteil(o.row,o.ct/100,mo);});
  ((fin&&fin.rechnungen)||[]).forEach(r=>{
    if(!r)return;
    // n°280 : le numero vit dans le registre, le registre l'a deja compte.
    // La clef est celle de `buildGeld` — `clean(nr||anr)` face au Set rendu
    // tel que le registre le porte. Elle est legerement asymetrique ; c'est
    // la regle de la maison, et une seconde ecriture deriverait d'elle.
    const nrm=clean(String(r.nr||r.anr||""));
    if(nrm&&lebend.has(nrm))return;
    if(!anrsDerZeile(r).some(a=>ziel.has(a)))return;
    s+=anteil(r,+r.betrag||0,mo);});
  return Math.round(s*100)/100;
}
