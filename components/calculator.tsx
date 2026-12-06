"use client";

import { useState } from "react";
import { Calculator, MapPin, Truck, ChevronDown } from "lucide-react";

// ─── Vehicle types ────────────────────────────────────────────────────────────

type VehicleCategory = "putnicko" | "teretno-mali" | "teretno-veliki";

const VEHICLE_OPTIONS: { value: VehicleCategory; label: string }[] = [
  { value: "putnicko",        label: "Putničko vozilo" },
  { value: "teretno-mali",    label: "Teretno vozilo 2,0 t – 3,5 t" },
  { value: "teretno-veliki",  label: "Teretno vozilo 3,5 t – 5,5 t" },
];

const RATE: Record<VehicleCategory, number> = {
  putnicko:         2.5,
  "teretno-mali":   3.5,
  "teretno-veliki": 4.0,
};
const MIN_PRICE: Record<VehicleCategory, number> = {
  putnicko:         50,
  "teretno-mali":   110,
  "teretno-veliki": 150,
};

function calcPrice(km: number, cat: VehicleCategory): number {
  const raw = Math.max(km * RATE[cat], MIN_PRICE[cat]);
  return Math.ceil(raw / 10) * 10;
}

// ─── Complete BiH municipality list (road km from Sarajevo) ──────────────────

type DestEntry = { name: string; km: number };

const DESTINATIONS: DestEntry[] = [
  { name: "Banja Luka",          km: 250 },
  { name: "Banovići",            km: 108 },
  { name: "Berkovići",           km: 180 },
  { name: "Bihać",               km: 300 },
  { name: "Bijeljina",           km: 180 },
  { name: "Bileća",              km: 205 },
  { name: "Blagaj",              km: 138 },
  { name: "Bosanska Kostajnica", km: 318 },
  { name: "Bosanska Krupa",      km: 290 },
  { name: "Bosanski Petrovac",   km: 300 },
  { name: "Bosansko Grahovo",    km: 230 },
  { name: "Bradina",             km: 50  },
  { name: "Bratunac",            km: 150 },
  { name: "Brčko",               km: 185 },
  { name: "Breza",               km: 32  },
  { name: "Brod",                km: 190 },
  { name: "Bugojno",             km: 125 },
  { name: "Busovača",            km: 85  },
  { name: "Bužim",               km: 365 },
  { name: "Čajniče",             km: 135 },
  { name: "Čapljina",            km: 165 },
  { name: "Cazin",               km: 345 },
  { name: "Čelinac",             km: 240 },
  { name: "Čelić",               km: 165 },
  { name: "Čitluk",              km: 155 },
  { name: "Derventa",            km: 185 },
  { name: "Doboj",               km: 160 },
  { name: "Doboj Istok",         km: 155 },
  { name: "Doboj Jug",           km: 148 },
  { name: "Dobretići",           km: 170 },
  { name: "Domaljevac-Šamac",    km: 215 },
  { name: "Donji Vakuf",         km: 110 },
  { name: "Drvar",               km: 270 },
  { name: "Foča",                km: 115 },
  { name: "Foča-Ustikolina",     km: 110 },
  { name: "Fojnica",             km: 55  },
  { name: "Gacko",               km: 175 },
  { name: "Glamoč",              km: 210 },
  { name: "Goražde",             km: 102 },
  { name: "Gornji Vakuf",        km: 115 },
  { name: "Gračanica",           km: 135 },
  { name: "Gradačac",            km: 180 },
  { name: "Gradiška",            km: 220 },
  { name: "Grude",               km: 160 },
  { name: "Hadžići",             km: 18  },
  { name: "Han Pijesak",         km: 70  },
  { name: "Ilidža",              km: 8   },
  { name: "Ilijaš",              km: 18  },
  { name: "Jablanica",           km: 78  },
  { name: "Jajce",               km: 150 },
  { name: "Kakanj",              km: 55  },
  { name: "Kalesija",            km: 140 },
  { name: "Kalinovik",           km: 85  },
  { name: "Kiseljak",            km: 30  },
  { name: "Kladanj",             km: 90  },
  { name: "Ključ",               km: 215 },
  { name: "Kneževo",             km: 195 },
  { name: "Konjic",              km: 58  },
  { name: "Kotor Varoš",         km: 215 },
  { name: "Kozarska Dubica",     km: 300 },
  { name: "Kreševo",             km: 42  },
  { name: "Krupa na Uni",        km: 310 },
  { name: "Kupres",              km: 155 },
  { name: "Laktaši",             km: 230 },
  { name: "Livno",               km: 180 },
  { name: "Ljubinje",            km: 215 },
  { name: "Ljubuški",            km: 158 },
  { name: "Lopare",              km: 170 },
  { name: "Lukavac",             km: 128 },
  { name: "Maglaj",              km: 140 },
  { name: "Milići",              km: 115 },
  { name: "Modriča",             km: 185 },
  { name: "Mostar",              km: 125 },
  { name: "Mrkonjić Grad",       km: 190 },
  { name: "Neum",                km: 205 },
  { name: "Nevesinje",           km: 145 },
  { name: "Novi Grad",           km: 310 },
  { name: "Novi Travnik",        km: 90  },
  { name: "Novo Goražde",        km: 105 },
  { name: "Odžak",               km: 205 },
  { name: "Olovo",               km: 50  },
  { name: "Orašje",              km: 215 },
  { name: "Osmaci",              km: 130 },
  { name: "Oštra Luka",          km: 265 },
  { name: "Pale",                km: 15  },
  { name: "Pale-Prača",          km: 55  },
  { name: "Pazarić",             km: 27  },
  { name: "Pelagićevo",          km: 215 },
  { name: "Petrovo",             km: 175 },
  { name: "Posušje",             km: 165 },
  { name: "Prijedor",            km: 250 },
  { name: "Prnjavor",            km: 220 },
  { name: "Prozor-Rama",         km: 100 },
  { name: "Ravno",               km: 230 },
  { name: "Ribnik",              km: 240 },
  { name: "Rogatica",            km: 65  },
  { name: "Rudo",                km: 115 },
  { name: "Sanski Most",         km: 241 },
  { name: "Sapna",               km: 148 },
  { name: "Šamac",               km: 215 },
  { name: "Šekovići",            km: 110 },
  { name: "Široki Brijeg",       km: 150 },
  { name: "Šipovo",              km: 175 },
  { name: "Sokolac",             km: 45  },
  { name: "Srebrenica",          km: 160 },
  { name: "Srebrenik",           km: 145 },
  { name: "Srbac",               km: 255 },
  { name: "Stanari",             km: 170 },
  { name: "Stolac",              km: 155 },
  { name: "Tarčin",              km: 35  },
  { name: "Teočak",              km: 158 },
  { name: "Tešanj",              km: 135 },
  { name: "Teslić",              km: 170 },
  { name: "Tomislavgrad",        km: 145 },
  { name: "Travnik",             km: 96  },
  { name: "Trebinje",            km: 242 },
  { name: "Trnovo",              km: 32  },
  { name: "Tuzla",               km: 123 },
  { name: "Ugljevik",            km: 190 },
  { name: "Usora",               km: 148 },
  { name: "Vareš",               km: 48  },
  { name: "Velika Kladuša",      km: 409 },
  { name: "Visoko",              km: 38  },
  { name: "Vitez",               km: 75  },
  { name: "Višegrad",            km: 120 },
  { name: "Vlasenica",           km: 100 },
  { name: "Vogošća",             km: 10  },
  { name: "Vukosavlje",          km: 200 },
  { name: "Zavidovići",          km: 100 },
  { name: "Zenica",              km: 72  },
  { name: "Žepče",               km: 115 },
  { name: "Živinice",            km: 115 },
  { name: "Zvornik",             km: 150 },
];

// ─── Shared styled select ─────────────────────────────────────────────────────

function StyledSelect({
  value, onChange, options, placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  placeholder: string;
}) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="
          w-full px-4 py-3 rounded-lg border transition appearance-none cursor-pointer
          bg-white border-zinc-300 text-zinc-900
          focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent
          dark:bg-zinc-600 dark:border-zinc-500 dark:text-white
        "
      >
        <option value="" disabled>{placeholder}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
    </div>
  );
}

function Label({ htmlFor, children }: { htmlFor: string; children: React.ReactNode }) {
  return (
    <label htmlFor={htmlFor} className="block text-sm font-medium mb-1.5 text-black/70 dark:text-zinc-300">
      {children}
    </label>
  );
}

// ─── Result box ───────────────────────────────────────────────────────────────

function ResultBox({ price, km }: { price: number; km: number }) {
  return (
    <div className="mt-6 p-5 rounded-xl text-center bg-yellow-50 border border-yellow-300 dark:bg-yellow-500/10 dark:border-yellow-500/40">
      <p className="text-sm mb-1 text-zinc-500 dark:text-zinc-400">Udaljenost od Sarajeva: ~{km} km</p>
      <p className="text-sm mb-2 text-zinc-600 dark:text-zinc-300">Okvirna cijena</p>
      <p className="text-4xl font-bold text-yellow-600 dark:text-yellow-400">
        {price.toLocaleString("bs")} KM
      </p>
      <p className="text-xs mt-3 text-zinc-400 dark:text-zinc-500">
        Cijena je orijentacijska. Pozovite{" "}
        <a href="tel:+38762299802" className="font-medium text-yellow-600 dark:text-yellow-400 hover:underline">
          062 299 802
        </a>{" "}
        za tačnu ponudu.
      </p>
    </div>
  );
}

// ─── Main export ──────────────────────────────────────────────────────────────

export default function PriceCalculator() {
  const [dest, setDest]       = useState("");
  const [vehicle, setVehicle] = useState<VehicleCategory | "">("");
  const [result, setResult]   = useState<{ price: number; km: number } | null>(null);
  const [error, setError]     = useState<string | null>(null);

  function handleCalculate() {
    if (!dest || !vehicle) {
      setError("Molimo izaberite odredište i tip vozila.");
      setResult(null);
      return;
    }
    setError(null);
    const entry = DESTINATIONS.find((d) => d.name === dest);
    if (!entry) return;
    setResult({ price: calcPrice(entry.km, vehicle as VehicleCategory), km: entry.km });
  }

  return (
    <section id="calculator" className="py-20 px-6 bg-yellow-500 dark:bg-zinc-800">
      <div className="container mx-auto max-w-xl">

        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-black/10 dark:bg-yellow-500/10 border border-black/20 dark:border-yellow-500/40 mb-4">
            <Calculator className="w-7 h-7 text-black dark:text-yellow-500" />
          </div>
          <h2 className="text-3xl font-bold mb-3 text-black dark:text-white">Kalkulator cijene</h2>
          <p className="text-sm max-w-md mx-auto text-black/70 dark:text-zinc-400">
            Kalkulator daje okvirnu, neobavezujuću cijenu.{" "}
            <a href="tel:+38762299802" className="font-medium underline hover:no-underline text-black dark:text-yellow-400 dark:no-underline dark:hover:underline">
              Pozovite 062 299 802
            </a>{" "}
            za tačnu cijenu i provjeru dostupnosti.
          </p>
        </div>

        {/* Card */}
        <div className="rounded-2xl p-6 md:p-8 bg-white border border-black/10 dark:bg-zinc-700 dark:border-zinc-600 space-y-5">

          {/* Fixed origin */}
          <div>
            <Label htmlFor="origin">
              <MapPin className="inline w-3.5 h-3.5 mr-1 text-yellow-500" />
              Polazna lokacija
            </Label>
            <input
              id="origin"
              readOnly
              disabled
              value="Sarajevo"
              className="w-full px-4 py-3 rounded-lg border bg-zinc-100 border-zinc-200 text-zinc-500 cursor-not-allowed dark:bg-zinc-500/50 dark:border-zinc-500 dark:text-zinc-400"
            />
          </div>

          {/* Destination dropdown */}
          <div>
            <Label htmlFor="dest">
              <MapPin className="inline w-3.5 h-3.5 mr-1 text-yellow-500" />
              Odredište
            </Label>
            <StyledSelect
              value={dest}
              onChange={(v) => { setDest(v); setResult(null); setError(null); }}
              options={DESTINATIONS.map((d) => ({ value: d.name, label: `${d.name} (${d.km} km)` }))}
              placeholder="Izaberite odredište"
            />
          </div>

          {/* Vehicle type */}
          <div>
            <Label htmlFor="vehicle">
              <Truck className="inline w-3.5 h-3.5 mr-1 text-yellow-500" />
              Tip vozila
            </Label>
            <StyledSelect
              value={vehicle}
              onChange={(v) => { setVehicle(v as VehicleCategory); setResult(null); setError(null); }}
              options={VEHICLE_OPTIONS}
              placeholder="Izaberite tip vozila"
            />
          </div>

          {error && (
            <p className="text-sm px-4 py-3 rounded-lg bg-red-50 border border-red-200 text-red-600 dark:bg-red-900/20 dark:border-red-800/40 dark:text-red-400">
              {error}
            </p>
          )}

          <button
            onClick={handleCalculate}
            className="w-full py-3.5 rounded-lg bg-black hover:bg-zinc-800 active:bg-zinc-700 text-yellow-400 font-semibold text-base transition dark:bg-yellow-500 dark:text-black dark:hover:bg-yellow-400"
          >
            Izračunajte
          </button>

          {result && <ResultBox price={result.price} km={result.km} />}
        </div>

        <p className="text-center text-xs mt-5 text-black/50 dark:text-zinc-500">
          Kilometraže su orijentacione cestovne udaljenosti od Sarajeva. Tačna cijena može odstupati zavisno od tačne adrese i odabrane rute.
        </p>
      </div>
    </section>
  );
}
