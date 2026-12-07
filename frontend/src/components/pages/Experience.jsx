import { Container, Card, Alert } from 'react-bootstrap'
import PageHeader from '../inc/PageHeader'
import usePortfolioData from '../../hooks/usePortfolioData'
import { formatDate, getExperience } from '../../data/api'
import MediaImage from '../inc/MediaImage'

function Experience() {
  const { data: experiences, loading, error } = usePortfolioData(getExperience, [])

  return (
    <section className="page-section">
      <Container>
        <PageHeader title="Experience" />
        {error && <Alert variant="warning">{error}</Alert>}
        {loading && <p className="text-secondary">Loading experience...</p>}

        {experiences.map((role) => {
          const dates = [formatDate(role.startDate), role.current ? 'Present' : formatDate(role.endDate)].filter(Boolean).join(' - ')
          return <Card className="portfolio-card mb-4" key={role._id}>
            <Card.Body className="p-lg-4">
              <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
                <div>
                  <h2 className="h4 mb-1">{role.jobTitle}</h2>
                  <p className="portfolio-organization mb-0">
                    {role.organization}
                    {role.location && <span className="text-secondary">, {role.location}</span>}
                  </p>
                  {role.employmentType && <p className="text-secondary mb-0">{role.employmentType}</p>}
                </div>
                <span className="portfolio-period">{dates}</span>
              </div>

              {role.logo && <MediaImage src={role.logo} alt={`${role.organization} logo`} className="experience-logo mb-3" />}
              {[...(role.responsibilities || []), ...(role.achievements || [])].length > 0 && (
                <ul className="portfolio-bullets">
                  {(role.responsibilities || []).map((item, index) => <li key={`responsibility-${index}`}>{item}</li>)}
                  {(role.achievements || []).map((item, index) => <li key={`achievement-${index}`}>{item}</li>)}
                </ul>
              )}
            </Card.Body>
          </Card>
        })}

        <div className="d-flex flex-wrap gap-2 mt-4">
          {[...new Set(experiences.flatMap((role) => role.technologies || []))].map((technology) => (
            <span className="portfolio-badge" key={technology}>{technology}</span>
          ))}
        </div>
      </Container>
    </section>
  )
}

export default Experience
