import { useCallback, useRef } from "react";

interface UseSpeechSynthesisOptions {
  onStart?: () => void;
  onEnd?: () => void;
}

export function useSpeechSynthesis({
  onStart,
  onEnd,
}: UseSpeechSynthesisOptions = {}) {
  const onStartRef = useRef(onStart);
  const onEndRef = useRef(onEnd);
  onStartRef.current = onStart;
  onEndRef.current = onEnd;

  const speak = useCallback((text: string) => {
    if (!("speechSynthesis" in window)) return;
    onStartRef.current?.();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.onend = () => {
      onEndRef.current?.();
    };
    window.speechSynthesis.speak(utterance);
  }, []);

  const cancel = useCallback(() => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  return { speak, cancel };
}
