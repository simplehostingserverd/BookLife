import Clarity from '@microsoft/clarity';

class AnalyticsService {
  constructor() {
    this.isInitialized = false;
    this.projectId = null;
    this.events = [];
    this.userTags = new Map();
    this.sessionData = null;
  }

  /**
   * Initialize Microsoft Clarity with your project ID
   * @param {string} projectId - Your Clarity project ID
   */
  init(projectId) {
    if (this.isInitialized) {
      console.warn('Analytics service already initialized');
      return;
    }

    this.projectId = projectId;

    try {
      Clarity.init(projectId);
      this.isInitialized = true;
      console.log('Microsoft Clarity initialized successfully');

      // Track initialization event
      this.trackEvent('analytics_initialized');
    } catch (error) {
      console.error('Failed to initialize Microsoft Clarity:', error);
    }
  }

  /**
   * Set user consent for data collection
   * @param {boolean} consent - User consent status
   */
  setConsent(consent = true) {
    if (!this.isInitialized) {
      console.warn('Analytics not initialized. Call init() first.');
      return;
    }

    try {
      Clarity.consent(consent);
      this.trackEvent('consent_updated', { consent });
    } catch (error) {
      console.error('Failed to set consent:', error);
    }
  }

  /**
   * Identify a user for session tracking
   * @param {string} userId - Unique user identifier
   * @param {string} sessionId - Custom session ID (optional)
   * @param {string} pageId - Custom page ID (optional)
   * @param {string} friendlyName - User-friendly name (optional)
   */
  identifyUser(userId, sessionId = null, pageId = null, friendlyName = null) {
    if (!this.isInitialized) {
      console.warn('Analytics not initialized. Call init() first.');
      return;
    }

    try {
      Clarity.identify(userId, sessionId, pageId, friendlyName);
      this.sessionData = { userId, sessionId, pageId, friendlyName };
      this.trackEvent('user_identified', { userId, friendlyName });
    } catch (error) {
      console.error('Failed to identify user:', error);
    }
  }

  /**
   * Set custom tags for user segmentation and filtering
   * @param {string} key - Tag key
   * @param {string|number|boolean} value - Tag value
   */
  setTag(key, value) {
    if (!this.isInitialized) {
      console.warn('Analytics not initialized. Call init() first.');
      return;
    }

    try {
      Clarity.setTag(key, value);
      this.userTags.set(key, value);
    } catch (error) {
      console.error('Failed to set tag:', error);
    }
  }

  /**
   * Set multiple tags at once
   * @param {Object} tags - Object containing key-value pairs
   */
  setTags(tags) {
    Object.entries(tags).forEach(([key, value]) => {
      this.setTag(key, value);
    });
  }

  /**
   * Track custom events for enhanced analytics
   * @param {string} eventName - Name of the event
   * @param {Object} eventData - Additional event data (optional)
   */
  trackEvent(eventName, eventData = {}) {
    if (!this.isInitialized) {
      console.warn('Analytics not initialized. Call init() first.');
      return;
    }

    try {
      // Track with Clarity
      Clarity.event(eventName);

      // Store event data locally for debugging
      const event = {
        name: eventName,
        data: eventData,
        timestamp: new Date().toISOString(),
        url: window.location.href,
        userAgent: navigator.userAgent
      };

      this.events.push(event);

      // Keep only last 100 events to prevent memory issues
      if (this.events.length > 100) {
        this.events = this.events.slice(-100);
      }

      console.log('Event tracked:', eventName, eventData);
    } catch (error) {
      console.error('Failed to track event:', error);
    }
  }

  /**
   * Upgrade session recording quality for important events
   * @param {string} reason - Reason for upgrading session quality
   */
  upgradeSession(reason) {
    if (!this.isInitialized) {
      console.warn('Analytics not initialized. Call init() first.');
      return;
    }

    try {
      Clarity.upgrade(reason);
      this.trackEvent('session_upgraded', { reason });
    } catch (error) {
      console.error('Failed to upgrade session:', error);
    }
  }

  /**
   * Track page views with additional context
   * @param {string} pageName - Name of the page
   * @param {Object} pageData - Additional page data
   */
  trackPageView(pageName, pageData = {}) {
    this.trackEvent('page_view', {
      page: pageName,
      url: window.location.href,
      referrer: document.referrer,
      ...pageData
    });
  }

  /**
   * Track user interactions with UI elements
   * @param {string} elementType - Type of element (button, link, form, etc.)
   * @param {string} elementId - ID or identifier of the element
   * @param {string} action - Action performed (click, hover, submit, etc.)
   * @param {Object} additionalData - Additional interaction data
   */
  trackInteraction(elementType, elementId, action, additionalData = {}) {
    this.trackEvent('ui_interaction', {
      elementType,
      elementId,
      action,
      ...additionalData
    });
  }

  /**
   * Track form submissions and validation errors
   * @param {string} formName - Name of the form
   * @param {boolean} success - Whether submission was successful
   * @param {Object} formData - Form data or error details
   */
  trackFormSubmission(formName, success, formData = {}) {
    this.trackEvent('form_submission', {
      formName,
      success,
      ...formData
    });

    if (success) {
      this.upgradeSession('successful_form_submission');
    }
  }

  /**
   * Track errors and exceptions
   * @param {Error} error - Error object
   * @param {string} context - Context where error occurred
   */
  trackError(error, context = '') {
    this.trackEvent('error', {
      message: error.message,
      stack: error.stack,
      context,
      url: window.location.href
    });

    this.upgradeSession('error_occurred');
  }

  /**
   * Track user engagement metrics
   * @param {string} contentType - Type of content (article, video, etc.)
   * @param {string} contentId - ID of the content
   * @param {number} engagementTime - Time spent on content (in seconds)
   */
  trackEngagement(contentType, contentId, engagementTime) {
    this.trackEvent('content_engagement', {
      contentType,
      contentId,
      engagementTime,
      timestamp: new Date().toISOString()
    });

    if (engagementTime > 60) { // More than 1 minute
      this.upgradeSession('high_engagement');
    }
  }

  /**
   * Get analytics status and configuration
   * @returns {Object} Current analytics status
   */
  getStatus() {
    return {
      isInitialized: this.isInitialized,
      projectId: this.projectId,
      sessionData: this.sessionData,
      userTags: Object.fromEntries(this.userTags),
      eventCount: this.events.length,
      lastEvents: this.events.slice(-5) // Last 5 events
    };
  }

  /**
   * Get recent events for debugging
   * @param {number} limit - Number of recent events to return
   * @returns {Array} Array of recent events
   */
  getRecentEvents(limit = 10) {
    return this.events.slice(-limit);
  }

  /**
   * Clear stored event data (for privacy compliance)
   */
  clearEventData() {
    this.events = [];
    this.userTags.clear();
    console.log('Analytics event data cleared');
  }
}

// Create singleton instance
const analyticsService = new AnalyticsService();

export default analyticsService;