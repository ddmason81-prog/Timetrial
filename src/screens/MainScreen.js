/**
 * Main timing screen
 * Version 2.0 - Fixed SAVE and audio reliability
 */

import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  StatusBar,
  FlatList,
} from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useApp } from '../context/AppContext';
import CyclistCell from '../components/CyclistCell';
import AddCyclistModal from '../components/AddCyclistModal';
import CountdownTimer from '../components/CountdownTimer';
import ResultsModal from '../components/ResultsModal';
import { getTimestamp } from '../utils/timer';
import { initializeAudio } from '../utils/audio';

const MainScreen = ({ navigation }) => {
  const {
    cyclists,
    isManualMode,
    startInterval,
    isTimeTrialActive,
    ridersOnCircuit,
    allFinished,
    waitingCyclists,
    sortBy,
    setSortBy,
    updateCyclistOrder,
    startCyclist,
    startTimeTrial,
    stopTimeTrial,
    clearAll,
  } = useApp();

  const [showAddModal, setShowAddModal] = useState(false);
  const [showResultsModal, setShowResultsModal] = useState(false);
  const [draggedItem, setDraggedItem] = useState(null);

  // Check if race has started (any cyclist has started)
  const raceHasStarted = cyclists.some(c => c.isStarted);

  // Initialize audio on mount
  useEffect(() => {
    initializeAudio();
  }, []);

  // Handle settings button press
  const handleSettingsPress = () => {
    if (raceHasStarted) {
      Alert.alert(
        'Settings Locked',
        'Settings cannot be changed once the race has started.'
      );
    } else {
      navigation.navigate('Config');
    }
  };

  // Handle RESET ALL button press
  const handleResetAll = () => {
    Alert.alert(
      'Reset All',
      'Are you sure you want to remove all riders and reset the app?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          style: 'destructive',
          onPress: () => {
            clearAll();
          },
        },
      ]
    );
  };

  // Get waiting cyclists (maintains add order, NOT affected by sort)
  const waiting = cyclists.filter(c => !c.isStarted);

  // Get on circuit cyclists (sorted if sort is active)
  const getOnCircuitCyclists = () => {
    let onCircuit = cyclists.filter(c => c.isStarted && !c.isFinished);

    if (sortBy === 'name') {
      onCircuit = [...onCircuit].sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortBy === 'time') {
      onCircuit = [...onCircuit].sort((a, b) => a.startTime - b.startTime);
    }

    return onCircuit;
  };

  // Get finished cyclists (sorted if sort is active)
  const getFinishedCyclists = () => {
    let finished = cyclists.filter(c => c.isFinished);

    if (sortBy === 'name') {
      finished = [...finished].sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortBy === 'time') {
      finished = [...finished].sort((a, b) => a.finalTime - b.finalTime);
    }

    return finished;
  };

  // Handle moving a cyclist up in the waiting list
  const handleMoveUp = (cyclistId) => {
    const waitingList = cyclists.filter(c => !c.isStarted);
    const index = waitingList.findIndex(c => c.id === cyclistId);
    if (index > 0) {
      const newWaiting = [...waitingList];
      [newWaiting[index - 1], newWaiting[index]] = [newWaiting[index], newWaiting[index - 1]];
      const startedAndFinished = cyclists.filter(c => c.isStarted);
      updateCyclistOrder([...newWaiting, ...startedAndFinished]);
    }
  };

  // Handle moving a cyclist down in the waiting list
  const handleMoveDown = (cyclistId) => {
    const waitingList = cyclists.filter(c => !c.isStarted);
    const index = waitingList.findIndex(c => c.id === cyclistId);
    if (index < waitingList.length - 1) {
      const newWaiting = [...waitingList];
      [newWaiting[index], newWaiting[index + 1]] = [newWaiting[index + 1], newWaiting[index]];
      const startedAndFinished = cyclists.filter(c => c.isStarted);
      updateCyclistOrder([...newWaiting, ...startedAndFinished]);
    }
  };

  // Handle countdown complete in automatic mode
  const handleCountdownComplete = useCallback(() => {
    const waitingList = cyclists.filter(c => !c.isStarted);
    if (waitingList.length > 0) {
      const nextCyclist = waitingList[0];
      const startTime = getTimestamp();
      startCyclist(nextCyclist.id, startTime);
    } else {
      stopTimeTrial();
    }
  }, [cyclists, startCyclist, stopTimeTrial]);

  // Handle start time trial button
  const handleStartTimeTrial = () => {
    if (waitingCyclists.length === 0) {
      Alert.alert('No Riders', 'Add cyclists before starting the time trial.');
      return;
    }
    startTimeTrial();
  };

  // Handle stop time trial
  const handleStopTimeTrial = () => {
    Alert.alert(
      'Stop Time Trial',
      'Are you sure you want to stop the automatic time trial?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Stop', style: 'destructive', onPress: () => stopTimeTrial() },
      ]
    );
  };

  const onCircuit = getOnCircuitCyclists();
  const finished = getFinishedCyclists();

  // Build flat list data with all sections
  const buildListData = () => {
    const data = [];

    // On Circuit section
    if (onCircuit.length > 0) {
      data.push({ type: 'header', id: 'header-oncircuit', title: 'On Circuit', count: onCircuit.length });
      onCircuit.forEach(cyclist => {
        data.push({ type: 'oncircuit', id: `oncircuit-${cyclist.id}`, cyclist });
      });
    }

    // Divider
    if (onCircuit.length > 0 && waiting.length > 0) {
      data.push({ type: 'divider', id: 'divider-1' });
    }

    // Waiting section
    if (waiting.length > 0) {
      data.push({ type: 'header', id: 'header-waiting', title: 'Waiting', count: waiting.length });
      waiting.forEach((cyclist, index) => {
        data.push({
          type: 'waiting',
          id: `waiting-${cyclist.id}`,
          cyclist,
          isFirst: index === 0,
          isLast: index === waiting.length - 1,
        });
      });
    }

    // Divider
    if ((onCircuit.length > 0 || waiting.length > 0) && finished.length > 0) {
      data.push({ type: 'divider', id: 'divider-2' });
    }

    // Finished section
    if (finished.length > 0) {
      data.push({ type: 'header', id: 'header-finished', title: 'Finished', count: finished.length });
      finished.forEach(cyclist => {
        data.push({ type: 'finished', id: `finished-${cyclist.id}`, cyclist });
      });
    }

    // Empty state
    if (cyclists.length === 0) {
      data.push({ type: 'empty', id: 'empty-state' });
    }

    // Bottom padding
    data.push({ type: 'padding', id: 'bottom-padding' });

    return data;
  };

  const listData = buildListData();

  // Render list item
  const renderItem = ({ item }) => {
    switch (item.type) {
      case 'header':
        return (
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{item.title}</Text>
            <Text style={styles.sectionCount}>{item.count}</Text>
          </View>
        );
      case 'divider':
        return <View style={styles.divider} />;
      case 'oncircuit':
      case 'finished':
        return (
          <CyclistCell
            cyclist={item.cyclist}
            isManualMode={isManualMode}
          />
        );
      case 'waiting':
        return (
          <CyclistCell
            cyclist={item.cyclist}
            isManualMode={isManualMode}
            canReorder={true}
            onMoveUp={!item.isFirst ? () => handleMoveUp(item.cyclist.id) : null}
            onMoveDown={!item.isLast ? () => handleMoveDown(item.cyclist.id) : null}
          />
        );
      case 'empty':
        return (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>No cyclists added yet</Text>
            <Text style={styles.emptyStateSubtext}>Tap "+ Add" to get started</Text>
          </View>
        );
      case 'padding':
        return <View style={styles.bottomPadding} />;
      default:
        return null;
    }
  };

  return (
    <GestureHandlerRootView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f5f5f5" />

      {/* Header with Add button, Sort buttons, Reset, and Settings */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setShowAddModal(true)}
        >
          <Text style={styles.addButtonText}>+ Add</Text>
        </TouchableOpacity>

        <View style={styles.sortButtonsContainer}>
          <TouchableOpacity
            style={[styles.sortButton, sortBy === 'time' && styles.sortButtonActive]}
            onPress={() => setSortBy(sortBy === 'time' ? 'order' : 'time')}
          >
            <Text style={[styles.sortButtonText, sortBy === 'time' && styles.sortButtonTextActive]}>
              TIME
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.sortButton, sortBy === 'name' && styles.sortButtonActive]}
            onPress={() => setSortBy(sortBy === 'name' ? 'order' : 'name')}
          >
            <Text style={[styles.sortButtonText, sortBy === 'name' && styles.sortButtonTextActive]}>
              A-Z
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.resetButton}
          onPress={handleResetAll}
        >
          <Text style={styles.resetButtonText}>Reset</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.settingsButton, raceHasStarted && styles.settingsButtonDisabled]}
          onPress={handleSettingsPress}
        >
          <Text style={[styles.settingsButtonText, raceHasStarted && styles.settingsButtonTextDisabled]}>
            Settings
          </Text>
        </TouchableOpacity>
      </View>

      {/* Automatic mode countdown */}
      {!isManualMode && (
        <>
          {isTimeTrialActive ? (
            <CountdownTimer
              isActive={isTimeTrialActive && waitingCyclists.length > 0}
              interval={startInterval}
              onCountdownComplete={handleCountdownComplete}
            />
          ) : (
            <TouchableOpacity
              style={styles.startTimeTrialButton}
              onPress={handleStartTimeTrial}
              disabled={cyclists.length === 0}
            >
              <Text style={styles.startTimeTrialButtonText}>START TIME TRIAL</Text>
            </TouchableOpacity>
          )}

          {isTimeTrialActive && (
            <TouchableOpacity style={styles.stopButton} onPress={handleStopTimeTrial}>
              <Text style={styles.stopButtonText}>Stop</Text>
            </TouchableOpacity>
          )}
        </>
      )}

      {/* Main list - unified scrolling */}
      <FlatList
        data={listData}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        style={styles.listView}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={true}
      />

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>Riders on circuit: {ridersOnCircuit}</Text>

        {allFinished && cyclists.length > 0 && (
          <TouchableOpacity
            style={styles.resultsButton}
            onPress={() => setShowResultsModal(true)}
          >
            <Text style={styles.resultsButtonText}>View Results</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Modals */}
      <AddCyclistModal visible={showAddModal} onClose={() => setShowAddModal(false)} />
      <ResultsModal visible={showResultsModal} onClose={() => setShowResultsModal(false)} />
    </GestureHandlerRootView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 8,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  addButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
  },
  addButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 12,
  },
  sortButtonsContainer: {
    flexDirection: 'row',
    gap: 4,
  },
  sortButton: {
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
  },
  sortButtonActive: {
    backgroundColor: '#2196F3',
  },
  sortButtonText: {
    color: '#333',
    fontWeight: '600',
    fontSize: 12,
  },
  sortButtonTextActive: {
    color: '#fff',
  },
  resetButton: {
    backgroundColor: '#FF9800',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
  },
  resetButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 12,
  },
  settingsButton: {
    backgroundColor: '#2196F3',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
  },
  settingsButtonDisabled: {
    backgroundColor: '#ccc',
  },
  settingsButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 12,
  },
  settingsButtonTextDisabled: {
    color: '#fff',
  },
  startTimeTrialButton: {
    backgroundColor: '#1a237e',
    margin: 12,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  startTimeTrialButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  stopButton: {
    backgroundColor: '#f44336',
    marginHorizontal: 12,
    marginBottom: 8,
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  stopButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  listView: {
    flex: 1,
  },
  listContent: {
    flexGrow: 1,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#e8e8e8',
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    textTransform: 'uppercase',
  },
  sectionCount: {
    fontSize: 14,
    fontWeight: '600',
    color: '#999',
  },
  divider: {
    height: 2,
    backgroundColor: '#ddd',
    marginVertical: 4,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 80,
  },
  emptyStateText: {
    fontSize: 18,
    color: '#999',
    marginBottom: 8,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#bbb',
  },
  bottomPadding: {
    height: 20,
  },
  footer: {
    backgroundColor: '#fff',
    padding: 16,
    paddingBottom: 32,
    borderTopWidth: 1,
    borderTopColor: '#eee',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  footerText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  resultsButton: {
    backgroundColor: '#2196F3',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  resultsButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
});

export default MainScreen;
