import { useEffect, useMemo, useRef, useState } from 'react'
import { CircleMarker, MapContainer, TileLayer, Tooltip, useMap, ZoomControl } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import './App.css'

const stations = [
  {
    id: 1,
    name: 'Tunis Charging Center',
    city: 'Tunis',
    address: 'Avenue Habib-Bourguiba, Tunis',
    position: [36.8008, 10.1801],
    power: 50,
    connectors: ['CCS', 'Type 2'],
    availablePlugs: 2,
    totalPlugs: 4,
    price: 0.6,
    hours: 'Tous les jours · 24 h/24',
  },
  {
    id: 2,
    name: 'La Marsa Énergie',
    city: 'La Marsa',
    address: 'Route de Gammarth, La Marsa',
    position: [36.8782, 10.3247],
    power: 22,
    connectors: ['Type 2'],
    availablePlugs: 1,
    totalPlugs: 2,
    price: 0.55,
    hours: 'Tous les jours · 07:00–23:00',
  },
  {
    id: 3,
    name: 'Bizerte Green Point',
    city: 'Bizerte',
    address: 'Avenue de la République, Bizerte',
    position: [37.2744, 9.8739],
    power: 50,
    connectors: ['CCS', 'CHAdeMO'],
    availablePlugs: 0,
    totalPlugs: 3,
    price: 0.62,
    hours: 'Tous les jours · 24 h/24',
  },
  {
    id: 4,
    name: 'Sousse Charge & Go',
    city: 'Sousse',
    address: 'Boulevard du 14-Janvier, Sousse',
    position: [35.8256, 10.6369],
    power: 22,
    connectors: ['Type 2', 'CCS'],
    availablePlugs: 2,
    totalPlugs: 3,
    price: 0.58,
    hours: 'Tous les jours · 06:00–00:00',
  },
  {
    id: 5,
    name: 'Monastir Marina',
    city: 'Monastir',
    address: 'Quai de la Marine, Monastir',
    position: [35.777, 10.8262],
    power: 22,
    connectors: ['Type 2'],
    availablePlugs: 1,
    totalPlugs: 2,
    price: 0.56,
    hours: 'Tous les jours · 08:00–22:00',
  },
  {
    id: 6,
    name: 'Sfax Mobility Hub',
    city: 'Sfax',
    address: 'Route de Tunis, Sfax',
    position: [34.7398, 10.7601],
    power: 100,
    connectors: ['CCS', 'CHAdeMO', 'Type 2'],
    availablePlugs: 0,
    totalPlugs: 4,
    price: 0.7,
    hours: 'Tous les jours · 24 h/24',
  },
  {
    id: 7,
    name: 'Gabès Électrique',
    city: 'Gabès',
    address: 'Avenue Mongi-Slim, Gabès',
    position: [33.8815, 10.0982],
    power: 50,
    connectors: ['CCS', 'Type 2'],
    availablePlugs: 1,
    totalPlugs: 2,
    price: 0.65,
    hours: 'Tous les jours · 07:00–22:00',
  },
  {
    id: 8,
    name: 'Kairouan Eco Charge',
    city: 'Kairouan',
    address: 'Avenue de la République, Kairouan',
    position: [35.6781, 10.0963],
    power: 22,
    connectors: ['Type 2'],
    availablePlugs: 1,
    totalPlugs: 2,
    price: 0.54,
    hours: 'Tous les jours · 08:00–21:00',
  },
]

const cities = ['Toutes les villes', ...new Set(stations.map((station) => station.city))]

function BoltIcon({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M13.3 2.8 5.7 13h5.1l-.5 8.2L18.3 11h-5.2l.2-8.2Z" fill="currentColor" />
    </svg>
  )
}

function PinIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z" stroke="currentColor" strokeWidth="1.7" />
      <circle cx="12" cy="10" r="2.3" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  )
}

function StationCard({ station, selected, onSelect }) {
  const isAvailable = station.availablePlugs > 0

  return (
    <button
      className={`station-card${selected ? ' station-card--selected' : ''}`}
      type="button"
      onClick={() => onSelect(station)}
      aria-pressed={selected}
    >
      <span className={`station-card__icon${isAvailable ? '' : ' station-card__icon--busy'}`}>
        <BoltIcon />
      </span>
      <span className="station-card__main">
        <span className="station-card__name">{station.name}</span>
        <span className="station-card__meta">{station.city} · {station.power} kW</span>
        <span className={`station-card__status${isAvailable ? '' : ' station-card__status--busy'}`}>
          <span />{isAvailable ? `${station.availablePlugs} prise${station.availablePlugs > 1 ? 's' : ''} disponible${station.availablePlugs > 1 ? 's' : ''}` : 'Indisponible'}
        </span>
      </span>
      <span className="station-card__arrow" aria-hidden="true">↗</span>
    </button>
  )
}

function MapSelectionController({ station }) {
  const map = useMap()
  const previousStationId = useRef(station?.id)

  useEffect(() => {
    if (!station || station.id === previousStationId.current) return

    previousStationId.current = station.id
    map.flyTo(station.position, Math.max(map.getZoom(), 7), { duration: 0.5 })
  }, [map, station])

  return null
}

function App() {
  const [query, setQuery] = useState('')
  const [city, setCity] = useState('Toutes les villes')
  const [availability, setAvailability] = useState('all')
  const [minimumPower, setMinimumPower] = useState(0)
  const [selectedStation, setSelectedStation] = useState(stations[0])

  const filteredStations = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase('fr')

    return stations
      .filter((station) => (
        station.name.toLocaleLowerCase('fr').includes(normalizedQuery)
        || station.city.toLocaleLowerCase('fr').includes(normalizedQuery)
      ))
      .filter((station) => city === 'Toutes les villes' || station.city === city)
      .filter((station) => (
        availability === 'all'
        || (availability === 'available' ? station.availablePlugs > 0 : station.availablePlugs === 0)
      ))
      .filter((station) => station.power >= minimumPower)
  }, [availability, city, minimumPower, query])

  const statistics = useMemo(() => stations.reduce((result, station) => ({
    total: result.total + station.totalPlugs,
    available: result.available + station.availablePlugs,
    power: result.power + station.power,
    price: result.price + station.price,
  }), { total: 0, available: 0, power: 0, price: 0 }), [])

  const averagePrice = (statistics.price / stations.length).toFixed(2).replace('.', ',')

  function selectStation(station) {
    setSelectedStation(station)
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#accueil" aria-label="EV Tunisia, accueil">
          <span className="brand__symbol"><BoltIcon /></span>
          <span className="brand__wordmark">EV<span>Tunisia</span><small>LOCALISEZ · TROUVEZ · RECHARGEZ</small></span>
        </a>
        <nav className="topbar__nav" aria-label="Navigation principale">
          <a className="topbar__link topbar__link--active" href="#carte">Carte</a>
          <a className="topbar__link" href="#bornes">Les bornes</a>
          <a className="topbar__link" href="#cas-utilisation">Cas d'utilisation</a>
          <a className="topbar__link" href="#apropos">À propos</a>
        </nav>
        <a className="topbar__cta" href="#carte"><PinIcon /> Explorer la carte</a>
      </header>

      <main>
        <section className="hero" id="accueil">
          <div className="hero__copy">
            <p className="eyebrow"><span /> LA MOBILITÉ ÉLECTRIQUE, PARTOUT EN TUNISIE</p>
            <h1>Votre prochaine<br />recharge est <em>tout près.</em></h1>
            <p className="hero__description">
              Repérez les bornes, vérifiez leur disponibilité et prenez la route en toute sérénité.
            </p>
            <a className="hero__button" href="#carte">Trouver une borne <span aria-hidden="true">↗</span></a>
            <div className="hero__trust"><span className="hero__trust-dot" /> Un réseau qui vous accompagne, du nord au sud.</div>
          </div>
          <div className="hero__visual" aria-hidden="true">
            <div className="hero__glow" />
            <div className="tunisia-map">
              <svg viewBox="0 0 350 470" role="presentation">
                <defs>
                  <linearGradient id="countryFill" x1="0" x2="1" y1="0" y2="1">
                    <stop offset="0" stopColor="#0d5661" />
                    <stop offset="1" stopColor="#092d39" />
                  </linearGradient>
                </defs>
                <path d="m171 18 27 9 10 18 22 7 9 20 24 9 4 22 21 18-6 28 20 15-10 26 12 23-19 19-9 34-21 17-11 38-20 23-1 35-20 29-20 48-21 12-10-25-15-23-8-30-13-31-4-31-17-23-7-28-15-20 3-20-15-19 8-20-4-19 17-11-3-18 17-14 3-17 17-11 5-15 17-6Z" fill="url(#countryFill)" stroke="#52cbb5" strokeOpacity=".6" strokeWidth="2" />
                <path d="m164 124 46 7m-62 50 89 7m-76 53 89 8m-88 53 71 8m-61 45 52 6" fill="none" stroke="#52cbb5" strokeOpacity=".19" strokeWidth="1.2" strokeDasharray="4 5" />
                <path d="M170 38 184 121l-10 70 17 64-15 68 18 78" fill="none" stroke="#52cbb5" strokeOpacity=".26" strokeWidth="1.2" />
              </svg>
              <span className="map-label map-label--north">TUNISIE</span>
              <span className="map-pin map-pin--tunis"><BoltIcon /></span>
              <span className="map-pin map-pin--bizerte"><BoltIcon /></span>
              <span className="map-pin map-pin--sousse"><BoltIcon /></span>
              <span className="map-pin map-pin--sfax"><BoltIcon /></span>
              <span className="map-pin map-pin--gafsa"><BoltIcon /></span>
            </div>
            <div className="floating-card">
              <span className="floating-card__icon"><BoltIcon /></span>
              <span><strong>Réseau en mouvement</strong><small>Des bornes sur votre itinéraire</small></span>
              <span className="floating-card__spark" aria-hidden="true">↗</span>
            </div>
            <span className="hero__coordinates">33°53′N &nbsp; 9°32′E</span>
          </div>
        </section>

        <section className="stats-strip" aria-label="Statistiques du réseau">
          <div className="stat-item"><span className="stat-item__icon"><PinIcon /></span><span className="stat-item__text"><strong>{stations.length}</strong><small>stations référencées</small></span></div>
          <div className="stat-item"><span className="stat-item__icon stat-item__icon--green"><BoltIcon /></span><span className="stat-item__text"><strong>{statistics.available}<small> / {statistics.total}</small></strong><small>prises disponibles</small></span></div>
          <div className="stat-item"><span className="stat-item__icon stat-item__icon--blue"><BoltIcon /></span><span className="stat-item__text"><strong>{statistics.power}<small> kW</small></strong><small>puissance cumulée</small></span></div>
          <div className="stat-item"><span className="stat-item__icon stat-item__icon--gold">د.ت</span><span className="stat-item__text"><strong>{averagePrice}<small> TND</small></strong><small>prix moyen / kWh</small></span></div>
        </section>

        <section className="explorer-section" id="carte">
          <div className="section-heading">
            <div>
              <p className="eyebrow"><span /> LE RÉSEAU PRÈS DE CHEZ VOUS</p>
              <h2>Explorez les bornes <em>de Tunisie.</em></h2>
            </div>
            <p className="section-heading__note">Choisissez une station sur la carte ou dans la liste pour consulter ses informations.</p>
          </div>

          <div className="explorer-layout">
            <div className="map-panel" aria-label="Carte interactive des bornes de recharge en Tunisie">
              <MapContainer
                center={[34.5, 9.8]}
                zoom={6}
                minZoom={5}
                maxZoom={17}
                scrollWheelZoom
                zoomControl={false}
                className="leaflet-map"
              >
                <MapSelectionController station={selectedStation} />
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <ZoomControl position="bottomright" />
                {filteredStations.map((station) => (
                  <CircleMarker
                    key={station.id}
                    center={station.position}
                    radius={selectedStation?.id === station.id ? 10 : 8}
                    pathOptions={{
                      color: '#ffffff',
                      weight: 3,
                      fillColor: station.availablePlugs > 0 ? '#109b69' : '#dc6657',
                      fillOpacity: 1,
                    }}
                    eventHandlers={{ click: () => selectStation(station) }}
                  >
                    <Tooltip direction="top" offset={[0, -8]}>{station.name} · {station.city}</Tooltip>
                  </CircleMarker>
                ))}
              </MapContainer>
              <div className="map-attribution-note">Carte collaborative · OpenStreetMap</div>
              <div className="map-legend"><span><i className="legend-dot legend-dot--available" /> Disponible</span><span><i className="legend-dot legend-dot--busy" /> Indisponible</span></div>
            </div>

            <aside className="station-panel" id="bornes">
              <div className="station-panel__heading">
                <div><h3>Bornes à proximité</h3><span>{filteredStations.length} station{filteredStations.length !== 1 ? 's' : ''} trouvée{filteredStations.length !== 1 ? 's' : ''}</span></div>
                <span className="station-panel__count">{filteredStations.length.toString().padStart(2, '0')}</span>
              </div>

              <label className="search-field">
                <span className="search-field__icon" aria-hidden="true">⌕</span>
                <span className="sr-only">Rechercher par nom ou ville</span>
                <input
                  type="search"
                  placeholder="Rechercher une borne ou une ville…"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
              </label>

              <div className="filter-toolbar">
                <label className="city-select">
                  <span className="sr-only">Filtrer par ville</span>
                  <select value={city} onChange={(event) => setCity(event.target.value)}>
                    {cities.map((cityName) => <option key={cityName}>{cityName}</option>)}
                  </select>
                </label>
                <label className="power-select">
                  <span className="sr-only">Puissance minimale</span>
                  <select value={minimumPower} onChange={(event) => setMinimumPower(Number(event.target.value))}>
                    <option value={0}>Toutes puissances</option>
                    <option value={22}>≥ 22 kW</option>
                    <option value={50}>≥ 50 kW</option>
                    <option value={100}>≥ 100 kW</option>
                  </select>
                </label>
              </div>

              <div className="availability-filters" aria-label="Filtrer par disponibilité">
                {[
                  { value: 'all', label: 'Toutes' },
                  { value: 'available', label: 'Disponibles' },
                  { value: 'unavailable', label: 'Indisponibles' },
                ].map((filter) => (
                  <button
                    key={filter.value}
                    className={availability === filter.value ? 'availability-filter availability-filter--active' : 'availability-filter'}
                    type="button"
                    aria-pressed={availability === filter.value}
                    onClick={() => setAvailability(filter.value)}
                  >
                    {filter.label}
                  </button>
                ))}
              </div>

              <div className="station-list" aria-live="polite">
                {filteredStations.length > 0 ? filteredStations.map((station) => (
                  <StationCard
                    key={station.id}
                    station={station}
                    selected={selectedStation?.id === station.id}
                    onSelect={selectStation}
                  />
                )) : (
                  <div className="empty-state">
                    <span><PinIcon /></span>
                    <strong>Aucune borne trouvée</strong>
                    <p>Essayez un autre nom, une autre ville ou modifiez vos filtres.</p>
                    <button type="button" onClick={() => { setQuery(''); setCity('Toutes les villes'); setAvailability('all'); setMinimumPower(0) }}>Effacer les filtres</button>
                  </div>
                )}
              </div>
            </aside>
          </div>

          {selectedStation && filteredStations.some((station) => station.id === selectedStation.id) && (
            <section className="station-detail" aria-live="polite">
              <div className="station-detail__title">
                <span className="station-detail__badge"><BoltIcon /></span>
                <span><p className="eyebrow"><span /> FICHE DE LA STATION</p><h3>{selectedStation.name}</h3></span>
              </div>
              <div className="station-detail__item"><span>Adresse</span><strong>{selectedStation.address}</strong></div>
              <div className="station-detail__item"><span>Puissance max.</span><strong>{selectedStation.power} kW</strong></div>
              <div className="station-detail__item"><span>Connecteurs</span><strong>{selectedStation.connectors.join(' · ')}</strong></div>
              <div className="station-detail__item"><span>Tarif indicatif</span><strong>{selectedStation.price.toFixed(2).replace('.', ',')} TND / kWh</strong></div>
              <div className="station-detail__item"><span>Horaires</span><strong>{selectedStation.hours}</strong></div>
              <span className={`detail-availability${selectedStation.availablePlugs === 0 ? ' detail-availability--busy' : ''}`}>
                <span />{selectedStation.availablePlugs > 0 ? `${selectedStation.availablePlugs} prise${selectedStation.availablePlugs > 1 ? 's' : ''} libre${selectedStation.availablePlugs > 1 ? 's' : ''}` : 'Toutes les prises sont occupées'}
              </span>
            </section>
          )}
          <p className="demo-notice">Données de démonstration à titre indicatif · Les disponibilités et tarifs ne sont pas transmis en temps réel.</p>
        </section>

        <section className="usecase-section" id="cas-utilisation">
          <div className="section-heading usecase-heading">
            <div>
              <p className="eyebrow"><span /> ANALYSE DU SYSTÈME</p>
              <h2>Diagramme de cas <em>d'utilisation.</em></h2>
            </div>
            <p className="section-heading__note">Les principales interactions entre les utilisateurs et l'application EV Tunisia.</p>
          </div>

          <div className="usecase-diagram" role="img" aria-label="Diagramme UML des cas d'utilisation d'EV Tunisia">
            <div className="usecase-actor usecase-actor--user">
              <span className="usecase-actor__icon" aria-hidden="true"><span /></span>
              <strong>Utilisateur</strong>
            </div>

            <div className="usecase-system">
              <strong className="usecase-system__title">EV Tunisia</strong>
              <div className="usecase-list">
                <span className="usecase-item usecase-item--main">Consulter la carte</span>
                <span className="usecase-item">Rechercher une borne</span>
                <span className="usecase-item">Filtrer les stations</span>
                <span className="usecase-item">Consulter les détails</span>
                <span className="usecase-item">Vérifier la disponibilité</span>
                <span className="usecase-item">Consulter tarifs et horaires</span>
              </div>
            </div>

            <div className="usecase-actor usecase-actor--system">
              <span className="usecase-actor__icon usecase-actor__icon--system" aria-hidden="true">OSM</span>
              <strong>OpenStreetMap</strong>
            </div>

            <span className="usecase-link usecase-link--left usecase-link--one" aria-hidden="true" />
            <span className="usecase-link usecase-link--left usecase-link--two" aria-hidden="true" />
            <span className="usecase-link usecase-link--left usecase-link--three" aria-hidden="true" />
            <span className="usecase-link usecase-link--right" aria-hidden="true" />
          </div>
        </section>

        <section className="about-section" id="apropos">
          <div className="about-section__mark"><BoltIcon /></div>
          <div><p className="eyebrow"><span /> SIMPLIFIER CHAQUE TRAJET</p><h2>La Tunisie avance,<br /><em>une recharge à la fois.</em></h2></div>
          <p className="about-section__copy">EV Tunisia rassemble en un seul endroit les informations utiles pour trouver un point de recharge et préparer ses déplacements électriques à travers le pays.</p>
          <a href="#carte" className="about-section__link">Explorer les stations <span aria-hidden="true">↗</span></a>
        </section>
      </main>

      <footer className="footer">
        <a className="brand brand--footer" href="#accueil">
          <span className="brand__symbol"><BoltIcon /></span>
          <span className="brand__wordmark">EV<span>Tunisia</span></span>
        </a>
        <span>Un projet de démonstration · Données indicatives</span>
        <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap</a>
        <span className="footer__copy">© 2026 EV Tunisia</span>
      </footer>
    </div>
  )
}

export default App
