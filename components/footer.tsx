import Link from "next/link"

export default function Footer() {
  return (
    <footer className="bg-black dark:bg-zinc-950 py-12 px-6">
      <div className="container mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <h3 className="text-yellow-400 dark:text-yellow-400 text-xl font-bold mb-4">Šlep Služba Sarajevo</h3>
          <p className="mb-4 text-zinc-300 dark:text-zinc-400">Vaš pouzdani partner za vuču, dostupan 24/7 za sve vaše hitne potrebe vezane za vozila.</p>
          <Link href="https://olx.ba/artikal/53689504" target="_blank" rel="noopener noreferrer">
            <img src="/olx.svg" alt="OLX" className="w-6 h-6 invert opacity-70 hover:opacity-100 transition-opacity" />
          </Link>
        </div>
        <div>
          <h4 className="text-lg font-semibold mb-4 text-white dark:text-white">Brzi linkovi</h4>
          <ul className="space-y-2">
            <li><Link href="#"            className="text-zinc-400 hover:text-yellow-400 dark:text-zinc-500 dark:hover:text-yellow-400 transition-colors">Početna</Link></li>
            <li><Link href="#services"    className="text-zinc-400 hover:text-yellow-400 dark:text-zinc-500 dark:hover:text-yellow-400 transition-colors">Usluge</Link></li>
            <li><Link href="#why-choose-us" className="text-zinc-400 hover:text-yellow-400 dark:text-zinc-500 dark:hover:text-yellow-400 transition-colors">Zašto izabrati nas</Link></li>
            <li><Link href="#pricing"     className="text-zinc-400 hover:text-yellow-400 dark:text-zinc-500 dark:hover:text-yellow-400 transition-colors">Cjenovnik</Link></li>
            <li><Link href="#calculator"  className="text-zinc-400 hover:text-yellow-400 dark:text-zinc-500 dark:hover:text-yellow-400 transition-colors">Kalkulator</Link></li>
            <li><Link href="#contact"     className="text-zinc-400 hover:text-yellow-400 dark:text-zinc-500 dark:hover:text-yellow-400 transition-colors">Kontakt</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-lg font-semibold mb-4 text-white dark:text-white">Usluge</h4>
          <ul className="space-y-2 text-zinc-400 dark:text-zinc-500">
            <li>Vučna služba</li>
            <li>Pomoć na putu</li>
            <li>Izvlačenje vozila</li>
            <li>Dostupnost 24/7</li>
          </ul>
        </div>
        <div className="text-zinc-400 dark:text-zinc-500">
          <h4 className="text-lg font-semibold mb-4 text-white dark:text-white">Kontakt podaci</h4>
          <p>Adresa: Kolodvorska 8</p>
          <p>Sarajevo</p>
          <p>Telefon: (+387) 62 223 225</p>
          <p>Email: slepsluzbabakir@gmail.com</p>
        </div>
      </div>
      <div className="container mx-auto mt-8 pt-8 border-t border-zinc-800 dark:border-zinc-800 text-zinc-500 dark:text-zinc-600">
        <p>&copy; 2025 Šlep Služba Sarajevo. Sva prava zadržana.</p>
        <p className="mt-2 text-sm">
          By <a href="https://github.com/harunridjevic" className="text-yellow-500 hover:underline dark:text-yellow-600" target="_blank" rel="noopener noreferrer">Harun Riđević</a>.
        </p>
      </div>
    </footer>
  )
}
