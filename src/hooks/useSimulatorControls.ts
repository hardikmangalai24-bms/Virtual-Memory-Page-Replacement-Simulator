import { useCallback, useEffect, useRef, useState } from 'react';
import type { SimResult, SimStep } from '../types';


interface UseSimulatorOptions {
  autoPlaySpeed?: number; // ms between steps, default 700
}

interface SimulatorControls {
  result: SimResult | null;
  currentStep: number;
  isPlaying: boolean;
  isFinished: boolean;
  currentEntry: SimStep | null;
  run: (result: SimResult) => void;
  nextStep: () => void;
  play: () => void;
  pause: () => void;
  reset: () => void;
}

export function useSimulatorControls({
  autoPlaySpeed = 700,
}: UseSimulatorOptions = {}): SimulatorControls {
  const [result, setResult] = useState<SimResult | null>(null);
  const [currentStep, setCurrentStep] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const totalSteps = result?.log.length ?? 0;
  const isFinished = currentStep >= totalSteps - 1;
  const currentEntry = result && currentStep >= 0 ? result.log[currentStep] : null;

  const clearTimer = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const run = useCallback((newResult: SimResult) => {
    clearTimer();
    setResult(newResult);
    setCurrentStep(-1);
    setIsPlaying(false);
  }, [clearTimer]);

  const nextStep = useCallback(() => {
    setCurrentStep((s) => {
      const next = s + 1;
      if (result && next >= result.log.length) {
        clearTimer();
        setIsPlaying(false);
        return s;
      }
      return next;
    });
  }, [result, clearTimer]);

  const play = useCallback(() => {
    if (!result || isFinished) return;
    setIsPlaying(true);
    intervalRef.current = setInterval(() => {
      setCurrentStep((s) => {
        const next = s + 1;
        if (result && next >= result.log.length) {
          clearTimer();
          setIsPlaying(false);
          return s;
        }
        return next;
      });
    }, autoPlaySpeed);
  }, [result, isFinished, autoPlaySpeed, clearTimer]);

  const pause = useCallback(() => {
    clearTimer();
    setIsPlaying(false);
  }, [clearTimer]);

  const reset = useCallback(() => {
    clearTimer();
    setResult(null);
    setCurrentStep(-1);
    setIsPlaying(false);
  }, [clearTimer]);

  // Cleanup on unmount
  useEffect(() => () => clearTimer(), [clearTimer]);

  return { result, currentStep, isPlaying, isFinished, currentEntry, run, nextStep, play, pause, reset };
}
