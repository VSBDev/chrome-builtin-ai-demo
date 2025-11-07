/**
 * Global Error Handler
 */

import { showNotification } from './ui-helpers.js';

/**
 */
export const ErrorType = {
  NETWORK: 'network',
  API_UNAVAILABLE: 'api_unavailable',
  MODEL_DOWNLOAD: 'model_download',
  VALIDATION: 'validation',
  RUNTIME: 'runtime',
  UNKNOWN: 'unknown',
};

/**
 */
export const ErrorSeverity = {
  INFO: 'info',
  WARNING: 'warning',
  ERROR: 'error',
  CRITICAL: 'critical',
};

/**
 */
export class AppError extends Error {
  /**
   * @param {string} message
   * @param {string} type
   * @param {string} severity
   * @param {Object} context
   */
  constructor(message, type = ErrorType.UNKNOWN, severity = ErrorSeverity.ERROR, context = {}) {
    super(message);
    this.name = 'AppError';
    this.type = type;
    this.severity = severity;
    this.context = context;
    this.timestamp = new Date().toISOString();
  }
}

/**
 */
export class ErrorHandler {
  constructor() {
    this.errors = [];
    this.maxErrors = 100;
    this.listeners = [];
    this.setupGlobalHandlers();
  }

  /**
   * @private
   */
  setupGlobalHandlers() {
    window.addEventListener('error', (event) => {
      this.handleError(
        new AppError(event.message, ErrorType.RUNTIME, ErrorSeverity.ERROR, {
          filename: event.filename,
          lineno: event.lineno,
          colno: event.colno,
        })
      );
    });

    window.addEventListener('unhandledrejection', (event) => {
      this.handleError(
        new AppError(
          `Unhandled Promise Rejection: ${event.reason}`,
          ErrorType.RUNTIME,
          ErrorSeverity.ERROR,
          {
            reason: event.reason,
          }
        )
      );
    });
  }

  /**
   * @param {Error|AppError} error
   * @param {Object} options
   */
  handleError(error, options = {}) {
    const {
      showUser = true,
      log = true,
      onError = null,
    } = options;

    const appError = error instanceof AppError 
      ? error 
      : new AppError(error.message, ErrorType.UNKNOWN, ErrorSeverity.ERROR, {
          originalError: error,
        });

    this.errors.push(appError);
    if (this.errors.length > this.maxErrors) {
      this.errors.shift();
    }

    if (log) {
      this.logError(appError);
    }

    if (showUser) {
      this.showUserError(appError);
    }

    if (onError) {
      onError(appError);
    }

    this.notifyListeners(appError);
    this.reportError(appError);
  }

  /**
   * @private
   * @param {AppError} error
   */
  logError(error) {
    const style = this.getLogStyle(error.severity);
    
    console.group(`%c${error.severity.toUpperCase()}: ${error.type}`, style);
    console.error(error.message);
    console.log('Time:', error.timestamp);
    console.log('Context:', error.context);
    if (error.stack) {
      console.log('Stack:', error.stack);
    }
    console.groupEnd();
  }

  /**
   * @private
   * @param {string} severity
   * @returns {string}
   */
  getLogStyle(severity) {
    const styles = {
      [ErrorSeverity.INFO]: 'color: #4285f4; font-weight: bold;',
      [ErrorSeverity.WARNING]: 'color: #fbbc04; font-weight: bold;',
      [ErrorSeverity.ERROR]: 'color: #ea4335; font-weight: bold;',
      [ErrorSeverity.CRITICAL]: 'color: white; background: #ea4335; font-weight: bold; padding: 2px 4px;',
    };
    return styles[severity] || styles[ErrorSeverity.ERROR];
  }

  /**
   * @private
   * @param {AppError} error
   */
  showUserError(error) {
    const userMessage = this.getUserFriendlyMessage(error);
    const notificationType = this.getNotificationType(error.severity);
    
    showNotification(userMessage, notificationType, 6000);
  }

  /**
   * @private
   * @param {AppError} error
   * @returns {string}
   */
  getUserFriendlyMessage(error) {
    const messages = {
      [ErrorType.API_UNAVAILABLE]: '⚠️  This AI feature is not available in your browser. Please check if you\'re using Chrome 128+ with AI features enabled.',
      [ErrorType.MODEL_DOWNLOAD]: '❌ Failed to download AI model. Please check your internet connection and try again.',
      [ErrorType.NETWORK]: '🌐 Network error. Please check your internet connection.',
      [ErrorType.VALIDATION]: '⚠️  Invalid input. Please check your data and try again.',
      [ErrorType.RUNTIME]: '❌ An unexpected error occurred. Please refresh the page and try again.',
      [ErrorType.UNKNOWN]: '❌ Something went wrong. Please try again.',
    };

    return messages[error.type] || `❌ ${error.message}`;
  }

  /**
   * @private
   * @param {string} severity
   * @returns {string}
   */
  getNotificationType(severity) {
    const typeMap = {
      [ErrorSeverity.INFO]: 'info',
      [ErrorSeverity.WARNING]: 'warning',
      [ErrorSeverity.ERROR]: 'error',
      [ErrorSeverity.CRITICAL]: 'error',
    };
    return typeMap[severity] || 'error';
  }

  /**
   * @private
   * @param {AppError} error
   */
  reportError(error) {
    if (process.env.NODE_ENV === 'production') {
      console.log('Would report error to tracking service:', error);
    }
  }

  /**
   * @param {Function} listener
   */
  addListener(listener) {
    this.listeners.push(listener);
  }

  /**
   * @param {Function} listener
   */
  removeListener(listener) {
    this.listeners = this.listeners.filter((l) => l !== listener);
  }

  /**
   * @private
   * @param {AppError} error
   */
  notifyListeners(error) {
    this.listeners.forEach((listener) => {
      try {
        listener(error);
      } catch (err) {
        console.error('Error in error listener:', err);
      }
    });
  }

  /**
   * @returns {AppError[]}
   */
  getErrors() {
    return [...this.errors];
  }

  /**
   * @param {string} type
   * @returns {AppError[]}
   */
  getErrorsByType(type) {
    return this.errors.filter((error) => error.type === type);
  }

  /**
   */
  clearErrors() {
    this.errors = [];
  }

  /**
   * @returns {Object}
   */
  getStats() {
    const stats = {
      total: this.errors.length,
      byType: {},
      bySeverity: {},
    };

    this.errors.forEach((error) => {
      stats.byType[error.type] = (stats.byType[error.type] || 0) + 1;
      stats.bySeverity[error.severity] = (stats.bySeverity[error.severity] || 0) + 1;
    });

    return stats;
  }
}

export const errorHandler = new ErrorHandler();

/**
 * @param {Function} fn
 * @param {Object} options
 * @returns {Function}
 */
export function withErrorHandling(fn, options = {}) {
  return async function (...args) {
    try {
      return await fn.apply(this, args);
    } catch (error) {
      errorHandler.handleError(error, options);
      throw error;
    }
  };
}

/**
 * @param {Function} fn
 * @param {string} context
 * @returns {Function}
 */
export function safeExecute(fn, context = 'operation') {
  return function (...args) {
    try {
      const result = fn.apply(this, args);
      if (result instanceof Promise) {
        return result.catch((error) => {
          errorHandler.handleError(
            new AppError(`Error in ${context}: ${error.message}`, ErrorType.RUNTIME, ErrorSeverity.ERROR, {
              context,
              args,
            })
          );
          throw error;
        });
      }
      return result;
    } catch (error) {
      errorHandler.handleError(
        new AppError(`Error in ${context}: ${error.message}`, ErrorType.RUNTIME, ErrorSeverity.ERROR, {
          context,
          args,
        })
      );
      throw error;
    }
  };
}

