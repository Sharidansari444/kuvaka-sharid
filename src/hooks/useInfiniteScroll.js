import { useRef, useEffect, useCallback } from 'react';

/**
 * A custom hook that implements infinite scrolling functionality.
 *
 * @param {Object} options - Configuration options
 * @param {Function} options.onLoadMore - Callback function to load more items
 * @param {boolean} options.hasMore - Whether there are more items to load
 * @param {number} options.threshold - Intersection threshold (0-1)
 * @param {boolean} options.enabled - Whether infinite scrolling is enabled
 * @returns {Object} - The observer target ref
 */
const useInfiniteScroll = ({
  onLoadMore,
  hasMore = false,
  threshold = 0.1,
  enabled = true,
}) => {
  const observerTarget = useRef(null);
  
  const handleObserver = useCallback(
    (entries) => {
      const [entry] = entries;
      if (entry.isIntersecting && hasMore && enabled) {
        onLoadMore();
      }
    },
    [onLoadMore, hasMore, enabled]
  );

  useEffect(() => {
    const observer = new IntersectionObserver(handleObserver, {
      root: null, // viewport
      rootMargin: '0px',
      threshold,
    });

    const currentTarget = observerTarget.current;
    
    if (currentTarget) {
      observer.observe(currentTarget);
    }

    return () => {
      if (currentTarget) {
        observer.unobserve(currentTarget);
      }
    };
  }, [handleObserver, threshold]);

  return { observerTarget };
};

export default useInfiniteScroll;