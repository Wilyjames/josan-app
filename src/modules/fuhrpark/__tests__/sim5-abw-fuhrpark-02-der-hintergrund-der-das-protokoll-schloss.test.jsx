// ============================================================
//  SIM5 · ABW-FUHRPARK-02 — LE FOND QUI FERMAIT UN PROTOCOLE EN SILENCE.
//
//  L'ÉCRAN, trois fois le 22.10 sur SIM5-VA (build index-DDW1eYaE.js,
//  p-rolle-fuhrpark, 1440x900) : un volet Rückgabe proprement rempli
//  (Mitarbeiter, Kilometerstand, Zustand ; `.fp-form-fehler` VIDE) disparaît
//  COMPLÈTEMENT pendant le geste de signature, avant que le bouton
//  « Rückgabe verbindlich unterschreiben » n'ait jamais été cliqué. Après
//  rechargement : 0 ligne Rückgabe, tout le remplissage perdu.
//
//  LA GÉOMÉTRIE, mesurée par une sonde SANS ÉCRITURE (troisième passe) :
//  `.modal.ma-mat-sheet` porte `overflow-y:auto`, 828 px vus pour 1121 px de
//  contenu. `canvas.signatur-pad` occupe {y:808.875, h:150} : sa moitié haute
//  est dans la fenêtre du volet, sa moitié basse non.
//  `document.elementFromPoint(597, 883.9)` — le point de départ d'un geste de
//  signature CENTRÉ sur le canevas — rend `DIV.modal-bg`, pas le canevas.
//
//  LA CAUSE, et c'est elle que ce banc tient : un tracé dont le `mousedown`
//  tombe sur `.modal-bg` et le `mouseup` sur le canevas produit un `click`
//  dont la cible est l'ANCÊTRE COMMUN des deux points — `.modal-bg`
//  lui-même. Le `stopPropagation()` posé sur `.modal.ma-mat-sheet` ne voit
//  JAMAIS passer cet événement : sa cible n'est pas un de ses descendants
//  mais un de ses ASCENDANTS. Le fond portait `onClick={onClose}` : le volet
//  se fermait exactement comme « Abbrechen », sans un mot.
//
//  ⚠ ET L'IDIOME COURANT DE LA MAISON NE SUFFIT PAS ICI. Les vingt autres
//  fonds de volet écrivent `e.target === e.currentTarget && onClose()`. Sur
//  CE geste, la cible du `click` EST le fond : l'égalité est vraie, et le
//  volet se fermerait quand même. Il faut les deux bouts du geste — commencé
//  ET fini sur le fond. La clause ⑨ le mesure explicitement, pour que
//  personne ne « simplifie » ce correctif vers l'idiome.
//
//  CE BANC N'OUVRE AUCUN NAVIGATEUR, et il n'en a pas besoin : la décision
//  mesurée est celle des gestionnaires, pas celle du moteur de rendu. Aucune
//  dépendance ajoutée — les crochets de React sont doublés (comme le banc
//  `lot522-notify-abweisung-gerendert`), le composant est APPELÉ, son arbre
//  d'éléments parcouru, et les gestionnaires RÉELS reçoivent la séquence
//  `mousedown` / `mouseup` / `click` telle que le DOM la produit (cible du
//  `click` = plus proche ancêtre commun, bullage arrêté par
//  `stopPropagation`).
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

const krochen = vi.hoisted(() => ({ zustaende: [], refs: [], i: 0, j: 0 }));
vi.mock("react", async (orig) => {
  const vrai = await orig();
  return {
    ...vrai,
    useState: (anfang) => {
      const i = krochen.i++;
      if (!(i in krochen.zustaende)) krochen.zustaende[i] = typeof anfang === "function" ? anfang() : anfang;
      return [krochen.zustaende[i], (v) => { krochen.zustaende[i] = typeof v === "function" ? v(krochen.zustaende[i]) : v; }];
    },
    useRef: (anfang) => {
      const j = krochen.j++;
      if (!(j in krochen.refs)) krochen.refs[j] = { current: anfang };
      return krochen.refs[j];
    },
    useEffect: () => {},
    useMemo: (f) => f(),
    useCallback: (f) => f,
  };
});

const { default: FahrzeugProtokollSheet } = await import("../components/FahrzeugProtokollSheet.jsx");

// ------------------------------------------------------------
//  L'ARBRE : le composant est appelé, et son arbre d'éléments devient des
//  nœuds qui portent leur parent. Un élément de composant est DÉPLIÉ en
//  l'appelant — c'est ainsi que le `canvas.signatur-pad` de SignaturPad
//  entre dans l'arbre, à sa vraie place : sous `.modal.ma-mat-sheet`.
// ------------------------------------------------------------
const istElement = (x) => !!x && typeof x === "object" && "type" in x && "props" in x;

function baum(el, eltern, aus) {
  if (Array.isArray(el)) { for (const k of el) baum(k, eltern, aus); return; }
  if (!istElement(el)) return;
  if (typeof el.type === "function") {
    // Un composant enfant : on l'appelle. S'il refuse (il attend un vrai DOM,
    // un canevas, une image), son sous-arbre manque — et une clause qui
    // cherchait un nœud dedans rougira, elle ne verdira pas par défaut.
    let innen;
    try { innen = el.type(el.props || {}); } catch { return; }
    baum(innen, eltern, aus);
    return;
  }
  const knoten = { el, eltern, marke: String((el.props && el.props.className) || ""), tag: String(el.type) };
  aus.push(knoten);
  const kinder = el.props && el.props.children;
  if (kinder !== undefined) baum(kinder, knoten, aus);
}

const FAHRZEUG = { id: "FZ-SIM5-VA", kennzeichen: "SIM5-VA", name: "Transporter", notiz: "", tuevBis: "2027-06-30" };
const MITARBEITER = [{ id: "M01", name: "Alice Muster" }];
const FP = {
  protokolle: [{ id: "P-1", fahrzeugId: "FZ-SIM5-VA", art: "uebernahme", km: 120000, ts: "2026-11-02T08:00:00+01:00" }],
  fuehrerscheine: { M01: { nummer: "FS-SIM5-M01", bis: "2030-01-01", klassen: "B" } },
  protokollAnlegen: async () => ({ id: "P-2" }),
};

let geschlossen; let rufe;
function rendern(extra = {}) {
  krochen.i = 0; krochen.j = 0;
  const el = FahrzeugProtokollSheet({
    fahrzeug: FAHRZEUG, fp: FP, mitarbeiter: MITARBEITER, wer: "p-rolle-fuhrpark",
    rolle: "fuhrpark", toast: (s, art) => { rufe.push([s, art]); }, onClose: () => { geschlossen += 1; }, ...extra,
  });
  const knoten = [];
  baum(el, null, knoten);
  return knoten;
}

const finden = (knoten, marke, tag = null) =>
  knoten.find((k) => k.marke.split(/\s+/).includes(marke) && (!tag || k.tag === tag)) || null;

// ------------------------------------------------------------
//  LE GESTE : exactement ce que le DOM fait. `mousedown` bulle depuis son
//  point, `mouseup` depuis le sien, puis le `click` part du PLUS PROCHE
//  ANCÊTRE COMMUN des deux. `stopPropagation()` arrête le bullage.
// ------------------------------------------------------------
const pfad = (k) => { const p = []; for (let n = k; n; n = n.eltern) p.push(n); return p.reverse(); };

function gemeinsam(a, b) {
  const pa = pfad(a); const pb = pfad(b); let letzter = null;
  for (let i = 0; i < Math.min(pa.length, pb.length); i += 1) {
    if (pa[i] === pb[i]) letzter = pa[i]; else break;
  }
  return letzter;
}

const NAME = { mousedown: "onMouseDown", mouseup: "onMouseUp", click: "onClick" };

function senden(typ, ziel) {
  let gestoppt = false;
  const stopPropagation = () => { gestoppt = true; };
  for (const n of pfad(ziel).reverse()) {
    const h = n.el.props && n.el.props[NAME[typ]];
    if (typeof h === "function") h({ type: typ, target: ziel.el, currentTarget: n.el, stopPropagation, preventDefault: () => {} });
    if (gestoppt) break;
  }
}

function geste(ab, auf) {
  senden("mousedown", ab);
  senden("mouseup", auf);
  const ziel = gemeinsam(ab, auf);
  if (ziel) senden("click", ziel);
}

function fuellen() {
  // Le remplissage propre de la mesure : Mitarbeiter, Kilometerstand, Zustand.
  let k = rendern();
  const felder = k.filter((x) => (x.tag === "input" || x.tag === "textarea") && x.el.props && x.el.props.onChange);
  const ma = felder.find((x) => x.el.props.list === "fz-prot-ma");
  // AUD-D10-301 (04.11.2026) : le km est un ZahlFeld — un champ texte à clavier décimal, plus `type="number"`.
  const km = felder.find((x) => x.el.props.inputMode === "decimal");
  const zustand = felder.find((x) => x.tag === "textarea");
  expect(ma && km && zustand, "les trois champs de la mesure").toBeTruthy();
  ma.el.props.onChange({ target: { value: "Alice Muster" } });
  km.el.props.onChange({ target: { value: "121500" } });
  zustand.el.props.onChange({ target: { value: "sauber, keine neuen Kratzer" } });
  k = rendern();
  return k;
}

beforeEach(() => { krochen.zustaende = []; krochen.refs = []; krochen.i = 0; krochen.j = 0; geschlossen = 0; rufe = []; });

describe("SIM5 · ABW-FUHRPARK-02 · le fond d'un volet qui porte une signature", () => {
  it("⑧ la géométrie mesurée : le canevas est sous le volet, et le volet est sous le fond — leur ancêtre commun EST le fond", () => {
    const k = rendern();
    const fond = finden(k, "modal-bg");
    const volet = finden(k, "ma-mat-sheet");
    const pad = finden(k, "signatur-pad", "canvas");
    expect(fond, ".modal-bg").toBeTruthy();
    expect(volet, ".modal.ma-mat-sheet").toBeTruthy();
    expect(pad, "canvas.signatur-pad").toBeTruthy();
    expect(pfad(pad).includes(volet), "le canevas descend du volet").toBe(true);
    expect(pfad(volet).includes(fond), "le volet descend du fond").toBe(true);
    // C'est tout le défaut : la cible du click n'est pas sous le volet, elle
    // est AU-DESSUS — donc hors de portée de son stopPropagation.
    expect(gemeinsam(fond, pad)).toBe(fond);
  });

  it("① le geste de signature qui PART du fond et FINIT sur le canevas laisse le volet OUVERT", () => {
    const k = fuellen();
    const fond = finden(k, "modal-bg");
    const pad = finden(k, "signatur-pad", "canvas");
    geste(fond, pad);
    expect(geschlossen, "le volet s'est fermé pendant la signature").toBe(0);
  });

  it("② TÉMOIN — un VRAI clic sur le fond (mousedown ET mouseup sur le fond) ferme toujours le volet vide", () => {
    const k = rendern();
    const fond = finden(k, "modal-bg");
    geste(fond, fond);
    expect(geschlossen, "le fond ne ferme plus rien").toBe(1);
    // Et il ne dit RIEN : un volet vide n'a pas de saisie à défendre, le
    // correctif ne doit pas inventer un refus là où il n'y a rien à perdre.
    expect(rufe, "un volet vide a parlé pour rien").toEqual([]);
  });

  it("③ le geste inverse (parti du canevas, fini sur le fond) laisse aussi le volet ouvert", () => {
    const k = fuellen();
    const fond = finden(k, "modal-bg");
    const pad = finden(k, "signatur-pad", "canvas");
    geste(pad, fond);
    expect(geschlossen).toBe(0);
  });

  it("④ TÉMOIN — un clic franc DANS le volet n'a jamais fermé et ne ferme pas", () => {
    const k = rendern();
    const volet = finden(k, "ma-mat-sheet");
    const champ = k.find((x) => x.tag === "input" && x.el.props && x.el.props.inputMode === "decimal" /* AUD-D10-301 : le km est un ZahlFeld */);
    expect(champ).toBeTruthy();
    geste(champ, champ);
    expect(geschlossen).toBe(0);
    expect(pfad(champ).includes(volet)).toBe(true);
  });

  it("⑤ doctrine n°83 — le fond ne jette pas une saisie en silence : le volet reste ouvert AVEC son motif", () => {
    let k = fuellen();
    expect(finden(k, "fp-form-fehler"), "aucun motif avant le geste").toBeNull();
    const fond = finden(k, "modal-bg");
    geste(fond, fond);
    expect(geschlossen, "une saisie remplie a été jetée par le fond").toBe(0);
    k = rendern();
    const motif = finden(k, "fp-form-fehler");
    expect(motif, ".fp-form-fehler").toBeTruthy();
    expect(String(motif.el.props.children.join ? motif.el.props.children.join("") : motif.el.props.children).length)
      .toBeGreaterThan(10);
    // Et l'ÉCRIT est apparié au TOAST, comme le dit déjà la prise du
    // `speichern` (l.79-83) : « le toast demeure, il alerte, il ne remplace
    // pas l'écrit ». Ici il compte double, car `.fp-form-fehler` vit au BAS
    // du formulaire — c'est-à-dire, à 1440x900 et volet non défilé, sous le
    // bord visible, exactement comme le bouton que la sonde a mesuré à y:1043.
    expect(rufe.length, "aucune alerte").toBe(1);
    expect(rufe[0][1]).toBe("err");
    expect(rufe[0][0]).toBe(motif.el.props.children[1]);
  });

  it("⑥ la saisie SURVIT au refus : rien n'est remis à zéro", () => {
    let k = fuellen();
    geste(finden(k, "modal-bg"), finden(k, "modal-bg"));
    k = rendern();
    const km = k.find((x) => x.tag === "input" && x.el.props && x.el.props.inputMode === "decimal" /* AUD-D10-301 */);
    const zustand = k.find((x) => x.tag === "textarea");
    expect(km.el.props.value).toBe("121500");
    expect(zustand.el.props.value).toBe("sauber, keine neuen Kratzer");
  });

  it("⑦ les sorties NOMMÉES restent des sorties — « Abbrechen » et « × » ferment, saisie ou pas, et rien n'attend un OK", () => {
    let k = fuellen();
    const kreuz = k.find((x) => x.tag === "button" && x.marke.split(/\s+/).includes("m-x"));
    expect(kreuz, "le bouton ×").toBeTruthy();
    kreuz.el.props.onClick({ target: kreuz.el, currentTarget: kreuz.el, stopPropagation: () => {} });
    expect(geschlossen, "le × ne ferme plus").toBe(1);
    k = rendern();
    const abbrechen = k.filter((x) => x.tag === "button" && x.marke.split(/\s+/).includes("btn-ghost")).pop();
    expect(abbrechen, "le bouton Abbrechen").toBeTruthy();
    abbrechen.el.props.onClick({ target: abbrechen.el, currentTarget: abbrechen.el, stopPropagation: () => {} });
    expect(geschlossen, "Abbrechen ne ferme plus").toBe(2);
  });

  it("⑨ GARDE-FOU — l'idiome `target === currentTarget` seul NE suffit pas, et personne ne doit y revenir", () => {
    // Ce que l'idiome courant voit du geste fautif : la cible du click EST le
    // fond. Si le correctif se réduisait à cette égalité, le volet se
    // refermerait — c'est exactement le défaut mesuré au staging.
    const k = fuellen();
    const fond = finden(k, "modal-bg");
    const pad = finden(k, "signatur-pad", "canvas");
    const ziel = gemeinsam(fond, pad);
    expect(ziel, "la cible du click du geste fautif").toBe(fond);
    // donc l'égalité de l'idiome est VRAIE sur ce geste :
    expect(ziel.el === fond.el).toBe(true);
    // et pourtant le volet doit rester ouvert (clause ①). La seule lecture
    // qui sépare les deux cas est celle des DEUX bouts du geste.
    const source = String(FahrzeugProtokollSheet);
    expect(/onMouseDown/.test(source) || /onPointerDown/.test(source), "le fond lit le DÉBUT du geste").toBe(true);
  });
});
