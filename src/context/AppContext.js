/**
 * Global state management for the Time Trial app
 */

import React, { createContext, useContext, useReducer, useCallback } from 'react';
import { DEFAULT_START_INTERVAL } from '../utils/timer';

// Initial state
const initialState = {
  // Configuration
  isManualMode: true, // true = Manual, false = Automatic
  startInterval: DEFAULT_START_INTERVAL, // milliseconds

  // Cyclists data
  cyclists: [], // Array of { id, name, startTime, finalTime, isStarted, isFinished }

  // Time trial state
  isTimeTrialActive: false,
  timeTrialStartDate: null,

  // Sort preference
  sortBy: 'order', // 'order' (drag order), 'name' (alphabetical), 'time' (start time)
};

// Action types
const ACTIONS = {
  SET_MODE: 'SET_MODE',
  SET_START_INTERVAL: 'SET_START_INTERVAL',
  ADD_CYCLIST: 'ADD_CYCLIST',
  REMOVE_CYCLIST: 'REMOVE_CYCLIST',
  REORDER_CYCLISTS: 'REORDER_CYCLISTS',
  START_CYCLIST: 'START_CYCLIST',
  FINISH_CYCLIST: 'FINISH_CYCLIST',
  START_TIME_TRIAL: 'START_TIME_TRIAL',
  STOP_TIME_TRIAL: 'STOP_TIME_TRIAL',
  CLEAR_TIMES: 'CLEAR_TIMES',
  CLEAR_ALL: 'CLEAR_ALL',
  SET_SORT_BY: 'SET_SORT_BY',
  UPDATE_CYCLIST_ORDER: 'UPDATE_CYCLIST_ORDER',
};

// Generate unique ID
const generateId = () => `cyclist_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

// Reducer function
const appReducer = (state, action) => {
  switch (action.type) {
    case ACTIONS.SET_MODE:
      return {
        ...state,
        isManualMode: action.payload,
      };

    case ACTIONS.SET_START_INTERVAL:
      return {
        ...state,
        startInterval: action.payload,
      };

    case ACTIONS.ADD_CYCLIST:
      return {
        ...state,
        cyclists: [
          ...state.cyclists,
          {
            id: generateId(),
            name: action.payload,
            startTime: null,
            finalTime: null,
            isStarted: false,
            isFinished: false,
            order: state.cyclists.length,
          },
        ],
      };

    case ACTIONS.REMOVE_CYCLIST:
      return {
        ...state,
        cyclists: state.cyclists.filter(c => c.id !== action.payload),
      };

    case ACTIONS.REORDER_CYCLISTS:
      return {
        ...state,
        cyclists: action.payload,
      };

    case ACTIONS.START_CYCLIST: {
      const { id, startTime } = action.payload;
      return {
        ...state,
        cyclists: state.cyclists.map(c =>
          c.id === id
            ? { ...c, startTime, isStarted: true }
            : c
        ),
      };
    }

    case ACTIONS.FINISH_CYCLIST: {
      const { id, finalTime } = action.payload;
      return {
        ...state,
        cyclists: state.cyclists.map(c =>
          c.id === id
            ? { ...c, finalTime, isFinished: true }
            : c
        ),
      };
    }

    case ACTIONS.START_TIME_TRIAL:
      return {
        ...state,
        isTimeTrialActive: true,
        timeTrialStartDate: new Date(),
      };

    case ACTIONS.STOP_TIME_TRIAL:
      return {
        ...state,
        isTimeTrialActive: false,
      };

    case ACTIONS.CLEAR_TIMES:
      return {
        ...state,
        cyclists: state.cyclists.map(c => ({
          ...c,
          startTime: null,
          finalTime: null,
          isStarted: false,
          isFinished: false,
        })),
        isTimeTrialActive: false,
        timeTrialStartDate: null,
      };

    case ACTIONS.CLEAR_ALL:
      return {
        ...state,
        cyclists: [],
        isTimeTrialActive: false,
        timeTrialStartDate: null,
      };

    case ACTIONS.SET_SORT_BY:
      return {
        ...state,
        sortBy: action.payload,
      };

    case ACTIONS.UPDATE_CYCLIST_ORDER:
      return {
        ...state,
        cyclists: action.payload.map((c, index) => ({ ...c, order: index })),
      };

    default:
      return state;
  }
};

// Create context
const AppContext = createContext(null);

// Provider component
export const AppProvider = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Action creators
  const setMode = useCallback((isManual) => {
    dispatch({ type: ACTIONS.SET_MODE, payload: isManual });
  }, []);

  const setStartInterval = useCallback((interval) => {
    dispatch({ type: ACTIONS.SET_START_INTERVAL, payload: interval });
  }, []);

  const addCyclist = useCallback((name) => {
    dispatch({ type: ACTIONS.ADD_CYCLIST, payload: name });
  }, []);

  const removeCyclist = useCallback((id) => {
    dispatch({ type: ACTIONS.REMOVE_CYCLIST, payload: id });
  }, []);

  const reorderCyclists = useCallback((newOrder) => {
    dispatch({ type: ACTIONS.REORDER_CYCLISTS, payload: newOrder });
  }, []);

  const startCyclist = useCallback((id, startTime) => {
    dispatch({ type: ACTIONS.START_CYCLIST, payload: { id, startTime } });
  }, []);

  const finishCyclist = useCallback((id, finalTime) => {
    dispatch({ type: ACTIONS.FINISH_CYCLIST, payload: { id, finalTime } });
  }, []);

  const startTimeTrial = useCallback(() => {
    dispatch({ type: ACTIONS.START_TIME_TRIAL });
  }, []);

  const stopTimeTrial = useCallback(() => {
    dispatch({ type: ACTIONS.STOP_TIME_TRIAL });
  }, []);

  const clearTimes = useCallback(() => {
    dispatch({ type: ACTIONS.CLEAR_TIMES });
  }, []);

  const clearAll = useCallback(() => {
    dispatch({ type: ACTIONS.CLEAR_ALL });
  }, []);

  const setSortBy = useCallback((sortType) => {
    dispatch({ type: ACTIONS.SET_SORT_BY, payload: sortType });
  }, []);

  const updateCyclistOrder = useCallback((newOrder) => {
    dispatch({ type: ACTIONS.UPDATE_CYCLIST_ORDER, payload: newOrder });
  }, []);

  // Computed values
  const startedCyclists = state.cyclists.filter(c => c.isStarted && !c.isFinished);
  const waitingCyclists = state.cyclists.filter(c => !c.isStarted);
  const finishedCyclists = state.cyclists.filter(c => c.isFinished);
  const allFinished = state.cyclists.length > 0 &&
    state.cyclists.every(c => c.isFinished);
  const ridersOnCircuit = startedCyclists.length;

  const value = {
    // State
    ...state,

    // Computed
    startedCyclists,
    waitingCyclists,
    finishedCyclists,
    allFinished,
    ridersOnCircuit,

    // Actions
    setMode,
    setStartInterval,
    addCyclist,
    removeCyclist,
    reorderCyclists,
    startCyclist,
    finishCyclist,
    startTimeTrial,
    stopTimeTrial,
    clearTimes,
    clearAll,
    setSortBy,
    updateCyclistOrder,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

// Custom hook for using context
export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

export default AppContext;
