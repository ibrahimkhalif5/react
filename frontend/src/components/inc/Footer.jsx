import usePortfolioData from '../../hooks/usePortfolioData'
import { getProfile } from '../../data/api'

function Footer() {
  const { data: profile } = usePortfolioData(getProfile, null)
  return (
    <footer className="portfolio-footer py-4">
      <p className="text-center mb-0 small">Designed and built by {profile?.displayName || profile?.fullName || ''}</p>
    </footer>
  )
}

export default Footer
