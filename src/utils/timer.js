/**
 * High-precision timing utilities for the Time Trial app
 */

/**
 * Get current high-precision timestamp
 * Uses performance.now() for 0.01s accuracy
 */
export const getTimestamp = () => {
  return performance.now();
};

/**
 * Calculate elapsed time between two timestamps
 * @param {number} startTime - Start timestamp from getTimestamp()
 * @param {number} endTime - End timestamp (optional, defaults to now)
 * @returns {number} Elapsed time in milliseconds
 */
export const getElapsedTime = (startTime, endTime = null) => {
  const end = endTime !== null ? endTime : getTimestamp();
  return end - startTime;
};

/**
 * Format milliseconds to HH:MM:SS.SS format
 * @param {number} ms - Time in milliseconds
 * @returns {string} Formatted time string
 */
export const formatTime = (ms) => {
  if (ms < 0) ms = 0;

  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const centiseconds = Math.floor((ms % 1000) / 10);

  const pad = (num, size = 2) => String(num).padStart(size, '0');

  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}.${pad(centiseconds)}`;
};

/**
 * Format milliseconds to MM:SS format (for countdown display)
 * @param {number} ms - Time in milliseconds
 * @returns {string} Formatted time string
 */
export const formatCountdown = (ms) => {
  if (ms < 0) ms = 0;

  const totalSeconds = Math.ceil(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  const pad = (num) => String(num).padStart(2, '0');

  return `${pad(minutes)}:${pad(seconds)}`;
};

/**
 * Parse MM:SS format to milliseconds
 * @param {string} timeStr - Time string in MM:SS format
 * @returns {number} Time in milliseconds
 */
export const parseTimeString = (timeStr) => {
  const parts = timeStr.split(':');
  if (parts.length !== 2) return 0;

  const minutes = parseInt(parts[0], 10) || 0;
  const seconds = parseInt(parts[1], 10) || 0;

  return (minutes * 60 + seconds) * 1000;
};

/**
 * Format milliseconds to MM:SS format for input display
 * @param {number} ms - Time in milliseconds
 * @returns {string} Formatted time string
 */
export const formatIntervalInput = (ms) => {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  const pad = (num) => String(num).padStart(2, '0');

  return `${pad(minutes)}:${pad(seconds)}`;
};

/**
 * Timer update interval in milliseconds (10ms for 0.01s precision)
 */
export const TIMER_INTERVAL = 10;

/**
 * Minimum start interval in milliseconds (15 seconds)
 */
export const MIN_START_INTERVAL = 15000;

/**
 * Default start interval in milliseconds (30 seconds)
 */
export const DEFAULT_START_INTERVAL = 30000;
