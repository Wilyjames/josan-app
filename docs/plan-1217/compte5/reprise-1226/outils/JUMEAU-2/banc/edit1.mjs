import fs from "fs";
const ed=(f,...p)=>{let t=fs.readFileSync(f,"utf8");for(const [a,b] of p){if(t.split(a).length!==2)throw new Error(f+" :: "+a.slice(0,80)+" ×"+(t.split(a).length-1));t=t.replace(a,()=>b);}fs.writeFileSync(f,t);};
ed("src/lib/altWeg1217.js",["/** K8b :",`/** JUMEAU-2 (24.12.2026) : LA règle de « Laufend », une seule pour tout l'écran : un dossier né d'un ancien Ablauf supprimé n'attend plus personne,
 *  il ne se montre ni ne se compte (C2-BLOCKADEN 23.12). Le Monatsabschluss (paie) reste. Clé AUS : toujours faux. */
export function istAltesDossier(kette, karte = null) {
  const m = kette && kette.kontext && kette.kontext.folge && kette.kontext.folge.modell, id = m ? m.id : null;
  return altWegAn(karte) && istAltAblauf(id) && !/lohn/i.test(String(id));
}

/** K8b :`]);
ed("src/modules/tagesbericht/ablaufRepository.js",["import { altWegAn, istAltAblauf } from","import { istAltesDossier as alterDossier } from"],
 ["const alterDossier = (k) => { const id = k.kontext && k.kontext.folge && k.kontext.folge.modell && k.kontext.folge.modell.id; return altWegAn() && istAltAblauf(id) && !/lohn/i.test(String(id)); };\n","//  La règle vit dans lib/altWeg1217.js (istAltesDossier) : la lecture en un seul appel (zwillingNeu/ablaeufe/laden.js) suit la même.\n"]);
ed("src/modules/zwillingNeu/ablaeufe/laden.js",['import { schirmLesen } from "../server/schirm.js";','import { schirmLesen } from "../server/schirm.js"; import { istAltesDossier } from "../../../lib/altWeg1217.js";'],
 ["ketten.filter((k) => k && k.kette === FOLGE)","ketten.filter((k) => k && k.kette === FOLGE && !istAltesDossier(k))"]);
ed("src/lib/zwilling/motorId1217.js",["/** « ablauf#nr »",`/** L'id d'un Ablauf du catalogue comme id de MODÈLE d'un dossier (^[a-z0-9_]{2,40}$) : c'est lui que porte un Ablauf démarré à la main (« + Neu »). */
export function modellId(id) {
  return motorId(String(id == null ? "" : id).trim().toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, ""));
}

/** « ablauf#nr »`]);
ed("src/modules/planspiel1215/host/plan1222/ablaeufe/katalog700.js",['import { werMacht,','import { modellId } from "../../../../../lib/zwilling/motorId1217.js";\nimport { werMacht,'],
 ["vonFrueher: vonFrueher(), je:","vonFrueher: vonFrueher(), vonModell: new Map(ablaeufe.map((a) => [modellId(a.id), a.id])), je:"],
 ["katalogHeute().vonFrueher.get(`${ablauf}#${schritt && schritt.nr}`) || null","katalogHeute().vonFrueher.get(`${ablauf}#${schritt && schritt.nr}`) || katalogHeute().vonModell.get(ablauf) || null"]);
const V="src/modules/tagesbericht/components/AblaufVerwaltung.jsx";
ed(V,['import { tt } from "../../../i18n.js";','import { tt } from "../../../i18n.js"; import { ohneAlteAblaeufe } from "../../../lib/altWeg1217.js";'],
 ["useState(() => !!start || !keinFalschesGruenAn())","useState(() => !!(start && Array.isArray(start.laufend)) || !keinFalschesGruenAn())"],
 ["  const fname = (id)","  const wahl = useMemo(() => ohneAlteAblaeufe(modelle, (m) => m && m.id), [modelle]);   // JUMEAU-2 24.12 : les anciens Abläufe supprimés ne se proposent plus ; `modelle` reste entier (freieKennung)\n  const fname = (id)"],
 ["{modelle && !modelle.length ?","{wahl && !wahl.length ?"],["{(modelle || []).map((m) => (\n            <li","{(wahl || []).map((m) => (\n            <li"]);
ed("src/modules/zwillingNeu/ablaeufe/AblaeufeHost.jsx",
 ["function NeuerAblauf({ heute, onGeste = null }) {\n","function EigenerAblauf({ heute, onGeste = null }) {\n"],
 ["export default function AblaeufeHost(",`/** JUMEAU-2 24.12 : d'abord ce qui peut partir (catalogue et modèles à soi) ; le formulaire d'un modèle neuf est à un clic. Clé hotfix:alt_weg_1217 AUS : le formulaire seul, comme avant. */
function NeuerAblauf({ heute, ich, onGeste, onGestartet }) {
  const [eigen, setEigen] = useState(() => !altWegAn());
  return eigen ? <EigenerAblauf heute={heute} onGeste={onGeste} /> : <NeuStart ich={ich} onGestartet={onGestartet} onEigen={() => setEigen(true)} />;
}
export default function AblaeufeHost(`],
 ["neuer={(nachlesen) => <NeuerAblauf heute={heute} onGeste={nachlesen} />}","neuer={(nachlesen, onGestartet) => <NeuerAblauf heute={heute} ich={ich} onGeste={nachlesen} onGestartet={onGestartet} />}"],
 ["const sicher = (f)",'const NeuStart = faul(() => import("./NeuStart.jsx"));\nconst sicher = (f)']);
let h=fs.readFileSync("src/modules/zwillingNeu/ablaeufe/AblaeufeHost.jsx","utf8"); const i=h.lastIndexOf("\nimport "); const j=h.indexOf("\n",i+1); h=h.slice(0,j)+'\nimport { altWegAn } from "../../../lib/altWeg1217.js";'+h.slice(j); fs.writeFileSync("src/modules/zwillingNeu/ablaeufe/AblaeufeHost.jsx",h);
ed("src/modules/zwillingNeu/ablaeufe/Ablaeufe.jsx",["neuer(holen) : null","neuer(holen, async (id) => { setAnsicht(\"laufend\"); oeffnen(id); setMeldung({ text: tt(\"Ablauf gestartet.\") }); await holen(); }) : null"]);
