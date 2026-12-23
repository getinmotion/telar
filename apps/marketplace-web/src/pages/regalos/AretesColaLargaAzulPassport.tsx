/**
 * Pasaporte de origen · Aretes Cola Larga - Azul (Tatiana Apráez Joyas).
 * Se sirve directamente en /q/ta01 (HTTP 200, sin redirección), como pide el
 * diseño fuente docs/qr-addi/Pasaporte_Digital_Telar_Aretes_Cola_Larga_Azul.html.
 * Mide de forma agregada la visita (escaneo) y los clics marcados con data-event.
 * No hay formulario de registro de unidad: la referencia es del producto, no de un código individual.
 */
import { useEffect, useRef, type MouseEvent } from "react";
import { Helmet } from "react-helmet-async";
import { trackQrEvent, trackQrPageView } from "@/lib/qrTracking";
import passportIcon from "@/assets/addi/telar-passport-icon.png";
import passportWord from "@/assets/addi/telar-passport-word.png";
import "@/components/gift-passport/gift-passport.css";

const QR_CODE = "ta01";
const CANONICAL_URL = "https://telar.co/q/ta01";
const WORKSHOP_URL = "/artesano/tatiana-apr-ez-joyas";
const PRODUCT_URL = "/product/7288f55b-02d9-40db-8600-2b8f872866db";
const PRODUCT_REFERENCE = "7288F55B";
const CATALOG_URL = "/productos?utm_source=regalo&utm_medium=pasaporte&utm_campaign=ta01";
const PARTNERSHIP_URL = "https://telar.la/?utm_source=regalo&utm_medium=pasaporte&utm_campaign=ta01";
const CONTACT_EMAIL = "carlos@telar.la";
const CONTACT_MAILTO = `mailto:${CONTACT_EMAIL}?subject=Alianza%20con%20Telar%20%7C%20Regalo%20artesanal`;

const AretesColaLargaAzulPassport = () => {
  const tracked = useRef(false);

  useEffect(() => {
    if (tracked.current) return;
    tracked.current = true;
    trackQrPageView(QR_CODE);
  }, []);

  const handleClick = (event: MouseEvent<HTMLElement>) => {
    const target = (event.target as HTMLElement).closest<HTMLElement>("[data-event]");
    const eventType = target?.dataset.event;
    if (eventType) trackQrEvent(QR_CODE, eventType);
  };

  const scrollToOrigin = (event: MouseEvent<HTMLAnchorElement>) => {
    const section = document.getElementById("origen");
    if (!section) return;
    event.preventDefault();
    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    section.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  };

  return (
    <div className="gift-passport" onClick={handleClick}>
      <Helmet>
        <html lang="es-CO" />
        <title>Aretes Cola Larga - Azul · Pasaporte de origen | Telar</title>
        <meta
          name="description"
          content="Conoce el taller, oficio y territorio detrás de los Aretes Cola Larga - Azul de Tatiana Apráez Joyas, un regalo especial curado por Telar."
        />
        <link rel="canonical" href={CANONICAL_URL} />
      </Helmet>

      <main>
        <header>
          <span className="kicker">Pasaporte de origen</span>
          <a className="wordmark" href="/" aria-label="Telar, inicio">
            <img className="wordmark-icon" alt="" src={passportIcon} />
            <img className="wordmark-word" alt="Telar" src={passportWord} />
          </a>
        </header>

        <section className="hero">
          <p className="overline">Un regalo especial para ti · Selección artesanal</p>
          <h1>Aretes Cola Larga - Azul</h1>
          <p className="sub">Un homenaje a las aves de Colombia</p>
          <p>
            Alguien que te quiere mucho pensó en un regalo muy especial para ti y nos encargó estos
            aretes. Esta pieza, creada por Tatiana Apráez Joyas y curada por Telar, reúne el oficio
            artesanal y el diseño contemporáneo para acompañarte con una historia propia.
          </p>
          <a href="#origen" onClick={scrollToOrigin}>
            Conoce el origen de tu pieza
          </a>
        </section>

        <section id="origen" className="section">
          <h2>El origen de tu pieza</h2>
          <article className="piece">
            <span className="overline">Joyería artesanal · Aretes Cola Larga - Azul</span>
            <h3>Tatiana Apráez Joyas</h3>
            <p className="place">Bogotá D.C., Colombia</p>
            <p>
              Desde Bogotá, Tatiana Apráez Joyas explora el encuentro entre los saberes artesanales y
              el diseño contemporáneo. Su trabajo invita a mirar el oficio como una forma de conservar
              memorias y darles nuevos significados.
            </p>
            <p>
              Estos aretes están inspirados en la diversidad de aves de Colombia. La autora transforma
              esa inspiración en una pieza de joyería artesanal, combinando plata, acero y arcilla
              polimérica tallada a mano.
            </p>
            <div className="facts">
              <div className="fact">
                <strong>Materiales</strong>Plata, acero y arcilla polimérica
              </div>
              <div className="fact">
                <strong>Oficio</strong>Tallado a mano
              </div>
            </div>
            <a data-event="workshop_click" href={WORKSHOP_URL}>
              Conoce el taller
            </a>
          </article>
        </section>

        <section className="section">
          <h2>Hecho a mano, con nombre propio.</h2>
          <p className="origin">
            Detrás de cada pieza hay un taller, un oficio, una historia y un territorio. Conocer de
            dónde viene es también reconocer el valor de quienes la hicieron.
          </p>
          <p>
            Esperamos que, cada vez que uses estos aretes, te recuerden el cariño con el que fueron
            elegidos.
          </p>
        </section>

        <section className="activation">
          <h2>Tu pasaporte de origen</h2>
          <p>
            Esta selección artesanal tiene su propia historia en Telar. Puedes consultar la ficha de
            la pieza y conocer a quien la hizo.
          </p>
          <p className="footnote">Referencia de producto: {PRODUCT_REFERENCE}</p>
          <a className="btn" data-event="product_click" href={PRODUCT_URL}>
            Ver la pieza en Telar
          </a>
        </section>

        <section className="impact" id="telar">
          <span className="overline">Una invitación de Telar</span>
          <h2>Que el valor de lo hecho a mano llegue más lejos.</h2>
          <p>
            En Telar trabajamos junto a artesanos, talleres y productores de origen para que sus
            oficios tengan más oportunidades de crecer. Combinamos curaduría, tecnología e
            inteligencia artificial para ayudarles a fortalecer su presencia digital, contar la
            historia de sus piezas, gestionar sus catálogos y conectar con nuevos compradores y
            mercados.
          </p>
          <p>
            Creemos que el talento artesanal puede abrirse camino en la economía contemporánea sin
            perder su identidad. Cada compra reconoce un oficio; una alianza puede ampliar las
            oportunidades de un taller y su comunidad.
          </p>
          <h3>Hay muchas maneras de ser parte.</h3>
          <div className="action">
            <strong>Elige piezas con historia.</strong>
            <p>
              Descubre el catálogo de artesanos y productores y compra productos de origen para ti o
              para regalar.
            </p>
            <a className="btn secondary" data-event="catalog_click" href={CATALOG_URL}>
              Explora el catálogo
            </a>
          </div>
          <div className="action">
            <strong>Ayuda a abrir nuevos caminos para los talleres.</strong>
            <p>
              Si tu empresa busca impulsar el desarrollo de productores, explorar patrocinios, compras
              con propósito o programas de fortalecimiento, nos encantaría construir algo juntos.
            </p>
            <a className="btn secondary" data-event="partnership_click" href={PARTNERSHIP_URL}>
              Conoce cómo apoyar a los talleres
            </a>
          </div>
          <div className="action">
            <strong>Hagamos algo juntos.</strong>
            <p>
              Regalos corporativos diseñados con intención, programas para artesanos o nuevas
              iniciativas de impacto. Cuéntame qué tiene sentido para tu organización.
            </p>
            <a className="btn" data-event="contact_click" href={CONTACT_MAILTO}>
              Conversemos
            </a>
            <p className="footnote">
              Carlos Carrascal · Fundador, Equipo Telar
              <br />
              <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
            </p>
          </div>
        </section>

        <footer>
          <p>
            <strong>Gracias por ser parte de esta historia.</strong>
            <br />
            Curado por Telar · Elegido especialmente para ti
          </p>
          <div className="links">
            <a href="/">telar.co</a>
            <a href="https://telar.la/">telar.la</a>
          </div>
          <p className="footnote">Lo que pasa por las manos llega al corazón.</p>
        </footer>
      </main>
    </div>
  );
};

export default AretesColaLargaAzulPassport;
