import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
import { Truck, Car, Wrench, Clock, Battery, Key, FuelIcon as GasPump, PenToolIcon as Tools, LifeBuoy as Help, Cog} from "lucide-react"

const usluge = [
  {
    icon: Truck,
    title: "Vučna služba",
    description: "Brz i siguran transport za sve vrste putničkih i teretnih vozila do 6 tone nosivosti. Mogućnost prijevoza 2 vozila.",
  },
  {
    icon: Car,
    title: "Pomoć na putu",
    description: "Brza pomoć za kvarove, probušene gume i druge hitne situacije, prevoz blokiranih vozila",
  },
  {
    icon: Help,
    title: "Izvlačenje vozila",
    description: "Brza i sigurna pomoć pri izvlačenju vozila iz nepristupačnih terena uz korištenje specijalizovane opreme.",
  }, 
  {
    icon: Cog,
    title: "Specijalni transporti",
    description: "Specijalan transport radnih mašina, viljuškara, kamiona i ostalih tereta do 6 tona.",
  }
]

export default function Usluge() {
  return (
    <section id="services" className="py-20 px-6 bg-black dark:bg-zinc-950">
      <div className="container mx-auto">
        <h2 className="text-3xl font-bold text-center mb-12 text-white">Naše sveobuhvatne usluge</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {usluge.map((usluga, index) => (
            <Card key={index} className="transition-all duration-300 hover:shadow-lg hover:-translate-y-1 bg-zinc-900 dark:bg-zinc-900 border-zinc-800 dark:border-zinc-800 text-white">
              <CardHeader>
                <usluga.icon className="w-12 h-12 text-yellow-500 mb-4" />
                <CardTitle className="text-white">{usluga.title}</CardTitle>
                <CardDescription className="text-zinc-400">{usluga.description}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
