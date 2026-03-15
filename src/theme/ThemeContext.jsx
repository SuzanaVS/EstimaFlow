import { createContext, useContext, useEffect, useState } from 'react'

const ThemeCtx = createContext()
export const useTheme = () => useContext(ThemeCtx)

export default function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => localStorage.getItem('ef-theme') || 'light')

  useEffect(() => {
    const html = document.documentElement
    if (theme === 'dark') html.classList.add('dark')
    else html.classList.remove('dark')
    localStorage.setItem('ef-theme', theme)
  }, [theme])

  const toggleTheme = () => setTheme(prev => (prev === 'dark' ? 'light' : 'dark'))

  return (
    <ThemeCtx.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeCtx.Provider>
  )
}
