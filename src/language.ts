import { createContext, useContext } from 'react'
import { english } from './english'

type Language = 'id' | 'en'

export const LanguageContext = createContext<{ language: Language; setLanguage: (language: Language) => void }>({
  language: 'id',
  setLanguage: () => undefined,
})

export function useLanguage() {
  return useContext(LanguageContext)
}

export function useT() {
  const { language } = useLanguage()
  return (message: string) => language === 'en' && Object.prototype.hasOwnProperty.call(english, message) ? english[message] : message
}

export function useTimeLabel() {
  const { language } = useLanguage()
  const t = useT()
  return (time: string) => {
    if (language !== 'en') return time
    if (/^\d+j$/.test(time)) return time.slice(0, -1) + 'h'
    if (/^\d+h$/.test(time)) return time.slice(0, -1) + 'd'
    return t(time)
  }
}
