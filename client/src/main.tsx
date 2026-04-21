import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { CssBaseline, GlobalStyles, ThemeProvider, createTheme } from '@mui/material'
import './index.css'
import App from './App.tsx'

const theme = createTheme({
  palette: {
    primary: {
      main: '#bf5d36',
      contrastText: '#fffaf4',
    },
    secondary: {
      main: '#876d5c',
    },
    error: {
      main: '#9f2d24',
    },
    text: {
      primary: '#23160f',
      secondary: '#6a5444',
    },
    background: {
      default: '#f7efe3',
      paper: 'rgba(255, 249, 240, 0.74)',
    },
  },
  shape: {
    borderRadius: 20,
  },
  typography: {
    fontFamily: 'Manrope, Segoe UI, sans-serif',
    h1: {
      fontFamily: 'Fraunces, Georgia, serif',
      fontWeight: 700,
      letterSpacing: '-0.06em',
      lineHeight: 0.96,
    },
    h2: {
      fontFamily: 'Fraunces, Georgia, serif',
      fontWeight: 700,
    },
    h3: {
      fontFamily: 'Fraunces, Georgia, serif',
      fontWeight: 600,
    },
    button: {
      textTransform: 'none',
      fontWeight: 700,
    },
  },
  components: {
    MuiPaper: {
      styleOverrides: {
        root: {
          border: '1px solid rgba(92, 56, 28, 0.14)',
          boxShadow: '0 24px 60px rgba(81, 45, 18, 0.12)',
          backdropFilter: 'blur(18px)',
        },
      },
    },
  },
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <GlobalStyles
        styles={{
          body: {
            background:
              'radial-gradient(circle at top left, rgba(255, 255, 255, 0.75), transparent 32%), radial-gradient(circle at top right, rgba(239, 223, 195, 0.85), transparent 26%), linear-gradient(180deg, #f7efe3, #efdfc3)',
            color: '#6a5444',
            fontSynthesis: 'none',
            textRendering: 'optimizeLegibility',
          },
          '*, *::before, *::after': {
            boxSizing: 'border-box',
          },
        }}
      />
      <App />
    </ThemeProvider>
  </StrictMode>,
)
