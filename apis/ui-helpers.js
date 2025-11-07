/**
 * UI Helper Utilities
 * 
 * Common UI functions for displaying notifications, managing progress bars,
 * and handling user interface updates.
 */

/**
 * Show a toast notification to the user
 * 
 * @param {string} message - The message to display
 * @param {string} type - Notification type: 'success', 'error', 'warning', 'info'
 * @param {number} duration - Duration in milliseconds (default: 4000)
 */
export function showNotification(message, type = 'info', duration = 4000) {
  // Remove existing notifications
  const existing = document.querySelector('.notification');
  if (existing) {
    existing.remove();
  }

  // Create notification element
  const notification = document.createElement('div');
  notification.className = `notification notification-${type}`;
  notification.textContent = message;
  
  // Apply styles
  Object.assign(notification.style, {
    position: 'fixed',
    top: '20px',
    right: '20px',
    padding: '12px 20px',
    borderRadius: '8px',
    color: 'white',
    fontWeight: '500',
    zIndex: '1000',
    transform: 'translateX(100%)',
    transition: 'transform 0.3s ease-in-out',
    maxWidth: '300px',
    wordWrap: 'break-word',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
  });

  // Set background color based on type
  const colors = {
    success: '#34a853',
    error: '#ea4335',
    warning: '#fbbc04',
    info: '#4285f4'
  };
  notification.style.backgroundColor = colors[type] || colors.info;

  // Add to DOM
  document.body.appendChild(notification);

  // Animate in
  setTimeout(() => {
    notification.style.transform = 'translateX(0)';
  }, 100);

  // Auto remove after duration
  setTimeout(() => {
    notification.style.transform = 'translateX(100%)';
    setTimeout(() => {
      if (notification.parentNode) {
        notification.remove();
      }
    }, 300);
  }, duration);
}

/**
 * Update progress bar display
 * 
 * @param {number} progress - Progress value between 0.0 and 1.0
 * @param {string} fillId - ID of the progress fill element
 * @param {string} percentageId - ID of the percentage text element
 */
export function updateProgress(progress, fillId = 'progressFill', percentageId = 'progressPercentage') {
  const progressFill = document.getElementById(fillId);
  const progressPercentage = document.getElementById(percentageId);
  
  if (progressFill && progressPercentage) {
    const percentage = Math.round(progress * 100);
    progressFill.style.width = `${percentage}%`;
    progressPercentage.textContent = `${percentage}%`;
  }
}

/**
 * Show progress bar container
 * 
 * @param {string} containerId - ID of the progress container element
 */
export function showProgressBar(containerId = 'progressContainer') {
  const progressContainer = document.getElementById(containerId);
  if (progressContainer) {
    progressContainer.style.display = 'block';
  }
}

/**
 * Hide progress bar container
 * 
 * @param {string} containerId - ID of the progress container element
 */
export function hideProgressBar(containerId = 'progressContainer') {
  const progressContainer = document.getElementById(containerId);
  if (progressContainer) {
    progressContainer.style.display = 'none';
  }
}

/**
 * Show an element by ID
 * 
 * @param {string} elementId - ID of the element to show
 * @param {string} displayType - CSS display value (default: 'block')
 */
export function showElement(elementId, displayType = 'block') {
  const element = document.getElementById(elementId);
  if (element) {
    element.style.display = displayType;
  }
}

/**
 * Hide an element by ID
 * 
 * @param {string} elementId - ID of the element to hide
 */
export function hideElement(elementId) {
  const element = document.getElementById(elementId);
  if (element) {
    element.style.display = 'none';
  }
}

/**
 * Debounce function calls
 * Useful for input handlers to avoid excessive function calls
 * 
 * @param {Function} func - Function to debounce
 * @param {number} wait - Wait time in milliseconds
 * @returns {Function} Debounced function
 */
export function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

/**
 * Format bytes to human readable format
 * 
 * @param {number} bytes - Number of bytes
 * @param {number} decimals - Number of decimal places (default: 2)
 * @returns {string} Formatted string (e.g., "2.5 MB")
 */
export function formatBytes(bytes, decimals = 2) {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

/**
 * Copy text to clipboard
 * 
 * @param {string} text - Text to copy
 * @returns {Promise<boolean>}
 */
export async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (error) {
    console.error('Failed to copy to clipboard:', error);
    return false;
  }
}
