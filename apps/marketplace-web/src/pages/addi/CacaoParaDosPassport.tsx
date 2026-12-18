/**
 * Pasaporte de trazabilidad · Cacao para dos (kit Addi).
 * Ruta: /pasaportes/addi/cacao-para-dos — destino de los QR cp26, zr01 y zr02.
 * Diseño fuente: docs/qr-addi/cp26_cacao_para_dos.html.
 * El contenido vive en las constantes de abajo para editarlo sin tocar el layout.
 */
import {
  PassportHero,
  PassportItem,
  PassportShell,
  type PassportSpec,
} from "@/components/addi-passport/PassportShell";

const CHIPUELO_PROFILE_URL = "/artesano/centro-artesanal-chipuelo-oriente";

const KIT_ITEMS: {
  title: string;
  description: string;
  specs?: PassportSpec[];
  preparation?: string;
  link?: { href: string; label: string };
}[] = [
  {
    title: "Chocolate de mesa",
    description:
      "Chocolate 100% cacao, elaborado por Zurych Chocolate Artesanal SAS.",
    specs: [
      { label: "Contenido", value: "250 g" },
      { label: "Lote", value: "10-26" },
      { label: "Vence", value: "16/10/2027" },
    ],
    preparation:
      "Disuelve una porción en agua o leche caliente y bate hasta integrar. Ajusta la cantidad a tu gusto.",
  },
  {
    title: "Cacao en polvo",
    description:
      "Cacao elaborado a pequeña escala por Zurych Chocolate Artesanal SAS.",
    specs: [
      { label: "Contenido", value: "200 g" },
      { label: "Lote", value: "11-26" },
      { label: "Vence", value: "17/11/2027" },
    ],
    preparation:
      "Mezcla el cacao con un poco de líquido caliente antes de añadir el resto, para integrarlo mejor.",
  },
  {
    title: "Tazas chocolateras",
    description:
      "Cerámica negra artesanal del Centro Artesanal Chipuelo Oriente, en El Guamo, Tolima.",
    link: { href: CHIPUELO_PROFILE_URL, label: "Conocer el taller" },
  },
];

const CacaoIllustration = () => (
  <svg
    viewBox="0 0 440 310"
    width="100%"
    role="img"
    aria-label="Ilustración editorial de una mazorca de cacao"
  >
    <g transform="translate(220 157) rotate(-24)">
      <path
        d="M0-116 C-72-88-77 57 0 116 C77 57 72-88 0-116Z"
        fill="#b66c43"
        stroke="#71452e"
        strokeWidth="3"
      />
      <path
        d="M0-116 C-32-60-34 58 0 116 M0-116 C32-60 34 58 0 116 M0-116 C-58-63-57 50 0 116 M0-116 C58-63 57 50 0 116"
        fill="none"
        stroke="#75482e"
        strokeWidth="2.5"
      />
      <path
        d="M-5-112 Q-13-132 8-142"
        fill="none"
        stroke="#71543b"
        strokeWidth="6"
        strokeLinecap="round"
      />
    </g>
    <path
      d="M71 224 Q111 159 161 167 Q125 214 71 224Z M369 83 Q327 135 285 131 Q311 90 369 83Z"
      fill="#788263"
      stroke="#59674c"
      strokeWidth="2"
    />
    <path d="M73 224 L155 172 M368 83 L291 128" stroke="#59674c" strokeWidth="2" />
  </svg>
);

const CacaoParaDosPassport = () => (
  <PassportShell
    pageTitle="Pasaporte de trazabilidad · Cacao para dos | Telar"
    description="Pasaporte de origen del kit Cacao para dos, encargado por Addi y reunido por Telar."
    eyebrow="Pasaporte de trazabilidad · Addi"
    title={
      <>
        Cacao <em>para dos</em>
      </>
    }
    subtitle="Un origen que se comparte en la mesa."
    commission="Este regalo fue encargado por Addi y reúne el trabajo de familias campesinas y talleres artesanales de Colombia."
  >
    <PassportHero
      variant="cacao"
      illustration={<CacaoIllustration />}
      originTag="San Pedro del Opón · Landázuri · Santander"
      lead="El cacao de este kit nace en familias campesinas de la vereda San Pedro del Opón y se cultiva sin agroquímicos."
      body="En Zurych, una familia cacaocultora transforma el grano a pequeña escala desde 2018: lo fermenta, lo tuesta y lo muele para conservar sus aromas y su carácter."
    />

    <section>
      <h2>Lo que encuentras en el kit</h2>
      <div className="grid">
        {KIT_ITEMS.map((item) => (
          <PassportItem key={item.title} {...item} />
        ))}
      </div>
    </section>

    <section>
      <h2>Origen y oficio</h2>
      <div className="grid">
        <PassportItem
          title="Zurych Chocolate Artesanal SAS"
          description="Familia cacaocultora que desde 2018 fermenta, tuesta y muele cacao a pequeña escala."
        >
          <p>
            <b>Origen del cacao:</b> vereda San Pedro del Opón, Landázuri,
            Santander.
          </p>
          <p>
            <b>Práctica de cultivo:</b> sin agroquímicos.
          </p>
        </PassportItem>
        <PassportItem
          title="Centro Artesanal Chipuelo Oriente"
          description="Tazas chocolateras de cerámica negra hechas artesanalmente."
        >
          <p>
            <b>Origen:</b> El Guamo, Tolima.
          </p>
        </PassportItem>
      </div>
    </section>
  </PassportShell>
);

export default CacaoParaDosPassport;
