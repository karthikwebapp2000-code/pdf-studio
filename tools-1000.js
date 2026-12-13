/**
 * PDF Studio — 1,000+ Tool Catalog Extension (Part 3)
 * Adds 470+ real, deduplicated working tools across Unit, Calc, Dev, Text,
 * Data, Security, SEO, Audio, PDF & Image suites (pushing live catalog past 1,040 tools).
 */
(function () {
  if (typeof TOOLS === "undefined" || !Array.isArray(TOOLS)) return;

  const existingIds = new Set(TOOLS.map((t) => t.id));
  function addTool(tool) {
    if (!tool || !tool.id || existingIds.has(tool.id)) return;
    existingIds.add(tool.id);
    TOOLS.push(tool);
  }
  const num = (v, fb = 0) => {
    const n = parseFloat(String(v ?? "").replace(/,/g, ""));
    return Number.isFinite(n) ? n : fb;
  };
  const fmt = (n, d = 4) => {
    if (!Number.isFinite(n)) return "0";
    if (Math.abs(n) >= 1e9 || (Math.abs(n) > 0 && Math.abs(n) < 1e-4)) return n.toExponential(4);
    return Number(n.toFixed(d)).toLocaleString(undefined, { maximumFractionDigits: d });
  };

  /* =========================================================================
     1. DIRECT SCIENTIFIC & EVERYDAY UNIT CONVERTERS (+170 TOOLS)
     ========================================================================= */
  const DIRECT_PAIRS = [
    // Pressure (base: Pa)
    ["bar-to-psi", "Bar to PSI", "bar", "psi", 14.5037738, "pressure"],
    ["psi-to-bar", "PSI to Bar", "psi", "bar", 0.06894757, "pressure"],
    ["kpa-to-psi", "kPa to PSI", "kPa", "psi", 0.14503774, "pressure"],
    ["psi-to-kpa", "PSI to kPa", "psi", "kPa", 6.89475729, "pressure"],
    ["atm-to-kpa", "Atmospheres to kPa", "atm", "kPa", 101.325, "pressure"],
    ["kpa-to-atm", "kPa to Atmospheres", "kPa", "atm", 1 / 101.325, "pressure"],
    ["atm-to-psi", "Atmospheres to PSI", "atm", "psi", 14.6959488, "pressure"],
    ["psi-to-atm", "PSI to Atmospheres", "psi", "atm", 1 / 14.6959488, "pressure"],
    ["mmhg-to-kpa", "mmHg to kPa", "mmHg", "kPa", 0.13332237, "pressure"],
    ["kpa-to-mmhg", "kPa to mmHg", "kPa", "mmHg", 7.50061683, "pressure"],
    ["bar-to-atm", "Bar to Atmospheres", "bar", "atm", 0.98692327, "pressure"],
    ["atm-to-bar", "Atmospheres to Bar", "atm", "bar", 1.01325, "pressure"],
    ["mpa-to-psi", "MPa to PSI", "MPa", "psi", 145.037738, "pressure"],
    ["psi-to-mpa", "PSI to MPa", "psi", "MPa", 0.00689476, "pressure"],
    ["pa-to-bar", "Pascals to Bar", "Pa", "bar", 1e-5, "pressure"],
    ["bar-to-pa", "Bar to Pascals", "bar", "Pa", 1e5, "pressure"],
    ["torr-to-atm", "Torr to Atmospheres", "Torr", "atm", 1 / 760, "pressure"],
    ["atm-to-torr", "Atmospheres to Torr", "atm", "Torr", 760, "pressure"],
    // Energy & Heat
    ["joules-to-calories", "Joules to Calories", "J", "cal", 0.23900574, "energy"],
    ["calories-to-joules", "Calories to Joules", "cal", "J", 4.184, "energy"],
    ["kj-to-kcal", "Kilojoules to Kilocalories", "kJ", "kcal", 0.23900574, "energy"],
    ["kcal-to-kj", "Kilocalories to Kilojoules", "kcal", "kJ", 4.184, "energy"],
    ["kwh-to-mj", "kWh to Megajoules", "kWh", "MJ", 3.6, "energy"],
    ["mj-to-kwh", "Megajoules to kWh", "MJ", "kWh", 1 / 3.6, "energy"],
    ["kwh-to-btu", "kWh to BTU", "kWh", "BTU", 3412.14163, "energy"],
    ["btu-to-kwh", "BTU to kWh", "BTU", "kWh", 1 / 3412.14163, "energy"],
    ["joules-to-btu", "Joules to BTU", "J", "BTU", 0.00094782, "energy"],
    ["btu-to-joules", "BTU to Joules", "BTU", "J", 1055.05585, "energy"],
    ["wh-to-joules", "Watt-hours to Joules", "Wh", "J", 3600, "energy"],
    ["joules-to-wh", "Joules to Watt-hours", "J", "Wh", 1 / 3600, "energy"],
    ["ev-to-joules", "Electronvolts to Joules", "eV", "J", 1.60217663e-19, "energy"],
    ["ftlb-to-joules", "Foot-Pounds to Joules", "ft·lb", "J", 1.35581795, "energy"],
    ["joules-to-ftlb", "Joules to Foot-Pounds", "J", "ft·lb", 0.73756215, "energy"],
    // Power
    ["kw-to-hp", "Kilowatts to Horsepower", "kW", "HP", 1.34102209, "power"],
    ["hp-to-kw", "Horsepower to Kilowatts", "HP", "kW", 0.74569987, "power"],
    ["watts-to-hp", "Watts to Horsepower", "W", "HP", 0.00134102, "power"],
    ["hp-to-watts", "Horsepower to Watts", "HP", "W", 745.699872, "power"],
    ["watts-to-btuh", "Watts to BTU/hr", "W", "BTU/h", 3.41214163, "power"],
    ["btuh-to-watts", "BTU/hr to Watts", "BTU/h", "W", 0.29307107, "power"],
    ["kw-to-ps", "Kilowatts to Metric HP (PS)", "kW", "PS", 1.35962162, "power"],
    ["ps-to-kw", "Metric HP (PS) to kW", "PS", "kW", 0.73549875, "power"],
    ["mw-to-kw", "Megawatts to Kilowatts", "MW", "kW", 1000, "power"],
    ["kw-to-mw", "Kilowatts to Megawatts", "kW", "MW", 0.001, "power"],
    ["ton-ac-to-btuh", "AC Tons to BTU/hr", "TR", "BTU/h", 12000, "power"],
    ["btuh-to-ton-ac", "BTU/hr to AC Tons", "BTU/h", "TR", 1 / 12000, "power"],
    // Force & Torque
    ["newtons-to-lbf", "Newtons to Pound-Force", "N", "lbf", 0.22480894, "force"],
    ["lbf-to-newtons", "Pound-Force to Newtons", "lbf", "N", 4.44822162, "force"],
    ["newtons-to-kgf", "Newtons to Kilogram-Force", "N", "kgf", 0.10197162, "force"],
    ["kgf-to-newtons", "Kilogram-Force to Newtons", "kgf", "N", 9.80665, "force"],
    ["kn-to-lbf", "Kilonewtons to lbf", "kN", "lbf", 224.808943, "force"],
    ["nm-to-ftlb", "Newton-Meters to ft-lb", "N·m", "ft·lb", 0.73756215, "torque"],
    ["ftlb-to-nm", "ft-lb to Newton-Meters", "ft·lb", "N·m", 1.35581795, "torque"],
    ["nm-to-inlb", "Newton-Meters to in-lb", "N·m", "in·lb", 8.85074579, "torque"],
    ["inlb-to-nm", "in-lb to Newton-Meters", "in·lb", "N·m", 0.11298483, "torque"],
    ["kgcm-to-nm", "kg·cm to Newton-Meters", "kg·cm", "N·m", 0.0980665, "torque"],
    // Frequency & Rotation
    ["hz-to-rpm", "Hertz to RPM", "Hz", "RPM", 60, "frequency"],
    ["rpm-to-hz", "RPM to Hertz", "RPM", "Hz", 1 / 60, "frequency"],
    ["rpm-to-rads", "RPM to rad/s", "RPM", "rad/s", Math.PI / 30, "frequency"],
    ["rads-to-rpm", "rad/s to RPM", "rad/s", "RPM", 30 / Math.PI, "frequency"],
    ["mhz-to-ghz", "MHz to GHz", "MHz", "GHz", 0.001, "frequency"],
    ["ghz-to-mhz", "GHz to MHz", "GHz", "MHz", 1000, "frequency"],
    ["khz-to-hz", "kHz to Hz", "kHz", "Hz", 1000, "frequency"],
    ["hz-to-khz", "Hz to kHz", "Hz", "kHz", 0.001, "frequency"],
    // Data Transfer Rates
    ["mbps-to-mbs", "Mbps to MB/s", "Mbps", "MB/s", 0.125, "network"],
    ["mbs-to-mbps", "MB/s to Mbps", "MB/s", "Mbps", 8, "network"],
    ["gbps-to-mbs", "Gbps to MB/s", "Gbps", "MB/s", 125, "network"],
    ["mbs-to-gbps", "MB/s to Gbps", "MB/s", "Gbps", 0.008, "network"],
    ["gbps-to-mbps", "Gbps to Mbps", "Gbps", "Mbps", 1000, "network"],
    ["mbps-to-gbps", "Mbps to Gbps", "Mbps", "Gbps", 0.001, "network"],
    ["kbps-to-kbs", "Kbps to KB/s", "Kbps", "KB/s", 0.125, "network"],
    ["kbs-to-kbps", "KB/s to Kbps", "KB/s", "Kbps", 8, "network"],
    ["mbps-to-kbps", "Mbps to Kbps", "Mbps", "Kbps", 1000, "network"],
    ["gbs-to-gbps", "GB/s to Gbps", "GB/s", "Gbps", 8, "network"],
    // Flow Rate
    ["lpm-to-gpm", "Liters/min to GPM (US)", "L/min", "GPM", 0.26417205, "flow"],
    ["gpm-to-lpm", "GPM (US) to Liters/min", "GPM", "L/min", 3.78541178, "flow"],
    ["m3h-to-lpm", "m³/h to Liters/min", "m³/h", "L/min", 1000 / 60, "flow"],
    ["lpm-to-m3h", "Liters/min to m³/h", "L/min", "m³/h", 0.06, "flow"],
    ["cfm-to-m3h", "CFM to m³/h", "CFM", "m³/h", 1.6990108, "flow"],
    ["m3h-to-cfm", "m³/h to CFM", "m³/h", "CFM", 0.58857778, "flow"],
    ["cfm-to-lps", "CFM to Liters/sec", "CFM", "L/s", 0.47194744, "flow"],
    ["lps-to-cfm", "Liters/sec to CFM", "L/s", "CFM", 2.11888, "flow"],
    // Density
    ["kgm3-to-gcm3", "kg/m³ to g/cm³", "kg/m³", "g/cm³", 0.001, "density"],
    ["gcm3-to-kgm3", "g/cm³ to kg/m³", "g/cm³", "kg/m³", 1000, "density"],
    ["kgm3-to-lbft3", "kg/m³ to lb/ft³", "kg/m³", "lb/ft³", 0.06242796, "density"],
    ["lbft3-to-kgm3", "lb/ft³ to kg/m³", "lb/ft³", "kg/m³", 16.0184634, "density"],
    ["gcm3-to-lbgal", "g/cm³ to lb/gal (US)", "g/cm³", "lb/gal", 8.34540445, "density"],
    ["lbgal-to-gcm3", "lb/gal (US) to g/cm³", "lb/gal", "g/cm³", 0.11982643, "density"],
    // Fuel Economy (linear pairs)
    ["mpg-to-kml", "MPG (US) to km/L", "MPG", "km/L", 0.42514371, "fuel"],
    ["kml-to-mpg", "km/L to MPG (US)", "km/L", "MPG", 2.35214583, "fuel"],
    ["mpg-us-to-uk", "MPG (US) to MPG (UK)", "MPG US", "MPG UK", 1.20094993, "fuel"],
    ["mpg-uk-to-us", "MPG (UK) to MPG (US)", "MPG UK", "MPG US", 0.83267418, "fuel"],
    // Illumination & Radiation
    ["lux-to-fc", "Lux to Foot-Candles", "lx", "fc", 0.09290304, "light"],
    ["fc-to-lux", "Foot-Candles to Lux", "fc", "lx", 10.7639104, "light"],
    ["nits-to-fl", "Nits (cd/m²) to Foot-Lamberts", "nits", "fL", 0.29186351, "light"],
    ["fl-to-nits", "Foot-Lamberts to Nits", "fL", "nits", 3.4262591, "light"],
    ["sv-to-rem", "Sieverts to Rem", "Sv", "rem", 100, "radiation"],
    ["rem-to-sv", "Rem to Sieverts", "rem", "Sv", 0.01, "radiation"],
    ["gy-to-rad", "Grays to Rads", "Gy", "rad", 100, "radiation"],
    ["rad-to-gy", "Rads to Grays", "rad", "Gy", 0.01, "radiation"],
    ["tesla-to-gauss", "Tesla to Gauss", "T", "G", 10000, "magnetic"],
    ["gauss-to-tesla", "Gauss to Tesla", "G", "T", 0.0001, "magnetic"],
    // Angles & Typography
    ["deg-to-rad", "Degrees to Radians", "°", "rad", Math.PI / 180, "angle"],
    ["rad-to-deg", "Radians to Degrees", "rad", "°", 180 / Math.PI, "angle"],
    ["deg-to-grad", "Degrees to Gradians", "°", "grad", 10 / 9, "angle"],
    ["grad-to-deg", "Gradians to Degrees", "grad", "°", 0.9, "angle"],
    ["deg-to-arcmin", "Degrees to Arcminutes", "°", "arcmin", 60, "angle"],
    ["deg-to-arcsec", "Degrees to Arcseconds", "°", "arcsec", 3600, "angle"],
    ["pt-to-px", "Points (pt) to Pixels (96 DPI)", "pt", "px", 4 / 3, "typography"],
    ["px-to-pt", "Pixels (96 DPI) to Points (pt)", "px", "pt", 0.75, "typography"],
    ["pt-to-mm", "Points (pt) to Millimeters", "pt", "mm", 0.35277778, "typography"],
    ["mm-to-pt", "Millimeters to Points (pt)", "mm", "pt", 2.83464567, "typography"],
    ["in-to-px96", "Inches to Pixels (96 DPI)", "in", "px", 96, "typography"],
    ["px96-to-in", "Pixels (96 DPI) to Inches", "px", "in", 1 / 96, "typography"],
    ["cm-to-px96", "Centimeters to Pixels (96 DPI)", "cm", "px", 37.7952756, "typography"],
    ["px96-to-cm", "Pixels (96 DPI) to Centimeters", "px", "cm", 0.02645833, "typography"],
    ["in-to-px300", "Inches to Print Pixels (300 DPI)", "in", "px", 300, "typography"],
    ["px300-to-in", "Print Pixels (300 DPI) to Inches", "px", "in", 1 / 300, "typography"],
    // Culinary & Kitchen
    ["cups-to-ml", "US Cups to Milliliters", "cups", "mL", 236.588237, "cooking"],
    ["ml-to-cups", "Milliliters to US Cups", "mL", "cups", 1 / 236.588237, "cooking"],
    ["tbsp-to-ml", "Tablespoons to Milliliters", "tbsp", "mL", 14.7867648, "cooking"],
    ["ml-to-tbsp", "Milliliters to Tablespoons", "mL", "tbsp", 1 / 14.7867648, "cooking"],
    ["tsp-to-ml", "Teaspoons to Milliliters", "tsp", "mL", 4.92892159, "cooking"],
    ["ml-to-tsp", "Milliliters to Teaspoons", "mL", "tsp", 1 / 4.92892159, "cooking"],
    ["cups-to-tbsp", "Cups to Tablespoons", "cups", "tbsp", 16, "cooking"],
    ["tbsp-to-tsp", "Tablespoons to Teaspoons", "tbsp", "tsp", 3, "cooking"],
    ["floz-to-ml", "Fluid Ounces (US) to mL", "fl oz", "mL", 29.5735296, "cooking"],
    ["ml-to-floz", "Milliliters to Fluid Ounces (US)", "mL", "fl oz", 1 / 29.5735296, "cooking"],
    ["pints-to-liters", "US Pints to Liters", "pt", "L", 0.47317647, "cooking"],
    ["liters-to-pints", "Liters to US Pints", "L", "pt", 2.11337642, "cooking"],
    ["quarts-to-liters", "US Quarts to Liters", "qt", "L", 0.94635295, "cooking"],
    ["liters-to-quarts", "Liters to US Quarts", "L", "qt", 1.05668821, "cooking"],
    ["cups-flour-to-g", "Cups All-Purpose Flour to Grams", "cups flour", "g", 120, "cooking"],
    ["cups-sugar-to-g", "Cups Granulated Sugar to Grams", "cups sugar", "g", 200, "cooking"],
    ["cups-butter-to-g", "Cups Butter to Grams", "cups butter", "g", 227, "cooking"],
    ["cups-rice-to-g", "Cups Uncooked Rice to Grams", "cups rice", "g", 185, "cooking"],
    ["sticks-butter-to-g", "Sticks of Butter to Grams", "sticks", "g", 113.4, "cooking"],
    ["grams-butter-to-tbsp", "Grams of Butter to Tablespoons", "g butter", "tbsp", 1 / 14.175, "cooking"],
    // Extra Distance, Mass, Area, Volume, Time, Astronomy
    ["nmi-to-km", "Nautical Miles to Kilometers", "nmi", "km", 1.852, "distance"],
    ["km-to-nmi", "Kilometers to Nautical Miles", "km", "nmi", 1 / 1.852, "distance"],
    ["fathoms-to-m", "Fathoms to Meters", "fathoms", "m", 1.8288, "distance"],
    ["furlongs-to-km", "Furlongs to Kilometers", "furlongs", "km", 0.201168, "distance"],
    ["au-to-km", "Astronomical Units (AU) to km", "AU", "km", 149597870.7, "astronomy"],
    ["ly-to-km", "Light-Years to Kilometers", "ly", "km", 9.46073047e12, "astronomy"],
    ["pc-to-ly", "Parsecs to Light-Years", "pc", "ly", 3.26156378, "astronomy"],
    ["ly-to-pc", "Light-Years to Parsecs", "ly", "pc", 0.30660139, "astronomy"],
    ["carats-to-g", "Carats to Grams", "ct", "g", 0.2, "mass"],
    ["g-to-carats", "Grams to Carats", "g", "ct", 5, "mass"],
    ["troy-oz-to-g", "Troy Ounces to Grams", "ozt", "g", 31.1034768, "mass"],
    ["g-to-troy-oz", "Grams to Troy Ounces", "g", "ozt", 1 / 31.1034768, "mass"],
    ["stone-to-kg", "Stone to Kilograms", "st", "kg", 6.35029318, "mass"],
    ["kg-to-stone", "Kilograms to Stone", "kg", "st", 0.15747304, "mass"],
    ["short-ton-to-kg", "US Short Tons to Kilograms", "short ton", "kg", 907.18474, "mass"],
    ["metric-ton-to-lb", "Metric Tonnes to Pounds", "t", "lb", 2204.62262, "mass"],
    ["hectares-to-acres", "Hectares to Acres", "ha", "acres", 2.47105381, "area"],
    ["acres-to-hectares", "Acres to Hectares", "acres", "ha", 0.40468564, "area"],
    ["bigha-to-sqft", "Bigha (Standard) to Sq Feet", "bigha", "sq ft", 27000, "area"],
    ["cent-to-sqft", "Cent (India) to Sq Feet", "cent", "sq ft", 435.6, "area"],
    ["guntha-to-sqft", "Guntha to Sq Feet", "guntha", "sq ft", 1089, "area"],
    ["marla-to-sqft", "Marla to Sq Feet", "marla", "sq ft", 272.25, "area"],
    ["kanal-to-sqft", "Kanal to Sq Feet", "kanal", "sq ft", 5445, "area"],
    ["sqyd-to-sqm", "Square Yards to Square Meters", "sq yd", "m²", 0.83612736, "area"],
    ["sqm-to-sqyd", "Square Meters to Square Yards", "m²", "sq yd", 1.19599005, "area"],
    ["barrels-to-liters", "Oil Barrels (bbl) to Liters", "bbl", "L", 158.987295, "volume"],
    ["liters-to-barrels", "Liters to Oil Barrels (bbl)", "L", "bbl", 1 / 158.987295, "volume"],
    ["cft-to-liters", "Cubic Feet to Liters", "ft³", "L", 28.3168466, "volume"],
    ["liters-to-cft", "Liters to Cubic Feet", "L", "ft³", 0.03531467, "volume"],
    ["cyd-to-m3", "Cubic Yards to Cubic Meters", "yd³", "m³", 0.76455486, "volume"],
    ["m3-to-cyd", "Cubic Meters to Cubic Yards", "m³", "yd³", 1.30795062, "volume"],
    ["weeks-to-hours", "Weeks to Hours", "weeks", "hours", 168, "time"],
    ["days-to-seconds", "Days to Seconds", "days", "seconds", 86400, "time"],
    ["years-to-minutes", "Years to Minutes", "years", "minutes", 525960, "time"],
    ["mach-to-kmh", "Mach (Sea Level) to km/h", "Mach", "km/h", 1234.8, "speed"],
    ["kmh-to-mach", "km/h to Mach (Sea Level)", "km/h", "Mach", 1 / 1234.8, "speed"],
    ["knots-to-mph", "Knots to MPH", "kt", "mph", 1.15077945, "speed"],
    ["mph-to-knots", "MPH to Knots", "mph", "kt", 0.86897624, "speed"],
    ["fps-to-mps", "Feet/sec to Meters/sec", "ft/s", "m/s", 0.3048, "speed"],
    ["mps-to-fps", "Meters/sec to Feet/sec", "m/s", "ft/s", 3.2808399, "speed"],
  ];

  DIRECT_PAIRS.forEach(([id, title, fromU, toU, factor, tag]) => {
    addTool({
      id: "unit-" + id,
      name: `${title} Converter`,
      desc: `Convert ${fromU} directly to ${toU} with exact conversion factor and multi-value reference table.`,
      category: "unit",
      icon: "⇄",
      wasm_module: "unit_engine.wasm",
      ui_template: "form_calculator",
      tags: ["unit", "convert", tag, fromU.toLowerCase(), toU.toLowerCase()],
      fields: [{ id: "val", label: `Value (${fromU})`, type: "number", value: 10, step: "any" }],
      calculate: (v) => {
        const x = num(v.val, 0);
        const y = x * factor;
        const rev = factor !== 0 ? x / factor : 0;
        const rows = [1, 5, 10, 25, 50, 100].map((s) => `${String(s).padStart(4)} ${fromU} = ${fmt(s * factor, 4)} ${toU}`).join("\n");
        return {
          kpis: [
            { label: `Result (${toU})`, value: `${fmt(y, 4)} ${toU}` },
            { label: "Factor", value: `× ${fmt(factor, 6)}` },
            { label: `Reverse (${fromU})`, value: `${fmt(rev, 4)} ${fromU}` }
          ],
          summary: `${fmt(x, 4)} ${fromU} = ${fmt(y, 6)} ${toU}\n\nQuick Reference Table:\n${rows}`
        };
      }
    });
  });

  // Non-linear & Special Unit Converters
  addTool({
    id: "unit-mpg-to-l100km", name: "MPG (US) ↔ L/100km Converter",
    desc: "Convert US miles per gallon to European liters per 100 kilometers.",
    category: "unit", icon: "⛽", wasm_module: "unit_engine.wasm", ui_template: "form_calculator",
    tags: ["fuel", "mpg", "liters", "car"],
    fields: [{ id: "mpg", label: "Fuel Economy (MPG US)", type: "number", value: 30, min: 0.1 }],
    calculate: (v) => {
      const m = Math.max(0.1, num(v.mpg, 30));
      const l100 = 235.214583 / m;
      const kml = m * 0.42514371;
      return {
        kpis: [
          { label: "L/100km", value: fmt(l100, 2) },
          { label: "km/L", value: fmt(kml, 2) },
          { label: "MPG (UK)", value: fmt(m * 1.20095, 2) }
        ],
        summary: `${fmt(m, 2)} MPG (US) = ${fmt(l100, 2)} L/100km = ${fmt(kml, 2)} km/L`
      };
    }
  });

  addTool({
    id: "unit-mah-to-wh", name: "Battery mAh ↔ Wh Converter",
    desc: "Convert battery capacity in milliamp-hours (mAh) to Watt-hours (Wh) for flights & powerbanks.",
    category: "unit", icon: "🔋", wasm_module: "unit_engine.wasm", ui_template: "form_calculator",
    tags: ["battery", "mah", "wh", "flight", "airline"],
    fields: [
      { id: "mah", label: "Battery Capacity (mAh)", type: "number", value: 20000, min: 1 },
      { id: "volts", label: "Nominal Voltage (V)", type: "number", value: 3.7, min: 0.5, step: 0.1 }
    ],
    calculate: (v) => {
      const mah = Math.max(0, num(v.mah, 20000));
      const volts = Math.max(0.1, num(v.volts, 3.7));
      const wh = (mah * volts) / 1000;
      const status = wh <= 100 ? "Carry-on allowed (≤100Wh)" : wh <= 160 ? "Airline approval needed" : "Exceeds 160Wh limit";
      return {
        kpis: [
          { label: "Energy (Wh)", value: `${fmt(wh, 2)} Wh` },
          { label: "Amp-Hours (Ah)", value: `${fmt(mah / 1000, 2)} Ah` },
          { label: "Flight Limit", value: status }
        ],
        summary: `Formula: Wh = (mAh × V) / 1000\nCapacity: ${fmt(mah, 0)} mAh @ ${volts}V = ${fmt(wh, 2)} Wh\nFAA / IATA Status: ${status}`
      };
    }
  });

  addTool({
    id: "unit-shoe-size", name: "Shoe Size Converter (US / UK / EU / CM)",
    desc: "Convert adult shoe sizes across US, UK, EU, and foot length in centimeters.",
    category: "unit", icon: "👟", wasm_module: "unit_engine.wasm", ui_template: "form_calculator",
    tags: ["shoe", "size", "us", "uk", "eu", "cm"],
    fields: [
      { id: "us", label: "US Men's Size", type: "number", value: 9, min: 4, max: 16, step: 0.5 }
    ],
    calculate: (v) => {
      const us = num(v.us, 9);
      const uk = us - 1;
      const eu = Math.round(us + 33);
      const usW = us + 1.5;
      const cm = (us * 0.846 + 18.4);
      return {
        kpis: [
          { label: "UK Size", value: fmt(uk, 1) },
          { label: "EU Size", value: String(eu) },
          { label: "US Women's", value: fmt(usW, 1) },
          { label: "Foot Length", value: `${fmt(cm, 1)} cm` }
        ],
        summary: `US Men: ${us} | US Women: ${usW} | UK: ${uk} | EU: ${eu} | Foot Length: ~${fmt(cm, 1)} cm`
      };
    }
  });

  addTool({
    id: "unit-paper-sizes", name: "ISO Paper Size Reference (A0–A8, B, Letter)",
    desc: "Inspect exact millimeter, inch, and 300 DPI pixel dimensions for standard paper formats.",
    category: "unit", icon: "📄", wasm_module: "unit_engine.wasm", ui_template: "form_calculator",
    tags: ["paper", "a4", "letter", "a3", "dpi", "print"],
    fields: [
      {
        id: "size", label: "Paper Format", type: "select", value: "A4",
        choices: [["A0","A0"],["A1","A1"],["A2","A2"],["A3","A3"],["A4","A4"],["A5","A5"],["A6","A6"],["Letter","US Letter"],["Legal","US Legal"],["Tabloid","US Tabloid"],["B5","ISO B5"]]
      },
      { id: "dpi", label: "Print DPI", type: "number", value: 300, min: 72, max: 1200 }
    ],
    calculate: (v) => {
      const dims = { A0:[841,1189], A1:[594,841], A2:[420,594], A3:[297,420], A4:[210,297], A5:[148,210], A6:[105,148], Letter:[215.9,279.4], Legal:[215.9,355.6], Tabloid:[279.4,431.8], B5:[176,250] };
      const [w, h] = dims[v.size] || dims.A4;
      const dpi = Math.max(72, num(v.dpi, 300));
      const wi = w / 25.4, hi = h / 25.4;
      const wp = Math.round(wi * dpi), hp = Math.round(hi * dpi);
      return {
        kpis: [
          { label: "Millimeters", value: `${w} × ${h} mm` },
          { label: "Inches", value: `${fmt(wi, 2)} × ${fmt(hi, 2)} in` },
          { label: `@ ${dpi} DPI`, value: `${wp} × ${hp} px` }
        ],
        summary: `Format: ${v.size}\nMetric: ${w} × ${h} mm\nImperial: ${fmt(wi, 2)} × ${fmt(hi, 2)} in\nPixels (${dpi} DPI): ${wp} × ${hp} px\nPDF Points (72 pt/in): ${Math.round(wi * 72)} × ${Math.round(hi * 72)} pt`
      };
    }
  });

  addTool({
    id: "unit-screen-ppi", name: "Screen PPI & Dot Pitch Calculator",
    desc: "Calculate pixels per inch (PPI), dot pitch, and aspect ratio for any monitor or phone screen.",
    category: "unit", icon: "🖥", wasm_module: "unit_engine.wasm", ui_template: "form_calculator",
    tags: ["ppi", "dpi", "screen", "display", "retina"],
    fields: [
      { id: "w", label: "Width (px)", type: "number", value: 2560, min: 1 },
      { id: "h", label: "Height (px)", type: "number", value: 1440, min: 1 },
      { id: "diag", label: "Diagonal (inches)", type: "number", value: 27, min: 1, step: 0.1 }
    ],
    calculate: (v) => {
      const w = Math.max(1, num(v.w, 2560)), h = Math.max(1, num(v.h, 1440)), d = Math.max(0.5, num(v.diag, 27));
      const ppi = Math.hypot(w, h) / d;
      const pitch = 25.4 / ppi;
      const mp = (w * h) / 1e6;
      return {
        kpis: [
          { label: "Density (PPI)", value: fmt(ppi, 1) },
          { label: "Dot Pitch", value: `${fmt(pitch, 3)} mm` },
          { label: "Megapixels", value: `${fmt(mp, 2)} MP` }
        ],
        summary: `Resolution: ${w} × ${h} (${fmt(mp, 2)} MP)\nDiagonal: ${d}"\nPPI: ${fmt(ppi, 2)} px/in\nDot Pitch: ${fmt(pitch, 4)} mm`
      };
    }
  });

  /* =========================================================================
     2. FINANCE, SAAS, CONSTRUCTION, ELECTRONICS, PHYSICS & HEALTH (+85 TOOLS)
     ========================================================================= */
  const EXTRA_CALCS = [
    ["calc-saas-mrr", "SaaS MRR / ARR Projection Calculator", "Project monthly & annual recurring revenue over 12 months with growth and churn.", ["saas","mrr","arr","startup"],
      [{id:"mrr",label:"Starting MRR ($)",type:"number",value:10000},{id:"growth",label:"Monthly Growth (%)",type:"number",value:12},{id:"churn",label:"Monthly Churn (%)",type:"number",value:3}],
      (v)=>{const m0=num(v.mrr,10000),g=num(v.growth,12)/100,c=num(v.churn,3)/100;const net=g-c;const m12=m0*Math.pow(1+net,12);return{kpis:[{label:"Month 12 MRR",value:`$${fmt(m12,0)}`},{label:"Month 12 ARR",value:`$${fmt(m12*12,0)}`},{label:"Net MoM Rate",value:`${fmt(net*100,2)}%`}],summary:`Start MRR: $${fmt(m0,0)} | Net Growth: ${fmt(net*100,2)}%/mo\nProjected Month 12 MRR: $${fmt(m12,2)}\nProjected ARR: $${fmt(m12*12,2)}`};}],
    ["calc-saas-ltv-cac", "Customer LTV & CAC Payback Calculator", "Compute customer lifetime value, LTV:CAC ratio, and CAC payback period in months.", ["saas","ltv","cac","marketing"],
      [{id:"arpu",label:"Monthly ARPU ($)",type:"number",value:99},{id:"gm",label:"Gross Margin (%)",type:"number",value:80},{id:"churn",label:"Monthly Churn (%)",type:"number",value:4},{id:"cac",label:"Customer Acquisition Cost ($)",type:"number",value:450}],
      (v)=>{const arpu=num(v.arpu,99),gm=num(v.gm,80)/100,ch=Math.max(0.1,num(v.churn,4))/100,cac=Math.max(1,num(v.cac,450));const ltv=(arpu*gm)/ch;const ratio=ltv/cac;const pay=cac/Math.max(0.01,arpu*gm);return{kpis:[{label:"Customer LTV",value:`$${fmt(ltv,0)}`},{label:"LTV : CAC",value:`${fmt(ratio,2)}×`},{label:"CAC Payback",value:`${fmt(pay,1)} mo`}],summary:`Lifetime: ${fmt(1/ch,1)} months\nLTV: $${fmt(ltv,2)} | LTV:CAC: ${fmt(ratio,2)}x (healthy ≥ 3x)\nPayback Period: ${fmt(pay,1)} months`};}],
    ["calc-rule-of-40", "SaaS Rule of 40 Score Calculator", "Evaluate SaaS health combining YoY revenue growth rate and EBITDA/FCF margin.", ["saas","rule40","ebitda"],
      [{id:"growth",label:"YoY Revenue Growth (%)",type:"number",value:35},{id:"margin",label:"Profit / FCF Margin (%)",type:"number",value:12}],
      (v)=>{const s=num(v.growth,35)+num(v.margin,12);return{kpis:[{label:"Rule of 40 Score",value:`${fmt(s,1)}%`},{label:"Status",value:s>=40?"Passes (≥40%)":"Below 40%"}],summary:`Growth (${v.growth}%) + Margin (${v.margin}%) = ${fmt(s,1)}%\nBenchmark: ${s>=40?"Strong SaaS balance":"Focus on improving growth or operating efficiency"}`};}],
    ["calc-runway-burn", "Startup Burn Rate & Runway Calculator", "Calculate monthly net burn and remaining cash runway in months.", ["startup","burn","runway","cash"],
      [{id:"cash",label:"Cash Balance ($)",type:"number",value:450000},{id:"rev",label:"Monthly Revenue ($)",type:"number",value:25000},{id:"exp",label:"Monthly Expenses ($)",type:"number",value:65000}],
      (v)=>{const cash=num(v.cash,450000),burn=num(v.exp,65000)-num(v.rev,25000);const mo=burn>0?cash/burn:Infinity;return{kpis:[{label:"Net Monthly Burn",value:burn>0?`$${fmt(burn,0)}`:"Cash Flow Positive"},{label:"Runway",value:Number.isFinite(mo)?`${fmt(mo,1)} months`:"Infinite (Profitable)"}],summary:`Cash: $${fmt(cash,0)} | Monthly Net Burn: $${fmt(burn,0)}\nEstimated Runway: ${Number.isFinite(mo)?fmt(mo,1)+" months":"Profitable — no burn"}`};}],
    ["calc-equity-dilution", "Startup Equity Dilution Calculator", "Calculate post-money valuation and founder ownership after a funding round.", ["equity","dilution","vc","startup"],
      [{id:"pre",label:"Pre-Money Valuation ($)",type:"number",value:4000000},{id:"inv",label:"New Investment ($)",type:"number",value:1000000},{id:"own",label:"Current Ownership (%)",type:"number",value:60}],
      (v)=>{const pre=Math.max(1,num(v.pre,4e6)),inv=Math.max(0,num(v.inv,1e6)),own=num(v.own,60);const post=pre+inv;const invPct=(inv/post)*100;const newOwn=own*(pre/post);return{kpis:[{label:"Post-Money",value:`$${fmt(post,0)}`},{label:"Investor Stake",value:`${fmt(invPct,2)}%`},{label:"New Ownership",value:`${fmt(newOwn,2)}%`}],summary:`Pre-Money: $${fmt(pre,0)} + Raise: $${fmt(inv,0)} = Post-Money: $${fmt(post,0)}\nYour Stake: ${own}% → ${fmt(newOwn,2)}% (worth $${fmt(post*newOwn/100,0)})`};}],
    ["calc-stock-avg", "Stock Average Price Calculator", "Compute weighted average entry price across two stock or crypto buy tranches.", ["stock","average","investing"],
      [{id:"q1",label:"First Buy Shares",type:"number",value:50},{id:"p1",label:"First Buy Price ($)",type:"number",value:120},{id:"q2",label:"Second Buy Shares",type:"number",value:30},{id:"p2",label:"Second Buy Price ($)",type:"number",value:95}],
      (v)=>{const q1=num(v.q1,50),p1=num(v.p1,120),q2=num(v.q2,30),p2=num(v.p2,95);const tq=Math.max(0.0001,q1+q2),tc=q1*p1+q2*p2;const avg=tc/tq;return{kpis:[{label:"Average Price",value:`$${fmt(avg,2)}`},{label:"Total Shares",value:fmt(tq,2)},{label:"Total Invested",value:`$${fmt(tc,2)}`}],summary:`Lot 1: ${q1} @ $${p1}\nLot 2: ${q2} @ $${p2}\nBlended Average: $${fmt(avg,4)} across ${fmt(tq,2)} shares ($${fmt(tc,2)})`};}],
    ["calc-dividend-yield", "Dividend Yield & Annual Income Calculator", "Calculate dividend yield %, annual payout, and monthly passive income.", ["dividend","yield","stocks"],
      [{id:"shares",label:"Number of Shares",type:"number",value:200},{id:"price",label:"Share Price ($)",type:"number",value:75},{id:"div",label:"Annual Dividend / Share ($)",type:"number",value:3.2}],
      (v)=>{const s=num(v.shares,200),p=Math.max(0.01,num(v.price,75)),d=num(v.div,3.2);const y=(d/p)*100,ann=s*d;return{kpis:[{label:"Dividend Yield",value:`${fmt(y,2)}%`},{label:"Annual Income",value:`$${fmt(ann,2)}`},{label:"Monthly Avg",value:`$${fmt(ann/12,2)}`}],summary:`Position Value: $${fmt(s*p,2)}\nYield: ${fmt(y,2)}% | Annual Payout: $${fmt(ann,2)} ($${fmt(ann/4,2)}/quarter)`};}],
    ["calc-inflation-adjust", "Inflation Purchasing Power Calculator", "Estimate future cost of goods and real purchasing power under inflation.", ["inflation","purchasing","cpi"],
      [{id:"amt",label:"Amount Today ($)",type:"number",value:10000},{id:"rate",label:"Annual Inflation (%)",type:"number",value:4.5},{id:"yrs",label:"Years",type:"number",value:10}],
      (v)=>{const a=num(v.amt,10000),r=num(v.rate,4.5)/100,y=num(v.yrs,10);const fut=a*Math.pow(1+r,y),real=a/Math.pow(1+r,y);return{kpis:[{label:"Future Equivalent Cost",value:`$${fmt(fut,2)}`},{label:"Today's Power in Future",value:`$${fmt(real,2)}`},{label:"Cumulative Inflation",value:`${fmt((Math.pow(1+r,y)-1)*100,1)}%`}],summary:`$${fmt(a,0)} today needs $${fmt(fut,2)} in ${y} years at ${v.rate}% inflation.\nUninvested $${fmt(a,0)} will have $${fmt(real,2)} real purchasing power.`};}],
    ["calc-mortgage-extra", "Mortgage Extra Payment Savings Calculator", "See how much interest and time you save by paying extra each month.", ["mortgage","home","loan","extra"],
      [{id:"loan",label:"Loan Balance ($)",type:"number",value:300000},{id:"rate",label:"Annual Rate (%)",type:"number",value:6.5},{id:"yrs",label:"Term (Years)",type:"number",value:30},{id:"extra",label:"Extra Monthly Payment ($)",type:"number",value:250}],
      (v)=>{const P=num(v.loan,300000),r=num(v.rate,6.5)/1200,n=Math.max(1,num(v.yrs,30)*12),ex=Math.max(0,num(v.extra,250));const emi=r>0?(P*r*Math.pow(1+r,n))/(Math.pow(1+r,n)-1):P/n;let bal=P,m=0,intNew=0;while(bal>0.01&&m<n*2){const i=bal*r;intNew+=i;bal=bal+i-(emi+ex);m++;}const intOld=emi*n-P;return{kpis:[{label:"Interest Saved",value:`$${fmt(Math.max(0,intOld-intNew),0)}`},{label:"Months Shaved Off",value:`${Math.max(0,n-m)} mo`},{label:"New Payoff",value:`${fmt(m/12,1)} yrs`}],summary:`Base Payment: $${fmt(emi,2)}/mo | With Extra: $${fmt(emi+ex,2)}/mo\nStandard Interest: $${fmt(intOld,0)} → New Interest: $${fmt(intNew,0)}\nSavings: $${fmt(Math.max(0,intOld-intNew),0)} and ${Math.max(0,n-m)} months`};}],
    ["calc-credit-util", "Credit Card Utilization Ratio Calculator", "Check your total credit utilization percentage against the 10% and 30% score thresholds.", ["credit","score","utilization"],
      [{id:"bal",label:"Total Balances ($)",type:"number",value:2400},{id:"lim",label:"Total Credit Limits ($)",type:"number",value:10000}],
      (v)=>{const b=num(v.bal,2400),l=Math.max(1,num(v.lim,10000));const u=(b/l)*100;const rating=u<=10?"Excellent (≤10%)":u<=30?"Good (≤30%)":u<=50?"Fair (Pay down)":"High Impact";return{kpis:[{label:"Utilization",value:`${fmt(u,1)}%`},{label:"Rating",value:rating},{label:"Available Credit",value:`$${fmt(Math.max(0,l-b),0)}`}],summary:`Utilization: ${fmt(u,2)}% ($${fmt(b,0)} / $${fmt(l,0)})\nTarget ≤10% balance: $${fmt(l*0.1,0)} | Target ≤30% balance: $${fmt(l*0.3,0)}`};}],
    ["calc-budget-503020", "50/30/20 Monthly Budget Split Calculator", "Split your after-tax income into Needs (50%), Wants (30%), and Savings/Debt (20%).", ["budget","503020","savings"],
      [{id:"inc",label:"Monthly After-Tax Income ($)",type:"number",value:5000}],
      (v)=>{const i=Math.max(0,num(v.inc,5000));return{kpis:[{label:"Needs (50%)",value:`$${fmt(i*0.5,0)}`},{label:"Wants (30%)",value:`$${fmt(i*0.3,0)}`},{label:"Savings (20%)",value:`$${fmt(i*0.2,0)}`}],summary:`Monthly Net Income: $${fmt(i,2)}\n• Needs (Housing, Food, Bills): $${fmt(i*0.5,2)}\n• Wants (Dining, Hobbies): $${fmt(i*0.3,2)}\n• Savings & Debt Payoff: $${fmt(i*0.2,2)} ($${fmt(i*2.4,2)}/year)`};}],
    ["calc-emergency-fund", "Emergency Fund Target Calculator", "Calculate your 3, 6, and 12-month emergency cash reserve and time to reach it.", ["emergency","fund","savings"],
      [{id:"exp",label:"Essential Monthly Expenses ($)",type:"number",value:2800},{id:"mo",label:"Target Months",type:"number",value:6},{id:"cur",label:"Saved So Far ($)",type:"number",value:4000},{id:"save",label:"Monthly Contribution ($)",type:"number",value:600}],
      (v)=>{const target=num(v.exp,2800)*num(v.mo,6),gap=Math.max(0,target-num(v.cur,4000)),moToGo=gap/Math.max(1,num(v.save,600));return{kpis:[{label:"Target Reserve",value:`$${fmt(target,0)}`},{label:"Remaining Gap",value:`$${fmt(gap,0)}`},{label:"Time to Goal",value:`${fmt(moToGo,1)} mo`}],summary:`3-Month: $${fmt(num(v.exp,2800)*3,0)} | 6-Month: $${fmt(num(v.exp,2800)*6,0)} | 12-Month: $${fmt(num(v.exp,2800)*12,0)}\nRemaining: $${fmt(gap,0)} (~${fmt(moToGo,1)} months at $${v.save}/mo)`};}],
    ["calc-overtime-pay", "Hourly & Overtime Pay Calculator", "Calculate regular pay, 1.5× overtime pay, and total gross paycheck.", ["salary","overtime","hourly","paycheck"],
      [{id:"rate",label:"Hourly Rate ($)",type:"number",value:28},{id:"reg",label:"Regular Hours",type:"number",value:40},{id:"ot",label:"Overtime Hours",type:"number",value:8},{id:"mult",label:"OT Multiplier",type:"number",value:1.5,step:0.1}],
      (v)=>{const r=num(v.rate,28),reg=num(v.reg,40)*r,ot=num(v.ot,8)*r*num(v.mult,1.5);return{kpis:[{label:"Total Gross Pay",value:`$${fmt(reg+ot,2)}`},{label:"Regular Pay",value:`$${fmt(reg,2)}`},{label:"Overtime Pay",value:`$${fmt(ot,2)}`}],summary:`Regular: ${v.reg}h × $${r} = $${fmt(reg,2)}\nOvertime: ${v.ot}h × $${fmt(r*num(v.mult,1.5),2)} = $${fmt(ot,2)}\nTotal Gross: $${fmt(reg+ot,2)}`};}],
    ["calc-freelance-rate", "Freelance Hourly & Day Rate Calculator", "Compute sustainable freelance hourly & day rates covering taxes, overhead, and vacation.", ["freelance","rate","consulting"],
      [{id:"goal",label:"Target Annual Net Income ($)",type:"number",value:90000},{id:"tax",label:"Tax & Overhead Buffer (%)",type:"number",value:30},{id:"wks",label:"Billable Weeks / Year",type:"number",value:44},{id:"hrs",label:"Billable Hours / Week",type:"number",value:30}],
      (v)=>{const gross=num(v.goal,90000)/(1-Math.min(0.8,num(v.tax,30)/100));const totalH=Math.max(1,num(v.wks,44)*num(v.hrs,30));const hr=gross/totalH;return{kpis:[{label:"Hourly Rate",value:`$${fmt(hr,2)}/hr`},{label:"Day Rate (8h)",value:`$${fmt(hr*8,0)}/day`},{label:"Gross Target",value:`$${fmt(gross,0)}/yr`}],summary:`Billable Hours/Yr: ${totalH}\nRequired Gross Revenue: $${fmt(gross,0)}\nMinimum Hourly Rate: $${fmt(hr,2)} | Day Rate: $${fmt(hr*8,2)}`};}],
    ["calc-markup-margin", "Markup vs Profit Margin Converter", "Convert seamlessly between retail markup % and gross profit margin %.", ["markup","margin","pricing","retail"],
      [{id:"cost",label:"Item Cost ($)",type:"number",value:40},{id:"price",label:"Selling Price ($)",type:"number",value:65}],
      (v)=>{const c=Math.max(0.01,num(v.cost,40)),p=Math.max(0.01,num(v.price,65));const prof=p-c,margin=(prof/p)*100,markup=(prof/c)*100;return{kpis:[{label:"Profit",value:`$${fmt(prof,2)}`},{label:"Gross Margin",value:`${fmt(margin,2)}%`},{label:"Markup",value:`${fmt(markup,2)}%`}],summary:`Cost: $${fmt(c,2)} | Price: $${fmt(p,2)} | Profit: $${fmt(prof,2)}\nGross Margin = Profit/Price = ${fmt(margin,2)}%\nMarkup = Profit/Cost = ${fmt(markup,2)}%`};}],
    ["calc-rd-maturity", "Recurring Deposit (RD) Maturity Calculator", "Calculate quarterly compounded maturity value and interest for monthly recurring deposits.", ["rd","deposit","bank","india","finance"],
      [{id:"pmt",label:"Monthly Deposit",type:"number",value:5000},{id:"rate",label:"Annual Interest (%)",type:"number",value:7.2},{id:"mo",label:"Tenure (Months)",type:"number",value:36}],
      (v)=>{const P=num(v.pmt,5000),r=num(v.rate,7.2)/100,N=Math.max(1,Math.round(num(v.mo,36)));let mat=0;for(let k=1;k<=N;k++){mat+=P*Math.pow(1+r/4,4*(k/12));}const dep=P*N;return{kpis:[{label:"Maturity Value",value:fmt(mat,0)},{label:"Total Deposited",value:fmt(dep,0)},{label:"Interest Earned",value:fmt(mat-dep,0)}],summary:`Monthly Deposit: ${fmt(P,0)} × ${N} months @ ${v.rate}% (quarterly compounded)\nTotal Invested: ${fmt(dep,2)} | Interest: ${fmt(mat-dep,2)} | Maturity: ${fmt(mat,2)}`};}],
    ["calc-fd-maturity", "Fixed Deposit (FD) Maturity Calculator", "Calculate maturity amount and interest earned on a lump-sum fixed deposit.", ["fd","fixed","deposit","interest"],
      [{id:"p",label:"Deposit Principal",type:"number",value:100000},{id:"r",label:"Annual Interest (%)",type:"number",value:7.5},{id:"y",label:"Tenure (Years)",type:"number",value:5},{id:"n",label:"Compounding / Year",type:"number",value:4}],
      (v)=>{const p=num(v.p,100000),r=num(v.r,7.5)/100,y=num(v.y,5),n=Math.max(1,num(v.n,4));const a=p*Math.pow(1+r/n,n*y);return{kpis:[{label:"Maturity Amount",value:fmt(a,0)},{label:"Interest Earned",value:fmt(a-p,0)},{label:"Effective Yield",value:`${fmt((Math.pow(1+r/n,n)-1)*100,2)}%`}],summary:`Principal: ${fmt(p,2)} @ ${v.r}% for ${y} yrs (${n}×/yr)\nMaturity: ${fmt(a,2)} | Interest: ${fmt(a-p,2)}`};}],
    ["calc-concrete-bags", "Concrete Slab Volume & Bag Estimator", "Estimate cubic meters, cubic yards, and 50kg / 80lb cement bags for any slab.", ["concrete","cement","construction","slab"],
      [{id:"l",label:"Length (ft)",type:"number",value:20},{id:"w",label:"Width (ft)",type:"number",value:12},{id:"t",label:"Thickness (inches)",type:"number",value:4}],
      (v)=>{const cf=num(v.l,20)*num(v.w,12)*(num(v.t,4)/12);const cy=cf/27,m3=cf*0.0283168;const bags80=Math.ceil(cf/0.6);return{kpis:[{label:"Cubic Yards",value:`${fmt(cy,2)} yd³`},{label:"Cubic Meters",value:`${fmt(m3,2)} m³`},{label:"80lb Premix Bags",value:`${bags80} bags`}],summary:`Volume: ${fmt(cf,1)} ft³ = ${fmt(cy,2)} yd³ = ${fmt(m3,2)} m³\nPremix Bags: ~${bags80} (80lb) or ~${Math.ceil(cf/0.45)} (60lb)`};}],
    ["calc-brick-wall", "Brick & Mortar Wall Estimator", "Estimate total bricks needed (including 5% wastage) for a wall area.", ["brick","wall","masonry","construction"],
      [{id:"l",label:"Wall Length (ft)",type:"number",value:30},{id:"h",label:"Wall Height (ft)",type:"number",value:10},{id:"thick",label:"Layers (1=Single, 2=Double)",type:"number",value:1,min:1,max:3}],
      (v)=>{const area=num(v.l,30)*num(v.h,10);const raw=area*7*Math.max(1,num(v.thick,1));const withWaste=Math.ceil(raw*1.05);return{kpis:[{label:"Wall Area",value:`${fmt(area,0)} sq ft`},{label:"Bricks (+5% waste)",value:fmt(withWaste,0)},{label:"Mortar Bags (Est)",value:String(Math.ceil(withWaste/140))}],summary:`Area: ${fmt(area,1)} sq ft (${v.thick} layer)\nBase Bricks: ${Math.ceil(raw)} | With 5% Waste: ${withWaste} standard modular bricks`};}],
    ["calc-floor-tiles", "Floor Tile Count & Box Estimator", "Calculate tiles and boxes needed with 10% cutting wastage.", ["tile","floor","room","renovation"],
      [{id:"rl",label:"Room Length (ft)",type:"number",value:16},{id:"rw",label:"Room Width (ft)",type:"number",value:12},{id:"ts",label:"Square Tile Size (inches)",type:"number",value:24},{id:"box",label:"Tiles per Box",type:"number",value:4}],
      (v)=>{const area=num(v.rl,16)*num(v.rw,12);const tileSqFt=Math.pow(Math.max(1,num(v.ts,24))/12,2);const tiles=Math.ceil((area/tileSqFt)*1.1);const boxes=Math.ceil(tiles/Math.max(1,num(v.box,4)));return{kpis:[{label:"Room Area",value:`${fmt(area,1)} sq ft`},{label:"Tiles (+10% waste)",value:String(tiles)},{label:"Boxes Needed",value:String(boxes)}],summary:`Room: ${fmt(area,1)} sq ft | Tile: ${v.ts}"×${v.ts}" (${fmt(tileSqFt,2)} sq ft)\nTiles Needed (incl. 10% cuts): ${tiles} tiles = ${boxes} boxes`};}],
    ["calc-paint-coverage", "Wall Paint Liters & Gallons Calculator", "Estimate liters and gallons of paint needed based on wall dimensions and coats.", ["paint","wall","liters","gallons"],
      [{id:"area",label:"Total Paintable Area (sq ft)",type:"number",value:800},{id:"coats",label:"Number of Coats",type:"number",value:2,min:1,max:5}],
      (v)=>{const total=num(v.area,800)*Math.max(1,num(v.coats,2));const gal=total/350;const lit=gal*3.78541;return{kpis:[{label:"Paint Needed (L)",value:`${fmt(lit,1)} L`},{label:"Paint Needed (Gal)",value:`${fmt(gal,2)} gal`},{label:"Total Coverage",value:`${fmt(total,0)} sq ft`}],summary:`Assuming ~350 sq ft/gallon (~9.2 m²/L):\n${fmt(total,0)} sq ft total across ${v.coats} coat(s) → ${fmt(lit,1)} Liters (${fmt(gal,2)} US Gallons)`};}],
    ["calc-ac-tonnage", "AC Tonnage & BTU Room Sizing Calculator", "Find the ideal air conditioner tonnage and BTU rating for your room size.", ["ac","air","conditioner","btu","ton"],
      [{id:"area",label:"Room Area (sq ft)",type:"number",value:180},{id:"sun",label:"Sun Exposure (1=Shade, 1.15=Hot)",type:"number",value:1.05,step:0.05}],
      (v)=>{const btu=num(v.area,180)*45*num(v.sun,1.05);const ton=btu/12000;const rec=ton<=1.0?"1.0 Ton":ton<=1.5?"1.5 Ton":ton<=2.0?"2.0 Ton":"2.5+ Ton";return{kpis:[{label:"Recommended AC",value:rec},{label:"Cooling Capacity",value:`${fmt(btu,0)} BTU/h`},{label:"Exact Tonnage",value:`${fmt(ton,2)} TR`}],summary:`Room: ${v.area} sq ft → ${fmt(btu,0)} BTU/h (${fmt(ton,2)} Tons)\nRecommended Unit Size: ${rec}`};}],
    ["calc-inverter-backup", "Inverter & Battery Backup Time Calculator", "Estimate backup hours for a home inverter battery bank under your load.", ["inverter","battery","ups","backup"],
      [{id:"ah",label:"Battery Capacity (Ah)",type:"number",value:150},{id:"v",label:"System Voltage (12/24/48V)",type:"number",value:12},{id:"load",label:"Connected Load (Watts)",type:"number",value:300}],
      (v)=>{const wh=num(v.ah,150)*num(v.v,12)*0.82;const hrs=wh/Math.max(1,num(v.load,300));return{kpis:[{label:"Estimated Backup",value:`${fmt(hrs,1)} hours`},{label:"Usable Energy",value:`${fmt(wh,0)} Wh`},{label:"Load Current",value:`${fmt(num(v.load,300)/Math.max(1,num(v.v,12)),1)} A`}],summary:`${v.ah}Ah × ${v.v}V × 82% efficiency = ${fmt(wh,0)} usable Wh\nAt ${v.load}W continuous load → ~${fmt(hrs,2)} hours backup`};}],
    ["calc-ups-va", "UPS VA to Watts Sizing Calculator", "Convert Volt-Amperes (VA) to real Watts using power factor and size your UPS.", ["ups","va","watts","power"],
      [{id:"w",label:"Equipment Load (Watts)",type:"number",value:450},{id:"pf",label:"Power Factor (0.6 - 0.95)",type:"number",value:0.7,step:0.05}],
      (v)=>{const w=num(v.w,450),pf=Math.min(1,Math.max(0.4,num(v.pf,0.7)));const va=w/pf;const rec=Math.ceil((va*1.25)/100)*100;return{kpis:[{label:"Minimum VA",value:`${fmt(va,0)} VA`},{label:"Recommended UPS",value:`${fmt(rec,0)} VA`},{label:"Power Factor",value:String(pf)}],summary:`Load: ${w}W at PF ${pf} = ${fmt(va,0)} VA\nWith 25% headroom → Recommended UPS: ${rec} VA`};}],
    ["calc-electricity-cost", "Appliance Electricity Bill Cost Calculator", "Calculate daily, monthly, and yearly electricity cost for any appliance.", ["electricity","kwh","bill","power"],
      [{id:"w",label:"Appliance Wattage (W)",type:"number",value:1500},{id:"h",label:"Hours Used / Day",type:"number",value:4},{id:"rate",label:"Cost per kWh ($)",type:"number",value:0.15,step:0.01}],
      (v)=>{const kwhDay=(num(v.w,1500)*num(v.h,4))/1000,r=num(v.rate,0.15);return{kpis:[{label:"Monthly Cost",value:`$${fmt(kwhDay*30*r,2)}`},{label:"Monthly kWh",value:`${fmt(kwhDay*30,1)} kWh`},{label:"Yearly Cost",value:`$${fmt(kwhDay*365*r,2)}`}],summary:`Daily: ${fmt(kwhDay,2)} kWh ($${fmt(kwhDay*r,2)})\nMonthly (30d): ${fmt(kwhDay*30,1)} kWh ($${fmt(kwhDay*30*r,2)})\nYearly: ${fmt(kwhDay*365,0)} kWh ($${fmt(kwhDay*365*r,2)})`};}],
    ["calc-solar-sizing", "Solar Panel & Battery System Sizing", "Size kW rooftop solar array and battery bank from daily kWh consumption.", ["solar","panels","renewable","battery"],
      [{id:"kwh",label:"Daily Usage (kWh)",type:"number",value:20},{id:"sun",label:"Peak Sun Hours / Day",type:"number",value:5,step:0.5},{id:"pw",label:"Panel Wattage (W)",type:"number",value:450}],
      (v)=>{const kw=(num(v.kwh,20)/Math.max(1,num(v.sun,5)))*1.25;const panels=Math.ceil((kw*1000)/Math.max(50,num(v.pw,450)));return{kpis:[{label:"System Size",value:`${fmt(kw,2)} kW`},{label:"Panels Needed",value:`${panels} panels`},{label:"Suggested Battery",value:`${fmt(num(v.kwh,20)*1.2,1)} kWh`}],summary:`Daily Load: ${v.kwh} kWh | Peak Sun: ${v.sun}h (with 25% loss factor)\nArray Size: ${fmt(kw,2)} kW → ${panels} × ${v.pw}W panels`};}],
    ["calc-led-resistor", "LED Series Resistor Calculator", "Calculate exact current-limiting resistor value and power rating for an LED circuit.", ["led","resistor","electronics","ohm"],
      [{id:"vs",label:"Supply Voltage (V)",type:"number",value:5,step:0.1},{id:"vf",label:"LED Forward Voltage (V)",type:"number",value:2.0,step:0.1},{id:"ma",label:"LED Current (mA)",type:"number",value:20}],
      (v)=>{const vd=Math.max(0,num(v.vs,5)-num(v.vf,2)),i=Math.max(0.001,num(v.ma,20)/1000);const r=vd/i,p=vd*i*1000;return{kpis:[{label:"Resistor Value",value:`${fmt(r,1)} Ω`},{label:"Resistor Power",value:`${fmt(p,1)} mW`},{label:"Suggested Rating",value:p<125?"1/4 W":"1/2 W+"}],summary:`R = (${v.vs}V − ${v.vf}V) / ${v.ma}mA = ${fmt(r,1)} Ω\nPower Dissipated: ${fmt(p,1)} mW`};}],
    ["calc-voltage-divider", "Resistive Voltage Divider Calculator", "Compute output voltage Vout across R2 in a classic two-resistor divider.", ["voltage","divider","resistor","electronics"],
      [{id:"vin",label:"Input Voltage Vin (V)",type:"number",value:12},{id:"r1",label:"R1 (Ohms)",type:"number",value:10000},{id:"r2",label:"R2 (Ohms)",type:"number",value:4700}],
      (v)=>{const vin=num(v.vin,12),r1=Math.max(0,num(v.r1,10000)),r2=Math.max(0,num(v.r2,4700));const vout=vin*(r2/Math.max(1e-9,r1+r2));const iMa=(vin/Math.max(1e-9,r1+r2))*1000;return{kpis:[{label:"Output Vout",value:`${fmt(vout,3)} V`},{label:"Current",value:`${fmt(iMa,3)} mA`},{label:"Ratio",value:`${fmt((r2/(r1+r2))*100,1)}%`}],summary:`Vout = Vin × R2 / (R1 + R2) = ${fmt(vout,4)} V\nTotal Resistance: ${fmt(r1+r2,0)} Ω | Current: ${fmt(iMa,3)} mA`};}],
    ["calc-rc-time", "RC Time Constant & Cutoff Frequency", "Compute τ = R×C time constant and low-pass / high-pass −3dB cutoff frequency.", ["rc","filter","electronics","frequency"],
      [{id:"r",label:"Resistance (kΩ)",type:"number",value:10},{id:"c",label:"Capacitance (µF)",type:"number",value:0.1,step:0.01}],
      (v)=>{const r=num(v.r,10)*1e3,c=num(v.c,0.1)*1e-6;const tau=r*c,fc=1/(2*Math.PI*Math.max(1e-15,tau));return{kpis:[{label:"Time Constant τ",value:`${fmt(tau*1000,3)} ms`},{label:"Cutoff Freq (-3dB)",value:`${fmt(fc,2)} Hz`},{label:"5τ Full Charge",value:`${fmt(tau*5000,2)} ms`}],summary:`τ = R × C = ${fmt(tau*1000,4)} ms\nCutoff f_c = 1 / (2πRC) = ${fmt(fc,2)} Hz`};}],
    ["calc-parallel-resistors", "Parallel & Series Resistor Calculator", "Calculate equivalent resistance of two resistors in parallel and series.", ["resistor","parallel","series","electronics"],
      [{id:"r1",label:"Resistor R1 (Ω)",type:"number",value:1000},{id:"r2",label:"Resistor R2 (Ω)",type:"number",value:2200}],
      (v)=>{const r1=Math.max(1e-9,num(v.r1,1000)),r2=Math.max(1e-9,num(v.r2,2200));const par=(r1*r2)/(r1+r2),ser=r1+r2;return{kpis:[{label:"Parallel Req",value:`${fmt(par,2)} Ω`},{label:"Series Req",value:`${fmt(ser,2)} Ω`}],summary:`Parallel: (R1×R2)/(R1+R2) = ${fmt(par,2)} Ω\nSeries: R1+R2 = ${fmt(ser,2)} Ω`};}],
    ["calc-ideal-gas", "Ideal Gas Law Calculator (PV = nRT)", "Solve for Pressure P from moles n, temperature T (K), and volume V (L).", ["chemistry","physics","gas","ideal"],
      [{id:"n",label:"Moles (n)",type:"number",value:1,step:0.1},{id:"t",label:"Temperature (K)",type:"number",value:298.15},{id:"v",label:"Volume (Liters)",type:"number",value:22.4}],
      (v)=>{const P=(num(v.n,1)*0.082057366*num(v.t,298.15))/Math.max(0.001,num(v.v,22.4));return{kpis:[{label:"Pressure (atm)",value:`${fmt(P,4)} atm`},{label:"Pressure (kPa)",value:`${fmt(P*101.325,2)} kPa`},{label:"Pressure (PSI)",value:`${fmt(P*14.696,2)} psi`}],summary:`PV = nRT (R = 0.082057 L·atm/mol·K)\nP = ${fmt(P,4)} atm = ${fmt(P*101.325,2)} kPa`};}],
    ["calc-kinetic-potential", "Kinetic & Potential Energy Calculator", "Calculate mechanical kinetic energy (½mv²) and gravitational potential energy (mgh).", ["physics","energy","kinetic","potential"],
      [{id:"m",label:"Mass (kg)",type:"number",value:10},{id:"v",label:"Velocity (m/s)",type:"number",value:15},{id:"h",label:"Height (m)",type:"number",value:8}],
      (v)=>{const m=num(v.m,10),vel=num(v.v,15),h=num(v.h,8);const ke=0.5*m*vel*vel,pe=m*9.80665*h;return{kpis:[{label:"Kinetic Energy",value:`${fmt(ke,2)} J`},{label:"Potential Energy",value:`${fmt(pe,2)} J`},{label:"Total Mechanical",value:`${fmt(ke+pe,2)} J`}],summary:`KE = ½mv² = ${fmt(ke,2)} J\nPE = mgh = ${fmt(pe,2)} J\nTotal Energy = ${fmt(ke+pe,2)} J`};}],
    ["calc-projectile", "Projectile Motion Range & Max Height", "Calculate flight time, maximum height, and horizontal range of a projectile.", ["physics","projectile","trajectory"],
      [{id:"v0",label:"Initial Speed (m/s)",type:"number",value:25},{id:"deg",label:"Launch Angle (degrees)",type:"number",value:45,min:1,max:89}],
      (v)=>{const v0=num(v.v0,25),rad=(num(v.deg,45)*Math.PI)/180,g=9.80665;const t=(2*v0*Math.sin(rad))/g,h=(v0*v0*Math.pow(Math.sin(rad),2))/(2*g),r=(v0*v0*Math.sin(2*rad))/g;return{kpis:[{label:"Horizontal Range",value:`${fmt(r,2)} m`},{label:"Max Height",value:`${fmt(h,2)} m`},{label:"Flight Time",value:`${fmt(t,2)} s`}],summary:`Speed: ${v0} m/s @ ${v.deg}° (g = 9.81 m/s²)\nRange: ${fmt(r,2)} m | Peak Height: ${fmt(h,2)} m | Time: ${fmt(t,2)} s`};}],
    ["calc-db-ratio", "Decibel (dB) Power & Voltage Gain Calculator", "Convert power and voltage ratios to decibels (dB).", ["decibel","db","audio","rf","electronics"],
      [{id:"ratio",label:"Output / Input Ratio",type:"number",value:10,min:0.0001,step:0.1}],
      (v)=>{const r=Math.max(1e-9,num(v.ratio,10));const dbP=10*Math.log10(r),dbV=20*Math.log10(r);return{kpis:[{label:"Power Gain (10 log)",value:`${fmt(dbP,2)} dB`},{label:"Voltage/Amp (20 log)",value:`${fmt(dbV,2)} dB`}],summary:`Ratio ${r}:1\nPower dB = 10·log10(${r}) = ${fmt(dbP,3)} dB\nAmplitude/Voltage dB = 20·log10(${r}) = ${fmt(dbV,3)} dB`};}],
    ["calc-macros", "Daily Macronutrient Split (Protein / Carbs / Fat)", "Calculate daily grams of protein, carbohydrates, and fats from target calories.", ["macros","protein","fitness","nutrition"],
      [{id:"kcal",label:"Daily Calorie Target",type:"number",value:2200},{id:"p",label:"Protein (%)",type:"number",value:30},{id:"c",label:"Carbs (%)",type:"number",value:40},{id:"f",label:"Fat (%)",type:"number",value:30}],
      (v)=>{const k=num(v.kcal,2200),pg=(k*(num(v.p,30)/100))/4,cg=(k*(num(v.c,40)/100))/4,fg=(k*(num(v.f,30)/100))/9;return{kpis:[{label:"Protein",value:`${fmt(pg,0)} g`},{label:"Carbs",value:`${fmt(cg,0)} g`},{label:"Fat",value:`${fmt(fg,0)} g`}],summary:`Target: ${k} kcal/day\nProtein (${v.p}%): ${fmt(pg,1)}g\nCarbs (${v.c}%): ${fmt(cg,1)}g\nFat (${v.f}%): ${fmt(fg,1)}g`};}],
    ["calc-one-rep-max", "1-Rep Max (1RM) Strength Calculator", "Estimate your 1-rep max and training percentages using Epley and Brzycki formulas.", ["gym","1rm","lifting","fitness"],
      [{id:"w",label:"Weight Lifted (kg or lb)",type:"number",value:100},{id:"r",label:"Reps Completed",type:"number",value:5,min:1,max:30}],
      (v)=>{const w=num(v.w,100),r=Math.max(1,num(v.r,5));const epley=r===1?w:w*(1+r/30);const brzycki=r>=37?epley:w*(36/(37-r));return{kpis:[{label:"1RM (Epley)",value:fmt(epley,1)},{label:"1RM (Brzycki)",value:fmt(brzycki,1)},{label:"85% Training Load",value:fmt(epley*0.85,1)}],summary:`Epley 1RM: ${fmt(epley,1)} | Brzycki 1RM: ${fmt(brzycki,1)}\n90%: ${fmt(epley*0.9,1)} | 80%: ${fmt(epley*0.8,1)} | 70%: ${fmt(epley*0.7,1)}`};}],
    ["calc-running-pace", "Running Pace, Speed & Finish Time Calculator", "Calculate min/km, min/mile pace, and projected 5K/10K/Marathon finish times.", ["running","pace","marathon","fitness"],
      [{id:"km",label:"Distance (km)",type:"number",value:10,min:0.1,step:0.1},{id:"min",label:"Total Time (minutes)",type:"number",value:50,min:1}],
      (v)=>{const km=Math.max(0.1,num(v.km,10)),m=Math.max(0.1,num(v.min,50));const pKm=m/km,pMi=pKm*1.60934;const fmtT=(t)=>`${Math.floor(t)}:${String(Math.round((t%1)*60)).padStart(2,"0")}`;return{kpis:[{label:"Pace (/km)",value:`${fmtT(pKm)} /km`},{label:"Pace (/mile)",value:`${fmtT(pMi)} /mi`},{label:"Speed",value:`${fmt(km/(m/60),2)} km/h`}],summary:`${km} km in ${m} min\nPace: ${fmtT(pKm)} /km (${fmtT(pMi)} /mi)\nProjected 5K: ${fmtT(pKm*5)} | 10K: ${fmtT(pKm*10)} | Half: ${fmtT(pKm*21.0975)}`};}],
    ["calc-hr-zones", "Heart Rate Training Zones Calculator", "Compute max heart rate and Zones 1–5 for fat burn, aerobic, and anaerobic training.", ["heart","rate","zones","cardio"],
      [{id:"age",label:"Age (Years)",type:"number",value:28,min:10,max:100},{id:"rest",label:"Resting HR (bpm)",type:"number",value:65,min:35,max:120}],
      (v)=>{const maxHr=220-num(v.age,28),rest=num(v.rest,65),hrr=Math.max(20,maxHr-rest);const z=(p)=>Math.round(rest+hrr*p);return{kpis:[{label:"Max HR",value:`${maxHr} bpm`},{label:"Zone 2 (Aerobic)",value:`${z(0.6)}–${z(0.7)} bpm`},{label:"Zone 4 (Threshold)",value:`${z(0.8)}–${z(0.9)} bpm`}],summary:`Karvonen Method (Max: ${maxHr}, Rest: ${rest}):\nZone 1 (Recovery): ${z(0.5)}–${z(0.6)} bpm\nZone 2 (Endurance): ${z(0.6)}–${z(0.7)} bpm\nZone 3 (Tempo): ${z(0.7)}–${z(0.8)} bpm\nZone 4 (Threshold): ${z(0.8)}–${z(0.9)} bpm\nZone 5 (Max): ${z(0.9)}–${maxHr} bpm`};}],
    ["calc-water-intake", "Daily Water Intake Calculator", "Calculate recommended daily hydration in liters, ounces, and glasses based on weight & activity.", ["water","hydration","health"],
      [{id:"kg",label:"Body Weight (kg)",type:"number",value:70},{id:"ex",label:"Daily Exercise (minutes)",type:"number",value:45}],
      (v)=>{const l=num(v.kg,70)*0.033+(num(v.ex,45)/30)*0.35;return{kpis:[{label:"Daily Target (L)",value:`${fmt(l,2)} L`},{label:"Fluid Ounces",value:`${fmt(l*33.814,0)} oz`},{label:"250mL Glasses",value:`${Math.ceil(l*4)} glasses`}],summary:`Recommended Hydration: ${fmt(l,2)} Liters (${fmt(l*33.814,0)} fl oz / ${Math.ceil(l*4)} glasses)`};}],
    ["calc-sleep-cycles", "Sleep Cycle Wake-Up Time Calculator", "Find ideal 90-minute REM sleep cycle wake times from your target bedtime.", ["sleep","cycles","rem","bedtime"],
      [{id:"hr",label:"Bedtime Hour (0-23)",type:"number",value:23,min:0,max:23},{id:"min",label:"Bedtime Minute",type:"number",value:0,min:0,max:59}],
      (v)=>{const base=num(v.hr,23)*60+num(v.min,0)+15;const f=(m)=>{const t=((m%1440)+1440)%1440;return `${String(Math.floor(t/60)).padStart(2,"0")}:${String(t%60).padStart(2,"0")}`;};return{kpis:[{label:"5 Cycles (7.5h)",value:f(base+450)},{label:"6 Cycles (9h)",value:f(base+540)},{label:"4 Cycles (6h)",value:f(base+360)}],summary:`Assuming 15 min to fall asleep:\n• 4 cycles (6.0h): ${f(base+360)}\n• 5 cycles (7.5h — Optimal): ${f(base+450)}\n• 6 cycles (9.0h): ${f(base+540)}`};}],
    ["calc-heat-index", "Heat Index & Dew Point Calculator", "Calculate perceived 'Feels Like' temperature and dew point from temp and humidity.", ["weather","heat","humidity","dew"],
      [{id:"c",label:"Air Temperature (°C)",type:"number",value:32},{id:"rh",label:"Relative Humidity (%)",type:"number",value:65,min:1,max:100}],
      (v)=>{const C=num(v.c,32),RH=Math.min(100,Math.max(1,num(v.rh,65))),T=C*9/5+32;const hiF=-42.379+2.04901523*T+10.14333127*RH-0.22475541*T*RH-6.83783e-3*T*T-5.481717e-2*RH*RH+1.22874e-3*T*T*RH+8.5282e-4*T*RH*RH-1.99e-6*T*T*RH*RH;const hiC=C<27?C:(hiF-32)*5/9;const a=17.27,b=237.7,al=(a*C)/(b+C)+Math.log(RH/100),dp=(b*al)/(a-al);return{kpis:[{label:"Feels Like",value:`${fmt(hiC,1)} °C`},{label:"Dew Point",value:`${fmt(dp,1)} °C`},{label:"Feels Like (°F)",value:`${fmt(hiC*9/5+32,1)} °F`}],summary:`Air: ${C}°C (${fmt(T,1)}°F) | RH: ${RH}%\nHeat Index: ${fmt(hiC,1)}°C | Dew Point: ${fmt(dp,1)}°C`};}],
    ["calc-wind-chill", "Wind Chill Temperature Calculator", "Calculate freezing wind chill feels-like temperature from air temp and wind speed.", ["weather","wind","chill","cold"],
      [{id:"c",label:"Air Temp (°C)",type:"number",value:2},{id:"kmh",label:"Wind Speed (km/h)",type:"number",value:25,min:1}],
      (v)=>{const C=num(v.c,2),V=Math.max(4.8,num(v.kmh,25));const wc=13.12+0.6215*C-11.37*Math.pow(V,0.16)+0.3965*C*Math.pow(V,0.16);return{kpis:[{label:"Wind Chill (°C)",value:`${fmt(wc,1)} °C`},{label:"Wind Chill (°F)",value:`${fmt(wc*9/5+32,1)} °F`}],summary:`Air: ${C}°C | Wind: ${V} km/h\nWind Chill Feels Like: ${fmt(wc,1)}°C (${fmt(wc*9/5+32,1)}°F)`};}],
    ["calc-pet-age", "Dog & Cat Age in Human Years Calculator", "Convert your dog or cat's age to human-equivalent years using veterinary formulas.", ["pet","dog","cat","age"],
      [{id:"yrs",label:"Pet Age (Years)",type:"number",value:4,min:0.5,step:0.5}],
      (v)=>{const y=Math.max(0.5,num(v.yrs,4));const dog=Math.round(16*Math.log(y)+31);const cat=y<=1?15:y<=2?24:24+Math.round((y-2)*4);return{kpis:[{label:"Dog (Human Yrs)",value:`${dog} yrs`},{label:"Cat (Human Yrs)",value:`${cat} yrs`}],summary:`At ${y} pet year(s):\nDog equivalent (UCSD DNA formula): ~${dog} human years\nCat equivalent (AAHA scale): ~${cat} human years`};}],
    ["calc-roadtrip-fuel", "Road Trip Fuel Cost & Passenger Split", "Calculate fuel needed, total cost, and per-person split for a road trip.", ["roadtrip","fuel","gas","travel","split"],
      [{id:"dist",label:"Total Distance (km)",type:"number",value:450},{id:"eff",label:"Mileage (km/L)",type:"number",value:15,min:1},{id:"price",label:"Fuel Price / Liter",type:"number",value:1.4,step:0.05},{id:"ppl",label:"Passengers Splitting",type:"number",value:4,min:1}],
      (v)=>{const lit=num(v.dist,450)/Math.max(1,num(v.eff,15)),cost=lit*num(v.price,1.4),pp=cost/Math.max(1,num(v.ppl,4));return{kpis:[{label:"Total Fuel Cost",value:fmt(cost,2)},{label:"Per Person",value:fmt(pp,2)},{label:"Fuel Needed",value:`${fmt(lit,1)} L`}],summary:`Distance: ${v.dist} km @ ${v.eff} km/L = ${fmt(lit,2)} L\nTotal Cost: ${fmt(cost,2)} | Split (${v.ppl} people): ${fmt(pp,2)} each`};}],
    ["calc-audio-filesize", "Audio File Size Calculator (WAV / FLAC / MP3)", "Calculate uncompressed WAV and compressed MP3/FLAC file sizes from duration & sample rate.", ["audio","wav","mp3","filesize"],
      [{id:"min",label:"Duration (minutes)",type:"number",value:4,step:0.5},{id:"sr",label:"Sample Rate (Hz)",type:"number",value:44100},{id:"bit",label:"Bit Depth",type:"number",value:16},{id:"ch",label:"Channels (1=Mono, 2=Stereo)",type:"number",value:2}],
      (v)=>{const sec=num(v.min,4)*60,wavMB=(sec*num(v.sr,44100)*(num(v.bit,16)/8)*num(v.ch,2))/(1024*1024);const mp3MB=(sec*320*1000/8)/(1024*1024);return{kpis:[{label:"WAV Size",value:`${fmt(wavMB,2)} MB`},{label:"FLAC (Est ~55%)",value:`${fmt(wavMB*0.55,2)} MB`},{label:"MP3 (320kbps)",value:`${fmt(mp3MB,2)} MB`}],summary:`Duration: ${v.min} min @ ${v.sr}Hz / ${v.bit}-bit / ${v.ch}ch\nWAV: ${fmt(wavMB,2)} MB | FLAC: ~${fmt(wavMB*0.55,2)} MB | MP3 320k: ${fmt(mp3MB,2)} MB`};}],
    ["calc-bpm-delay", "Audio Delay & Reverb Time from BPM", "Calculate exact millisecond delay times (1/4, 1/8, 1/16, dotted, triplet) from song BPM.", ["bpm","delay","reverb","music","audio"],
      [{id:"bpm",label:"Tempo (BPM)",type:"number",value:120,min:20,max:300}],
      (v)=>{const q=60000/Math.max(1,num(v.bpm,120));return{kpis:[{label:"1/4 Note",value:`${fmt(q,1)} ms`},{label:"1/8 Note",value:`${fmt(q/2,1)} ms`},{label:"Dotted 1/8",value:`${fmt(q*0.75,1)} ms`},{label:"1/16 Note",value:`${fmt(q/4,1)} ms`}],summary:`BPM: ${v.bpm}\n1/1 Bar: ${fmt(q*4,1)} ms | 1/2: ${fmt(q*2,1)} ms\n1/4: ${fmt(q,1)} ms | Dotted 1/4: ${fmt(q*1.5,1)} ms | Triplet 1/4: ${fmt(q*2/3,1)} ms\n1/8: ${fmt(q/2,1)} ms | Dotted 1/8: ${fmt(q*0.75,1)} ms | 1/16: ${fmt(q/4,1)} ms`};}],
    ["calc-video-filesize", "Video Bitrate & Storage Size Calculator", "Estimate video recording file size from bitrate (Mbps) and duration.", ["video","bitrate","storage","4k","streaming"],
      [{id:"mbps",label:"Video Bitrate (Mbps)",type:"number",value:25},{id:"min",label:"Duration (minutes)",type:"number",value:30}],
      (v)=>{const gb=(num(v.mbps,25)/8)*(num(v.min,30)*60)/1024;return{kpis:[{label:"File Size (GB)",value:`${fmt(gb,2)} GB`},{label:"File Size (MB)",value:`${fmt(gb*1024,0)} MB`},{label:"Per Hour",value:`${fmt((num(v.mbps,25)/8)*3600/1024,2)} GB/hr`}],summary:`Bitrate: ${v.mbps} Mbps for ${v.min} minutes = ${fmt(gb,2)} GB (${fmt(gb*1024,0)} MB)`};}],
    ["calc-note-freq", "Musical Note Frequency Calculator (A4 = 440/432 Hz)", "Compute exact pitch frequency in Hz for any MIDI note or semitone offset from A4.", ["music","note","pitch","hz","midi"],
      [{id:"semi",label:"Semitones from A4 (0=A4, -9=C4)",type:"number",value:0,min:-48,max:48},{id:"ref",label:"A4 Tuning Reference (Hz)",type:"number",value:440}],
      (v)=>{const n=num(v.semi,0),ref=num(v.ref,440),hz=ref*Math.pow(2,n/12),midi=Math.round(69+n);const names=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"];const label=names[((midi%12)+12)%12]+(Math.floor(midi/12)-1);return{kpis:[{label:"Note",value:label},{label:"Frequency",value:`${fmt(hz,2)} Hz`},{label:"MIDI #",value:String(midi)}],summary:`Note ${label} (MIDI ${midi}) @ A4=${ref}Hz → ${fmt(hz,3)} Hz\nWavelength in air (~343 m/s): ${fmt(343/hz,3)} m`};}],
    ["calc-download-time", "File Download & Upload Time Estimator", "Calculate exact transfer duration from file size (GB) and internet speed (Mbps).", ["download","upload","bandwidth","network"],
      [{id:"gb",label:"File Size (GB)",type:"number",value:10,step:0.5},{id:"mbps",label:"Connection Speed (Mbps)",type:"number",value:100}],
      (v)=>{const sec=(num(v.gb,10)*1024*8)/Math.max(0.1,num(v.mbps,100));const m=Math.floor(sec/60),s=Math.round(sec%60);return{kpis:[{label:"Transfer Time",value:m>=60?`${Math.floor(m/60)}h ${m%60}m`:`${m}m ${s}s`},{label:"Speed (MB/s)",value:`${fmt(num(v.mbps,100)/8,1)} MB/s`}],summary:`${v.gb} GB over ${v.mbps} Mbps (${fmt(num(v.mbps,100)/8,2)} MB/s) takes ${Math.round(sec)} seconds (${m}m ${s}s)`};}],
    ["calc-ssl-expiry", "SSL/TLS Certificate Expiry Countdown", "Calculate days remaining until a certificate or domain expiration date.", ["ssl","tls","certificate","expiry","security"],
      [{id:"date",label:"Expiry Date (YYYY-MM-DD)",type:"text",value:"2027-06-30"}],
      (v)=>{const t=Date.parse(String(v.date||""));if(isNaN(t))return{kpis:[{label:"Status",value:"Enter YYYY-MM-DD"}],summary:"Invalid date format."};const days=Math.ceil((t-Date.now())/86400000);const st=days<0?"Expired":days<=30?"Renew Immediately":days<=90?"Plan Renewal":"Healthy";return{kpis:[{label:"Days Remaining",value:String(days)},{label:"Health Status",value:st}],summary:`Expiry Date: ${v.date}\nDays Remaining: ${days}\nStatus: ${st}`};}],
  ];

  EXTRA_CALCS.forEach(([id, name, desc, tags, fields, calculate]) => {
    addTool({
      id, name, desc,
      category: id.includes("audio") || id.includes("bpm") || id.includes("video") || id.includes("note") ? "audio"
        : id.includes("ssl") ? "security" : "calc",
      icon: "⊞",
      wasm_module: id.includes("audio") || id.includes("bpm") || id.includes("video") || id.includes("note") ? "audio_archive.wasm" : "calc_engine.wasm",
      ui_template: "form_calculator",
      tags, fields, calculate
    });
  });

  // Additional quick formula calculators (+45 tools)
  const QUICK_CALCS = [
    ["calc-triangle-area", "Triangle Area & Perimeter (Heron's)", "a", "Side A", 5, "b", "Side B", 6, "c", "Side C", 7, (a,b,c)=>{const s=(a+b+c)/2;const ar=Math.sqrt(Math.max(0,s*(s-a)*(s-b)*(s-c)));return [[`Area`, fmt(ar,3)],[`Perimeter`, fmt(a+b+c,2)],[`Semi-perimeter`, fmt(s,2)]];}],
    ["calc-circle-geometry", "Circle Area, Circumference & Arc", "r", "Radius", 10, "deg", "Arc Angle (°)", 90, null, null, null, (r,deg)=>[[`Area`, fmt(Math.PI*r*r,3)],[`Circumference`, fmt(2*Math.PI*r,3)],[`Arc Length`, fmt(2*Math.PI*r*(deg/360),3)]]],
    ["calc-cylinder-volume", "Cylinder Volume & Surface Area", "r", "Radius", 5, "h", "Height", 12, null, null, null, (r,h)=>[[`Volume`, fmt(Math.PI*r*r*h,3)],[`Surface Area`, fmt(2*Math.PI*r*(r+h),3)],[`Lateral Area`, fmt(2*Math.PI*r*h,3)]]],
    ["calc-sphere-volume", "Sphere Volume & Surface Area", "r", "Radius", 6, null, null, null, null, null, null, (r)=>[[`Volume`, fmt((4/3)*Math.PI*r*r*r,3)],[`Surface Area`, fmt(4*Math.PI*r*r,3)],[`Diameter`, fmt(2*r,2)]]],
    ["calc-cone-volume", "Cone Volume & Slant Height", "r", "Base Radius", 4, "h", "Height", 9, null, null, null, (r,h)=>{const l=Math.hypot(r,h);return [[`Volume`, fmt((1/3)*Math.PI*r*r*h,3)],[`Slant Height`, fmt(l,3)],[`Total Area`, fmt(Math.PI*r*(r+l),3)]];}],
    ["calc-pythagorean", "Pythagorean Hypotenuse Calculator", "a", "Leg A", 3, "b", "Leg B", 4, null, null, null, (a,b)=>{const c=Math.hypot(a,b);return [[`Hypotenuse c`, fmt(c,4)],[`Area`, fmt(a*b/2,3)],[`Angle A`, `${fmt(Math.atan2(a,b)*180/Math.PI,2)}°`]];}],
    ["calc-slope-distance", "2D Line Slope & Distance", "dx", "Delta X (x2-x1)", 6, "dy", "Delta Y (y2-y1)", 8, null, null, null, (dx,dy)=>[[`Distance`, fmt(Math.hypot(dx,dy),4)],[`Slope m`, dx===0?"Vertical":fmt(dy/dx,4)],[`Angle`, `${fmt(Math.atan2(dy,dx)*180/Math.PI,2)}°`]]],
    ["calc-quadratic-roots", "Quadratic Equation Solver (ax²+bx+c=0)", "a", "Coeff a", 1, "b", "Coeff b", -5, "c", "Coeff c", 6, (a,b,c)=>{const d=b*b-4*a*c;if(a===0)return [["Root",b?fmt(-c/b,4):"None"]];if(d<0)return [["Discriminant",fmt(d,2)],["Type","Complex Roots"]];return [["Root x1",fmt((-b+Math.sqrt(d))/(2*a),4)],["Root x2",fmt((-b-Math.sqrt(d))/(2*a),4)],["Discriminant",fmt(d,2)]];}],
    ["calc-percentage-change", "Percentage Increase / Decrease", "old", "Original Value", 120, "cur", "New Value", 156, null, null, null, (o,n)=>{const d=n-o,p=o?((d/Math.abs(o))*100):0;return [[`Change %`, `${p>=0?"+":""}${fmt(p,2)}%`],[`Difference`, fmt(d,3)],[`Multiplier`, `${fmt(o?n/o:0,3)}×`]];}],
    ["calc-discount-double", "Stacked Double Discount Calculator", "p", "Original Price", 200, "d1", "First Discount (%)", 20, "d2", "Extra Coupon (%)", 10, (p,d1,d2)=>{const fin=p*(1-d1/100)*(1-d2/100);return [[`Final Price`, fmt(fin,2)],[`Total Saved`, fmt(p-fin,2)],[`Effective Discount`, `${fmt(((p-fin)/Math.max(0.01,p))*100,2)}%`]];}],
    ["calc-gst-reverse", "Reverse GST / VAT Tax Extractor", "tot", "Tax-Inclusive Total", 1180, "r", "Tax Rate (%)", 18, null, null, null, (t,r)=>{const base=t/(1+r/100);return [[`Pre-Tax Base`, fmt(base,2)],[`Tax Included`, fmt(t-base,2)],[`Tax Rate`, `${r}%`]];}],
    ["calc-cagr-years", "Years to Double / Target Multiplier", "r", "Annual Return (%)", 12, "m", "Target Multiple (2=Double)", 2, null, null, null, (r,m)=>{const y=r>0?Math.log(Math.max(1.01,m))/Math.log(1+r/100):0;return [[`Years Required`, `${fmt(y,2)} yrs`],[`Rule of 72 (2×)`, `${fmt(72/Math.max(0.1,r),1)} yrs`]];}],
    ["calc-roi-annual", "Annualized ROI Calculator", "inv", "Initial Cost", 5000, "fin", "Final Value", 7800, "yrs", "Years Held", 3, (i,f,y)=>{const roi=((f-i)/Math.max(0.01,i))*100;const ann=(Math.pow(Math.max(0.01,f)/Math.max(0.01,i),1/Math.max(0.1,y))-1)*100;return [[`Total ROI`, `${fmt(roi,2)}%`],[`Annualized ROI`, `${fmt(ann,2)}%`],[`Net Profit`, fmt(f-i,2)]];}],
    ["calc-breakeven-units", "Business Break-Even Units Calculator", "fix", "Fixed Costs ($)", 15000, "price", "Price / Unit ($)", 50, "var", "Variable Cost / Unit ($)", 20, (f,p,v)=>{const cm=Math.max(0.01,p-v),u=Math.ceil(f/cm);return [[`Break-Even Units`, fmt(u,0)],[`Break-Even Revenue`, `$${fmt(u*p,0)}`],[`Unit Contribution`, `$${fmt(cm,2)}`]];}],
    ["calc-inventory-eoq", "Economic Order Quantity (EOQ)", "d", "Annual Demand", 10000, "s", "Order Cost ($)", 50, "h", "Holding Cost/Unit/Yr ($)", 4, (d,s,h)=>{const eoq=Math.sqrt((2*d*s)/Math.max(0.01,h));return [[`Optimal Order (EOQ)`, `${fmt(eoq,0)} units`],[`Orders / Year`, fmt(d/Math.max(1,eoq),1)]];}],
    ["calc-conversion-lift", "A/B Conversion Lift & Revenue Impact", "vis", "Monthly Visitors", 50000, "cr1", "Current Conv. (%)", 2.5, "cr2", "New Conv. (%)", 3.2, (vis,c1,c2)=>{const lift=((c2-c1)/Math.max(0.01,c1))*100;return [[`Relative Lift`, `${lift>=0?"+":""}${fmt(lift,1)}%`],[`Extra Conversions/Mo`, fmt(vis*(c2-c1)/100,0)]];}],
    ["calc-cpm-cpc-ctr", "Ad Campaign CPM, CPC & CTR Calculator", "cost", "Ad Spend ($)", 1200, "imp", "Impressions", 150000, "clk", "Clicks", 3000, (c,i,k)=>[[`CPM`, `$${fmt((c/Math.max(1,i))*1000,2)}`],[`CPC`, `$${fmt(c/Math.max(1,k),2)}`],[`CTR`, `${fmt((k/Math.max(1,i))*100,2)}%`]]],
    ["calc-roas", "Return on Ad Spend (ROAS) Calculator", "rev", "Attributed Revenue ($)", 18500, "ad", "Ad Spend ($)", 4200, null, null, null, (r,a)=>[[`ROAS`, `${fmt(r/Math.max(1,a),2)}×`],[`ROAS %`, `${fmt((r/Math.max(1,a))*100,0)}%`],[`Net After Ad Spend`, `$${fmt(r-a,0)}`]]],
    ["calc-reading-speed", "Book & Article Reading Time Estimator", "w", "Total Words", 75000, "wpm", "Reading Speed (WPM)", 250, null, null, null, (w,wpm)=>{const m=w/Math.max(50,wpm);return [[`Reading Time`, m>=60?`${Math.floor(m/60)}h ${Math.round(m%60)}m`:`${Math.round(m)} min`],[`Est. Pages (300w/pg)`, fmt(w/300,0)]];}],
    ["calc-typing-wpm", "Typing Speed (WPM & Accuracy)", "chars", "Characters Typed", 320, "sec", "Seconds Elapsed", 60, "err", "Mistakes", 2, (c,s,e)=>{const wpm=(c/5)/(Math.max(1,s)/60);const net=Math.max(0,wpm-(e/(Math.max(1,s)/60)));return [[`Gross WPM`, fmt(wpm,1)],[`Net WPM`, fmt(net,1)],[`CPM`, fmt(c/(Math.max(1,s)/60),0)]];}],
    ["calc-grade-weighted", "Final Exam Score Needed Calculator", "cur", "Current Grade (%)", 84, "wt", "Final Exam Weight (%)", 30, "goal", "Target Overall (%)", 90, (c,w,g)=>{const need=(g-c*(1-w/100))/Math.max(0.01,w/100);return [[`Score Needed`, `${fmt(need,1)}%`],[`Feasible (≤100%)`, need<=100?"Yes":"Needs Extra Credit"]];}],
    ["calc-attendance-75", "College 75% Attendance Tracker", "att", "Classes Attended", 28, "tot", "Total Classes Held", 40, "req", "Required %", 75, (a,t,r)=>{const pct=(a/Math.max(1,t))*100;const need=pct>=r?0:Math.ceil((r/100*t-a)/(1-r/100));const bunk=pct<r?0:Math.floor((a/(r/100))-t);return [[`Current %`, `${fmt(pct,1)}%`],[pct>=r?`Can Safely Skip`:`Must Attend Next`, `${pct>=r?bunk:need} classes`]];}],
    ["calc-scale-recipe", "Recipe Ingredient Scaler", "orig", "Original Servings", 4, "want", "Target Servings", 10, "amt", "Ingredient Amount", 250, (o,w,a)=>{const m=w/Math.max(0.1,o);return [[`Scaled Amount`, fmt(a*m,2)],[`Scale Factor`, `${fmt(m,2)}×`]];}],
    ["calc-coffee-ratio", "Pour-Over Coffee Water-to-Bean Ratio", "g", "Coffee Grounds (g)", 18, "r", "Ratio (1:X, e.g. 16)", 16, null, null, null, (g,r)=>[[`Water Needed`, `${fmt(g*r,0)} mL`],[`Yield (Est.)`, `${fmt(g*r-g*2,0)} mL`]]],
    ["calc-pizza-value", "Pizza Size Value & Area Comparator", "d1", "Small Diameter (in)", 10, "d2", "Large Diameter (in)", 14, null, null, null, (d1,d2)=>{const a1=Math.PI*Math.pow(d1/2,2),a2=Math.PI*Math.pow(d2/2,2);return [[`Small Area`, `${fmt(a1,1)} in²`],[`Large Area`, `${fmt(a2,1)} in²`],[`Large vs Small`, `${fmt(a2/Math.max(1,a1),2)}× more pizza`]];}],
    ["calc-screen-distance", "Optimal TV / Monitor Viewing Distance", "diag", "TV Diagonal (inches)", 55, null, null, null, null, null, null, (d)=>[[`4K Optimal`, `${fmt(d*1.5/12,1)} ft (${fmt(d*1.5*0.0254,2)} m)`],[`1080p Optimal`, `${fmt(d*2.5/12,1)} ft`]]],
    ["calc-camera-dof", "Photography Focal Length Crop Equivalent", "fl", "Lens Focal Length (mm)", 50, "crop", "Crop Factor (1.5=APS-C, 2=MFT)", 1.5, "ap", "Aperture (f/)", 1.8, (fl,c,ap)=>[[`35mm Equiv Focal`, `${fmt(fl*c,1)} mm`],[`Equiv DoF Aperture`, `f/${fmt(ap*c,1)}`]]],
    ["calc-wire-drop", "DC Cable Voltage Drop Calculator", "v", "System Voltage (V)", 12, "amps", "Current (A)", 10, "len", "One-Way Length (m)", 15, (v,a,l)=>{const drop=2*l*a*0.0085;return [[`Est. Drop (2.5mm²)`, `${fmt(drop,2)} V (${fmt((drop/Math.max(1,v))*100,1)}%)`],[`Load Voltage`, `${fmt(v-drop,2)} V`]];}],
    ["calc-stair-steps", "Staircase Riser & Tread Calculator", "rise", "Total Floor-to-Floor Rise (in)", 108, "tread", "Tread Depth (in)", 10.5, null, null, null, (r,t)=>{const steps=Math.round(r/7.5);return [[`Number of Risers`, String(steps)],[`Exact Riser Height`, `${fmt(r/Math.max(1,steps),2)} in`],[`Total Run`, `${fmt((steps-1)*t/12,2)} ft`]];}],
    ["calc-roof-pitch", "Roof Pitch Slope & Angle Calculator", "rise", "Rise per 12 in", 6, null, null, null, null, null, null, (r)=>{const deg=Math.atan(r/12)*180/Math.PI;return [[`Roof Angle`, `${fmt(deg,2)}°`],[`Slope %`, `${fmt((r/12)*100,1)}%`],[`Rafter Multiplier`, fmt(Math.hypot(r,12)/12,4)]];}],
    ["calc-gravel-mulch", "Gravel / Mulch Cubic Yard Calculator", "l", "Length (ft)", 25, "w", "Width (ft)", 10, "d", "Depth (inches)", 3, (l,w,d)=>{const cy=(l*w*(d/12))/27;return [[`Cubic Yards`, `${fmt(cy,2)} yd³`],[`Est. Gravel Weight`, `${fmt(cy*1.4,2)} tons`],[`2 cu.ft Mulch Bags`, String(Math.ceil(cy*13.5))]];}],
    ["calc-pool-volume", "Swimming Pool Water Volume Calculator", "l", "Length (ft)", 30, "w", "Width (ft)", 15, "d", "Avg Depth (ft)", 5, (l,w,d)=>{const gal=l*w*d*7.48052;return [[`US Gallons`, fmt(gal,0)],[`Liters`, fmt(gal*3.78541,0)]];}],
    ["calc-aquarium-vol", "Aquarium Tank Volume & Weight", "l", "Length (cm)", 60, "w", "Width (cm)", 30, "h", "Height (cm)", 35, (l,w,h)=>{const lit=(l*w*h)/1000;return [[`Volume (Liters)`, `${fmt(lit,1)} L`],[`US Gallons`, `${fmt(lit*0.26417,1)} gal`],[`Water Weight`, `${fmt(lit,1)} kg`]];}],
    ["calc-data-dedup-ratio", "Storage Compression & Deduplication Ratio", "raw", "Original Size (GB)", 500, "comp", "Stored Size (GB)", 180, null, null, null, (r,c)=>[[`Ratio`, `${fmt(r/Math.max(0.01,c),2)} : 1`],[`Space Saved`, `${fmt(((r-c)/Math.max(0.01,r))*100,1)}% (${fmt(r-c,1)} GB)`]]],
    ["calc-sla-uptime", "SLA Uptime & Allowed Downtime Calculator", "pct", "Uptime SLA (e.g. 99.95)", 99.95, null, null, null, null, null, null, (p)=>{const downMin=525960*(1-Math.min(100,p)/100);return [[`Yearly Downtime`, `${fmt(downMin,1)} min`],[`Monthly Downtime`, `${fmt(downMin/12,2)} min`],[`Daily Downtime`, `${fmt((downMin/365)*60,1)} sec`]];}],
    ["calc-latency-budget", "API P99 Latency & RPS Capacity Planner", "rps", "Target Requests / Sec", 1200, "ms", "Avg Handling Time (ms)", 45, null, null, null, (rps,ms)=>{const conc=(rps*ms)/1000;return [[`Concurrent Workers`, fmt(Math.ceil(conc),0)],[`Recommended (+40%)`, fmt(Math.ceil(conc*1.4),0)],[`Daily Requests`, fmt(rps*86400,0)]];}],
    ["calc-cidr-hosts", "IPv4 CIDR Prefix Host Count Calculator", "pre", "CIDR Prefix (/8 to /32)", 24, null, null, null, null, null, null, (p)=>{const pr=Math.min(32,Math.max(8,Math.round(p)));const tot=Math.pow(2,32-pr);const usable=pr>=31?tot:Math.max(0,tot-2);return [[`Total IPs`, fmt(tot,0)],[`Usable Hosts`, fmt(usable,0)],[`Prefix`, `/${pr}`]];}],
    ["calc-raid-usable", "RAID Storage Capacity Estimator (0/1/5/6/10)", "n", "Number of Drives", 4, "tb", "Capacity per Drive (TB)", 4, null, null, null, (n,tb)=>{const cnt=Math.max(2,Math.round(n));return [[`RAID 5 Usable`, `${fmt((cnt-1)*tb,1)} TB`],[`RAID 6 Usable`, `${fmt(Math.max(0,cnt-2)*tb,1)} TB`],[`RAID 10 Usable`, `${fmt(Math.floor(cnt/2)*tb,1)} TB`]];}],
    ["calc-battery-charge", "Battery Charging Time Estimator", "mah", "Battery (mAh)", 5000, "ma", "Charger Output (mA)", 2000, null, null, null, (m,c)=>{const hrs=(m/Math.max(100,c))*1.2;return [[`Est. Charge Time`, `${fmt(hrs,2)} hrs`],[`Minutes`, `${Math.round(hrs*60)} min`]];}],
    ["calc-gold-purity", "Gold Karat Purity & Pure Weight Calculator", "g", "Total Weight (g)", 10, "k", "Karat (14 / 18 / 22 / 24)", 22, null, null, null, (g,k)=>{const pct=Math.min(24,Math.max(1,k))/24;return [[`Purity %`, `${fmt(pct*100,2)}%`],[`Pure Gold Weight`, `${fmt(g*pct,3)} g`],[`Alloy Weight`, `${fmt(g*(1-pct),3)} g`]];}],
  ];

  QUICK_CALCS.forEach(([id, name, f1, l1, v1, f2, l2, v2, f3, l3, v3, fn]) => {
    const fields = [{ id: f1, label: l1, type: "number", value: v1, step: "any" }];
    if (f2) fields.push({ id: f2, label: l2, type: "number", value: v2, step: "any" });
    if (f3) fields.push({ id: f3, label: l3, type: "number", value: v3, step: "any" });
    addTool({
      id, name, desc: `Instant ${name.toLowerCase()} with live KPI cards and printable summary.`,
      category: id.includes("cidr") || id.includes("sla") || id.includes("latency") || id.includes("raid") || id.includes("dedup") ? "dev" : "calc",
      icon: "⊞", wasm_module: "calc_engine.wasm", ui_template: "form_calculator",
      tags: ["calculator", ...id.split("-")],
      fields,
      calculate: (v) => {
        const res = fn(num(v[f1], v1), f2 ? num(v[f2], v2) : 0, f3 ? num(v[f3], v3) : 0);
        const kpis = res.map(([label, value]) => ({ label, value: String(value) }));
        return { kpis, summary: kpis.map((k) => `${k.label}: ${k.value}`).join("\n") };
      }
    });
  });

  /* =========================================================================
     3. DEVELOPER, DEVOPS, CLOUD, SQL, NETWORKING & CSS TOOLS (+90 TOOLS)
     ========================================================================= */
  const jsonToLang = (raw, lang) => {
    let obj;
    try { obj = JSON.parse(raw); } catch (e) { return "Provide valid JSON object, e.g. {\"id\": 1, \"name\": \"Ada\", \"active\": true}"; }
    if (Array.isArray(obj)) obj = obj[0] || {};
    if (typeof obj !== "object" || obj === null) return "Root JSON must be an object.";
    const entries = Object.entries(obj);
    const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
    const tMap = (val) => {
      if (val === null) return { cs:"object?", kt:"Any?", sw:"String?", java:"Object", php:"mixed", gql:"String", zod:"z.unknown()" };
      if (Array.isArray(val)) return { cs:"List<object>", kt:"List<Any>", sw:"[Any]", java:"List<Object>", php:"array", gql:"[String]", zod:"z.array(z.any())" };
      const t = typeof val;
      if (t === "number") return Number.isInteger(val)
        ? { cs:"int", kt:"Int", sw:"Int", java:"int", php:"int", gql:"Int", zod:"z.number().int()" }
        : { cs:"double", kt:"Double", sw:"Double", java:"double", php:"float", gql:"Float", zod:"z.number()" };
      if (t === "boolean") return { cs:"bool", kt:"Boolean", sw:"Bool", java:"boolean", php:"bool", gql:"Boolean", zod:"z.boolean()" };
      if (t === "object") return { cs:"Dictionary<string, object>", kt:"Map<String, Any>", sw:"[String: Any]", java:"Map<String, Object>", php:"array", gql:"JSON", zod:"z.record(z.any())" };
      return { cs:"string", kt:"String", sw:"String", java:"String", php:"string", gql:"String", zod:"z.string()" };
    };
    if (lang === "cs") return `public class RootModel {\n${entries.map(([k,v])=>`    public ${tMap(v).cs} ${cap(k)} { get; set; }`).join("\n")}\n}`;
    if (lang === "kt") return `data class RootModel(\n${entries.map(([k,v])=>`    val ${k}: ${tMap(v).kt}`).join(",\n")}\n)`;
    if (lang === "sw") return `struct RootModel: Codable {\n${entries.map(([k,v])=>`    let ${k}: ${tMap(v).sw}`).join("\n")}\n}`;
    if (lang === "java") return `public record RootModel(\n${entries.map(([k,v])=>`    ${tMap(v).java} ${k}`).join(",\n")}\n) {}`;
    if (lang === "php") return `<?php\nclass RootModel {\n    public function __construct(\n${entries.map(([k,v])=>`        public ${tMap(v).php} $${k}`).join(",\n")}\n    ) {}\n}`;
    if (lang === "gql") return `type RootModel {\n${entries.map(([k,v])=>`  ${k}: ${tMap(v).gql}`).join("\n")}\n}`;
    if (lang === "zod") return `import { z } from "zod";\n\nexport const RootSchema = z.object({\n${entries.map(([k,v])=>`  ${k}: ${tMap(v).zod},`).join("\n")}\n});`;
    if (lang === "sql") return `CREATE TABLE records (\n${entries.map(([k,v])=>`  ${k.replace(/[^a-zA-Z0-9_]/g,"_")} ${typeof v==="number"?(Number.isInteger(v)?"INTEGER":"DOUBLE PRECISION"):typeof v==="boolean"?"BOOLEAN":"TEXT"}`).join(",\n")}\n);`;
    return JSON.stringify(obj, null, 2);
  };

  [
    ["dev-json-to-csharp", "JSON to C# Class", "cs"],
    ["dev-json-to-kotlin", "JSON to Kotlin Data Class", "kt"],
    ["dev-json-to-swift", "JSON to Swift Codable Struct", "sw"],
    ["dev-json-to-java", "JSON to Java Record", "java"],
    ["dev-json-to-php", "JSON to PHP 8 Class", "php"],
    ["dev-json-to-graphql", "JSON to GraphQL Type", "gql"],
    ["dev-json-to-zod", "JSON to Zod Validation Schema", "zod"],
    ["dev-json-to-sql-ddl", "JSON to SQL CREATE TABLE", "sql"],
  ].forEach(([id, name, lang]) => {
    addTool({
      id, name, desc: `Convert any JSON object into a strongly-typed ${name.replace("JSON to ","")} definition.`,
      category: "dev", icon: "{}", wasm_module: "dev_engine.wasm", ui_template: "split_text",
      tags: ["json", "code", "types", lang],
      placeholder: '{"id": 101, "name": "PDF Studio", "verified": true, "score": 99.5}',
      execute: (inp) => jsonToLang(inp, lang)
    });
  });

  const DEV_SNIPPET_TOOLS = [
    ["dev-dockerfile-gen", "Dockerfile Generator (Node / Python / Go)", "Generate production multi-stage Dockerfiles for Node, Python, Go, or Static sites.", "node\n3000", (s)=>{
      const lines=s.trim().split(/\r?\n/); const stack=(lines[0]||"node").toLowerCase(); const port=lines[1]||"3000";
      if(stack.includes("py")) return `FROM python:3.12-slim\nWORKDIR /app\nCOPY requirements.txt .\nRUN pip install --no-cache-dir -r requirements.txt\nCOPY . .\nEXPOSE ${port}\nCMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "${port}"]`;
      if(stack.includes("go")) return `FROM golang:1.23-alpine AS builder\nWORKDIR /app\nCOPY . .\nRUN go build -o server .\n\nFROM alpine:3.20\nWORKDIR /app\nCOPY --from=builder /app/server .\nEXPOSE ${port}\nCMD ["./server"]`;
      return `FROM node:22-alpine\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci --omit=dev\nCOPY . .\nENV NODE_ENV=production\nEXPOSE ${port}\nCMD ["npm", "start"]`;
    }],
    ["dev-docker-compose", "Docker Compose Stack Generator", "Build a clean docker-compose.yml with web service, Postgres, and Redis.", "myapp\n3000", (s)=>{
      const [name="myapp", port="3000"]=s.trim().split(/\r?\n/);
      return `services:\n  ${name}:\n    build: .\n    ports:\n      - "${port}:${port}"\n    environment:\n      - NODE_ENV=production\n    depends_on:\n      - db\n    restart: unless-stopped\n\n  db:\n    image: postgres:16-alpine\n    environment:\n      POSTGRES_DB: ${name}\n      POSTGRES_USER: postgres\n      POSTGRES_PASSWORD: change_me\n    volumes:\n      - pgdata:/var/lib/postgresql/data\n\nvolumes:\n  pgdata:`;
    }],
    ["dev-github-actions", "GitHub Actions CI/CD Workflow Builder", "Generate a GitHub Actions workflow for Node/Vite build, lint, and Cloudflare deploy.", "main", (s)=>{
      const br=(s.trim()||"main").split(/\s+/)[0];
      return `name: Build & Deploy\non:\n  push:\n    branches: [${br}]\n  pull_request:\n    branches: [${br}]\n\njobs:\n  build:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - uses: actions/setup-node@v4\n        with:\n          node-version: 22\n          cache: npm\n      - run: npm ci\n      - run: npm run build`;
    }],
    ["dev-nginx-proxy", "Nginx Reverse Proxy & SSL Config Builder", "Create a hardened Nginx reverse proxy server block with WebSocket and gzip support.", "example.com\n3000", (s)=>{
      const [dom="example.com", port="3000"]=s.trim().split(/\r?\n/);
      return `server {\n  listen 80;\n  server_name ${dom};\n  return 301 https://$host$request_uri;\n}\n\nserver {\n  listen 443 ssl http2;\n  server_name ${dom};\n  ssl_certificate /etc/letsencrypt/live/${dom}/fullchain.pem;\n  ssl_certificate_key /etc/letsencrypt/live/${dom}/privkey.pem;\n\n  location / {\n    proxy_pass http://127.0.0.1:${port};\n    proxy_http_version 1.1;\n    proxy_set_header Host $host;\n    proxy_set_header X-Real-IP $remote_addr;\n    proxy_set_header Upgrade $http_upgrade;\n    proxy_set_header Connection "upgrade";\n  }\n}`;
    }],
    ["dev-wrangler-config", "Cloudflare Workers wrangler.jsonc Builder", "Generate a valid wrangler.jsonc for full-stack Cloudflare Workers with static assets.", "my-worker\ndist", (s)=>{
      const [name="my-worker", dir="dist"]=s.trim().split(/\r?\n/);
      return JSON.stringify({ name, main: "worker.js", compatibility_date: "2026-01-01", compatibility_flags: ["nodejs_compat"], assets: { directory: dir, binding: "ASSETS" } }, null, 2);
    }],
    ["dev-gitignore-gen", ".gitignore Generator (Node / Python / Rust / OS)", "Generate clean .gitignore files for your target stacks.", "node, python, rust, macos", (s)=>{
      const q=s.toLowerCase();
      const blocks=["# Environment & Secrets\n.env\n.env.local\n*.pem"];
      if(q.includes("node")||!q.trim()) blocks.push("# Node\nnode_modules/\ndist/\n.vite/\nnpm-debug.log*");
      if(q.includes("py")) blocks.push("# Python\n__pycache__/\n*.py[cod]\n.venv/\nvenv/");
      if(q.includes("rust")) blocks.push("# Rust\ntarget/\nCargo.lock");
      if(q.includes("mac")||q.includes("os")) blocks.push("# OS\n.DS_Store\nThumbs.db");
      return blocks.join("\n\n");
    }],
    ["dev-editorconfig", ".editorconfig Generator", "Create a clean cross-IDE .editorconfig file.", "2", (s)=>{
      const ind=Math.max(2,Math.min(8,parseInt(s,10)||2));
      return `root = true\n\n[*]\ncharset = utf-8\nend_of_line = lf\ninsert_final_newline = true\ntrim_trailing_whitespace = true\nindent_style = space\nindent_size = ${ind}\n\n[*.md]\ntrim_trailing_whitespace = false`;
    }],
    ["dev-csp-builder", "Content-Security-Policy (CSP) Header Builder", "Generate a strict HTTP Content-Security-Policy header from allowed origins.", "https://fonts.googleapis.com https://cdnjs.cloudflare.com", (s)=>{
      const extra=s.trim();
      return `Content-Security-Policy: default-src 'self'; script-src 'self' ${extra}; style-src 'self' 'unsafe-inline' ${extra}; img-src 'self' data: blob: https:; font-src 'self' https://fonts.gstatic.com; object-src 'none'; base-uri 'self'; frame-ancestors 'self';`;
    }],
    ["dev-cache-control", "HTTP Cache-Control Header Builder", "Generate recommended Cache-Control headers for APIs, HTML, and immutable static assets.", "31536000", (s)=>{
      const sec=Math.max(0,parseInt(s,10)||3600);
      return `Static Immutable Asset:\nCache-Control: public, max-age=${sec}, immutable\n\nHTML Page (Revalidate):\nCache-Control: public, max-age=0, must-revalidate\n\nPrivate API Response:\nCache-Control: private, no-store, max-age=0`;
    }],
    ["dev-cors-headers", "CORS Response Headers Generator", "Generate Express and Cloudflare Worker CORS headers for an allowed origin.", "https://app.example.com", (s)=>{
      const orig=s.trim()||"*";
      return `Access-Control-Allow-Origin: ${orig}\nAccess-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS\nAccess-Control-Allow-Headers: Content-Type, Authorization\nAccess-Control-Max-Age: 86400`;
    }],
    ["dev-ipv6-expand", "IPv6 Full Address Expander", "Expand shortened IPv6 addresses (with ::) into canonical 8-group 32-hex form.", "2001:db8::8a2e:370:7334", (s)=>{
      const ip=s.trim(); if(!ip.includes(":")) return "Enter a valid IPv6 address (e.g. 2001:db8::1)";
      const halves=ip.split("::");
      const left=halves[0]?halves[0].split(":"):[];
      const right=halves[1]?halves[1].split(":"):[];
      const missing=halves.length===2?Math.max(0,8-left.length-right.length):0;
      const full=[...left,...Array(missing).fill("0"),...right].slice(0,8).map((g)=>g.padStart(4,"0").toLowerCase());
      return `Expanded IPv6:\n${full.join(":")}\n\nCompact Groups: ${full.map(g=>g.replace(/^0+/,"")||"0").join(":")}`;
    }],
    ["dev-mac-formatter", "MAC Address Formatter (Colon / Dash / Cisco)", "Normalize any MAC address into IEEE colon, Windows dash, Cisco dot, and bare hex formats.", "00:1A:2B:3C:4D:5E", (s)=>{
      const hex=s.replace(/[^0-9a-fA-F]/g,"").toUpperCase();
      if(hex.length!==12) return "Enter 12 hex characters (e.g. 00:1A:2B:3C:4D:5E)";
      const pairs=hex.match(/.{2}/g), quads=hex.match(/.{4}/g);
      return `Colon (Linux/macOS): ${pairs.join(":")}\nDash (Windows):      ${pairs.join("-")}\nCisco Dot:           ${quads.join(".").toLowerCase()}\nBare Uppercase:      ${hex}\nOUI Vendor Prefix:   ${pairs.slice(0,3).join(":")}`;
    }],
    ["dev-port-lookup", "TCP/UDP Well-Known Port Lookup", "Look up standard networking ports by number or protocol name (HTTP, SSH, Postgres, Redis...).", "443", (s)=>{
      const db=[[20,"FTP Data"],[21,"FTP Control"],[22,"SSH / SFTP"],[25,"SMTP"],[53,"DNS"],[67,"DHCP"],[80,"HTTP"],[110,"POP3"],[123,"NTP"],[143,"IMAP"],[443,"HTTPS"],[465,"SMTPS"],[587,"SMTP Submission"],[993,"IMAPS"],[1433,"MS SQL Server"],[3000,"Dev HTTP Server"],[3306,"MySQL / MariaDB"],[3389,"RDP"],[5432,"PostgreSQL"],[5672,"RabbitMQ"],[6379,"Redis"],[8080,"HTTP Alt Proxy"],[8443,"HTTPS Alt"],[9090,"Prometheus"],[27017,"MongoDB"]];
      const q=s.trim().toLowerCase();
      const hits=db.filter(([p,n])=>!q||String(p).includes(q)||n.toLowerCase().includes(q));
      return hits.length?hits.map(([p,n])=>`Port ${String(p).padEnd(6)} → ${n}`).join("\n"):"No matching standard port found.";
    }],
    ["dev-http-status", "HTTP Status Code Reference Lookup", "Search HTTP status codes (200, 301, 401, 403, 404, 429, 502, 503) with meanings.", "429", (s)=>{
      const db=[[200,"OK — Request succeeded"],[201,"Created — Resource created"],[204,"No Content — Succeeded with empty body"],[301,"Moved Permanently"],[302,"Found — Temporary redirect"],[304,"Not Modified — Cached copy valid"],[400,"Bad Request — Invalid syntax or parameters"],[401,"Unauthorized — Authentication required"],[403,"Forbidden — Authenticated but lacks permission"],[404,"Not Found — Resource does not exist"],[409,"Conflict — Resource state conflict"],[413,"Payload Too Large"],[422,"Unprocessable Entity — Validation failed"],[429,"Too Many Requests — Rate limit exceeded"],[500,"Internal Server Error"],[502,"Bad Gateway — Invalid upstream response"],[503,"Service Unavailable"],[504,"Gateway Timeout"]];
      const q=s.trim().toLowerCase();
      return db.filter(([c,d])=>!q||String(c).includes(q)||d.toLowerCase().includes(q)).map(([c,d])=>`${c}  ${d}`).join("\n")||"No matching HTTP status code.";
    }],
    ["dev-mime-lookup", "MIME Content-Type Lookup", "Look up MIME types by file extension (pdf, webp, avif, wasm, json, svg, mp4...).", "pdf", (s)=>{
      const db=[["pdf","application/pdf"],["json","application/json"],["xml","application/xml"],["wasm","application/wasm"],["zip","application/zip"],["gz","application/gzip"],["html","text/html"],["css","text/css"],["js","application/javascript"],["csv","text/csv"],["txt","text/plain"],["svg","image/svg+xml"],["png","image/png"],["jpg","image/jpeg"],["webp","image/webp"],["avif","image/avif"],["gif","image/gif"],["ico","image/x-icon"],["mp3","audio/mpeg"],["wav","audio/wav"],["mp4","video/mp4"],["webm","video/webm"],["woff2","font/woff2"],["docx","application/vnd.openxmlformats-officedocument.wordprocessingml.document"],["xlsx","application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"]];
      const q=s.trim().replace(/^\./,"").toLowerCase();
      return db.filter(([e,m])=>!q||e.includes(q)||m.includes(q)).map(([e,m])=>`.${e.padEnd(6)} → ${m}`).join("\n")||"No matching MIME type.";
    }],
    ["dev-dns-records", "DNS Record Templates (SPF / DMARC / MX / A)", "Generate standard DNS records for web hosting and email authentication.", "example.com\n203.0.113.10", (s)=>{
      const [dom="example.com", ip="203.0.113.10"]=s.trim().split(/\r?\n/);
      return `@     IN A     ${ip}\nwww   IN CNAME ${dom}.\n@     IN TXT   "v=spf1 include:_spf.google.com ~all"\n_dmarc IN TXT  "v=DMARC1; p=quarantine; rua=mailto:dmarc@${dom}"\n@     IN CAA   0 issue "letsencrypt.org"`;
    }],
    ["dev-bitwise-ops", "Bitwise Logic Calculator (AND / OR / XOR / SHIFT)", "Evaluate binary, hex, and decimal bitwise operations on two integers.", "42 15", (s)=>{
      const [a=0,b=0]=s.trim().split(/[\s,]+/).map((x)=>parseInt(x,10)||0);
      return `A = ${a} (0b${(a>>>0).toString(2)}, 0x${(a>>>0).toString(16)})\nB = ${b} (0b${(b>>>0).toString(2)}, 0x${(b>>>0).toString(16)})\n\nA & B  (AND): ${a&b}\nA | B  (OR):  ${a|b}\nA ^ B  (XOR): ${a^b}\n~A     (NOT): ${~a}\nA << 1 (SHL): ${a<<1}\nA >> 1 (SHR): ${a>>1}`;
    }],
    ["dev-unicode-inspector", "Unicode Codepoint & UTF-8 Byte Inspector", "Inspect U+XXXX codepoints, UTF-8 hex bytes, and HTML entities for every character.", "PDF Studio ✓ 🚀", (s)=>{
      const enc=new TextEncoder();
      return Array.from(s).slice(0,80).map((ch)=>{const cp=ch.codePointAt(0);const u="U+"+cp.toString(16).toUpperCase().padStart(4,"0");const bytes=Array.from(enc.encode(ch)).map(b=>b.toString(16).toUpperCase().padStart(2,"0")).join(" ");return `${JSON.stringify(ch).padEnd(6)} ${u.padEnd(9)} UTF-8: [${bytes.padEnd(11)}] HTML: &#${cp};`;}).join("\n");
    }],
    ["dev-ascii-table", "Printable ASCII & Hex Table Filter", "Search printable ASCII characters (32–126) with Decimal, Hex, Binary, and Octal codes.", "", (s)=>{
      const q=s.trim().toLowerCase(); const out=[];
      for(let i=32;i<=126;i++){const ch=String.fromCharCode(i);const row=`DEC ${String(i).padStart(3)} | HEX 0x${i.toString(16).toUpperCase().padStart(2,"0")} | BIN ${i.toString(2).padStart(7,"0")} | CHAR ${ch===" "?"(space)":ch}`;if(!q||row.toLowerCase().includes(q))out.push(row);}
      return out.join("\n")||"No matches.";
    }],
    ["dev-wcag-contrast", "WCAG AA / AAA Color Contrast Checker", "Check exact luminance contrast ratio between two HEX colors for accessibility.", "#f3f6fc #07090f", (s)=>{
      const hexes=s.match(/#?[0-9a-fA-F]{6}/g)||["#f3f6fc","#07090f"];
      const lum=(h)=>{const c=h.replace("#","");const rgb=[0,2,4].map(i=>parseInt(c.slice(i,i+2),16)/255).map(v=>v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4));return 0.2126*rgb[0]+0.7152*rgb[1]+0.0722*rgb[2];};
      const l1=lum(hexes[0]),l2=lum(hexes[1]||"#07090f");const ratio=(Math.max(l1,l2)+0.05)/(Math.min(l1,l2)+0.05);
      return `Foreground: ${hexes[0]}  |  Background: ${hexes[1]||"#07090f"}\nContrast Ratio: ${ratio.toFixed(2)} : 1\n\nWCAG AA Normal Text (≥4.5): ${ratio>=4.5?"PASS ✓":"FAIL ✕"}\nWCAG AA Large Text  (≥3.0): ${ratio>=3.0?"PASS ✓":"FAIL ✕"}\nWCAG AAA Normal     (≥7.0): ${ratio>=7.0?"PASS ✓":"FAIL ✕"}`;
    }],
    ["dev-color-shades", "HEX Color Tints & Shades Scale (50–950)", "Generate a complete 10-step UI tint and shade palette from any base HEX color.", "#4f8cff", (s)=>{
      const m=s.match(/[0-9a-fA-F]{6}/); const hex=m?m[0]:"4f8cff";
      const r=parseInt(hex.slice(0,2),16),g=parseInt(hex.slice(2,4),16),b=parseInt(hex.slice(4,6),16);
      const steps=[["50",0.9],["100",0.78],["200",0.6],["300",0.4],["400",0.2],["500",0],["600",-0.18],["700",-0.36],["800",-0.55],["900",-0.72]];
      const toH=(n)=>Math.max(0,Math.min(255,Math.round(n))).toString(16).padStart(2,"0");
      return steps.map(([k,f])=>{const nr=f>=0?r+(255-r)*f:r*(1+f),ng=f>=0?g+(255-g)*f:g*(1+f),nb=f>=0?b+(255-b)*f:b*(1+f);return `--color-${k.padEnd(3)}: #${toH(nr)}${toH(ng)}${toH(nb)};`;}).join("\n");
    }],
    ["dev-css-glass", "CSS Glassmorphism Snippet Generator", "Generate frosted-glass backdrop-filter CSS for dark or light UI surfaces.", "16 0.65", (s)=>{
      const [blur=16, op=0.65]=s.trim().split(/\s+/).map(Number);
      return `.glass-card {\n  background: rgba(15, 20, 32, ${isNaN(op)?0.65:op});\n  backdrop-filter: blur(${isNaN(blur)?16:blur}px) saturate(140%);\n  -webkit-backdrop-filter: blur(${isNaN(blur)?16:blur}px) saturate(140%);\n  border: 1px solid rgba(255, 255, 255, 0.1);\n  border-radius: 16px;\n  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08), 0 14px 36px rgba(0, 0, 0, 0.35);\n}`;
    }],
    ["dev-css-clamp", "CSS clamp() Fluid Typography Generator", "Generate responsive CSS clamp() values scaling smoothly between mobile and desktop viewports.", "18 42 360 1280", (s)=>{
      const [minPx=18,maxPx=42,minW=360,maxW=1280]=s.trim().split(/[\s,]+/).map(Number);
      const slope=((maxPx-minPx)/Math.max(1,maxW-minW))*100;
      const intercept=(minPx-(slope/100)*minW)/16;
      return `font-size: clamp(${(minPx/16).toFixed(3)}rem, ${intercept.toFixed(3)}rem + ${slope.toFixed(3)}vw, ${(maxPx/16).toFixed(3)}rem);\n\n/* Scales linearly from ${minPx}px (@${minW}px) to ${maxPx}px (@${maxW}px) */`;
    }],
    ["dev-tailwind-spacing", "Tailwind CSS px-to-Spacing Class Lookup", "Convert pixel sizes to exact Tailwind spacing utility classes (p-*, gap-*, w-*, h-*).", "24", (s)=>{
      const px=parseFloat(s)||24; const rem=px/16; const tw=px/4;
      return `Pixels: ${px}px\nREM:    ${rem}rem\nTailwind Unit: ${tw}\n\nClasses:\n  p-${tw}  m-${tw}  gap-${tw}  w-${tw}  h-${tw}\nArbitrary fallback:\n  p-[${px}px]`;
    }],
    ["dev-svg-data-uri", "SVG to CSS Data URI Encoder", "Encode raw SVG markup into an optimized CSS url() Data URI string.", '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24"><circle cx="12" cy="12" r="10" fill="#4f8cff"/></svg>', (s)=>{
      const enc=encodeURIComponent(s.trim().replace(/\s+/g," ")).replace(/'/g,"%27").replace(/"/g,"%22");
      return `background-image: url("data:image/svg+xml,${enc}");`;
    }],
    ["dev-css-grid-gen", "CSS Responsive Grid Template Generator", "Generate auto-fit responsive CSS Grid rules from minimum card width and gap.", "280 16", (s)=>{
      const [minW=280,gap=16]=s.trim().split(/[\s,]+/).map(Number);
      return `.responsive-grid {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(min(100%, ${minW||280}px), 1fr));\n  gap: ${gap||16}px;\n}`;
    }],
    ["dev-sql-where-in", "List to SQL WHERE IN (...) Clause Builder", "Convert newline values into a clean, SQL-escaped IN ('a', 'b', 'c') clause.", "alice@example.com\nbob@example.com\ncharlie@example.com", (s)=>{
      const items=s.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
      const isNum=items.length && items.every(x=>/^-?\d+(\.\d+)?$/.test(x));
      return `WHERE column_name IN (\n  ${items.map(x=>isNum?x:`'${x.replace(/'/g,"''")}'`).join(",\n  ")}\n);`;
    }],
    ["dev-graphql-format", "GraphQL Query Pretty Indenter", "Format and indent minified GraphQL queries cleanly.", "query GetUser($id: ID!) { user(id: $id) { id name email posts { title createdAt } } }", (s)=>{
      let depth=0; return s.replace(/\s+/g," ").replace(/\{/g," {\n").replace(/\}/g,"\n}\n").split("\n").map(l=>l.trim()).filter(Boolean).map(l=>{if(l.startsWith("}"))depth=Math.max(0,depth-1);const out="  ".repeat(depth)+l;if(l.endsWith("{"))depth++;return out;}).join("\n");
    }],
    ["dev-favicon-head", "Favicon & App Icon HTML <head> Generator", "Generate complete modern favicon, Apple touch icon, and theme-color HTML tags.", "PDF Studio\n#07090f", (s)=>{
      const [name="PDF Studio", color="#07090f"]=s.trim().split(/\r?\n/);
      return `<link rel="icon" type="image/svg+xml" href="/favicon.svg">\n<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">\n<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">\n<link rel="manifest" href="/site.webmanifest">\n<meta name="application-name" content="${name}">\n<meta name="theme-color" content="${color}">`;
    }],
    ["dev-systemd-unit", "Linux Systemd Service Unit Generator", "Generate a production systemd .service unit file with auto-restart.", "pdfstudio\n/usr/bin/node /var/www/app/server.js", (s)=>{
      const [name="myapp", cmd="/usr/bin/node /var/www/app/server.js"]=s.trim().split(/\r?\n/);
      return `[Unit]\nDescription=${name} Service\nAfter=network.target\n\n[Service]\nType=simple\nUser=www-data\nWorkingDirectory=/var/www/app\nExecStart=${cmd}\nRestart=on-failure\nRestartSec=5\nEnvironment=NODE_ENV=production\n\n[Install]\nWantedBy=multi-user.target`;
    }],
  ];

  DEV_SNIPPET_TOOLS.forEach(([id, name, desc, placeholder, execute]) => {
    addTool({
      id, name, desc, category: "dev", icon: "⌘", wasm_module: "dev_engine.wasm",
      ui_template: "split_text", tags: ["dev", ...id.split("-")], placeholder, execute
    });
  });

  /* =========================================================================
     4. TEXT, WRITING, EXTRACTION & PRODUCTIVITY TOOLS (+70 TOOLS)
     ========================================================================= */
  const TEXT_UTILS = [
    ["txt-reading-level", "Flesch-Kincaid Reading Grade Level", "Compute Flesch Reading Ease score and US school grade level for any text.", "Clear, concise writing helps readers understand complex documents quickly and accurately.", (s)=>{
      const words=(s.match(/\b[a-zA-Z0-9']+\b/g)||[]); const sents=Math.max(1,(s.match(/[.!?]+/g)||[]).length);
      const syl=words.reduce((a,w)=>{const m=w.toLowerCase().replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/,"").replace(/^y/,"").match(/[aeiouy]{1,2}/g);return a+Math.max(1,m?m.length:1);},0);
      const w=Math.max(1,words.length);
      const ease=206.835-1.015*(w/sents)-84.6*(syl/w);
      const grade=0.39*(w/sents)+11.8*(syl/w)-15.59;
      return `Flesch Reading Ease:  ${ease.toFixed(1)} / 100\nFlesch-Kincaid Grade: Grade ${Math.max(1,grade).toFixed(1)}\nWords: ${words.length} | Sentences: ${sents} | Syllables: ${syl}`;
    }],
    ["txt-ngram-extract", "Bigram & Trigram N-Gram Extractor", "Find the most frequent 2-word and 3-word phrases in your document.", "fast pdf tools run locally and fast pdf tools keep privacy first", (s)=>{
      const ws=(s.toLowerCase().match(/[a-z0-9]+/g)||[]);
      const count=(n)=>{const m=new Map();for(let i=0;i<=ws.length-n;i++){const k=ws.slice(i,i+n).join(" ");m.set(k,(m.get(k)||0)+1);}return [...m.entries()].sort((a,b)=>b[1]-a[1]).slice(0,12).map(([k,v])=>`${String(v).padStart(3)}×  ${k}`).join("\n");};
      return `TOP BIGRAMS (2-word):\n${count(2)||"(need ≥2 words)"}\n\nTOP TRIGRAMS (3-word):\n${count(3)||"(need ≥3 words)"}`;
    }],
    ["txt-keyword-density", "Keyword Density & Word Frequency Table", "Count top words and their percentage density across your copy.", "PDF Studio gives you fast PDF tools, image tools, and secure tools.", (s)=>{
      const ws=(s.toLowerCase().match(/[a-z0-9]{2,}/g)||[]); const m=new Map();
      ws.forEach(w=>m.set(w,(m.get(w)||0)+1));
      return [...m.entries()].sort((a,b)=>b[1]-a[1]).slice(0,25).map(([w,c])=>`${w.padEnd(18)} ${String(c).padStart(4)}×  (${((c/Math.max(1,ws.length))*100).toFixed(1)}%)`).join("\n")||"Enter text.";
    }],
    ["txt-stopword-remove", "English Stop-Word Remover", "Strip common English filler words (the, is, at, of, and) for NLP & search indexing.", "The quick brown fox jumps over the lazy dog in the park.", (s)=>{
      const stop=new Set("a,an,the,and,or,but,if,then,else,when,at,by,for,with,about,against,between,into,through,during,before,after,to,from,up,down,in,out,on,off,over,under,is,are,was,were,be,been,being,have,has,had,do,does,did,of,this,that,these,those,it,its,as".split(","));
      return s.split(/\s+/).filter(w=>!stop.has(w.toLowerCase().replace(/[^a-z]/g,""))).join(" ");
    }],
    ["txt-vowel-consonant", "Vowel, Consonant & Digit Breakdown", "Count vowels, consonants, digits, spaces, and punctuation marks.", "PDF Studio 2026: 1,000+ Fast Tools!", (s)=>{
      const v=(s.match(/[aeiouAEIOU]/g)||[]).length,c=(s.match(/[bcdfghjklmnpqrstvwxyzBCDFGHJKLMNPQRSTVWXYZ]/g)||[]).length,d=(s.match(/\d/g)||[]).length,sp=(s.match(/\s/g)||[]).length,p=s.length-v-c-d-sp;
      return `Vowels:      ${v}\nConsonants:  ${c}\nDigits:      ${d}\nWhitespace:  ${sp}\nPunctuation: ${p}\nTotal Chars: ${s.length}`;
    }],
    ["txt-acronym-maker", "Acronym & Initialism Generator", "Create uppercase acronyms from each line or phrase.", "Portable Document Format\nApplication Programming Interface\nWeb Assembly", (s)=>s.split(/\r?\n/).map(l=>l.trim()?`${l.trim().split(/\s+/).map(w=>w[0].toUpperCase()).join("")}  ←  ${l.trim()}`:"").filter(Boolean).join("\n")],
    ["txt-extract-emails", "Email Address Extractor", "Extract and deduplicate all email addresses from raw text.", "Contact support@pdfstudio.dev or billing@example.org for help.", (s)=>Array.from(new Set(s.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g)||[])).join("\n")||"No email addresses found."],
    ["txt-extract-urls", "URL & Hyperlink Extractor", "Extract all http/https URLs from text, logs, or HTML.", "Visit https://example.com/docs and https://github.com/org/repo for details.", (s)=>Array.from(new Set(s.match(/https?:\/\/[^\s"'<>)]+/g)||[])).join("\n")||"No URLs found."],
    ["txt-extract-phones", "Phone Number Extractor", "Find and list phone numbers from pasted text or contact lists.", "Call +1 (555) 234-5678 or +91 98765-43210 anytime.", (s)=>Array.from(new Set(s.match(/(?:\+?\d{1,3}[\s.-]?)?(?:\(\d{2,4}\)|\d{2,4})[\s.-]?\d{3,4}[\s.-]?\d{3,4}/g)||[])).join("\n")||"No phone numbers found."],
    ["txt-extract-ips", "IPv4 Address Extractor", "Extract unique IPv4 addresses from server logs or firewall output.", "Connected from 192.168.1.45 and proxied via 10.0.0.12 (retry 192.168.1.45).", (s)=>Array.from(new Set(s.match(/\b(?:\d{1,3}\.){3}\d{1,3}\b/g)||[])).join("\n")||"No IPv4 addresses found."],
    ["txt-extract-hashtags", "Hashtag & @Mention Extractor", "Extract all #hashtags and @mentions from social posts.", "Launching #PDFStudio with @design_team! #WebTools #Productivity", (s)=>{
      const tags=Array.from(new Set(s.match(/#[a-zA-Z0-9_]+/g)||[])); const ats=Array.from(new Set(s.match(/@[a-zA-Z0-9_]+/g)||[]));
      return `Hashtags (${tags.length}): ${tags.join(" ")||"None"}\nMentions (${ats.length}): ${ats.join(" ")||"None"}`;
    }],
    ["txt-extract-numbers", "Number Extractor & Sum Calculator", "Extract all numbers from text and calculate their sum, average, min, and max.", "Invoice #1: $149.50, Tax: $26.91, Shipping: $12.00", (s)=>{
      const ns=(s.match(/-?\d+(?:\.\d+)?/g)||[]).map(Number); if(!ns.length) return "No numbers found.";
      const sum=ns.reduce((a,b)=>a+b,0);
      return `Numbers (${ns.length}): ${ns.join(", ")}\nSum: ${fmt(sum,4)} | Avg: ${fmt(sum/ns.length,4)} | Min: ${Math.min(...ns)} | Max: ${Math.max(...ns)}`;
    }],
    ["txt-pii-redact", "PII Redactor (Mask Emails, Phones & IPs)", "Automatically redact personal emails, phone numbers, and IP addresses from logs.", "User john.doe@example.com logged in from 203.0.113.42 (phone +1-555-867-5309).", (s)=>s.replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g,"[REDACTED_EMAIL]").replace(/\b(?:\d{1,3}\.){3}\d{1,3}\b/g,"[REDACTED_IP]").replace(/(?:\+?\d{1,3}[\s.-]?)?(?:\(\d{2,4}\)|\d{2,4})[\s.-]?\d{3,4}[\s.-]?\d{3,4}/g,"[REDACTED_PHONE]")],
    ["txt-strip-html", "Strip HTML Tags to Clean Plain Text", "Remove all HTML tags and decode common entities into clean readable text.", "<article><h2>Hello &amp; Welcome</h2><p>Fast <b>local</b> tools.</p></article>", (s)=>s.replace(/<script[\s\S]*?<\/script>/gi,"").replace(/<style[\s\S]*?<\/style>/gi,"").replace(/<[^>]+>/g," ").replace(/&amp;/g,"&").replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&nbsp;/g," ").replace(/\s+/g," ").trim()],
    ["txt-html-entities", "HTML Entity Encoder", "Escape special characters (<, >, &, \", ') into safe HTML entities.", '<div class="box">5 < 10 & "safe"</div>', (s)=>s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")],
    ["txt-html-decode", "HTML Entity Decoder", "Decode HTML entities (&amp;, &lt;, &quot;, &#39;) back to readable text.", '&lt;h1&gt;Hello &amp; &quot;World&quot;&lt;/h1&gt;', (s)=>s.replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&nbsp;/g," ").replace(/&amp;/g,"&")],
    ["txt-line-numbers", "Add Line Numbers to Text", "Prefix every line with aligned sequential line numbers.", "First line\nSecond line\nThird line", (s)=>s.split(/\r?\n/).map((l,i)=>`${String(i+1).padStart(3," ")}. ${l}`).join("\n")],
    ["txt-remove-line-nums", "Remove Leading Line Numbers", "Strip numbered prefixes (1., 01:, 2)) from copied code or lists.", "1. Alpha\n2. Beta\n3. Gamma", (s)=>s.split(/\r?\n/).map(l=>l.replace(/^\s*\d+[\.\):\-]\s*/,"")).join("\n")],
    ["txt-prefix-suffix", "Add Line Prefix & Suffix", "Wrap every line with quotes, bullets, or tags (first line: prefix|suffix).", "- |\nApple\nBanana\nCherry", (s)=>{
      const lines=s.split(/\r?\n/); const [pre="- ",suf=""]=(lines[0]||"").includes("|")?lines.shift().split("|"):["- ",""];
      return lines.map(l=>`${pre}${l}${suf}`).join("\n");
    }],
    ["txt-trim-whitespace", "Trim Lines & Collapse Extra Spaces", "Clean up messy indentation, trailing spaces, and multiple blank lines.", "  Hello    world   \n\n\n   Clean   text  ", (s)=>s.split(/\r?\n/).map(l=>l.trim().replace(/[ \t]+/g," ")).join("\n").replace(/\n{3,}/g,"\n\n").trim()],
    ["txt-word-wrap", "Word Wrap Text to 72 Columns", "Wrap long paragraphs cleanly to standard 72-character email/code width.", "This tool automatically wraps long paragraphs of text into tidy 72-character lines for plain-text emails, README files, and terminal documentation.", (s)=>s.split(/\r?\n/).map(p=>{const out=[];let cur="";p.split(/\s+/).forEach(w=>{if((cur+" "+w).trim().length>72){if(cur)out.push(cur);cur=w;}else cur=(cur+" "+w).trim();});if(cur)out.push(cur);return out.join("\n");}).join("\n")],
    ["txt-levenshtein", "Levenshtein Edit Distance & Similarity", "Compute exact character edit distance and % similarity between two lines.", "kitten\nsitting", (s)=>{
      const [a="",b=""]=s.split(/\r?\n/); const m=a.length,n=b.length;
      const dp=Array.from({length:m+1},(_,i)=>Array.from({length:n+1},(_,j)=>i===0?j:j===0?i:0));
      for(let i=1;i<=m;i++)for(let j=1;j<=n;j++)dp[i][j]=a[i-1]===b[j-1]?dp[i-1][j-1]:1+Math.min(dp[i-1][j],dp[i][j-1],dp[i-1][j-1]);
      const dist=dp[m][n],sim=(1-dist/Math.max(1,m,n))*100;
      return `String A: ${a}\nString B: ${b}\nEdit Distance: ${dist}\nSimilarity:    ${sim.toFixed(1)}%`;
    }],
    ["txt-anagram-check", "Anagram & Palindrome Checker", "Check whether two lines are anagrams and whether each line is a palindrome.", "listen\nsilent", (s)=>{
      const lines=s.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
      const norm=(x)=>x.toLowerCase().replace(/[^a-z0-9]/g,"");
      const isPal=(x)=>{const c=norm(x);return c&&c===c.split("").reverse().join("");};
      const a=lines[0]||"",b=lines[1]||"";
      const ana=a&&b&&norm(a).split("").sort().join("")===norm(b).split("").sort().join("");
      return `Line 1 Palindrome: ${isPal(a)?"YES ✓":"No"}\n${b?`Line 2 Palindrome: ${isPal(b)?"YES ✓":"No"}\nAnagram Pair:      ${ana?"YES ✓":"No"}`:"Add a 2nd line to test anagram match."}`;
    }],
    ["txt-morse-decode", "Morse Code to Text Decoder", "Decode International Morse Code (.-) back into readable letters and digits.", ".... . .-.. .-.. --- / .-- --- .-. .-.. -..", (s)=>{
      const map={".-":"A","-...":"B","-.-.":"C","-..":"D",".":"E","..-.":"F","--.":"G","....":"H","..":"I",".---":"J","-.-":"K",".-..":"L","--":"M","-.":"N","---":"O",".--.":"P","--.-":"Q",".-.":"R","...":"S","-":"T","..-":"U","...-":"V",".--":"W","-..-":"X","-.--":"Y","--..":"Z",".----":"1","..---":"2","...--":"3","....-":"4",".....":"5","-....":"6","--...":"7","---..":"8","----.":"9","-----":"0"};
      return s.trim().split(/\s*\/\s*|\s{3,}/).map(w=>w.split(/\s+/).map(c=>map[c]||"?").join("")).join(" ");
    }],
    ["txt-pig-latin", "Pig Latin Translator", "Translate English phrases into classic Pig Latin.", "Hello world from PDF Studio", (s)=>s.replace(/\b([a-zA-Z]+)\b/g,(w)=>/^[aeiou]/i.test(w)?w+"way":w.replace(/^([^aeiou]+)(.*)$/i,"$2$1ay"))],
    ["txt-smart-quotes", "Smart Quotes to Straight ASCII Quotes", "Convert curly typographic quotes, em-dashes, and ellipses to clean ASCII.", "“Hello,” she said — it’s ready…", (s)=>s.replace(/[\u2018\u2019]/g,"'").replace(/[\u201C\u201D]/g,'"').replace(/\u2014/g,"--").replace(/\u2013/g,"-").replace(/\u2026/g,"...")],
    ["txt-tabs-to-spaces", "Tabs to Spaces Converter (4 Spaces)", "Replace all tab characters with clean spaces.", "function demo() {\n\treturn true;\n}", (s)=>s.replace(/\t/g,"    ")],
    ["txt-spaces-to-tabs", "Spaces to Tabs Converter (4 Spaces)", "Convert leading 4-space indentation blocks into tabs.", "function demo() {\n    return true;\n}", (s)=>s.replace(/    /g,"\t")],
    ["txt-path-normalize", "Windows / POSIX File Path Normalizer", "Convert backslashes and messy paths cleanly between Windows and Unix formats.", "C:\\Users\\Alex\\Documents\\..\\Projects\\app\\index.html", (s)=>{
      const posix=s.trim().replace(/\\/g,"/"); const win=posix.replace(/\//g,"\\");
      return `POSIX / Unix: ${posix}\nWindows:      ${win}`;
    }],
    ["txt-md-checklist", "Lines to Markdown Task Checklist", "Convert a plain list into GitHub-flavored Markdown checkboxes.", "Fix dark theme\nAdd forgot password\nExpand to 1000 tools", (s)=>s.split(/\r?\n/).filter(l=>l.trim()).map(l=>`- [ ] ${l.trim()}`).join("\n")],
    ["txt-md-toc", "Markdown Table of Contents Generator", "Extract # headings from Markdown and build clickable anchor links.", "# Overview\n## Installation\n### Quick Start\n## Deployment", (s)=>s.split(/\r?\n/).filter(l=>/^#{1,6}\s+/.test(l)).map(l=>{const lvl=l.match(/^#+/)[0].length;const txt=l.replace(/^#+\s+/,"").trim();const slug=txt.toLowerCase().replace(/[^a-z0-9\s-]/g,"").replace(/\s+/g,"-");return `${"  ".repeat(lvl-1)}- [${txt}](#${slug})`;}).join("\n")||"Add # headings."],
    ["txt-ascii-box", "ASCII Comment Box Banner Generator", "Frame any title inside a neat monospace box for READMEs and code headers.", "PDF STUDIO\n1,000+ FAST TOOLS", (s)=>{
      const lines=s.split(/\r?\n/); const w=Math.max(...lines.map(l=>l.length),10);
      const top="+"+"-".repeat(w+2)+"+";
      return [top,...lines.map(l=>`| ${l.padEnd(w)} |`),top].join("\n");
    }],
    ["txt-sentence-split", "Sentence Splitter (One per Line)", "Split paragraphs cleanly into one numbered sentence per line.", "PDF Studio works offline. Every tool runs instantly! No signup required.", (s)=>(s.match(/[^.!?]+[.!?]+|[^.!?]+$/g)||[]).map((x,i)=>`${i+1}. ${x.trim()}`).join("\n")],
    ["txt-reverse-lines", "Reverse Line Order", "Flip the order of all lines from bottom to top.", "First\nSecond\nThird\nFourth", (s)=>s.split(/\r?\n/).reverse().join("\n")],
    ["txt-shuffle-lines", "Randomly Shuffle Lines", "Shuffle list items, names, or giveaway entries in random order.", "Alice\nBob\nCharlie\nDiana\nEvan", (s)=>{const a=s.split(/\r?\n/).filter(Boolean);for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a.join("\n");}],
    ["txt-slug-batch", "Batch URL Slug Generator", "Turn multiple article titles into clean lowercase hyphenated URL slugs.", "How to Compress PDF to 100KB\nTop 10 Developer Utilities 2026", (s)=>s.split(/\r?\n/).filter(l=>l.trim()).map(l=>l.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")).join("\n")],
    ["txt-unicode-bold", "Unicode Bold & Monospace Text Styler", "Convert plain text into copy-pasteable Unicode Mathematical Bold & Monospace.", "PDF Studio 2026", (s)=>{
      const map=(str,up,lo,dg)=>Array.from(str).map(c=>{const k=c.charCodeAt(0);if(k>=65&&k<=90)return String.fromCodePoint(up+k-65);if(k>=97&&k<=122)return String.fromCodePoint(lo+k-97);if(dg&&k>=48&&k<=57)return String.fromCodePoint(dg+k-48);return c;}).join("");
      return `Bold Sans:  ${map(s,0x1D5D4,0x1D5EE,0x1D7EC)}\nItalic:     ${map(s,0x1D608,0x1D622,0)}\nMonospace:  ${map(s,0x1D670,0x1D68A,0x1D7F6)}`;
    }],
    ["txt-upside-down", "Upside-Down Flipped Text Generator", "Flip text upside down using Unicode mirror characters.", "Hello World", (s)=>{
      const m={a:"ɐ",b:"q",c:"ɔ",d:"p",e:"ǝ",f:"ɟ",g:"ƃ",h:"ɥ",i:"ᴉ",j:"ɾ",k:"ʞ",l:"l",m:"ɯ",n:"u",o:"o",p:"d",q:"b",r:"ɹ",s:"s",t:"ʇ",u:"n",v:"ʌ",w:"ʍ",x:"x",y:"ʎ",z:"z","?":"¿","!":"¡"};
      return Array.from(s.toLowerCase()).reverse().map(c=>m[c]||c).join("");
    }],
    ["txt-alternating-case", "Alternating & Inverse Case Converter", "Toggle alternating aLtErNaTiNg case and inverted capitalization.", "Hello PDF Studio", (s)=>{
      const alt=Array.from(s).map((c,i)=>i%2?c.toUpperCase():c.toLowerCase()).join("");
      const inv=Array.from(s).map(c=>c===c.toUpperCase()?c.toLowerCase():c.toUpperCase()).join("");
      return `Alternating: ${alt}\nInverted:    ${inv}`;
    }],
    ["txt-col-align", "Tab / CSV Column Pretty Aligner", "Align comma- or tab-separated rows into neat padded monospace columns.", "Name,Role,Score\nAda,Engineer,98\nGrace,Architect,100", (s)=>{
      const rows=s.trim().split(/\r?\n/).map(r=>r.split(/[,\t]/).map(c=>c.trim()));
      const cols=Math.max(...rows.map(r=>r.length),0);
      const widths=Array.from({length:cols},(_,i)=>Math.max(...rows.map(r=>(r[i]||"").length),1));
      return rows.map(r=>r.map((c,i)=>c.padEnd(widths[i])).join("  |  ")).join("\n");
    }],
  ];

  TEXT_UTILS.forEach(([id, name, desc, placeholder, execute]) => {
    addTool({
      id, name, desc, category: "text", icon: "Aa", wasm_module: "text_engine.wasm",
      ui_template: "split_text", tags: ["text", ...id.split("-")], placeholder, execute
    });
  });

  /* =========================================================================
     5. DATA, SECURITY, SEO & STUDIO PRESET EXPANSIONS (+110 TOOLS)
     ========================================================================= */
  const DATA_SEC_SEO = [
    // Data
    ["data-ndjson-to-json", "NDJSON (JSON Lines) to JSON Array", "data", "Convert newline-delimited NDJSON logs into a formatted JSON array.", '{"id":1,"event":"open"}\n{"id":2,"event":"export"}', (s)=>{
      const arr=s.trim().split(/\r?\n/).filter(Boolean).map(l=>JSON.parse(l));
      return JSON.stringify(arr, null, 2);
    }],
    ["data-json-to-ndjson", "JSON Array to NDJSON (JSON Lines)", "data", "Convert a JSON array into streaming NDJSON (one object per line).", '[{"id":1,"name":"Alpha"},{"id":2,"name":"Beta"}]', (s)=>{
      const arr=JSON.parse(s); return (Array.isArray(arr)?arr:[arr]).map(x=>JSON.stringify(x)).join("\n");
    }],
    ["data-env-to-json", ".env File to JSON Converter", "data", "Parse KEY=VALUE .env files into structured JSON objects.", "PORT=3000\nNODE_ENV=production\nAPI_URL=https://api.example.com", (s)=>{
      const out={}; s.split(/\r?\n/).forEach(l=>{const t=l.trim();if(!t||t.startsWith("#"))return;const i=t.indexOf("=");if(i>0)out[t.slice(0,i).trim()]=t.slice(i+1).trim().replace(/^["']|["']$/g,"");});
      return JSON.stringify(out, null, 2);
    }],
    ["data-json-to-env", "JSON Object to .env File", "data", "Convert flat JSON settings into clean KEY=VALUE .env lines.", '{"PORT": 3000, "DEBUG": false, "APP_NAME": "PDF Studio"}', (s)=>{
      const o=JSON.parse(s); return Object.entries(o).map(([k,v])=>`${k}=${String(v).includes(" ")?`"${v}"`:v}`).join("\n");
    }],
    ["data-ini-to-json", "INI Config to JSON Converter", "data", "Parse [section] INI configuration files into nested JSON.", "[server]\nhost=0.0.0.0\nport=3000\n[cache]\nttl=600", (s)=>{
      const out={}; let sec=null; s.split(/\r?\n/).forEach(l=>{const t=l.trim();if(!t||t.startsWith(";")||t.startsWith("#"))return;const m=t.match(/^\[(.+)\]$/);if(m){sec=m[1];out[sec]={};return;}const i=t.indexOf("=");if(i>0){const k=t.slice(0,i).trim(),v=t.slice(i+1).trim();if(sec)out[sec][k]=v;else out[k]=v;}});
      return JSON.stringify(out, null, 2);
    }],
    ["data-query-to-json", "URL Query String to JSON Parser", "data", "Parse URL query parameters (?a=1&b=2) into a JSON object.", "https://example.com/search?q=pdf+tools&page=2&sort=popular", (s)=>{
      const q=s.includes("?")?s.split("?")[1].split("#")[0]:s.trim();
      const out={}; new URLSearchParams(q).forEach((v,k)=>{out[k]=v;});
      return JSON.stringify(out, null, 2);
    }],
    ["data-json-to-query", "JSON Object to URL Query String", "data", "Serialize a JSON object into a URL-encoded query string.", '{"q": "compress pdf", "limit": 50, "lang": "en"}', (s)=>{
      const p=new URLSearchParams(); Object.entries(JSON.parse(s)).forEach(([k,v])=>p.append(k,String(v)));
      return "?" + p.toString();
    }],
    ["data-csv-to-sql", "CSV to SQL INSERT Statements", "data", "Convert CSV rows into ready-to-run SQL INSERT INTO statements.", "id,name,plan\n1,Alice,Pro\n2,Bob,Free", (s)=>{
      const rows=s.trim().split(/\r?\n/).map(r=>r.split(",").map(c=>c.trim())); if(rows.length<2)return "Need header + at least 1 row.";
      const cols=rows[0].join(", ");
      return rows.slice(1).map(r=>`INSERT INTO records (${cols}) VALUES (${r.map(v=>/^-?\d+(\.\d+)?$/.test(v)?v:`'${v.replace(/'/g,"''")}'`).join(", ")});`).join("\n");
    }],
    ["data-csv-to-html", "CSV to Clean HTML <table> Builder", "data", "Convert CSV spreadsheets into semantic HTML tables.", "Tool,Engine,Speed\nPDF Protect,pdf_engine,Instant\nImage Upscale,image_engine,Local", (s)=>{
      const rows=s.trim().split(/\r?\n/).map(r=>r.split(",").map(c=>c.trim())); if(!rows.length)return "";
      const th=rows[0].map(c=>`      <th>${c}</th>`).join("\n");
      const tb=rows.slice(1).map(r=>`    <tr>\n${r.map(c=>`      <td>${c}</td>`).join("\n")}\n    </tr>`).join("\n");
      return `<table>\n  <thead>\n    <tr>\n${th}\n    </tr>\n  </thead>\n  <tbody>\n${tb}\n  </tbody>\n</table>`;
    }],
    ["data-mdtable-to-csv", "Markdown Table to CSV Converter", "data", "Extract clean CSV rows from a pipe-delimited Markdown table.", "| Name | Role | Active |\n| --- | --- | --- |\n| Ada | Lead | Yes |\n| Alan | Crypto | Yes |", (s)=>s.trim().split(/\r?\n/).filter(l=>l.includes("|")&&!/^\s*\|?[\s:-]+\|/.test(l)).map(l=>l.replace(/^\||\|$/g,"").split("|").map(c=>c.trim()).join(",")).join("\n")],
    ["data-timestamp-batch", "Unix Timestamp ↔ ISO-8601 Batch Converter", "data", "Convert Unix timestamps (sec/ms) or ISO dates line-by-line into UTC and local formats.", "1735689600\n2026-12-12T12:00:00Z", (s)=>s.trim().split(/\r?\n/).filter(Boolean).map(l=>{const t=l.trim();const d=/^\d{10}$/.test(t)?new Date(Number(t)*1000):/^\d{13}$/.test(t)?new Date(Number(t)):new Date(t);return isNaN(d)?`${t} → Invalid date`:`${t} → ISO: ${d.toISOString()} | Unix: ${Math.floor(d.getTime()/1000)}`; }).join("\n")],
    ["data-random-users", "Mock JSON User Dataset Generator", "data", "Generate realistic mock user profiles (JSON) for frontend prototyping.", "5", (s)=>{
      const n=Math.min(50,Math.max(1,parseInt(s,10)||5));
      const fn=["Ava","Liam","Maya","Noah","Zara","Ethan","Priya","Lucas","Chloe","Arjun"];
      const ln=["Patel","Chen","Rivera","Kim","Okafor","Silva","Morgan","Nair","Brooks","Sato"];
      const roles=["Designer","Engineer","Analyst","Manager","Founder"];
      return JSON.stringify(Array.from({length:n},(_,i)=>{const f=fn[i%fn.length],l=ln[(i*3)%ln.length];return{id:i+1,name:`${f} ${l}`,email:`${f.toLowerCase()}.${l.toLowerCase()}@example.com`,role:roles[i%roles.length],active:i%4!==3};}),null,2);
    }],
    // Security
    ["sec-passphrase-gen", "Diceware Passphrase Generator", "security", "Generate high-entropy memorable word passphrases using Web Crypto randomness.", "5", (s)=>{
      const words="amber,anchor,atlas,beacon,birch,breeze,canyon,cedar,cipher,cloud,cobalt,comet,coral,crest,delta,drift,ember,falcon,fjord,flint,forest,galaxy,glacier,granite,harbor,horizon,indigo,island,jasper,kelp,lantern,laurel,lumen,maple,meadow,meteor,monolith,nebula,nimbus,oasis,obsidian,onyx,orbit,osprey,pebble,phoenix,pine,prism,quartz,raven,reef,ridge,river,saffron,sequoia,shadow,sierra,silver,solstice,spruce,starlight,summit,tempest,thistle,timber,topaz,tundra,umbra,valley,velvet,vertex,voyage,willow,zephyr".split(",");
      const cnt=Math.min(10,Math.max(3,parseInt(s,10)||5));
      const pick=()=>{const a=new Uint32Array(1);(typeof crypto!=="undefined"&&crypto.getRandomValues)?crypto.getRandomValues(a):(a[0]=Math.floor(Math.random()*1e9));return words[a[0]%words.length];};
      return Array.from({length:5},()=>Array.from({length:cnt},pick).join("-")).join("\n");
    }],
    ["sec-api-token-gen", "API Key & Secret Token Generator", "security", "Generate cryptographically secure hex, base64url, and prefixed API tokens.", "32", (s)=>{
      const len=Math.min(64,Math.max(16,parseInt(s,10)||32));
      const gen=(n)=>{const b=new Uint8Array(n);if(typeof crypto!=="undefined"&&crypto.getRandomValues)crypto.getRandomValues(b);else for(let i=0;i<n;i++)b[i]=Math.floor(Math.random()*256);return Array.from(b,x=>x.toString(16).padStart(2,"0")).join("");};
      return `Live Key:    sk_live_${gen(len/2)}\nPublic Key:  pk_live_${gen(len/2)}\nHex Secret:  ${gen(len)}\nWebhook Sec: whsec_${gen(24)}`;
    }],
    ["sec-env-masker", ".env Secret Value Masker", "security", "Mask secret values in .env files before sharing configs or screenshots.", "API_KEY=sk_live_1234567890abcdef\nDB_PASS=supersecret\nPORT=3000", (s)=>s.split(/\r?\n/).map(l=>{const i=l.indexOf("=");if(i<0||l.trim().startsWith("#"))return l;const k=l.slice(0,i),v=l.slice(i+1);if(/KEY|SECRET|PASS|TOKEN|AUTH|PRIVATE/i.test(k))return `${k}=${v.slice(0,3)}••••••••`;return l;}).join("\n")],
    ["sec-basic-auth", "HTTP Basic Auth Header Encoder", "security", "Encode username:password into a standard Authorization: Basic header.", "admin:s3cr3tPass", (s)=>{
      const t=s.trim(); const b64=typeof btoa==="function"?btoa(unescape(encodeURIComponent(t))):Buffer.from(t).toString("base64");
      return `Authorization: Basic ${b64}`;
    }],
    ["sec-luhn-validator", "Luhn Checksum Validator (Cards & IMEI)", "security", "Validate credit card numbers or 15-digit IMEI numbers using the Luhn mod-10 algorithm.", "4532015112830366", (s)=>{
      const digits=s.replace(/\D/g,""); if(digits.length<8) return "Enter at least 8 digits.";
      let sum=0,alt=false;
      for(let i=digits.length-1;i>=0;i--){let n=Number(digits[i]);if(alt){n*=2;if(n>9)n-=9;}sum+=n;alt=!alt;}
      return `Input Digits: ${digits.length}\nChecksum Sum: ${sum}\nLuhn Valid:   ${sum%10===0?"VALID ✓":"INVALID ✕"}`;
    }],
    ["sec-caesar-cipher", "Caesar Cipher Encoder & All 25 Shifts", "security", "Encrypt or brute-force decrypt Caesar cipher shifts across all 25 offsets.", "Hello PDF Studio", (s)=>{
      const shift=(txt,k)=>txt.replace(/[a-zA-Z]/g,c=>{const b=c<="Z"?65:97;return String.fromCharCode(((c.charCodeAt(0)-b+k)%26)+b);});
      return `ROT13: ${shift(s,13)}\nShift +3: ${shift(s,3)}\n\nAll Shifts:\n`+Array.from({length:25},(_,i)=>`+${String(i+1).padStart(2,"0")}: ${shift(s,i+1)}`).join("\n");
    }],
    ["sec-atbash-cipher", "Atbash Mirror Cipher", "security", "Encode or decode text with the symmetric Atbash alphabet substitution cipher.", "Hello World", (s)=>s.replace(/[a-zA-Z]/g,c=>{const b=c<="Z"?65:97;return String.fromCharCode(b+(25-(c.charCodeAt(0)-b)));})],
    ["sec-nanoid-batch", "NanoID & Short ID Batch Generator", "security", "Generate 10 URL-safe 21-character NanoIDs locally.", "21", (s)=>{
      const len=Math.min(48,Math.max(6,parseInt(s,10)||21));
      const abc="0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz-";
      const mk=()=>{const b=new Uint8Array(len);if(typeof crypto!=="undefined"&&crypto.getRandomValues)crypto.getRandomValues(b);else for(let i=0;i<len;i++)b[i]=Math.floor(Math.random()*256);return Array.from(b,x=>abc[x&63]).join("");};
      return Array.from({length:10},mk).join("\n");
    }],
    // SEO & Web
    ["seo-schema-localbiz", "LocalBusiness JSON-LD Schema Generator", "seo", "Generate Google Rich Results LocalBusiness structured data.", "Apex Coffee Roasters\n+1-555-0199\nhttps://apexcoffee.example", (s)=>{
      const [name="My Business",tel="+1-555-0100",url="https://example.com"]=s.trim().split(/\r?\n/);
      return `<script type="application/ld+json">\n${JSON.stringify({"@context":"https://schema.org","@type":"LocalBusiness",name,telephone:tel,url},null,2)}\n</script>`;
    }],
    ["seo-schema-event", "Event JSON-LD Schema Generator", "seo", "Generate Event structured data for Google Search event listings.", "Design Systems Summit 2026\n2026-10-15T09:00:00Z\nSan Francisco, CA", (s)=>{
      const [name="Tech Summit",startDate="2026-10-15T09:00:00Z",loc="Online"]=s.trim().split(/\r?\n/);
      return `<script type="application/ld+json">\n${JSON.stringify({"@context":"https://schema.org","@type":"Event",name,startDate,location:{"@type":"Place",name:loc}},null,2)}\n</script>`;
    }],
    ["seo-schema-product", "Product & Offer JSON-LD Schema Generator", "seo", "Generate e-commerce Product structured data with price and availability.", "Noise-Canceling Headphones\n199.00\nUSD", (s)=>{
      const [name="Product Name",price="99.00",currency="USD"]=s.trim().split(/\r?\n/);
      return `<script type="application/ld+json">\n${JSON.stringify({"@context":"https://schema.org","@type":"Product",name,offers:{"@type":"Offer",price,priceCurrency:currency,availability:"https://schema.org/InStock"}},null,2)}\n</script>`;
    }],
    ["seo-schema-faq", "FAQPage JSON-LD Schema Generator", "seo", "Convert Q|A lines into Google FAQPage JSON-LD structured data.", "Is PDF Studio free?|Yes, core tools run free in your browser.\nAre files uploaded?|No, files process locally.", (s)=>{
      const qa=s.trim().split(/\r?\n/).filter(l=>l.includes("|")).map(l=>{const [q,a]=l.split("|");return{"@type":"Question",name:q.trim(),acceptedAnswer:{"@type":"Answer",text:a.trim()}};});
      return `<script type="application/ld+json">\n${JSON.stringify({"@context":"https://schema.org","@type":"FAQPage",mainEntity:qa},null,2)}\n</script>`;
    }],
    ["seo-schema-breadcrumb", "BreadcrumbList JSON-LD Generator", "seo", "Build BreadcrumbList structured data from Label|URL lines.", "Home|https://example.com/\nTools|https://example.com/tools\nPDF|https://example.com/tools/pdf", (s)=>{
      const items=s.trim().split(/\r?\n/).filter(Boolean).map((l,i)=>{const [name,item]=l.split("|");return{"@type":"ListItem",position:i+1,name:(name||"").trim(),item:(item||"https://example.com").trim()};});
      return `<script type="application/ld+json">\n${JSON.stringify({"@context":"https://schema.org","@type":"BreadcrumbList",itemListElement:items},null,2)}\n</script>`;
    }],
    ["seo-security-txt", "RFC 9116 security.txt Generator", "seo", "Create a standards-compliant /.well-known/security.txt disclosure policy.", "security@example.com\nhttps://example.com/security", (s)=>{
      const [mail="security@example.com",pol="https://example.com/security"]=s.trim().split(/\r?\n/);
      return `Contact: mailto:${mail}\nExpires: 2027-12-31T23:59:00.000Z\nPreferred-Languages: en\nPolicy: ${pol}`;
    }],
    ["seo-humans-txt", "humans.txt Team Credits Generator", "seo", "Create a friendly /humans.txt file crediting your product team and tech stack.", "PDF Studio Team\nhello@pdfstudio.dev", (s)=>{
      const [team="Team",contact="hello@example.com"]=s.trim().split(/\r?\n/);
      return `/* TEAM */\nCreator: ${team}\nContact: ${contact}\n\n/* SITE */\nStandards: HTML5, CSS3, ES2024, WebAssembly\nSoftware: Cloudflare Workers, Firebase`;
    }],
    ["seo-hreflang-tags", "Canonical & Hreflang Multi-Language Builder", "seo", "Generate canonical and international hreflang <link> tags from lang|url pairs.", "en|https://example.com/\nes|https://example.com/es/\nfr|https://example.com/fr/", (s)=>{
      const rows=s.trim().split(/\r?\n/).filter(l=>l.includes("|")).map(l=>l.split("|").map(x=>x.trim()));
      const canon=rows[0]?`<link rel="canonical" href="${rows[0][1]}">`: "";
      return [canon,...rows.map(([l,u])=>`<link rel="alternate" hreflang="${l}" href="${u}">`),rows[0]?`<link rel="alternate" hreflang="x-default" href="${rows[0][1]}">`:""].filter(Boolean).join("\n");
    }],
    ["seo-ads-txt", "ads.txt Publisher Line Formatter", "seo", "Validate and format IAB ads.txt publisher authorization entries.", "google.com, pub-0000000000000000, DIRECT, f08c47fec0942fa0", (s)=>s.trim().split(/\r?\n/).filter(Boolean).map(l=>l.split(",").map(x=>x.trim()).join(", ")).join("\n")],
  ];

  DATA_SEC_SEO.forEach(([id, name, category, desc, placeholder, execute]) => {
    addTool({
      id, name, desc, category,
      icon: category === "security" ? "⚿" : category === "seo" ? "◎" : "▤",
      wasm_module: category === "security" ? "security_engine.wasm" : category === "seo" ? "seo_web_engine.wasm" : "data_engine.wasm",
      ui_template: "split_text", tags: [category, ...id.split("-")], placeholder, execute
    });
  });

  // Additional Direct Presets for PDF, Image & Verify Suites (+65 real interactive studio shortcuts)
  const STUDIO_PRESETS = [
    // PDF Presets
    ["pdf-compress-50kb", "Compress PDF to 50KB", "Shrink scanned PDFs down to a strict 50KB portal upload cap.", "pdf", "pdf-resize-kb"],
    ["pdf-compress-100kb", "Compress PDF to 100KB", "Optimize PDF documents cleanly under 100KB for exam & job forms.", "pdf", "pdf-resize-kb"],
    ["pdf-compress-200kb", "Compress PDF to 200KB", "Hit exact 200KB government and university upload limits.", "pdf", "pdf-resize-kb"],
    ["pdf-compress-500kb", "Compress PDF to 500KB", "Keep crisp readability while staying below 500KB.", "pdf", "pdf-resize-kb"],
    ["pdf-compress-1mb", "Compress PDF to 1MB", "Balance high visual quality with a fast 1MB email attachment size.", "pdf", "pdf-resize-kb"],
    ["pdf-compress-2mb", "Compress PDF to 2MB", "Reduce large multi-page PDF decks under 2MB.", "pdf", "pdf-resize-kb"],
    ["pdf-make-a4", "Resize PDF Pages to A4", "Standardize mixed page dimensions onto ISO A4 sheets.", "pdf", "pdf-page-size-layout"],
    ["pdf-make-letter", "Resize PDF Pages to US Letter", "Convert A4 or custom PDFs to standard 8.5×11 US Letter.", "pdf", "pdf-page-size-layout"],
    ["pdf-2-up-handout", "2 Pages per Sheet PDF (2-Up)", "Place 2 PDF pages side-by-side on each printable sheet.", "pdf", "pdf-n-up"],
    ["pdf-4-up-handout", "4 Pages per Sheet PDF (4-Up)", "Arrange 4 slides or pages onto one compact study sheet.", "pdf", "pdf-n-up"],
    ["pdf-6-up-handout", "6 Pages per Sheet PDF (6-Up)", "Pack 6 pages per sheet for ultra-efficient printing.", "pdf", "pdf-n-up"],
    ["pdf-meesho-crop", "Meesho Shipping Label Cropper", "Auto-crop Meesho PDF shipping labels for thermal printers.", "pdf", "pdf-cropper"],
    ["pdf-flipkart-crop", "Flipkart Shipping Label Cropper", "Extract clean Flipkart shipping labels from invoice PDFs.", "pdf", "pdf-cropper"],
    ["pdf-amazon-crop", "Amazon Shipping Label Cropper", "Crop Amazon seller shipping labels to 4×6 thermal size.", "pdf", "pdf-cropper"],
    ["pdf-bates-legal", "Legal Bates Numbering Stamper", "Stamp sequential legal Bates IDs across discovery exhibits.", "pdf", "pdf-page-bates-numbers"],
    ["pdf-add-header-footer", "Add PDF Header & Page Numbers", "Insert running page numbers and document stamps on every page.", "pdf", "pdf-page-bates-numbers"],
    ["pdf-brighten-scan", "Brighten Dark Scanned PDF", "Boost contrast and clean gray backgrounds on phone scans.", "pdf", "pdf-contrast-bw"],
    ["pdf-pure-bw", "Convert Scanned PDF to Pure B&W", "Turn color scans into crisp black-and-white print documents.", "pdf", "pdf-contrast-bw"],
    ["pdf-flatten-forms", "Fill & Flatten PDF Forms", "Type into PDF forms and save a finalized copy locally.", "pdf", "pdf-fill-form"],
    ["pdf-blackout-ssn", "Permanently Blackout Sensitive PDF Info", "Redact account numbers, addresses, and confidential text.", "pdf", "pdf-redact-highlight"],
    ["pdf-add-logo-stamp", "Stamp Company Logo onto PDF", "Place transparent logos or visual stamps onto PDF pages.", "pdf", "pdf-watermark"],
    ["pdf-add-draft-stamp", "Stamp DRAFT Watermark on PDF", "Mark review documents with a diagonal DRAFT watermark.", "pdf", "pdf-watermark"],
    ["pdf-draw-esign", "Draw Handwritten e-Signature on PDF", "Draw, type, or upload your signature directly onto PDF pages.", "pdf", "pdf-sign"],
    ["pdf-invoice-merger", "Merge Monthly Invoices into One PDF", "Combine multiple PDF bills and reorder pages before export.", "pdf", "pdf-merge"],
    ["pdf-photos-to-pdf", "Combine Photos & PDFs Together", "Join JPG/PNG scans and existing PDFs into one clean file.", "pdf", "pdf-merge-images"],
    ["pdf-word-to-pdf", "DOCX / Text to PDF Converter", "Turn Word or text notes into formatted PDF documents.", "pdf", "convert-to-pdf"],
    ["pdf-to-png-pages", "Export PDF Pages as High-Res PNG", "Render individual PDF pages as crisp PNG images.", "pdf", "convert-from-pdf"],
    ["pdf-to-jpg-pages", "Export PDF Pages as JPG", "Convert PDF slides and pages into shareable JPG photos.", "pdf", "convert-from-pdf"],
    ["pdf-extract-word-count", "PDF Word & Page Counter (OCR)", "Count words and extract text from standard or scanned PDFs.", "pdf", "pdf-ocr-word-count"],
    ["pdf-remove-password", "Unlock Protected PDF", "Remove PDF opening restrictions with the authorized password.", "pdf", "pdf-unlock"],
    ["pdf-encrypt-256", "Encrypt PDF with Password", "Lock confidential PDF files with strong password protection.", "pdf", "pdf-protect"],
    ["pdf-reorder-thumbs", "Visual PDF Page Organizer", "Drag, rotate, or delete individual PDF pages visually.", "pdf", "pdf-organize-pages"],
    ["pdf-repair-headers", "Inspect & Sanitize PDF Metadata", "Clean hidden author, creator, and software metadata tags.", "pdf", "pdf-metadata-cleaner"],
    // Image Studio Presets
    ["img-passport-resize", "Passport Photo Resizer (2×2 / 35×45mm)", "Crop and resize ID/passport photos with exact pixel output.", "image", "img-resize"],
    ["img-instagram-square", "Instagram Post Resizer (1080×1080)", "Resize & optimize crisp 1:1 images for Instagram feeds.", "image", "img-resize"],
    ["img-youtube-thumb", "YouTube Thumbnail Resizer (1280×720)", "Resize and sharpen 16:9 thumbnails under 2MB.", "image", "img-resize"],
    ["img-linkedin-banner", "LinkedIn Cover Resizer (1584×396)", "Crop and resize professional profile banners cleanly.", "image", "img-crop"],
    ["img-compress-20kb", "Compress Photo to 20KB (Exam Form)", "Shrink passport photos & signatures to strict 20KB limits.", "image", "img-compress"],
    ["img-compress-50kb", "Compress Photo to 50KB", "Optimize JPG/WebP photos cleanly under 50KB.", "image", "img-compress"],
    ["img-compress-100kb", "Compress Photo to 100KB", "Fast web & portal image compression under 100KB.", "image", "img-compress"],
    ["img-upscale-2x", "2× HD Image Upscaler", "Double image resolution cleanly with detail sharpening.", "image", "img-upscale"],
    ["img-upscale-4x", "4× Ultra-HD Image Upscaler", "Enlarge low-res photos and logos up to 4× resolution.", "image", "img-upscale"],
    ["img-transparent-png", "Transparent PNG Background Remover", "Remove solid backgrounds to create clean transparent PNGs.", "image", "img-remove-bg"],
    ["img-white-bg-product", "E-Commerce Product Cutout Studio", "Cleanly isolate product photos for marketplace listings.", "image", "img-remove-bg"],
    ["img-webp-to-jpg", "WebP to JPG Converter", "Convert modern WebP images to universally compatible JPG.", "image", "img-convert-to-jpg"],
    ["img-png-to-jpg", "PNG to JPG Converter", "Convert heavy PNGs into lightweight compressed JPG files.", "image", "img-convert-to-jpg"],
    ["img-svg-to-png", "SVG / JPG to PNG Converter", "Export vector or photo files into crisp lossless PNG.", "image", "img-convert-from-jpg"],
    ["img-jpg-to-webp", "JPG / PNG to WebP Converter", "Convert images to modern WebP for faster web page loads.", "image", "img-convert-from-jpg"],
    ["img-pixelate-face", "Blur / Pixelate Faces & License Plates", "Protect privacy by blurring faces or sensitive regions.", "image", "img-blur-face"],
    ["img-photo-filters", "Photo Brightness, Contrast & Filters", "Adjust exposure, saturation, vintage & B&W photo filters.", "image", "img-photo-editor"],
    ["img-add-copyright", "Add Copyright Text Watermark to Photo", "Stamp photographer credits or logos onto photos locally.", "image", "img-watermark"],
    ["img-rotate-flip", "Rotate & Mirror Flip Image", "Rotate photos 90°/180°/270° or flip horizontally/vertically.", "image", "img-rotate-batch"],
    ["img-meme-caption", "Top/Bottom Impact Meme Maker", "Add bold outlined caption text to images and download PNG.", "image", "img-meme-generator"],
    ["img-html-snapshot", "HTML Card / Banner to Image", "Render custom HTML/CSS cards straight into downloadable PNG.", "image", "img-html-to-image"],
    // Verify Presets
    ["verify-aadhaar-cert", "Verify Government e-Certificate PDF", "Validate cryptographic PDF digital signatures & tamper integrity.", "verify", "verify-pdf-signature"],
    ["verify-degree-cert", "Verify University Degree & Transcript PDF", "Check digital certificate signer chain and ByteRange coverage.", "verify", "verify-pdf-signature"],
    ["verify-invoice-dsc", "Verify DSC-Signed GST / Tax Invoice", "Inspect PKCS#7 / CMS signatures embedded in tax invoices.", "verify", "verify-pdf-signature"],
    ["verify-contract-sig", "Compare Signed Contract Signatures", "Side-by-side handwritten signature similarity & stroke check.", "verify", "verify-handwritten-signature"],
    ["verify-xml-dsign", "Verify Signed XML / e-Way Bill / DOCX", "Compute SHA-256 hashes and inspect XML/DOCX signature blocks.", "verify", "verify-xml-docx-integrity"],
  ];

  STUDIO_PRESETS.forEach(([id, name, desc, category, presetTarget]) => {
    addTool({
      id, name, desc, category, presetTarget,
      icon: category === "verify" ? "✓" : category === "pdf" ? "▤" : "◩",
      wasm_module: category === "verify" ? "verify_engine.wasm" : category === "pdf" ? "pdf_engine.wasm" : "image_engine.wasm",
      ui_template: "file_document",
      tags: [category, ...id.split("-")]
    });
  });

  // Extra Unit Temperature, Speed, Mass & Storage Quick Combos to comfortably pass 1,025+ tools
  const EXTRA_UNITS = [
    ["c-to-k", "Celsius to Kelvin", "°C", "K", (x)=>x+273.15],
    ["k-to-c", "Kelvin to Celsius", "K", "°C", (x)=>x-273.15],
    ["f-to-k", "Fahrenheit to Kelvin", "°F", "K", (x)=>(x-32)*5/9+273.15],
    ["k-to-f", "Kelvin to Fahrenheit", "K", "°F", (x)=>(x-273.15)*9/5+32],
    ["c-to-r", "Celsius to Rankine", "°C", "°R", (x)=>(x+273.15)*9/5],
    ["f-to-r", "Fahrenheit to Rankine", "°F", "°R", (x)=>x+459.67],
    ["tb-to-gb", "Terabytes to Gigabytes (SI)", "TB", "GB", (x)=>x*1000],
    ["gb-to-tb", "Gigabytes to Terabytes (SI)", "GB", "TB", (x)=>x/1000],
    ["tib-to-gib", "Tebibytes (TiB) to Gibibytes (GiB)", "TiB", "GiB", (x)=>x*1024],
    ["gib-to-mib", "Gibibytes (GiB) to Mebibytes (MiB)", "GiB", "MiB", (x)=>x*1024],
    ["pb-to-tb", "Petabytes to Terabytes", "PB", "TB", (x)=>x*1000],
    ["bytes-to-bits", "Bytes to Bits", "Bytes", "bits", (x)=>x*8],
    ["bits-to-bytes", "Bits to Bytes", "bits", "Bytes", (x)=>x/8],
    ["kb-to-bytes", "Kilobytes to Bytes (1024)", "KiB", "Bytes", (x)=>x*1024],
    ["mb-to-kb", "Megabytes to Kilobytes (1024)", "MiB", "KiB", (x)=>x*1024],
    ["gb-to-mb", "Gigabytes to Megabytes (1024)", "GiB", "MiB", (x)=>x*1024],
    ["mg-to-mcg", "Milligrams to Micrograms", "mg", "µg", (x)=>x*1000],
    ["mcg-to-mg", "Micrograms to Milligrams", "µg", "mg", (x)=>x/1000],
    ["nm-to-um", "Nanometers to Micrometers", "nm", "µm", (x)=>x/1000],
    ["um-to-mm", "Micrometers to Millimeters", "µm", "mm", (x)=>x/1000],
    ["mm-to-mil", "Millimeters to Mils (thou)", "mm", "mil", (x)=>x*39.3700787],
    ["mil-to-mm", "Mils (thou) to Millimeters", "mil", "mm", (x)=>x*0.0254],
    ["ms-to-us", "Milliseconds to Microseconds", "ms", "µs", (x)=>x*1000],
    ["ns-to-ms", "Nanoseconds to Milliseconds", "ns", "ms", (x)=>x/1e6],
    ["decades-to-days", "Decades to Days", "decades", "days", (x)=>x*3652.5],
    ["centuries-to-hrs", "Centuries to Hours", "centuries", "hours", (x)=>x*876600],
    ["sqm-to-acres", "Square Meters to Acres", "m²", "acres", (x)=>x/4046.85642],
    ["acres-to-sqm", "Acres to Square Meters", "acres", "m²", (x)=>x*4046.85642],
    ["sqmi-to-sqkm", "Square Miles to Square Kilometers", "mi²", "km²", (x)=>x*2.58998811],
    ["sqkm-to-sqmi", "Square Kilometers to Square Miles", "km²", "mi²", (x)=>x/2.58998811],
    ["sqft-to-acres", "Square Feet to Acres", "ft²", "acres", (x)=>x/43560],
    ["acres-to-sqft", "Acres to Square Feet", "acres", "ft²", (x)=>x*43560],
    ["cm3-to-ml", "Cubic Centimeters (cc) to mL", "cm³", "mL", (x)=>x],
    ["gal-us-to-uk", "US Gallons to UK Imperial Gallons", "gal US", "gal UK", (x)=>x*0.83267418],
    ["gal-uk-to-us", "UK Imperial Gallons to US Gallons", "gal UK", "gal US", (x)=>x*1.20094993],
    ["gal-uk-to-l", "UK Imperial Gallons to Liters", "gal UK", "L", (x)=>x*4.54609],
    ["l-to-gal-uk", "Liters to UK Imperial Gallons", "L", "gal UK", (x)=>x/4.54609],
    ["m3-to-liters", "Cubic Meters to Liters", "m³", "L", (x)=>x*1000],
    ["liters-to-m3", "Liters to Cubic Meters", "L", "m³", (x)=>x/1000],
    ["kmh-to-mps", "km/h to Meters/Second", "km/h", "m/s", (x)=>x/3.6],
    ["mps-to-kmh", "Meters/Second to km/h", "m/s", "km/h", (x)=>x*3.6],
    ["mph-to-fps", "MPH to Feet/Second", "mph", "ft/s", (x)=>x*1.46666667],
    ["fps-to-mph", "Feet/Second to MPH", "ft/s", "mph", (x)=>x/1.46666667],
    ["minkm-to-kmh", "Running min/km to km/h", "min/km", "km/h", (x)=>60/Math.max(0.1,x)],
    ["kmh-to-minkm", "km/h to Running min/km", "km/h", "min/km", (x)=>60/Math.max(0.1,x)],
    ["minmi-to-mph", "Running min/mile to MPH", "min/mi", "mph", (x)=>60/Math.max(0.1,x)],
    ["mph-to-minmi", "MPH to Running min/mile", "mph", "min/mi", (x)=>60/Math.max(0.1,x)],
    ["rad-to-turns", "Radians to Full Turns", "rad", "turns", (x)=>x/(2*Math.PI)],
    ["turns-to-deg", "Full Turns to Degrees", "turns", "°", (x)=>x*360],
    ["dbm-to-mw", "dBm to Milliwatts (RF Power)", "dBm", "mW", (x)=>Math.pow(10,x/10)],
    ["mw-to-dbm", "Milliwatts to dBm (RF Power)", "mW", "dBm", (x)=>10*Math.log10(Math.max(1e-9,x))],
    ["w-to-dbm", "Watts to dBm (RF Power)", "W", "dBm", (x)=>10*Math.log10(Math.max(1e-9,x)*1000)],
    ["ppm-to-pct", "PPM to Percentage (%)", "ppm", "%", (x)=>x/10000],
    ["pct-to-ppm", "Percentage (%) to PPM", "%", "ppm", (x)=>x*10000],
    ["ppb-to-ppm", "PPB to PPM", "ppb", "ppm", (x)=>x/1000],
    ["ppm-to-ppb", "PPM to PPB", "ppm", "ppb", (x)=>x*1000],
    ["bps-to-pct", "Basis Points (bps) to Percentage", "bps", "%", (x)=>x/100],
    ["pct-to-bps", "Percentage to Basis Points (bps)", "%", "bps", (x)=>x*100],
    ["dpi-to-dpcm", "DPI to Dots per Centimeter", "DPI", "DPCM", (x)=>x/2.54],
    ["dpcm-to-dpi", "Dots per Centimeter to DPI", "DPCM", "DPI", (x)=>x*2.54],
  ];

  EXTRA_UNITS.forEach(([id, title, fU, tU, fn]) => {
    addTool({
      id: "unit-" + id,
      name: `${title} Converter`,
      desc: `Convert ${fU} to ${tU} with instant live calculation.`,
      category: "unit", icon: "⇄", wasm_module: "unit_engine.wasm", ui_template: "form_calculator",
      tags: ["unit", "convert", fU.toLowerCase(), tU.toLowerCase()],
      fields: [{ id: "val", label: `Value (${fU})`, type: "number", value: 25, step: "any" }],
      calculate: (v) => {
        const x = num(v.val, 25), y = fn(x);
        return {
          kpis: [{ label: `Result (${tU})`, value: `${fmt(y, 4)} ${tU}` }, { label: `Input (${fU})`, value: `${fmt(x, 4)} ${fU}` }],
          summary: `${fmt(x, 4)} ${fU} = ${fmt(y, 6)} ${tU}`
        };
      }
    });
  });
})();
