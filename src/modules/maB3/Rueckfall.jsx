import { Component } from "react";
import { grenzeMelden } from "../diagnose/errorLog.js";
// Filet du montage : si l'écran converti plante au rendu, l'écran d'avant s'affiche à sa place.
export default class Rueckfall extends Component {
  constructor(p) { super(p); this.state = { fehler: null }; }
  static getDerivedStateFromError(fehler) { return { fehler }; }
  // APRÈS-A 09.11 : le repli ne se tait plus — le plantage part au journal (client_fehler), plafonné, sans contenu ni pile.
  componentDidCatch(fehler) { const wo = this.ort(); grenzeMelden(fehler, "Rueckfall:" + (wo === "material" ? "material" : wo === "kraftstoff" ? "kraftstoff" : "maB3")); }
  ort() { return this.props.wo; }
  render() { return this.state.fehler ? this.props.fallback : this.props.children; }
}
