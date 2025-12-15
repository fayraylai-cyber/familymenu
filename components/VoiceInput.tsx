import React, { useState, useEffect } from 'react';
import { Mic, MicOff, Loader2 } from 'lucide-react';

interface VoiceInputProps {
  onResult: (text: string) => void;
  className?: string;
  size?: number;
}

export const VoiceInput: React.FC<VoiceInputProps> = ({ onResult, className = '', size = 18 }) => {
  const [isListening, setIsListening] = useState(false);
  const [isSupported, setIsSupported] = useState(true);

  useEffect(() => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      setIsSupported(false);
    }
  }, []);

  const handleListen = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isSupported) {
      alert('您的浏览器暂不支持语音输入，请尝试使用 Chrome 或 Edge 浏览器。');
      return;
    }

    if (isListening) {
      // Stop logic is handled by the 'end' event usually, but we can force stop if needed
      return; 
    }

    try {
      // @ts-ignore
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      
      recognition.lang = 'zh-CN';
      recognition.continuous = false;
      recognition.interimResults = false;

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        // Strip trailing punctuation sometimes added by recognition if needed
        const cleanText = transcript.replace(/[。，]$/, '');
        onResult(cleanText);
      };

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error', event.error);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.start();
    } catch (error) {
      console.error(error);
      setIsListening(false);
    }
  };

  if (!isSupported) return null;

  return (
    <button
      type="button"
      onClick={handleListen}
      className={`p-2 rounded-full transition-all flex items-center justify-center ${
        isListening 
          ? 'bg-red-100 text-red-600 animate-pulse ring-2 ring-red-200' 
          : 'text-gray-400 hover:text-primary hover:bg-gray-100'
      } ${className}`}
      title="语音输入"
    >
      {isListening ? <MicOff size={size} /> : <Mic size={size} />}
    </button>
  );
};
