import { useEffect, useCallback, useRef } from 'react';
import analyticsService from '../services/analytics';

/**
 * Custom hook for analytics integration
 * @param {Object} options - Configuration options
 * @returns {Object} Analytics methods and state
 */
export const useAnalytics = (options = {}) => {
  const {
    autoTrackPageViews = true,
    trackScrollDepth = true,
    trackTimeOnPage = true
  } = options;

  const startTimeRef = useRef(Date.now());
  const scrollDepthRef = useRef(0);
  const maxScrollDepthRef = useRef(0);

  // Track page view on mount
  useEffect(() => {
    if (autoTrackPageViews) {
      const pageName = document.title || window.location.pathname;
      analyticsService.trackPageView(pageName, {
        path: window.location.pathname,
        search: window.location.search,
        hash: window.location.hash
      });
    }
  }, [autoTrackPageViews]);

  // Track scroll depth
  useEffect(() => {
    if (!trackScrollDepth) return;

    const handleScroll = () => {
      const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
      const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const scrollPercent = Math.round((scrollTop / docHeight) * 100);

      scrollDepthRef.current = scrollPercent;

      if (scrollPercent > maxScrollDepthRef.current) {
        maxScrollDepthRef.current = scrollPercent;

        // Track scroll milestones
        if (scrollPercent >= 25 && maxScrollDepthRef.current < 25) {
          analyticsService.trackEvent('scroll_depth', { depth: '25%' });
        } else if (scrollPercent >= 50 && maxScrollDepthRef.current < 50) {
          analyticsService.trackEvent('scroll_depth', { depth: '50%' });
        } else if (scrollPercent >= 75 && maxScrollDepthRef.current < 75) {
          analyticsService.trackEvent('scroll_depth', { depth: '75%' });
        } else if (scrollPercent >= 100 && maxScrollDepthRef.current < 100) {
          analyticsService.trackEvent('scroll_depth', { depth: '100%' });
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [trackScrollDepth]);

  // Track time on page
  useEffect(() => {
    if (!trackTimeOnPage) return;

    const trackTimeSpent = () => {
      const timeSpent = Math.round((Date.now() - startTimeRef.current) / 1000);
      analyticsService.trackEvent('time_on_page', {
        timeSpent,
        maxScrollDepth: maxScrollDepthRef.current,
        page: window.location.pathname
      });
    };

    // Track time on page visibility change and beforeunload
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        trackTimeSpent();
      }
    };

    const handleBeforeUnload = () => {
      trackTimeSpent();
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('beforeunload', handleBeforeUnload);
      trackTimeSpent();
    };
  }, [trackTimeOnPage]);

  // Analytics methods
  const trackEvent = useCallback((eventName, eventData) => {
    analyticsService.trackEvent(eventName, eventData);
  }, []);

  const trackInteraction = useCallback((elementType, elementId, action, additionalData) => {
    analyticsService.trackInteraction(elementType, elementId, action, additionalData);
  }, []);

  const trackFormSubmission = useCallback((formName, success, formData) => {
    analyticsService.trackFormSubmission(formName, success, formData);
  }, []);

  const trackError = useCallback((error, context) => {
    analyticsService.trackError(error, context);
  }, []);

  const trackEngagement = useCallback((contentType, contentId, engagementTime) => {
    analyticsService.trackEngagement(contentType, contentId, engagementTime);
  }, []);

  const identifyUser = useCallback((userId, sessionId, pageId, friendlyName) => {
    analyticsService.identifyUser(userId, sessionId, pageId, friendlyName);
  }, []);

  const setTag = useCallback((key, value) => {
    analyticsService.setTag(key, value);
  }, []);

  const setTags = useCallback((tags) => {
    analyticsService.setTags(tags);
  }, []);

  const upgradeSession = useCallback((reason) => {
    analyticsService.upgradeSession(reason);
  }, []);

  return {
    trackEvent,
    trackInteraction,
    trackFormSubmission,
    trackError,
    trackEngagement,
    identifyUser,
    setTag,
    setTags,
    upgradeSession,
    isInitialized: analyticsService.isInitialized,
    getStatus: () => analyticsService.getStatus(),
    getRecentEvents: (limit) => analyticsService.getRecentEvents(limit)
  };
};

/**
 * Hook for tracking button clicks
 * @param {string} buttonId - Unique identifier for the button
 * @param {Object} additionalData - Additional data to track
 * @returns {Function} Click handler function
 */
export const useButtonTracking = (buttonId, additionalData = {}) => {
  const { trackInteraction } = useAnalytics();

  return useCallback((event) => {
    const buttonText = event.target.textContent || event.target.value || 'Unknown';
    trackInteraction('button', buttonId, 'click', {
      buttonText,
      ...additionalData
    });
  }, [buttonId, additionalData, trackInteraction]);
};

/**
 * Hook for tracking form interactions
 * @param {string} formName - Name of the form
 * @returns {Object} Form tracking handlers
 */
export const useFormTracking = (formName) => {
  const { trackInteraction, trackFormSubmission } = useAnalytics();

  const trackFieldFocus = useCallback((fieldName) => {
    trackInteraction('form_field', `${formName}_${fieldName}`, 'focus', { formName });
  }, [formName, trackInteraction]);

  const trackFieldBlur = useCallback((fieldName, value) => {
    trackInteraction('form_field', `${formName}_${fieldName}`, 'blur', {
      formName,
      hasValue: !!value,
      valueLength: value ? value.length : 0
    });
  }, [formName, trackInteraction]);

  const trackSubmission = useCallback((success, errorMessage = null, formData = {}) => {
    trackFormSubmission(formName, success, {
      errorMessage,
      ...formData
    });
  }, [formName, trackFormSubmission]);

  return {
    trackFieldFocus,
    trackFieldBlur,
    trackSubmission
  };
};

/**
 * Hook for tracking content engagement
 * @param {string} contentType - Type of content (article, video, etc.)
 * @param {string} contentId - Unique identifier for the content
 * @returns {Object} Engagement tracking methods
 */
export const useContentEngagement = (contentType, contentId) => {
  const startTimeRef = useRef(Date.now());
  const { trackEngagement } = useAnalytics();

  const trackContentStart = useCallback(() => {
    startTimeRef.current = Date.now();
    trackEngagement(contentType, contentId, 0); // Track content start
  }, [contentType, contentId, trackEngagement]);

  const trackContentEnd = useCallback(() => {
    const engagementTime = Math.round((Date.now() - startTimeRef.current) / 1000);
    trackEngagement(contentType, contentId, engagementTime);
  }, [contentType, contentId, trackEngagement]);

  useEffect(() => {
    // Track content end on unmount
    return () => {
      if (startTimeRef.current) {
        trackContentEnd();
      }
    };
  }, [trackContentEnd]);

  return {
    trackContentStart,
    trackContentEnd
  };
};

/**
 * Hook for tracking errors in React components
 * @param {string} componentName - Name of the component
 * @returns {Function} Error tracking function
 */
export const useErrorTracking = (componentName) => {
  const { trackError } = useAnalytics();

  return useCallback((error, errorInfo = {}) => {
    trackError(error, `${componentName}: ${JSON.stringify(errorInfo)}`);
  }, [componentName, trackError]);
};