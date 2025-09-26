import React, { createContext, useContext, useEffect, useState } from 'react';
import analyticsService from '../services/analytics';

const AnalyticsContext = createContext(null);

/**
 * Analytics Provider Component
 * @param {Object} props - Component props
 * @param {string} props.projectId - Microsoft Clarity project ID
 * @param {Object} props.config - Analytics configuration
 * @param {React.ReactNode} props.children - Child components
 */
export const AnalyticsProvider = ({
  projectId,
  config = {},
  children
}) => {
  const [isInitialized, setIsInitialized] = useState(false);
  const [error, setError] = useState(null);

  const defaultConfig = {
    enableConsent: true,
    autoConsent: false,
    trackPageViews: true,
    trackErrors: true,
    debug: process.env.NODE_ENV === 'development',
    ...config
  };

  useEffect(() => {
    const initializeAnalytics = async () => {
      try {
        if (!projectId) {
          throw new Error('Microsoft Clarity project ID is required');
        }

        // Initialize the analytics service
        analyticsService.init(projectId);

        // Set up global error tracking
        if (defaultConfig.trackErrors) {
          const originalOnError = window.onerror;
          window.onerror = (message, source, lineno, colno, error) => {
            analyticsService.trackError(error || new Error(message), 'global_error');
            if (originalOnError) {
              originalOnError(message, source, lineno, colno, error);
            }
          };

          // Track unhandled promise rejections
          window.addEventListener('unhandledrejection', (event) => {
            analyticsService.trackError(
              new Error(event.reason),
              'unhandled_promise_rejection'
            );
          });
        }

        // Set auto consent if enabled
        if (defaultConfig.autoConsent) {
          analyticsService.setConsent(true);
        }

        // Set environment tags
        analyticsService.setTags({
          environment: process.env.NODE_ENV || 'production',
          version: process.env.REACT_APP_VERSION || '1.0.0',
          platform: 'web',
          userAgent: navigator.userAgent,
          language: navigator.language,
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
        });

        setIsInitialized(true);

        if (defaultConfig.debug) {
          console.log('Analytics initialized successfully', {
            projectId,
            config: defaultConfig,
            status: analyticsService.getStatus()
          });
        }

      } catch (err) {
        setError(err.message);
        console.error('Failed to initialize analytics:', err);
      }
    };

    initializeAnalytics();
  }, [projectId, defaultConfig]);

  const contextValue = {
    isInitialized,
    error,
    config: defaultConfig,

    // Analytics methods
    trackEvent: analyticsService.trackEvent.bind(analyticsService),
    trackInteraction: analyticsService.trackInteraction.bind(analyticsService),
    trackFormSubmission: analyticsService.trackFormSubmission.bind(analyticsService),
    trackPageView: analyticsService.trackPageView.bind(analyticsService),
    trackError: analyticsService.trackError.bind(analyticsService),
    trackEngagement: analyticsService.trackEngagement.bind(analyticsService),

    // User management
    identifyUser: analyticsService.identifyUser.bind(analyticsService),
    setTag: analyticsService.setTag.bind(analyticsService),
    setTags: analyticsService.setTags.bind(analyticsService),
    setConsent: analyticsService.setConsent.bind(analyticsService),

    // Session management
    upgradeSession: analyticsService.upgradeSession.bind(analyticsService),

    // Utility methods
    getStatus: analyticsService.getStatus.bind(analyticsService),
    getRecentEvents: analyticsService.getRecentEvents.bind(analyticsService),
    clearEventData: analyticsService.clearEventData.bind(analyticsService)
  };

  return (
    <AnalyticsContext.Provider value={contextValue}>
      {children}
    </AnalyticsContext.Provider>
  );
};

/**
 * Hook to use analytics context
 * @returns {Object} Analytics context value
 */
export const useAnalyticsContext = () => {
  const context = useContext(AnalyticsContext);

  if (!context) {
    throw new Error('useAnalyticsContext must be used within an AnalyticsProvider');
  }

  return context;
};

/**
 * Higher-order component to wrap components with analytics tracking
 * @param {React.Component} WrappedComponent - Component to wrap
 * @param {Object} options - Tracking options
 * @returns {React.Component} Enhanced component with analytics
 */
export const withAnalytics = (WrappedComponent, options = {}) => {
  const displayName = WrappedComponent.displayName || WrappedComponent.name || 'Component';

  const AnalyticsWrappedComponent = (props) => {
    const analytics = useAnalyticsContext();
    const {
      trackMount = true,
      trackUnmount = true,
      componentName = displayName,
      ...trackingOptions
    } = options;

    useEffect(() => {
      if (trackMount) {
        analytics.trackEvent('component_mount', {
          componentName,
          ...trackingOptions
        });
      }

      return () => {
        if (trackUnmount) {
          analytics.trackEvent('component_unmount', {
            componentName,
            ...trackingOptions
          });
        }
      };
    }, [analytics, componentName, trackMount, trackUnmount]);

    // Add analytics prop to wrapped component
    const enhancedProps = {
      ...props,
      analytics
    };

    return <WrappedComponent {...enhancedProps} />;
  };

  AnalyticsWrappedComponent.displayName = `withAnalytics(${displayName})`;

  return AnalyticsWrappedComponent;
};