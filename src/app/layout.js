import '../styles/globals.scss'
import { AuthProvider } from '../containers/AuthContext'
import Navbar from '../components/ui/Navbar'

export const metadata = {
  title: 'Universal Booking',
  description: 'Config-driven booking system',
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
}

export default function RootLayout({
  children,
}) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <Navbar />
          {children}
        </AuthProvider>
      </body>
    </html>
  )
}

