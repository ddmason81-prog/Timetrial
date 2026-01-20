/**
 * Countdown timer component for automatic mode
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { formatCountdown, getTimestamp, TIMER_INTERVAL } from '../utils/timer';
import { playCountdownBeep, initializeAudio } from '../utils/audio';

const CountdownTimer = ({
  isActive,
  interval, // in milliseconds
  onCountdownComplete,
  initialDelay = 15000, // 15 seconds initial countdown
}) => {
  const [timeRemaining, setTimeRemaining] = useState(initialDelay);
  const [isInitialCountdown, setIsInitialCountdown] = useState(true);
  const [audioReady, setAudioReady] = useState(false);
  const timerRef = useRef(null);
  const startTimeRef = useRef(null);
  const targetTimeRef = useRef(null);
  const beepedSecondsRef = useRef(new Set()); // Track which seconds have beeped in this cycle

  // Initialize audio on mount and wait for it to be ready
  useEffect(() => {
    const setupAudio = async () => {
      await initializeAudio();
      setAudioReady(true);
    };
    setupAudio();
  }, []);

  // Start or reset countdown
  const startCountdown = useCallback((duration) => {
    const now = getTimestamp();
    startTimeRef.current = now;
    targetTimeRef.current = now + duration;
    beepedSecondsRef.current = new Set(); // Reset beeped seconds for new countdown
    setTimeRemaining(duration);
  }, []);

  // Handle countdown tick
  useEffect(() => {
    if (!isActive) {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      return;
    }

    // Start initial countdown
    if (!timerRef.current) {
      startCountdown(isInitialCountdown ? initialDelay : interval);
    }

    timerRef.current = setInterval(() => {
      const now = getTimestamp();
      const remaining = Math.max(0, targetTimeRef.current - now);
      setTimeRemaining(remaining);

      // Calculate seconds for beep logic
      const secondsRemaining = Math.ceil(remaining / 1000);

      // Play beeps at appropriate times - only if not already beeped this second
      // Using Set prevents missed beeps even if timer tick skips a boundary
      if (secondsRemaining <= 10 && !beepedSecondsRef.current.has(secondsRemaining)) {
        beepedSecondsRef.current.add(secondsRemaining);
        if (audioReady) {
          playCountdownBeep(secondsRemaining);
        }
      }

      // Countdown complete
      if (remaining <= 0) {
        // Notify parent
        onCountdownComplete();

        // Reset for next interval (not initial anymore)
        setIsInitialCountdown(false);
        startCountdown(interval);
      }
    }, TIMER_INTERVAL);

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [isActive, interval, initialDelay, isInitialCountdown, onCountdownComplete, startCountdown, audioReady]);

  // Reset when becoming inactive
  useEffect(() => {
    if (!isActive) {
      setIsInitialCountdown(true);
      setTimeRemaining(initialDelay);
    }
  }, [isActive, initialDelay]);

  if (!isActive) {
    return null;
  }

  const secondsRemaining = Math.ceil(timeRemaining / 1000);
  const isUrgent = secondsRemaining <= 5;

  return (
    <View style={styles.container}>
      <Text style={styles.label}>
        {isInitialCountdown ? 'Starting in...' : 'Next rider in...'}
      </Text>
      <Text style={[styles.timer, isUrgent && styles.timerUrgent]}>
        {formatCountdown(timeRemaining)}
      </Text>
      {isUrgent && secondsRemaining > 0 && (
        <Text style={styles.secondsDisplay}>{secondsRemaining}</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#1a237e',
    padding: 16,
    marginHorizontal: 12,
    marginVertical: 8,
    borderRadius: 12,
    alignItems: 'center',
  },
  label: {
    color: '#b3e5fc',
    fontSize: 14,
    marginBottom: 4,
  },
  timer: {
    color: '#fff',
    fontSize: 48,
    fontFamily: 'monospace',
    fontWeight: 'bold',
  },
  timerUrgent: {
    color: '#ff5722',
  },
  secondsDisplay: {
    position: 'absolute',
    right: 20,
    top: '50%',
    marginTop: -20,
    fontSize: 40,
    fontWeight: 'bold',
    color: '#ff5722',
    opacity: 0.8,
  },
});

export default CountdownTimer;
