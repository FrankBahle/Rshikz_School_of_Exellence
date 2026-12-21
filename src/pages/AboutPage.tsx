import type { CSSProperties } from 'react'

const HERO_BG_URL =
  'https://images.unsplash.com/photo-1594552072238-b8a33785b261?auto=format&fit=crop&w=1800&q=80'

const palette = {
  bgDark: '#111110',
  bgParchment: '#f4efe6',
  gold: '#c2a364',
  inkLight: '#f4efe6',
  inkMutedLight: '#d8d2c7',
  inkDark: '#141413',
  inkMutedDark: '#4f4b44',
  fontSerif: "'Cormorant Garamond', 'Playfair Display', Georgia, 'Times New Roman', serif",
  fontSans: "'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif",
}

const styles: Record<string, CSSProperties> = {
  root: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: palette.bgDark,
    color: palette.inkDark,
    fontFamily: palette.fontSans,
  },
  container: {
    width: '100%',
    maxWidth: '1180px',
    margin: '0 auto',
    padding: '0 32px',
    boxSizing: 'border-box',
  },
  heroSection: {
    position: 'relative',
    backgroundImage: `linear-gradient(90deg, rgba(17, 17, 16, 0.88) 0%, rgba(17, 17, 16, 0.58) 52%, rgba(17, 17, 16, 0.35) 100%), url("${HERO_BG_URL}")`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    color: palette.inkLight,
    padding: '110px 0 120px',
  },
  eyebrow: {
    color: palette.gold,
    fontSize: '0.72rem',
    fontWeight: 600,
    letterSpacing: '0.22em',
    textTransform: 'uppercase',
    margin: '0 0 22px',
  },
  heroHeading: {
    fontFamily: palette.fontSerif,
    fontSize: 'clamp(3rem, 5.8vw, 4.8rem)',
    fontWeight: 500,
    lineHeight: 1.05,
    letterSpacing: '-0.01em',
    margin: '0 0 24px',
  },
  heroItalic: {
    fontStyle: 'italic',
    color: palette.gold,
    fontWeight: 400,
  },
  heroSubcopy: {
    maxWidth: '520px',
    color: palette.inkMutedLight,
    fontSize: '0.96rem',
    lineHeight: 1.65,
    margin: 0,
  },
  approachSection: {
    flex: 1,
    backgroundColor: palette.bgParchment,
    color: palette.inkDark,
    padding: '92px 0 104px',
  },
  approachGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '48px',
    alignItems: 'start',
  },
  approachHeading: {
    fontFamily: palette.fontSerif,
    fontSize: 'clamp(2.2rem, 3.8vw, 3.1rem)',
    fontWeight: 500,
    lineHeight: 1.12,
    margin: 0,
    color: palette.inkDark,
  },
  approachBody: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
    color: palette.inkMutedDark,
    fontSize: '0.96rem',
    lineHeight: 1.72,
    maxWidth: '520px',
  },
  paragraph: {
    margin: 0,
  },
  exploreBtn: {
    alignSelf: 'flex-start',
    marginTop: '14px',
    backgroundColor: palette.gold,
    color: palette.inkDark,
    border: 'none',
    padding: '15px 28px',
    fontFamily: palette.fontSans,
    fontSize: '0.72rem',
    fontWeight: 600,
    letterSpacing: '0.16em',
    textTransform: 'uppercase',
    cursor: 'pointer',
  },
}

interface AboutPageProps {
  onExploreCourses?: () => void
}

export function AboutPage({ onExploreCourses }: AboutPageProps) {
  return (
    <div style={styles.root}>
      <section style={styles.heroSection}>
        <div style={styles.container}>
          <p style={styles.eyebrow}>OUR ACADEMY</p>
          <h1 style={styles.heroHeading}>
            Built on skill.
            <br />
            <span style={styles.heroItalic}>Driven by vision.</span>
          </h1>
          <p style={styles.heroSubcopy}>
            R.Shikz School of Excellence is an accredited fashion training academy based at 72
            Dahl Street, Polokwane, Limpopo, South Africa.
          </p>
        </div>
      </section>

      <section style={styles.approachSection}>
        <div style={styles.container}>
          <div style={styles.approachGrid}>
            <div>
              <p style={styles.eyebrow}>OUR APPROACH</p>
              <h2 style={styles.approachHeading}>
                Fashion education
                <br />
                with purpose.
              </h2>
            </div>

            <div style={styles.approachBody}>
              <p style={styles.paragraph}>
                We welcome aspiring fashion creatives and guide them through structured training
                designed to develop practical sewing and garment-construction skills.
              </p>
              <p style={styles.paragraph}>
                Our 2027 programme range includes full-time progressive phases, specialist
                training, part-time study and short courses.
              </p>
              <p style={styles.paragraph}>
                Our admissions process is designed to be clear and fair: applicants submit their
                details, the academy reviews each application, and only approved applicants
                receive payment instructions.
              </p>

              <button
                type="button"
                style={styles.exploreBtn}
                onClick={() => onExploreCourses?.()}
              >
                EXPLORE THE COURSES
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default AboutPage