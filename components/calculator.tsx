"use client";

import { useState, useRef, useEffect } from "react";
import dynamic from "next/dynamic";
import { Calculator, MapPin, Truck, ChevronDown, Info } from "lucide-react";
import {
  siteConfig,
  type VehicleId,
} from "@/lib/siteConfig";

// Leaflet map — no SSR
const MapView = dynamic(() => import("./MapView"), { ssr: false });

// ─── Pricing (all values live in lib/siteConfig.ts) ───────────────────────────
// Način računanja: / Charging mode:
//   'one-way'   — polazište → odredište (+ dolazak iz Sarajeva ako je uključen)
//   'round-trip' — kompletan put kamiona (uključuje povratak)

type VehicleCategory = VehicleId;

const VEHICLE_OPTIONS: { value: VehicleCategory; label: string }[] = (
  Object.keys(siteConfig.pricing.vehicles) as VehicleCategory[]
).map((id) => ({ value: id, label: siteConfig.pricing.vehicles[id].label }));

const SARAJEVO = siteConfig.pricing.sarajevoCoords;
const ARRIVAL_FEE = siteConfig.pricing.arrivalFromSarajevo.flatFeeKm;

const isRoundTrip = siteConfig.pricing.distanceMode === "round-trip";
const arrivalEnabled = siteConfig.pricing.arrivalFromSarajevo.enabled;

function calcPrice(totalKm: number, cat: VehicleCategory): number {
  const v = siteConfig.pricing.vehicles[cat];
  const step = siteConfig.pricing.roundingStepKm;
  const raw = Math.max(totalKm * v.ratePerKm, v.minPriceKm);
  return Math.ceil(raw / step) * step;
}

// ─── Types ────────────────────────────────────────────────────────────────────

interface PhotonFeature {
  geometry: { coordinates: [number, number] }; // [lng, lat]
  properties: { name: string; city?: string; state?: string; country?: string };
}

interface OsrmRoute {
  distance: number; // metres
  geometry: { coordinates: [number, number][] }; // [lng, lat] pairs
}

// ─── Photon autocomplete ──────────────────────────────────────────────────────

function usePhoton(query: string) {
  const [results, setResults] = useState<PhotonFeature[]>([]);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (query.length < 2) { setResults([]); return; }
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      try {
        const url =
          `https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&limit=6&lang=default&bbox=15.7,42.5,19.7,45.3`;
        const res  = await fetch(url);
        const data = await res.json();
        setResults(data.features ?? []);
      } catch {
        setResults([]);
      }
    }, 280);
    return () => { if (timer.current) clearTimeout(timer.current); };
  }, [query]);

  return results;
}

function featureLabel(f: PhotonFeature): string {
  const p = f.properties;
  const parts = [p.name, p.city, p.state].filter(Boolean);
  return parts.join(", ");
}

// ─── Address input with autocomplete ─────────────────────────────────────────

interface SelectedPlace {
  label: string;
  coords: [number, number]; // [lat, lng]
}

function AddressInput({
  id, placeholder, value, onSelect,
}: {
  id: string;
  placeholder: string;
  value: SelectedPlace | null;
  onSelect: (p: SelectedPlace | null) => void;
}) {
  const [query, setQuery]   = useState(value?.label ?? "");
  const [open, setOpen]     = useState(false);
  const results             = usePhoton(query);
  const ref                 = useRef<HTMLDivElement>(null);
  const confirmed           = useRef(false);

  useEffect(() => {
    if (!value) { setQuery(""); }
    else { setQuery(value.label); }
  }, [value]);

  useEffect(() => {
    function h(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    confirmed.current = false;
    setQuery(e.target.value);
    onSelect(null);
    setOpen(true);
  }

  function handleSelect(f: PhotonFeature) {
    const label = featureLabel(f);
    const [lng, lat] = f.geometry.coordinates;
    confirmed.current = true;
    setQuery(label);
    setOpen(false);
    onSelect({ label, coords: [lat, lng] });
  }

  return (
    <div ref={ref} className="relative">
      <input
        id={id}
        type="text"
        autoComplete="off"
        value={query}
        onChange={handleChange}
        onFocus={() => { if (!confirmed.current && query.length >= 2) setOpen(true); }}
        placeholder={placeholder}
        className="
          w-full px-4 py-3 rounded-lg border transition
          bg-white border-zinc-300 text-zinc-900 placeholder:text-zinc-400
          focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent
          dark:bg-zinc-600 dark:border-zinc-500 dark:text-white dark:placeholder:text-zinc-400
        "
      />
      {open && results.length > 0 && (
        <ul className="
          absolute z-50 mt-1 w-full max-h-56 overflow-y-auto rounded-lg shadow-xl
          bg-white border border-zinc-200
          dark:bg-zinc-700 dark:border-zinc-600
        ">
          {results.map((f, i) => (
            <li
              key={i}
              onMouseDown={() => handleSelect(f)}
              className="
                px-4 py-2.5 text-sm cursor-pointer
                text-zinc-800 hover:bg-yellow-50 hover:text-yellow-700
                dark:text-zinc-200 dark:hover:bg-zinc-600 dark:hover:text-yellow-400
              "
            >
              {featureLabel(f)}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// ─── OSRM routing ─────────────────────────────────────────────────────────────
// Returns { distanceKm, geometry } for a multi-waypoint route.

async function getOsrmRoute(
  waypoints: [number, number][], // [lat, lng]
): Promise<{ distanceKm: number; geometry: [number, number][] } | null> {
  // OSRM expects lng,lat
  const coords = waypoints.map(([lat, lng]) => `${lng},${lat}`).join(";");
  const url = `https://router.project-osrm.org/route/v1/driving/${coords}?overview=full&geometries=geojson`;
  try {
    const res  = await fetch(url);
    const data = await res.json();
    if (data.code !== "Ok" || !data.routes?.[0]) return null;
    const route: OsrmRoute = data.routes[0];
    const distanceKm = Math.round(route.distance / 1000);
    // geometry coordinates are [lng, lat] — convert to [lat, lng] for Leaflet
    const geometry = route.geometry.coordinates.map(
      ([lng, lat]) => [lat, lng] as [number, number]
    );
    return { distanceKm, geometry };
  } catch {
    return null;
  }
}

// ─── Shared UI ────────────────────────────────────────────────────────────────

function Label({ htmlFor, children }: { htmlFor: string; children: React.ReactNode }) {
  return (
    <label htmlFor={htmlFor} className="block text-sm font-medium mb-1.5 text-black/70 dark:text-zinc-300">
      {children}
    </label>
  );
}

function StyledSelect({
  value, onChange, options, placeholder, id,
}: {
  value: string; onChange: (v: string) => void;
  options: { value: string; label: string }[];
  placeholder: string; id?: string;
}) {
  return (
    <div className="relative">
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)}
        className="
          w-full px-4 py-3 rounded-lg border transition appearance-none cursor-pointer
          bg-white border-zinc-300 text-zinc-900
          focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent
          dark:bg-zinc-600 dark:border-zinc-500 dark:text-white
        ">
        <option value="" disabled>{placeholder}</option>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
    </div>
  );
}

function ResultBox({
  price, totalKm, breakdown,
}: {
  price: number; totalKm: number; breakdown?: string;
}) {
  return (
    <div className="p-5 rounded-xl text-center bg-yellow-50 border border-yellow-300 dark:bg-yellow-500/10 dark:border-yellow-500/40">
      {breakdown && (
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-1">{breakdown}</p>
      )}
      <p className="text-sm mb-1 text-zinc-500 dark:text-zinc-400">
        Ukupna kilometraža: <strong>{totalKm} km</strong>
      </p>
      <p className="text-sm mb-2 text-zinc-600 dark:text-zinc-300">Okvirna cijena</p>
      <p className="text-4xl font-bold text-yellow-600 dark:text-yellow-400">
        {price.toLocaleString("bs")} KM
      </p>
      <p className="text-xs mt-3 text-zinc-400 dark:text-zinc-500">
        {(() => {
          const [before, after] = siteConfig.content.disclaimer.split("{phone}");
          return (
            <>
              {before}Pozovite{" "}
              <a href={siteConfig.pricing.phoneHref} className="font-medium text-yellow-600 dark:text-yellow-400 hover:underline">
                {siteConfig.pricing.phone}
              </a>
              {after}
            </>
          );
        })()}
      </p>
    </div>
  );
}

// ─── Detaljni kalkulator ──────────────────────────────────────────────────────
// Ruta za naplatu zavisi od siteConfig.pricing:
//   one-way + dolazak: Sarajevo → polazište → odredište
//   one-way:           polazište → odredište
//   round-trip:        Sarajevo → polazište → odredište → Sarajevo

function DetailedCalculator() {
  const [origin, setOrigin]   = useState<SelectedPlace | null>(null);
  const [dest, setDest]       = useState<SelectedPlace | null>(null);
  const [vehicle, setVehicle] = useState<VehicleCategory | "">("");
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState<string | null>(null);
  const [result, setResult]   = useState<{
    price: number; totalKm: number; breakdown: string;
    routeGeometry: [number, number][];
  } | null>(null);

  async function handleCalculate() {
    if (!origin || !dest || !vehicle) {
      setError("Molimo unesite polazište, odredište i tip vozila.");
      return;
    }
    setError(null);
    setResult(null);
    setLoading(true);

    try {
      // Napono naplaćene dionice / individually charged legs
      const leg2 = await getOsrmRoute([origin.coords, dest.coords]);   // transport
      const leg1 = arrivalEnabled || isRoundTrip
        ? await getOsrmRoute([SARAJEVO, origin.coords])                 // dolazak
        : null;
      const leg3 = isRoundTrip
        ? await getOsrmRoute([dest.coords, SARAJEVO])                  // povratak
        : null;

      if (!leg2) {
        setError("Nije moguće izračunati rutu. Pokušajte ponovo.");
        return;
      }

      const km2 = leg2.distanceKm;
      const km1 = arrivalEnabled ? (leg1?.distanceKm ?? 0) : 0;
      const km3 = isRoundTrip ? (leg3?.distanceKm ?? 0) : 0;

      // Ruta za mapu / route drawn on the map (only the charged legs)
      const mapRoute = isRoundTrip
        ? await getOsrmRoute([SARAJEVO, origin.coords, dest.coords, SARAJEVO])
        : arrivalEnabled
          ? await getOsrmRoute([SARAJEVO, origin.coords, dest.coords])
          : leg2;

      if (!mapRoute) {
        setError("Nije moguće izračunati rutu. Pokušajte ponovo.");
        return;
      }

      const chargedKm = km2 + (arrivalEnabled ? km1 : 0) + (isRoundTrip ? km3 : 0);

      // Raščlamba u bosanskom / breakdown naming exactly the charged legs
      const parts: string[] = [];
      if (arrivalEnabled) parts.push(`dolazak iz Sarajeva: ${km1} km`);
      parts.push(`transport: ${km2} km`);
      if (isRoundTrip) parts.push(`povratak: ${km3} km`);
      if (arrivalEnabled) parts.push(`dolazak naknada: ${ARRIVAL_FEE} KM`);
      const breakdown = parts.join("  |  ");

      const price =
        calcPrice(chargedKm, vehicle as VehicleCategory) +
        (arrivalEnabled ? ARRIVAL_FEE : 0);

      setResult({
        price,
        totalKm: chargedKm,
        breakdown,
        routeGeometry: mapRoute.geometry,
      });
    } catch {
      setError("Greška pri računanju rute. Pokušajte ponovo.");
    } finally {
      setLoading(false);
    }
  }

  // Napomena zavisi od načina računanja / info note per pricing mode
  const infoNote = (() => {
    if (isRoundTrip) {
      return arrivalEnabled
        ? siteConfig.content.calculatorNoteRoundTrip
        : siteConfig.content.calculatorNoteRoundTripNoArrival;
    }
    return arrivalEnabled
      ? siteConfig.content.calculatorNoteOneWayWithArrival
      : siteConfig.content.calculatorNoteOneWay;
  })();

  return (
    <div className="space-y-5">
      {/* Info note */}
      <div className="flex gap-2 text-xs text-black/60 dark:text-zinc-400 bg-black/5 dark:bg-zinc-600/50 rounded-lg px-3 py-2.5">
        <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-black/40 dark:text-zinc-400" />
        <span>{infoNote}</span>
      </div>

      <div>
        <Label htmlFor="origin-det">
          <MapPin className="inline w-3.5 h-3.5 mr-1 text-yellow-500" />
          Mjesto kvara / polazište
        </Label>
        <AddressInput id="origin-det" placeholder="Upišite adresu ili grad..."
          value={origin} onSelect={(p) => { setOrigin(p); setResult(null); setError(null); }} />
      </div>

      <div>
        <Label htmlFor="dest-det">
          <MapPin className="inline w-3.5 h-3.5 mr-1 text-red-500" />
          Odredište
        </Label>
        <AddressInput id="dest-det" placeholder="Upišite adresu ili grad..."
          value={dest} onSelect={(p) => { setDest(p); setResult(null); setError(null); }} />
      </div>

      <div>
        <Label htmlFor="vehicle-det">
          <Truck className="inline w-3.5 h-3.5 mr-1 text-yellow-500" />
          Tip vozila
        </Label>
        <StyledSelect id="vehicle-det" value={vehicle}
          onChange={(v) => { setVehicle(v as VehicleCategory); setResult(null); setError(null); }}
          options={VEHICLE_OPTIONS} placeholder="Izaberite tip vozila" />
      </div>

      {error && (
        <p className="text-sm px-4 py-3 rounded-lg bg-red-50 border border-red-200 text-red-600 dark:bg-red-900/20 dark:border-red-800/40 dark:text-red-400">
          {error}
        </p>
      )}

      <button onClick={handleCalculate} disabled={loading}
        className="w-full py-3.5 rounded-lg bg-black hover:bg-zinc-800 disabled:opacity-60 disabled:cursor-not-allowed text-yellow-400 font-semibold text-base transition dark:bg-yellow-500 dark:text-black dark:hover:bg-yellow-400">
        {loading ? "Računam rutu..." : "Izračunajte"}
      </button>

      {/* Map — always shown, populates when coords are available */}
      <MapView
        originCoords={origin?.coords ?? null}
        destCoords={dest?.coords ?? null}
        routeGeometry={result?.routeGeometry ?? null}
      />

      {result && (
        <ResultBox
          price={result.price}
          totalKm={result.totalKm}
          breakdown={result.breakdown}
        />
      )}
    </div>
  );
}

// ─── Brzi kalkulator ──────────────────────────────────────────────────────────
// Korisnik unosi kilometražu transporta.
// one-way: ukupno = uneseno km; round-trip: ukupno = km × 2.

function BrziKalkulator() {
  const [km, setKm]           = useState("");
  const [vehicle, setVehicle] = useState<VehicleCategory | "">("");
  const [result, setResult]   = useState<{ price: number; totalKm: number; breakdown: string } | null>(null);
  const [error, setError]     = useState<string | null>(null);

  function handleCalculate() {
    const kmNum = Number(km);
    if (!km || isNaN(kmNum) || kmNum <= 0) {
      setError("Unesite ispravnu kilometražu.");
      setResult(null);
      return;
    }
    if (!vehicle) {
      setError("Izaberite tip vozila.");
      setResult(null);
      return;
    }
    setError(null);
    // one-way: samo transport; round-trip: transport + povratak
    const totalKm = isRoundTrip ? Math.round(kmNum * 2) : Math.round(kmNum);

    const parts: string[] = [`Transport: ${Math.round(kmNum)} km`];
    if (isRoundTrip) parts.push(`Povratak: ${Math.round(kmNum)} km`);
    if (arrivalEnabled) parts.push(`Dolazak iz Sarajeva: naknada ${ARRIVAL_FEE} KM`);

    setResult({
      price:
        calcPrice(totalKm, vehicle as VehicleCategory) +
        (arrivalEnabled ? ARRIVAL_FEE : 0),
      totalKm,
      breakdown: parts.join("  |  "),
    });
  }

  // Napomena zavisi od načina računanja / info note per pricing mode
  const infoNote = (() => {
    if (isRoundTrip) {
      return arrivalEnabled
        ? siteConfig.content.quickNoteRoundTripWithArrival
        : siteConfig.content.quickNoteRoundTrip;
    }
    return arrivalEnabled
      ? siteConfig.content.quickNoteOneWayWithArrival
      : siteConfig.content.quickNoteOneWay;
  })();

  return (
    <div className="space-y-5">
      <div className="flex gap-2 text-xs text-black/60 dark:text-zinc-400 bg-black/5 dark:bg-zinc-600/50 rounded-lg px-3 py-2.5">
        <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-black/40 dark:text-zinc-400" />
        <span>{infoNote}</span>
      </div>

      <div>
        <Label htmlFor="km-input">Kilometraža transporta (km)</Label>
        <input
          id="km-input"
          type="number"
          min="1"
          value={km}
          onChange={(e) => { setKm(e.target.value); setResult(null); setError(null); }}
          placeholder="npr. 125"
          className="
            w-full px-4 py-3 rounded-lg border transition
            bg-white border-zinc-300 text-zinc-900 placeholder:text-zinc-400
            focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent
            dark:bg-zinc-600 dark:border-zinc-500 dark:text-white dark:placeholder:text-zinc-400
          "
        />
      </div>

      <div>
        <Label htmlFor="vehicle-brzi">
          <Truck className="inline w-3.5 h-3.5 mr-1 text-yellow-500" />
          Tip vozila
        </Label>
        <StyledSelect id="vehicle-brzi" value={vehicle}
          onChange={(v) => { setVehicle(v as VehicleCategory); setResult(null); setError(null); }}
          options={VEHICLE_OPTIONS} placeholder="Izaberite tip vozila" />
      </div>

      {error && (
        <p className="text-sm px-4 py-3 rounded-lg bg-red-50 border border-red-200 text-red-600 dark:bg-red-900/20 dark:border-red-800/40 dark:text-red-400">
          {error}
        </p>
      )}

      <button onClick={handleCalculate}
        className="w-full py-3.5 rounded-lg bg-black hover:bg-zinc-800 active:bg-zinc-700 text-yellow-400 font-semibold text-base transition dark:bg-yellow-500 dark:text-black dark:hover:bg-yellow-400">
        Izračunajte
      </button>

      {result && (
        <ResultBox
          price={result.price}
          totalKm={result.totalKm}
          breakdown={result.breakdown}
        />
      )}
    </div>
  );
}

// ─── Main export ──────────────────────────────────────────────────────────────

export default function PriceCalculator() {
  const [activeTab, setActiveTab] = useState<"detailed" | "quick">("detailed");

  const footerModeNote = isRoundTrip
    ? siteConfig.content.calculatorFooterModeNoteRoundTrip
    : siteConfig.content.calculatorFooterModeNoteOneWay;

  return (
    <section id="calculator" className="py-20 px-6 bg-yellow-500 dark:bg-zinc-800">
      <div className="container mx-auto max-w-2xl">

        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-black/10 dark:bg-yellow-500/10 border border-black/20 dark:border-yellow-500/40 mb-4">
            <Calculator className="w-7 h-7 text-black dark:text-yellow-500" />
          </div>
          <h2 className="text-3xl font-bold mb-3 text-black dark:text-white">Kalkulator cijene</h2>
          <p className="text-sm max-w-md mx-auto text-black/70 dark:text-zinc-400">
            Kalkulator daje okvirnu, neobavezujuću cijenu.{" "}
            <a href={siteConfig.pricing.phoneHref} className="font-medium underline hover:no-underline text-black dark:text-yellow-400 dark:no-underline dark:hover:underline">
              Pozovite {siteConfig.pricing.phone}
            </a>{" "}
            za tačnu cijenu i provjeru dostupnosti.
          </p>
        </div>

        {/* Tabs */}
        <div className="flex rounded-xl p-1 mb-8 bg-black/10 dark:bg-zinc-700 border border-black/10 dark:border-zinc-600">
          {(["detailed", "quick"] as const).map((tab) => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition ${
                activeTab === tab
                  ? "bg-black text-yellow-400 shadow"
                  : "text-black/60 hover:text-black dark:text-zinc-300 dark:hover:text-white"
              }`}>
              {tab === "detailed" ? "Detaljni kalkulator" : "Brzi kalkulator"}
            </button>
          ))}
        </div>

        {/* Card */}
        <div className="rounded-2xl p-6 md:p-8 bg-white border border-black/10 dark:bg-zinc-700 dark:border-zinc-600">
          {activeTab === "detailed" ? <DetailedCalculator /> : <BrziKalkulator />}
        </div>

        <p className="text-center text-xs mt-5 text-black/50 dark:text-zinc-500">
          Rute i udaljenosti se računaju putem OpenStreetMap OSRM servisa. {footerModeNote}
        </p>
      </div>
    </section>
  );
}
