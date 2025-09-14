import { useRef, useEffect, useCallback, useState } from 'react';

/**
 * A custom hook that implements reverse infinite scrolling functionality.
 * Loads older content when scrolling to the top of the container.
 *
 * @param {Object} options - Configuration options
 * @param {Function} options.onLoadMore - Callback function to load more items
 * @param {boolean} options.hasMore - Whether there are more items to load
 * @param {number} options.threshold - Distance from top to trigger load (in pixels)
 * @param {boolean} options.enabled - Whether reverse infinite scrolling is enabled
 * @param {number} options.debounceMs - Debounce delay for scroll events
 * @returns {Object} - The container ref and loading state
 */
const useReverseInfiniteScroll = ({
  onLoadMore,
  hasMore = false,
  threshold = 100,
  enabled = true,
  debounceMs = 150,
}) => {
  const containerRef = useRef(null);
  const [isLoading, setIsLoading] = useState(false);
  const [previousScrollHeight, setPreviousScrollHeight] = useState(0);
  const debounceTimeoutRef = useRef(null);

  const handleScroll = useCallback(() => {
    if (!enabled || !hasMore || isLoading || !containerRef.current) {
      return;
    }

    const container = containerRef.current;
    const { scrollTop, scrollHeight } = container;

    // Check if user scrolled to near the top
    if (scrollTop <= threshold) {
      setIsLoading(true);
      setPreviousScrollHeight(scrollHeight);
      
      // Call the load more function
      Promise.resolve(onLoadMore())
        .then(() => {
          // Maintain scroll position after loading new content
          setTimeout(() => {
            if (containerRef.current) {
              const newScrollHeight = containerRef.current.scrollHeight;
              const heightDifference = newScrollHeight - previousScrollHeight;
              containerRef.current.scrollTop = scrollTop + heightDifference;
            }
            setIsLoading(false);
          }, 50);
        })
        .catch((error) => {
          console.error('Error loading more messages:', error);
          setIsLoading(false);
        });
    }
  }, [enabled, hasMore, isLoading, onLoadMore, threshold, previousScrollHeight]);

  const debouncedHandleScroll = useCallback(() => {
    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
    }
    
    debounceTimeoutRef.current = setTimeout(handleScroll, debounceMs);
  }, [handleScroll, debounceMs]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    container.addEventListener('scroll', debouncedHandleScroll, { passive: true });

    return () => {
      container.removeEventListener('scroll', debouncedHandleScroll);
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
      }
    };
  }, [debouncedHandleScroll]);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
      }
    };
  }, []);

  return {
    containerRef,
    isLoading,
  };
};

export default useReverseInfiniteScroll;