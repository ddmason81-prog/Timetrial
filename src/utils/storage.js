/**
 * File storage and sharing utilities
 */

import { File, Paths } from 'expo-file-system/next';
import * as LegacyFileSystem from 'expo-file-system/legacy';
import { Share, Platform, Alert } from 'react-native';
import { formatTime } from './timer';
import { getFormattedLocation } from './location';

/**
 * Format results for display/saving
 * @param {Array} cyclists - Array of cyclist objects with name and finalTime
 * @param {Date} startDate - When the time trial started
 * @returns {Promise<string>} Formatted results string
 */
export const formatResults = async (cyclists, startDate) => {
  const location = await getFormattedLocation();
  const dateStr = startDate.toLocaleDateString('en-GB', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  const timeStr = startDate.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
  });

  // Sort by final time (fastest first)
  const sortedCyclists = [...cyclists]
    .filter(c => c.finalTime !== null)
    .sort((a, b) => a.finalTime - b.finalTime);

  let results = 'TIME TRIAL RESULTS\n';
  results += '====================\n\n';
  results += `Date: ${dateStr}\n`;
  results += `Time: ${timeStr}\n`;
  results += `Location: ${location}\n\n`;
  results += 'RESULTS:\n';
  results += '--------------------\n';

  sortedCyclists.forEach((cyclist, index) => {
    const position = index + 1;
    const time = formatTime(cyclist.finalTime);
    results += `${position}. ${cyclist.name} - ${time}\n`;
  });

  results += '--------------------\n';
  results += `Total riders: ${sortedCyclists.length}\n`;

  return results;
};

/**
 * Save results to a text file on the device
 * Uses SAF to let user choose save location
 * @param {string} resultsText - Formatted results string
 * @param {string} suggestedName - Suggested filename (without extension)
 * @returns {Promise<boolean>} Success status
 */
export const saveResultsToFile = async (resultsText, suggestedName = null) => {
  try {
    // Use provided filename or generate default
    const now = new Date();
    const timestamp = now.toISOString().slice(0, 10);
    const timeStr = now.toTimeString().slice(0, 5).replace(':', '');
    const defaultName = suggestedName || `timetrial-${timestamp}-${timeStr}`;
    const fileName = `${defaultName}.txt`;

    // Try to use Storage Access Framework for folder picker
    const SAF = LegacyFileSystem.StorageAccessFramework;

    if (SAF && SAF.requestDirectoryPermissionsAsync) {
      try {
        const permissions = await SAF.requestDirectoryPermissionsAsync();

        if (permissions.granted) {
          // User selected a directory - create file there
          const fileUri = await SAF.createFileAsync(
            permissions.directoryUri,
            fileName,
            'text/plain'
          );

          await LegacyFileSystem.writeAsStringAsync(fileUri, resultsText);

          Alert.alert('Success', `Results saved as ${fileName}`);
          return true;
        } else {
          // User cancelled - don't show error, just return
          return false;
        }
      } catch (safError) {
        console.log('SAF not available, falling back to app directory:', safError.message);
      }
    }

    // Fallback: save to app's document directory
    const file = new File(Paths.document, fileName);
    await file.write(resultsText);

    Alert.alert(
      'Results Saved',
      `File: ${fileName}\n\nSaved to app storage. Use SHARE to export elsewhere.`
    );
    return true;
  } catch (error) {
    console.error('Error saving results:', error);
    Alert.alert('Error', `Save failed: ${error.message}`);
    return false;
  }
};

/**
 * Share results using system share sheet - shares text in message body
 * @param {string} resultsText - Formatted results string
 */
export const shareResults = async (resultsText) => {
  try {
    // Use React Native's Share API to share text directly in message body
    const result = await Share.share({
      message: resultsText,
      title: 'Time Trial Results',
    });

    return true;
  } catch (error) {
    console.error('Error sharing results:', error);
    return false;
  }
};

/**
 * Get list of saved result files
 * @returns {Promise<Array>} Array of file info objects
 */
export const getSavedResults = async () => {
  try {
    const { Directory } = await import('expo-file-system/next');
    const docDir = new Directory(Paths.document);
    const entries = await docDir.list();

    const resultFiles = entries.filter(f => f.startsWith('timetrial'));

    return resultFiles.map(fileName => ({
      name: fileName,
      uri: `${Paths.document}/${fileName}`,
    }));
  } catch (error) {
    console.error('Error reading saved results:', error);
    return [];
  }
};

/**
 * Read a saved result file
 * @param {string} fileName - Name of the file to read
 * @returns {Promise<string|null>} File contents or null if failed
 */
export const readResultFile = async (fileName) => {
  try {
    const file = new File(Paths.document, fileName);
    const content = await file.text();
    return content;
  } catch (error) {
    console.error('Error reading result file:', error);
    return null;
  }
};

/**
 * Delete a saved result file
 * @param {string} fileName - Name of the file to delete
 * @returns {Promise<boolean>} Success status
 */
export const deleteResultFile = async (fileName) => {
  try {
    const file = new File(Paths.document, fileName);
    await file.delete();
    return true;
  } catch (error) {
    console.error('Error deleting result file:', error);
    return false;
  }
};
