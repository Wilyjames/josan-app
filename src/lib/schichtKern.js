// ============================================================
//  SCHICHT-KERN (L9, compte 3, 21.12.2026) — le MODULE NEUTRE des Einsätze d'une semaine, SANS LA PAIE. Nom stable : src/lib/schichtKern.js.
//  Autorisation du Chef 21.12 (« J'autorise l'accès au code de la paie » ; « Rien n'est supérieur au concept, même pas le code de la paie »),
//  ordre COORD3 (L9 §10.5, conditions n°131/132) : des EXTRACTIONS seulement, aucune formule ne change.
//   · statusWirkung : COPIE mot pour mot de lib/lohn.js (lib/lohn.js reste intouché — garde de paie « lib/lohn.js garde 1 509 lignes ») ;
//   · effektiveZelle, schnappschuss (déplacés de lib/woche.js, qui les réexporte) ; sKey, gehoertZu (déplacés de
//     modules/bestaetigung/logic.js, qui les réexporte) ;
//   · weekEinsaetzeKern(week, umgebung) : le corps de weekEinsaetze, MOT POUR MOT ; ce qui vit dans la paie entre par `umgebung`
//     (netMinutes, porte de confirmation, constat de Durchführung). lib/woche.js lui injecte les siens : weekEinsaetze = même résultat ;
//   · weekEinsaetzeOhnePaie(week) : la même liste sans la paie — `net` = NICHT_BERECHNET (null : « nicht berechnet »), aucune porte,
//     aucun constat lu. Pour un écran qui n'affiche ni minutes ni argent (Planspiel §10.5, clé fix:planspiel_l9_vue_reelle_1221) ;
//   · alleSchichtenVonKern : alleSchichtenVon de bestaetigung/logic.js, la liste d'Einsätze injectée.
//  netMinutes RESTE dans lib/lohn.js (sa formule lit la paie : règles de pause, décisions, réglages).
//  N'importe AUCUN fichier de paie (banc schicht-kern-1221 : graphe d'imports relevé).
// ============================================================
import { clean, isX, splitUhrzeit, gleicherName } from "./format.js";
import { dayDate, isoDay } from "./dates.js";
import { normFunktion } from "./funktionen.js";
import { tagGeplant } from "./tagMarken.js";
import { nurIchAn, meineId } from "../modules/maHeute/nurIch1219.js";

// ============================================================
//  DEFAUT 50 (route par le lot L16) — « storniert » EN MINUSCULES ETAIT PAYE.
//
//  La comparaison portait sur la CASSE EXACTE, et `clean` (format.js) ne
//  touche pas a la casse : un classeur ou un import qui ecrit « storniert »,
//  « STORNIERT » ou « Ausfallschicht Bezahlt » tombait dans la branche finale
//  et rendait `{zaehlt:true, lohn:true, zuschl:true, fuel:true}`. Une
//  prestation ANNULEE etait donc payee au salarie, facturee au client et
//  comptee en carburant — dans les deux sens de la caisse — parce qu un mot
//  avait perdu sa majuscule. Aucun controle ne l attrapait : le chiffre est
//  plausible, c est une Schicht normale de plus.
//
//  `excel.js:117` ne normalisait qu UNE variante (« Ausfallschicht nicht
//  bezahlt »), donc l import ne rattrapait rien. La serrure se ferme ICI,
//  parce que c est le seul endroit par lequel tous les lecteurs passent.
//
//  Le mot se lit sans casse ET sans l espace de trop, exactement comme
//  `katSchluessel` le fait quelques lignes plus haut pour les categories de
//  cout. Le `label` rendu reste celui de la maison, dans sa graphie propre :
//  une casse d entree fautive ne se recopie pas a l ecran.
// ============================================================
// COPIE MOT POUR MOT (accord COORD3 21.12, L9 : statusWirkung est pur ; lib/lohn.js intouché) — source : src/lib/lohn.js, statusWirkung
// (et statusSchluessel), prod f25c95657b5ef5c1e9fb0daa47c53926372e9553, lignes 88-98. Tenue égale à l'original par les bancs
// src/lib/__tests__/schicht-kern-1221.test.js (référence relevée) et lohn-schicht-kern-1221.test.js (l'original chargé, PAIE_ECHT=1).
const statusSchluessel=(x)=>clean(x).toLowerCase().replace(/\s+/g," ");
export function statusWirkung(st){const k=statusSchluessel(st);
  if(k==="storniert")return{zaehlt:false,lohn:false,zuschl:false,fuel:false,pending:false,label:"Storniert"};
  // « Ausfallschicht nicht bezahlt » est la graphie des classeurs ; `excel.js`
  // la traduit a l import, mais une donnee entree par une autre porte ne
  // passe pas par la, et « nicht bezahlt » ne doit JAMAIS tomber dans la
  // branche « bezahlt » ni dans la branche finale qui paie.
  if(k==="ausfallschicht unbezahlt"||k==="ausfallschicht nicht bezahlt")
    return{zaehlt:false,lohn:false,zuschl:false,fuel:false,pending:false,label:"Ausfall · unbezahlt"};
  if(k==="ausfallschicht bezahlt")return{zaehlt:true,lohn:true,zuschl:false,fuel:false,pending:false,label:"Ausfall · bezahlt"};
  if(k==="ausfallschicht")return{zaehlt:false,lohn:false,zuschl:false,fuel:false,pending:true,label:"Ausfall · Entscheidung offen"};
  return{zaehlt:true,lohn:true,zuschl:true,fuel:true,pending:false,label:""};}

export function effektiveZelle(pd){
  const z=pd||{};
  const ab=clean(z.abgerechnet);
  if(ab)return{name:ab,maId:clean(z.abMaId),quelle:"abgerechnet"};
  const gm=clean(z.gemeldet);
  if(gm)return{name:gm,maId:clean(z.maId),quelle:"gemeldet"};
  return{name:"",maId:"",quelle:null};
}

export function schnappschuss(e,monday){const dd=monday?dayDate(monday,e.tag):null;
  return{d:dd?isoDay(dd):"",u:e.uhrzeit||"",b:e.baustelle||"",t:e.tp||"",f:e.funktion||""};}

export const sKey = (e) => `b${e.block}:t${e.tag}:p${e.pi}`;

export function gehoertZu(e, wer) {
  if (!wer) return true;
  if (typeof wer === "string") return gleicherName(e.name, wer);
  const zelle = String((e && e.maId) || "").trim();
  const sitzung = String(wer.maId || "").trim();
  if (zelle && sitzung) return zelle === sitzung;
  return gleicherName(e.name, wer.name);
}

/** « nicht berechnet » : la valeur de `net` quand aucune règle de paie n'est injectée (jamais un 0 inventé). */
export const NICHT_BERECHNET = null;

export function weekEinsaetzeKern(week,u){const{netMinutes,statusWirkung,effektiveZelle,durchfuehrungStatus,istBestandGeschuetzt,torBestaetigt}=u;const TOR=u.tor(),DURCHFUEHRUNG_GELADEN=u.durchfuehrungGeladen(),NICHT_DURCHGEFUEHRT=u.nichtDurchgefuehrt,NICHT_BESTAETIGT=u.nichtBestaetigt,BESTAETIGUNG_PFLICHT_AB=u.pflichtAb;const out=[];if(!week)return out;
  (week.blocks||[]).forEach((b,bi)=>{if(!b)return;for(let d=0;d<7;d++){const D=(b.days&&b.days[d])||{};
    if(!(tagGeplant(D)||(b.titles&&b.titles[d])))continue;
    const[von,bis]=splitUhrzeit(D.uhrzeit);
    // l-woche 3 (11.11.2026) · LENTEUR : le net, le titre et la protection du Bestand ne dépendent que du JOUR du Kasten — calculés une fois par jour (à la première personne), plus une fois par personne. Mesuré sur 1 260 Einsätze : la moitié du temps partait dans `netMinutes`.
    let netTag=-1,bstTag=null,geschuetztTag=null,pflichtTag=null;
    (b.pers||[]).forEach((p,pi)=>{const pd=(p&&p.perDay&&p.perDay[d])||{};
      const gm=clean(pd.gemeldet),ab=clean(pd.abgerechnet);
      // W1 (29.09.2026) : la regle « abgerechnet prime » n'est plus ecrite
      // ici — elle est dans `effektiveZelle`, seule. `name` vaut exactement
      // ce qu'il valait (`ab||gm`) ; ce qui s'AJOUTE, c'est l'identifiant
      // effectif, que `stornoNotifikationen` lisait deja sous le nom `e.maId`
      // et que PERSONNE ne posait : la cloche d'une annulation retombait donc
      // toujours sur la resolution par le nom, donc sur le premier homonyme.
      const eff=effektiveZelle(pd);
      const name=eff.name;if(!name)return;
      // CORRECTION 08.08 (S001) : `weekTag` MANQUAIT sur l'Einsatz. La clé d'un
      // Leistungsnachweis est `tag|bloc|jour` — sans le tag de semaine, tout
      // consommateur devait le deviner. abschlussPruefung se rabattait sur
      // `e.tag`, un INDEX DE JOUR : la clé valait « 0|0|0 » au lieu de
      // « KW33|0|0 », et aucun LN déposé n'était jamais retrouvé.
      const e={id:`${week.tag}_${bi}_${d}_${pi}`,weekTag:week.tag,tag:d,name,gm,ab,
        // W1 : l'identifiant de la personne EFFECTIVE (`abMaId` si quelqu'un
        // est substitue, `maId` sinon) et d'ou il vient. Une semaine ancienne
        // n'en porte pas : le champ vaut "" et l'appelant retombe sur le nom,
        // comme partout ailleurs (U0.1). Jamais `null` pour dire « vide ».
        maId:eff.maId,personQuelle:eff.quelle,
        funktion:normFunktion(pd.funktion),
        // 17.09.2026 : la seconde fonction voyage avec l'Einsatz pour l'ÉCRAN et
        // le Nachweis ; la paie (`rateFor`, compteurs par code) ne lit que `funktion`.
        zweitfunktion:normFunktion(pd.zweitfunktion),von,bis,
        net:netTag>=0?netTag:(netTag=(von&&bis)?netMinutes(von,bis,dayDate(week.monday,d),D.uhrzeit):0),   // LN-OPTIMIERUNG ③ : die Pause des Plans (« … P45 »)
        // même garde qu'au-dessus : un bloc peut porter des jours SANS titres
        // (le titre se saisit après l'horaire) — le chantier s'appelle alors « — ».
        baustelle:bstTag!=null?bstTag:(bstTag=((b.titles&&(b.titles[d]||b.titles.find(Boolean)))||"—")),
        kunde:D.kunde,anr:clean(D.anr),tp:D.tp||"",ap:D.ap||"",
        // n°107 : les numéros de facturation voyagent avec l'Einsatz.
        pnr:clean(D.pnr),shareId:clean(D.shareId),sap:clean(D.sap),
        auto:isX(pd.auto),ln:isX(D.ln),lo:isX(D.lo),re:isX(D.re),
        status:D.status,kritisch:clean(D.kritisch).toUpperCase()==="JA",block:bi,pi,uhrzeit:D.uhrzeit,wirk:null};
      // F1 · 29.09.2026 (Z3) — MESURE, ET CE N'EST PAS UNE OMISSION.
      // Le `sid` de la cellule NE voyage PAS avec l'Einsatz, et l'y mettre
      // n'est pas une ligne à ajouter : `unpackWeek` en DÉRIVE un
      // (`sidFuer("", tag, bi, d)`) pour toute semaine écrite avant F1, si
      // bien qu'une semaine construite en mémoire et la MÊME semaine relue du
      // magasin ne portent pas le même `sid`. Essayé le 29.09 : vingt bancs
      // d'aller-retour (`lauf500.querschnitt`, `sollist.f01`) l'ont attrapé
      // aussitôt — et ils avaient raison, la différence est réelle. La rendre
      // muette en les modifiant aurait été affaiblir la seule mesure qui la
      // voit. La question appartient à F1 ; elle est posée, pas tranchée ici.
      const dst=durchfuehrungStatus(week.tag,name,bi,d,pi);
      const nd=dst==="nicht_durchgefuehrt";
      // Test final 10.08 — LE CONSTAT POSITIF VOYAGE AVEC L'EINSATZ.
      // Le Prüfassistent du Lohn portait une règle de sévérité « hoch » — donc
      // BLOQUANTE pour la clôture — qui testait `durchgefuehrt === false`. Ce
      // champ n'était construit NULLE PART : la règle ne pouvait pas se
      // déclencher, et un mois plein d'heures que l'Einsatzleitung n'avait
      // jamais constatées se clôturait sans un mot. Dormante depuis sa
      // naissance, repérée le 09.08, réveillée ici.
      // `false` = aucun Nachweis positif (offen OU nicht_durchgefuehrt) — c'est
      // exactement ce que dit le texte de la règle.
      e.durchgefuehrt=dst==="durchgefuehrt"; if(DURCHFUEHRUNG_GELADEN&&dst==="offen")e.konstatOffen=true; // D2 : lu par lib/lohn.js#konstatOffen — posée seulement quand vraie, la forme de l'Einsatz ne change pas ailleurs
      const basis=nd?NICHT_DURCHGEFUEHRT:statusWirkung(D.status);
      // …et elle voyage avec l'Einsatz, pour que le Lohn n'ait pas à la refaire.
      e.bestandGeschuetzt=geschuetztTag!=null?geschuetztTag:(geschuetztTag=istBestandGeschuetzt(week.monday,e));
      // La porte ne juge que ce qui compterait : un Storniert reste Storniert.
      // `unbestaetigt` garde la Schicht VISIBLE pour être confirmée — sans ce
      // drapeau, exclue des listes de Bestätigung, elle ne pourrait plus
      // jamais le devenir.
      //
      // Test final 09.08 · S-073 — L'AUSFALL PAYÉ N'ATTEND PAS DE PROMESSE.
      // Une Ausfallschicht BEZAHLT est une Schicht annulée que la maison paie
      // quand même : ses heures viennent de la DÉCISION d'annuler, pas de
      // l'engagement du Mitarbeiter. Le cahier le dit (§2.7), l'écran l'écrit
      // (« Ausfall (bezahlt) = Grundlohn »), et `zaehltMit` portait déjà
      // l'exemption — mais MORTE : cette porte remplaçait `wirk` par
      // NICHT_BESTAETIGT (lohn:false) en amont, donc `zaehltMit` sortait sur
      // son premier `if (!w.lohn)` et `istAusfallBezahlt`, qui relit `wirk`,
      // répondait faux pour la même raison. Mesuré en production : 7:30 h et
      // 135,00 € jamais versés, en silence.
      // L'exemption vit maintenant ICI, à la porte — le seul endroit qui
      // gouverne. La Schicht reste confirmable (son `zaehlt` la garde dans
      // `wochenStatus`) : on ne lui retire rien, on cesse de la punir.
      const ausfallBezahlt=!nd&&basis.lohn&&!basis.zuschl;
      // n°110 : la question « cette Schicht devait-elle être confirmée ? » ne
      // se répond QU'ICI — `basis`, `nd` et `ausfallBezahlt` n'existent nulle
      // part ailleurs, et `e.wirk` est remplacé deux lignes plus bas quand la
      // promesse manque. Sans ce drapeau, un lecteur en aval doit deviner, et
      // il devine mal : mon premier essai ne savait montrer que les Schichten
      // NON confirmées — l'écran d'arbitrage n'affichait alors que la mauvaise
      // nouvelle, et taisait la bonne.
      e.zusagePflicht=!nd&&!ausfallBezahlt&&basis.zaehlt;
      if(e.zusagePflicht&&TOR&&pflichtTag==null){const dd=week.monday?dayDate(week.monday,d):null;pflichtTag=!!dd&&isoDay(dd)>=(TOR.ab||BESTAETIGUNG_PFLICHT_AB);}
      if(e.zusagePflicht&&TOR&&pflichtTag&&!torBestaetigt(week.tag,e,week.monday,true)){e.wirk=NICHT_BESTAETIGT;e.unbestaetigt=true;}
      else e.wirk=basis;
      out.push(e);});}});
  return out;}

/** L'environnement SANS la paie : ni minutes (NICHT_BERECHNET), ni porte de confirmation, ni constat lu (« offen »). */
export const OHNE_PAIE = Object.freeze({
  netMinutes: () => NICHT_BERECHNET, statusWirkung, effektiveZelle,
  durchfuehrungStatus: () => "offen", durchfuehrungGeladen: () => false, nichtDurchgefuehrt: null,
  istBestandGeschuetzt: () => false, tor: () => null, torBestaetigt: () => true, nichtBestaetigt: null, pflichtAb: "",
});
/** Sans la paie : `net` vaut NICHT_BERECHNET pour TOUT Einsatz (le corps pose 0 à un jour sans horaire ; sans paie, rien n'est compté). */
export const weekEinsaetzeOhnePaie = (week) => weekEinsaetzeKern(week, OHNE_PAIE).map((e) => { e.net = NICHT_BERECHNET; return e; });

export const alleSchichtenVonKern = (week, name, maId = null, weekEinsaetze = weekEinsaetzeOhnePaie) =>
  weekEinsaetze(week).filter((e) => (e.wirk.zaehlt || e.unbestaetigt) && (!name || gehoertZu(e, name)))
    // LAUF 4 · M3 : sous la clé d'un nom de cellule, un homonyme d'un AUTRE maId
    // n'entre pas dans ce que la personne couvre.
    .filter((e) => !maId || !e.maId || String(e.maId).trim() === String(maId).trim())
    // I157d (ma:sicht_nur_ich_1219, AUS = rien) : AN, avec un maId d'appelant, une case SANS maId (l'homonyme) n'est pas à lui ;
    // et chaque Schicht porte le maId de sa case, pour que le magasin trie un geste du MA calculé sans maId (cloche, befehle l. 223).
    .filter((e) => !maId || !nurIchAn() || meineId(e.maId, maId))
    .map((e) => (nurIchAn() ? { schichtKey: sKey(e), snap: schnappschuss(e, week.monday), maId: String(e.maId || "").trim() || null }
      : { schichtKey: sKey(e), snap: schnappschuss(e, week.monday) }));;
