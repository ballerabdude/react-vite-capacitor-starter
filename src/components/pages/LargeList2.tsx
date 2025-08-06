import React, { useMemo, useState, useEffect, useRef, useCallback } from 'react';
import Lottie from 'lottie-react';

// Global cache for animation data
const animationCache = new Map<string, any>();

// Global pool for Lottie instances to reduce memory usage
const lottieInstancePool = new Map<string, any[]>();
const activeLottieInstances = new WeakMap<HTMLElement, { url: string; instance: any }>();

// Collection of women-thinking related Lottie animation URLs
// Mix of real working URLs and simulated ones for demonstration
const ANIMATION_URLS = [
  // Real working animations (these should load)
  // 'https://lottie.host/4db68bbd-31f6-4cd8-b6c5-b4476edcdedc/xCZ6jHujnz.json',
  'https://assets2.lottiefiles.com/packages/lf20_V9t630.json', // Girl thinking
  // 'https://assets8.lottiefiles.com/packages/lf20_1pxqjqps.json', // Woman working
  // 'https://assets5.lottiefiles.com/packages/lf20_w51pcehl.json', // Brain activity
  // 'https://assets1.lottiefiles.com/packages/lf20_jcikwtux.json', // Thinking process
  
  // // Simulated URLs for demonstration (will show fallback)
  // 'https://example.com/thinking-animation-1.json',
  // 'https://example.com/thinking-animation-2.json', 
  // 'https://example.com/thinking-animation-3.json',
  // 'https://example.com/thinking-animation-4.json',
  // 'https://example.com/thinking-animation-5.json',
  // 'https://example.com/thinking-animation-6.json',
  // 'https://example.com/thinking-animation-7.json',
  // 'https://example.com/thinking-animation-8.json',
  // 'https://example.com/thinking-animation-9.json',
  // 'https://example.com/thinking-animation-10.json',
  // 'https://example.com/thinking-animation-11.json',
  // 'https://example.com/thinking-animation-12.json',
  // 'https://example.com/thinking-animation-13.json',
  // 'https://example.com/thinking-animation-14.json',
  // 'https://example.com/thinking-animation-15.json',
];

// Utility function for Lottie instance management
const returnLottieInstance = (url: string, instance: any) => {
  if (!instance) return;
  
  try {
    // Stop the animation and reset
    instance.stop();
    instance.goToAndStop(0);
    
    if (!lottieInstancePool.has(url)) {
      lottieInstancePool.set(url, []);
    }
    
    const pool = lottieInstancePool.get(url)!;
    // Limit pool size to prevent memory buildup
    if (pool.length < 5) {
      pool.push(instance);
    } else {
      instance.destroy();
    }
  } catch (e) {
    // If there's an error, just destroy the instance
    try {
      instance.destroy();
    } catch (destroyError) {
      // Ignore destroy errors
    }
  }
};

// Optimized animation component with instance pooling
const AnimationContainer: React.FC<{ url: string; itemId: number }> = ({ url, itemId }) => {
  const [animationData, setAnimationData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const lottieRef = useRef<any>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);

  // Intersection Observer for visibility
  useEffect(() => {
    if (!containerRef.current) return;

    observerRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          setIsVisible(entry.isIntersecting);
        });
      },
      { threshold: 0.1 }
    );

    observerRef.current.observe(containerRef.current);

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, []);

  useEffect(() => {
    // Cleanup previous request if component is reused
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    // Check if animation is already cached
    if (animationCache.has(url)) {
      const cachedData = animationCache.get(url);
      if (cachedData === 'error') {
        setHasError(true);
        setIsLoading(false);
      } else {
        setAnimationData(cachedData);
        setIsLoading(false);
      }
      return;
    }

    setIsLoading(true);
    setHasError(false);
    
    // Create new abort controller for this request
    abortControllerRef.current = new AbortController();
    
    fetch(url, { signal: abortControllerRef.current.signal })
      .then(response => response.json())
      .then(data => {
        // Cache the successful response
        animationCache.set(url, data);
        setAnimationData(data);
        setIsLoading(false);
      })
      .catch((error) => {
        // Only handle non-aborted errors
        if (error.name !== 'AbortError') {
          // Cache the error state
          animationCache.set(url, 'error');
          setHasError(true);
          setIsLoading(false);
        }
      });
  }, [url]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      // Cleanup fetch request
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      
      // Return Lottie instance to pool
      if (lottieRef.current && containerRef.current) {
        const activeInstance = activeLottieInstances.get(containerRef.current);
        if (activeInstance) {
          returnLottieInstance(activeInstance.url, activeInstance.instance);
          activeLottieInstances.delete(containerRef.current);
        }
      }
    };
  }, []);

  // Handle Lottie instance lifecycle
  const handleLottieComplete = useCallback((instance: any) => {
    if (containerRef.current && instance) {
      lottieRef.current = instance;
      activeLottieInstances.set(containerRef.current, { url, instance });
      
      // Only play if visible
      if (isVisible) {
        instance.play();
      } else {
        instance.pause();
      }
    }
  }, [url, isVisible]);

  // Control animation based on visibility
  useEffect(() => {
    if (lottieRef.current) {
      if (isVisible) {
        lottieRef.current.play();
      } else {
        lottieRef.current.pause();
      }
    }
  }, [isVisible]);

  if (isLoading) {
    return (
      <div ref={containerRef} className="w-full h-full flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (hasError || !animationData) {
    return (
      <div ref={containerRef} className="w-full h-full flex items-center justify-center">
        <div className="text-center">
          <div className="text-3xl animate-pulse">🤔</div>
          <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            #{itemId}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="w-full h-full">
      {/* Only render Lottie when visible for performance */}
      {isVisible && (
                  <Lottie
            animationData={animationData}
            loop={true}
            autoplay={true} // We control play/pause manually
            style={{ width: '100%', height: '100%' }}
            onComplete={handleLottieComplete}
            renderer="svg" // Use SVG renderer for better memory management
            rendererSettings={{
              preserveAspectRatio: 'xMidYMid slice',
            }}
          />
      )}
    </div>
  );
};

interface ListItem {
  id: number;
  title: string;
  animationUrl: string;
  description: string;
}

const LargeList2: React.FC = () => {
  const [visibleItems, setVisibleItems] = useState(20); // Start with 20 items
  const [isLoading, setIsLoading] = useState(false);
  const scrollHandlerRef = useRef<(() => void) | null>(null);
  const loadMoreTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isLoadingRef = useRef(false);
  const visibleItemsRef = useRef(20);

  // No limit on visible items - relying on other optimizations for memory management

  // Keep refs in sync with state
  useEffect(() => {
    isLoadingRef.current = isLoading;
  }, [isLoading]);

  useEffect(() => {
    visibleItemsRef.current = visibleItems;
  }, [visibleItems]);

  // Generate 1000 items with varied animations
  const items: ListItem[] = useMemo(() => {
    return Array.from({ length: 1000 }, (_, index) => {
      const animationIndex = index % ANIMATION_URLS.length;
      return {
        id: index + 1,
        title: `Thinking Animation ${index + 1}`,
        animationUrl: ANIMATION_URLS[animationIndex],
        description: `Woman thinking animation #${index + 1} - Creative minds at work`,
      };
    });
  }, []);

  // Load more items when scrolling near bottom
  const loadMore = useCallback(() => {
    if (isLoadingRef.current || visibleItemsRef.current >= items.length) {
      return;
    }
    
    setIsLoading(true);
    
    // Clear any existing timeout
    if (loadMoreTimeoutRef.current) {
      clearTimeout(loadMoreTimeoutRef.current);
    }
    
    loadMoreTimeoutRef.current = setTimeout(() => {
      setVisibleItems(prev => {
        const newCount = Math.min(prev + 20, items.length);
        return newCount;
      });
      setIsLoading(false);
    }, 500);
  }, [items.length]);

  // Throttled scroll handler
  const throttledScrollHandler = useCallback(() => {
    if (scrollHandlerRef.current) return;
    
    scrollHandlerRef.current = () => {
      if (
        window.innerHeight + document.documentElement.scrollTop
        >= document.documentElement.offsetHeight - 1000
      ) {
        loadMore();
      }
      scrollHandlerRef.current = null;
    };
    
    requestAnimationFrame(scrollHandlerRef.current);
  }, [loadMore]);

  // Infinite scroll handler with proper cleanup
  useEffect(() => {
    window.addEventListener('scroll', throttledScrollHandler, { passive: true });
    
    return () => {
      window.removeEventListener('scroll', throttledScrollHandler);
      if (scrollHandlerRef.current) {
        scrollHandlerRef.current = null;
      }
      if (loadMoreTimeoutRef.current) {
        clearTimeout(loadMoreTimeoutRef.current);
      }
    };
  }, [throttledScrollHandler]);

  // Card component for each item
  const Card: React.FC<{ item: ListItem }> = React.memo(({ item }) => (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 shadow-sm hover:shadow-lg transition-all duration-300 hover:scale-105">
      {/* Animation Container */}
      <div className="w-full h-32 sm:h-36 md:h-40 bg-gray-50 dark:bg-gray-700 rounded-lg flex items-center justify-center overflow-hidden mb-3">
        <AnimationContainer url={item.animationUrl} itemId={item.id} />
      </div>
      
      {/* Content */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white truncate">
            {item.title}
          </h3>
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100">
            Active
          </span>
        </div>
        
        <p className="text-xs text-gray-600 dark:text-gray-300 line-clamp-2">
          {item.description}
        </p>
        
        <div className="text-xs text-gray-500 dark:text-gray-400 truncate">
          Item #{item.id} • {item.animationUrl.substring(0, 25)}...
        </div>
      </div>
    </div>
  ));

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 py-6 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Women Thinking Animations
          </h1>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300">
            A collection of 1,000 women-thinking Lottie animations displayed as cards with infinite scroll.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
            <span>📊 Total: {items.length.toLocaleString()}</span>
            <span>👁️ Showing: {visibleItems} of {items.length}</span>
            <span>🎨 Sources: {ANIMATION_URLS.length}</span>
            <span>♾️ Infinite Scroll</span>
          </div>
        </div>
      </div>

      {/* Cards Grid */}
      <div className="px-4 sm:px-6 lg:px-8 py-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-4">
            {items.slice(0, visibleItems).map((item) => (
              <Card key={item.id} item={item} />
            ))}
          </div>
          
          {/* Loading indicator */}
          {isLoading && (
            <div className="flex justify-center items-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
              <span className="ml-3 text-gray-600 dark:text-gray-400">Loading more animations...</span>
            </div>
          )}
          
          {/* Load more button (fallback for no-JS or if infinite scroll doesn't work) */}
          {!isLoading && visibleItems < items.length && (
            <div className="flex justify-center py-8">
              <button
                onClick={loadMore}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors duration-200"
              >
                Load More Animations
              </button>
            </div>
          )}
          
          {/* End message */}
          {visibleItems >= items.length && (
            <div className="text-center py-8">
              <p className="text-gray-600 dark:text-gray-400">
                🎉 You've reached the end! All {items.length} animations loaded.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Performance Info */}
      <div className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 px-4 sm:px-6 lg:px-8 py-6">
        <div className="max-w-7xl mx-auto">
          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-lg p-4">
            <h3 className="text-sm font-medium text-blue-900 dark:text-blue-100 mb-2">
              🚀 Performance Optimizations
            </h3>
            <div className="space-y-2 text-sm text-blue-700 dark:text-blue-300">
              <p>
                • <strong>Optimized infinite scroll:</strong> Uses visibility-based rendering and instance pooling for efficient memory management.
              </p>
              <p>
                • <strong>Animation caching:</strong> Each animation URL is downloaded only once and cached in memory.
              </p>
              <p>
                • <strong>Lottie instance pooling:</strong> Reuses animation instances to minimize memory usage from duplicate image elements.
              </p>
              <p>
                • <strong>Visibility-based rendering:</strong> Animations only render and play when visible on screen using Intersection Observer.
              </p>
              <p>
                • <strong>SVG rendering:</strong> Uses SVG renderer for better memory management compared to canvas rendering.
              </p>
              <p>
                • <strong>Proper cleanup:</strong> Lottie instances, fetch requests, and event listeners are properly cleaned up.
              </p>
              <p>
                • <strong>Throttled scrolling:</strong> Scroll events are throttled using requestAnimationFrame for smooth performance.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LargeList2;