import '../../styles/globals.scss'
import { AuthProvider } from '../../containers/AuthContext'

export default function WidgetLayout({ children }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, padding: 0 }}>
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  )
}

