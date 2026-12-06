// ─────────────────────────────────────────────────────────────────────────────
// KONFIGURACIJA SAJTA / SITE CONFIGURATION
// ─────────────────────────────────────────────────────────────────────────────
// Ovo je JEDINA datoteka u kojoj vlasnik sajta mijenja cijene, tekstove i boje.
// This is the ONLY file where the site owner changes pricing, texts and colors.
//
// Blokovi / Blocks:
//   pricing  — cijene po vozilu, način računanja kilometraže, dolazak iz Sarajeva
//              (per-vehicle rates, distance charging mode, arrival from Sarajevo)
//   content  — bosanski tekstovi (natpisi, napomene, disclaimer)
//              (Bosnian texts: captions, notes, disclaimer)
//   colors   — boje sajta (site colors)
//
// Nakon izmjene pokrenite `npm run build` i objavite novu verziju.
// After editing, run `npm run build` and redeploy.
// ─────────────────────────────────────────────────────────────────────────────

export type DistanceMode = "one-way" | "round-trip";

export interface VehiclePricing {
  /** Naziv prikazan u kalkulatoru / Label shown in the calculator */
  label: string;
  /** Cijena po kilometru (KM/km) / Rate per kilometre */
  ratePerKm: number;
  /** Minimalna cijena (KM) / Minimum price */
  minPriceKm: number;
}

export type VehicleId = "putnicko" | "teretno-mali" | "teretno-veliki";

export const siteConfig = {
  pricing: {
    /**
     * 'one-way'   — kilometraža se računa samo u jednom smjeru (polazište → odredište)
     * 'round-trip' — kilometraža se računa u oba smjera (uključuje povratak kamiona)
     * Distance is charged one-way only, or in both directions (round trip).
     */
    distanceMode: "one-way" as DistanceMode,

    /**
     * Dolazak kamiona iz Sarajeva do polazišta / Truck dispatch from Sarajevo:
     * enabled   — naplaćuje se km Sarajevo → polazište + fiksna naknada (flatFeeKm)
     * flatFeeKm — fiksna naknada za dolazak (KM) / flat dispatch fee in KM
     */
    arrivalFromSarajevo: {
      enabled: true,
      flatFeeKm: 20,
    },

    /** Vozila: cijena po km i minimalna cijena / Vehicles: rate per km and min price */
    vehicles: {
      putnicko: {
        label: "Putničko vozilo",
        ratePerKm: 2.5,
        minPriceKm: 50,
      },
      "teretno-mali": {
        label: "Teretno vozilo 2,0 t – 3,5 t",
        ratePerKm: 3.5,
        minPriceKm: 110,
      },
      "teretno-veliki": {
        label: "Teretno vozilo 3,5 t – 5,5 t",
        ratePerKm: 4.0,
        minPriceKm: 150,
      },
    } as Record<VehicleId, VehiclePricing>,

    /** Zaokruživanje cijene na KM / Price rounding step (KM) */
    roundingStepKm: 10,

    /** Koordinate Sarajeva (baza kamiona) / Sarajevo coords (truck base) */
    sarajevoCoords: [43.8563, 18.4131] as [number, number],

    /** Telefon / Phone */
    phone: "062 299 802",
    phoneHref: "tel:+38762299802",
  },

  content: {
    /** Tekst ispod animacije kamiona / Text below the truck animation */
    towTruckSubText: "24/7 Pomoć na cesti",

    /** Napomene za detaljni kalkulator / Detailed calculator info notes */
    calculatorNoteOneWay:
      "Cijena se računa u jednom smjeru (polazište → odredište).",
    calculatorNoteOneWayWithArrival:
      "Cijena obuhvata dolazak kamiona iz Sarajeva do polazišta i transport do odredišta (jedan smjer).",
    calculatorNoteRoundTrip:
      "Cijena obuhvata kompletan put kamiona: Sarajevo → polazište → odredište → Sarajevo.",
    calculatorNoteRoundTripNoArrival:
      "Cijena se računa u oba smjera: polazište → odredište → polazište.",

    /** Napomene za brzi kalkulator / Quick calculator info notes */
    quickNoteOneWay: "Unesite kilometražu transporta.",
    quickNoteOneWayWithArrival:
      "Unesite kilometražu transporta. Cijena uključuje i fiksnu naknadu za dolazak kamiona iz Sarajeva.",
    quickNoteRoundTrip:
      "Unesite samo kilometražu transporta. Cijena automatski uključuje povratak kamiona.",
    quickNoteRoundTripWithArrival:
      "Unesite samo kilometražu transporta. Cijena uključuje povratak kamiona i fiksnu naknadu za dolazak iz Sarajeva.",

    /** Napomena ispod kalkulatora o načinu računanja / Mode note under the calculator */
    calculatorFooterModeNoteOneWay:
      "Cijena se računa u jednom smjeru.",
    calculatorFooterModeNoteRoundTrip:
      "Cijena uključuje kompletno putovanje kamiona.",

    /** Disclaimer sa telefonom ({phone} se mijenja brojem) / Disclaimer with phone */
    disclaimer: "Cijena je orijentacijska. Pozovite {phone} za tačnu ponudu.",
  },

  colors: {
    /** Glavna žuta / Main accent (Tailwind yellow-500) */
    accent: "#EAB308",
    /** Svjetlija žuta / Lighter accent (Tailwind yellow-400) */
    accentLight: "#FDE047",
    /** Tamnija žuta / Darker accent (Tailwind yellow-600) */
    accentDark: "#CA8A04",
    /** Pozadinska tamna / Dark background */
    dark: "#0A0A0A",
    /** Pozadina (svijetla) / Light background */
    bg: "#FFFFFF",
    /** Pozadina (tamni mod) / Dark-mode background */
    bgDark: "#111111",
  },
} as const;

export type SiteConfig = typeof siteConfig;
