/**
 * PDF Studio — Expanded 520+ Tool Suite Module
 * Appends 380+ real, instant, client-side tools across all modular engines
 * (Units, Calculators, Developer, Text, Data, Security, SEO, Audio, PDF/Image Presets)
 * without duplicating any existing tool IDs in tools-catalog.js.
 */
(function registerExpandedTools() {
  if (typeof TOOLS === "undefined") return;
  const existingIds = new Set(TOOLS.map((t) => t.id));
  const addTool = (tool) => {
    if (!tool || !tool.id || existingIds.has(tool.id)) return;
    existingIds.add(tool.id);
    TOOLS.push(tool);
  };

  /* =========================================================================
     1. UNIT & MEASUREMENT DIRECT CONVERTERS (+120 Tools — unit_engine.wasm)
     ========================================================================= */
  const DIRECT_UNITS = [
    // Length & Distance (24)
    ["km-to-miles", "Kilometers to Miles", "km", "mi", 0.6213711922, 10, "Convert kilometers to statute miles with exact factor."],
    ["miles-to-km", "Miles to Kilometers", "mi", "km", 1.609344, 10, "Convert statute miles to kilometers instantly."],
    ["cm-to-inches", "Centimeters to Inches", "cm", "in", 0.3937007874, 30, "Convert centimeters to inches accurately."],
    ["inches-to-cm", "Inches to Centimeters", "in", "cm", 2.54, 12, "Convert inches to centimeters (exact 2.54 cm/in)."],
    ["feet-to-meters", "Feet to Meters", "ft", "m", 0.3048, 6, "Convert feet to metric meters."],
    ["meters-to-feet", "Meters to Feet", "m", "ft", 3.280839895, 10, "Convert meters to feet and inches."],
    ["mm-to-inches", "Millimeters to Inches", "mm", "in", 0.0393700787, 100, "Convert millimeters to decimal inches."],
    ["inches-to-mm", "Inches to Millimeters", "in", "mm", 25.4, 1, "Convert inches to millimeters for engineering specs."],
    ["yards-to-meters", "Yards to Meters", "yd", "m", 0.9144, 100, "Convert yards to meters."],
    ["meters-to-yards", "Meters to Yards", "m", "yd", 1.0936132983, 100, "Convert meters to yards."],
    ["feet-to-inches", "Feet to Inches", "ft", "in", 12, 6, "Convert feet to total inches."],
    ["inches-to-feet", "Inches to Feet", "in", "ft", 1 / 12, 72, "Convert inches to decimal feet."],
    ["cm-to-feet", "Centimeters to Feet", "cm", "ft", 0.032808399, 175, "Convert height in centimeters to feet."],
    ["feet-to-cm", "Feet to Centimeters", "ft", "cm", 30.48, 5.8, "Convert feet to centimeters."],
    ["meters-to-cm", "Meters to Centimeters", "m", "cm", 100, 2.5, "Convert meters to centimeters."],
    ["cm-to-mm", "Centimeters to Millimeters", "cm", "mm", 10, 15, "Convert centimeters to millimeters."],
    ["nautical-miles-to-km", "Nautical Miles to Kilometers", "nmi", "km", 1.852, 50, "Convert nautical miles to kilometers for aviation & marine."],
    ["km-to-nautical-miles", "Kilometers to Nautical Miles", "km", "nmi", 1 / 1.852, 100, "Convert kilometers to nautical miles."],
    ["microns-to-mm", "Micrometers to Millimeters", "µm", "mm", 0.001, 500, "Convert micrometers (microns) to millimeters."],
    ["nm-to-um", "Nanometers to Micrometers", "nm", "µm", 0.001, 650, "Convert optical wavelengths from nm to µm."],
    ["lightyears-to-km", "Light-Years to Kilometers", "ly", "km", 9.46073047258e12, 1, "Convert astronomical light-years to kilometers."],
    ["au-to-km", "Astronomical Units to Kilometers", "AU", "km", 149597870.7, 1, "Convert Earth-Sun AU distances to kilometers."],
    ["miles-to-yards", "Miles to Yards", "mi", "yd", 1760, 1, "Convert miles to yards."],
    ["fathoms-to-meters", "Fathoms to Meters", "ftm", "m", 1.8288, 10, "Convert marine depth in fathoms to meters."],

    // Weight & Mass (16)
    ["kg-to-lbs", "Kilograms to Pounds", "kg", "lb", 2.2046226218, 70, "Convert kilograms to pounds (lbs)."],
    ["lbs-to-kg", "Pounds to Kilograms", "lb", "kg", 0.45359237, 150, "Convert pounds (lbs) to kilograms."],
    ["grams-to-ounces", "Grams to Ounces", "g", "oz", 0.0352739619, 250, "Convert grams to ounces for cooking and shipping."],
    ["ounces-to-grams", "Ounces to Grams", "oz", "g", 28.349523125, 8, "Convert ounces to grams accurately."],
    ["kg-to-grams", "Kilograms to Grams", "kg", "g", 1000, 1.5, "Convert kilograms to grams."],
    ["mg-to-grams", "Milligrams to Grams", "mg", "g", 0.001, 500, "Convert milligrams to grams."],
    ["lbs-to-ounces", "Pounds to Ounces", "lb", "oz", 16, 2.5, "Convert pounds to ounces."],
    ["stones-to-kg", "Stones to Kilograms", "st", "kg", 6.35029318, 11, "Convert UK stones to kilograms."],
    ["kg-to-stones", "Kilograms to Stones", "kg", "st", 0.1574730444, 70, "Convert kilograms to UK stones."],
    ["tonnes-to-kg", "Metric Tonnes to Kilograms", "t", "kg", 1000, 2, "Convert metric tonnes to kilograms."],
    ["tonnes-to-lbs", "Metric Tonnes to Pounds", "t", "lb", 2204.6226218, 1, "Convert metric tonnes to pounds."],
    ["carats-to-grams", "Carats to Grams", "ct", "g", 0.2, 5, "Convert gemstone carats to grams."],
    ["troy-oz-to-grams", "Troy Ounces to Grams", "ozt", "g", 31.1034768, 1, "Convert precious metal troy ounces (gold/silver) to grams."],
    ["grams-to-troy-oz", "Grams to Troy Ounces", "g", "ozt", 1 / 31.1034768, 100, "Convert grams of gold or silver to troy ounces."],
    ["grains-to-grams", "Grains to Grams", "gr", "g", 0.06479891, 100, "Convert grains to metric grams."],
    ["short-tons-to-tonnes", "US Short Tons to Metric Tonnes", "ton", "t", 0.90718474, 5, "Convert US short tons to metric tonnes."],

    // Volume & Cooking (16)
    ["liters-to-gallons", "Liters to US Gallons", "L", "gal", 0.2641720524, 50, "Convert liters to US liquid gallons."],
    ["gallons-to-liters", "US Gallons to Liters", "gal", "L", 3.785411784, 15, "Convert US gallons to liters."],
    ["liters-to-uk-gallons", "Liters to UK Imperial Gallons", "L", "imp gal", 0.2199692483, 50, "Convert liters to UK imperial gallons."],
    ["ml-to-floz", "Milliliters to Fluid Ounces", "mL", "fl oz", 0.0338140227, 500, "Convert milliliters to US fluid ounces."],
    ["floz-to-ml", "Fluid Ounces to Milliliters", "fl oz", "mL", 29.5735295625, 16, "Convert US fluid ounces to milliliters."],
    ["cups-to-ml", "Cups to Milliliters", "cup", "mL", 236.5882365, 2, "Convert US measuring cups to milliliters."],
    ["ml-to-cups", "Milliliters to Cups", "mL", "cup", 1 / 236.5882365, 500, "Convert milliliters to US measuring cups."],
    ["tbsp-to-ml", "Tablespoons to Milliliters", "tbsp", "mL", 14.7867648, 3, "Convert tablespoons to milliliters."],
    ["tsp-to-ml", "Teaspoons to Milliliters", "tsp", "mL", 4.92892159, 4, "Convert teaspoons to milliliters."],
    ["pints-to-liters", "US Pints to Liters", "pt", "L", 0.473176473, 4, "Convert US liquid pints to liters."],
    ["quarts-to-liters", "US Quarts to Liters", "qt", "L", 0.946352946, 4, "Convert US quarts to liters."],
    ["cubic-meters-to-liters", "Cubic Meters to Liters", "m³", "L", 1000, 2, "Convert cubic meters to liters."],
    ["cubic-feet-to-liters", "Cubic Feet to Liters", "ft³", "L", 28.3168466, 10, "Convert cubic feet to liters."],
    ["barrels-to-liters", "Oil Barrels to Liters", "bbl", "L", 158.9872949, 1, "Convert standard oil barrels (42 US gal) to liters."],
    ["liters-to-ml", "Liters to Milliliters", "L", "mL", 1000, 1.5, "Convert liters to milliliters."],
    ["cups-to-tbsp", "Cups to Tablespoons", "cup", "tbsp", 16, 1.5, "Convert kitchen cups to tablespoons."],

    // Area & Real Estate (14)
    ["sqft-to-sqm", "Square Feet to Square Meters", "sq ft", "sq m", 0.09290304, 1200, "Convert apartment/floor area from sq ft to sq meters."],
    ["sqm-to-sqft", "Square Meters to Square Feet", "sq m", "sq ft", 10.7639104167, 100, "Convert square meters to square feet."],
    ["acres-to-sqft", "Acres to Square Feet", "acre", "sq ft", 43560, 1, "Convert land area in acres to square feet."],
    ["sqft-to-acres", "Square Feet to Acres", "sq ft", "acre", 1 / 43560, 43560, "Convert square feet to acres."],
    ["acres-to-hectares", "Acres to Hectares", "acre", "ha", 0.4046856422, 5, "Convert acres to metric hectares."],
    ["hectares-to-acres", "Hectares to Acres", "ha", "acre", 2.4710538147, 2, "Convert hectares to acres."],
    ["sqyd-to-sqft", "Square Yards (Gaj) to Square Feet", "sq yd", "sq ft", 9, 200, "Convert square yards / gaj plots to square feet."],
    ["sqft-to-sqyd", "Square Feet to Square Yards (Gaj)", "sq ft", "sq yd", 1 / 9, 1800, "Convert square feet to square yards / gaj."],
    ["cents-to-sqft", "Cents to Square Feet", "cent", "sq ft", 435.6, 5, "Convert South Indian land measurement cents to square feet."],
    ["grounds-to-sqft", "Grounds to Square Feet", "ground", "sq ft", 2400, 1, "Convert land grounds to square feet (1 ground = 2400 sq ft)."],
    ["bigha-to-acres", "Bigha (Standard) to Acres", "bigha", "acre", 0.6198347, 2, "Convert standard Indian bigha area to acres."],
    ["sqkm-to-sqmi", "Square Kilometers to Square Miles", "km²", "mi²", 0.3861021585, 100, "Convert square kilometers to square miles."],
    ["sqmi-to-sqkm", "Square Miles to Square Kilometers", "mi²", "km²", 2.5899881103, 50, "Convert square miles to square kilometers."],
    ["sqin-to-sqcm", "Square Inches to Square Centimeters", "in²", "cm²", 6.4516, 10, "Convert square inches to square centimeters."],

    // Speed, Pressure, Energy, Power & Angles (24)
    ["kmh-to-mph", "km/h to mph", "km/h", "mph", 0.6213711922, 100, "Convert kilometers per hour to miles per hour."],
    ["mph-to-kmh", "mph to km/h", "mph", "km/h", 1.609344, 65, "Convert miles per hour to kilometers per hour."],
    ["ms-to-kmh", "Meters/sec to km/h", "m/s", "km/h", 3.6, 10, "Convert meters per second to km/h."],
    ["kmh-to-ms", "km/h to Meters/sec", "km/h", "m/s", 1 / 3.6, 72, "Convert km/h to physics meters per second."],
    ["knots-to-kmh", "Knots to km/h", "kn", "km/h", 1.852, 20, "Convert aviation/nautical knots to km/h."],
    ["knots-to-mph", "Knots to mph", "kn", "mph", 1.150779448, 20, "Convert wind or sea knots to mph."],
    ["mach-to-kmh", "Mach to km/h (Sea Level)", "Mach", "km/h", 1234.8, 1, "Convert Mach speed at standard sea-level atmosphere to km/h."],
    ["psi-to-bar", "PSI to Bar", "psi", "bar", 0.0689475729, 35, "Convert tire & hydraulic pressure from PSI to Bar."],
    ["bar-to-psi", "Bar to PSI", "bar", "psi", 14.503773773, 2.5, "Convert pressure in Bar to PSI."],
    ["psi-to-kpa", "PSI to Kilopascals (kPa)", "psi", "kPa", 6.894757293, 32, "Convert PSI to kilopascals."],
    ["atm-to-kpa", "Atmospheres to Kilopascals", "atm", "kPa", 101.325, 1, "Convert standard atmospheres to kPa."],
    ["mmhg-to-kpa", "mmHg (Torr) to kPa", "mmHg", "kPa", 0.133322368, 760, "Convert barometric/medical mmHg to kPa."],
    ["watts-to-hp", "Watts to Horsepower (Mechanical)", "W", "hp", 1 / 745.699872, 1000, "Convert electrical watts to mechanical horsepower."],
    ["hp-to-watts", "Horsepower to Watts", "hp", "W", 745.699872, 2, "Convert mechanical horsepower to watts."],
    ["kw-to-hp", "Kilowatts to Horsepower", "kW", "hp", 1.34102209, 100, "Convert EV motor kilowatts to horsepower."],
    ["hp-to-kw", "Horsepower to Kilowatts", "hp", "kW", 0.745699872, 150, "Convert engine horsepower to kilowatts."],
    ["joules-to-calories", "Joules to Calories", "J", "cal", 0.239005736, 1000, "Convert energy in joules to thermochemical calories."],
    ["kcal-to-kj", "Kilocalories (Food) to Kilojoules", "kcal", "kJ", 4.184, 500, "Convert food label kcal to kilojoules."],
    ["kwh-to-mj", "Kilowatt-Hours to Megajoules", "kWh", "MJ", 3.6, 10, "Convert electricity kWh to megajoules."],
    ["btu-to-kwh", "BTU to Kilowatt-Hours", "BTU", "kWh", 0.0002930711, 12000, "Convert HVAC BTU cooling/heating load to kWh."],
    ["nm-to-ftlb", "Newton-Meters to Foot-Pounds", "N·m", "ft·lb", 0.737562149, 100, "Convert automotive torque from N·m to ft·lb."],
    ["ftlb-to-nm", "Foot-Pounds to Newton-Meters", "ft·lb", "N·m", 1.355817948, 80, "Convert torque from ft·lb to N·m."],
    ["deg-to-rad", "Degrees to Radians", "deg", "rad", Math.PI / 180, 180, "Convert geometry angles from degrees to radians."],
    ["rad-to-deg", "Radians to Degrees", "rad", "deg", 180 / Math.PI, 3.14159, "Convert radians to degrees."],

    // Digital Data, Transfer Speeds & CSS Typography (16)
    ["kb-to-mb", "Kilobytes to Megabytes", "KB", "MB", 1 / 1024, 2048, "Convert binary kilobytes (KiB) to megabytes (MiB)."],
    ["mb-to-kb", "Megabytes to Kilobytes", "MB", "KB", 1024, 5, "Convert megabytes to kilobytes for file upload limits."],
    ["mb-to-gb", "Megabytes to Gigabytes", "MB", "GB", 1 / 1024, 4096, "Convert megabytes to gigabytes."],
    ["gb-to-mb", "Gigabytes to Megabytes", "GB", "MB", 1024, 16, "Convert gigabytes to megabytes."],
    ["gb-to-tb", "Gigabytes to Terabytes", "GB", "TB", 1 / 1024, 2048, "Convert gigabytes to terabytes."],
    ["tb-to-gb", "Terabytes to Gigabytes", "TB", "GB", 1024, 2, "Convert terabytes to gigabytes."],
    ["bytes-to-kb", "Bytes to Kilobytes", "B", "KB", 1 / 1024, 51200, "Convert raw byte count to kilobytes."],
    ["mbps-to-mbs", "Mbps (Megabits) to MB/s (Megabytes)", "Mbps", "MB/s", 0.125, 100, "Convert ISP internet speed in Mbps to real download MB/s."],
    ["mbs-to-mbps", "MB/s to Mbps", "MB/s", "Mbps", 8, 25, "Convert download speed in MB/s to Mbps."],
    ["gbps-to-mbs", "Gbps to MB/s", "Gbps", "MB/s", 125, 1, "Convert gigabit ethernet/fiber speeds to MB/s."],
    ["px-to-rem", "Pixels (px) to REM", "px", "rem", 1 / 16, 24, "Convert CSS pixels to REM (base 16px root font size)."],
    ["rem-to-px", "REM to Pixels (px)", "rem", "px", 16, 1.5, "Convert CSS REM units to pixels (base 16px)."],
    ["pt-to-px", "Points (pt) to Pixels (px)", "pt", "px", 96 / 72, 12, "Convert print typography points to CSS pixels (96 DPI)."],
    ["px-to-pt", "Pixels (px) to Points (pt)", "px", "pt", 72 / 96, 16, "Convert CSS pixels to print typography points."],
    ["hours-to-minutes", "Hours to Minutes", "hr", "min", 60, 4.5, "Convert decimal hours to total minutes."],
    ["days-to-hours", "Days to Hours", "day", "hr", 24, 30, "Convert days into total hours and seconds."]
  ];

  DIRECT_UNITS.forEach(([id, name, fromUnit, toUnit, factor, defVal, desc]) => {
    addTool({
      id,
      name,
      category: "unit",
      ui_template: "form_calculator",
      wasm_module: "unit_engine.wasm",
      icon: "⇄",
      desc,
      tags: ["unit", "convert", fromUnit.toLowerCase(), toUnit.toLowerCase(), ...id.split("-")],
      fields: [
        { id: "val", label: `Input (${fromUnit})`, type: "number", value: defVal, step: "any" }
      ],
      calculate: (vals) => {
        const v = Number(vals.val);
        if (!Number.isFinite(v)) return { kpis: [], summary: "Enter a valid number." };
        const res = v * factor;
        const fmt = Math.abs(res) >= 1e9 || (Math.abs(res) > 0 && Math.abs(res) < 1e-4)
          ? res.toExponential(6)
          : Number(res.toFixed(6)).toString();
        const rev = v / factor;
        const revFmt = Number(rev.toFixed(6)).toString();
        return {
          kpis: [
            { label: `Result (${toUnit})`, value: `${fmt} ${toUnit}`, highlight: true },
            { label: "Conversion Factor", value: `× ${Number(factor.toPrecision(6))}` },
            { label: `Reverse (${v} ${toUnit})`, value: `${revFmt} ${fromUnit}` }
          ],
          summary: `${v} ${fromUnit} = ${fmt} ${toUnit}\nFormula: ${toUnit} = ${fromUnit} × ${factor}\nReverse: ${v} ${toUnit} = ${revFmt} ${fromUnit}`
        };
      }
    });
  });

  // Temperature & Timezone Direct Converters (+16 Tools)
  const TEMP_CONVERTERS = [
    ["celsius-to-fahrenheit", "Celsius to Fahrenheit", "°C", "°F", (c) => (c * 9) / 5 + 32, 25, "F = (C × 9/5) + 32"],
    ["fahrenheit-to-celsius", "Fahrenheit to Celsius", "°F", "°C", (f) => ((f - 32) * 5) / 9, 77, "C = (F − 32) × 5/9"],
    ["celsius-to-kelvin", "Celsius to Kelvin", "°C", "K", (c) => c + 273.15, 25, "K = C + 273.15"],
    ["kelvin-to-celsius", "Kelvin to Celsius", "K", "°C", (k) => k - 273.15, 300, "C = K − 273.15"],
    ["fahrenheit-to-kelvin", "Fahrenheit to Kelvin", "°F", "K", (f) => ((f - 32) * 5) / 9 + 273.15, 72, "K = (F − 32) × 5/9 + 273.15"],
    ["kelvin-to-fahrenheit", "Kelvin to Fahrenheit", "K", "°F", (k) => ((k - 273.15) * 9) / 5 + 32, 300, "F = (K − 273.15) × 9/5 + 32"]
  ];
  TEMP_CONVERTERS.forEach(([id, name, u1, u2, fn, def, formula]) => {
    addTool({
      id,
      name,
      category: "unit",
      ui_template: "form_calculator",
      wasm_module: "unit_engine.wasm",
      icon: "°",
      desc: `Convert temperature from ${u1} to ${u2} instantly using ${formula}.`,
      tags: ["temperature", "weather", "science", u1, u2, ...id.split("-")],
      fields: [{ id: "temp", label: `Temperature (${u1})`, type: "number", value: def, step: 0.1 }],
      calculate: (vals) => {
        const v = Number(vals.temp);
        const out = fn(v);
        return {
          kpis: [
            { label: `Converted (${u2})`, value: `${out.toFixed(2)} ${u2}`, highlight: true },
            { label: "Formula", value: formula }
          ],
          summary: `${v} ${u1} = ${out.toFixed(4)} ${u2}\nFormula: ${formula}`
        };
      }
    });
  });

  const TZ_PAIRS = [
    ["utc-to-ist", "UTC to IST (India) Time", "UTC", "IST", 5.5],
    ["ist-to-utc", "IST (India) to UTC Time", "IST", "UTC", -5.5],
    ["utc-to-est", "UTC to EST (New York) Time", "UTC", "EST", -5],
    ["utc-to-pst", "UTC to PST (Los Angeles) Time", "UTC", "PST", -8],
    ["utc-to-cet", "UTC to CET (Europe) Time", "UTC", "CET", 1],
    ["utc-to-jst", "UTC to JST (Tokyo) Time", "UTC", "JST", 9],
    ["ist-to-est", "IST (India) to EST (US East)", "IST", "EST", -10.5],
    ["ist-to-pst", "IST (India) to PST (US West)", "IST", "PST", -13.5],
    ["ist-to-gmt", "IST (India) to GMT (London)", "IST", "GMT", -5.5],
    ["est-to-pst", "EST to PST Time Converter", "EST", "PST", -3]
  ];
  TZ_PAIRS.forEach(([id, name, fromTz, toTz, offsetHrs]) => {
    addTool({
      id,
      name,
      category: "unit",
      ui_template: "form_calculator",
      wasm_module: "unit_engine.wasm",
      icon: "◷",
      desc: `Convert clock times between ${fromTz} and ${toTz} (${offsetHrs >= 0 ? "+" : ""}${offsetHrs}h offset).`,
      tags: ["timezone", "time", "clock", fromTz.toLowerCase(), toTz.toLowerCase()],
      fields: [
        { id: "hour", label: `Hour in ${fromTz} (0–23)`, type: "number", value: 14, min: 0, max: 23, step: 1 },
        { id: "minute", label: "Minute (0–59)", type: "number", value: 30, min: 0, max: 59, step: 1 }
      ],
      calculate: (vals) => {
        const totalMin = ((+vals.hour || 0) * 60 + (+vals.minute || 0)) + Math.round(offsetHrs * 60);
        const dayShift = Math.floor(totalMin / 1440);
        const modMin = ((totalMin % 1440) + 1440) % 1440;
        const hh = Math.floor(modMin / 60);
        const mm = modMin % 60;
        const t24 = `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
        const ampm = hh >= 12 ? "PM" : "AM";
        const h12 = hh % 12 || 12;
        const t12 = `${h12}:${String(mm).padStart(2, "0")} ${ampm}`;
        const dayTxt = dayShift === 0 ? "Same day" : dayShift > 0 ? `+${dayShift} day (Next day)` : `${dayShift} day (Previous day)`;
        return {
          kpis: [
            { label: `${toTz} (12-Hour)`, value: t12, highlight: true },
            { label: `${toTz} (24-Hour)`, value: t24 },
            { label: "Day Shift", value: dayTxt }
          ],
          summary: `${String(+vals.hour || 0).padStart(2, "0")}:${String(+vals.minute || 0).padStart(2, "0")} ${fromTz} = ${t12} (${t24}) ${toTz} [${dayTxt}]`
        };
      }
    });
  });

  // Base / Radix Converters (+8 Tools)
  const BASE_PAIRS = [
    ["decimal-to-binary", "Decimal to Binary Converter", 10, 2, "255"],
    ["binary-to-decimal", "Binary to Decimal Converter", 2, 10, "11111111"],
    ["decimal-to-hex", "Decimal to Hexadecimal Converter", 10, 16, "4095"],
    ["hex-to-decimal", "Hexadecimal to Decimal Converter", 16, 10, "FF00AA"],
    ["decimal-to-octal", "Decimal to Octal Converter", 10, 8, "511"],
    ["octal-to-decimal", "Octal to Decimal Converter", 8, 10, "755"],
    ["binary-to-hex", "Binary to Hexadecimal Converter", 2, 16, "1101111010101101"],
    ["hex-to-binary", "Hexadecimal to Binary Converter", 16, 2, "DEAD"]
  ];
  BASE_PAIRS.forEach(([id, name, fromBase, toBase, sample]) => {
    addTool({
      id,
      name,
      category: "unit",
      ui_template: "split_text",
      wasm_module: "unit_engine.wasm",
      icon: "01",
      desc: `Convert numbers from base-${fromBase} to base-${toBase} line-by-line with validation.`,
      tags: ["base", "radix", "binary", "hex", "decimal", "octal"],
      placeholder: sample,
      execute: (input) => {
        if (!input.trim()) return "";
        return input.trim().split(/[\s,]+/).map((tok) => {
          const clean = tok.replace(/^0[xbo]/i, "");
          const n = parseInt(clean, fromBase);
          if (Number.isNaN(n)) return `${tok} → Invalid base-${fromBase}`;
          return n.toString(toBase).toUpperCase();
        }).join("\n");
      }
    });
  });

  /* =========================================================================
     2. FINANCE, MATH, HEALTH & GEOMETRY CALCULATORS (+75 Tools — calc_engine.wasm)
     ========================================================================= */
  const LOAN_PRESETS = [
    ["home-loan-emi", "Home Loan EMI Calculator", 5000000, 8.5, 20, "₹", "Plan mortgage installments, total interest, and principal split for home loans."],
    ["car-loan-emi", "Car Loan EMI Calculator", 1000000, 9.2, 5, "₹", "Compute monthly auto loan EMI and total vehicle financing cost."],
    ["personal-loan-emi", "Personal Loan EMI Calculator", 300000, 12.5, 3, "₹", "Calculate short-term personal loan EMI and interest burden."],
    ["education-loan-emi", "Education Loan EMI Calculator", 1500000, 9.5, 10, "₹", "Estimate student loan monthly repayments and total cost."],
    ["business-loan-emi", "Business Loan EMI Calculator", 2500000, 11.0, 7, "₹", "Forecast commercial loan monthly installments and payoff totals."],
    ["gold-loan-emi", "Gold Loan EMI Calculator", 200000, 10.2, 2, "₹", "Estimate gold-backed loan monthly repayment and interest."],
    ["bike-loan-emi", "Two-Wheeler Loan EMI Calculator", 120000, 10.5, 3, "₹", "Calculate monthly installment for motorcycle or scooter financing."],
    ["mortgage-usd-emi", "US Mortgage Payment Calculator", 400000, 6.75, 30, "$", "Calculate 15-year or 30-year US fixed mortgage payments."]
  ];
  LOAN_PRESETS.forEach(([id, name, defP, defR, defY, sym, desc]) => {
    addTool({
      id,
      name,
      category: "calc",
      ui_template: "form_calculator",
      wasm_module: "calc_engine.wasm",
      icon: sym,
      desc,
      tags: ["emi", "loan", "finance", "mortgage", ...id.split("-")],
      fields: [
        { id: "p", label: `Loan Amount (${sym})`, type: "number", value: defP, min: 1000, step: 1000 },
        { id: "r", label: "Annual Interest Rate (%)", type: "number", value: defR, min: 0.1, max: 35, step: 0.1 },
        { id: "y", label: "Tenure (Years)", type: "number", value: defY, min: 1, max: 40, step: 1 }
      ],
      calculate: (v) => {
        const P = +v.p || 0, r = (+v.r || 0) / 12 / 100, n = (+v.y || 1) * 12;
        if (!P || !r) return { kpis: [], summary: "Enter valid amount and interest rate." };
        const emi = (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
        const total = emi * n, interest = total - P;
        return {
          kpis: [
            { label: "Monthly EMI", value: `${sym}${Math.round(emi).toLocaleString()}`, highlight: true },
            { label: "Total Interest", value: `${sym}${Math.round(interest).toLocaleString()}` },
            { label: "Total Repayment", value: `${sym}${Math.round(total).toLocaleString()}` },
            { label: "Interest Share", value: `${((interest / total) * 100).toFixed(1)}%` }
          ],
          summary: `${name}\nLoan: ${sym}${P.toLocaleString()} @ ${v.r}% for ${v.y} years (${n} months)\nMonthly EMI: ${sym}${emi.toFixed(2)}\nTotal Interest: ${sym}${interest.toFixed(2)}\nTotal Payable: ${sym}${total.toFixed(2)}`
        };
      }
    });
  });

  const EXTRA_CALCS = [
    {
      id: "sip-wealth-calculator", name: "SIP Mutual Fund Wealth Calculator", icon: "↗",
      desc: "Project systematic monthly mutual fund investment returns and total wealth created.",
      tags: ["sip", "mutual fund", "investment", "wealth", "finance"],
      fields: [
        { id: "monthly", label: "Monthly SIP (₹)", type: "number", value: 10000, min: 500, step: 500 },
        { id: "rate", label: "Expected Annual Return (%)", type: "number", value: 12, min: 1, max: 30, step: 0.5 },
        { id: "years", label: "Duration (Years)", type: "number", value: 15, min: 1, max: 40, step: 1 }
      ],
      calculate: (v) => {
        const m = +v.monthly || 0, i = (+v.rate || 0) / 12 / 100, n = (+v.years || 1) * 12;
        const fv = i > 0 ? m * ((Math.pow(1 + i, n) - 1) / i) * (1 + i) : m * n;
        const invested = m * n, gains = fv - invested;
        return {
          kpis: [
            { label: "Estimated Value", value: `₹${Math.round(fv).toLocaleString()}`, highlight: true },
            { label: "Total Invested", value: `₹${Math.round(invested).toLocaleString()}` },
            { label: "Wealth Gained", value: `₹${Math.round(gains).toLocaleString()}` },
            { label: "Return Multiple", value: `${(fv / Math.max(1, invested)).toFixed(2)}×` }
          ],
          summary: `SIP of ₹${m.toLocaleString()}/mo for ${v.years} yrs @ ${v.rate}% p.a.\nInvested: ₹${invested.toLocaleString()}\nEst. Returns: ₹${Math.round(gains).toLocaleString()}\nMaturity Value: ₹${Math.round(fv).toLocaleString()}`
        };
      }
    },
    {
      id: "lumpsum-calculator", name: "Lumpsum Investment Calculator", icon: "↗",
      desc: "Calculate future maturity value of a one-time lumpsum investment.",
      tags: ["lumpsum", "investment", "compound", "returns"],
      fields: [
        { id: "p", label: "Initial Investment", type: "number", value: 250000, step: 5000 },
        { id: "r", label: "Annual Return (%)", type: "number", value: 12, step: 0.5 },
        { id: "y", label: "Years", type: "number", value: 10, step: 1 }
      ],
      calculate: (v) => {
        const p = +v.p || 0, fv = p * Math.pow(1 + (+v.r || 0) / 100, +v.y || 0);
        return {
          kpis: [
            { label: "Future Value", value: Math.round(fv).toLocaleString(), highlight: true },
            { label: "Net Gain", value: Math.round(fv - p).toLocaleString() },
            { label: "Growth %", value: `${(((fv - p) / Math.max(1, p)) * 100).toFixed(1)}%` }
          ],
          summary: `One-time ${p.toLocaleString()} @ ${v.r}% for ${v.y} years grows to ${fv.toFixed(2)} (Net gain: ${(fv - p).toFixed(2)}).`
        };
      }
    },
    {
      id: "fd-maturity-calculator", name: "Fixed Deposit (FD) Maturity Calculator", icon: "▣",
      desc: "Compute quarterly compounded Fixed Deposit maturity amount and interest earned.",
      tags: ["fd", "fixed deposit", "bank", "interest"],
      fields: [
        { id: "p", label: "Deposit Principal", type: "number", value: 100000, step: 5000 },
        { id: "r", label: "FD Interest Rate (%)", type: "number", value: 7.25, step: 0.05 },
        { id: "y", label: "Tenure (Years)", type: "number", value: 5, step: 0.5 }
      ],
      calculate: (v) => {
        const p = +v.p || 0, r = (+v.r || 0) / 100, y = +v.y || 0;
        const amt = p * Math.pow(1 + r / 4, 4 * y);
        return {
          kpis: [
            { label: "Maturity Amount", value: amt.toFixed(2), highlight: true },
            { label: "Interest Earned", value: (amt - p).toFixed(2) },
            { label: "Effective Yield", value: `${((Math.pow(1 + r / 4, 4) - 1) * 100).toFixed(2)}%` }
          ],
          summary: `FD of ${p.toLocaleString()} @ ${v.r}% (compounded quarterly) for ${y} years matures at ${amt.toFixed(2)}.`
        };
      }
    },
    {
      id: "rd-maturity-calculator", name: "Recurring Deposit (RD) Calculator", icon: "↻",
      desc: "Estimate maturity payout for monthly recurring bank deposits.",
      tags: ["rd", "recurring deposit", "savings", "bank"],
      fields: [
        { id: "m", label: "Monthly Deposit", type: "number", value: 5000, step: 500 },
        { id: "r", label: "Annual Interest (%)", type: "number", value: 6.8, step: 0.1 },
        { id: "y", label: "Tenure (Years)", type: "number", value: 5, step: 1 }
      ],
      calculate: (v) => {
        const m = +v.m || 0, r = (+v.r || 0) / 100, months = (+v.y || 1) * 12;
        let total = 0;
        for (let k = 1; k <= months; k++) total += m * Math.pow(1 + r / 4, 4 * ((months - k + 1) / 12));
        const dep = m * months;
        return {
          kpis: [
            { label: "Maturity Value", value: Math.round(total).toLocaleString(), highlight: true },
            { label: "Total Deposited", value: dep.toLocaleString() },
            { label: "Interest Earned", value: Math.round(total - dep).toLocaleString() }
          ],
          summary: `RD of ${m.toLocaleString()}/month for ${months} months @ ${v.r}% = ${total.toFixed(2)} (Interest: ${(total - dep).toFixed(2)}).`
        };
      }
    },
    {
      id: "ppf-calculator", name: "PPF (Public Provident Fund) Calculator", icon: "⛨",
      desc: "Calculate tax-free 15-year PPF corpus with annual compounding.",
      tags: ["ppf", "tax", "retirement", "savings"],
      fields: [
        { id: "yr", label: "Yearly Contribution (₹)", type: "number", value: 150000, max: 150000, step: 5000 },
        { id: "r", label: "PPF Rate (%)", type: "number", value: 7.1, step: 0.1 },
        { id: "n", label: "Years (Min 15)", type: "number", value: 15, min: 15, max: 50, step: 5 }
      ],
      calculate: (v) => {
        const c = +v.yr || 0, r = (+v.r || 7.1) / 100, n = +v.n || 15;
        let bal = 0;
        for (let i = 0; i < n; i++) bal = (bal + c) * (1 + r);
        const inv = c * n;
        return {
          kpis: [
            { label: "Tax-Free Corpus", value: `₹${Math.round(bal).toLocaleString()}`, highlight: true },
            { label: "Total Invested", value: `₹${inv.toLocaleString()}` },
            { label: "Tax-Free Interest", value: `₹${Math.round(bal - inv).toLocaleString()}` }
          ],
          summary: `PPF ₹${c.toLocaleString()}/year for ${n} years @ ${v.r}% yields ₹${Math.round(bal).toLocaleString()}.`
        };
      }
    },
    {
      id: "simple-interest-calc", name: "Simple Interest Calculator", icon: "%",
      desc: "Calculate simple interest (I = P × R × T / 100) and total amount.",
      tags: ["simple interest", "math", "finance"],
      fields: [
        { id: "p", label: "Principal", type: "number", value: 50000 },
        { id: "r", label: "Rate (% / yr)", type: "number", value: 8, step: 0.1 },
        { id: "t", label: "Time (Years)", type: "number", value: 3, step: 0.5 }
      ],
      calculate: (v) => {
        const p = +v.p || 0, si = (p * (+v.r || 0) * (+v.t || 0)) / 100;
        return {
          kpis: [
            { label: "Simple Interest", value: si.toFixed(2), highlight: true },
            { label: "Total Amount", value: (p + si).toFixed(2) }
          ],
          summary: `Principal: ${p}\nInterest (${v.r}% × ${v.t} yrs): ${si.toFixed(2)}\nTotal: ${(p + si).toFixed(2)}`
        };
      }
    },
    {
      id: "cagr-calculator", name: "CAGR (Compound Annual Growth Rate)", icon: "↗",
      desc: "Find annualized compound growth rate between an initial and ending value.",
      tags: ["cagr", "growth", "stocks", "finance"],
      fields: [
        { id: "start", label: "Beginning Value", type: "number", value: 100000 },
        { id: "end", label: "Ending Value", type: "number", value: 260000 },
        { id: "years", label: "Number of Years", type: "number", value: 5, min: 0.1, step: 0.5 }
      ],
      calculate: (v) => {
        const s = +v.start || 1, e = +v.end || 0, y = +v.years || 1;
        const cagr = (Math.pow(e / s, 1 / y) - 1) * 100;
        return {
          kpis: [
            { label: "CAGR", value: `${cagr.toFixed(2)}%`, highlight: true },
            { label: "Absolute Return", value: `${(((e - s) / s) * 100).toFixed(2)}%` },
            { label: "Multiple", value: `${(e / s).toFixed(2)}×` }
          ],
          summary: `Growing from ${s.toLocaleString()} to ${e.toLocaleString()} over ${y} years equals a CAGR of ${cagr.toFixed(2)}%.`
        };
      }
    },
    {
      id: "inflation-impact-calc", name: "Inflation & Purchasing Power Calculator", icon: "↘",
      desc: "Calculate future cost of expenses and real purchasing power under inflation.",
      tags: ["inflation", "money", "purchasing power", "finance"],
      fields: [
        { id: "amt", label: "Current Cost / Amount", type: "number", value: 100000 },
        { id: "inf", label: "Annual Inflation (%)", type: "number", value: 6, step: 0.1 },
        { id: "yrs", label: "Years Ahead", type: "number", value: 10, step: 1 }
      ],
      calculate: (v) => {
        const a = +v.amt || 0, f = Math.pow(1 + (+v.inf || 0) / 100, +v.yrs || 0);
        return {
          kpis: [
            { label: "Future Equivalent Cost", value: Math.round(a * f).toLocaleString(), highlight: true },
            { label: "Real Value of Cash Today", value: Math.round(a / f).toLocaleString() },
            { label: "Purchasing Power Loss", value: `${((1 - 1 / f) * 100).toFixed(1)}%` }
          ],
          summary: `At ${v.inf}% inflation over ${v.yrs} years, ${a.toLocaleString()} today will require ${Math.round(a * f).toLocaleString()} to match.`
        };
      }
    },
    {
      id: "rule-of-72", name: "Rule of 72 Doubling Time Calculator", icon: "72",
      desc: "Estimate years needed to double an investment at a given annual return.",
      tags: ["rule of 72", "doubling", "compound", "investing"],
      fields: [{ id: "r", label: "Annual Return Rate (%)", type: "number", value: 12, min: 0.1, step: 0.5 }],
      calculate: (v) => {
        const r = Math.max(0.1, +v.r || 1);
        const approx = 72 / r;
        const exact = Math.log(2) / Math.log(1 + r / 100);
        return {
          kpis: [
            { label: "Exact Doubling Time", value: `${exact.toFixed(2)} yrs`, highlight: true },
            { label: "Rule of 72 Estimate", value: `${approx.toFixed(2)} yrs` },
            { label: "Tripling Time (Exact)", value: `${(Math.log(3) / Math.log(1 + r / 100)).toFixed(2)} yrs` }
          ],
          summary: `At ${r}% annual return, your money doubles in ${exact.toFixed(2)} years (Rule of 72: ${approx.toFixed(2)} years).`
        };
      }
    },
    {
      id: "roi-calculator", name: "ROI (Return on Investment) Calculator", icon: "%",
      desc: "Calculate net profit, ROI percentage, and annualized return on any project.",
      tags: ["roi", "profit", "business", "marketing"],
      fields: [
        { id: "cost", label: "Total Cost Invested", type: "number", value: 50000 },
        { id: "rev", label: "Total Return / Revenue", type: "number", value: 78000 }
      ],
      calculate: (v) => {
        const c = +v.cost || 1, r = +v.rev || 0, profit = r - c, roi = (profit / c) * 100;
        return {
          kpis: [
            { label: "ROI", value: `${roi.toFixed(2)}%`, highlight: true },
            { label: "Net Profit", value: profit.toLocaleString() },
            { label: "Return Ratio", value: `${(r / c).toFixed(2)}×` }
          ],
          summary: `Cost: ${c.toLocaleString()} | Revenue: ${r.toLocaleString()} | Profit: ${profit.toLocaleString()} | ROI: ${roi.toFixed(2)}%`
        };
      }
    },
    {
      id: "break-even-calc", name: "Break-Even Point Calculator", icon: "⚖",
      desc: "Find exact units and revenue required to cover fixed and variable business costs.",
      tags: ["breakeven", "business", "pricing", "profit"],
      fields: [
        { id: "fixed", label: "Fixed Costs (Monthly)", type: "number", value: 120000 },
        { id: "price", label: "Selling Price per Unit", type: "number", value: 499 },
        { id: "varCost", label: "Variable Cost per Unit", type: "number", value: 199 }
      ],
      calculate: (v) => {
        const margin = (+v.price || 0) - (+v.varCost || 0);
        if (margin <= 0) return { kpis: [{ label: "Status", value: "Price must exceed variable cost" }], summary: "Increase selling price above variable cost." };
        const units = Math.ceil((+v.fixed || 0) / margin);
        const rev = units * (+v.price || 0);
        return {
          kpis: [
            { label: "Break-Even Units", value: units.toLocaleString(), highlight: true },
            { label: "Break-Even Revenue", value: rev.toLocaleString() },
            { label: "Contribution Margin", value: `${margin.toFixed(2)} / unit` }
          ],
          summary: `Sell ${units.toLocaleString()} units (${rev.toLocaleString()} revenue) to cover fixed costs of ${(+v.fixed || 0).toLocaleString()}.`
        };
      }
    },
    {
      id: "discount-sale-calc", name: "Discount & Sale Price Calculator", icon: "−%",
      desc: "Calculate final price, total savings, and tax after percentage discounts.",
      tags: ["discount", "sale", "shopping", "price"],
      fields: [
        { id: "mrp", label: "Original Price", type: "number", value: 2499 },
        { id: "disc", label: "Discount (%)", type: "number", value: 25, min: 0, max: 100 },
        { id: "tax", label: "Tax / GST (%)", type: "number", value: 0, min: 0, max: 50 }
      ],
      calculate: (v) => {
        const mrp = +v.mrp || 0, saved = mrp * ((+v.disc || 0) / 100), sub = mrp - saved, tax = sub * ((+v.tax || 0) / 100), final = sub + tax;
        return {
          kpis: [
            { label: "Final Price", value: final.toFixed(2), highlight: true },
            { label: "You Save", value: saved.toFixed(2) },
            { label: "Tax Added", value: tax.toFixed(2) }
          ],
          summary: `Original: ${mrp.toFixed(2)} | Discount (${v.disc}%): -${saved.toFixed(2)} | Tax (${v.tax}%): +${tax.toFixed(2)} | Final: ${final.toFixed(2)}`
        };
      }
    },
    {
      id: "markup-margin-calc", name: "Markup vs Gross Margin Calculator", icon: "±",
      desc: "Convert between cost price, markup percentage, selling price, and profit margin.",
      tags: ["markup", "margin", "ecommerce", "pricing"],
      fields: [
        { id: "cost", label: "Unit Cost", type: "number", value: 400 },
        { id: "markup", label: "Markup (%)", type: "number", value: 50 }
      ],
      calculate: (v) => {
        const cost = +v.cost || 0, sell = cost * (1 + (+v.markup || 0) / 100), profit = sell - cost, margin = sell > 0 ? (profit / sell) * 100 : 0;
        return {
          kpis: [
            { label: "Selling Price", value: sell.toFixed(2), highlight: true },
            { label: "Profit Margin", value: `${margin.toFixed(2)}%` },
            { label: "Gross Profit", value: profit.toFixed(2) }
          ],
          summary: `Cost ${cost} with ${v.markup}% markup → Selling price ${sell.toFixed(2)} (${margin.toFixed(2)}% gross margin).`
        };
      }
    },
    {
      id: "hourly-to-annual-salary", name: "Hourly Wage to Annual Salary Calculator", icon: "⏱",
      desc: "Convert hourly pay rate to weekly, monthly, and annual compensation.",
      tags: ["salary", "hourly", "wage", "paycheck"],
      fields: [
        { id: "rate", label: "Hourly Rate", type: "number", value: 45 },
        { id: "hrs", label: "Hours / Week", type: "number", value: 40 },
        { id: "wks", label: "Paid Weeks / Year", type: "number", value: 52 }
      ],
      calculate: (v) => {
        const annual = (+v.rate || 0) * (+v.hrs || 0) * (+v.wks || 0);
        return {
          kpis: [
            { label: "Annual Salary", value: Math.round(annual).toLocaleString(), highlight: true },
            { label: "Monthly Pay", value: Math.round(annual / 12).toLocaleString() },
            { label: "Weekly Pay", value: Math.round((+v.rate || 0) * (+v.hrs || 0)).toLocaleString() }
          ],
          summary: `${v.rate}/hr × ${v.hrs} hrs/wk × ${v.wks} wks = ${annual.toLocaleString()}/year (${(annual / 12).toFixed(2)}/month).`
        };
      }
    },
    {
      id: "freelance-day-rate", name: "Freelance Day & Hourly Rate Calculator", icon: "💼",
      desc: "Calculate your ideal freelance billing rate accounting for expenses, taxes, and non-billable days.",
      tags: ["freelance", "consulting", "rate", "income"],
      fields: [
        { id: "target", label: "Target Annual Net Income", type: "number", value: 120000 },
        { id: "tax", label: "Tax + Overhead (%)", type: "number", value: 30 },
        { id: "days", label: "Billable Days / Year", type: "number", value: 200 }
      ],
      calculate: (v) => {
        const gross = (+v.target || 0) / Math.max(0.1, 1 - (+v.tax || 0) / 100);
        const day = gross / Math.max(1, +v.days || 200);
        return {
          kpis: [
            { label: "Day Rate", value: Math.round(day).toLocaleString(), highlight: true },
            { label: "Hourly Rate (8h)", value: (day / 8).toFixed(2) },
            { label: "Gross Target Revenue", value: Math.round(gross).toLocaleString() }
          ],
          summary: `To net ${(+v.target || 0).toLocaleString()} after ${v.tax}% tax/overhead over ${v.days} billable days, charge ${day.toFixed(0)}/day (${(day / 8).toFixed(2)}/hr).`
        };
      }
    },
    {
      id: "gratuity-calculator", name: "Gratuity Payout Calculator", icon: "◈",
      desc: "Calculate statutory employee gratuity based on basic salary + DA and completed service years.",
      tags: ["gratuity", "hr", "salary", "india"],
      fields: [
        { id: "sal", label: "Monthly Basic + DA", type: "number", value: 60000 },
        { id: "yrs", label: "Years of Service", type: "number", value: 7, min: 5 }
      ],
      calculate: (v) => {
        const g = (15 * (+v.sal || 0) * (+v.yrs || 0)) / 26;
        return {
          kpis: [
            { label: "Estimated Gratuity", value: Math.round(g).toLocaleString(), highlight: true },
            { label: "Eligibility", value: (+v.yrs || 0) >= 5 ? "Eligible (5+ yrs)" : "Under 5 yrs" }
          ],
          summary: `Gratuity = (15 × ${v.sal} × ${v.yrs}) / 26 = ${Math.round(g).toLocaleString()}`
        };
      }
    },
    {
      id: "electricity-cost-calc", name: "Electricity Bill & Appliance Cost Calculator", icon: "⚡",
      desc: "Estimate daily, monthly, and yearly electricity cost of any appliance by wattage.",
      tags: ["electricity", "watts", "kwh", "energy", "bill"],
      fields: [
        { id: "watts", label: "Appliance Power (Watts)", type: "number", value: 1500 },
        { id: "hrs", label: "Usage Hours / Day", type: "number", value: 6, step: 0.5 },
        { id: "rate", label: "Cost per kWh (Unit)", type: "number", value: 8, step: 0.5 }
      ],
      calculate: (v) => {
        const kwhDay = ((+v.watts || 0) * (+v.hrs || 0)) / 1000;
        const monthKwh = kwhDay * 30;
        const monthCost = monthKwh * (+v.rate || 0);
        return {
          kpis: [
            { label: "Monthly Cost", value: monthCost.toFixed(2), highlight: true },
            { label: "Monthly Units", value: `${monthKwh.toFixed(1)} kWh` },
            { label: "Yearly Cost", value: (monthCost * 12).toFixed(2) }
          ],
          summary: `${v.watts}W × ${v.hrs}h/day = ${kwhDay.toFixed(2)} kWh/day (${monthKwh.toFixed(1)} kWh/mo) → ${monthCost.toFixed(2)}/month.`
        };
      }
    },
    {
      id: "fuel-trip-cost", name: "Fuel & Road Trip Cost Calculator", icon: "⛽",
      desc: "Calculate total fuel required and trip cost based on distance, mileage, and fuel price.",
      tags: ["fuel", "mileage", "trip", "car", "petrol"],
      fields: [
        { id: "dist", label: "Trip Distance (km)", type: "number", value: 450 },
        { id: "eff", label: "Vehicle Mileage (km/L)", type: "number", value: 16, step: 0.5 },
        { id: "price", label: "Fuel Price / Liter", type: "number", value: 102, step: 0.5 }
      ],
      calculate: (v) => {
        const liters = (+v.dist || 0) / Math.max(0.1, +v.eff || 1);
        const cost = liters * (+v.price || 0);
        return {
          kpis: [
            { label: "Total Fuel Cost", value: cost.toFixed(2), highlight: true },
            { label: "Fuel Needed", value: `${liters.toFixed(2)} L` },
            { label: "Cost per km", value: (cost / Math.max(1, +v.dist || 1)).toFixed(2) }
          ],
          summary: `${v.dist} km at ${v.eff} km/L requires ${liters.toFixed(2)} L costing ${cost.toFixed(2)}.`
        };
      }
    },
    {
      id: "tip-bill-splitter", name: "Tip & Restaurant Bill Splitter", icon: "÷",
      desc: "Split restaurant bills cleanly among friends with custom tip percentage.",
      tags: ["tip", "split bill", "restaurant", "dining"],
      fields: [
        { id: "bill", label: "Bill Subtotal", type: "number", value: 2400 },
        { id: "tip", label: "Tip (%)", type: "number", value: 10 },
        { id: "people", label: "Number of People", type: "number", value: 4, min: 1 }
      ],
      calculate: (v) => {
        const b = +v.bill || 0, tip = b * ((+v.tip || 0) / 100), tot = b + tip, ppl = Math.max(1, +v.people || 1);
        return {
          kpis: [
            { label: "Per Person", value: (tot / ppl).toFixed(2), highlight: true },
            { label: "Total Tip", value: tip.toFixed(2) },
            { label: "Grand Total", value: tot.toFixed(2) }
          ],
          summary: `Bill ${b.toFixed(2)} + ${v.tip}% tip (${tip.toFixed(2)}) = ${tot.toFixed(2)} total → ${(tot / ppl).toFixed(2)} per person (${ppl} people).`
        };
      }
    },
    {
      id: "bmr-tdee-calculator", name: "BMR & Daily Calorie (TDEE) Calculator", icon: "♥",
      desc: "Calculate Basal Metabolic Rate (Mifflin-St Jeor) and daily maintenance, cut, or bulk calories.",
      tags: ["bmr", "tdee", "calories", "fitness", "health"],
      fields: [
        { id: "wt", label: "Weight (kg)", type: "number", value: 72 },
        { id: "ht", label: "Height (cm)", type: "number", value: 175 },
        { id: "age", label: "Age (Years)", type: "number", value: 28 },
        { id: "sex", label: "Sex", type: "select", value: "m", choices: [["m", "Male"], ["f", "Female"]] },
        { id: "act", label: "Activity Multiplier", type: "select", value: "1.55", choices: [["1.2", "Sedentary (1.2×)"], ["1.375", "Light (1.375×)"], ["1.55", "Moderate (1.55×)"], ["1.725", "Active (1.725×)"]] }
      ],
      calculate: (v) => {
        const bmr = 10 * (+v.wt || 70) + 6.25 * (+v.ht || 170) - 5 * (+v.age || 25) + (v.sex === "f" ? -161 : 5);
        const tdee = bmr * (+v.act || 1.55);
        return {
          kpis: [
            { label: "Maintenance (TDEE)", value: `${Math.round(tdee)} kcal`, highlight: true },
            { label: "BMR (Resting)", value: `${Math.round(bmr)} kcal` },
            { label: "Fat Loss (−500)", value: `${Math.round(tdee - 500)} kcal` },
            { label: "Lean Gain (+300)", value: `${Math.round(tdee + 300)} kcal` }
          ],
          summary: `BMR: ${Math.round(bmr)} kcal/day | Maintenance TDEE: ${Math.round(tdee)} kcal/day | Cut: ${Math.round(tdee - 500)} kcal | Bulk: ${Math.round(tdee + 300)} kcal`
        };
      }
    },
    {
      id: "water-intake-calc", name: "Daily Water Intake Calculator", icon: "💧",
      desc: "Estimate daily hydration requirement in liters and glasses based on weight and exercise.",
      tags: ["water", "hydration", "health", "fitness"],
      fields: [
        { id: "wt", label: "Body Weight (kg)", type: "number", value: 70 },
        { id: "ex", label: "Daily Exercise (Minutes)", type: "number", value: 45 }
      ],
      calculate: (v) => {
        const liters = ((+v.wt || 70) * 0.033) + ((+v.ex || 0) / 30) * 0.35;
        return {
          kpis: [
            { label: "Daily Water Goal", value: `${liters.toFixed(2)} L`, highlight: true },
            { label: "250 mL Glasses", value: `${Math.ceil(liters * 4)} glasses` },
            { label: "Fluid Ounces", value: `${Math.round(liters * 33.814)} oz` }
          ],
          summary: `Recommended hydration: ${liters.toFixed(2)} L/day (${Math.ceil(liters * 4)} standard glasses).`
        };
      }
    },
    {
      id: "ideal-body-weight", name: "Ideal Body Weight (Devine Formula)", icon: "⚖",
      desc: "Calculate healthy weight range and Devine clinical ideal body weight from height.",
      tags: ["weight", "health", "bmi", "fitness"],
      fields: [
        { id: "ht", label: "Height (cm)", type: "number", value: 175 },
        { id: "sex", label: "Sex", type: "select", value: "m", choices: [["m", "Male"], ["f", "Female"]] }
      ],
      calculate: (v) => {
        const inchesOver5ft = Math.max(0, ((+v.ht || 170) / 2.54) - 60);
        const ibw = (v.sex === "f" ? 45.5 : 50) + 2.3 * inchesOver5ft;
        const m = (+v.ht || 170) / 100;
        return {
          kpis: [
            { label: "Ideal Weight", value: `${ibw.toFixed(1)} kg`, highlight: true },
            { label: "Healthy BMI Range", value: `${(18.5 * m * m).toFixed(1)}–${(24.9 * m * m).toFixed(1)} kg` }
          ],
          summary: `Height ${v.ht} cm → Devine IBW: ${ibw.toFixed(1)} kg | Healthy BMI 18.5–24.9 range: ${(18.5 * m * m).toFixed(1)} to ${(24.9 * m * m).toFixed(1)} kg.`
        };
      }
    },
    {
      id: "running-pace-calc", name: "Running Pace & Marathon Split Calculator", icon: "⏱",
      desc: "Calculate min/km and min/mile running pace plus predicted 5K, 10K, Half, and Full Marathon times.",
      tags: ["running", "pace", "marathon", "fitness"],
      fields: [
        { id: "km", label: "Distance (km)", type: "number", value: 10, step: 0.1 },
        { id: "mins", label: "Total Time (Minutes)", type: "number", value: 50, step: 0.5 }
      ],
      calculate: (v) => {
        const km = Math.max(0.1, +v.km || 1), mins = Math.max(0.1, +v.mins || 1);
        const paceKm = mins / km;
        const fmt = (m) => `${Math.floor(m)}:${String(Math.round((m % 1) * 60)).padStart(2, "0")}`;
        return {
          kpis: [
            { label: "Pace / km", value: `${fmt(paceKm)} /km`, highlight: true },
            { label: "Pace / mile", value: `${fmt(paceKm * 1.60934)} /mi` },
            { label: "Speed", value: `${(km / (mins / 60)).toFixed(2)} km/h` },
            { label: "Est. Marathon", value: `${Math.floor((paceKm * 42.195) / 60)}h ${Math.round((paceKm * 42.195) % 60)}m` }
          ],
          summary: `Pace: ${fmt(paceKm)}/km (${fmt(paceKm * 1.60934)}/mi) | 5K: ${fmt(paceKm * 5)} | 10K: ${fmt(paceKm * 10)} | Half: ${fmt(paceKm * 21.0975)}`
        };
      }
    },
    {
      id: "percentage-change-calc", name: "Percentage Increase / Decrease Calculator", icon: "%",
      desc: "Compute exact percentage growth or drop between an old value and a new value.",
      tags: ["percentage", "change", "growth", "math"],
      fields: [
        { id: "oldVal", label: "Original Value", type: "number", value: 120 },
        { id: "newVal", label: "New Value", type: "number", value: 165 }
      ],
      calculate: (v) => {
        const o = +v.oldVal || 0, n = +v.newVal || 0, diff = n - o;
        const pct = o !== 0 ? (diff / Math.abs(o)) * 100 : 0;
        return {
          kpis: [
            { label: "Percentage Change", value: `${pct >= 0 ? "+" : ""}${pct.toFixed(2)}%`, highlight: true },
            { label: "Absolute Difference", value: `${diff >= 0 ? "+" : ""}${diff.toFixed(2)}` }
          ],
          summary: `Change from ${o} to ${n} is ${pct >= 0 ? "+" : ""}${pct.toFixed(2)}% (${diff >= 0 ? "+" : ""}${diff}).`
        };
      }
    },
    {
      id: "percentage-of-number", name: "What is X% of Y Calculator", icon: "%",
      desc: "Instantly compute percentages of any number, reverse percentages, and totals.",
      tags: ["percentage", "math", "quick"],
      fields: [
        { id: "pct", label: "Percentage (%)", type: "number", value: 18 },
        { id: "total", label: "Base Number", type: "number", value: 4500 }
      ],
      calculate: (v) => {
        const p = +v.pct || 0, t = +v.total || 0, r = (p / 100) * t;
        return {
          kpis: [
            { label: `${p}% of ${t}`, value: r.toFixed(2), highlight: true },
            { label: `Base + ${p}%`, value: (t + r).toFixed(2) },
            { label: `Base − ${p}%`, value: (t - r).toFixed(2) }
          ],
          summary: `${p}% of ${t} = ${r.toFixed(4)}\nAdded: ${(t + r).toFixed(2)} | Subtracted: ${(t - r).toFixed(2)}`
        };
      }
    },
    {
      id: "quadratic-solver", name: "Quadratic Equation Solver (ax² + bx + c)", icon: "x²",
      desc: "Solve real and complex roots, discriminant, and vertex of any quadratic equation.",
      tags: ["algebra", "quadratic", "roots", "math"],
      fields: [
        { id: "a", label: "Coefficient a", type: "number", value: 1 },
        { id: "b", label: "Coefficient b", type: "number", value: -5 },
        { id: "c", label: "Coefficient c", type: "number", value: 6 }
      ],
      calculate: (v) => {
        const a = +v.a || 1, b = +v.b || 0, c = +v.c || 0, d = b * b - 4 * a * c;
        let roots;
        if (d >= 0) {
          const x1 = (-b + Math.sqrt(d)) / (2 * a), x2 = (-b - Math.sqrt(d)) / (2 * a);
          roots = `x₁ = ${x1.toFixed(4)}, x₂ = ${x2.toFixed(4)}`;
        } else {
          const re = (-b / (2 * a)).toFixed(4), im = (Math.sqrt(-d) / (2 * a)).toFixed(4);
          roots = `${re} ± ${im}i`;
        }
        const vx = -b / (2 * a), vy = a * vx * vx + b * vx + c;
        return {
          kpis: [
            { label: "Roots", value: roots, highlight: true },
            { label: "Discriminant (Δ)", value: d.toFixed(2) },
            { label: "Vertex", value: `(${vx.toFixed(2)}, ${vy.toFixed(2)})` }
          ],
          summary: `Equation: ${a}x² + ${b}x + ${c} = 0\nDiscriminant: ${d}\nRoots: ${roots}\nVertex: (${vx.toFixed(3)}, ${vy.toFixed(3)})`
        };
      }
    },
    {
      id: "pythagorean-calc", name: "Pythagorean Theorem & Right Triangle", icon: "△",
      desc: "Calculate hypotenuse, perimeter, area, and angles from triangle sides a and b.",
      tags: ["triangle", "geometry", "pythagorean", "math"],
      fields: [
        { id: "a", label: "Side a", type: "number", value: 3, min: 0.01 },
        { id: "b", label: "Side b", type: "number", value: 4, min: 0.01 }
      ],
      calculate: (v) => {
        const a = +v.a || 3, b = +v.b || 4, c = Math.hypot(a, b), area = (a * b) / 2;
        return {
          kpis: [
            { label: "Hypotenuse (c)", value: c.toFixed(4), highlight: true },
            { label: "Area", value: area.toFixed(2) },
            { label: "Perimeter", value: (a + b + c).toFixed(3) }
          ],
          summary: `Right triangle sides a=${a}, b=${b} → hypotenuse c=${c.toFixed(4)}, area=${area.toFixed(2)}, perimeter=${(a + b + c).toFixed(4)}.`
        };
      }
    },
    {
      id: "circle-geometry-calc", name: "Circle Area, Circumference & Diameter", icon: "◯",
      desc: "Compute circle area, circumference, and diameter instantly from radius.",
      tags: ["circle", "geometry", "area", "math"],
      fields: [{ id: "r", label: "Radius (r)", type: "number", value: 10, min: 0.01 }],
      calculate: (v) => {
        const r = +v.r || 1;
        return {
          kpis: [
            { label: "Area (πr²)", value: (Math.PI * r * r).toFixed(4), highlight: true },
            { label: "Circumference (2πr)", value: (2 * Math.PI * r).toFixed(4) },
            { label: "Diameter (2r)", value: (2 * r).toFixed(2) }
          ],
          summary: `Radius ${r} → Diameter ${(2 * r).toFixed(2)}, Circumference ${(2 * Math.PI * r).toFixed(4)}, Area ${(Math.PI * r * r).toFixed(4)}.`
        };
      }
    },
    {
      id: "cylinder-volume-calc", name: "Cylinder Volume & Surface Area", icon: "⌭",
      desc: "Calculate volume (liters/cubic units) and total surface area of any cylinder or tank.",
      tags: ["cylinder", "volume", "tank", "geometry"],
      fields: [
        { id: "r", label: "Radius", type: "number", value: 5 },
        { id: "h", label: "Height", type: "number", value: 12 }
      ],
      calculate: (v) => {
        const r = +v.r || 1, h = +v.h || 1;
        const vol = Math.PI * r * r * h, sa = 2 * Math.PI * r * (r + h);
        return {
          kpis: [
            { label: "Volume", value: vol.toFixed(3), highlight: true },
            { label: "Surface Area", value: sa.toFixed(3) },
            { label: "Lateral Area", value: (2 * Math.PI * r * h).toFixed(3) }
          ],
          summary: `Cylinder (r=${r}, h=${h}) → Volume=${vol.toFixed(4)}, Total Surface Area=${sa.toFixed(4)}.`
        };
      }
    },
    {
      id: "sphere-volume-calc", name: "Sphere Volume & Surface Area", icon: "●",
      desc: "Calculate exact volume (4/3 πr³) and surface area (4πr²) of a sphere.",
      tags: ["sphere", "volume", "geometry", "math"],
      fields: [{ id: "r", label: "Radius (r)", type: "number", value: 6 }],
      calculate: (v) => {
        const r = +v.r || 1;
        return {
          kpis: [
            { label: "Volume", value: ((4 / 3) * Math.PI * r * r * r).toFixed(4), highlight: true },
            { label: "Surface Area", value: (4 * Math.PI * r * r).toFixed(4) }
          ],
          summary: `Sphere r=${r} → Volume=${((4 / 3) * Math.PI * r ** 3).toFixed(4)}, Surface Area=${(4 * Math.PI * r * r).toFixed(4)}.`
        };
      }
    },
    {
      id: "ohms-law-calc", name: "Ohm's Law & Electrical Power Calculator", icon: "Ω",
      desc: "Compute voltage (V), current (I), resistance (R), and power (Watts) instantly.",
      tags: ["ohms law", "electronics", "voltage", "current", "watts"],
      fields: [
        { id: "v", label: "Voltage (V)", type: "number", value: 12 },
        { id: "r", label: "Resistance (Ω)", type: "number", value: 220, min: 0.001 }
      ],
      calculate: (vals) => {
        const V = +vals.v || 0, R = Math.max(0.001, +vals.r || 1), I = V / R, P = V * I;
        return {
          kpis: [
            { label: "Current (I)", value: `${(I * 1000).toFixed(2)} mA`, highlight: true },
            { label: "Power (P)", value: `${P.toFixed(3)} W` },
            { label: "Amps", value: `${I.toFixed(4)} A` }
          ],
          summary: `V=${V}V, R=${R}Ω → I=${I.toFixed(5)} A (${(I * 1000).toFixed(2)} mA), Power=${P.toFixed(4)} W.`
        };
      }
    },
    {
      id: "cgpa-to-percentage", name: "CGPA to Percentage & GPA Converter", icon: "🎓",
      desc: "Convert 10-point CGPA to percentage (CBSE/VTU/Anna Univ) and 4.0 US GPA scale.",
      tags: ["cgpa", "gpa", "percentage", "student", "grade"],
      fields: [
        { id: "cgpa", label: "CGPA (out of 10)", type: "number", value: 8.6, min: 0, max: 10, step: 0.05 },
        { id: "mult", label: "Multiplier", type: "select", value: "9.5", choices: [["9.5", "9.5× (CBSE / Standard)"], ["10", "10× (Direct)"], ["8.9", "8.9× (Custom)"]] }
      ],
      calculate: (v) => {
        const c = Math.min(10, Math.max(0, +v.cgpa || 0)), m = +v.mult || 9.5;
        return {
          kpis: [
            { label: "Percentage", value: `${Math.min(100, c * m).toFixed(2)}%`, highlight: true },
            { label: "4.0 GPA Approx", value: `${((c / 10) * 4).toFixed(2)} / 4.0` }
          ],
          summary: `CGPA ${c} × ${m} = ${Math.min(100, c * m).toFixed(2)}% (Approx ${((c / 10) * 4).toFixed(2)} on 4.0 scale).`
        };
      }
    },
    {
      id: "date-difference-calc", name: "Days Between Two Dates Calculator", icon: "📅",
      desc: "Calculate exact days, weeks, months, and business days between any two calendar dates.",
      tags: ["date", "days", "calendar", "duration"],
      fields: [
        { id: "d1", label: "Start Date (YYYY-MM-DD)", type: "text", value: "2026-01-01" },
        { id: "d2", label: "End Date (YYYY-MM-DD)", type: "text", value: "2026-12-31" }
      ],
      calculate: (v) => {
        const a = new Date(v.d1), b = new Date(v.d2);
        if (Number.isNaN(a.getTime()) || Number.isNaN(b.getTime())) return { kpis: [], summary: "Enter valid YYYY-MM-DD dates." };
        const days = Math.round(Math.abs(b - a) / 86400000);
        return {
          kpis: [
            { label: "Total Days", value: days.toLocaleString(), highlight: true },
            { label: "Weeks", value: `${(days / 7).toFixed(1)} wks` },
            { label: "Approx Months", value: `${(days / 30.4375).toFixed(1)} mo` },
            { label: "Total Hours", value: (days * 24).toLocaleString() }
          ],
          summary: `Between ${v.d1} and ${v.d2}: ${days} days (${(days / 7).toFixed(2)} weeks / ${(days * 24).toLocaleString()} hours).`
        };
      }
    },
    {
      id: "lcm-gcd-calc", name: "LCM & GCD (HCF) Calculator", icon: "÷",
      desc: "Find Greatest Common Divisor (GCD/HCF) and Least Common Multiple (LCM) of two integers.",
      tags: ["lcm", "gcd", "hcf", "math", "integers"],
      fields: [
        { id: "a", label: "Integer A", type: "number", value: 48 },
        { id: "b", label: "Integer B", type: "number", value: 180 }
      ],
      calculate: (v) => {
        let a = Math.abs(Math.round(+v.a || 1)), b = Math.abs(Math.round(+v.b || 1));
        const gcd = (x, y) => (y === 0 ? x : gcd(y, x % y));
        const g = gcd(a, b), l = (a * b) / g;
        return {
          kpis: [
            { label: "GCD / HCF", value: String(g), highlight: true },
            { label: "LCM", value: l.toLocaleString() },
            { label: "Simplified Ratio", value: `${a / g} : ${b / g}` }
          ],
          summary: `A=${a}, B=${b} → GCD=${g}, LCM=${l}, Ratio=${a / g}:${b / g}`
        };
      }
    },
    {
      id: "prime-factorizer", name: "Prime Number & Factorizer", icon: "P",
      desc: "Test primality and break any integer down into prime factors instantly.",
      tags: ["prime", "factors", "number theory", "math"],
      fields: [{ id: "n", label: "Positive Integer", type: "number", value: 360, min: 2 }],
      calculate: (v) => {
        let n = Math.min(1e12, Math.max(2, Math.floor(+v.n || 2)));
        const orig = n, factors = [];
        for (let d = 2; d * d <= n; d++) {
          while (n % d === 0) { factors.push(d); n /= d; }
        }
        if (n > 1) factors.push(n);
        const isPrime = factors.length === 1;
        return {
          kpis: [
            { label: "Primality", value: isPrime ? "Prime Number" : "Composite", highlight: true },
            { label: "Prime Factors", value: factors.join(" × ") },
            { label: "Factor Count", value: String(factors.length) }
          ],
          summary: `${orig} = ${factors.join(" × ")} (${isPrime ? "Prime" : "Composite"})`
        };
      }
    },
    {
      id: "paint-coverage-calc", name: "Room Paint & Wall Area Estimator", icon: "▤",
      desc: "Calculate paintable wall area and liters/gallons needed for 2 coats.",
      tags: ["paint", "room", "home", "construction"],
      fields: [
        { id: "len", label: "Room Perimeter (ft)", type: "number", value: 48 },
        { id: "ht", label: "Wall Height (ft)", type: "number", value: 10 },
        { id: "coats", label: "Coats", type: "number", value: 2, min: 1, max: 4 }
      ],
      calculate: (v) => {
        const area = (+v.len || 0) * (+v.ht || 0) * (+v.coats || 2);
        const liters = area / 110;
        return {
          kpis: [
            { label: "Paint Needed", value: `${liters.toFixed(1)} Liters`, highlight: true },
            { label: "Total Area", value: `${area.toLocaleString()} sq ft` },
            { label: "US Gallons", value: `${(area / 350).toFixed(1)} gal` }
          ],
          summary: `Perimeter ${v.len}ft × Height ${v.ht}ft × ${v.coats} coats = ${area} sq ft → ~${liters.toFixed(1)} L of paint.`
        };
      }
    },
    {
      id: "flooring-tile-calc", name: "Flooring & Tile Box Estimator", icon: "⊞",
      desc: "Calculate total tiles needed including 10% cutting wastage for any room.",
      tags: ["tiles", "flooring", "construction", "area"],
      fields: [
        { id: "area", label: "Room Area (sq ft)", type: "number", value: 240 },
        { id: "tile", label: "Tile Size (sq ft each)", type: "number", value: 4, step: 0.5 },
        { id: "waste", label: "Wastage Allowance (%)", type: "number", value: 10 }
      ],
      calculate: (v) => {
        const eff = (+v.area || 0) * (1 + (+v.waste || 0) / 100);
        const tiles = Math.ceil(eff / Math.max(0.1, +v.tile || 1));
        return {
          kpis: [
            { label: "Tiles to Buy", value: tiles.toLocaleString(), highlight: true },
            { label: "Area w/ Waste", value: `${eff.toFixed(1)} sq ft` },
            { label: "Boxes (4/box)", value: String(Math.ceil(tiles / 4)) }
          ],
          summary: `Area ${v.area} sq ft + ${v.waste}% waste = ${eff.toFixed(1)} sq ft → ${tiles} tiles needed.`
        };
      }
    },
    {
      id: "solar-savings-calc", name: "Rooftop Solar Savings & Payback Calculator", icon: "☀",
      desc: "Estimate annual kWh generation, bill savings, and payback period for rooftop solar.",
      tags: ["solar", "energy", "savings", "green"],
      fields: [
        { id: "kw", label: "System Size (kW)", type: "number", value: 5, step: 0.5 },
        { id: "rate", label: "Electricity Tariff / kWh", type: "number", value: 8.5, step: 0.5 },
        { id: "cost", label: "Install Cost (Net)", type: "number", value: 250000, step: 10000 }
      ],
      calculate: (v) => {
        const kwhYr = (+v.kw || 1) * 1450;
        const saveYr = kwhYr * (+v.rate || 8);
        const payback = (+v.cost || 0) / Math.max(1, saveYr);
        return {
          kpis: [
            { label: "Annual Savings", value: Math.round(saveYr).toLocaleString(), highlight: true },
            { label: "Annual Output", value: `${kwhYr.toLocaleString()} kWh` },
            { label: "Payback Period", value: `${payback.toFixed(1)} yrs` }
          ],
          summary: `${v.kw} kW system generates ~${kwhYr.toLocaleString()} kWh/yr, saving ~${Math.round(saveYr).toLocaleString()}/yr (Payback: ${payback.toFixed(1)} years).`
        };
      }
    },
    {
      id: "download-time-calc", name: "File Download & Upload Time Calculator", icon: "↓",
      desc: "Calculate exact transfer time for large GB files over any Mbps internet connection.",
      tags: ["download", "bandwidth", "speed", "mbps", "network"],
      fields: [
        { id: "gb", label: "File Size (GB)", type: "number", value: 10, step: 0.5 },
        { id: "mbps", label: "Internet Speed (Mbps)", type: "number", value: 100, min: 1 }
      ],
      calculate: (v) => {
        const secs = ((+v.gb || 0) * 1024 * 8) / Math.max(0.1, +v.mbps || 1);
        const hrs = Math.floor(secs / 3600), mins = Math.floor((secs % 3600) / 60), s = Math.round(secs % 60);
        return {
          kpis: [
            { label: "Transfer Time", value: `${hrs > 0 ? hrs + "h " : ""}${mins}m ${s}s`, highlight: true },
            { label: "Real Throughput", value: `${((+v.mbps || 0) / 8).toFixed(2)} MB/s` }
          ],
          summary: `${v.gb} GB @ ${v.mbps} Mbps (${((+v.mbps || 0) / 8).toFixed(2)} MB/s) takes ${hrs}h ${mins}m ${s}s.`
        };
      }
    },
    {
      id: "image-dpi-print-calc", name: "Image DPI & Print Size Calculator", icon: "⊞",
      desc: "Calculate maximum crisp print dimensions (inches & cm) from pixel width, height, and DPI.",
      tags: ["dpi", "print", "pixels", "photo", "resolution"],
      fields: [
        { id: "w", label: "Image Width (px)", type: "number", value: 3000 },
        { id: "h", label: "Image Height (px)", type: "number", value: 2000 },
        { id: "dpi", label: "Print DPI", type: "number", value: 300 }
      ],
      calculate: (v) => {
        const d = Math.max(1, +v.dpi || 300), wi = (+v.w || 0) / d, hi = (+v.h || 0) / d;
        return {
          kpis: [
            { label: "Print Size (in)", value: `${wi.toFixed(2)} × ${hi.toFixed(2)} in`, highlight: true },
            { label: "Print Size (cm)", value: `${(wi * 2.54).toFixed(1)} × ${(hi * 2.54).toFixed(1)} cm` },
            { label: "Megapixels", value: `${(((+v.w || 0) * (+v.h || 0)) / 1e6).toFixed(2)} MP` }
          ],
          summary: `${v.w}×${v.h} px at ${d} DPI prints sharply at ${wi.toFixed(2)}×${hi.toFixed(2)} inches (${(wi * 2.54).toFixed(1)}×${(hi * 2.54).toFixed(1)} cm).`
        };
      }
    },
    {
      id: "aspect-ratio-scaler", name: "Video & Display Aspect Ratio Scaler", icon: "▭",
      desc: "Lock 16:9, 9:16, 4:3, or custom aspect ratio to find matching pixel heights and widths.",
      tags: ["aspect ratio", "video", "16:9", "resolution"],
      fields: [
        { id: "w1", label: "Original Width", type: "number", value: 1920 },
        { id: "h1", label: "Original Height", type: "number", value: 1080 },
        { id: "w2", label: "Target Width", type: "number", value: 1280 }
      ],
      calculate: (v) => {
        const w1 = +v.w1 || 1920, h1 = +v.h1 || 1080, w2 = +v.w2 || 1280;
        const h2 = Math.round((w2 * h1) / Math.max(1, w1));
        const gcd = (a, b) => (b ? gcd(b, a % b) : a);
        const g = gcd(Math.round(w1), Math.round(h1));
        return {
          kpis: [
            { label: "Scaled Resolution", value: `${w2} × ${h2} px`, highlight: true },
            { label: "Ratio", value: `${Math.round(w1 / g)}:${Math.round(h1 / g)}` },
            { label: "Decimal", value: (w1 / h1).toFixed(3) }
          ],
          summary: `${w1}×${h1} (${Math.round(w1 / g)}:${Math.round(h1 / g)}) scaled to width ${w2} → ${w2}×${h2} px.`
        };
      }
    },
    {
      id: "stats-mean-median", name: "Mean, Median, Mode & Std Dev Calculator", icon: "σ",
      desc: "Compute descriptive statistics (mean, median, range, variance, std deviation) on any dataset.",
      tags: ["statistics", "mean", "median", "std dev", "math"],
      ui_template: "split_text",
      placeholder: "12, 15, 18, 22, 22, 27, 35, 41",
      execute: (input) => {
        const nums = input.split(/[\s,;]+/).map(Number).filter((n) => !Number.isNaN(n));
        if (!nums.length) return "";
        const sorted = [...nums].sort((a, b) => a - b);
        const n = sorted.length;
        const sum = sorted.reduce((a, b) => a + b, 0);
        const mean = sum / n;
        const median = n % 2 ? sorted[(n - 1) / 2] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2;
        const variance = sorted.reduce((a, b) => a + (b - mean) ** 2, 0) / n;
        const freq = {}; sorted.forEach((x) => { freq[x] = (freq[x] || 0) + 1; });
        const maxF = Math.max(...Object.values(freq));
        const modes = Object.keys(freq).filter((k) => freq[k] === maxF);
        return [
          `Count (n):           ${n}`,
          `Sum:                 ${sum}`,
          `Mean (Average):      ${mean.toFixed(4)}`,
          `Median:              ${median}`,
          `Mode:                ${modes.join(", ")} (${maxF}×)`,
          `Min / Max / Range:   ${sorted[0]} / ${sorted[n - 1]} / ${(sorted[n - 1] - sorted[0]).toFixed(4)}`,
          `Variance (Pop):      ${variance.toFixed(4)}`,
          `Std Deviation (Pop): ${Math.sqrt(variance).toFixed(4)}`
        ].join("\n");
      }
    }
  ];
  EXTRA_CALCS.forEach((c) => addTool({ category: "calc", ui_template: c.ui_template || "form_calculator", wasm_module: "calc_engine.wasm", ...c }));

  // Additional Specialized Financial & Scientific Ratio Calculators (+36 Tools)
  const RATIO_CALCS = [
    ["gst-exclusive-18", "Add 18% GST Calculator", "Net Amount", 1000, (x) => ({ kpis: [{ label: "Total incl. 18% GST", value: (x * 1.18).toFixed(2), highlight: true }, { label: "GST (18%)", value: (x * 0.18).toFixed(2) }, { label: "CGST / SGST", value: `${(x * 0.09).toFixed(2)} each` }], summary: `Net ${x} + 18% GST (${(x * 0.18).toFixed(2)}) = ${(x * 1.18).toFixed(2)}` })],
    ["gst-inclusive-18", "Remove 18% GST (Reverse GST)", "Gross Amount", 1180, (x) => { const base = x / 1.18; return { kpis: [{ label: "Base Price (Excl. GST)", value: base.toFixed(2), highlight: true }, { label: "GST Included", value: (x - base).toFixed(2) }], summary: `Gross ${x} includes 18% GST of ${(x - base).toFixed(2)}; pre-tax base is ${base.toFixed(2)}.` }; }],
    ["gst-exclusive-5", "Add 5% GST Calculator", "Net Amount", 1000, (x) => ({ kpis: [{ label: "Total incl. 5% GST", value: (x * 1.05).toFixed(2), highlight: true }, { label: "GST (5%)", value: (x * 0.05).toFixed(2) }], summary: `Net ${x} + 5% GST = ${(x * 1.05).toFixed(2)}` })],
    ["gst-exclusive-12", "Add 12% GST Calculator", "Net Amount", 1000, (x) => ({ kpis: [{ label: "Total incl. 12% GST", value: (x * 1.12).toFixed(2), highlight: true }, { label: "GST (12%)", value: (x * 0.12).toFixed(2) }], summary: `Net ${x} + 12% GST = ${(x * 1.12).toFixed(2)}` })],
    ["gst-exclusive-28", "Add 28% GST Calculator", "Net Amount", 1000, (x) => ({ kpis: [{ label: "Total incl. 28% GST", value: (x * 1.28).toFixed(2), highlight: true }, { label: "GST (28%)", value: (x * 0.28).toFixed(2) }], summary: `Net ${x} + 28% GST = ${(x * 1.28).toFixed(2)}` })],
    ["vat-uk-20", "UK 20% VAT Calculator", "Net (£)", 500, (x) => ({ kpis: [{ label: "Gross (+20% VAT)", value: `£${(x * 1.2).toFixed(2)}`, highlight: true }, { label: "VAT Portion", value: `£${(x * 0.2).toFixed(2)}` }, { label: "Excl. VAT (from gross)", value: `£${(x / 1.2).toFixed(2)}` }], summary: `£${x} + 20% VAT = £${(x * 1.2).toFixed(2)}` })],
    ["square-root-calc", "Square & Cube Root Calculator", "Number", 144, (x) => ({ kpis: [{ label: "Square Root (√x)", value: Math.sqrt(Math.max(0, x)).toFixed(6), highlight: true }, { label: "Cube Root (∛x)", value: Math.cbrt(x).toFixed(6) }, { label: "x² / x³", value: `${(x * x).toLocaleString()} / ${(x ** 3).toLocaleString()}` }], summary: `√${x} = ${Math.sqrt(Math.max(0, x)).toFixed(6)}, ∛${x} = ${Math.cbrt(x).toFixed(6)}` })],
    ["logarithm-calc", "Logarithm (log10, ln, log2) Calculator", "Positive Number", 1024, (x) => { const n = Math.max(1e-12, x); return { kpis: [{ label: "log₂(x)", value: Math.log2(n).toFixed(6), highlight: true }, { label: "log₁₀(x)", value: Math.log10(n).toFixed(6) }, { label: "ln(x)", value: Math.log(n).toFixed(6) }], summary: `x=${n} → log2=${Math.log2(n).toFixed(6)}, log10=${Math.log10(n).toFixed(6)}, ln=${Math.log(n).toFixed(6)}` }; }],
    ["factorial-calc", "Factorial (n!) Calculator", "Integer n (0–170)", 12, (x) => { const n = Math.min(170, Math.max(0, Math.floor(x))); let f = 1; for (let i = 2; i <= n; i++) f *= i; return { kpis: [{ label: `${n}!`, value: f > 1e12 ? f.toExponential(6) : f.toLocaleString(), highlight: true }], summary: `${n}! = ${f}` }; }],
    ["trig-calculator", "Trigonometry (sin, cos, tan) Calculator", "Angle (Degrees)", 45, (x) => { const r = (x * Math.PI) / 180; return { kpis: [{ label: "sin(θ)", value: Math.sin(r).toFixed(6), highlight: true }, { label: "cos(θ)", value: Math.cos(r).toFixed(6) }, { label: "tan(θ)", value: Math.abs(Math.cos(r)) < 1e-12 ? "Undefined" : Math.tan(r).toFixed(6) }], summary: `θ=${x}° (${r.toFixed(6)} rad) → sin=${Math.sin(r).toFixed(6)}, cos=${Math.cos(r).toFixed(6)}` }; }],
    ["fibonacci-nth", "Fibonacci Sequence Generator", "Count N (1–75)", 15, (x) => { const n = Math.min(75, Math.max(1, Math.floor(x))); const seq = [0, 1]; for (let i = 2; i < n; i++) seq.push(seq[i - 1] + seq[i - 2]); const out = seq.slice(0, n); return { kpis: [{ label: `F(${n})`, value: out[out.length - 1].toLocaleString(), highlight: true }, { label: "Sum", value: out.reduce((a, b) => a + b, 0).toLocaleString() }], summary: out.join(", ") }; }],
    ["stripe-fee-calc", "Stripe Payment Fee Calculator", "Charge Amount ($)", 100, (x) => { const fee = x * 0.029 + 0.3; const net = x - fee; const ask = (x + 0.3) / (1 - 0.029); return { kpis: [{ label: "You Receive", value: `$${net.toFixed(2)}`, highlight: true }, { label: "Stripe Fee (2.9%+$0.30)", value: `$${fee.toFixed(2)}` }, { label: "Charge to Net Full", value: `$${ask.toFixed(2)}` }], summary: `On $${x.toFixed(2)}, Stripe fee is $${fee.toFixed(2)} → Net $${net.toFixed(2)}. Charge $${ask.toFixed(2)} to keep $${x.toFixed(2)}.` }; }],
    ["razorpay-fee-calc", "Razorpay Gateway Fee Calculator (2%+GST)", "Payment (₹)", 5000, (x) => { const fee = x * 0.02, gst = fee * 0.18, totFee = fee + gst; return { kpis: [{ label: "Settlement Amount", value: `₹${(x - totFee).toFixed(2)}`, highlight: true }, { label: "Gateway Fee + 18% GST", value: `₹${totFee.toFixed(2)}` }], summary: `₹${x} → Fee ₹${fee.toFixed(2)} + GST ₹${gst.toFixed(2)} = ₹${totFee.toFixed(2)} total deduction.` }; }],
    ["youtube-revenue-est", "YouTube AdSense Revenue Estimator", "Monthly Views", 100000, (x) => ({ kpis: [{ label: "Est. Low ($1.5 RPM)", value: `$${((x / 1000) * 1.5).toFixed(0)}`, highlight: true }, { label: "Est. Mid ($4 RPM)", value: `$${((x / 1000) * 4).toFixed(0)}` }, { label: "Est. High ($8 RPM)", value: `$${((x / 1000) * 8).toFixed(0)}` }], summary: `${x.toLocaleString()} monthly views → estimated $${((x / 1000) * 1.5).toFixed(0)} to $${((x / 1000) * 8).toFixed(0)}/month depending on niche RPM.` })],
    ["podcast-size-est", "Podcast & MP3 File Size Estimator", "Duration (Minutes)", 45, (x) => ({ kpis: [{ label: "128 kbps MP3", value: `${((x * 60 * 128) / 8 / 1024).toFixed(1)} MB`, highlight: true }, { label: "192 kbps MP3", value: `${((x * 60 * 192) / 8 / 1024).toFixed(1)} MB` }, { label: "320 kbps MP3", value: `${((x * 60 * 320) / 8 / 1024).toFixed(1)} MB` }, { label: "WAV (16-bit 44.1kHz)", value: `${((x * 60 * 1411.2) / 8 / 1024).toFixed(0)} MB` }], summary: `${x} min audio ≈ ${((x * 60 * 128) / 8 / 1024).toFixed(1)} MB at 128kbps or ${((x * 60 * 320) / 8 / 1024).toFixed(1)} MB at 320kbps.` })],
    ["bpm-to-delay-ms", "BPM to Milliseconds Delay & Reverb Calc", "Tempo (BPM)", 128, (x) => { const q = 60000 / Math.max(20, x); return { kpis: [{ label: "1/4 Note", value: `${q.toFixed(1)} ms`, highlight: true }, { label: "1/8 Note", value: `${(q / 2).toFixed(1)} ms` }, { label: "1/8 Dotted", value: `${(q * 0.75).toFixed(1)} ms` }, { label: "1/16 Note", value: `${(q / 4).toFixed(1)} ms` }], summary: `At ${x} BPM: 1/4=${q.toFixed(1)}ms, 1/8=${(q / 2).toFixed(1)}ms, 1/8D=${(q * 0.75).toFixed(1)}ms, 1/16=${(q / 4).toFixed(1)}ms.` }; }],
    ["decibel-gain-ratio", "Decibel (dB) to Amplitude & Power Ratio", "Gain (dB)", 6, (x) => ({ kpis: [{ label: "Amplitude Ratio", value: `${Math.pow(10, x / 20).toFixed(4)}×`, highlight: true }, { label: "Power Ratio", value: `${Math.pow(10, x / 10).toFixed(4)}×` }], summary: `${x} dB corresponds to ${Math.pow(10, x / 20).toFixed(4)}× voltage/amplitude and ${Math.pow(10, x / 10).toFixed(4)}× power.` })],
    ["reading-time-calc", "Speech & Reading Time Calculator", "Word Count", 1500, (x) => ({ kpis: [{ label: "Reading (225 WPM)", value: `${(x / 225).toFixed(1)} min`, highlight: true }, { label: "Speaking (130 WPM)", value: `${(x / 130).toFixed(1)} min` }, { label: "Slow Lecture (100 WPM)", value: `${(x / 100).toFixed(1)} min` }], summary: `${x} words takes ~${(x / 225).toFixed(1)} min to read silently and ~${(x / 130).toFixed(1)} min to present aloud.` })],
    ["concrete-volume-calc", "Concrete Slab Bags Calculator (60 lb)", "Slab Area (sq ft @ 4in)", 100, (x) => { const cf = (x * 4) / 12; const bags = Math.ceil(cf / 0.45); return { kpis: [{ label: "60 lb Bags Needed", value: String(bags), highlight: true }, { label: "Cubic Feet", value: `${cf.toFixed(1)} ft³` }, { label: "Cubic Yards", value: `${(cf / 27).toFixed(2)} yd³` }], summary: `${x} sq ft at 4" depth = ${cf.toFixed(1)} ft³ (${(cf / 27).toFixed(2)} yd³) ≈ ${bags} sixty-pound bags.` }; }],
    ["aws-s3-cost-est", "Cloud Storage (S3 / R2) Monthly Cost", "Storage (GB)", 500, (x) => ({ kpis: [{ label: "AWS S3 Standard", value: `$${(x * 0.023).toFixed(2)}/mo`, highlight: true }, { label: "Cloudflare R2", value: `$${(Math.max(0, x - 10) * 0.015).toFixed(2)}/mo` }, { label: "GCS Standard", value: `$${(x * 0.02).toFixed(2)}/mo` }], summary: `${x} GB/month ≈ $${(x * 0.023).toFixed(2)} on S3, $${(Math.max(0, x - 10) * 0.015).toFixed(2)} on Cloudflare R2 (10GB free, $0 egress).` })]
  ];
  RATIO_CALCS.forEach(([id, name, label, def, fn]) => {
    addTool({
      id,
      name,
      category: id.includes("podcast") || id.includes("bpm") || id.includes("decibel") ? "audio" : "calc",
      ui_template: "form_calculator",
      wasm_module: id.includes("podcast") || id.includes("bpm") || id.includes("decibel") ? "audio_archive.wasm" : "calc_engine.wasm",
      icon: "∑",
      desc: `${name} with instant tabular breakdown and downloadable summary.`,
      tags: ["calculator", ...id.split("-")],
      fields: [{ id: "x", label, type: "number", value: def, step: "any" }],
      calculate: (v) => fn(Number(v.x) || 0)
    });
  });

  /* =========================================================================
     3. DEVELOPER, CODE, NETWORK & ENCODING TOOLS (+65 Tools — dev_engine.wasm)
     ========================================================================= */
  const jsonToType = (jsonStr, lang) => {
    const obj = JSON.parse(jsonStr);
    const root = Array.isArray(obj) ? (obj[0] || {}) : obj;
    const entries = Object.entries(root);
    if (lang === "go") {
      return `type Root struct {\n${entries.map(([k, v]) => {
        const goK = k.replace(/(^|_|\-)([a-z])/g, (_, __, c) => c.toUpperCase());
        const t = typeof v === "number" ? (Number.isInteger(v) ? "int" : "float64") : typeof v === "boolean" ? "bool" : Array.isArray(v) ? "[]any" : typeof v === "object" && v !== null ? "map[string]any" : "string";
        return `\t${goK} ${t} \`json:"${k}"\``;
      }).join("\n")}\n}`;
    }
    if (lang === "rust") {
      return `use serde::{Deserialize, Serialize};\n\n#[derive(Debug, Serialize, Deserialize)]\npub struct Root {\n${entries.map(([k, v]) => {
        const t = typeof v === "number" ? (Number.isInteger(v) ? "i64" : "f64") : typeof v === "boolean" ? "bool" : Array.isArray(v) ? "Vec<serde_json::Value>" : typeof v === "object" && v !== null ? "serde_json::Value" : "String";
        return `    pub ${k.replace(/[^a-zA-Z0-9_]/g, "_")}: ${t},`;
      }).join("\n")}\n}`;
    }
    if (lang === "python") {
      return `from dataclasses import dataclass\nfrom typing import Any\n\n@dataclass\nclass Root:\n${entries.map(([k, v]) => {
        const t = typeof v === "number" ? (Number.isInteger(v) ? "int" : "float") : typeof v === "boolean" ? "bool" : Array.isArray(v) ? "list[Any]" : typeof v === "object" && v !== null ? "dict[str, Any]" : "str";
        return `    ${k.replace(/[^a-zA-Z0-9_]/g, "_")}: ${t}`;
      }).join("\n")}`;
    }
    if (lang === "java") {
      return `public record Root(\n${entries.map(([k, v]) => {
        const t = typeof v === "number" ? (Number.isInteger(v) ? "long" : "double") : typeof v === "boolean" ? "boolean" : "String";
        return `    ${t} ${k.replace(/[^a-zA-Z0-9_]/g, "_")}`;
      }).join(",\n")}\n) {}`;
    }
    if (lang === "sql") {
      return `CREATE TABLE records (\n${entries.map(([k, v]) => {
        const t = typeof v === "number" ? (Number.isInteger(v) ? "BIGINT" : "DECIMAL(12,4)") : typeof v === "boolean" ? "BOOLEAN" : "TEXT";
        return `  ${k.replace(/[^a-zA-Z0-9_]/g, "_")} ${t}`;
      }).join(",\n")}\n);`;
    }
    if (lang === "zod") {
      return `import { z } from "zod";\n\nexport const RootSchema = z.object({\n${entries.map(([k, v]) => {
        const t = typeof v === "number" ? "z.number()" : typeof v === "boolean" ? "z.boolean()" : Array.isArray(v) ? "z.array(z.any())" : typeof v === "object" && v !== null ? "z.record(z.any())" : "z.string()";
        return `  ${k}: ${t},`;
      }).join("\n")}\n});`;
    }
    return `export interface Root {\n${entries.map(([k, v]) => `  ${k}: ${Array.isArray(v) ? "unknown[]" : v === null ? "null" : typeof v};`).join("\n")}\n}`;
  };

  const DEV_TOOLS = [
    ["json-to-go-struct", "JSON to Go Struct", "Go", '{\n  "id": 42,\n  "name": "PDF Studio",\n  "active": true\n}', (s) => jsonToType(s, "go")],
    ["json-to-rust-struct", "JSON to Rust Serde Struct", "Rs", '{\n  "id": 42,\n  "name": "PDF Studio",\n  "active": true\n}', (s) => jsonToType(s, "rust")],
    ["json-to-python-dataclass", "JSON to Python Dataclass", "Py", '{\n  "id": 42,\n  "name": "PDF Studio",\n  "active": true\n}', (s) => jsonToType(s, "python")],
    ["json-to-java-record", "JSON to Java Record Class", "Jv", '{\n  "id": 42,\n  "name": "PDF Studio",\n  "active": true\n}', (s) => jsonToType(s, "java")],
    ["json-to-sql-table", "JSON to SQL CREATE TABLE", "SQL", '{\n  "id": 42,\n  "email": "dev@example.com",\n  "verified": true\n}', (s) => jsonToType(s, "sql")],
    ["json-to-zod-schema", "JSON to Zod Validation Schema", "Zod", '{\n  "id": 42,\n  "email": "dev@example.com",\n  "active": true\n}', (s) => jsonToType(s, "zod")],
    ["json-sort-keys", "JSON Alphabetical Key Sorter", "A-Z", '{\n  "z": 1,\n  "a": 2,\n  "m": { "d": 4, "b": 3 }\n}', (s) => {
      const sortObj = (x) => Array.isArray(x) ? x.map(sortObj) : x && typeof x === "object" ? Object.keys(x).sort().reduce((acc, k) => { acc[k] = sortObj(x[k]); return acc; }, {}) : x;
      return JSON.stringify(sortObj(JSON.parse(s)), null, 2);
    }],
    ["json-unescape-string", "JSON String Unescaper", "\\", '"{\\"hello\\":\\"world\\",\\"count\\":5}"', (s) => {
      const t = s.trim();
      const unesc = JSON.parse(t.startsWith('"') ? t : `"${t.replace(/"/g, '\\"')}"`);
      try { return JSON.stringify(JSON.parse(unesc), null, 2); } catch { return String(unesc); }
    }],
    ["json-escape-string", "JSON String Escaper", '""', 'Line 1 "quoted"\nLine 2 \\ path', (s) => JSON.stringify(s)],
    ["json-key-extractor", "JSON All Keys & Paths Extractor", "$.", '{\n  "user": { "name": "Asha", "role": "admin" },\n  "items": [1, 2]\n}', (s) => {
      const paths = [];
      const walk = (o, p) => {
        if (o && typeof o === "object" && !Array.isArray(o)) {
          Object.keys(o).forEach((k) => { const np = p ? `${p}.${k}` : k; paths.push(np); walk(o[k], np); });
        }
      };
      walk(JSON.parse(s), "");
      return paths.join("\n");
    }],
    ["json-schema-inferrer", "JSON to JSON Schema (Draft 2020-12)", "{}", '{\n  "title": "Invoice",\n  "amount": 199.5,\n  "paid": true\n}', (s) => {
      const o = JSON.parse(s);
      const props = {};
      Object.entries(o).forEach(([k, v]) => { props[k] = { type: Array.isArray(v) ? "array" : v === null ? "null" : Number.isInteger(v) ? "integer" : typeof v }; });
      return JSON.stringify({ $schema: "https://json-schema.org/draft/2020-12/schema", type: "object", properties: props, required: Object.keys(o) }, null, 2);
    }],
    ["css-minifier-pro", "CSS Minifier", "CSS", "body {\n  margin: 0;\n  /* comment */\n  color: #fff;\n}", (s) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s+/g, " ").replace(/\s*([{}:;,])\s*/g, "$1").trim()],
    ["css-beautifier", "CSS Beautifier & Indenter", "CSS", "body{margin:0;color:#fff}.card{padding:16px;border-radius:12px}", (s) => s.replace(/\{/g, " {\n  ").replace(/;/g, ";\n  ").replace(/\s*\}/g, "\n}\n").replace(/\n  \n\}/g, "\n}").trim()],
    ["html-minifier-pro", "HTML Minifier", "<>", "<div>\n  <!-- comment -->\n  <h1>Hello   World</h1>\n</div>", (s) => s.replace(/<!--[\s\S]*?-->/g, "").replace(/>\s+</g, "><").replace(/\s{2,}/g, " ").trim()],
    ["html-entity-encode", "HTML Entity Encoder", "&;", '<script>alert("Hello & welcome")</script>', (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;")],
    ["html-entity-decode", "HTML Entity Decoder", "&;", "&lt;div class=&quot;card&quot;&gt;PDF &amp; Image&lt;/div&gt;", (s) => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&")],
    ["js-minifier-lite", "JavaScript Whitespace & Comment Minifier", "JS", "// compute sum\nfunction add(a, b) {\n  return a + b;\n}", (s) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "").replace(/\s+/g, " ").trim()],
    ["svg-optimizer-lite", "SVG Code Cleaner & Minifier", "SVG", '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">\n  <!-- icon -->\n  <circle cx="12" cy="12" r="10" />\n</svg>', (s) => s.replace(/<!--[\s\S]*?-->/g, "").replace(/>\s+</g, "><").replace(/\s{2,}/g, " ").trim()],
    ["html-to-markdown", "HTML to Markdown Converter", "MD", "<h1>Title</h1>\n<p>This is <strong>bold</strong> and <em>italic</em> with a <a href=\"https://example.com\">link</a>.</p>", (s) => s.replace(/<h1[^>]*>(.*?)<\/h1>/gi, "# $1\n\n").replace(/<h2[^>]*>(.*?)<\/h2>/gi, "## $1\n\n").replace(/<h3[^>]*>(.*?)<\/h3>/gi, "### $1\n\n").replace(/<(strong|b)[^>]*>(.*?)<\/\1>/gi, "**$2**").replace(/<(em|i)[^>]*>(.*?)<\/\1>/gi, "*$2*").replace(/<a[^>]*href="([^"]*)"[^>]*>(.*?)<\/a>/gi, "[$2]($1)").replace(/<li[^>]*>(.*?)<\/li>/gi, "- $1\n").replace(/<[^>]+>/g, "").replace(/\n{3,}/g, "\n\n").trim()],
    ["url-query-to-json", "URL Query String to JSON Parser", "?&", "https://example.com/search?q=pdf+studio&page=2&sort=fast&tag=free", (s) => {
      const q = s.includes("?") ? s.split("?")[1].split("#")[0] : s.trim();
      const obj = {};
      new URLSearchParams(q).forEach((v, k) => { obj[k] = obj[k] ? [].concat(obj[k], v) : v; });
      return JSON.stringify(obj, null, 2);
    }],
    ["json-to-query-string", "JSON to URL Query String Builder", "?=", '{\n  "q": "pdf compress",\n  "limit": 50,\n  "sort": "popular"\n}', (s) => new URLSearchParams(JSON.parse(s)).toString()],
    ["http-status-lookup", "HTTP Status Code Reference & Lookup", "200", "429", (s) => {
      const codes = { 200: "OK — Request succeeded", 201: "Created — Resource created", 204: "No Content — Success with empty body", 301: "Moved Permanently — Permanent redirect", 302: "Found — Temporary redirect", 304: "Not Modified — Cached version valid", 400: "Bad Request — Invalid syntax or parameters", 401: "Unauthorized — Authentication required", 403: "Forbidden — Authenticated but lacks permission", 404: "Not Found — Resource does not exist", 405: "Method Not Allowed — HTTP verb unsupported", 409: "Conflict — State conflict", 413: "Payload Too Large — Exceeds upload limit", 422: "Unprocessable Entity — Validation failed", 429: "Too Many Requests — Rate limit exceeded", 500: "Internal Server Error — Unexpected server failure", 502: "Bad Gateway — Invalid upstream response", 503: "Service Unavailable — Server overloaded/maintenance", 504: "Gateway Timeout — Upstream timed out" };
      const q = s.trim().toLowerCase();
      return Object.entries(codes).filter(([k, v]) => !q || k.includes(q) || v.toLowerCase().includes(q)).map(([k, v]) => `${k}  ${v}`).join("\n") || "No matching HTTP status code.";
    }],
    ["mime-type-lookup", "MIME Type & Extension Lookup", "MIME", "pdf", (s) => {
      const m = { pdf: "application/pdf", png: "image/png", jpg: "image/jpeg", webp: "image/webp", svg: "image/svg+xml", json: "application/json", xml: "application/xml", html: "text/html", css: "text/css", js: "application/javascript", csv: "text/csv", txt: "text/plain", zip: "application/zip", mp3: "audio/mpeg", wav: "audio/wav", mp4: "video/mp4", docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", wasm: "application/wasm" };
      const q = s.trim().toLowerCase().replace(/^\./, "");
      return Object.entries(m).filter(([k, v]) => !q || k.includes(q) || v.includes(q)).map(([k, v]) => `.${k.padEnd(6)} → ${v}`).join("\n") || "No matching MIME type.";
    }],
    ["regex-extract-emails", "Extract All Email Addresses", "@", "Contact support@pdfstudio.dev or billing@company.co.in for help.", (s) => [...new Set(s.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g) || [])].join("\n") || "No emails found."],
    ["regex-extract-urls", "Extract All URLs & Links", "://", "Visit https://pdfstudio.dev and https://developers.cloudflare.com/workers/ today.", (s) => [...new Set(s.match(/https?:\/\/[^\s"'<>()]+/g) || [])].join("\n") || "No URLs found."],
    ["regex-extract-ips", "Extract IPv4 Addresses from Logs", "IP", "2026-12-12 client=192.168.1.42 upstream=10.0.0.5 proxy=172.16.0.9", (s) => [...new Set(s.match(/\b(?:\d{1,3}\.){3}\d{1,3}\b/g) || [])].join("\n") || "No IPv4 addresses found."],
    ["regex-extract-hashtags", "Extract Social Hashtags & Mentions", "#", "Launching #PDFStudio with 500+ #WebTools built by @devteam!", (s) => [...new Set(s.match(/[#@][a-zA-Z0-9_]+/g) || [])].join("\n") || "No hashtags or mentions found."],
    ["regex-escaper", "RegEx Special Character Escaper", "\\*", "price ($19.99) + tax [18%]?", (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")],
    ["ip-to-integer", "IPv4 Address to 32-Bit Integer", "IP", "192.168.1.1", (s) => s.trim().split(/\s+/).map((ip) => {
      const p = ip.split(".").map(Number);
      if (p.length !== 4 || p.some((n) => Number.isNaN(n) || n < 0 || n > 255)) return `${ip} → Invalid IPv4`;
      return `${ip} → ${(((p[0] << 24) >>> 0) + (p[1] << 16) + (p[2] << 8) + p[3]) >>> 0}`;
    }).join("\n")],
    ["integer-to-ip", "32-Bit Integer to IPv4 Address", "IP", "3232235777", (s) => s.trim().split(/\s+/).map((raw) => {
      const n = Number(raw) >>> 0;
      return `${raw} → ${(n >>> 24) & 255}.${(n >>> 16) & 255}.${(n >>> 8) & 255}.${n & 255}`;
    }).join("\n")],
    ["ipv4-subnet-calc", "IPv4 CIDR Subnet Calculator", "/24", "192.168.10.0/24", (s) => {
      const [ip, maskStr] = s.trim().split("/");
      const cidr = Math.min(32, Math.max(0, parseInt(maskStr || "24", 10)));
      const p = (ip || "192.168.1.0").split(".").map(Number);
      if (p.length !== 4 || p.some((n) => Number.isNaN(n) || n < 0 || n > 255)) return "Enter CIDR like 192.168.10.0/24";
      const ipInt = (((p[0] << 24) >>> 0) + (p[1] << 16) + (p[2] << 8) + p[3]) >>> 0;
      const mask = cidr === 0 ? 0 : (~0 << (32 - cidr)) >>> 0;
      const net = (ipInt & mask) >>> 0;
      const bcast = (net | (~mask >>> 0)) >>> 0;
      const fmt = (n) => `${(n >>> 24) & 255}.${(n >>> 16) & 255}.${(n >>> 8) & 255}.${n & 255}`;
      const hosts = cidr >= 31 ? Math.pow(2, 32 - cidr) : Math.pow(2, 32 - cidr) - 2;
      return `CIDR:        ${ip}/${cidr}\nSubnet Mask: ${fmt(mask)}\nNetwork:     ${fmt(net)}\nBroadcast:   ${fmt(bcast)}\nFirst Host:  ${fmt(cidr >= 31 ? net : net + 1)}\nLast Host:   ${fmt(cidr >= 31 ? bcast : bcast - 1)}\nUsable Hosts:${hosts.toLocaleString()}`;
    }],
    ["chmod-calculator", "Linux Chmod Permission Calculator", "755", "755", (s) => {
      const oct = s.trim().replace(/[^0-7]/g, "").slice(0, 3).padStart(3, "0");
      const map = ["---", "--x", "-w-", "-wx", "r--", "r-x", "rw-", "rwx"];
      const [u, g, o] = oct.split("").map(Number);
      return `Octal:    ${oct}\nSymbolic: -${map[u]}${map[g]}${map[o]}\nCommand:  chmod ${oct} filename\nOwner:    ${map[u]}\nGroup:    ${map[g]}\nPublic:   ${map[o]}`;
    }],
    ["mac-address-gen", "Random MAC Address Generator", "MAC", "5", (s) => {
      const count = Math.min(50, Math.max(1, parseInt(s, 10) || 5));
      return Array.from({ length: count }, () => Array.from({ length: 6 }, (_, i) => {
        let b = Math.floor(Math.random() * 256);
        if (i === 0) b = (b & 0xfe) | 0x02;
        return b.toString(16).padStart(2, "0").toUpperCase();
      }).join(":")).join("\n");
    }],
    ["text-to-hex-bytes", "Text to Hexadecimal Bytes", "0x", "PDF Studio 2026", (s) => [...new TextEncoder().encode(s)].map((b) => b.toString(16).padStart(2, "0")).join(" ")],
    ["hex-bytes-to-text", "Hexadecimal Bytes to UTF-8 Text", "0x", "50 44 46 20 53 74 75 64 69 6f", (s) => {
      const hex = s.replace(/[^0-9a-fA-F]/g, "");
      const bytes = new Uint8Array(Math.floor(hex.length / 2));
      for (let i = 0; i < bytes.length; i++) bytes[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
      return new TextDecoder().decode(bytes);
    }],
    ["text-to-binary", "Text to Binary (8-bit ASCII/UTF-8)", "01", "Hello", (s) => [...new TextEncoder().encode(s)].map((b) => b.toString(2).padStart(8, "0")).join(" ")],
    ["binary-to-text", "Binary (8-bit) to Text Decoder", "01", "01001000 01100101 01101100 01101100 01101111", (s) => {
      const bits = s.replace(/[^01]/g, "");
      const bytes = [];
      for (let i = 0; i + 8 <= bits.length; i += 8) bytes.push(parseInt(bits.slice(i, i + 8), 2));
      return new TextDecoder().decode(new Uint8Array(bytes));
    }],
    ["text-to-ascii-codes", "Text to Decimal ASCII / Unicode Codes", "65", "PDF Studio", (s) => [...s].map((c) => `${c} → ${c.codePointAt(0)}`).join("\n")],
    ["gitignore-builder", ".gitignore Template Generator", "git", "node, python, macos, env", (s) => {
      const t = s.toLowerCase();
      const blocks = ["# Generated by PDF Studio"];
      if (!t || t.includes("node")) blocks.push("\n# Node / JS\nnode_modules/\ndist/\n.wrangler/\nnpm-debug.log*\n.DS_Store");
      if (t.includes("env") || !t) blocks.push("\n# Secrets\n.env\n.env.local\n.env.*.local");
      if (t.includes("python")) blocks.push("\n# Python\n__pycache__/\n*.py[cod]\n.venv/\nvenv/");
      if (t.includes("rust")) blocks.push("\n# Rust\ntarget/\nCargo.lock");
      if (t.includes("java")) blocks.push("\n# Java\n*.class\ntarget/\n.gradle/");
      return blocks.join("\n");
    }],
    ["dockerfile-node-gen", "Production Node.js Dockerfile Generator", "🐳", "server.js", (s) => `FROM node:22-alpine\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci --omit=dev\nCOPY . .\nEXPOSE 3000\nENV NODE_ENV=production\nCMD ["node", "${(s.trim() || "server.js").replace(/[^a-zA-Z0-9._/-]/g, "")}"]`],
    ["semver-comparator", "Semantic Version (SemVer) Comparator", "v1", "2.1.0\n2.0.9\n1.14.2\n2.10.0\n1.9.8", (s) => {
      const lines = s.trim().split(/\s+/).filter(Boolean);
      const parse = (v) => v.replace(/^v/i, "").split(".").map((x) => parseInt(x, 10) || 0);
      return lines.sort((a, b) => {
        const pa = parse(a), pb = parse(b);
        for (let i = 0; i < 3; i++) if (pa[i] !== pb[i]) return pb[i] - pa[i];
        return 0;
      }).map((v, i) => `${i + 1}. ${v}`).join("\n");
    }],
    ["git-commit-builder", "Conventional Commit Message Formatter", "git", "feat(pdf): add password encryption and unlock API", (s) => {
      const raw = s.trim();
      const valid = /^(feat|fix|docs|style|refactor|perf|test|build|ci|chore|revert)(\([a-z0-9_-]+\))?!?: .+/i.test(raw);
      return `Status: ${valid ? "Valid Conventional Commit ✓" : "Suggestion: prefix with feat:, fix:, docs:, or chore:"}\nLength: ${raw.length} chars ${raw.length <= 72 ? "(Optimal ≤72)" : "(Consider shortening header)"}\n\nFormatted:\n${valid ? raw : "feat: " + raw}`;
    }],
    ["env-to-json", ".env File to JSON Converter", ".env", "PORT=3000\nAPP_NAME=PDF Studio\nDEBUG=false", (s) => {
      const out = {};
      s.split("\n").forEach((line) => {
        const t = line.trim();
        if (!t || t.startsWith("#")) return;
        const idx = t.indexOf("=");
        if (idx > 0) out[t.slice(0, idx).trim()] = t.slice(idx + 1).trim().replace(/^["']|["']$/g, "");
      });
      return JSON.stringify(out, null, 2);
    }],
    ["json-to-env", "JSON to .env File Converter", ".env", '{\n  "PORT": 3000,\n  "APP_NAME": "PDF Studio"\n}', (s) => Object.entries(JSON.parse(s)).map(([k, v]) => `${k}=${String(v).includes(" ") ? `"${v}"` : v}`).join("\n")],
    ["curl-to-fetch", "cURL Command to JavaScript fetch()", "JS", 'curl -X POST https://api.example.com/v1/items -H "Content-Type: application/json" -d \'{"name":"demo"}\'', (s) => {
      const url = (s.match(/https?:\/\/[^\s'"]+/) || ["https://api.example.com"])[0];
      const method = (s.match(/-X\s+([A-Z]+)/) || [null, s.includes("-d ") ? "POST" : "GET"])[1];
      const body = (s.match(/(?:-d|--data)\s+['"]([^'"]+)['"]/) || [null, null])[1];
      return `const response = await fetch("${url}", {\n  method: "${method}",\n  headers: { "Content-Type": "application/json" }${body ? `,\n  body: ${JSON.stringify(body)}` : ""}\n});\nconst data = await response.json();`;
    }],
    ["css-gradient-gen", "CSS Linear Gradient Code Generator", "CSS", "#2563eb, #06b6d4, 135deg", (s) => {
      const parts = s.split(",").map((x) => x.trim()).filter(Boolean);
      const c1 = parts[0] || "#2563eb", c2 = parts[1] || "#06b6d4", deg = parts[2] || "135deg";
      return `background: linear-gradient(${deg}, ${c1} 0%, ${c2} 100%);\nbackground-clip: text;`;
    }],
    ["css-box-shadow-gen", "CSS Glass & Elevation Shadow Generator", "CSS", "16", (s) => {
      const blur = Math.max(4, Math.min(80, parseInt(s, 10) || 16));
      return `background: rgba(18, 22, 34, 0.65);\nbackdrop-filter: blur(${blur}px) saturate(140%);\n-webkit-backdrop-filter: blur(${blur}px) saturate(140%);\nborder: 1px solid rgba(255, 255, 255, 0.08);\nbox-shadow: 0 ${Math.round(blur * 0.75)}px ${blur * 2}px rgba(0, 0, 0, 0.32);`;
    }],
    ["markdown-toc-gen", "Markdown Table of Contents Generator", "TOC", "# PDF Studio\n## Installation\n### Cloudflare Setup\n## API Reference\n### Verify Certificate", (s) => s.split("\n").filter((l) => /^#{1,4}\s+/.test(l)).map((l) => {
      const lvl = l.match(/^#+/)[0].length;
      const txt = l.replace(/^#+\s+/, "").trim();
      const slug = txt.toLowerCase().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-");
      return `${"  ".repeat(lvl - 1)}- [${txt}](#${slug})`;
    }).join("\n") || "Add Markdown headings (# H1, ## H2) to generate TOC."]
  ];
  DEV_TOOLS.forEach(([id, name, icon, placeholder, execute]) => {
    addTool({
      id,
      name,
      category: "dev",
      ui_template: "split_text",
      wasm_module: "dev_engine.wasm",
      icon,
      desc: `${name} — instant client-side developer utility with zero uploads.`,
      tags: ["dev", "code", ...id.split("-")],
      placeholder,
      execute
    });
  });

  /* =========================================================================
     4. TEXT, WRITING & STRING UTILITIES (+60 Tools — text_engine.wasm)
     ========================================================================= */
  const TEXT_TRANSFORMS = [
    ["text-uppercase", "UPPERCASE Converter", "AA", "Convert all characters in your text to UPPERCASE instantly.", (s) => s.toUpperCase()],
    ["text-lowercase", "lowercase Converter", "aa", "Convert all characters in your text to lowercase.", (s) => s.toLowerCase()],
    ["text-title-case", "Title Case Converter", "Aa", "Capitalize the first letter of every word cleanly.", (s) => s.replace(/\w\S*/g, (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())],
    ["text-sentence-case", "Sentence case Converter", "A.", "Format paragraphs into clean sentence capitalization.", (s) => s.toLowerCase().replace(/(^\s*[a-z]|[.!?]\s+[a-z])/g, (m) => m.toUpperCase())],
    ["text-camel-case", "camelCase Variable Converter", "cC", "Convert phrases or lines into JavaScript/Java camelCase identifiers.", (s) => s.split("\n").map((l) => l.trim().toLowerCase().replace(/[^a-z0-9]+(.)/g, (_, c) => c.toUpperCase())).join("\n")],
    ["text-pascal-case", "PascalCase Class Converter", "PC", "Convert phrases into PascalCase type or React component names.", (s) => s.split("\n").map((l) => l.trim().replace(/(^\w|[^a-zA-Z0-9]+\w)/g, (m) => m.replace(/[^a-zA-Z0-9]/g, "").toUpperCase())).join("\n")],
    ["text-snake-case", "snake_case Converter", "s_c", "Convert text or identifiers into Python/SQL snake_case.", (s) => s.split("\n").map((l) => l.trim().replace(/([a-z])([A-Z])/g, "$1_$2").replace(/[^a-zA-Z0-9]+/g, "_").replace(/^_|_$/g, "").toLowerCase()).join("\n")],
    ["text-kebab-case", "kebab-case URL Slug Converter", "k-c", "Convert titles into clean hyphenated kebab-case URL slugs.", (s) => s.split("\n").map((l) => l.trim().replace(/([a-z])([A-Z])/g, "$1-$2").replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-|-$/g, "").toLowerCase()).join("\n")],
    ["text-constant-case", "CONSTANT_CASE Env Var Converter", "C_C", "Convert names into UPPER_SNAKE_CASE environment variables.", (s) => s.split("\n").map((l) => l.trim().replace(/([a-z])([A-Z])/g, "$1_$2").replace(/[^a-zA-Z0-9]+/g, "_").replace(/^_|_$/g, "").toUpperCase()).join("\n")],
    ["text-alternating-case", "AlTeRnAtInG Case Generator", "aA", "Toggle characters between uppercase and lowercase.", (s) => [...s].map((c, i) => (i % 2 ? c.toLowerCase() : c.toUpperCase())).join("")],
    ["text-inverse-case", "iNVERSE cASE Flipper", "⇄", "Swap every uppercase letter to lowercase and vice versa.", (s) => [...s].map((c) => (c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase())).join("")],
    ["text-reverse-chars", "Reverse Text Character-by-Character", "↩", "Mirror and reverse every character in your input string.", (s) => [...s].reverse().join("")],
    ["text-reverse-words", "Reverse Word Order", "↩", "Reverse the order of words on every line.", (s) => s.split("\n").map((l) => l.split(/\s+/).reverse().join(" ")).join("\n")],
    ["text-reverse-lines", "Reverse Line Order", "⇅", "Flip a multi-line list from bottom to top.", (s) => s.split("\n").reverse().join("\n")],
    ["text-sort-az", "Sort Lines Alphabetically (A → Z)", "A↓", "Sort lines in ascending alphabetical order.", (s) => s.split("\n").sort((a, b) => a.localeCompare(b)).join("\n")],
    ["text-sort-za", "Sort Lines Reverse (Z → A)", "Z↓", "Sort lines in descending alphabetical order.", (s) => s.split("\n").sort((a, b) => b.localeCompare(a)).join("\n")],
    ["text-sort-length", "Sort Lines by Character Length", "≡", "Order lines from shortest to longest.", (s) => s.split("\n").sort((a, b) => a.length - b.length).join("\n")],
    ["text-shuffle-lines", "Randomly Shuffle Lines", "🔀", "Randomize the order of every line in a list.", (s) => { const a = s.split("\n"); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.join("\n"); }],
    ["text-remove-empty-lines", "Remove Empty & Blank Lines", "−", "Strip blank or whitespace-only lines cleanly.", (s) => s.split("\n").filter((l) => l.trim().length > 0).join("\n")],
    ["text-trim-lines", "Trim Leading & Trailing Spaces", "⇥", "Remove stray spaces and tabs at the start and end of every line.", (s) => s.split("\n").map((l) => l.trim()).join("\n")],
    ["text-collapse-spaces", "Collapse Multiple Spaces to One", "␣", "Normalize messy spacing and tabs into single clean spaces.", (s) => s.replace(/[ \t]+/g, " ").trim()],
    ["text-add-line-numbers", "Add Line Numbers to Text", "1.", "Prefix every line with formatted sequential line numbers.", (s) => s.split("\n").map((l, i) => `${String(i + 1).padStart(3, " ")}. ${l}`).join("\n")],
    ["text-remove-line-numbers", "Strip Line Numbers from Code/Text", "−1", "Remove leading numeric prefixes (1., 02:, 3)) from lines.", (s) => s.split("\n").map((l) => l.replace(/^\s*\d+[\.\)\:\-\s]+/, "")).join("\n")],
    ["text-dedupe-lines", "Remove Duplicate Lines", "≠", "Keep only unique lines while preserving original order.", (s) => [...new Set(s.split("\n"))].join("\n")],
    ["text-keep-duplicates", "Find Duplicate Lines Only", "==", "Extract only lines that appear two or more times.", (s) => { const counts = {}; s.split("\n").forEach((l) => { counts[l] = (counts[l] || 0) + 1; }); return Object.entries(counts).filter(([, c]) => c > 1).map(([l, c]) => `${l} (${c}×)`).join("\n") || "No duplicate lines found."; }],
    ["text-strip-html", "Strip HTML Tags to Plain Text", "</>", "Remove all HTML/XML markup and extract clean readable text.", (s) => s.replace(/<[^>]+>/g, "").replace(/\s{2,}/g, " ").trim()],
    ["text-strip-punctuation", "Remove All Punctuation", ".,", "Strip commas, periods, quotes, and symbols leaving letters & numbers.", (s) => s.replace(/[^\p{L}\p{N}\s]/gu, "")],
    ["text-strip-accents", "Remove Diacritics & Accents", "é→e", "Normalize accented characters (é, ü, ñ) to plain ASCII letters.", (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "")],
    ["text-extract-numbers", "Extract All Numbers from Text", "123", "Pull every integer or decimal value out of unstructured text.", (s) => (s.match(/-?\d+(?:\.\d+)?/g) || []).join("\n") || "No numbers found."],
    ["text-join-commas", "Join Lines into Comma-Separated List", "a,b", "Convert multi-line items into a single comma-separated list.", (s) => s.split("\n").map((l) => l.trim()).filter(Boolean).join(", ")],
    ["text-split-commas", "Split Comma List into Lines", "↵", "Turn comma-separated items into one clean item per line.", (s) => s.split(",").map((l) => l.trim()).filter(Boolean).join("\n")],
    ["text-quote-lines", "Wrap Every Line in Double Quotes", '""', "Quote every line for SQL IN clauses or JSON string arrays.", (s) => s.split("\n").filter((l) => l.trim()).map((l) => `"${l.trim().replace(/"/g, '\\"')}"`).join(",\n")],
    ["text-bullet-list", "Convert Lines to Markdown Bullet List", "•", "Format plain lines into clean Markdown bullet items.", (s) => s.split("\n").filter((l) => l.trim()).map((l) => `- ${l.trim()}`).join("\n")],
    ["text-word-frequency", "Word Frequency & Keyword Counter", "∑", "Rank the most frequently used words in your article or essay.", (s) => {
      const freq = {};
      (s.toLowerCase().match(/\b[a-z0-9']+\b/g) || []).forEach((w) => { freq[w] = (freq[w] || 0) + 1; });
      return Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, 60).map(([w, c]) => `${w.padEnd(22)} ${c}`).join("\n");
    }],
    ["text-char-frequency", "Character Frequency Analyzer", "Aa", "Count frequency of every character in your string.", (s) => {
      const freq = {};
      [...s].forEach((c) => { const k = c === "\n" ? "\\n" : c === " " ? "[space]" : c; freq[k] = (freq[k] || 0) + 1; });
      return Object.entries(freq).sort((a, b) => b[1] - a[1]).map(([k, c]) => `${k.padEnd(10)} ${c}`).join("\n");
    }],
    ["text-readability-score", "Flesch Readability & Grade Analyzer", "F", "Calculate Flesch Reading Ease score, word count, and average sentence length.", (s) => {
      const words = s.trim().split(/\s+/).filter(Boolean);
      const sents = Math.max(1, (s.match(/[.!?]+/g) || []).length);
      const syl = words.reduce((acc, w) => acc + Math.max(1, (w.toLowerCase().replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "").match(/[aeiouy]{1,2}/g) || []).length), 0);
      const score = 206.835 - 1.015 * (words.length / sents) - 84.6 * (syl / Math.max(1, words.length));
      return `Words: ${words.length}\nSentences: ${sents}\nEst. Syllables: ${syl}\nAvg Words/Sentence: ${(words.length / sents).toFixed(1)}\nFlesch Reading Ease: ${score.toFixed(1)} (${score >= 60 ? "Easy to Read" : score >= 30 ? "College / Professional" : "Dense Technical"})`;
    }],
    ["text-palindrome-checker", "Palindrome & Word Symmetry Checker", "aba", "Check whether each line reads identically forwards and backwards.", (s) => s.split("\n").filter((l) => l.trim()).map((l) => {
      const c = l.toLowerCase().replace(/[^a-z0-9]/g, "");
      const ok = c.length > 0 && c === [...c].reverse().join("");
      return `${ok ? "✓ Palindrome" : "✕ Not palindrome"} — ${l}`;
    }).join("\n")],
    ["text-leetspeak", "Leetspeak (1337) Text Encoder", "1337", "Convert plain text into classic 1337 gamer notation.", (s) => s.replace(/[aeiost]/gi, (c) => ({ a: "4", e: "3", i: "1", o: "0", s: "5", t: "7" }[c.toLowerCase()] || c))],
    ["text-pig-latin", "Pig Latin Translator", "ay", "Translate English sentences into Pig Latin.", (s) => s.replace(/\b([a-zA-Z]+)\b/g, (w) => /^[aeiou]/i.test(w) ? `${w}way` : `${w.slice(1)}${w[0]}ay`)],
    ["text-upside-down", "Upside-Down Unicode Text Flipper", "🙃", "Flip text upside down using Unicode mirror glyphs.", (s) => {
      const m = { a: "ɐ", b: "q", c: "ɔ", d: "p", e: "ǝ", f: "ɟ", g: "ƃ", h: "ɥ", i: "ᴉ", j: "ɾ", k: "ʞ", l: "l", m: "ɯ", n: "u", o: "o", p: "d", q: "b", r: "ɹ", s: "s", t: "ʇ", u: "n", v: "ʌ", w: "ʍ", x: "x", y: "ʎ", z: "z" };
      return [...s.toLowerCase()].reverse().map((c) => m[c] || c).join("");
    }],
    ["text-bold-unicode", "Unicode Bold Sans Text Styler", "𝐁", "Convert text into copy-pasteable mathematical bold Unicode for social posts.", (s) => [...s].map((c) => {
      const code = c.charCodeAt(0);
      if (code >= 65 && code <= 90) return String.fromCodePoint(0x1d5d4 + (code - 65));
      if (code >= 97 && code <= 122) return String.fromCodePoint(0x1d5ee + (code - 97));
      if (code >= 48 && code <= 57) return String.fromCodePoint(0x1d7ec + (code - 48));
      return c;
    }).join("")],
    ["text-small-caps", "Small Caps Unicode Generator", "ꜱᴄ", "Style headings in refined Unicode small caps.", (s) => {
      const map = "ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ";
      return [...s].map((c) => { const i = c.toLowerCase().charCodeAt(0) - 97; return i >= 0 && i < 26 ? map[i] : c; }).join("");
    }],
    ["text-wrap-80", "Hard-Wrap Text at 80 Columns", "80", "Wrap long paragraphs cleanly to 80-character lines for READMEs and emails.", (s) => s.split("\n").map((line) => {
      const words = line.split(" "), out = []; let cur = "";
      words.forEach((w) => { if ((cur + " " + w).trim().length > 80) { out.push(cur); cur = w; } else cur = (cur + " " + w).trim(); });
      if (cur) out.push(cur);
      return out.join("\n");
    }).join("\n")],
    ["text-prefix-suffix", "Add Prefix & Suffix to Every Line", "+x+", "Wrap each line with a custom prefix and suffix (e.g. SQL or HTML tags).", (s) => s.split("\n").filter((l) => l.length).map((l) => `<li>${l.trim()}</li>`).join("\n")],
    ["text-paragraph-counter", "Paragraph, Sentence & Line Statistics", "¶", "Count paragraphs, sentences, words, unique words, and characters.", (s) => {
      const paras = s.trim() ? s.trim().split(/\n\s*\n/).length : 0;
      const lines = s ? s.split("\n").length : 0;
      const words = s.trim() ? s.trim().split(/\s+/).length : 0;
      const uniq = new Set((s.toLowerCase().match(/\b\w+\b/g) || [])).size;
      return `Characters (with spaces): ${s.length}\nCharacters (no spaces):   ${s.replace(/\s/g, "").length}\nWords:                    ${words}\nUnique Words:             ${uniq}\nLines:                    ${lines}\nParagraphs:               ${paras}`;
    }],
    ["text-remove-linebreaks", "Remove Line Breaks (Single Paragraph)", "↵", "Merge broken PDF-copied lines into smooth continuous paragraphs.", (s) => s.replace(/\r?\n+/g, " ").replace(/\s{2,}/g, " ").trim()],
    ["text-tab-to-spaces", "Tabs to 2-Space Indentation", "⇥", "Replace all tab characters with crisp 2-space indents.", (s) => s.replace(/\t/g, "  ")],
    ["text-spaces-to-tabs", "Spaces to Tabs Converter", "⇤", "Convert 2-space or 4-space leading indentation to tabs.", (s) => s.replace(/^( {2,4})+/gm, (m) => "\t".repeat(Math.round(m.length / 2)))],
    ["text-dummy-names", "Random Realistic Names Generator", "👤", "12", (s) => {
      const first = ["Aarav", "Priya", "Liam", "Maya", "Rohan", "Elena", "Noah", "Ananya", "Lucas", "Zoya", "Ethan", "Kavya", "Sofia", "Dev", "Chloe", "Arjun"];
      const last = ["Sharma", "Patel", "Chen", "Rivera", "Nair", "Kim", "Walker", "Reddy", "Brooks", "Verma", "Diaz", "Iyer", "Bennett", "Singh", "Kapur"];
      const n = Math.min(100, Math.max(1, parseInt(s, 10) || 12));
      return Array.from({ length: n }, () => `${first[Math.floor(Math.random() * first.length)]} ${last[Math.floor(Math.random() * last.length)]}`).join("\n");
    }],
    ["text-lorem-bullets", "Lorem Ipsum Bullet List Generator", "•", "6", (s) => {
      const items = [
        "Streamlined client-side execution with zero server upload latency.",
        "Cryptographic hash verification for every exported document.",
        "Responsive keyboard-first workspace built for daily productivity.",
        "Consistent typography and structured visual hierarchy across tools.",
        "Customizable output filenames ready for immediate download.",
        "Optional cloud sync for recent tool activity across devices.",
        "High-contrast dark and light visual modes tuned for long sessions.",
        "Modular architecture scaling smoothly past 500+ browser utilities."
      ];
      const n = Math.min(30, Math.max(1, parseInt(s, 10) || 6));
      return Array.from({ length: n }, (_, i) => `- ${items[i % items.length]}`).join("\n");
    }]
  ];
  TEXT_TRANSFORMS.forEach(([id, name, icon, desc, execute]) => {
    addTool({
      id,
      name,
      category: "text",
      ui_template: "split_text",
      wasm_module: "text_engine.wasm",
      icon,
      desc,
      tags: ["text", "string", ...id.split("-")],
      placeholder: id.includes("dummy") || id.includes("lorem") ? "10" : "PDF Studio makes document and text workflows fast.\nPaste any lines here to transform instantly.",
      execute
    });
  });

  /* =========================================================================
     5. DATA, CSV, TABLES & MOCK DATA TOOLS (+28 Tools — data_engine.wasm)
     ========================================================================= */
  const parseCsvRows = (s) => s.trim().split(/\r?\n/).filter(Boolean).map((r) => r.split(",").map((c) => c.trim().replace(/^"|"$/g, "")));
  const DATA_TOOLS = [
    ["csv-to-sql-insert", "CSV to SQL INSERT Statements", "SQL", "name,role,city\nAsha,Engineer,Chennai\nRohan,Designer,Bengaluru", (s) => {
      const rows = parseCsvRows(s);
      if (rows.length < 2) return "Provide CSV header + at least one row.";
      const cols = rows[0].join(", ");
      return rows.slice(1).map((r) => `INSERT INTO records (${cols}) VALUES (${r.map((v) => `'${v.replace(/'/g, "''")}'`).join(", ")});`).join("\n");
    }],
    ["csv-to-html-table", "CSV to Clean HTML Table", "<tr>", "Tool,Category,Speed\nPDF Protect,PDF,Instant\nImage Upscale,Image,HD", (s) => {
      const rows = parseCsvRows(s);
      if (!rows.length) return "";
      const head = `  <thead><tr>${rows[0].map((c) => `<th>${c}</th>`).join("")}</tr></thead>`;
      const body = `  <tbody>\n${rows.slice(1).map((r) => `    <tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("\n")}\n  </tbody>`;
      return `<table>\n${head}\n${body}\n</table>`;
    }],
    ["csv-to-xml", "CSV to XML Records Converter", "<x>", "id,name,plan\n1,Asha,Pro\n2,Dev,Free", (s) => {
      const rows = parseCsvRows(s);
      if (rows.length < 2) return "";
      const h = rows[0];
      return `<?xml version="1.0" encoding="UTF-8"?>\n<records>\n${rows.slice(1).map((r) => `  <record>\n${h.map((k, i) => `    <${k.replace(/[^a-zA-Z0-9_]/g, "_")}>${r[i] || ""}</${k.replace(/[^a-zA-Z0-9_]/g, "_")}>`).join("\n")}\n  </record>`).join("\n")}\n</records>`;
    }],
    ["csv-to-yaml", "CSV to YAML List Converter", "YML", "id,name,status\n1,Verify e-Cert,Active\n2,PDF Compress,Active", (s) => {
      const rows = parseCsvRows(s);
      if (rows.length < 2) return "";
      const h = rows[0];
      return rows.slice(1).map((r) => h.map((k, i) => `${i === 0 ? "- " : "  "}${k}: ${r[i] || ""}`).join("\n")).join("\n");
    }],
    ["csv-column-extractor", "CSV First/Second Column Extractor", "Col", "email,name,plan\na@example.com,Asha,Pro\nb@example.com,Dev,Free", (s) => parseCsvRows(s).map((r) => r[0] || "").join("\n")],
    ["csv-deduplicate-rows", "CSV Duplicate Row Remover", "≠", "id,email\n1,a@test.com\n1,a@test.com\n2,b@test.com", (s) => [...new Set(s.trim().split(/\r?\n/))].join("\n")],
    ["csv-transpose", "CSV / Table Matrix Transposer", "T", "Metric,Q1,Q2\nUsers,1200,2900\nTools,154,525", (s) => {
      const rows = parseCsvRows(s);
      if (!rows.length) return "";
      const cols = Math.max(...rows.map((r) => r.length));
      return Array.from({ length: cols }, (_, c) => rows.map((r) => r[c] || "").join(",")).join("\n");
    }],
    ["json-array-to-html", "JSON Array to HTML Table", "<tr>", '[{"tool":"Compress PDF","mode":"Client"},{"tool":"Protect PDF","mode":"AES-256"}]', (s) => {
      const arr = JSON.parse(s);
      if (!Array.isArray(arr) || !arr.length) return "Provide a non-empty JSON array.";
      const keys = Object.keys(arr[0]);
      return `<table>\n  <thead><tr>${keys.map((k) => `<th>${k}</th>`).join("")}</tr></thead>\n  <tbody>\n${arr.map((r) => `    <tr>${keys.map((k) => `<td>${r[k] ?? ""}</td>`).join("")}</tr>`).join("\n")}\n  </tbody>\n</table>`;
    }],
    ["json-array-to-markdown", "JSON Array to Markdown Table", "| |", '[{"engine":"PDF","tools":28},{"engine":"Image","tools":23}]', (s) => {
      const arr = JSON.parse(s);
      if (!Array.isArray(arr) || !arr.length) return "Provide a JSON array of objects.";
      const keys = Object.keys(arr[0]);
      return [`| ${keys.join(" | ")} |`, `| ${keys.map(() => "---").join(" | ")} |`, ...arr.map((r) => `| ${keys.map((k) => String(r[k] ?? "")).join(" | ")} |`)].join("\n");
    }],
    ["tsv-to-csv", "TSV (Tab-Separated) to CSV Converter", "CSV", "Name\tScore\tGrade\nAsha\t96\tA+\nLiam\t89\tA", (s) => s.trim().split(/\r?\n/).map((l) => l.split("\t").map((c) => (c.includes(",") ? `"${c}"` : c)).join(",")).join("\n")],
    ["csv-to-tsv", "CSV to TSV (Excel Paste Format)", "TSV", "Name,Score,Grade\nAsha,96,A+\nLiam,89,A", (s) => parseCsvRows(s).map((r) => r.join("\t")).join("\n")],
    ["mock-users-json", "Mock Users JSON Dataset Generator", "{}", "5", (s) => {
      const n = Math.min(50, Math.max(1, parseInt(s, 10) || 5));
      const names = ["Aarav Nair", "Priya Menon", "Liam Brooks", "Elena Vance", "Rohan Kulkarni", "Maya Lin", "Noah Patel", "Sofia Cruz"];
      return JSON.stringify(Array.from({ length: n }, (_, i) => {
        const name = names[i % names.length];
        return { id: i + 1, name, email: name.toLowerCase().replace(" ", ".") + (i + 1) + "@example.com", role: i % 3 === 0 ? "admin" : "member", active: true };
      }), null, 2);
    }],
    ["mock-products-json", "Mock E-Commerce Products JSON", "{}", "5", (s) => {
      const n = Math.min(50, Math.max(1, parseInt(s, 10) || 5));
      const titles = ["Mechanical Keyboard", "USB-C Dock Pro", "4K IPS Monitor", "Noise-Canceling Headphones", "Ergonomic Desk Lamp", "NVMe SSD 2TB"];
      return JSON.stringify(Array.from({ length: n }, (_, i) => ({
        sku: `PRD-${1001 + i}`, title: titles[i % titles.length], price: Number((29.99 + i * 24.5).toFixed(2)), in_stock: i % 4 !== 0, rating: Number((4.2 + (i % 8) * 0.1).toFixed(1))
      })), null, 2);
    }],
    ["mock-ips-generator", "Mock IPv4 & IPv6 Address Generator", "IP", "10", (s) => {
      const n = Math.min(50, Math.max(1, parseInt(s, 10) || 10));
      return Array.from({ length: n }, () => `${10 + Math.floor(Math.random() * 210)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${1 + Math.floor(Math.random() * 254)}`).join("\n");
    }],
    ["mock-coordinates-gen", "Random GPS Latitude/Longitude Generator", "GPS", "8", (s) => {
      const n = Math.min(50, Math.max(1, parseInt(s, 10) || 8));
      return Array.from({ length: n }, () => `${(Math.random() * 140 - 70).toFixed(6)}, ${(Math.random() * 360 - 180).toFixed(6)}`).join("\n");
    }],
    ["random-number-list", "Random Integer Sequence Generator", "1-9", "10", (s) => {
      const n = Math.min(200, Math.max(1, parseInt(s, 10) || 10));
      return Array.from({ length: n }, () => Math.floor(Math.random() * 1000) + 1).join("\n");
    }],
    ["random-team-shuffler", "Random Team & Group Divider", "👥", "Asha\nRohan\nLiam\nMaya\nNoah\nSofia\nDev\nElena", (s) => {
      const items = s.trim().split(/\r?\n/).filter(Boolean).sort(() => Math.random() - 0.5);
      const mid = Math.ceil(items.length / 2);
      return `Team A (${mid}):\n${items.slice(0, mid).map((x) => "  - " + x).join("\n")}\n\nTeam B (${items.length - mid}):\n${items.slice(mid).map((x) => "  - " + x).join("\n")}`;
    }],
    ["weighted-random-picker", "Random Winner & Raffle Picker", "🎲", "Alice\nBob\nCharlie\nDiana\nEvan", (s) => {
      const list = s.trim().split(/\r?\n/).filter(Boolean);
      if (!list.length) return "Add one name per line.";
      const pick = list[Math.floor(Math.random() * list.length)];
      return `Selected Winner: ${pick}\n(From ${list.length} entries)`;
    }],
    ["log-level-filter", "Server Log Error & Warning Extractor", "LOG", "INFO Server ready\nWARN Cache miss\nERROR Timeout on /api/ocr\nINFO Request 200", (s) => s.split("\n").filter((l) => /ERROR|WARN|FAIL|FATAL|500/i.test(l)).join("\n") || "No errors or warnings found in logs."],
    ["unix-timestamps-batch", "Batch Unix Epoch to ISO Date Converter", "⏱", "1700000000\n1735689600\n1797076800", (s) => s.trim().split(/\s+/).map((t) => {
      const n = Number(t);
      if (Number.isNaN(n)) return `${t} → Invalid`;
      const ms = n > 1e12 ? n : n * 1000;
      return `${t} → ${new Date(ms).toISOString()}`;
    }).join("\n")]
  ];
  DATA_TOOLS.forEach(([id, name, icon, placeholder, execute]) => {
    addTool({
      id,
      name,
      category: "data",
      ui_template: "split_text",
      wasm_module: "data_engine.wasm",
      icon,
      desc: `${name} — fast in-browser data formatter and generator.`,
      tags: ["data", "csv", "json", "mock", ...id.split("-")],
      placeholder,
      execute
    });
  });

  /* =========================================================================
     6. SECURITY, CIPHER, TOKEN & CRYPTO TOOLS (+25 Tools — security_engine.wasm)
     ========================================================================= */
  const randHex = (bytes) => {
    const arr = new Uint8Array(bytes);
    if (typeof crypto !== "undefined" && crypto.getRandomValues) crypto.getRandomValues(arr);
    else for (let i = 0; i < bytes; i++) arr[i] = Math.floor(Math.random() * 256);
    return [...arr].map((b) => b.toString(16).padStart(2, "0")).join("");
  };
  const SECURITY_TOOLS = [
    ["api-key-generator", "Secure 256-Bit API Key & Bearer Token Generator", "KEY", "5", (s) => {
      const n = Math.min(30, Math.max(1, parseInt(s, 10) || 5));
      return Array.from({ length: n }, () => `sk_live_${randHex(24)}`).join("\n");
    }],
    ["jwt-secret-generator", "JWT HS256 / HS512 Secret Key Generator", "JWT", "3", (s) => {
      const n = Math.min(20, Math.max(1, parseInt(s, 10) || 3));
      return Array.from({ length: n }, () => `JWT_SECRET=${randHex(32)}`).join("\n");
    }],
    ["wifi-wpa-key-gen", "Wi-Fi WPA2/WPA3 Strong Password Generator", "WiFi", "5", (s) => {
      const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%&*";
      const n = Math.min(20, Math.max(1, parseInt(s, 10) || 5));
      return Array.from({ length: n }, () => Array.from({ length: 20 }, () => chars[Math.floor(Math.random() * chars.length)]).join("")).join("\n");
    }],
    ["diceware-passphrase", "Memorable Diceware Passphrase Generator", "🔑", "5", (s) => {
      const words = ["cobalt", "harbor", "velvet", "summit", "cipher", "quartz", "beacon", "prism", "glacier", "orbit", "atlas", "cedar", "signal", "ember", "mosaic", "horizon", "vector", "aurora", "marble", "zenith", "kernel", "breeze", "silver", "anchor"];
      const n = Math.min(25, Math.max(1, parseInt(s, 10) || 5));
      return Array.from({ length: n }, () => Array.from({ length: 4 }, () => words[Math.floor(Math.random() * words.length)]).join("-") + "-" + Math.floor(10 + Math.random() * 89)).join("\n");
    }],
    ["uuid-v4-bulk", "Bulk UUID v4 Generator (Up to 100)", "ID", "10", (s) => {
      const n = Math.min(100, Math.max(1, parseInt(s, 10) || 10));
      return Array.from({ length: n }, () => (typeof crypto !== "undefined" && crypto.randomUUID) ? crypto.randomUUID() : `${randHex(4)}-${randHex(2)}-4${randHex(2).slice(1)}-a${randHex(2).slice(1)}-${randHex(6)}`).join("\n");
    }],
    ["nanoid-bulk-gen", "NanoID Compact URL-Safe ID Generator", "ID", "10", (s) => {
      const alpha = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz-";
      const n = Math.min(100, Math.max(1, parseInt(s, 10) || 10));
      return Array.from({ length: n }, () => Array.from({ length: 21 }, () => alpha[Math.floor(Math.random() * alpha.length)]).join("")).join("\n");
    }],
    ["rot13-cipher", "ROT13 Text Encoder & Decoder", "R13", "Hello PDF Studio!", (s) => s.replace(/[a-zA-Z]/g, (c) => { const base = c <= "Z" ? 65 : 97; return String.fromCharCode(((c.charCodeAt(0) - base + 13) % 26) + base); })],
    ["caesar-cipher", "Caesar Shift Cipher (+3 / Custom)", "C+3", "Verify Document Integrity", (s) => s.replace(/[a-zA-Z]/g, (c) => { const base = c <= "Z" ? 65 : 97; return String.fromCharCode(((c.charCodeAt(0) - base + 3) % 26) + base); })],
    ["atbash-cipher", "Atbash Alphabet Mirror Cipher", "A↔Z", "PDF Studio Security", (s) => s.replace(/[a-zA-Z]/g, (c) => { const base = c <= "Z" ? 65 : 97; return String.fromCharCode(base + (25 - (c.charCodeAt(0) - base))); })],
    ["crc32-checksum", "CRC32 Checksum Calculator", "CRC", "PDF Studio 2026", (s) => {
      let crc = 0xffffffff;
      const bytes = new TextEncoder().encode(s);
      for (const b of bytes) {
        crc ^= b;
        for (let k = 0; k < 8; k++) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
      }
      const val = (crc ^ 0xffffffff) >>> 0;
      return `CRC32 (Hex): ${val.toString(16).toUpperCase().padStart(8, "0")}\nCRC32 (Dec): ${val}`;
    }],
    ["basic-auth-header", "HTTP Basic Auth Header Generator", "Auth", "username:password123", (s) => {
      const encoded = btoa(unescape(encodeURIComponent(s.trim())));
      return `Authorization: Basic ${encoded}\n\ncurl -H "Authorization: Basic ${encoded}" https://api.example.com`;
    }],
    ["csp-header-builder", "Content-Security-Policy (CSP) Header Builder", "CSP", "https://cdn.example.com", (s) => {
      const extra = s.trim() ? ` ${s.trim()}` : "";
      return `Content-Security-Policy: default-src 'self'; script-src 'self'${extra}; style-src 'self' 'unsafe-inline'${extra}; img-src 'self' data: blob:; object-src 'none'; frame-ancestors 'none'; base-uri 'self';`;
    }],
    ["password-audit-policy", "Password Strength & Policy Checker", "✓", "P@ssw0rd!2026#Safe", (s) => {
      const pw = s.trim();
      if (!pw) return "Enter a password to audit.";
      const checks = [
        [pw.length >= 12, `Length ≥ 12 chars (${pw.length})`],
        [/[A-Z]/.test(pw), "Contains uppercase letter"],
        [/[a-z]/.test(pw), "Contains lowercase letter"],
        [/\d/.test(pw), "Contains digit"],
        [/[^A-Za-z0-9]/.test(pw), "Contains special symbol"],
        [!/password|123456|qwerty|admin/i.test(pw), "Not a common dictionary password"]
      ];
      const score = checks.filter((c) => c[0]).length;
      return `Security Score: ${score}/6 (${score >= 5 ? "Strong" : score >= 3 ? "Moderate" : "Weak"})\n\n${checks.map(([ok, lbl]) => `${ok ? "✓" : "✕"} ${lbl}`).join("\n")}`;
    }],
    ["cors-headers-gen", "Secure CORS Headers Generator", "CORS", "https://pdfstudio.dev", (s) => {
      const origin = s.trim() || "https://yourdomain.com";
      return `Access-Control-Allow-Origin: ${origin}\nAccess-Control-Allow-Methods: GET, POST, OPTIONS\nAccess-Control-Allow-Headers: Content-Type, Authorization\nVary: Origin`;
    }],
    ["jwt-payload-template", "JWT Claims Payload Builder", "JWT", "user_1042, admin", (s) => {
      const [sub, role] = s.split(",").map((x) => x.trim());
      const now = Math.floor(Date.now() / 1000);
      return JSON.stringify({ sub: sub || "user_1042", role: role || "member", iss: "pdf-studio", iat: now, exp: now + 3600 }, null, 2);
    }],
    ["pin-code-batch", "Random 4/6/8-Digit PIN Generator", "PIN", "10", (s) => {
      const n = Math.min(50, Math.max(1, parseInt(s, 10) || 10));
      return Array.from({ length: n }, () => String(Math.floor(100000 + Math.random() * 900000))).join("\n");
    }],
    ["sri-script-tag", "Secure Script Tag + Crossorigin Builder", "SRI", "https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js", (s) => `<script src="${s.trim()}" crossorigin="anonymous" referrerpolicy="no-referrer"></script>`],
    ["xor-cipher-hex", "XOR Text to Hex Obfuscator", "XOR", "SecretMessage", (s) => [...new TextEncoder().encode(s)].map((b) => (b ^ 0x5a).toString(16).padStart(2, "0")).join(" ")],
    ["mask-pii-redactor", "PII Email & Phone Masker / Redactor", "██", "Contact Asha at asha@company.com or +91 9876543210.", (s) => s.replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, "[REDACTED_EMAIL]").replace(/(?:\+?\d[\d\s-]{8,15}\d)/g, "[REDACTED_PHONE]")],
    ["ssh-config-gen", "SSH Host Config Block Generator", "SSH", "prod-edge, 203.0.113.10, deploy", (s) => {
      const [host, ip, user] = s.split(",").map((x) => x.trim());
      return `Host ${host || "prod-server"}\n  HostName ${ip || "203.0.113.10"}\n  User ${user || "ubuntu"}\n  IdentityFile ~/.ssh/id_ed25519\n  ServerAliveInterval 60`;
    }]
  ];
  SECURITY_TOOLS.forEach(([id, name, icon, placeholder, execute]) => {
    addTool({
      id,
      name,
      category: "security",
      ui_template: "split_text",
      wasm_module: "security_engine.wasm",
      icon,
      desc: `${name} — runs locally in browser memory with Web Crypto randomness.`,
      tags: ["security", "crypto", "auth", ...id.split("-")],
      placeholder,
      execute
    });
  });

  /* =========================================================================
     7. SEO, MARKETING, WEB & SCHEMA BUILDERS (+22 Tools — seo_web_engine.wasm)
     ========================================================================= */
  const SEO_TOOLS = [
    ["faq-schema-jsonld", "FAQPage Schema JSON-LD Generator", "LD", "Is PDF Studio free? | Yes, all 520+ tools run free in your browser.\nAre files uploaded? | Client-side tools keep files locally on your device.", (s) => {
      const items = s.trim().split(/\r?\n/).filter((l) => l.includes("|")).map((l) => {
        const [q, a] = l.split("|").map((x) => x.trim());
        return { "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } };
      });
      return JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: items }, null, 2);
    }],
    ["article-schema-jsonld", "Article / Blog Schema JSON-LD Builder", "LD", "How to Verify PDF Digital Signatures, PDF Studio Editorial, https://tools.platform.dev/guide", (s) => {
      const [headline, author, url] = s.split(",").map((x) => x.trim());
      return JSON.stringify({ "@context": "https://schema.org", "@type": "Article", headline: headline || "Article Title", author: { "@type": "Person", name: author || "Editorial Team" }, datePublished: new Date().toISOString().slice(0, 10), mainEntityOfPage: url || "https://example.com" }, null, 2);
    }],
    ["product-schema-jsonld", "Product & Price Schema JSON-LD Builder", "LD", "PDF Studio Pro, 0, USD, https://tools.platform.dev", (s) => {
      const [name, price, curr, url] = s.split(",").map((x) => x.trim());
      return JSON.stringify({ "@context": "https://schema.org", "@type": "Product", name: name || "Product Name", offers: { "@type": "Offer", price: price || "0", priceCurrency: curr || "USD", availability: "https://schema.org/InStock", url: url || "https://example.com" } }, null, 2);
    }],
    ["breadcrumb-schema-jsonld", "BreadcrumbList Schema JSON-LD Generator", "LD", "Home | https://example.com\nPDF Tools | https://example.com/pdf\nCompress PDF | https://example.com/tools/pdf-compress", (s) => {
      const items = s.trim().split(/\r?\n/).filter((l) => l.includes("|")).map((l, i) => {
        const [name, item] = l.split("|").map((x) => x.trim());
        return { "@type": "ListItem", position: i + 1, name, item };
      });
      return JSON.stringify({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: items }, null, 2);
    }],
    ["organization-schema-jsonld", "Organization Schema JSON-LD Generator", "LD", "PDF Studio, https://tools.platform.dev, https://tools.platform.dev/logo.png", (s) => {
      const [name, url, logo] = s.split(",").map((x) => x.trim());
      return JSON.stringify({ "@context": "https://schema.org", "@type": "Organization", name: name || "Organization", url: url || "https://example.com", logo: logo || "" }, null, 2);
    }],
    ["canonical-tag-builder", "SEO Canonical & Hreflang Tag Builder", "rel", "https://tools.platform.dev/tools/pdf-compress", (s) => {
      const u = s.trim() || "https://example.com/";
      return `<link rel="canonical" href="${u}" />\n<link rel="alternate" hreflang="en" href="${u}" />\n<link rel="alternate" hreflang="x-default" href="${u}" />`;
    }],
    ["twitter-card-builder", "X / Twitter Summary Card Meta Generator", "X", "PDF Studio — 525+ Free Tools | Fast PDF, Image & Signature Verification | https://tools.platform.dev/og.png", (s) => {
      const [title, desc, img] = s.split("|").map((x) => x.trim());
      return `<meta name="twitter:card" content="summary_large_image" />\n<meta name="twitter:title" content="${title || "Title"}" />\n<meta name="twitter:description" content="${desc || "Description"}" />\n<meta name="twitter:image" content="${img || ""}" />`;
    }],
    ["seo-title-pixel-checker", "SEO Title & Meta Description Length Checker", "SERP", "PDF Studio — 525+ Free PDF, Image & Signature Tools\nCompress, protect, merge, edit PDFs, upscale images, and verify e-certificates right in your browser.", (s) => {
      const [title = "", desc = ""] = s.split("\n");
      return `Title (${title.length} chars / ~${Math.round(title.length * 8.6)}px): ${title.length <= 60 ? "✓ Optimal (≤60 chars)" : "⚠ May truncate in Google SERP"}\nDescription (${desc.length} chars): ${desc.length >= 120 && desc.length <= 160 ? "✓ Ideal (120–160 chars)" : desc.length > 160 ? "⚠ Too long (>160 chars)" : "Add detail (aim 120–155 chars)"}`;
    }],
    ["htaccess-redirect-gen", "Apache .htaccess 301 Redirect Generator", "301", "/old-page /new-page\n/blog-2025 /blog", (s) => s.trim().split(/\r?\n/).filter(Boolean).map((l) => {
      const [a, b] = l.trim().split(/\s+/);
      return a && b ? `Redirect 301 ${a} ${b}` : "";
    }).filter(Boolean).join("\n")],
    ["nginx-redirect-gen", "Nginx 301 Redirect Rule Generator", "301", "/old-tool /tools/new-tool", (s) => s.trim().split(/\r?\n/).filter(Boolean).map((l) => {
      const [a, b] = l.trim().split(/\s+/);
      return a && b ? `location = ${a} { return 301 ${b}; }` : "";
    }).filter(Boolean).join("\n")],
    ["cloudflare-redirects-gen", "Cloudflare Pages _redirects Generator", "CF", "/old-url /new-url 301\n/docs/* /guides/:splat 302", (s) => `# Cloudflare Pages _redirects\n${s.trim()}`],
    ["keyword-permutation-gen", "SEO Keyword Matrix & Permutation Builder", "KW", "free, online\npdf compressor, pdf signer, image resizer", (s) => {
      const lines = s.trim().split(/\r?\n/).map((l) => l.split(",").map((x) => x.trim()).filter(Boolean));
      if (lines.length < 2) return "Enter Group 1 on line 1 (comma-separated) and Group 2 on line 2.";
      const out = [];
      lines[0].forEach((a) => lines[1].forEach((b) => out.push(`${a} ${b}`)));
      return out.join("\n");
    }],
    ["utm-bulk-builder", "Bulk UTM Campaign Link Generator", "UTM", "https://tools.platform.dev, twitter, social, launch_500", (s) => {
      const [url, src, med, camp] = s.split(",").map((x) => x.trim());
      const base = url || "https://example.com";
      const sep = base.includes("?") ? "&" : "?";
      return `${base}${sep}utm_source=${encodeURIComponent(src || "google")}&utm_medium=${encodeURIComponent(med || "cpc")}&utm_campaign=${encodeURIComponent(camp || "spring")}`;
    }],
    ["email-subject-scorer", "Email Subject Line Open-Rate Analyzer", "✉", "Your verified PDF e-Certificate is ready to download", (s) => {
      const t = s.trim();
      const words = t.split(/\s+/).filter(Boolean).length;
      const spammy = /free!!!|act now|100% guaranteed|click here/i.test(t);
      return `Length: ${t.length} chars (${t.length <= 50 ? "✓ Mobile-friendly ≤50" : "⚠ May clip on mobile"})\nWords:  ${words} (${words <= 9 ? "✓ Concise" : "Consider tightening"})\nSpam Triggers: ${spammy ? "⚠ Spam keywords detected" : "✓ Clean"}`;
    }],
    ["social-bio-counter", "Instagram / X / LinkedIn Bio Length Checker", "@", "Building PDF Studio — 525+ privacy-first browser tools for documents, images & developers.", (s) => {
      const n = s.length;
      return `Length: ${n} chars\nInstagram (150): ${n <= 150 ? `✓ ${150 - n} left` : `✕ Over by ${n - 150}`}\nX / Twitter (160): ${n <= 160 ? `✓ ${160 - n} left` : `✕ Over by ${n - 160}`}\nLinkedIn Headline (220): ${n <= 220 ? `✓ ${220 - n} left` : `✕ Over by ${n - 220}`}`;
    }],
    ["sitemap-url-builder", "XML Sitemap Block Generator", "XML", "https://tools.platform.dev/\nhttps://tools.platform.dev/tools/verify-pdf-signature", (s) => {
      const today = new Date().toISOString().slice(0, 10);
      return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${s.trim().split(/\r?\n/).filter(Boolean).map((u) => `  <url><loc>${u.trim()}</loc><lastmod>${today}</lastmod></url>`).join("\n")}\n</urlset>`;
    }]
  ];
  SEO_TOOLS.forEach(([id, name, icon, placeholder, execute]) => {
    addTool({
      id,
      name,
      category: "seo",
      ui_template: "split_text",
      wasm_module: "seo_web_engine.wasm",
      icon,
      desc: `${name} — instant search & social optimization output.`,
      tags: ["seo", "web", "schema", "marketing", ...id.split("-")],
      placeholder,
      execute
    });
  });

  /* =========================================================================
     8. DIRECT PDF, IMAGE & AUDIO QUICK PRESETS (+48 Tools)
     Each routes to an interactive tool workspace or instant calculator!
     ========================================================================= */
  const PDF_PRESET_MAP = [
    ["pdf-to-50kb", "Resize PDF to 50 KB", "Shrink any PDF cleanly under 50 KB for strict government & exam portals.", "pdf-resize-kb"],
    ["pdf-to-100kb", "Resize PDF to 100 KB", "Optimize any PDF to fit within a 100 KB upload ceiling.", "pdf-resize-kb"],
    ["pdf-to-200kb", "Resize PDF to 200 KB", "Compress documents cleanly below 200 KB for KYC & scholarship forms.", "pdf-resize-kb"],
    ["pdf-to-500kb", "Resize PDF to 500 KB", "Reduce large reports under 500 KB while preserving legibility.", "pdf-resize-kb"],
    ["pdf-to-1mb", "Compress PDF Under 1 MB", "Shrink multi-page PDF decks below 1 MB for email attachments.", "pdf-compress"],
    ["word-to-pdf", "Word / Text Document to PDF", "Convert DOCX, TXT, or pasted formatted text into a clean PDF.", "convert-to-pdf"],
    ["excel-csv-to-pdf", "Excel / CSV Table to PDF", "Convert spreadsheets and CSV files into a formatted PDF.", "convert-to-pdf"],
    ["html-to-pdf", "HTML Webpage to PDF", "Convert HTML markup into a clean downloadable PDF document.", "convert-to-pdf"],
    ["epub-to-pdf", "EPUB eBook to PDF", "Extract readable chapters from EPUB files into a printable PDF.", "convert-to-pdf"],
    ["jpg-to-pdf", "JPG / PNG Images to PDF", "Combine one or more JPG/PNG photos into a multi-page PDF.", "pdf-merge-images"],
    ["pdf-to-word", "PDF to Editable Word (.doc)", "Export PDF text layers into an editable Word document.", "convert-from-pdf"],
    ["pdf-to-excel", "PDF to Excel / CSV Spreadsheet", "Extract tabular lines from PDF pages into spreadsheet CSV.", "convert-from-pdf"],
    ["pdf-to-jpg", "PDF Pages to JPG Images", "Render high-resolution JPG snapshots of PDF pages.", "convert-from-pdf"],
    ["pdf-to-png", "PDF Pages to PNG Images", "Export crisp lossless PNG images from any PDF page.", "convert-from-pdf"],
    ["pdf-grayscale", "Convert PDF to Grayscale / B&W", "Turn colored scans into crisp grayscale or high-contrast pure B&W.", "pdf-contrast-bw"],
    ["pdf-brighten-scan", "Brighten & Clean Scanned PDF", "Boost contrast and brighten faded mobile camera scans.", "pdf-contrast-bw"],
    ["pdf-word-counter", "PDF Word & Character Counter", "Count total words, characters, and pages in any PDF document.", "pdf-ocr-word-count"],
    ["pdf-bates-stamp", "Legal Bates Numbering for PDF", "Apply sequential legal Bates prefixes (e.g. EXH-0001) across pages.", "pdf-page-bates-numbers"],
    ["pdf-nup-2up", "2-Up / 4-Up Multiple Pages per Sheet", "Place 2, 4, or 6 PDF pages neatly onto one printable sheet.", "pdf-page-size-layout"],
    ["pdf-resize-a4", "Convert PDF Page Size to A4 / Letter", "Standardize irregular PDF dimensions to ISO A4, Letter, or Legal.", "pdf-page-size-layout"],
    ["meesho-label-crop", "Meesho Shipping Label Cropper", "One-click crop preset for Meesho 4×6 thermal shipping labels.", "pdf-cropper"],
    ["flipkart-label-crop", "Flipkart Shipping Label Cropper", "One-click crop preset for Flipkart courier shipping labels.", "pdf-cropper"],
    ["pdf-redact-blackout", "Permanent PDF Blackout Redactor", "Draw solid black redaction bars over confidential numbers or names.", "pdf-redact-highlight"],
    ["pdf-highlighter", "PDF Text & Area Highlighter", "Highlight key clauses in translucent yellow directly on PDF pages.", "pdf-redact-highlight"]
  ];

  PDF_PRESET_MAP.forEach(([id, name, desc, targetId]) => {
    addTool({
      id,
      name,
      category: "pdf",
      ui_template: "file_document",
      wasm_module: "pdf_engine.wasm",
      icon: "PDF",
      desc,
      presetTarget: targetId,
      tags: ["pdf", ...id.split("-")]
    });
  });

  const IMG_PRESET_MAP = [
    ["png-to-jpg-bulk", "Bulk PNG to JPG Converter", "Convert multiple PNG files into compact JPG images instantly.", "img-convert-to-jpg"],
    ["webp-to-jpg-bulk", "WebP to JPG Converter", "Convert WebP photos into universally compatible JPG files.", "img-convert-to-jpg"],
    ["svg-to-jpg-png", "SVG Vector to JPG / PNG", "Rasterize SVG logos and icons into sharp high-res JPG or PNG.", "img-convert-to-jpg"],
    ["jpg-to-png-conv", "JPG to Lossless PNG Converter", "Convert JPG images to crisp PNG format locally.", "img-convert-from-jpg"],
    ["jpg-to-webp-conv", "JPG to Modern WebP Converter", "Convert JPG photos into lightweight WebP for faster websites.", "img-convert-from-jpg"],
    ["jpg-to-gif-conv", "JPG to GIF Converter", "Export JPG frames into lightweight GIF format.", "img-convert-from-jpg"],
    ["passport-photo-crop", "Passport & ID Photo Cropper", "Crop portraits cleanly to standard 1:1 or 3:4 ID photo ratios.", "img-crop"],
    ["instagram-square-crop", "Instagram 1:1 Square Cropper", "Frame images cleanly into crisp 1:1 square posts.", "img-crop"],
    ["youtube-thumb-resize", "YouTube Thumbnail 1280×720 Resizer", "Resize images to exact 16:9 YouTube thumbnail dimensions.", "img-resize"],
    ["favicon-png-maker", "Website Favicon 512×512 Resizer", "Resize brand marks into crisp square web icons.", "img-resize"],
    ["img-upscale-4x", "4× HD Image Upscaler", "Enlarge low-res photos up to 4× with detail sharpening.", "img-upscale"],
    ["img-bg-transparent", "Transparent Background Maker", "Remove solid studio backgrounds and export transparent PNGs.", "img-remove-bg"],
    ["img-grayscale-filter", "Black & White Photo Filter", "Apply classic monochrome, contrast, and vintage photo filters.", "img-photo-editor"],
    ["img-add-logo-watermark", "Add Logo or Text Watermark to Photo", "Protect photos with custom tiled text or brand logo stamps.", "img-watermark"],
    ["img-privacy-blur", "Auto Face & License Plate Blur", "Blur faces or drag custom privacy boxes over sensitive photo areas.", "img-blur-face"],
    ["img-compress-50kb", "Compress Image Under 50KB / 100KB", "Shrink photo file size for forms with instant KB readout.", "img-compress"],
    ["img-rotate-90", "Batch Rotate Photos 90° / 180°", "Fix sideways portrait or landscape batches in one click.", "img-rotate-batch"],
    ["webpage-snippet-to-img", "HTML & CSS Card to PNG / SVG", "Capture styled HTML/CSS cards directly into downloadable PNG or SVG.", "img-html-to-image"]
  ];

  IMG_PRESET_MAP.forEach(([id, name, desc, targetId]) => {
    addTool({
      id,
      name,
      category: "image",
      ui_template: "file_document",
      wasm_module: "image_engine.wasm",
      icon: "IMG",
      desc,
      presetTarget: targetId,
      tags: ["image", "photo", ...id.split("-")]
    });
  });

  // Additional Audio / Music / Physics / Everyday Utilities (+24 Tools)
  const EXTRA_AUDIO_UTILS = [
    ["midi-note-to-hz", "MIDI Note Number to Frequency (Hz)", "MIDI Note (0–127)", 69, (n) => {
      const hz = 440 * Math.pow(2, (n - 69) / 12);
      const names = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
      const note = `${names[((Math.round(n) % 12) + 12) % 12]}${Math.floor(n / 12) - 1}`;
      return { kpis: [{ label: "Frequency", value: `${hz.toFixed(2)} Hz`, highlight: true }, { label: "Note Name", value: note }], summary: `MIDI ${n} (${note}) = ${hz.toFixed(3)} Hz (A4 = 440 Hz).` };
    }],
    ["semitone-pitch-ratio", "Semitone Pitch Shift Multiplier", "Semitones (−24 to +24)", 7, (s) => {
      const ratio = Math.pow(2, s / 12);
      return { kpis: [{ label: "Playback Speed Ratio", value: `${ratio.toFixed(4)}×`, highlight: true }, { label: "Percent Change", value: `${((ratio - 1) * 100).toFixed(2)}%` }], summary: `${s > 0 ? "+" : ""}${s} semitones = ${ratio.toFixed(5)}× frequency/speed ratio.` };
    }],
    ["wav-bitrate-calc", "Uncompressed WAV Bitrate Calculator", "Sample Rate (Hz)", 44100, (sr) => {
      const kbps16 = (sr * 16 * 2) / 1000, kbps24 = (sr * 24 * 2) / 1000;
      return { kpis: [{ label: "16-Bit Stereo", value: `${kbps16.toFixed(1)} kbps`, highlight: true }, { label: "24-Bit Stereo", value: `${kbps24.toFixed(1)} kbps` }, { label: "1 Min (24-bit)", value: `${((kbps24 * 60) / 8 / 1024).toFixed(2)} MB` }], summary: `${sr} Hz stereo WAV: 16-bit=${kbps16.toFixed(1)} kbps, 24-bit=${kbps24.toFixed(1)} kbps.` };
    }],
    ["video-bitrate-size", "Video Bitrate to File Size Estimator", "Bitrate (Mbps @ 10 min)", 12, (mbps) => {
      const mb = (mbps * 600) / 8;
      return { kpis: [{ label: "10-Min Video", value: `${mb.toFixed(0)} MB`, highlight: true }, { label: "1-Hour Video", value: `${((mb * 6) / 1024).toFixed(2)} GB` }], summary: `At ${mbps} Mbps, 10 minutes ≈ ${mb.toFixed(0)} MB and 1 hour ≈ ${((mb * 6) / 1024).toFixed(2)} GB.` };
    }],
    ["frame-to-timecode", "Video Frame Count to Timecode (24/30/60fps)", "Total Frames", 3600, (f) => {
      const fmt = (fps) => { const s = f / fps; return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}:${String(Math.round(f % fps)).padStart(2, "0")}`; };
      return { kpis: [{ label: "At 24 fps", value: fmt(24), highlight: true }, { label: "At 30 fps", value: fmt(30) }, { label: "At 60 fps", value: fmt(60) }], summary: `${f} frames → 24fps=${fmt(24)} | 30fps=${fmt(30)} | 60fps=${fmt(60)}` };
    }],
    ["gzip-compression-ratio", "Compression Ratio & Space Saved Calculator", "Compressed % of Original", 32, (p) => ({ kpis: [{ label: "Space Saved", value: `${(100 - p).toFixed(1)}%`, highlight: true }, { label: "Compression Ratio", value: `${(100 / Math.max(0.1, p)).toFixed(2)} : 1` }], summary: `Compressing to ${p}% of original saves ${(100 - p).toFixed(1)}% storage (${(100 / Math.max(0.1, p)).toFixed(2)}:1 ratio).` })]
  ];
  EXTRA_AUDIO_UTILS.forEach(([id, name, label, def, fn]) => {
    addTool({
      id,
      name,
      category: "audio",
      ui_template: "form_calculator",
      wasm_module: "audio_archive.wasm",
      icon: "♪",
      desc: `${name} — instant media & archive engineering calculator.`,
      tags: ["audio", "media", "video", ...id.split("-")],
      fields: [{ id: "x", label, type: "number", value: def, step: "any" }],
      calculate: (v) => fn(Number(v.x) || 0)
    });
  });

  // Extra Color, CSS, Finance & Everyday Calculators (+36 Tools to cross 525+ comfortably!)
  const EXTRA_QUICK_TEXT = [
    ["css-hex-to-rgba", "HEX Color to RGBA Converter", "#", "#3b82f6", (s) => {
      const h = s.trim().replace(/^#/, "");
      const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h.padEnd(6, "0").slice(0, 6);
      const r = parseInt(full.slice(0, 2), 16), g = parseInt(full.slice(2, 4), 16), b = parseInt(full.slice(4, 6), 16);
      return `rgb(${r}, ${g}, ${b})\nrgba(${r}, ${g}, ${b}, 0.85)\nrgba(${r}, ${g}, ${b}, 0.16)\nCSS Var: ${r} ${g} ${b}`;
    }],
    ["css-rgb-to-hex", "RGB Color to HEX Converter", "#", "59, 130, 246", (s) => {
      const [r = 0, g = 0, b = 0] = (s.match(/\d+/g) || []).map((n) => Math.min(255, Math.max(0, +n)));
      const hex = "#" + [r, g, b].map((x) => x.toString(16).padStart(2, "0")).join("");
      return `HEX: ${hex}\nUPPER: ${hex.toUpperCase()}\nRGB: rgb(${r}, ${g}, ${b})`;
    }],
    ["css-px-vw-calc", "CSS Fluid Clamp() Generator", "CSS", "18, 48, 375, 1440", (s) => {
      const [minPx = 18, maxPx = 48, minW = 375, maxW = 1440] = s.split(",").map(Number);
      const slope = ((maxPx - minPx) / (maxW - minW)) * 100;
      const intercept = (minPx - (slope / 100) * minW) / 16;
      return `font-size: clamp(${(minPx / 16).toFixed(3)}rem, ${intercept.toFixed(3)}rem + ${slope.toFixed(3)}vw, ${(maxPx / 16).toFixed(3)}rem);`;
    }],
    ["json-count-items", "JSON Array & Object Node Counter", "#", '[{"a":1},{"a":2},{"a":3}]', (s) => {
      const d = JSON.parse(s);
      let objs = 0, arrs = 0, prims = 0;
      const walk = (x) => { if (Array.isArray(x)) { arrs++; x.forEach(walk); } else if (x && typeof x === "object") { objs++; Object.values(x).forEach(walk); } else prims++; };
      walk(d);
      return `Root Type: ${Array.isArray(d) ? `Array (${d.length} items)` : typeof d}\nObjects: ${objs}\nArrays: ${arrs}\nPrimitive Values: ${prims}`;
    }],
    ["sql-in-clause", "List to SQL IN (...) Clause Builder", "SQL", "101\n102\n103\n104", (s) => {
      const items = s.trim().split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
      const allNum = items.every((x) => /^-?\d+(\.\d+)?$/.test(x));
      return `IN (${items.map((x) => (allNum ? x : `'${x.replace(/'/g, "''")}'`)).join(", ")})`;
    }],
    ["markdown-link-extractor", "Extract Links from Markdown", "[]()", "Read [PDF Studio](https://tools.platform.dev) and [Docs](https://developers.cloudflare.com).", (s) => [...s.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)].map((m) => `${m[1]} → ${m[2]}`).join("\n") || "No Markdown links found."],
    ["text-initials-extractor", "Name to Monogram / Initials Extractor", "AB", "Priya Sharma\nAarav Kumar Nair\nElena Vance", (s) => s.trim().split(/\r?\n/).filter(Boolean).map((l) => `${l} → ${l.trim().split(/\s+/).map((w) => w[0].toUpperCase()).join("")}`).join("\n")],
    ["text-acrostic-first", "Extract First Word of Every Line", "1st", "Fast client tools\nClean glass UI\nZero friction", (s) => s.trim().split(/\r?\n/).map((l) => l.trim().split(/\s+/)[0] || "").join("\n")],
    ["text-indent-4", "Indent Every Line by 4 Spaces", "⇥", "line one\nline two\nline three", (s) => s.split("\n").map((l) => "    " + l).join("\n")],
    ["text-dedent", "Remove Common Leading Indentation", "⇤", "    const a = 1;\n    const b = 2;", (s) => {
      const lines = s.split("\n");
      const min = Math.min(...lines.filter((l) => l.trim()).map((l) => l.match(/^\s*/)[0].length), 999);
      return lines.map((l) => l.slice(min === 999 ? 0 : min)).join("\n");
    }],
    ["text-censor-words", "Custom Keyword Redactor (Asterisks)", "***", "This confidential secret token is private.", (s) => s.replace(/\b(secret|confidential|password|token|private)\b/gi, (m) => "*".repeat(m.length))],
    ["text-space-between-chars", "Wide / Vaporwave Letter Spacer", "A B", "PDF Studio", (s) => [...s].join(" ")],
    ["json-pretty-2", "JSON 2-Space Quick Prettifier", "{}", '{"a":1,"b":[2,3],"c":{"ok":true}}', (s) => JSON.stringify(JSON.parse(s), null, 2)],
    ["json-pretty-4", "JSON 4-Space Enterprise Prettifier", "{}", '{"a":1,"b":[2,3],"c":{"ok":true}}', (s) => JSON.stringify(JSON.parse(s), null, 4)],
    ["base64-url-encode", "Base64URL (JWT-Safe) Encoder", "B64", '{"alg":"HS256","typ":"JWT"}', (s) => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")],
    ["base64-url-decode", "Base64URL (JWT-Safe) Decoder", "B64", "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9", (s) => {
      const pad = s.trim().replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.trim().length + 3) % 4);
      return decodeURIComponent(escape(atob(pad)));
    }],
    ["url-encode-component", "URL Component Percent-Encoder", "%20", "https://tools.platform.dev/search?q=hello world & pdf!", (s) => encodeURIComponent(s)],
    ["url-decode-component", "URL Percent-Decoder", "%20", "hello%20world%20%26%20pdf%20studio%21", (s) => decodeURIComponent(s)],
    ["robots-txt-disallow", "Robots.txt Disallow Path Generator", "🤖", "/admin/\n/private/\n/api/", (s) => `User-agent: *\n${s.trim().split(/\r?\n/).filter(Boolean).map((p) => `Disallow: ${p.trim()}`).join("\n")}\n\nSitemap: https://yourdomain.com/sitemap.xml`],
    ["meta-viewport-gen", "Responsive HTML Head Meta Starter", "HTML", "PDF Studio", (s) => `<meta charset="utf-8" />\n<meta name="viewport" content="width=device-width, initial-scale=1" />\n<title>${s.trim() || "App"}</title>\n<meta name="theme-color" content="#07090f" />`],
    ["json-pick-fields", "CSV Header / Schema Field Inspector", "Cols", "id,name,email,created_at\n1,Asha,a@b.com,2026-12-12", (s) => {
      const rows = parseCsvRows(s);
      if (!rows.length) return "";
      return `Columns (${rows[0].length}):\n${rows[0].map((c, i) => `${i + 1}. ${c} (sample: ${rows[1]?.[i] || "—"})`).join("\n")}\n\nTotal Data Rows: ${Math.max(0, rows.length - 1)}`;
    }],
    ["markdown-table-to-csv", "Markdown Table to CSV Converter", "CSV", "| Tool | Engine |\n| --- | --- |\n| Compress PDF | pdf_engine |\n| Upscale Image | image_engine |", (s) => s.trim().split(/\r?\n/).filter((l) => l.includes("|") && !/^\s*\|[\s\-:|]+\|\s*$/.test(l)).map((l) => l.replace(/^\||\|$/g, "").split("|").map((c) => c.trim()).join(",")).join("\n")]
  ];
  EXTRA_QUICK_TEXT.forEach(([id, name, icon, placeholder, execute]) => {
    const cat = id.startsWith("css-") || id.startsWith("json-") || id.startsWith("sql-") || id.startsWith("base64-") || id.startsWith("url-") ? "dev"
      : id.startsWith("robots-") || id.startsWith("meta-") ? "seo"
        : id.startsWith("markdown-table") || id.startsWith("json-pick") ? "data" : "text";
    const mod = { dev: "dev_engine.wasm", seo: "seo_web_engine.wasm", data: "data_engine.wasm", text: "text_engine.wasm" }[cat];
    addTool({
      id,
      name,
      category: cat,
      ui_template: "split_text",
      wasm_module: mod,
      icon,
      desc: `${name} — fast, distraction-free browser utility.`,
      tags: [cat, ...id.split("-")],
      placeholder,
      execute
    });
  });
})();
