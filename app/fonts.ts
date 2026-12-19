import { Instrument_Sans, JetBrains_Mono } from 'next/font/google'

// BuyProxy's fonts: Instrument Sans for text, JetBrains Mono for labels and code.
const instrument = Instrument_Sans({
  variable: '--font-instrument',
  subsets: ['latin'],
  display: 'swap',
})

const jet = JetBrains_Mono({
  variable: '--font-jet',
  subsets: ['latin'],
  display: 'swap',
})

export const fontClasses = `${instrument.variable} ${jet.variable}`
