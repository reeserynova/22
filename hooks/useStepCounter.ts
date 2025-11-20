
import { useState, useEffect } from 'react';
import { StepData } from '../types';
import { DUMMY_STEP_DATA } from '../constants';

const useStepCounter = () => {
  const [todaySteps, setTodaySteps] = useState(0);
  const [stepHistory, setStepHistory] = useState<StepData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate fetching step data
    const fetchStepData = () => {
      setLoading(true);
      setTimeout(() => {
        // Mock today's steps with a random value
        const randomSteps = Math.floor(Math.random() * 5000) + 7000;
        setTodaySteps(randomSteps);
        setStepHistory(DUMMY_STEP_DATA);
        setLoading(false);
      }, 500);
    };

    fetchStepData();
  }, []);

  return { todaySteps, stepHistory, loading };
};

export default useStepCounter;
