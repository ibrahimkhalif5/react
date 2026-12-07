import { Container, Row, Col, Card, Alert } from 'react-bootstrap'
import PageHeader from '../inc/PageHeader'
import usePortfolioData from '../../hooks/usePortfolioData'
import { getProjects } from '../../data/api'
import MediaImage from '../inc/MediaImage'

const projectsIntro = 'Selected work and production systems.'

function Projects() {
  const { data: projects, loading, error } = usePortfolioData(getProjects, [])

  return (
    <section className="page-section">
      <Container>
        <PageHeader title="Projects" intro={projectsIntro} />
        {error && <Alert variant="warning">{error}</Alert>}
        {loading && <p className="text-secondary">Loading projects...</p>}

        <Row className="g-4">
          {projects.map((project) => {
            const images = [...new Set([project.image, ...(project.images || [])].filter(Boolean))]
            const technologies = project.techStack || project.technologies || []
            return (
            <Col md={6} xl={4} key={project._id}>
              <Card className="h-100 portfolio-card project-card">
                {(images.length ? images : [null]).map((image, index) => (
                  <MediaImage key={`${project._id}-image-${index}`} className="card-img-top" src={image} alt={`${project.title} screenshot ${index + 1}`} />
                ))}
                <Card.Body className="d-flex flex-column">
                  <p className="portfolio-category">{project.category}</p>
                  <h2 className="h5">{project.title}</h2>
                  <p className="text-secondary small flex-grow-1">{project.description}</p>

                  {project.role && <div className="project-detail"><p className="portfolio-panel-label mb-1">My Role</p><p className="small mb-0">{project.role}</p></div>}
                  {project.outcome && <div className="project-detail"><p className="portfolio-panel-label mb-1">Outcome</p><p className="small mb-0">{project.outcome}</p></div>}

                  <div className="d-flex flex-wrap gap-2 mb-3">
                    {technologies.map((tech) => (
                      <span className="portfolio-badge" key={tech}>
                        {tech}
                      </span>
                    ))}
                  </div>

                  <div className="mt-auto">
                    {project.githubUrl && (
                      <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-outline-primary me-2">GitHub</a>
                    )}
                    {project.liveDemoUrl ? (
                      <a
                        href={project.liveDemoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-sm btn-outline-primary"
                      >
                        View Live System
                      </a>
                    ) : (
                      <span className="text-secondary small">Private production system</span>
                    )}
                  </div>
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

export default Projects
