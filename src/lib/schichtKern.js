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
import { normFunktion, funktionsSchluessel } from "./funktionen.js";
import { bestaetigungErneutNoetig } from "../modules/bestaetigung/versionierung.js";
import { tagGeplant } from "./tagMarken.js";
import { nurIchAn, meineId } from "../modules/maHeute/nurIch1219.js";
import { wochenEintrag, a22LesenAn, wochenEintragFusion } from "./wochenEintrag.js";
import { zellEintrag, mitFicheEintrag } from "../modules/bestaetigung/zellnameFiche.js";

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

// ============================================================
//  L9b statusVon (21.12.2026, décision du Chef : « Tant que c'est dans le concept, ça doit être accepté. ») — déplacées MOT POUR MOT :
//  de lib/woche.js : fpEsc, fpTeile, fpAltAnkern, fingerprint, normZeit, normOrt, normFeld, gleicherFingerprint ;
//  de modules/bestaetigung/logic.js : vergleicheSchnappschuss, leseLegacyConf, statusFuer. Les anciens fichiers les réexportent.
// ============================================================
// F-PLAN-12 · les cinq champs étaient collés par un « | » BRUT. Une Baustelle
// qui en porte un (« Strecke 6340 | km 12 ») décalait tout : la fonction se
// comparait au Treffpunkt, et changer un homme de Sicherungsposten à
// Bahnübergangsposten ne se voyait plus — sa confirmation restait acquise.
// Le séparateur s'échappe donc, lui et la contre-oblique qui l'échappe.
// Une empreinte dont aucun champ ne porte « | » ni « \ » s'écrit EXACTEMENT
// comme avant : tout le parc déjà enregistré reste lisible tel quel.
const fpEsc=(v)=>String(v??"").replace(/\\/g,"\\\\").replace(/\|/g,"\\|");
/** Les champs d'une empreinte, « \| » et « \\ » rendus à leur caractère. */
const fpTeile=(v)=>{const s=String(v??"");const out=[];let cur="";
  for(let i=0;i<s.length;i++){const c=s[i];
    if(c==="\\"&&i+1<s.length){cur+=s[++i];continue;}
    if(c==="|"){out.push(cur);cur="";continue;}
    cur+=c;}
  out.push(cur);return out;};
/** Une empreinte ÉCRITE AVANT l'échappement, dont un champ portait « | », se
 *  relit en ancrant les positions sûres — date et heure par le début, fonction
 *  et Treffpunkt par la fin — et en rendant le reste à la Baustelle. La
 *  confirmation déjà donnée reste ainsi reconnue : on ne redemande pas un mot
 *  à un homme parce que le format a changé sous lui. */
const fpAltAnkern=(t)=>{if(t.length<=5)return t;const r=t.slice(2),f=r.pop(),tp=r.pop();return[t[0],t[1],r.join("|"),tp,f];};
export const fingerprint=(snap)=>snap?[snap.d,snap.u,snap.b,snap.t,snap.f||""].map(fpEsc).join("|"):"";

// ---------- §3.4 : ce qui change VRAIMENT une Schicht ----------
// « Une correction administrative sans impact n'annule pas la confirmation. »
// Les deux moitiés de la phrase comptent autant : redemander une confirmation
// pour un espace en trop dans « 07:00 - 15:00 » apprend au Mitarbeiter à
// cliquer sans lire — et le jour où l'horaire change vraiment, il clique
// sans lire.
/** Une heure se lit pareil écrite « 7:00-15:00 », « 07:00 - 15:00 » ou
 *  « 07.00–15.00 ». Ce n'est pas un changement de Schicht. */
export function normZeit(v){return String(v??"").replace(/\s+/g,"").replace(/[.]/g,":")
  .replace(/[–—]/g,"-").replace(/\b(\d):/g,"0$1:").toLowerCase();}
/** Un lieu ne change pas parce qu'on corrige une majuscule ou un double
 *  espace. Il change quand c'est un AUTRE lieu. */
export function normOrt(v){return clean(v).replace(/\s+/g," ").toLowerCase();}
export function normFeld(feld,wert){
  if(feld==="u")return normZeit(wert);
  if(feld==="f")return funktionsSchluessel(wert);if(feld==="b"||feld==="t")return normOrt(wert);
  return clean(wert).toLowerCase();}
/** Deux empreintes désignent-elles la MÊME Schicht ? La comparaison passe des
 *  deux côtés par la normalisation — les empreintes déjà enregistrées restent
 *  valables, on n'invalide pas tout le parc en déployant.
 *  Les empreintes à QUATRE champs (écrites avant que la fonction n'y entre)
 *  se comparent sans la fonction : ce qui n'a jamais été enregistré ne peut
 *  pas avoir changé. */
export function gleicherFingerprint(a,b){
  const A=fpAltAnkern(fpTeile(a)),B=fpAltAnkern(fpTeile(b));
  const gleich=(i,feld)=>normFeld(feld,A[i])===normFeld(feld,B[i]);
  if(!(gleich(0,"d")&&gleich(2,"b")&&gleich(3,"t")))return false; // 22.10.2026, ordre de Proprietaire (15 h 12, famille clause 553) : l'Uhrzeit (champ u, index 1) ne périme plus une confirmation — l'empreinte stockée la garde, la comparaison l'ignore.
  if(A.length<5||B.length<5)return true; // fonction inconnue d'un côté
  return gleich(4,"f");}

/** Liste ce qui a changé entre la version confirmée et l'actuelle —
 *  alimente le bandeau « Geändert — bitte neu bestätigen ».
 *  §3.4 : la liste vient de `bestaetigungErneutNoetig`, seul juge de ce qui
 *  compte. Deux calculs pour une même question donneraient un bandeau qui
 *  liste un changement là où la porte n'en voit aucun. */
export function vergleicheSchnappschuss(alt, neu) {
  if (!alt || !neu) return [];
  const gruende = bestaetigungErneutNoetig({ alt, neu }).gruende;
  // Quand la Baustelle change, le Treffpunkt change avec elle : le dire deux
  // fois noie l'information qui compte.
  const ortNeu = gruende.some((g) => g.feld === "b");
  return gruende.filter((g) => !(ortNeu && g.feld === "t"))
    .map((g) => ({ feld: g.wort, alt: g.alt, neu: g.neu }));
}

/** "iso" | "iso|whatsapp" → { st:'bestaetigt', ts, v:null } (sans version :
 *  comportement v1 exact, pas de détection de changement). */
export function leseLegacyConf(val) {
  if (!val || typeof val !== "string") return null;
  const [ts, quelle] = val.split("|");
  return { st: "bestaetigt", ts: ts || "", v: null, snap: null, quelle: quelle || "app" };
}

/** Fusionne l'entrée v1 (semaine entière) et l'entrée tri-état (par Schicht).
 *  L'horodatage le plus récent fait foi ; un marquage v1 (dispo/WhatsApp)
 *  postérieur à un refus le supplante — et inversement. */
export function statusFuer(e, monday, legacyVal, eintrag, hatConf2Woche = false) {
  const legacy = leseLegacyConf(legacyVal);
  // Cahier §2 : « Une ancienne confirmation ne doit jamais confirmer
  // automatiquement les futures planifications. » Si la semaine possède une
  // entrée tri-état et que CETTE Schicht n'y figure pas, elle a été ajoutée
  // APRÈS — l'entrée v1 « semaine entière » ne la couvre pas : elle repart
  // à « offen », à confirmer séparément.
  if (!eintrag && legacy && hatConf2Woche) return { st: "offen", ts: null, neuNachBestaetigung: true };
  let E = eintrag || null;
  if (!E) E = legacy;
  // Last-write-wins SYMÉTRIQUE (Wortlaut 18.07 : la dernière décision gagne,
  // quelle que soit la source) : l'entrée à l'horodatage le plus récent fait foi.
  else if (legacy && String(legacy.ts || "") > String(E.ts || "")) E = legacy;
  if (!E) return { st: "offen", ts: null };
  // Test final 09.08 · S-005 — LA CONFIRMATION VERSIONNÉE ÉTAIT DÉSARMÉE PAR
  // LA PROJECTION DE SA PROPRE DÉCISION.
  //
  // Un marquage v1 (`state:conf`) est une marque de SEMAINE : il ne porte
  // aucune empreinte (`leseLegacyConf` rend v:null, snap:null). Or chaque
  // confirmation écrit d'abord l'entrée tri-état, PUIS sa projection v1 — une
  // demi-seconde plus tard, donc avec un horodatage plus récent. Le
  // last-write-wins choisissait donc systématiquement l'entrée sans empreinte,
  // et le contrôle « la Schicht a-t-elle bougé depuis ? » ne s'exécutait
  // jamais : on pouvait déplacer une Schicht de 20:00 à 22:00, tout le monde
  // restait vert et les heures continuaient de compter.
  //
  // Le LWW garde tout son sens quand les deux sources disent des choses
  // DIFFÉRENTES. Quand elles disent la même — bestätigt et bestätigt — il n'y
  // a pas de conflit de décision : seule l'une des deux sait à quelle version
  // elle se rapporte. On lui emprunte donc son empreinte.
  if (E !== eintrag && eintrag && E.st === "bestaetigt" && eintrag.st === "bestaetigt"
    && E.v == null && eintrag.v != null)
    E = { ...E, v: eintrag.v, snap: eintrag.snap, aktuelleVersion: eintrag.aktuelleVersion };

  if (E.st === "bestaetigt") {
    // Règle verte : bestätigt vaut à la version confirmée.
    if (E.aktuelleVersion != null && E.v != null && !gleicherFingerprint(E.v, E.aktuelleVersion))
      return { ...E, st: "geaendert", aenderungen: E.aenderungen || [] };
    if (E.v != null && E.snap) {
      const neu = schnappschuss(e, monday);
      if (!gleicherFingerprint(fingerprint(neu), E.v))
        return { ...E, st: "geaendert", aenderungen: vergleicheSchnappschuss(E.snap, neu) };
    }
    // R34 · B5 (réponse du propriétaire, 27.10) — l'ordre du 22.10 tient : une
    // heure changée ne périme pas la confirmation. Mais elle se VOIT : le
    // statut reste « bestätigt » et porte l'heure confirmée, que l'écran du
    // Mitarbeiter et le Wochenboard marquent « Uhrzeit geändert ».
    const uAlt = E.snap && E.snap.u;
    if (uAlt && normZeit(uAlt) !== normZeit(e && e.uhrzeit))
      return { ...E, st: "bestaetigt", uhrzeitAlt: uAlt, uhrzeitNeu: (e && e.uhrzeit) || "" };
    return { ...E, st: "bestaetigt" };
  }
  // ------------------------------------------------------------
  //  07.11.2026 · PS-02 (audit plan-schicht) — UN REFUS VAUT POUR LA VERSION
  //  REFUSÉE. Le refus (et le « pendeln ») porte désormais l'empreinte de la
  //  Schicht qu'il refuse (kv.antwort). Si la Dispo la modifie ensuite, c'est
  //  une NOUVELLE proposition (Wortlaut 558 ③ « ajoutées ou modifiées ») :
  //  elle repart « offen » — demandée, renvoyée par « Plan senden », cloche.
  //  Ici l'HEURE compte aussi : l'ordre du 22.10 (clause 553 et suivantes,
  //  « ce qui a été bestätigt reste bestätigt ») protège une confirmation ;
  //  un refus « zu früh » suivi d'un nouvel horaire est justement la question
  //  à reposer. Un refus ancien sans empreinte reste un refus (on ne
  //  re-sollicite pas un homme sur une version qu'on ne sait pas comparer).
  // ------------------------------------------------------------
  if ((E.st === "abgelehnt" || E.st === "pendeln") && E === eintrag && E.v != null && E.snap) {
    const neu = schnappschuss(e, monday);
    if (!gleicherFingerprint(fingerprint(neu), E.v) || normZeit(E.snap.u || "") !== normZeit(neu.u || ""))
      return { st: "offen", ts: null, neueVersion: true, vorher: E.st, vorherTs: E.ts || null,
        vorherGrund: E.grund || null, aenderungen: vergleicheSchnappschuss(E.snap, neu) };
  }
  return E; // pendeln / abgelehnt (avec grund éventuel)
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

/** Sans la paie : altesNeinNeuGefragt (qui lit la copie du plan, lib/planKopie.js → lib/woche.js) n'est pas jouée. Un refus ANCIEN sans
 *  empreinte — le seul cas qu'elle juge — se dit NICHT_BEURTEILT, donc « nicht gelesen » ; tout autre cas : false, comme elle. */
export const NICHT_GELESEN_STATUS = "nicht gelesen";
export const NICHT_BEURTEILT = Symbol("nicht beurteilt");
export function altesNeinOhnePaie(week, e, E) {
  if (!E || (E.st !== "abgelehnt" && E.st !== "pendeln") || (E.v != null && E.snap) || !E.ts) return false;
  return NICHT_BEURTEILT;
}
/** Statuts de TOUTE la semaine : Map e.id → statut résolu.
 *  Les Einsätze non zählenden (storniert / Ausfall) sont exclus — pas de
 *  Bestätigung possible (aligné sur la RPC qui refuse un Schicht storniert). */
export function wochenStatusKern(week, conf, conf2, weekEinsaetze, altesNeinNeuGefragt) {
  const map = new Map();
  if (!week) return map;
  const a22 = a22LesenAn();   // HF 19.11 (homonym-lesen) : lu une fois par semaine, pas par Schicht
  for (const e of weekEinsaetze(week)) {
    // `unbestaetigt` (porte de confirmation) : la Schicht ne compte pas ENCORE,
    // mais elle doit rester dans la liste — c'est ici qu'on la confirme.
    if (!e.wirk.zaehlt && !e.unbestaetigt) continue;
    const wk = conf2 && (a22 ? mitFicheEintrag(wochenEintragFusion(conf2, week.tag, e.name, e.maId, a22), conf2, week.tag, e.name, e.maId) : zellEintrag(conf2, week.tag, e.name, e.maId));   // HF 19.11 : la clé par maId (A22) se lit aussi · CONF2-2 (21.11) : AUS = conf2[wKey(cellule)] ; AN : + l'entrée écrite sous la fiche pour cette cellule
    const proSchicht = (wk && wk.schichten) || {};
    // clé exacte (kv, avec pers) puis clé sans pers (backend tables, P3)
    const eintrag = proSchicht[sKey(e)] || proSchicht[`b${e.block}:t${e.tag}`] || null;
    let st = statusFuer(e, week.monday, conf && wochenEintrag(conf, week.tag, e.name, e.maId, a22), eintrag,
      Object.keys(proSchicht).length > 0);
    const neuGefragt = st && st === eintrag ? altesNeinNeuGefragt(week, e, eintrag) : false;
    if (neuGefragt === NICHT_BEURTEILT) st = { st: NICHT_GELESEN_STATUS };   // sans la paie : le cas que seule la copie du plan juge → « nicht gelesen »
    else if (neuGefragt)
      st = { st: "offen", ts: null, neueVersion: true, vorher: eintrag.st, vorherTs: eintrag.ts || null,
        vorherGrund: eintrag.grund || null, aenderungen: [] };
    map.set(e.id, st);
  }
  return map;
}
/** Les statuts de la semaine SANS la paie (Einsätze : weekEinsaetzeOhnePaie). */
export const wochenStatusOhnePaie = (week, conf, conf2) => wochenStatusKern(week, conf, conf2, weekEinsaetzeOhnePaie, altesNeinOhnePaie);
