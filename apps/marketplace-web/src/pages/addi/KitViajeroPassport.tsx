/**
 * Pasaporte de trazabilidad · Kit Viajero (kit Addi).
 * Ruta: /pasaportes/addi/kit-viajero — destino de los QR vj26, vj01 y vj02.
 * Diseño fuente: docs/qr-addi/vj26_kit_viajero.html.
 * No incluir afirmaciones sobre efectos de la lavanda hasta que Kogui las respalde.
 */
import {
  PassportHero,
  PassportItem,
  PassportShell,
} from "@/components/addi-passport/PassportShell";

const TALLERES_URL = "/tiendas";

const KIT_ITEMS = [
  {
    title: "Antifaz de lavanda y esencia",
    description: "Elaborado por Kogui.",
    specs: [
      { label: "Taller", value: "Kogui" },
      { label: "Origen", value: "Pasto, Nariño" },
      { label: "Contenido", value: "Lavanda y esencia" },
    ],
    link: { href: TALLERES_URL, label: "Explorar talleres en Telar" },
  },
  {
    title: "Portapasaporte y tag de cuero",
    description: "Piezas elaboradas por Taller BN.",
    specs: [
      { label: "Taller", value: "Taller BN" },
      { label: "Origen", value: "Sabana de Bogotá" },
      { label: "Material", value: "Cuero" },
    ],
    link: { href: TALLERES_URL, label: "Explorar talleres en Telar" },
  },
];

const ViajeroIllustration = () => (
  <svg
    viewBox="0 0 440 310"
    width="100%"
    role="img"
    aria-label="Ilustración editorial de un portapasaporte y una rama de lavanda"
  >
    <g transform="translate(145 51) rotate(-10 72 100)">
      <rect x="0" y="0" width="144" height="204" rx="10" fill="#76523c" stroke="#513728" strokeWidth="3" />
      <rect
        x="9"
        y="9"
        width="126"
        height="186"
        rx="6"
        fill="none"
        stroke="#b68b69"
        strokeWidth="2"
        strokeDasharray="3 3"
      />
      <circle cx="72" cy="76" r="21" fill="none" stroke="#d1aa86" strokeWidth="2" />
      <path
        d="M51 76 H93 M72 55 Q59 76 72 97 M72 55 Q85 76 72 97"
        fill="none"
        stroke="#d1aa86"
        strokeWidth="1.5"
      />
      <path d="M45 119 H99 M53 127 H91" stroke="#d1aa86" strokeWidth="2" />
    </g>
    <g fill="none" stroke="#637962" strokeWidth="3" strokeLinecap="round">
      <path d="M73 256 Q91 179 118 104" />
      <path d="M84 218 Q66 197 60 183 M94 190 Q114 174 126 158" />
    </g>
    <g fill="#85749b">
      <ellipse cx="119" cy="104" rx="6" ry="12" transform="rotate(20 119 104)" />
      <ellipse cx="110" cy="119" rx="6" ry="11" transform="rotate(-25 110 119)" />
      <ellipse cx="121" cy="127" rx="6" ry="11" transform="rotate(25 121 127)" />
      <ellipse cx="105" cy="140" rx="6" ry="11" transform="rotate(-25 105 140)" />
    </g>
  </svg>
);

const KitViajeroPassport = () => (
  <PassportShell
    pageTitle="Pasaporte de trazabilidad · Kit Viajero | Telar"
    description="Pasaporte de origen del Kit Viajero, encargado por Addi y reunido por Telar."
    eyebrow="Pasaporte de trazabilidad · Addi"
    title={
      <>
        Kit <em>Viajero</em>
      </>
    }
    subtitle="Oficios que acompañan nuevos caminos."
    commission="Este regalo fue encargado por Addi y reúne el trabajo de talleres artesanales de Colombia."
  >
    <PassportHero
      variant="viajero"
      illustration={<ViajeroIllustration />}
      originTag="Dos talleres · Dos oficios"
      lead="Un antifaz de lavanda y esencia, junto a un portapasaporte y un tag de cuero, forman este kit pensado para acompañar cada viaje."
      body="Cada pieza conecta el trabajo de dos talleres colombianos con un objeto pensado para acompañarte en el camino."
    />

    <section>
      <h2>Las piezas del kit</h2>
      <div className="grid">
        {KIT_ITEMS.map((item) => (
          <PassportItem key={item.title} {...item} />
        ))}
      </div>
    </section>

    <section>
      <h2>Origen y autoría</h2>
      <p className="section-copy">
        Kogui, en Pasto, Nariño, realiza el antifaz de lavanda y esencia. Taller
        BN, en la Sabana de Bogotá, elabora el portapasaporte y el tag de cuero.
      </p>
    </section>
  </PassportShell>
);

export default KitViajeroPassport;
