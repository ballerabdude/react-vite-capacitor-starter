import React, { useMemo, useState, useEffect } from 'react';
import Lottie from 'lottie-react';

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

// Animation component with loading state
const AnimationContainer: React.FC<{ url: string; itemId: number }> = ({ url, itemId }) => {
  const [animationData, setAnimationData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setIsLoading(true);
    setHasError(false);
    
    fetch(url)
      .then(response => response.json())
      .then(data => {
        setAnimationData(data);
        setIsLoading(false);
      })
      .catch(() => {
        setHasError(true);
        setIsLoading(false);
      });
  }, [url]);

  if (isLoading) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (hasError || !animationData) {
    return (
      <div className="w-full h-full flex items-center justify-center">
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
    <Lottie
      animationData={animationData}
      loop={true}
      autoplay={true}
      style={{ width: '100%', height: '100%' }}
    />
  );
};

interface ListItem {
  id: number;
  title: string;
  animationUrl: string;
  description: string;
}

const LargeList1: React.FC = () => {
  const [visibleItems, setVisibleItems] = useState(20); // Start with 20 items
  const [isLoading, setIsLoading] = useState(false);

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
  const loadMore = () => {
    if (isLoading || visibleItems >= items.length) return;
    
    setIsLoading(true);
    setTimeout(() => {
      setVisibleItems(prev => Math.min(prev + 20, items.length));
      setIsLoading(false);
    }, 500);
  };

  // Infinite scroll handler
  useEffect(() => {
    const handleScroll = () => {
      if (
        window.innerHeight + document.documentElement.scrollTop
        >= document.documentElement.offsetHeight - 1000
      ) {
        loadMore();
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isLoading, visibleItems, items.length]);

  // Card component for each item
  const Card: React.FC<{ item: ListItem }> = ({ item }) => (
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
  );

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
              🚀 Performance Optimization
            </h3>
            <p className="text-sm text-blue-700 dark:text-blue-300">
              This card layout uses infinite scroll with lazy loading, rendering only the items that have been scrolled to. 
              This ensures optimal performance and smooth user experience.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LargeList1;