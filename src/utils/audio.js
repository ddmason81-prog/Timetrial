/**
 * Audio playback utilities for countdown beeps
 */

import { Audio } from 'expo-av';

// Sound objects cache
let sounds = {
  tenSec: null,
  fiveSec: null,
  start: null,
};

// Track if audio is initialized
let isInitialized = false;
let initializationInProgress = false;
let initializationPromise = null;

/**
 * Initialize audio system and preload sounds
 * Returns a promise that resolves when audio is ready
 */
export const initializeAudio = async () => {
  if (isInitialized) return true;

  if (initializationInProgress) {
    // Wait for ongoing initialization
    return initializationPromise;
  }

  initializationInProgress = true;

  initializationPromise = (async () => {
    try {
      // Configure audio mode for playback
      await Audio.setAudioModeAsync({
        playsInSilentModeIOS: true,
        staysActiveInBackground: false,
        shouldDuckAndroid: true,
      });

      // Preload all sounds in parallel for faster loading
      const loadPromises = [];

      loadPromises.push(
        Audio.Sound.createAsync(require('../../assets/sounds/10sec.wav'))
          .then(({ sound }) => { sounds.tenSec = sound; })
          .catch(e => console.log('Could not load 10sec sound:', e.message))
      );

      loadPromises.push(
        Audio.Sound.createAsync(require('../../assets/sounds/5sec.wav'))
          .then(({ sound }) => { sounds.fiveSec = sound; })
          .catch(e => console.log('Could not load 5sec sound:', e.message))
      );

      loadPromises.push(
        Audio.Sound.createAsync(require('../../assets/sounds/start.wav'))
          .then(({ sound }) => { sounds.start = sound; })
          .catch(e => console.log('Could not load start sound:', e.message))
      );

      await Promise.all(loadPromises);

      isInitialized = true;
      console.log('Audio initialized');
      return true;
    } catch (error) {
      console.log('Audio initialization skipped:', error.message);
      return false;
    } finally {
      initializationInProgress = false;
    }
  })();

  return initializationPromise;
};

/**
 * Check if audio is ready
 */
export const isAudioReady = () => isInitialized;

/**
 * Play the 10-second warning beep
 */
export const playTenSecondBeep = async () => {
  try {
    if (sounds.tenSec) {
      await sounds.tenSec.setPositionAsync(0);
      await sounds.tenSec.playAsync();
    }
  } catch (error) {
    // Silently fail - audio not critical
  }
};

/**
 * Play the 5-second countdown beep (used for 5, 4, 3, 2, 1)
 */
export const playFiveSecondBeep = async () => {
  try {
    if (sounds.fiveSec) {
      await sounds.fiveSec.setPositionAsync(0);
      await sounds.fiveSec.playAsync();
    }
  } catch (error) {
    // Silently fail - audio not critical
  }
};

/**
 * Play the start beep (at 0 seconds)
 */
export const playStartBeep = async () => {
  try {
    if (sounds.start) {
      await sounds.start.setPositionAsync(0);
      await sounds.start.playAsync();
    }
  } catch (error) {
    // Silently fail - audio not critical
  }
};

/**
 * Play appropriate beep based on countdown seconds remaining
 * @param {number} secondsRemaining - Seconds left in countdown
 */
export const playCountdownBeep = async (secondsRemaining) => {
  switch (secondsRemaining) {
    case 10:
      await playTenSecondBeep();
      break;
    case 5:
    case 4:
    case 3:
    case 2:
    case 1:
      await playFiveSecondBeep();
      break;
    case 0:
      await playStartBeep();
      break;
    default:
      break;
  }
};

/**
 * Cleanup audio resources
 */
export const cleanupAudio = async () => {
  try {
    if (sounds.tenSec) {
      await sounds.tenSec.unloadAsync();
      sounds.tenSec = null;
    }
    if (sounds.fiveSec) {
      await sounds.fiveSec.unloadAsync();
      sounds.fiveSec = null;
    }
    if (sounds.start) {
      await sounds.start.unloadAsync();
      sounds.start = null;
    }
    isInitialized = false;
  } catch (error) {
    // Silently fail
  }
};
