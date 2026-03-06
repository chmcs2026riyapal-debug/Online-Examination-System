/**
 * Utility functions for the application
 */

// Format a date string or timestamp into a readable date format
export const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
};

// Format a date string or timestamp into a readable time format
export const formatTime = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit'
    });
};

// Calculate percentage and return formatted string
export const calculatePercentage = (marks, total) => {
    if (!total || total === 0) return '0%';
    return ((marks / total) * 100).toFixed(2) + '%';
};
