/**
 * Configuration screen for time trial settings
 * Version 1.3 - Fixed mode switching
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  Alert,
  ScrollView,
} from 'react-native';
import { useApp } from '../context/AppContext';
import {
  formatIntervalInput,
  parseTimeString,
  MIN_START_INTERVAL,
  DEFAULT_START_INTERVAL,
} from '../utils/timer';

const ConfigScreen = ({ navigation }) => {
  const {
    isManualMode,
    startInterval,
    setMode,
    setStartInterval,
    cyclists,
  } = useApp();

  // Local state for interval input
  const [intervalInput, setIntervalInput] = useState(
    formatIntervalInput(startInterval)
  );
  const [inputError, setInputError] = useState('');

  // Update local state when context changes
  useEffect(() => {
    setIntervalInput(formatIntervalInput(startInterval));
  }, [startInterval]);

  // Handle mode toggle
  const handleModeChange = (value) => {
    // value true = Manual mode selected
    setMode(value);
    // Visual confirmation
    Alert.alert('Mode Changed', value ? 'Switched to MANUAL mode' : 'Switched to AUTOMATIC mode');
  };

  // Validate and format interval input
  const handleIntervalChange = (text) => {
    // Allow only numbers and colon
    const cleaned = text.replace(/[^0-9:]/g, '');

    // Auto-format as MM:SS
    let formatted = cleaned;
    if (cleaned.length === 2 && !cleaned.includes(':')) {
      formatted = cleaned + ':';
    } else if (cleaned.length > 5) {
      formatted = cleaned.substring(0, 5);
    }

    setIntervalInput(formatted);
    setInputError('');
  };

  // Validate on blur
  const handleIntervalBlur = () => {
    const ms = parseTimeString(intervalInput);

    if (ms < MIN_START_INTERVAL) {
      setInputError(`Minimum interval is ${formatIntervalInput(MIN_START_INTERVAL)}`);
      return;
    }

    setStartInterval(ms);
    setInputError('');
  };

  // Reset to defaults
  const handleReset = () => {
    Alert.alert(
      'Reset Settings',
      'Reset all settings to defaults?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          onPress: () => {
            setMode(true);
            setStartInterval(DEFAULT_START_INTERVAL);
            setIntervalInput(formatIntervalInput(DEFAULT_START_INTERVAL));
            setInputError('');
          },
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Timing Mode</Text>
        <Text style={styles.sectionDescription}>
          Manual mode lets you start each rider individually.
          Automatic mode starts riders at set intervals.
        </Text>

        <View style={styles.modeSelector}>
          <Pressable
            style={({ pressed }) => [
              styles.modeButton,
              isManualMode && styles.modeButtonActive,
              pressed && styles.modeButtonPressed,
            ]}
            onPress={() => {
              console.log('Manual button pressed');
              handleModeChange(true);
            }}
          >
            <Text
              style={[
                styles.modeButtonText,
                isManualMode && styles.modeButtonTextActive,
              ]}
            >
              MANUAL
            </Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.modeButton,
              !isManualMode && styles.modeButtonActive,
              pressed && styles.modeButtonPressed,
            ]}
            onPress={() => {
              console.log('Automatic button pressed');
              handleModeChange(false);
            }}
          >
            <Text
              style={[
                styles.modeButtonText,
                !isManualMode && styles.modeButtonTextActive,
              ]}
            >
              AUTOMATIC
            </Text>
          </Pressable>
        </View>
      </View>

      <View style={[styles.section, isManualMode && styles.sectionDisabled]}>
        <Text style={[styles.sectionTitle, isManualMode && styles.textDisabled]}>
          Start Interval
        </Text>
        <Text style={[styles.sectionDescription, isManualMode && styles.textDisabled]}>
          Time between each rider starting (MM:SS format).
          Minimum 15 seconds.
        </Text>

        <View style={styles.intervalContainer}>
          <TextInput
            style={[
              styles.intervalInput,
              isManualMode && styles.inputDisabled,
              inputError && styles.inputError,
            ]}
            value={intervalInput}
            onChangeText={handleIntervalChange}
            onBlur={handleIntervalBlur}
            placeholder="00:30"
            placeholderTextColor="#999"
            keyboardType="numeric"
            maxLength={5}
            editable={!isManualMode}
          />
          {inputError ? (
            <Text style={styles.errorText}>{inputError}</Text>
          ) : null}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Current Session</Text>
        <View style={styles.statsRow}>
          <Text style={styles.statsLabel}>Registered riders:</Text>
          <Text style={styles.statsValue}>{cyclists.length}</Text>
        </View>
      </View>

      <Pressable
        style={({ pressed }) => [styles.resetButton, pressed && styles.resetButtonPressed]}
        onPress={handleReset}
      >
        <Text style={styles.resetButtonText}>Reset to Defaults</Text>
      </Pressable>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Tip: In automatic mode, a 15-second initial countdown
          precedes the first rider, then riders start at your
          configured interval.
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  section: {
    backgroundColor: '#fff',
    marginHorizontal: 12,
    marginTop: 12,
    padding: 16,
    borderRadius: 12,
  },
  sectionDisabled: {
    opacity: 0.5,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  sectionDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
    lineHeight: 20,
  },
  textDisabled: {
    color: '#999',
  },
  modeSelector: {
    flexDirection: 'row',
    backgroundColor: '#e0e0e0',
    borderRadius: 12,
    padding: 4,
  },
  modeButton: {
    flex: 1,
    paddingVertical: 16,
    alignItems: 'center',
    borderRadius: 10,
  },
  modeButtonActive: {
    backgroundColor: '#2196F3',
  },
  modeButtonPressed: {
    opacity: 0.7,
  },
  modeButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#666',
  },
  modeButtonTextActive: {
    color: '#fff',
  },
  intervalContainer: {
    alignItems: 'center',
  },
  intervalInput: {
    fontSize: 32,
    fontFamily: 'monospace',
    fontWeight: 'bold',
    textAlign: 'center',
    backgroundColor: '#f9f9f9',
    borderWidth: 2,
    borderColor: '#ddd',
    borderRadius: 12,
    padding: 16,
    width: 150,
    color: '#333',
  },
  inputDisabled: {
    backgroundColor: '#eee',
    color: '#999',
  },
  inputError: {
    borderColor: '#f44336',
  },
  errorText: {
    color: '#f44336',
    fontSize: 12,
    marginTop: 8,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  statsLabel: {
    fontSize: 16,
    color: '#666',
  },
  statsValue: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  resetButton: {
    marginHorizontal: 12,
    marginTop: 24,
    paddingVertical: 14,
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#ddd',
    alignItems: 'center',
  },
  resetButtonPressed: {
    opacity: 0.7,
    backgroundColor: '#f5f5f5',
  },
  resetButtonText: {
    fontSize: 16,
    color: '#f44336',
    fontWeight: '500',
  },
  footer: {
    padding: 16,
    marginBottom: 20,
  },
  footerText: {
    fontSize: 13,
    color: '#999',
    textAlign: 'center',
    lineHeight: 18,
  },
});

export default ConfigScreen;
