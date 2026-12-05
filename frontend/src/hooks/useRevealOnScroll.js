import { useEffect, useRef, useState } from 'react'

/** Fires once, the first time the returned ref's element scrolls into
 *  view — the same "animate in on arrival" treatment Pipeline already
 *  uses for its own run animation, generalised so Toolbox/Projects/
 *  Contact can share it instead of each re-implementing their own
 *  IntersectionObserver. Never re-fires on scrolling away and back. */
export default function useRevealOnScroll() {
  const ref = useRef(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el || !('IntersectionObserver' in window)) {
      setVisible(true)
      return undefined
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setVisible(true)
        observer.disconnect()
      }
    }, { threshold: 0.2 })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return [ref, visible]
}
