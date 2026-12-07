import { Container, Row, Col, Card, Badge, Alert } from 'react-bootstrap'
import { FaBrain, FaGraduationCap, FaUniversity } from 'react-icons/fa'
import PageHeader from '../inc/PageHeader'
import usePortfolioData from '../../hooks/usePortfolioData'
import { getEducation, formatDate } from '../../data/api'
import MediaImage from '../inc/MediaImage'

const educationIcons = {
  'Centennial College': FaBrain,
  'INTI International University': FaUniversity,
  "Murang'a University of Technology": FaGraduationCap,
}

function Education() {
  const { data: education, loading, error } = usePortfolioData(getEducation, [])

  return (
    <section className="page-section">
      <Container>
        <PageHeader title="Education" />
        {error && <Alert variant="warning">{error}</Alert>}
        {loading && <p className="text-secondary">Loading education...</p>}

        <Row className="g-4">
          {education.map((item) => {
            const institution = item.institution
            const Icon = educationIcons[institution] || FaGraduationCap
            const period = [formatDate(item.startDate), formatDate(item.endDate)].filter(Boolean).join(' - ')
            return (
              <Col md={6} xl={4} key={item._id}>
                <Card className="h-100 portfolio-card">
                  <Card.Body>
                    <div className="education-icon-wrapper mb-3">
                      {item.logo ? <MediaImage className="education-logo" src={item.logo} alt={`${institution} logo`} /> : Icon && <Icon />}
                    </div>

                    <div className="d-flex justify-content-between align-items-start gap-2 mb-3">
                      <div>
                          <h2 className="h5 mb-0">{item.qualification}</h2>
                          <p className="portfolio-organization mb-0">
                          {institution}{item.fieldOfStudy && item.fieldOfStudy !== item.qualification ? <span className="text-secondary">, {item.fieldOfStudy}</span> : null}{item.location ? <span className="text-secondary"> · {item.location}</span> : null}
                        </p>
                        <p className="portfolio-period mb-0">{period}</p>
                      </div>
                      <Badge bg="primary" className="text-nowrap">
                        {item.status || (item.endDate ? formatDate(item.endDate) : 'Current')}
                      </Badge>
                    </div>

                    {item.description && (
                      <p className="text-secondary portfolio-paragraph mb-0">
                        {item.description}
                      </p>
                    )}
                  </Card.Body>
                </Card>
              </Col>
            )
          })}
        </Row>
      </Container>
    </section>
  )
}

export default Education
