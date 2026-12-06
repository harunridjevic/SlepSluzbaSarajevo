import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Check } from "lucide-react";
import { siteConfig } from "@/lib/siteConfig";

// Cijena po kilometru za putnička vozila iz siteConfig / Per-km rate from siteConfig
const putnickoRatePerKm = siteConfig.pricing.vehicles.putnicko.ratePerKm
  .toString()
  .replace(".", ",");

const pricingPackages = [
  {
    title: "Transport putničkih vozila",
    price: `od ${putnickoRatePerKm} KM/km`,
    description: "Sarajevo i teritorija BiH",
    features: [
      "Brz dolazak na lokaciju (20-30 min)",
      "Stručan i ljubazan tim",
      "Sigurna i pouzdana usluga",
    ],
  },
  {
    title: "Transport teretnih vozila",
    price: "Cijena po dogovoru",
    description: "Cijena zavisi od tipa vozila i udaljenosti.",
    features: [
      "Šlepanje na veće udaljenosti",
      "Korištenje moderne i pouzdane opreme",
      "Transparentne cijene bez skrivenih troškova mogućnost plaćanja (VIRMAN) za pravna lica",
      
    ],
  },
  {
    title: "Druge usluge transporta",
    price: "Cijena po dogovoru.",
    description: "Usluga transporta radnih masina, viljuskara, kamiona i ostalih terata 2.5T do 6T po dogovoru!",
    features: [
      "Siguran transport teške opreme",
      "Usluga prilagođena vašim potrebama",
    ],
  },
];

export default function Pricing() {
  return (
    <section id="pricing" className="pt-20 pb-20 px-6 bg-black dark:bg-zinc-950">
      <div className="container mx-auto">
        <h2 className="text-3xl font-bold text-center mb-12 text-yellow-500">
          Cjenovnik
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {pricingPackages.map((pkg, index) => (
            <Card
              key={index}
              className="transition-all duration-300 hover:shadow-lg hover:-translate-y-1 bg-zinc-900 dark:bg-zinc-900 border-zinc-800 text-white"
            >
              <CardHeader>
                <CardTitle className="text-xl mb-1 text-white">{pkg.title}</CardTitle>
                <p className="text-2xl font-bold text-yellow-400">{pkg.price}</p>
                <CardDescription className="mt-2 text-zinc-400">{pkg.description}</CardDescription>
              </CardHeader>
              <CardContent className="mt-4 space-y-2">
                {pkg.features.map((feature, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <Check className="w-5 h-5 text-green-500 flex-shrink-0" />
                    <span className="text-zinc-200">{feature}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
