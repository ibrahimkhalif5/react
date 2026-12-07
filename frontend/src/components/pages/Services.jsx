import { Alert, Container, Row, Col } from 'react-bootstrap'
import {
  FaGlobe,
  FaCode,
  FaMobileAlt,
  FaPlug,
  FaDatabase,
  FaPaintBrush,
} from 'react-icons/fa'
import PageHeader from '../inc/PageHeader'
import usePortfolioData from '../../hooks/usePortfolioData'
import { getServices } from '../../data/api'
import MediaImage from '../inc/MediaImage'

const serviceIcons = {
  'Web Development': FaGlobe,
  'Software Development': FaCode,
  'Mobile App Development': FaMobileAlt,
  'API Development': FaPlug,
  'Database Development': FaDatabase,
  'UI/UX Implementation': FaPaintBrush,
}

function Services() {
  const { data: services, loading, error } = usePortfolioData(getServices, [])

  return (
    <section className="page-section">
      <Container>
        <PageHeader title="Services" />
        {error && <Alert variant="warning">{error}</Alert>}
        {loading && <p className="text-secondary">Loading services...</p>}

        <Row className="g-4">
          {services.map((service) => {
            const Icon = serviceIcons[service.icon] || serviceIcons[service.title]
            return (
              <Col md={6} xl={4} key={service._id}>
                <div className="portfolio-panel h-100">
                  <div className="service-icon-wrapper mb-3">
                    {service.image ? <MediaImage src={service.image} alt={service.title} className="service-image" /> : Icon && <Icon />}
                  </div>
                  <h2 className="h5 mb-2">{service.title}</h2>
                  <p className="text-secondary mb-0">{service.description}</p>
                </div>
              </Col>
            )
          })}
        </Row>
      </Container>
    </section>
  )
}

export default Services
