import { useEffect, useState } from 'react'
import SectionHeader from '../components/SectionHeader'
import { pageApi, resolveImageUrl } from '../services/api'
import usePageData from '../services/usePageData'

function GalleryPage() {
  const { data, loading, error } = usePageData(pageApi.gallery)
  const [previewItems, setPreviewItems] = useState([])
  const [previewIndex, setPreviewIndex] = useState(0)
  const [showAll, setShowAll] = useState(false)
  const [orderedGallery, setOrderedGallery] = useState([])

  useEffect(() => {
    if (!data?.content) {
      return
    }

    const folderImages = Array.isArray(data.content.folderGallery) ? data.content.folderGallery : []
    const frontendAddedImages = Array.isArray(data.content.gallery) ? data.content.gallery : []
    const merged = [...folderImages, ...frontendAddedImages]
    const deduped = []
    const seen = new Set()

    for (const image of merged) {
      if (!image || seen.has(image)) {
        continue
      }
      seen.add(image)
      deduped.push(image)
    }

    setOrderedGallery(deduped.map((image) => ({ image, title: 'Vidya Kunj activity' })))
  }, [data])

  if (loading) return <p className="status">Loading gallery...</p>
  if (error) return <p className="status error">{error}</p>

  const trimmedGallery = orderedGallery
  const initialPreviewCount = 12
  const visibleGallery = showAll ? trimmedGallery : trimmedGallery.slice(0, initialPreviewCount)

  const openPreview = (items, startIndex = 0) => {
    setPreviewItems(items)
    setPreviewIndex(startIndex)
  }

  const closePreview = () => {
    setPreviewItems([])
    setPreviewIndex(0)
  }

  const movePreview = (direction) => {
    setPreviewIndex((currentIndex) => {
      const nextIndex = currentIndex + direction
      if (nextIndex < 0 || nextIndex >= previewItems.length) {
        return currentIndex
      }
      return nextIndex
    })
  }

  const isPreviewOpen = previewItems.length > 0
  const canPreviewPrevious = previewIndex > 0
  const canPreviewNext = previewIndex < previewItems.length - 1

  return (
    <section className="section">
      <div className="container stack-lg">
        <SectionHeader title="Life at Vidya Kunj" subtitle="Classrooms, events, and student activities." />

        <div className="gallery-grid">
          {visibleGallery.map((item, index) => (
            <div key={`${item.image}-${index}`} className="gallery-image-wrap">
              <img src={resolveImageUrl(item.image)} alt={item.title} className="gallery-tile" />
              <div className="row gap" style={{ justifyContent: 'center', flexWrap: 'wrap', marginTop: '0.5rem' }}>
                <button
                  className="btn ghost compact gallery-view-btn"
                  type="button"
                  onClick={() => openPreview(visibleGallery, index)}
                >
                  View Larger
                </button>
              </div>
            </div>
          ))}
        </div>

        {!showAll && trimmedGallery.length > initialPreviewCount ? (
          <div className="center">
            <button className="btn primary" type="button" onClick={() => setShowAll(true)}>
              Show More
            </button>
          </div>
        ) : null}

        {showAll && trimmedGallery.length > initialPreviewCount ? (
          <div className="center">
            <button className="btn ghost" type="button" onClick={() => setShowAll(false)}>
              Show Less
            </button>
          </div>
        ) : null}

        {isPreviewOpen ? (
          <div className="image-preview-backdrop" onClick={closePreview}>
            <div className="image-preview-panel" onClick={(event) => event.stopPropagation()}>
              <button className="btn ghost compact image-preview-close" type="button" onClick={closePreview}>
                Close
              </button>
              <button
                className="btn ghost compact image-preview-nav left"
                type="button"
                onClick={() => movePreview(-1)}
                disabled={!canPreviewPrevious}
              >
                {'<'}
              </button>
              <img
                src={resolveImageUrl(previewItems[previewIndex].image)}
                alt={previewItems[previewIndex].title}
                className="image-preview-large"
              />
              <button
                className="btn ghost compact image-preview-nav right"
                type="button"
                onClick={() => movePreview(1)}
                disabled={!canPreviewNext}
              >
                {'>'}
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  )
}

export default GalleryPage
