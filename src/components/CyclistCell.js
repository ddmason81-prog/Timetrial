/**
 * Individual cyclist cell component
 * Displays name, timer, and action buttons
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Pressable,
} from 'react-native';
import { formatTime, getTimestamp, getElapsedTime, TIMER_INTERVAL } from '../utils/timer';
import { useApp } from '../context/AppContext';

const CyclistCell = ({
  cyclist,
  isManualMode,
  isDragging,
  onDragStart,
  drag,
  isActive,
  canReorder,
  onMoveUp,
  onMoveDown,
}) => {
  const {
    startCyclist,
    finishCyclist,
    removeCyclist,
  } = useApp();

  const [displayTime, setDisplayTime] = useState(0);
  const [showDelete, setShowDelete] = useState(false);
  const [dragEnabled, setDragEnabled] = useState(false);
  const timerRef = useRef(null);

  // Update timer display
  useEffect(() => {
    if (cyclist.isStarted && !cyclist.isFinished) {
      // Running timer
      timerRef.current = setInterval(() => {
        const elapsed = getElapsedTime(cyclist.startTime);
        setDisplayTime(elapsed);
      }, TIMER_INTERVAL);
    } else if (cyclist.isFinished && cyclist.finalTime !== null) {
      // Show final time
      setDisplayTime(cyclist.finalTime);
    } else {
      // Not started
      setDisplayTime(0);
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [cyclist.isStarted, cyclist.isFinished, cyclist.startTime, cyclist.finalTime]);

  // Handle start button press
  const handleStart = () => {
    if (!cyclist.isStarted) {
      const startTime = getTimestamp();
      startCyclist(cyclist.id, startTime);
    }
  };

  // Handle finish button press
  const handleFinish = () => {
    if (cyclist.isStarted && !cyclist.isFinished) {
      const finishTime = getTimestamp();
      const finalTime = getElapsedTime(cyclist.startTime, finishTime);
      finishCyclist(cyclist.id, finalTime);
    }
  };

  // Handle long press for drag mode
  const handleLongPress = () => {
    setShowDelete(true);
    setDragEnabled(true);
    if (onDragStart) {
      onDragStart();
    }
    // Start drag if drag function is available
    if (drag) {
      drag();
    }
  };

  // Handle tap on cell - restore if delete is showing
  const handlePress = () => {
    if (showDelete) {
      setShowDelete(false);
      setDragEnabled(false);
    }
  };

  // Handle delete button press
  const handleDelete = () => {
    Alert.alert(
      'Delete Cyclist',
      `Are you sure you want to remove ${cyclist.name}?`,
      [
        { text: 'Cancel', style: 'cancel', onPress: () => setShowDelete(false) },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => removeCyclist(cyclist.id),
        },
      ]
    );
  };

  // Reset delete state when drag ends
  useEffect(() => {
    if (!isActive && !isDragging) {
      setDragEnabled(false);
      setShowDelete(false);
    }
  }, [isActive, isDragging]);

  const getStatusStyle = () => {
    if (cyclist.isFinished) return styles.finished;
    if (cyclist.isStarted) return styles.started;
    return styles.waiting;
  };

  return (
    <Pressable
      onLongPress={handleLongPress}
      onPress={handlePress}
      delayLongPress={1000}
      style={[
        styles.container,
        getStatusStyle(),
        isActive && styles.dragging,
      ]}
    >
      {/* Left side - Name and Timer */}
      <View style={styles.leftSection}>
        <Text style={styles.name} numberOfLines={1}>
          {cyclist.name}
        </Text>
        <Text style={styles.timer}>{formatTime(displayTime)}</Text>
      </View>

      {/* Reorder buttons for waiting cyclists */}
      {canReorder && !showDelete && (
        <View style={styles.reorderSection}>
          <TouchableOpacity
            style={[styles.reorderButton, !onMoveUp && styles.reorderButtonDisabled]}
            onPress={onMoveUp}
            disabled={!onMoveUp}
          >
            <Text style={[styles.reorderButtonText, !onMoveUp && styles.reorderButtonTextDisabled]}>▲</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.reorderButton, !onMoveDown && styles.reorderButtonDisabled]}
            onPress={onMoveDown}
            disabled={!onMoveDown}
          >
            <Text style={[styles.reorderButtonText, !onMoveDown && styles.reorderButtonTextDisabled]}>▼</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Right side - Buttons */}
      <View style={styles.rightSection}>
        {showDelete ? (
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={handleDelete}
          >
            <Text style={styles.deleteButtonText}>DELETE</Text>
          </TouchableOpacity>
        ) : (
          <>
            {isManualMode && !cyclist.isStarted && (
              <TouchableOpacity
                style={styles.startButton}
                onPress={handleStart}
              >
                <Text style={styles.buttonText}>START</Text>
              </TouchableOpacity>
            )}

            {cyclist.isStarted && !cyclist.isFinished && (
              <TouchableOpacity
                style={[
                  styles.finishButton,
                  !isManualMode && styles.finishButtonWide,
                ]}
                onPress={handleFinish}
              >
                <Text style={styles.buttonText}>FINISH</Text>
              </TouchableOpacity>
            )}

            {/* Removed DONE badge - finished cyclists just show their time */}
          </>
        )}
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 8,
    marginHorizontal: 12,
    marginVertical: 4,
    padding: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  waiting: {
    borderLeftWidth: 4,
    borderLeftColor: '#ddd',
  },
  started: {
    borderLeftWidth: 4,
    borderLeftColor: '#4CAF50',
    backgroundColor: '#f8fff8',
  },
  finished: {
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3',
    backgroundColor: '#f5f9ff',
  },
  dragging: {
    elevation: 8,
    shadowOpacity: 0.4,
    backgroundColor: '#fffde7',
  },
  leftSection: {
    flex: 1,
    justifyContent: 'center',
  },
  reorderSection: {
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
    gap: 2,
  },
  reorderButton: {
    backgroundColor: '#e0e0e0',
    width: 32,
    height: 24,
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  reorderButtonDisabled: {
    backgroundColor: '#f5f5f5',
  },
  reorderButtonText: {
    fontSize: 14,
    color: '#333',
    fontWeight: 'bold',
  },
  reorderButtonTextDisabled: {
    color: '#ccc',
  },
  rightSection: {
    flexShrink: 0,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: 8,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  timer: {
    fontSize: 20,
    fontFamily: 'monospace',
    color: '#666',
  },
  startButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 6,
  },
  finishButton: {
    backgroundColor: '#f44336',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 6,
  },
  finishButtonWide: {
    paddingHorizontal: 24,
  },
  deleteButton: {
    backgroundColor: '#ff5722',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 6,
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  deleteButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
});

export default CyclistCell;
