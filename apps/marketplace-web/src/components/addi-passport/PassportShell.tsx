import type { ReactNode } from "react";
import { Helmet } from "react-helmet-async";
import passportIcon from "@/assets/addi/telar-passport-icon.png";
import passportWord from "@/assets/addi/telar-passport-word.png";
import "./passport.css";

export const TELAR_SUPPORT_URL = "https://www.telar.la/";

interface PassportShellProps {
  pageTitle: string;
  description: string;
  eyebrow: string;
  title: ReactNode;
  subtitle: string;
  commission: string;
  children: ReactNode;
}

export const PassportShell = ({
  pageTitle,
  description,
  eyebrow,
  title,
  subtitle,
  commission,
  children,
}: PassportShellProps) => (
  <div className="addi-passport">
    <Helmet>
      <html lang="es" />
      <title>{pageTitle}</title>
      <meta name="description" content={description} />
      <meta name="theme-color" content="#f7f4ef" />
      <meta name="robots" content="noindex, nofollow" />
    </Helmet>

    <header className="topbar">
      <div className="topbar-inner">
        <a className="brand" href="/" aria-label="Telar">
          <img className="brand-icon" alt="" src={passportIcon} />
          <img className="brand-word" alt="Telar" src={passportWord} />
        </a>
        <span className="top-note">Historias hechas a mano · Colombia</span>
      </div>
    </header>

    <main>
      <article className="passport">
        <header className="passport-head">
          <p className="eyebrow">{eyebrow}</p>
          <h1>{title}</h1>
          <p className="subtitle">{subtitle}</p>
          <p className="commission">{commission}</p>
        </header>

        {children}

        <aside className="support">
          <div>
            <h2>Apoya la economía artesanal</h2>
            <p>
              Al comprar productos o patrocinar el trabajo de productores y
              artesanos locales, contribuyes al desarrollo de sus economías.
            </p>
          </div>
          <a
            className="support-link"
            href={TELAR_SUPPORT_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            Conoce cómo apoyar
          </a>
        </aside>

        <footer>
          <span>
            Telar acompaña la conexión entre talleres artesanales y quienes
            valoran su trabajo.
          </span>
          <a href="/">Explorar Telar ↗</a>
        </footer>
      </article>
    </main>
  </div>
);

interface PassportHeroProps {
  variant: "cacao" | "viajero";
  illustration: ReactNode;
  originTag: string;
  lead: string;
  body: string;
}

export const PassportHero = ({
  variant,
  illustration,
  originTag,
  lead,
  body,
}: PassportHeroProps) => (
  <div className="hero">
    <div className={`photo-placeholder is-${variant}`}>{illustration}</div>
    <div className="hero-copy">
      <p className="origin-tag">{originTag}</p>
      <p className="lead">{lead}</p>
      <p>{body}</p>
    </div>
  </div>
);

export interface PassportSpec {
  label: string;
  value: string;
}

interface PassportItemProps {
  title: string;
  description?: string;
  specs?: PassportSpec[];
  preparation?: string;
  link?: { href: string; label: string };
  children?: ReactNode;
}

export const PassportItem = ({
  title,
  description,
  specs,
  preparation,
  link,
  children,
}: PassportItemProps) => (
  <article className="item">
    <h3>{title}</h3>
    {description && <p>{description}</p>}
    {children}
    {specs && specs.length > 0 && (
      <div className="specs">
        {specs.map((spec) => (
          <div className="spec" key={spec.label}>
            <b>{spec.label}</b>
            <span>{spec.value}</span>
          </div>
        ))}
      </div>
    )}
    {preparation && (
      <div className="preparation">
        <h3>Preparación sugerida</h3>
        <p>{preparation}</p>
      </div>
    )}
    {link && (
      <a className="profile" href={link.href}>
        {link.label} <span aria-hidden="true">↗</span>
      </a>
    )}
  </article>
);
