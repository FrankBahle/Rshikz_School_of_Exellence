
import type { CSSProperties } from 'react'
import { PROGRAMMES } from '../data/programmes'

const palette = {
  bgDark: '#111110',
  bgParchment: '#f4efe6',
  calloutBg: '#e7e0d3',
  ruleParchment: '#ded6c7',
  gold: '#c2a364',
  inkLight: '#f4efe6',
  inkMutedLight: '#b8b2a6',
  inkDark: '#141413',
  inkMutedDark: '#57534c',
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
    backgroundColor: palette.bgDark,
    color: palette.inkLight,
    padding: '84px 0 96px',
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
    fontSize: 'clamp(3.2rem, 6vw, 5.2rem)',
    fontWeight: 500,
    lineHeight: 1.03,
    letterSpacing: '-0.01em',
    margin: '0 0 26px',
  },
  heroItalic: {
    fontStyle: 'italic',
    color: palette.gold,
    fontWeight: 400,
  },
  heroSubcopy: {
    maxWidth: '560px',
    color: palette.inkMutedLight,
    fontSize: '0.98rem',
    lineHeight: 1.65,
    margin: 0,
  },
  programmesSection: {
    flex: 1,
    backgroundColor: palette.bgParchment,
    color: palette.inkDark,
    padding: '72px 0 88px',
  },
  programmeRow: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
    gap: '40px',
    alignItems: 'start',
    padding: '52px 0',
    borderBottom: `1px solid ${palette.ruleParchment}`,
  },
  programmeNumber: {
    color: palette.gold,
    fontSize: '0.7rem',
    fontWeight: 600,
    letterSpacing: '0.2em',
    textTransform: 'uppercase',
    margin: '0 0 10px',
  },
  programmeTitle: {
    fontFamily: palette.fontSerif,
    fontSize: '2.25rem',
    fontWeight: 500,
    lineHeight: 1.12,
    margin: '0 0 8px',
  },
  programmeMeta: {
    color: palette.inkMutedDark,
    fontSize: '0.88rem',
    margin: '0 0 18px',
  },
  programmeModules: {
    margin: 0,
    paddingLeft: '18px',
    color: palette.inkMutedDark,
    fontSize: '0.9rem',
    lineHeight: 1.7,
  },
  programmeNote: {
    color: palette.inkMutedDark,
    fontSize: '0.9rem',
    lineHeight: 1.6,
    margin: 0,
  },
  programmeFees: {
    display: 'flex',
    flexDirection: 'column',
    gap: '22px',
    paddingTop: '28px',
  },
  programmeCta: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: '20px',
    paddingTop: '28px',
  },
  tuitionBlock: {
    minHeight: '54px',
  },
  feeAmount: {
    fontFamily: palette.fontSerif,
    fontSize: '1.85rem',
    fontWeight: 500,
    lineHeight: 1.1,
    margin: '0 0 4px',
  },
  feeLabel: {
    color: palette.inkMutedDark,
    fontSize: '0.78rem',
    margin: 0,
  },
  applyBtn: {
    backgroundColor: palette.gold,
    color: palette.inkDark,
    border: 'none',
    padding: '15px 26px',
    fontFamily: palette.fontSans,
    fontSize: '0.72rem',
    fontWeight: 600,
    letterSpacing: '0.16em',
    textTransform: 'uppercase',
    cursor: 'pointer',
  },
  admissionsCallout: {
    marginTop: '48px',
    backgroundColor: palette.calloutBg,
    padding: '22px 26px',
    fontSize: '0.86rem',
    color: palette.inkMutedDark,
  },
}

interface HomePageProps {
  onSelectProgramme?: (programmeId: string) => void
}

export function HomePage({ onSelectProgramme }: HomePageProps) {
  const handleApplyClick = (programmeId: string) => {
    if (onSelectProgramme) {
      onSelectProgramme(programmeId)
      return
    }

    document
      .getElementById('apply-notice')
      ?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div style={styles.root}>
      <section style={styles.heroSection}>
        <div style={styles.container}>
          <p style={styles.eyebrow}>
            THE 2027 ACADEMIC YEAR
          </p>

          <h1 style={styles.heroHeading}>
            Choose your path
            <br />
            <span style={styles.heroItalic}>
              in fashion.
            </span>
          </h1>

          <p style={styles.heroSubcopy}>
            Explore our programmes, course modules, duration and
            fees. All amounts are in South African rand (ZAR).
          </p>
        </div>
      </section>

      <section id="courses" style={styles.programmesSection}>
        <div style={styles.container}>
          <div>
            {PROGRAMMES.map((programme) => (
              <article
                key={programme.id}
                style={styles.programmeRow}
              >
                <div>
                  <p style={styles.programmeNumber}>
                    {programme.numberLabel}
                  </p>

                  <h2 style={styles.programmeTitle}>
                    {programme.title}
                  </h2>

                  <p style={styles.programmeMeta}>
                    {programme.meta}
                  </p>

                  {programme.modules.length > 0 && (
                    <ul style={styles.programmeModules}>
                      {programme.modules.map((mod) => (
                        <li key={mod}>{mod}</li>
                      ))}
                    </ul>
                  )}

                  {programme.note && (
                    <p style={styles.programmeNote}>
                      {programme.note}
                    </p>
                  )}
                </div>

                <div style={styles.programmeFees}>
                  <div>
                    <p style={styles.feeAmount}>
                      {programme.monthlyFee}
                    </p>

                    <p style={styles.feeLabel}>
                      Monthly fee
                    </p>
                  </div>

                  <div>
                    <p style={styles.feeAmount}>
                      {programme.registrationFee}
                    </p>

                    <p style={styles.feeLabel}>
                      Registration fee
                    </p>
                  </div>
                </div>

                <div style={styles.programmeCta}>
                  <div style={styles.tuitionBlock}>
                    <p style={styles.feeAmount}>
                      {programme.totalTuition}
                    </p>

                    <p style={styles.feeLabel}>
                      Total tuition
                    </p>
                  </div>

                  <button
                    type="button"
                    id={
                      programme.id === 'full-time-phase-1'
                        ? 'apply'
                        : undefined
                    }
                    style={styles.applyBtn}
                    onClick={() =>
                      handleApplyClick(programme.id)
                    }
                  >
                    APPLY FOR THIS COURSE
                  </button>
                </div>
              </article>
            ))}
          </div>

          <div
            id="apply-notice"
            style={styles.admissionsCallout}
          >
            <p style={{ margin: 0 }}>
              A registration fee of R1,200 applies to each
              programme. Applications are reviewed before any
              payment is requested. Payment instructions are
              issued only after approval.
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}

export default HomePage
