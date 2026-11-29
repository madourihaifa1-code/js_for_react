import Etudiant, { Etablissement, info } from './etudiant.js';

const etudiant = new Etudiant('Rami', 33);

document.querySelector('#etudiant').textContent = info(etudiant);
document.querySelector('#etablissement').textContent =
  `Établissement : ${Etablissement}`;
