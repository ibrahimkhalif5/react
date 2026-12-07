import { Alert, Container, Row, Col, Card } from 'react-bootstrap'
import PageHeader from '../inc/PageHeader'
import usePortfolioData from '../../hooks/usePortfolioData'
import { getExploring } from '../../data/api'
import MediaImage from '../inc/MediaImage'

function Exploring() {
  const { data: exploring, loading, error } = usePortfolioData(getExploring, [])

  return (
    <section className="page-section">
      <Container>
        <PageHeader title="What I'm Exploring" />
        {error && <Alert variant="warning">{error}</Alert>}
        {loading && <p className="text-secondary">Loading...</p>}

        <Row className="g-4">
          {exploring.map((focus) => (
            <Col md={6} xl={4} key={focus._id}>
              <Card className="h-100 portfolio-card">
                <Card.Body className="d-flex flex-column">
                  {focus.image && <MediaImage src={focus.image} alt={focus.title} className="exploring-image mb-3" />}
                  <h2 className="h5 mb-2">{focus.title}</h2>
                  <p className="text-secondary small">{focus.description}</p>
                  <ul className="portfolio-bullets mb-0 mt-auto pt-3">
                    {focus.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      </Container>
    </section>
  )
}

export default Exploring
