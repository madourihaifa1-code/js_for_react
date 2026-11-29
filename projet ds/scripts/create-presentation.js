import { mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import pptxgen from 'pptxgenjs'

const pptx = new pptxgen()
pptx.layout = 'LAYOUT_WIDE'
pptx.author = 'EV Tunisia'
pptx.subject = 'Conception et présentation du projet EV Tunisia'
pptx.title = 'EV Tunisia — Localiser, trouver, recharger'
pptx.company = 'EV Tunisia'
pptx.lang = 'fr-FR'
pptx.theme = {
  headFontFace: 'Aptos Display',
  bodyFontFace: 'Aptos',
  lang: 'fr-FR',
}

const W = 13.333
const H = 7.5
const C = {
  ink: '153344',
  green: '087F58',
  bright: '18A873',
  pale: 'EAF6EF',
  paper: 'F7F9F8',
  white: 'FFFFFF',
  text: '294550',
  muted: '77898C',
  line: 'E2EBE7',
  blue: 'EAF3F7',
  gold: 'F5ECD8',
  red: 'D86354',
  dark: '102C3A',
}

function addText(slide, text, x, y, w, h, options = {}) {
  slide.addText(text, {
    x, y, w, h,
    margin: 0,
    breakLine: false,
    fontFace: 'Aptos',
    fontSize: 14,
    color: C.text,
    valign: 'mid',
    ...options,
  })
}

function addShape(slide, type, x, y, w, h, fill, line = fill, extras = {}) {
  slide.addShape(type, {
    x, y, w, h,
    rectRadius: 0.1,
    line: { color: line, transparency: line === fill ? 100 : 0, width: 1 },
    fill: { color: fill },
    ...extras,
  })
}

function addFooter(slide, number, dark = false) {
  const color = dark ? 'B2C7C4' : C.muted
  addText(slide, 'EV TUNISIA  ·  PROJET DE CONCEPTION', 0.68, 7.12, 5, 0.16, {
    fontSize: 8, bold: true, charSpacing: 1.1, color,
  })
  addText(slide, String(number).padStart(2, '0'), 12.13, 7.09, 0.48, 0.19, {
    fontSize: 9, bold: true, color, align: 'right',
  })
}

function addHeader(slide, eyebrow, title, number, dark = false) {
  const main = dark ? C.white : C.ink
  const muted = dark ? 'B8CFCA' : C.muted
  addText(slide, eyebrow.toUpperCase(), 0.7, 0.52, 8, 0.22, {
    fontSize: 9, bold: true, charSpacing: 1.5, color: dark ? '69D7A7' : C.green,
  })
  addText(slide, title, 0.7, 0.9, 11.8, 0.65, {
    fontFace: 'Aptos Display', fontSize: 28, bold: true, color: main,
  })
  addShape(slide, pptx.ShapeType.line, 0.7, 1.75, 11.95, 0, dark ? '2C4A54' : C.line)
  addFooter(slide, number, dark)
  return { main, muted }
}

function addCard(slide, x, y, w, h, { fill = C.white, line = C.line } = {}) {
  addShape(slide, pptx.ShapeType.roundRect, x, y, w, h, fill, line, {
    radius: 0.12,
    shadow: { type: 'outer', color: '233F38', blur: 1, angle: 45, distance: 1, opacity: 0.06 },
  })
}

function addBullet(slide, text, x, y, w, options = {}) {
  const color = options.color || C.text
  addShape(slide, pptx.ShapeType.ellipse, x, y + 0.105, 0.09, 0.09, options.dotColor || C.bright)
  addText(slide, text, x + 0.22, y, w - 0.22, options.h || 0.43, {
    fontSize: options.fontSize || 13,
    color,
    valign: 'top',
    breakLine: false,
  })
}

function addMetric(slide, x, y, w, value, label, tint = C.pale) {
  addCard(slide, x, y, w, 1.2)
  addShape(slide, pptx.ShapeType.roundRect, x + 0.18, y + 0.2, 0.4, 0.4, tint)
  addText(slide, value, x + 0.7, y + 0.17, w - 0.9, 0.42, {
    fontFace: 'Aptos Display', fontSize: 22, bold: true, color: C.ink,
  })
  addText(slide, label, x + 0.2, y + 0.72, w - 0.4, 0.27, {
    fontSize: 9, color: C.muted,
  })
}

// 1 — Cover
{
  const slide = pptx.addSlide()
  slide.background = { color: C.paper }
  addShape(slide, pptx.ShapeType.rect, 8.25, 0, W - 8.25, H, 'EAF5F5')
  addShape(slide, pptx.ShapeType.ellipse, 9.02, 0.95, 3.65, 3.65, 'DDF0EF')
  addShape(slide, pptx.ShapeType.ellipse, 9.45, 1.38, 2.8, 2.8, 'CDE9E7')
  addShape(slide, pptx.ShapeType.ellipse, 10.02, 1.95, 1.65, 1.65, C.dark)
  addText(slide, 'TN', 10.02, 2.4, 1.65, 0.5, {
    fontFace: 'Aptos Display', fontSize: 27, bold: true, color: '77D3B0', align: 'center',
  })
  ;[
    [10.33, 1.22, 'Tunis'],
    [11.63, 2.3, 'Sousse'],
    [10.95, 4.12, 'Sfax'],
    [9.42, 3.52, 'Gabès'],
  ].forEach(([x, y, cityName]) => {
    addShape(slide, pptx.ShapeType.ellipse, x, y, 0.17, 0.17, C.bright, C.white, { line: { color: C.white, width: 1.5 } })
    addText(slide, cityName, x + 0.23, y - 0.025, 0.78, 0.2, { fontSize: 8, bold: true, color: C.green })
  })
  addText(slide, 'EV  TUNISIA', 0.85, 0.72, 4.5, 0.34, {
    fontSize: 12, bold: true, color: C.green, charSpacing: 2,
  })
  addText(slide, 'LOCALISEZ  ·  TROUVEZ  ·  RECHARGEZ', 0.85, 1.12, 5.5, 0.2, {
    fontSize: 8, bold: true, color: C.muted, charSpacing: 1.1,
  })
  addText(slide, 'Les bornes de recharge\nen Tunisie, tout simplement.', 0.85, 2.05, 7.1, 1.55, {
    fontFace: 'Aptos Display', fontSize: 36, bold: true, color: C.ink, breakLine: false, valign: 'top',
  })
  addText(slide, 'Une application web pour visualiser le réseau, vérifier la disponibilité et préparer ses déplacements électriques.', 0.9, 3.9, 6.2, 0.72, {
    fontSize: 15, color: C.muted, breakLine: false, valign: 'top',
  })
  addShape(slide, pptx.ShapeType.roundRect, 0.87, 5.07, 2.15, 0.46, C.green)
  addText(slide, 'PRÉSENTATION DU PROJET', 1.04, 5.19, 1.82, 0.17, {
    fontSize: 8, bold: true, color: C.white, charSpacing: 0.6,
  })
  addText(slide, 'Conception · Fonctionnalités · Technologies', 0.88, 6.3, 5.5, 0.2, {
    fontSize: 10, color: C.muted,
  })
  addFooter(slide, 1)
}

// 2 — Context
{
  const slide = pptx.addSlide()
  slide.background = { color: C.paper }
  addHeader(slide, '01 · Contexte', 'La recharge doit suivre le rythme du trajet.', 2)
  addText(slide, 'Pour les conducteurs de véhicules électriques, les informations sur les stations sont souvent dispersées. EV Tunisia propose un point de départ simple pour trouver une borne et préparer un déplacement à travers le pays.', 0.78, 2.05, 7.1, 1.12, {
    fontSize: 17, color: C.text, valign: 'top', breakLine: false,
  })
  const items = [
    { x: 0.78, n: '01', title: 'Localiser', copy: 'Repérer les stations dans les régions et les villes tunisiennes.', tint: C.blue },
    { x: 4.77, n: '02', title: 'Vérifier', copy: 'Consulter la disponibilité et les caractéristiques d’une borne.', tint: C.pale },
    { x: 8.76, n: '03', title: 'Comparer', copy: 'Filtrer par ville, puissance et statut pour choisir sa station.', tint: C.gold },
  ]
  items.forEach((item) => {
    addCard(slide, item.x, 3.75, 3.55, 2.1)
    addShape(slide, pptx.ShapeType.roundRect, item.x + 0.22, 4.03, 0.55, 0.48, item.tint)
    addText(slide, item.n, item.x + 0.29, 4.18, 0.4, 0.12, { fontSize: 9, bold: true, color: C.green, align: 'center' })
    addText(slide, item.title, item.x + 0.22, 4.75, 2.9, 0.35, { fontSize: 18, bold: true, color: C.ink })
    addText(slide, item.copy, item.x + 0.22, 5.2, 3.05, 0.45, { fontSize: 10, color: C.muted, valign: 'top' })
  })
}

// 3 — Objectives
{
  const slide = pptx.addSlide()
  slide.background = { color: C.white }
  addHeader(slide, '02 · Objectifs', 'Quatre modules, un même parcours.', 3)
  const modules = [
    { x: 0.8, y: 2.15, n: '01', title: 'Carte interactive', copy: 'Explorer le territoire et sélectionner une station sur la carte.', icon: '⌖' },
    { x: 6.82, y: 2.15, n: '02', title: 'Recherche & filtres', copy: 'Chercher par nom ou ville, filtrer selon disponibilité et puissance.', icon: '⌕' },
    { x: 0.8, y: 4.25, n: '03', title: 'Fiche station', copy: 'Lire les informations pratiques et les caractéristiques techniques.', icon: '↗' },
    { x: 6.82, y: 4.25, n: '04', title: 'Statistiques', copy: 'Calculer les indicateurs du réseau à partir des données affichées.', icon: '∑' },
  ]
  modules.forEach((item) => {
    addCard(slide, item.x, item.y, 5.65, 1.65, { fill: C.paper })
    addShape(slide, pptx.ShapeType.roundRect, item.x + 0.22, item.y + 0.25, 0.55, 0.55, C.pale)
    addText(slide, item.icon, item.x + 0.22, item.y + 0.31, 0.55, 0.3, { fontSize: 20, bold: true, color: C.green, align: 'center' })
    addText(slide, item.n, item.x + 0.98, item.y + 0.23, 0.45, 0.2, { fontSize: 9, bold: true, color: C.green })
    addText(slide, item.title, item.x + 0.98, item.y + 0.52, 4.25, 0.3, { fontSize: 16, bold: true, color: C.ink })
    addText(slide, item.copy, item.x + 0.98, item.y + 0.95, 4.25, 0.4, { fontSize: 10, color: C.muted, valign: 'top' })
  })
}

// 4 — User journey
{
  const slide = pptx.addSlide()
  slide.background = { color: C.paper }
  addHeader(slide, '03 · Parcours utilisateur', 'De la recherche à la décision.', 4)
  const steps = [
    ['1', 'Je recherche', 'Un nom de station ou une ville'],
    ['2', 'Je filtre', 'Disponibilité et puissance'],
    ['3', 'Je sélectionne', 'Sur la carte ou dans la liste'],
    ['4', 'Je consulte', 'Adresse, prises et tarif indicatif'],
  ]
  steps.forEach((step, index) => {
    const x = 0.85 + index * 3.1
    addShape(slide, pptx.ShapeType.ellipse, x + 0.68, 2.8, 0.72, 0.72, index === 3 ? C.ink : C.green)
    addText(slide, step[0], x + 0.68, 3.02, 0.72, 0.21, { fontSize: 15, bold: true, color: C.white, align: 'center' })
    if (index < steps.length - 1) {
      addShape(slide, pptx.ShapeType.line, x + 1.55, 3.16, 1.1, 0, 'BCD8CD')
      addShape(slide, pptx.ShapeType.chevron, x + 2.46, 3.075, 0.15, 0.17, 'BCD8CD')
    }
    addText(slide, step[1], x, 3.9, 2.08, 0.32, { fontSize: 15, bold: true, color: C.ink, align: 'center' })
    addText(slide, step[2], x - 0.05, 4.39, 2.18, 0.45, { fontSize: 10, color: C.muted, align: 'center', valign: 'top' })
  })
  addShape(slide, pptx.ShapeType.roundRect, 1.05, 5.55, 11.2, 0.58, C.pale)
  addText(slide, 'Une interaction met à jour simultanément la liste, la carte et la fiche détaillée.', 1.28, 5.74, 10.75, 0.19, {
    fontSize: 12, color: C.green, bold: true, align: 'center',
  })
}

// 5 — Data model
{
  const slide = pptx.addSlide()
  slide.background = { color: C.white }
  addHeader(slide, '04 · Conception des données', 'Une fiche simple pour chaque station.', 5)
  addText(slide, 'Chaque station est représentée par un objet JavaScript. Le même jeu de données alimente la carte, les filtres, la fiche et les indicateurs.', 0.82, 2.04, 7.4, 0.58, {
    fontSize: 14, color: C.muted, valign: 'top',
  })
  const fields = [
    ['id', 'Identifiant unique'],
    ['name · city', 'Nom et ville'],
    ['position', 'Latitude et longitude'],
    ['power · connectors', 'Puissance et connecteurs'],
    ['availablePlugs · totalPlugs', 'Prises libres et total'],
    ['price · hours', 'Tarif indicatif et horaires'],
  ]
  fields.forEach((field, index) => {
    const row = index % 3
    const col = Math.floor(index / 3)
    const x = 0.82 + col * 4.0
    const y = 2.98 + row * 0.92
    addCard(slide, x, y, 3.6, 0.68, { fill: C.paper })
    addText(slide, field[0], x + 0.17, y + 0.12, 3.25, 0.18, { fontSize: 10, bold: true, color: C.green })
    addText(slide, field[1], x + 0.17, y + 0.39, 3.25, 0.15, { fontSize: 8, color: C.muted })
  })
  addShape(slide, pptx.ShapeType.roundRect, 9.18, 2.55, 3.24, 3.28, C.dark)
  addText(slide, 'EXEMPLE', 9.47, 2.86, 2.4, 0.18, { fontSize: 8, bold: true, color: '69D7A7', charSpacing: 1.2 })
  addText(slide, "name: 'Tunis Charging Center',\ncity: 'Tunis',\npower: 50,\nconnectors: ['CCS', 'Type 2'],\navailablePlugs: 2,\nprice: 0.60", 9.47, 3.3, 2.53, 1.95, {
    fontFace: 'Cascadia Code', fontSize: 11, color: 'E3F2EF', valign: 'top', breakLine: false,
  })
  addText(slide, 'Jeu de données de démonstration — à remplacer par une source vérifiée.', 0.84, 6.25, 8, 0.2, { fontSize: 9, italic: true, color: C.muted })
}

// 6 — UI
{
  const slide = pptx.addSlide()
  slide.background = { color: C.paper }
  addHeader(slide, '05 · Interface', 'La carte au centre de l’expérience.', 6)
  addText(slide, 'Une interface claire, pensée pour retrouver rapidement une borne et ses informations essentielles.', 0.8, 1.98, 8, 0.36, { fontSize: 13, color: C.muted })
  addCard(slide, 0.82, 2.65, 11.7, 3.68)
  addShape(slide, pptx.ShapeType.roundRect, 1.05, 2.9, 7.05, 3.16, 'E6F0EC')
  addShape(slide, pptx.ShapeType.line, 1.45, 5.48, 5.9, 0, 'C5D8D0')
  addShape(slide, pptx.ShapeType.line, 3.05, 3.1, 0.45, 2.65, 'C5D8D0')
  addShape(slide, pptx.ShapeType.line, 5.1, 3.15, 1.2, 2.55, 'C5D8D0')
  addText(slide, 'CARTE DE TUNISIE', 1.36, 3.08, 2.8, 0.18, { fontSize: 8, bold: true, color: C.muted, charSpacing: 1 })
  ;[
    [2.4, 3.7, C.green], [4.25, 4.05, C.red], [6.15, 4.48, C.green], [4.8, 5.1, C.green],
  ].forEach(([x, y, color]) => {
    addShape(slide, pptx.ShapeType.ellipse, x, y, 0.22, 0.22, color, C.white, { line: { color: C.white, width: 1.5 } })
  })
  addShape(slide, pptx.ShapeType.roundRect, 8.32, 2.9, 3.92, 3.16, C.white)
  addText(slide, 'BORNES À PROXIMITÉ', 8.62, 3.17, 3.2, 0.19, { fontSize: 9, bold: true, color: C.ink })
  addShape(slide, pptx.ShapeType.roundRect, 8.62, 3.55, 3.3, 0.38, C.paper, C.line)
  addText(slide, '⌕  Rechercher une borne ou une ville', 8.78, 3.67, 2.9, 0.12, { fontSize: 8, color: C.muted })
  ;[
    ['Tunis Charging Center', 'Tunis · 50 kW', C.green],
    ['Sousse Charge & Go', 'Sousse · 22 kW', C.green],
    ['Sfax Mobility Hub', 'Sfax · 100 kW', C.red],
  ].forEach((row, index) => {
    const y = 4.16 + index * 0.56
    addShape(slide, pptx.ShapeType.roundRect, 8.62, y, 3.3, 0.45, index === 0 ? C.pale : C.white, C.line)
    addShape(slide, pptx.ShapeType.ellipse, 8.79, y + 0.16, 0.09, 0.09, row[2])
    addText(slide, row[0], 9.02, y + 0.09, 2.72, 0.12, { fontSize: 8, bold: true, color: C.text })
    addText(slide, row[1], 9.02, y + 0.27, 2.72, 0.1, { fontSize: 7, color: C.muted })
  })
  addText(slide, 'Carte Leaflet / OpenStreetMap · Filtres interactifs · Liste synchronisée', 0.85, 6.55, 10, 0.2, { fontSize: 9, color: C.muted })
}

// 7 — Array methods
{
  const slide = pptx.addSlide()
  slide.background = { color: C.dark }
  addHeader(slide, '06 · JavaScript', 'Les données deviennent une interface.', 7, true)
  const codeCards = [
    {
      x: 0.8, title: 'FILTER · CHERCHER',
      code: 'stations\n  .filter(s => s.city === ville)\n  .filter(s => s.power >= 50)',
      note: 'Retient uniquement les stations correspondant aux critères.',
    },
    {
      x: 4.82, title: 'MAP · AFFICHER',
      code: 'stationsVisibles.map(s => (\n  <StationCard\n    key={s.id} station={s}\n  />\n))',
      note: 'Transforme chaque station en élément d’interface React.',
    },
    {
      x: 8.84, title: 'REDUCE · CALCULER',
      code: 'stations.reduce(\n  (total, s) => total + s.power,\n  0\n)',
      note: 'Agrège les valeurs pour calculer les indicateurs du réseau.',
    },
  ]
  codeCards.forEach((card) => {
    addShape(slide, pptx.ShapeType.roundRect, card.x, 2.28, 3.7, 3.55, '183B49', '2A5260')
    addText(slide, card.title, card.x + 0.22, 2.57, 3.25, 0.19, { fontSize: 9, bold: true, color: '72D9AF', charSpacing: 1 })
    addText(slide, card.code, card.x + 0.22, 3.0, 3.28, 1.65, {
      fontFace: 'Cascadia Code', fontSize: 11, color: 'ECF5F1', valign: 'top', breakLine: false,
    })
    addShape(slide, pptx.ShapeType.line, card.x + 0.22, 4.86, 3.25, 0, '315461')
    addText(slide, card.note, card.x + 0.22, 5.08, 3.2, 0.45, { fontSize: 9, color: 'B8CFCA', valign: 'top' })
  })
}

// 8 — Architecture
{
  const slide = pptx.addSlide()
  slide.background = { color: C.white }
  addHeader(slide, '07 · Architecture', 'React pour l’interface, une source unique pour les bornes.', 8)
  addShape(slide, pptx.ShapeType.roundRect, 0.88, 2.28, 2.35, 2.68, C.pale)
  addText(slide, 'DONNÉES\nSTATIONS', 1.2, 3.05, 1.7, 0.72, { fontSize: 18, bold: true, color: C.green, align: 'center' })
  addText(slide, 'Jeu de démonstration', 1.18, 4.08, 1.75, 0.2, { fontSize: 9, color: C.muted, align: 'center' })
  const components = [
    { x: 4.0, y: 2.05, title: 'Carte Leaflet', desc: 'Marqueurs · OpenStreetMap', tint: C.blue },
    { x: 7.16, y: 2.05, title: 'Recherche & filtres', desc: 'Nom · ville · statut · kW', tint: C.gold },
    { x: 4.0, y: 4.02, title: 'Liste des stations', desc: 'Sélection synchronisée', tint: C.pale },
    { x: 7.16, y: 4.02, title: 'Statistiques', desc: 'Agrégats calculés avec reduce', tint: C.blue },
  ]
  components.forEach((item) => {
    addCard(slide, item.x, item.y, 2.8, 1.25, { fill: item.tint, line: item.tint })
    addText(slide, item.title, item.x + 0.2, item.y + 0.26, 2.4, 0.23, { fontSize: 12, bold: true, color: C.ink, align: 'center' })
    addText(slide, item.desc, item.x + 0.18, item.y + 0.72, 2.44, 0.16, { fontSize: 8, color: C.muted, align: 'center' })
  })
  ;[
    [3.23, 3.1, 0.57, 0], [6.85, 2.9, 0.31, 0], [6.85, 4.38, 0.31, 0],
    [5.4, 3.3, 0, 0.65], [8.55, 3.3, 0, 0.65],
  ].forEach(([x, y, w, h]) => {
    addShape(slide, pptx.ShapeType.line, x, y, w || 0, h || 0, 'A8CFC0')
  })
  addText(slide, 'React 19  ·  Vite  ·  React Leaflet  ·  Leaflet  ·  OpenStreetMap', 0.9, 5.9, 10.6, 0.25, {
    fontSize: 11, bold: true, color: C.green,
  })
  addText(slide, 'En production : remplacer les données de démonstration par une API opérateur documentée.', 0.9, 6.28, 11, 0.2, { fontSize: 9, color: C.muted })
}

// 9 — Indicators and constraints
{
  const slide = pptx.addSlide()
  slide.background = { color: C.paper }
  addHeader(slide, '08 · Indicateurs & limites', 'Des chiffres utiles, à interpréter avec prudence.', 9)
  const metrics = [
    ['8', 'stations de démonstration', C.pale],
    ['22', 'prises au total (simulé)', C.blue],
    ['338 kW', 'puissance cumulée (simulée)', C.gold],
    ['0,60 TND', 'prix moyen indicatif / kWh', C.pale],
  ]
  metrics.forEach((metric, index) => addMetric(slide, 0.82 + index * 3.08, 2.38, 2.74, metric[0], metric[1], metric[2]))
  addCard(slide, 0.82, 4.07, 7.2, 1.85)
  addText(slide, 'À retenir pour une version réelle', 1.12, 4.36, 6.5, 0.28, { fontSize: 15, bold: true, color: C.ink })
  addBullet(slide, 'Synchroniser la disponibilité avec les opérateurs.', 1.14, 4.87, 6.4, { fontSize: 10, h: 0.23 })
  addBullet(slide, 'Vérifier les prix, horaires et coordonnées avant publication.', 1.14, 5.28, 6.4, { fontSize: 10, h: 0.23 })
  addShape(slide, pptx.ShapeType.roundRect, 8.36, 4.07, 3.97, 1.85, 'FFF7E9', 'F3E8D0')
  addText(slide, 'DONNÉES DE DÉMONSTRATION', 8.68, 4.43, 3.15, 0.2, { fontSize: 9, bold: true, color: 'A67923', charSpacing: 0.7 })
  addText(slide, 'Les statistiques et états affichés illustrent le fonctionnement de l’application. Ils ne représentent pas un état réel du réseau.', 8.68, 4.88, 3.15, 0.67, { fontSize: 10, color: '7C6A48', valign: 'top' })
}

// 10 — Demo and next steps
{
  const slide = pptx.addSlide()
  slide.background = { color: C.dark }
  addHeader(slide, '09 · Démonstration', 'Du prototype à un service fiable.', 10, true)
  addText(slide, 'La démonstration consiste à chercher une ville, filtrer les stations, sélectionner une borne et lire sa fiche technique.', 0.82, 2.03, 10.8, 0.48, {
    fontSize: 15, color: 'D7E8E3', valign: 'top',
  })
  const milestones = [
    ['01', 'Aujourd’hui', 'Interface React et carte interactive'],
    ['02', 'Prochaine étape', 'Données réelles et source opérateur'],
    ['03', 'À déployer', 'Tests, accessibilité et hébergement'],
  ]
  milestones.forEach((item, index) => {
    const y = 2.92 + index * 0.95
    addShape(slide, pptx.ShapeType.roundRect, 0.85, y, 7.4, 0.68, '183B49', '2A5260')
    addText(slide, item[0], 1.1, y + 0.22, 0.5, 0.15, { fontSize: 9, bold: true, color: '69D7A7' })
    addText(slide, item[1], 1.82, y + 0.17, 1.75, 0.2, { fontSize: 11, bold: true, color: C.white })
    addText(slide, item[2], 3.76, y + 0.18, 4.05, 0.2, { fontSize: 10, color: 'B8CFCA' })
  })
  addShape(slide, pptx.ShapeType.roundRect, 8.85, 3.0, 3.35, 2.45, 'EAF6EF')
  addText(slide, 'EV', 9.23, 3.44, 2.55, 0.55, { fontFace: 'Aptos Display', fontSize: 35, bold: true, color: C.green, align: 'center' })
  addText(slide, 'TUNISIA', 9.23, 4.12, 2.55, 0.22, { fontSize: 14, bold: true, charSpacing: 2, color: C.ink, align: 'center' })
  addText(slide, 'LOCALISEZ · TROUVEZ · RECHARGEZ', 9.05, 4.68, 2.9, 0.16, { fontSize: 7, bold: true, charSpacing: 0.4, color: C.muted, align: 'center' })
  addText(slide, 'Merci pour votre attention.', 0.86, 6.25, 5, 0.32, { fontSize: 19, bold: true, color: C.white })
}

await mkdir(new URL('../presentation/', import.meta.url), { recursive: true })
await pptx.writeFile({ fileName: fileURLToPath(new URL('../presentation/EV-Tunisia.pptx', import.meta.url)) })
console.log('Présentation créée : presentation/EV-Tunisia.pptx')
