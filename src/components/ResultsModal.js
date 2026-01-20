/**
 * Modal for displaying and sharing results
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  ScrollView,
  Alert,
  ActivityIndicator,
  TextInput,
} from 'react-native';
import { useApp } from '../context/AppContext';
import { formatResults, shareResults, saveResultsToFile } from '../utils/storage';
import { formatTime } from '../utils/timer';

const ResultsModal = ({ visible, onClose }) => {
  const {
    cyclists,
    timeTrialStartDate,
    clearTimes,
    clearAll,
  } = useApp();

  const [isProcessing, setIsProcessing] = useState(false);
  const [showClearOptions, setShowClearOptions] = useState(false);
  const [showSaveOptions, setShowSaveOptions] = useState(false);
  const [fileName, setFileName] = useState('');

  // Generate default filename when save options shown
  useEffect(() => {
    if (showSaveOptions) {
      const now = new Date();
      const timestamp = now.toISOString().slice(0, 10);
      const timeStr = now.toTimeString().slice(0, 5).replace(':', '');
      setFileName(`timetrial-${timestamp}-${timeStr}`);
    }
  }, [showSaveOptions]);

  // Get sorted results (fastest first)
  const sortedResults = [...cyclists]
    .filter(c => c.finalTime !== null)
    .sort((a, b) => a.finalTime - b.finalTime);

  const handleShare = async () => {
    setIsProcessing(true);
    try {
      const resultsText = await formatResults(cyclists, timeTrialStartDate || new Date());
      const success = await shareResults(resultsText);
      if (!success) {
        Alert.alert('Error', 'Unable to share results. Please try again.');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to prepare results for sharing.');
    }
    setIsProcessing(false);
  };

  const handleSave = () => {
    setShowSaveOptions(true);
  };

  const handleConfirmSave = async () => {
    if (!fileName.trim()) {
      Alert.alert('Error', 'Please enter a filename.');
      return;
    }
    setIsProcessing(true);
    try {
      const resultsText = await formatResults(cyclists, timeTrialStartDate || new Date());
      await saveResultsToFile(resultsText, fileName.trim());
    } catch (error) {
      Alert.alert('Error', 'Failed to save results.');
    }
    setIsProcessing(false);
    setShowSaveOptions(false);
  };

  const handleBackFromSave = () => {
    setShowSaveOptions(false);
  };

  const handleClearPress = () => {
    setShowClearOptions(true);
  };

  const handleClearTimes = () => {
    Alert.alert(
      'Clear Times',
      'Are you sure you want to reset all times? Riders will be kept.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          onPress: () => {
            clearTimes();
            setShowClearOptions(false);
            onClose();
          },
        },
      ]
    );
  };

  const handleClearRiders = () => {
    Alert.alert(
      'Clear Riders',
      'Are you sure you want to remove all riders?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          style: 'destructive',
          onPress: () => {
            clearAll();
            setShowClearOptions(false);
            onClose();
          },
        },
      ]
    );
  };

  const handleBackFromClear = () => {
    setShowClearOptions(false);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.title}>Results</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Text style={styles.closeButtonText}>×</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.resultsList}>
            {sortedResults.length === 0 ? (
              <Text style={styles.noResults}>No finished riders yet</Text>
            ) : (
              sortedResults.map((cyclist, index) => (
                <View key={cyclist.id} style={styles.resultRow}>
                  <Text style={styles.position}>{index + 1}</Text>
                  <Text style={styles.resultName} numberOfLines={1}>
                    {cyclist.name}
                  </Text>
                  <Text style={styles.resultTime}>
                    {formatTime(cyclist.finalTime)}
                  </Text>
                </View>
              ))
            )}
          </ScrollView>

          <View style={styles.summary}>
            <Text style={styles.summaryText}>
              Total finished: {sortedResults.length} / {cyclists.length}
            </Text>
          </View>

          {isProcessing ? (
            <View style={styles.loading}>
              <ActivityIndicator size="large" color="#2196F3" />
            </View>
          ) : showSaveOptions ? (
            // Save options view
            <View style={styles.saveOptionsContainer}>
              <Text style={styles.saveOptionsTitle}>Save Results</Text>
              <Text style={styles.saveOptionsLabel}>Filename:</Text>
              <TextInput
                style={styles.fileNameInput}
                value={fileName}
                onChangeText={setFileName}
                placeholder="Enter filename"
                autoCapitalize="none"
                autoCorrect={false}
              />
              <Text style={styles.fileExtension}>.txt</Text>
              <View style={styles.buttonContainer}>
                <TouchableOpacity
                  style={[styles.button, styles.backButton]}
                  onPress={handleBackFromSave}
                >
                  <Text style={styles.backButtonText}>BACK</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.button, styles.saveButton, { flex: 2 }]}
                  onPress={handleConfirmSave}
                >
                  <Text style={styles.buttonText}>SAVE FILE</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : showClearOptions ? (
            // Clear options view
            <View style={styles.clearOptionsContainer}>
              <Text style={styles.clearOptionsTitle}>What would you like to clear?</Text>
              <View style={styles.buttonContainer}>
                <TouchableOpacity
                  style={[styles.button, styles.timesButton]}
                  onPress={handleClearTimes}
                >
                  <Text style={styles.buttonText}>TIMES</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.button, styles.ridersButton]}
                  onPress={handleClearRiders}
                >
                  <Text style={styles.buttonText}>RIDERS</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.button, styles.backButton]}
                  onPress={handleBackFromClear}
                >
                  <Text style={styles.backButtonText}>BACK</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            // Main buttons view
            <View style={styles.buttonContainer}>
              <TouchableOpacity
                style={[styles.button, styles.shareButton]}
                onPress={handleShare}
              >
                <Text style={styles.buttonText}>SHARE</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.button, styles.saveButton]}
                onPress={handleSave}
              >
                <Text style={styles.buttonText}>SAVE</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.button, styles.clearButton]}
                onPress={handleClearPress}
              >
                <Text style={styles.buttonText}>CLEAR</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  container: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%',
    paddingBottom: 30,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: 24,
    color: '#666',
    lineHeight: 26,
  },
  resultsList: {
    maxHeight: 300,
    paddingHorizontal: 16,
  },
  noResults: {
    textAlign: 'center',
    color: '#999',
    fontSize: 16,
    paddingVertical: 40,
  },
  resultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  position: {
    width: 30,
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  resultName: {
    flex: 1,
    fontSize: 16,
    color: '#333',
    marginRight: 8,
  },
  resultTime: {
    fontSize: 16,
    fontFamily: 'monospace',
    color: '#666',
  },
  summary: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  summaryText: {
    textAlign: 'center',
    color: '#666',
    fontSize: 14,
  },
  loading: {
    padding: 20,
    alignItems: 'center',
  },
  saveOptionsContainer: {
    paddingHorizontal: 16,
  },
  saveOptionsTitle: {
    textAlign: 'center',
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  saveOptionsLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  fileNameInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#f9f9f9',
    marginBottom: 4,
  },
  fileExtension: {
    fontSize: 12,
    color: '#999',
    marginBottom: 16,
  },
  clearOptionsContainer: {
    paddingHorizontal: 16,
  },
  clearOptionsTitle: {
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  buttonContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 10,
  },
  button: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  shareButton: {
    backgroundColor: '#2196F3',
  },
  saveButton: {
    backgroundColor: '#4CAF50',
  },
  clearButton: {
    backgroundColor: '#f44336',
  },
  timesButton: {
    backgroundColor: '#FF9800',
  },
  ridersButton: {
    backgroundColor: '#f44336',
  },
  backButton: {
    backgroundColor: '#f0f0f0',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  buttonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  backButtonText: {
    color: '#666',
    fontSize: 14,
    fontWeight: 'bold',
  },
});

export default ResultsModal;
