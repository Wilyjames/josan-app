// La ligne de montage de la recherche MA (App.jsx, `maSuche&&`) : mêmes props
// que MaSearch ; MQ_SUCHE.blatt choisit la feuille de la palette, sinon l'ancien
// composant (repli).
import MaSearch from "../../components/MaSearch.jsx";
import MaC2Suche from "./MaC2Suche.jsx";
import { MQ_SUCHE } from "./mq.js";

export default function MaC2SucheTor(props) {
  return MQ_SUCHE.blatt ? <MaC2Suche {...props} /> : <MaSearch {...props} />;
}
