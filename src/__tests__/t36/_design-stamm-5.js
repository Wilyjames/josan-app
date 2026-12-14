// T36 → FAUTE design-stamm-5 (12.11.2026, M2.smart-f4) — LES CORRECTIONS VOULUES APRÈS LE DÉPLACEMENT.
// E1 et E2 prouvent que Stammdaten a quitté App.jsx À COMPORTEMENT ÉGAL. design-stamm-5 change ensuite, EXPRÈS,
// cinq endroits de StammdatenSchirm.jsx (la dispense héritée d'App.jsx, levée) :
//   · 2 × `fontSize:13` → `fontSize:"var(--fs-md)"` (même 13 px, par l'échelle) ;
//   · 3 champs Kraftstoff en lecture seule `<input type="number">` → `ZahlFeld` (la virgule allemande).
// Les deux preuves ramènent ces cinq endroits, et SEULEMENT eux, à leur forme d'avant, puis jugent le reste
// octet pour octet contre les fixtures de la base. Chaque remplacement doit se trouver le NOMBRE EXACT de fois.
const TITEL = 'title={tt("Wird im Modul Kraftstoff geändert (Auswertung › Woche)")}';

/** E1 : le texte. */
export const DESIGN_STAMM_5_TEXT = [
  { neu: 'style={{fontSize:"var(--fs-md)"}}', alt: "style={{fontSize:13}}", anzahl: 2 },
  { neu: '<ZahlFeld className="inp" nachkomma={2} value={sd.verbrauch} readOnly disabled ' + TITEL, alt: '<input className="inp" type="number" value={sd.verbrauch} readOnly disabled ' + TITEL, anzahl: 1 },
  { neu: '<ZahlFeld className="inp" nachkomma={2} value={sd.verbrauchBus??12} readOnly disabled ' + TITEL, alt: '<input className="inp" type="number" step="0.1" value={sd.verbrauchBus??12} readOnly disabled ' + TITEL, anzahl: 1 },
  { neu: '<ZahlFeld className="inp" nachkomma={3} value={sd.preis} readOnly disabled ' + TITEL, alt: '<input className="inp" type="number" step="0.01" value={sd.preis} readOnly disabled ' + TITEL, anzahl: 1 },
  // F1 · VT2609 #26 (train 41, M2.a2-durch, 14.11.2026) : « startSuche », vide par défaut, sème la recherche des Mitarbeiter
  // (stammdaten:start_suche). Sans lui l'écran est celui d'avant ; les deux endroits, et seulement eux, ramenés ici.
  { neu: 'onZiel=null,startSuche="",toast', alt: "onZiel=null,toast", anzahl: 1 },
  // T44-I1 (16.11.2026, M6.DIAG) : fehler:klartext_breit enveloppe le motif d'échec de loadKonten ; l'enveloppe, et seulement elle, ramenée ici.
  { neu: 'setKontenFehler(klartextBreit((e&&e.message)||tt("Dieser Bereich konnte nicht geladen werden.")))', alt: 'setKontenFehler((e&&e.message)||tt("Dieser Bereich konnte nicht geladen werden."))', anzahl: 1 },
  { neu: 'const [maSuche,setMaSuche]=useState(startSuche||"");   /* F1 VT2609 #26 (stammdaten:start_suche) : l\'hôte ouvre les Stammdaten sur la personne du Zahlen-Cockpit ; sans elle, "" comme avant */ const', alt: 'const [maSuche,setMaSuche]=useState(""); const', anzahl: 1 },
  // HOTFIX 21.11 (M8, m8/nuit-schreibrechte-karten-1121) : « Schreibrechte » était VIDE au téléphone — le tableau passe en
  // cartes (ts-karten / tbl-karten, data-lbl) comme les trois tableaux a2-stamm ; ces trois endroits, et seulement eux, ramenés ici
  // (la cellule du domaine reste à l'octet : banc agenten-bauB ⑥).
  { neu: '{rechteOffen?<div className="table-scroll ts-karten"><table className="tbl tbl-karten tbl-schreibrechte">{/* HOTFIX 21.11 (M8) : vide au téléphone (min-width:max-content) → cartes sous 620 px */}', alt: '{rechteOffen?<div className="table-scroll"><table className="tbl">', anzahl: 1 },
  { neu: '<td data-lbl={tt("Rollen")}><div style={{display:"flex",flexWrap:"wrap",gap:8}}>', alt: '<td><div style={{display:"flex",flexWrap:"wrap",gap:8}}>', anzahl: 1 },
  { neu: '<td data-lbl="">{eigen&&<button className="linkbtn" onClick={()=>rechteStandard(b)}>', alt: '<td>{eigen&&<button className="linkbtn" onClick={()=>rechteStandard(b)}>', anzahl: 1 },
  // lenteur-1118 (18.11.2026, M3.lent) : perf:stamm_ma_zeilen (AUS) enveloppe chaque ligne du tableau Mitarbeiter dans StammMaZeile
  // (éteinte : les enfants tels quels, même DOM — E2 le juge) et annonce la fiche neuve ; les trois endroits, et seulement eux, ramenés ici.
  { neu: '!maPasst(m,maSuche)?null:(<StammMaZeile key={m.id||i} rang={i} id={m.id}>{[<tr key={m.id||i} data-ma=', alt: '!maPasst(m,maSuche)?null:([<tr key={m.id||i} data-ma=', anzahl: 1 },
  { neu: '</td></tr>):null]}</StammMaZeile>))}</tbody></table></div>', alt: '</td></tr>):null]))}</tbody></table></div>', anzahl: 1 },
  // hf-lenteur-2-7 (19.11) : l'annonce de la fiche neuve se fait au seul appel de neueFicheZeigen (même ordre, même effet), pour
  // laisser intacte la ligne de neueFicheZeigen que NOMS-4 ramène.
  { neu: 'stammMaZeileSofort(m.id);neueFicheZeigen(m.id);};', alt: 'neueFicheZeigen(m.id);};', anzahl: 1 },
  // Z1 audit-fix 13.12 (audit B HAUT 2) : la trace « mitarbeiter_entfernt » n'emporte plus le Stundenlohn ; la ligne, et seulement elle, ramenée ici (aucun DOM).
  { neu: '/* Z1 audit-fix 13.12 (audit B HAUT 2) : plus de stundenlohn dans la trace — le journal n\'emporte pas de donnée de paie */}}).catch(()=>{});', alt: 'stundenlohn:(m&&m.id&&sd.loehne&&sd.loehne[m.id])?sd.loehne[m.id].std??null:null}}).catch(()=>{});', anzahl: 1 },
  // L8 v2 (30.11.2026, C50) : lohn:austritt_glocke_1130 (AUS) — l'Austritt prévient la paie (stammdaten/austrittLohnGlocke.js) ;
  // les deux lignes ajoutées après la trace « mitarbeiter_entfernt », et seulement elles, retirées ici.
  { neu: 'null:null}}).catch(()=>{});\n      // L8 v2 (30.11, C50) : sous lohn:austritt_glocke_1130 (AUS), la Lohnbuchhaltung apprend l\'Austritt (jour, mois, alerte mois clos) — austrittLohnGlocke.js\n      if(m&&m.id)austrittLohnMelden({maId:m.id,name:m.name||null,datum:stichtag}).catch(e=>console.warn("[stamm] Austritt-Glocke Lohn",e));\n', alt: 'null:null}}).catch(()=>{});\n', anzahl: 1 },
  // F4 vague 3 (30.11.2026, C50) : verwaltung:onboarding_checkliste_1130 (AUS) — la checklist d'onboarding (stammdaten/OnboardingCheckliste.jsx,
  // rendue à côté de FicheLueckenHinweis ; AUS : null, même DOM — E2 le juge) ; l'élément ajouté, et seulement lui, retiré ici.
  { neu: '<OnboardingCheckliste sd={sd} maFunktionen={vwFn.laedt?null:vwFn.maFunktionen} laedt={!!vwFn.laedt} heute={heuteIso()} kontoStand={(isAdmin||darfEinladen)?einladeStand:null}/>{/* F4 vague 3 (30.11, C50) : la checklist d\'onboarding, sous verwaltung:onboarding_checkliste_1130 (AUS : rien) */}', alt: "", anzahl: 1 },
  // Z1 F5b (13.12.2026) : zwilling:modul_verhalten_1213 (AUS) — le panneau des Stammdaten (zwillingRegler/verhalten/PersonalZwilling.jsx, AUS : null, même DOM — E2 le juge) ; l'élément ajouté, et seulement lui, retiré ici.
  { neu: '<StammZwilling sd={sd} weeks={data.weeks} vw={vwFn} qualis={qualis}/>', alt: '', anzahl: 1 },
];

/** E2 : le DOM. Les trois champs Kraftstoff, dans leur ordre d'écran ; `alt(wert)` = la balise d'avant pour la
 *  même valeur (un `<input type="number">` sans valeur n'écrivait pas d'attribut `value`). 0 ou 3 occurrences. */
const TITEL_HTML = 'title="Wird im Modul Kraftstoff geändert (Auswertung › Woche)"';
const esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const NEU_HTML = new RegExp(esc('<input class="inp" readOnly="" disabled="" ' + TITEL_HTML + ' type="text" inputMode="decimal" autoComplete="off" lang="de" value="') + '([^"]*)"/>', "g");
const ALT_HTML = [
  (w) => '<input class="inp" type="number" readOnly="" disabled="" ' + TITEL_HTML + (w ? ` value="${w}"` : "") + "/>",
  (w) => '<input class="inp" type="number" step="0.1" readOnly="" disabled="" ' + TITEL_HTML + (w ? ` value="${w}"` : "") + "/>",
  (w) => '<input class="inp" type="number" step="0.01" readOnly="" disabled="" ' + TITEL_HTML + (w ? ` value="${w}"` : "") + "/>",
];
export function designStamm5Html(html) {
  const treffer = [...html.matchAll(NEU_HTML)];
  if (treffer.length !== 0 && treffer.length !== 3) throw new Error(`design-stamm-5 : ${treffer.length} champs Kraftstoff rendus, 0 ou 3 attendus`);
  let i = 0;
  // Les valeurs des fixtures sont entières ou vides (« 12 ») : la forme allemande et la forme d'avant coïncident.
  return html.replace(NEU_HTML, (_m, w) => { if (/[,.]/.test(w)) throw new Error(`design-stamm-5 : valeur « ${w} » non entière, comparaison non déclarée`); return ALT_HTML[i++](w); });
}
