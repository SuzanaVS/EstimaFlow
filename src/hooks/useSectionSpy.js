import { useEffect, useState } from 'react'

export default function useSectionSpy(ids = [], options = {}) {
  const [activeId, setActiveId] = useState(null)

  useEffect(() => {
    const sections = ids
      .map(id => document.getElementById(id))
      .filter(Boolean)

    if (sections.length === 0) return

    const observer = new IntersectionObserver(
      (entries) => {
        // pega a seção mais visível
        const visible = entries
          .filter(e => e.isIntersecting)
          .sort((a,b) => b.intersectionRatio - a.intersectionRatio)
        if (visible[0]) setActiveId(visible[0].target.id)
      },
      { rootMargin: '-20% 0px -60% 0px', threshold: [0.1, 0.25, 0.5], ...options }
    )

    sections.forEach(sec => observer.observe(sec))
    return () => observer.disconnect()
  }, [ids, options])

  return activeId
}
