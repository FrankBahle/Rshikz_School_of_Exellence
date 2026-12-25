
import { useState, type CSSProperties } from 'react'
import { HomePage } from './pages/HomePage'
import { AboutPage } from './pages/AboutPage'
import { AuthPage } from './pages/AuthPage'
import { useAuth } from './context/AuthContext'
import './App.css'

export type PageRoute = 'home' | 'about' | 'auth'

const palette = {
  bgDark: '#111110',
  bgDarkBorder: '#262522',
  gold: '#c2a364',
  inkLight: '#f4efe6',
  inkMutedLight: '#b8b2a6',
  fontSerif: "'Cormorant Garamond', 'Playfair Display', Georgia, 'Times New Roman', serif",
  fontSans: "'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif",
}

const layoutStyles: Record<string, CSSProperties> = {
  shell: {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: palette.bgDark,
    fontFamily: palette.fontSans,
  },
  container: {
    width: '100%',
    maxWidth: '1180px',
    margin: '0 auto',
    padding: '0 32px',
    boxSizing: 'border-box',
  },
  header: {
    backgroundColor: palette.bgDark,
    borderBottom: `1px solid ${palette.bgDarkBorder}`,
    padding: '18px 0',
  },
  headerInner: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '24px',
    flexWrap: 'wrap',
  },
  brandLockup: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '14px',
    textDecoration: 'none',
    color: 'inherit',
  },
  brandBadge: {
    width: '50px',
    height: '50px',
    backgroundColor: '#ffffff',
    borderRadius: '3px',
    display: 'grid',
    placeItems: 'center',
    padding: '4px',
    flexShrink: 0,
    boxSizing: 'border-box',
  },
  brandBadgeCrest: {
    color: palette.gold,
    fontFamily: palette.fontSerif,
    fontSize: '1.5rem',
    fontWeight: 700,
    lineHeight: 1,
  },
  brandText: {
    display: 'flex',
    flexDirection: 'column',
    lineHeight: 1.15,
  },
  brandTitle: {
    color: palette.inkLight,
    fontSize: '1.15rem',
    fontWeight: 600,
    letterSpacing: '0.16em',
  },
  brandSubtitle: {
    color: palette.gold,
    fontSize: '0.62rem',
    fontWeight: 500,
    letterSpacing: '0.18em',
    marginTop: '3px',
  },
  nav: {
    display: 'flex',
    alignItems: 'center',
    gap: '32px',
    fontSize: '0.75rem',
    fontWeight: 500,
    letterSpacing: '0.14em',
    color: palette.inkLight,
    flexWrap: 'wrap',
  },
  navBtn: {
    color: palette.inkLight,
    background: 'none',
    border: 'none',
    padding: 0,
    font: 'inherit',
    letterSpacing: 'inherit',
    cursor: 'pointer',
  },
  navApplyBtn: {
    border: `1px solid ${palette.gold}`,
    color: palette.gold,
    padding: '11px 20px',
    background: 'none',
    font: 'inherit',
    letterSpacing: 'inherit',
    cursor: 'pointer',
  },
  main: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
  },
  footer: {
    backgroundColor: palette.bgDark,
    color: palette.inkMutedLight,
    padding: '48px 0',
    marginTop: 'auto',
  },
  footerInner: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '24px',
    flexWrap: 'wrap',
  },
  footerContact: {
    fontSize: '0.82rem',
    lineHeight: 1.7,
  },
  footerParagraph: {
    margin: 0,
  },
  footerLink: {
    color: 'inherit',
    textDecoration: 'none',
  },
  footerCopyright: {
    fontSize: '0.78rem',
    color: palette.inkMutedLight,
    margin: 0,
  },
}

function BrandMark({ onGoHome }: { onGoHome: () => void }) {
  return (
    <a
      href="#top"
      style={layoutStyles.brandLockup}
      onClick={(e) => {
        e.preventDefault()
        onGoHome()
      }}
    >
      <div style={layoutStyles.brandBadge}>
        <span style={layoutStyles.brandBadgeCrest}>R</span>
      </div>

      <div style={layoutStyles.brandText}>
        <span style={layoutStyles.brandTitle}>R.SHIKZ</span>

        <span style={layoutStyles.brandSubtitle}>
          SCHOOL OF EXCELLENCE
        </span>
      </div>
    </a>
  )
}

export function App() {
  const [page, setPage] = useState<PageRoute>('home')

  const { user } = useAuth()

  const [selectedProgramme, setSelectedProgramme] =
    useState<string | null>(null)

  const [authMode, setAuthMode] =
    useState<'login' | 'register'>('login')

  const navigateAndScroll = (
    targetPage: PageRoute,
    sectionId?: string
  ) => {
    setPage(targetPage)

    requestAnimationFrame(() => {
      if (sectionId) {
        document
          .getElementById(sectionId)
          ?.scrollIntoView({ behavior: 'smooth' })
      } else {
        window.scrollTo({
          top: 0,
          behavior: 'smooth',
        })
      }
    })
  }

  const handleSignIn = () => {
    setAuthMode('login')
    navigateAndScroll('auth')
  }

  const handleApplyNow = () => {
    setAuthMode('register')
    navigateAndScroll('auth')
  }

  const handleSelectProgramme = (programmeId: string) => {
    setSelectedProgramme(programmeId)
    setAuthMode('register')
    navigateAndScroll('auth')
  }

  return (
    <div id="top" style={layoutStyles.shell}>

      {/* Header */}
      <header style={layoutStyles.header}>
        <div
          style={{
            ...layoutStyles.container,
            ...layoutStyles.headerInner,
          }}
        >
          <BrandMark
            onGoHome={() => navigateAndScroll('home')}
          />

          <nav
            style={layoutStyles.nav}
            aria-label="Primary navigation"
          >

            {/* Home */}
            <button
              type="button"
              style={{
                ...layoutStyles.navBtn,
                color:
                  page === 'home'
                    ? palette.gold
                    : palette.inkLight,
              }}
              onClick={() => navigateAndScroll('home')}
            >
              HOME
            </button>

            {/* Courses */}
            <button
              type="button"
              style={layoutStyles.navBtn}
              onClick={() =>
                navigateAndScroll('home', 'courses')
              }
            >
              2027 COURSES
            </button>

            {/* About */}
            <button
              type="button"
              style={{
                ...layoutStyles.navBtn,
                color:
                  page === 'about'
                    ? palette.gold
                    : palette.inkLight,
              }}
              onClick={() => navigateAndScroll('about')}
            >
              ABOUT
            </button>

            {/* Authentication */}
            <button
              type="button"
              style={{
                ...layoutStyles.navBtn,
                color:
                  page === 'auth'
                    ? palette.gold
                    : palette.inkLight,
              }}
              onClick={handleSignIn}
            >
              {user ? 'MY ACCOUNT' : 'SIGN IN'}
            </button>

            {/* Apply Now */}
            <button
              type="button"
              style={layoutStyles.navApplyBtn}
              onClick={handleApplyNow}
            >
              APPLY NOW
            </button>

          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main style={layoutStyles.main}>

        {page === 'about' ? (
          <AboutPage
            onExploreCourses={() =>
              navigateAndScroll('home', 'courses')
            }
          />
        ) : page === 'auth' ? (
          <AuthPage
            key={authMode}
            initialMode={authMode}
            programmeId={selectedProgramme}
          />
        ) : (
          <HomePage
            onSelectProgramme={handleSelectProgramme}
          />
        )}

      </main>

      {/* Footer */}
      <footer style={layoutStyles.footer}>
        <div
          style={{
            ...layoutStyles.container,
            ...layoutStyles.footerInner,
          }}
        >

          <BrandMark
            onGoHome={() => navigateAndScroll('home')}
          />

          <div style={layoutStyles.footerContact}>
            <p style={layoutStyles.footerParagraph}>
              72 Dahl Street, Polokwane, Limpopo, South Africa
            </p>

            <p style={layoutStyles.footerParagraph}>
              <a
                href="tel:0719022531"
                style={layoutStyles.footerLink}
              >
                071 902 2531
              </a>

              {' \u00B7 '}

              <a
                href="mailto:rshikzschool01@gmail.com"
                style={layoutStyles.footerLink}
              >
                rshikzschool01@gmail.com
              </a>
            </p>
          </div>

          <p style={layoutStyles.footerCopyright}>
            {'\u00A9'} 2027 R.Shikz School of Excellence
          </p>

        </div>
      </footer>

    </div>
  )
}

export default App
