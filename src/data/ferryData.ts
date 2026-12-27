export type AircraftEstimatorType =
  | "Air Tractor AT-802"
  | "AT-502"
  | "Thrush S2R"
  | "Turboprop"
  | "Piston/Single";

export type RegionOption =
  | "USA"
  | "South America"
  | "Caribbean"
  | "Europe"
  | "Africa";

export interface RouteEstimate {
  stops: number;
  days: string;
  distanceNm: string;
  auxConfig: string;
  corridor: string;
  waypoints: string[];
}

export const ESTIMATOR_AIRCRAFT: AircraftEstimatorType[] = [
  "Air Tractor AT-802",
  "AT-502",
  "Thrush S2R",
  "Turboprop",
  "Piston/Single",
];

export const ORIGIN_REGIONS: RegionOption[] = ["USA", "Europe", "South America"];

export const DESTINATION_REGIONS: RegionOption[] = [
  "South America",
  "Caribbean",
  "Europe",
  "Africa",
  "USA",
];

export function calculateRouteEstimate(
  aircraft: AircraftEstimatorType,
  origin: RegionOption,
  destination: RegionOption
): RouteEstimate {
  const isAg =
    aircraft === "Air Tractor AT-802" ||
    aircraft === "AT-502" ||
    aircraft === "Thrush S2R";
  const isPiston = aircraft === "Piston/Single";

  if (origin === destination) {
    return {
      stops: isPiston ? 2 : 1,
      days: "1–2",
      distanceNm: "950 – 1,400 NM",
      auxConfig: isAg ? "Hopper / Standard Ferry Kit" : "Standard Fuel Tanks",
      corridor: `${origin} Domestic Positioning`,
      waypoints: ["Primary Departure FBO", "Regional Tech Refuel", "Destination Ramp"],
    };
  }

  const key = `${origin}->${destination}`;

  const routeMatrix: Record<
    string,
    { baseNm: number; agStops: number; tpStops: number; piStops: number; waypoints: string[] }
  > = {
    "USA->South America": {
      baseNm: 4650,
      agStops: 7,
      tpStops: 3,
      piStops: 6,
      waypoints: ["KOPF (Miami)", "MBPV (Providenciales)", "TAPA (Antigua)", "SYCJ (Georgetown)", "SBEG (Manaus)", "SAAR (Rosario)"],
    },
    "USA->Caribbean": {
      baseNm: 1350,
      agStops: 2,
      tpStops: 1,
      piStops: 2,
      waypoints: ["KOPF (Miami)", "MYNN (Nassau)", "MDSD / TJSJ (San Juan)"],
    },
    "USA->Europe": {
      baseNm: 4300,
      agStops: 6,
      tpStops: 3,
      piStops: 5,
      waypoints: ["KBGR (Bangor)", "CYYR (Goose Bay)", "BGBW (Narsarsuaq)", "BIRK (Reykjavik)", "EGPK (Prestwick)"],
    },
    "USA->Africa": {
      baseNm: 5400,
      agStops: 8,
      tpStops: 4,
      piStops: 7,
      waypoints: ["KOPF (Miami)", "TXKF (Bermuda)", "LPLA (Azores)", "GMMN (Casablanca)", "FACT / DTTA"],
    },
    "Europe->South America": {
      baseNm: 5600,
      agStops: 8,
      tpStops: 4,
      piStops: 7,
      waypoints: ["LEMD / LPPT", "GCLP (Gran Canaria)", "GVNP (Praia)", "SBFZ (Fortaleza)", "SAAR (Argentina)"],
    },
    "Europe->Africa": {
      baseNm: 2800,
      agStops: 4,
      tpStops: 2,
      piStops: 4,
      waypoints: ["LEMG (Malaga)", "GMMN (Casablanca)", "GOBD (Dakar)", "FALA (Lanseria)"],
    },
    "Europe->USA": {
      baseNm: 4350,
      agStops: 6,
      tpStops: 3,
      piStops: 5,
      waypoints: ["EGPK (Prestwick)", "BIRK (Reykjavik)", "BGBW (Greenland)", "CYYR (Goose Bay)", "KOPF (Miami)"],
    },
    "Europe->Caribbean": {
      baseNm: 4100,
      agStops: 6,
      tpStops: 3,
      piStops: 5,
      waypoints: ["LPPT (Lisbon)", "LPLA (Azores)", "TXKF (Bermuda)", "TJSJ (San Juan)"],
    },
    "South America->USA": {
      baseNm: 4650,
      agStops: 7,
      tpStops: 3,
      piStops: 6,
      waypoints: ["SAAR (Rosario)", "SBEG (Manaus)", "TTPP (Port of Spain)", "MDSD", "KOPF (Miami)"],
    },
    "South America->Europe": {
      baseNm: 5600,
      agStops: 8,
      tpStops: 4,
      piStops: 7,
      waypoints: ["SAAR (Argentina)", "SBFZ (Fortaleza)", "GVNP (Cape Verde)", "GCLP (Canarias)", "LPPT (Lisbon)"],
    },
    "South America->Caribbean": {
      baseNm: 2950,
      agStops: 4,
      tpStops: 2,
      piStops: 4,
      waypoints: ["SAAR / SBGR", "SBEG (Manaus)", "TTPP (Trinidad)", "TJSJ (San Juan)"],
    },
    "South America->Africa": {
      baseNm: 4500,
      agStops: 7,
      tpStops: 3,
      piStops: 6,
      waypoints: ["SBGR (Sao Paulo)", "SBFZ (Fortaleza)", "FHAW / GVNP", "GOBD (Dakar)", "FALA (Johannesburg)"],
    },
  };

  const entry = routeMatrix[key] ?? {
    baseNm: 3800,
    agStops: 5,
    tpStops: 3,
    piStops: 5,
    waypoints: [origin, "Atlantic Tech Hub", destination],
  };

  const stops = isAg ? entry.agStops : isPiston ? entry.piStops : entry.tpStops;
  const days = isAg
    ? `${Math.max(3, stops - 1)}–${stops + 1}`
    : isPiston
    ? `${Math.max(3, stops)}–${stops + 2}`
    : `${Math.max(2, stops)}–${stops + 1}`;

  const auxConfig =
    aircraft === "Air Tractor AT-802"
      ? "800-Gal Hopper Ferry Kit + Wing Aux"
      : isAg
      ? "Hopper Bladder / Internal Ferry Tank"
      : isPiston
      ? "Turtle-Pac / Internal Cabin Aux Tank"
      : "Long-Range Standard + Optional Cabin Ferry";

  return {
    stops,
    days,
    distanceNm: `~${entry.baseNm.toLocaleString()} NM`,
    auxConfig,
    corridor: `${origin} → ${destination}`,
    waypoints: entry.waypoints,
  };
}

export interface MapHub {
  id: string;
  name: string;
  regionLabel: { en: string; es: string };
  x: number;
  y: number;
  isHq?: boolean;
  duration: { en: string; es: string };
  stops: string;
  aircraft: string;
  distance: string;
}

// Coordinates mapped to a crisp 1000x520 world projection SVG
export const MAP_HUBS: MapHub[] = [
  {
    id: "florida",
    name: "Florida HQ (KOPF)",
    regionLabel: { en: "USA Dispatch Hub", es: "Base Principal EE. UU." },
    x: 248,
    y: 196,
    isHq: true,
    duration: { en: "Primary Dispatch Center", es: "Centro Principal de Despacho" },
    stops: "Miami Executive / Olney TX / Wichita",
    aircraft: "AT-802, AT-502, King Air, PC-12, SR22T",
    distance: "HQ 24/7",
  },
  {
    id: "caribbean",
    name: "Caribbean Corridor",
    regionLabel: { en: "Bahamas • DR • Puerto Rico", es: "Bahamas • RD • Puerto Rico" },
    x: 288,
    y: 230,
    duration: { en: "1–2 Flight Days", es: "1–2 Días de Vuelo" },
    stops: "Nassau (MYNN) → Providenciales → San Juan",
    aircraft: "AT-502, AT-802, Cessna Caravan, Piston",
    distance: "1,150 NM",
  },
  {
    id: "argentina",
    name: "Argentina (SAAR / SABE)",
    regionLabel: { en: "South America Hub", es: "Base Sudamérica" },
    x: 332,
    y: 418,
    duration: { en: "5–7 Flight Days", es: "5–7 Días de Vuelo" },
    stops: "Antigua → Georgetown → Manaus → Asunción",
    aircraft: "Air Tractor AT-802, AT-502, Thrush S2R",
    distance: "4,650 NM",
  },
  {
    id: "europe",
    name: "Western Europe",
    regionLabel: { en: "Portugal • Spain • UK", es: "Portugal • España • Reino Unido" },
    x: 502,
    y: 152,
    duration: { en: "3–5 Flight Days", es: "3–5 Días de Vuelo" },
    stops: "Bangor → Goose Bay → Greenland → Reykjavik",
    aircraft: "PC-12, King Air 260, AT-802F Fire Boss",
    distance: "4,300 NM",
  },
  {
    id: "africa",
    name: "West & Southern Africa",
    regionLabel: { en: "Morocco • Senegal • South Africa", es: "Marruecos • Senegal • Sudáfrica" },
    x: 536,
    y: 284,
    duration: { en: "6–8 Flight Days", es: "6–8 Días de Vuelo" },
    stops: "Bermuda → Azores → Gran Canaria → Dakar",
    aircraft: "Air Tractor AT-802, Thrush, Turboprops",
    distance: "5,400 NM",
  },
];

export type FleetCategory = "all" | "air-tractor" | "turboprops" | "piston";

export interface FleetItem {
  id: string;
  model: string;
  manufacturer: string;
  category: Exclude<FleetCategory, "all">;
  image: string;
  ferryRange: string;
  cruiseSpeed: string;
  auxTanks: { en: string; es: string };
  typicalRoutes: { en: string; es: string };
  specs: string[];
}

export const FLEET_CATALOG: FleetItem[] = [
  {
    id: "at-802",
    model: "Air Tractor AT-802A / 802F",
    manufacturer: "Air Tractor • PT6A-65AG / 67AG",
    category: "air-tractor",
    image: "/images/hero-at802.jpg",
    ferryRange: "1,650 NM (w/ Aux)",
    cruiseSpeed: "175 KTAS",
    auxTanks: {
      en: "380-gal standard + 800-gal hopper ferry system",
      es: "380 gal estándar + sistema ferry en tolva de 800 gal",
    },
    typicalRoutes: {
      en: "Texas / Florida → Argentina, Brazil, Spain, Australia",
      es: "Texas / Florida → Argentina, Brasil, España, Australia",
    },
    specs: ["PT6A Turbine", "Transoceanic Ready", "HF / Iridium SATCOM"],
  },
  {
    id: "at-502",
    model: "Air Tractor AT-502XP / 502B",
    manufacturer: "Air Tractor • PT6A-140AG",
    category: "air-tractor",
    image: "/images/fleet-ag.jpg",
    ferryRange: "1,320 NM (w/ Aux)",
    cruiseSpeed: "155 KTAS",
    auxTanks: {
      en: "234-gal wing tanks + 500-gal certified hopper bladder",
      es: "234 gal alares + vejiga ferry certificada en tolva de 500 gal",
    },
    typicalRoutes: {
      en: "Olney, TX → Rosario, Cordoba, Uruguay & Paraguay",
      es: "Olney, TX → Rosario, Córdoba, Uruguay y Paraguay",
    },
    specs: ["Ag-Aviation Flagship", "Island-Hop Proven", "Pre-Buy Specialist"],
  },
  {
    id: "pc-12",
    model: "Pilatus PC-12 NGX",
    manufacturer: "Pilatus • PT6E-67XP",
    category: "turboprops",
    image: "/images/fleet-turboprop.jpg",
    ferryRange: "1,845 NM",
    cruiseSpeed: "290 KTAS",
    auxTanks: {
      en: "402-gal integral wings (optional cabin ferry pod)",
      es: "402 gal integrales en ala (tanque auxiliar opcional en cabina)",
    },
    typicalRoutes: {
      en: "USA ↔ Europe (North Atlantic) • Switzerland ↔ LATAM",
      es: "EE. UU. ↔ Europa (Atlántico Norte) • Suiza ↔ LATAM",
    },
    specs: ["Pressurized FL300", "RVSM / NAT HLA", "Single-Pilot IFR"],
  },
  {
    id: "king-air-260",
    model: "Beechcraft King Air 260 / 360",
    manufacturer: "Textron • Twin PT6A-52",
    category: "turboprops",
    image: "/images/fleet-turboprop.jpg",
    ferryRange: "1,720 NM (2,150 NM Aux)",
    cruiseSpeed: "310 KTAS",
    auxTanks: {
      en: "544-gal standard + optional internal cabin ferry tank",
      es: "544 gal estándar + tanque ferry interno opcional",
    },
    typicalRoutes: {
      en: "Miami → Buenos Aires • North Atlantic → Geneva / Nairobi",
      es: "Miami → Buenos Aires • Atlántico Norte → Ginebra / Nairobi",
    },
    specs: ["Twin Turbine", "High-Altitude", "Global Customs Support"],
  },
  {
    id: "cirrus-sr22t",
    model: "Cirrus SR22T GTS",
    manufacturer: "Cirrus • Continental TSIO-550-K",
    category: "piston",
    image: "/images/fleet-piston.jpg",
    ferryRange: "1,480 NM (w/ Turtle-Pac)",
    cruiseSpeed: "185 KTAS",
    auxTanks: {
      en: "92-gal wing + 80-gal aft cabin ferry tank",
      es: "92 gal alares + tanque auxiliar trasero de 80 gal",
    },
    typicalRoutes: {
      en: "Knoxville / Florida → Caribbean, Brazil, Europe & Africa",
      es: "Knoxville / Florida → Caribe, Brasil, Europa y África",
    },
    specs: ["FIKI / Oxygen", "Over-Water Kit", "CAPS Certified"],
  },
  {
    id: "cessna-t206h",
    model: "Cessna T206H / Bonanza G36",
    manufacturer: "Textron • Single Piston",
    category: "piston",
    image: "/images/fleet-piston.jpg",
    ferryRange: "1,350 NM (w/ Aux)",
    cruiseSpeed: "160 KTAS",
    auxTanks: {
      en: "87-gal standard + 100-gal internal long-range bladder",
      es: "87 gal estándar + vejiga interna de largo alcance de 100 gal",
    },
    typicalRoutes: {
      en: "Wichita / Miami → Central America, Andes & Caribbean",
      es: "Wichita / Miami → Centroamérica, Andes y Caribe",
    },
    specs: ["Utility / Executive", "HF Radio Equipped", "Customs Ready"],
  },
];

export interface LiveryScheme {
  id: "classic-yellow" | "pearl-gold" | "stealth-gold" | "crimson-white";
  name: { en: string; es: string };
  subtitle: { en: string; es: string };
  swatchPrimary: string;
  swatchSecondary: string;
  fuselageTop: string;
  fuselageBottom: string;
  wingColor: string;
  stripeColor: string;
  tailAccent: string;
  spinnerColor: string;
  regColor: string;
}

export const LIVERY_SCHEMES: LiveryScheme[] = [
  {
    id: "classic-yellow",
    name: { en: "Classic Yellow", es: "Amarillo Clásico" },
    subtitle: { en: "High-Vis Ag Standard", es: "Estándar Agrícola Alta Visibilidad" },
    swatchPrimary: "#F2B705",
    swatchSecondary: "#1D1E22",
    fuselageTop: "#F2B705",
    fuselageBottom: "#D99B00",
    wingColor: "#E6AA04",
    stripeColor: "#141518",
    tailAccent: "#141518",
    spinnerColor: "#E5E7EB",
    regColor: "#141518",
  },
  {
    id: "pearl-gold",
    name: { en: "White & Gold", es: "Blanco / Dorado" },
    subtitle: { en: "Executive Delivery Livery", es: "Librea Ejecutiva de Entrega" },
    swatchPrimary: "#F3F2EE",
    swatchSecondary: "#D4AF37",
    fuselageTop: "#F4F3EF",
    fuselageBottom: "#D8D6CE",
    wingColor: "#E6E4DC",
    stripeColor: "#D4AF37",
    tailAccent: "#D4AF37",
    spinnerColor: "#D4AF37",
    regColor: "#1E1E20",
  },
  {
    id: "stealth-gold",
    name: { en: "Black & Gold Tactical", es: "Negro / Dorado Tactical" },
    subtitle: { en: "The Ferry Company Signature", es: "Edición Insignia The Ferry Company" },
    swatchPrimary: "#202227",
    swatchSecondary: "#D4AF37",
    fuselageTop: "#272930",
    fuselageBottom: "#17181C",
    wingColor: "#22242A",
    stripeColor: "#D4AF37",
    tailAccent: "#D4AF37",
    spinnerColor: "#D4AF37",
    regColor: "#E5C158",
  },
  {
    id: "crimson-white",
    name: { en: "Red & White", es: "Rojo / Blanco" },
    subtitle: { en: "Fire Boss / Expedition", es: "Fire Boss / Expedición" },
    swatchPrimary: "#C82829",
    swatchSecondary: "#F5F5F5",
    fuselageTop: "#F4F4F5",
    fuselageBottom: "#C82829",
    wingColor: "#E5E7EB",
    stripeColor: "#991B1B",
    tailAccent: "#C82829",
    spinnerColor: "#F4F4F5",
    regColor: "#FFFFFF",
  },
];

export interface VisualizerModel {
  id: "exec-jet" | "at802" | "at502" | "turboprop";
  name: string;
  code: string;
  baseRangeNm: number;
  auxBonusNm: number;
  tailReg: string;
}

export const VISUALIZER_MODELS: VisualizerModel[] = [
  {
    id: "exec-jet",
    name: "Executive Twin Jet (Blueprint)",
    code: "TWIN TURBOFAN • 3-VIEW CAD",
    baseRangeNm: 3450,
    auxBonusNm: 750,
    tailReg: "N357TF",
  },
  {
    id: "at802",
    name: "Air Tractor AT-802",
    code: "PT6A-67AG • 800 GAL HOPPER",
    baseRangeNm: 820,
    auxBonusNm: 830,
    tailReg: "N802FC",
  },
  {
    id: "at502",
    name: "Air Tractor AT-502XP",
    code: "PT6A-140AG • 500 GAL HOPPER",
    baseRangeNm: 680,
    auxBonusNm: 640,
    tailReg: "LV-F502",
  },
  {
    id: "turboprop",
    name: "Executive Turboprop",
    code: "LONG-RANGE FERRY CONFIG",
    baseRangeNm: 1450,
    auxBonusNm: 680,
    tailReg: "N260TF",
  },
];

export interface AerospaceEvent {
  id: string;
  name: string;
  date: { en: string; es: string };
  location: string;
  focus: { en: string; es: string };
  booth: { en: string; es: string };
  badge: string;
}

export const AEROSPACE_EVENTS: AerospaceEvent[] = [
  {
    id: "sun-n-fun",
    name: "Sun 'n Fun Aerospace Expo",
    date: { en: "April 2026", es: "Abril 2026" },
    location: "Lakeland Linder Intl (KLAL), Florida",
    focus: {
      en: "Pre-buy consultations for Southeast US acquisitions, Caribbean ferry scheduling & Ag-fleet transitions.",
      es: "Consultas de pre-compra en EE. UU., programación de traslados al Caribe y transiciones de flotas agrícolas.",
    },
    booth: { en: "Florida Dispatch Team • Static Ramp & Chalet", es: "Equipo Florida • Plataforma Estática y Chalet" },
    badge: "LAKELAND, FL",
  },
  {
    id: "oshkosh",
    name: "EAA AirVenture Oshkosh",
    date: { en: "July 2026", es: "Julio 2026" },
    location: "Wittman Regional (KOSH), Wisconsin",
    focus: {
      en: "Transatlantic & South America ferry briefings, auxiliary fuel tank engineering, and international customs clinics.",
      es: "Briefings de cruces transatlánticos y Sudamérica, ingeniería de tanques auxiliares y clínica de aduanas.",
    },
    booth: { en: "Global Ops Directors • North 40 / Hangar Briefing", es: "Directores Ops Global • North 40 / Hangar Briefing" },
    badge: "OSHKOSH, WI",
  },
];
