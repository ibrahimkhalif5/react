import { useState } from 'react'
import { mediaUrl } from '../../data/api'

const FALLBACK_IMAGE =
  'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360"%3E%3Crect width="640" height="360" fill="%2316213a"/%3E%3Ctext x="50%25" y="50%25" fill="%2394a3b8" font-family="sans-serif" font-size="20" text-anchor="middle" dominant-baseline="middle"%3EImage unavailable%3C/text%3E%3C/svg%3E'

function MediaImage({ src, alt, className = '' }) {
  const [failed, setFailed] = useState(false)
  return (
    <img
      className={className}
      src={failed || !src ? FALLBACK_IMAGE : mediaUrl(src)}
      alt={alt}
      onError={() => setFailed(true)}
    />
  )
}

export default MediaImage
