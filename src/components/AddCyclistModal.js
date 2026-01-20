/**
 * Modal for adding a new cyclist
 * Version 1.3 - Fixed modal visibility on reopen
 */

import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
} from 'react-native';
import { useApp } from '../context/AppContext';

const AddCyclistModal = ({ visible, onClose }) => {
  const { addCyclist, cyclists } = useApp();
  const [name, setName] = useState('');
  const [showDuplicateWarning, setShowDuplicateWarning] = useState(false);
  const [addedCount, setAddedCount] = useState(0);
  const inputRef = useRef(null);

  // Reset state when modal opens
  useEffect(() => {
    if (visible) {
      setName('');
      setShowDuplicateWarning(false);
      setAddedCount(0);
      // Focus input after modal is visible
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [visible]);

  // Check for duplicate name
  const checkDuplicate = (inputName) => {
    const trimmedName = inputName.trim().toLowerCase();
    return cyclists.some(c => c.name.toLowerCase() === trimmedName);
  };

  const handleNameChange = (text) => {
    setName(text);
    if (text.trim()) {
      setShowDuplicateWarning(checkDuplicate(text));
    } else {
      setShowDuplicateWarning(false);
    }
  };

  const handleAdd = () => {
    const trimmedName = name.trim();
    if (trimmedName) {
      if (checkDuplicate(trimmedName)) {
        Alert.alert(
          'Duplicate Name',
          `A cyclist named "${trimmedName}" already exists. Add anyway?`,
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Add Anyway',
              onPress: () => {
                addCyclist(trimmedName);
                setName('');
                setShowDuplicateWarning(false);
                setAddedCount(prev => prev + 1);
                inputRef.current?.focus();
              },
            },
          ]
        );
      } else {
        addCyclist(trimmedName);
        setName('');
        setShowDuplicateWarning(false);
        setAddedCount(prev => prev + 1);
        inputRef.current?.focus();
      }
    }
  };

  const handleDone = () => {
    Keyboard.dismiss();
    setName('');
    setShowDuplicateWarning(false);
    setAddedCount(0);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={handleDone}
      statusBarTranslucent={true}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <Pressable style={styles.overlay} onPress={handleDone}>
          <Pressable style={styles.container} onPress={(e) => e.stopPropagation()}>
              <Text style={styles.title}>Add Cyclist</Text>

              {addedCount > 0 && (
                <Text style={styles.addedText}>
                  {addedCount} cyclist{addedCount > 1 ? 's' : ''} added
                </Text>
              )}

              <TextInput
                ref={inputRef}
                style={[styles.input, showDuplicateWarning && styles.inputWarning]}
                placeholder="Enter cyclist name"
                placeholderTextColor="#999"
                value={name}
                onChangeText={handleNameChange}
                onSubmitEditing={handleAdd}
                returnKeyType="next"
                autoCapitalize="words"
                autoCorrect={false}
                blurOnSubmit={false}
              />

              {showDuplicateWarning && (
                <Text style={styles.warningText}>
                  Warning: This name already exists
                </Text>
              )}

              <View style={styles.buttonRow}>
                <TouchableOpacity
                  style={[styles.button, styles.doneButton]}
                  onPress={handleDone}
                >
                  <Text style={styles.doneButtonText}>Done</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.button, styles.addButton, !name.trim() && styles.disabledButton]}
                  onPress={handleAdd}
                  disabled={!name.trim()}
                >
                  <Text style={styles.addButtonText}>Add</Text>
                </TouchableOpacity>
              </View>
            </Pressable>
          </Pressable>
        </KeyboardAvoidingView>
      </Modal>
  );
};

const styles = StyleSheet.create({
  keyboardView: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  container: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    width: '100%',
    maxWidth: 400,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
    textAlign: 'center',
  },
  addedText: {
    fontSize: 16,
    color: '#4CAF50',
    textAlign: 'center',
    marginBottom: 12,
    fontWeight: '600',
  },
  input: {
    borderWidth: 2,
    borderColor: '#ddd',
    borderRadius: 10,
    padding: 16,
    fontSize: 20,
    marginBottom: 10,
    backgroundColor: '#fff',
  },
  inputWarning: {
    borderColor: '#FF9800',
  },
  warningText: {
    color: '#FF9800',
    fontSize: 14,
    marginBottom: 10,
    textAlign: 'center',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 8,
  },
  button: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 10,
    alignItems: 'center',
  },
  doneButton: {
    backgroundColor: '#e0e0e0',
  },
  addButton: {
    backgroundColor: '#4CAF50',
  },
  disabledButton: {
    backgroundColor: '#ccc',
  },
  doneButtonText: {
    color: '#333',
    fontSize: 18,
    fontWeight: '600',
  },
  addButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
});

export default AddCyclistModal;
