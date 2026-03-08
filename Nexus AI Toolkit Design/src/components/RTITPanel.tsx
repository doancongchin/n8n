import React, { useState } from 'react';
import { Mic, MicOff, Volume2, Sparkles, Settings, ChevronDown, AlertCircle, Loader2 } from 'lucide-react';

type ListeningState = 'idle' | 'listening' | 'processing' | 'error';

interface TranscriptSegment {
  id: string;
  text: string;
  translation: string;
  aiSuggestion: string;
  timestamp: Date;
}

export default function RTITPanel() {
  const [listeningState, setListeningState] = useState<ListeningState>('idle');
  const [selectedTopic, setSelectedTopic] = useState('React Development');
  const [audioLevel, setAudioLevel] = useState(0);
  const [transcripts, setTranscripts] = useState<TranscriptSegment[]>([]);
  const [currentTranscript, setCurrentTranscript] = useState('');
  const [currentTranslation, setCurrentTranslation] = useState('');

  const topics = [
    'React Development',
    'Cloud Architecture',
    'DevOps & CI/CD',
    'System Design',
    'Data Structures & Algorithms',
    'Backend Engineering',
  ];

  const handleToggleListening = () => {
    if (listeningState === 'idle') {
      setListeningState('listening');
      // Simulate audio level changes
      const interval = setInterval(() => {
        setAudioLevel(Math.random() * 100);
      }, 100);
      
      // Simulate transcription after 2 seconds
      setTimeout(() => {
        setCurrentTranscript('Can you explain the concept of React hooks and how they differ from class components?');
        setCurrentTranslation('Bạn có thể giải thích khái niệm React hooks và chúng khác với class components như thế nào?');
        
        setTimeout(() => {
          const newSegment: TranscriptSegment = {
            id: Date.now().toString(),
            text: 'Can you explain the concept of React hooks and how they differ from class components?',
            translation: 'Bạn có thể giải thích khái niệm React hooks và chúng khác với class components như thế nào?',
            aiSuggestion: 'React hooks are functions that let you use state and other React features in functional components. Unlike class components, hooks allow you to reuse stateful logic without changing component hierarchy. Key hooks include useState for state management and useEffect for side effects.',
            timestamp: new Date(),
          };
          setTranscripts(prev => [newSegment, ...prev]);
          setCurrentTranscript('');
          setCurrentTranslation('');
        }, 3000);
      }, 2000);
      
      return () => clearInterval(interval);
    } else {
      setListeningState('idle');
      setAudioLevel(0);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h2 className="text-slate-100 mb-1">Real-Time Interview Translation</h2>
          <p className="text-sm text-slate-400">Ultra-low latency technical interview assistant</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <select
              value={selectedTopic}
              onChange={(e) => setSelectedTopic(e.target.value)}
              className="appearance-none bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 pr-10 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {topics.map(topic => (
                <option key={topic} value={topic}>{topic}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          </div>
          
          <button className="p-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition-colors">
            <Settings className="w-5 h-5 text-slate-400" />
          </button>
        </div>
      </div>

      {/* Status Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className={`w-3 h-3 rounded-full ${
              listeningState === 'idle' ? 'bg-slate-600' :
              listeningState === 'listening' ? 'bg-green-500 animate-pulse' :
              listeningState === 'processing' ? 'bg-yellow-500 animate-pulse' :
              'bg-red-500 animate-pulse'
            }`} />
            <div>
              <p className="text-sm text-slate-300">
                {listeningState === 'idle' ? 'Ready to start' :
                 listeningState === 'listening' ? 'Listening...' :
                 listeningState === 'processing' ? 'Processing...' :
                 'Connection error'}
              </p>
              <p className="text-xs text-slate-500">Latency: ~{listeningState === 'listening' ? '340' : '0'}ms</p>
            </div>
          </div>
          
          {listeningState === 'listening' && (
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <Volume2 className="w-4 h-4 text-slate-400 flex-shrink-0" />
              <div className="flex-1 sm:w-32 h-2 bg-slate-800 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-100"
                  style={{ width: `${audioLevel}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Main Translation Panel */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Live Transcription & Translation */}
        <div className="lg:col-span-2 space-y-4">
          {/* Current Live Display */}
          <div className="bg-gradient-to-br from-slate-900 to-slate-800 border-2 border-slate-700 rounded-xl p-6 min-h-[300px] lg:min-h-[400px]">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm text-slate-400">Live Translation</h3>
              {listeningState === 'listening' && (
                <div className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 text-blue-400 animate-spin" />
                  <span className="text-xs text-blue-400">Processing...</span>
                </div>
              )}
            </div>
            
            {currentTranscript || currentTranslation ? (
              <div className="space-y-6">
                {/* English Transcription */}
                <div className="pb-4 border-b border-slate-700">
                  <p className="text-xs text-slate-500 mb-2">ENGLISH (Original)</p>
                  <p className="text-sm text-slate-300 leading-relaxed">{currentTranscript}</p>
                </div>
                
                {/* Translated Text - Highest Priority */}
                <div>
                  <p className="text-xs text-slate-500 mb-3">VIETNAMESE (Translation)</p>
                  <p className="text-xl text-slate-100 leading-relaxed">{currentTranslation}</p>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-64 text-center">
                <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mb-4">
                  <Mic className="w-8 h-8 text-slate-600" />
                </div>
                <p className="text-slate-400 mb-2">Click "Start Listening" to begin</p>
                <p className="text-xs text-slate-600">Real-time transcription and translation will appear here</p>
              </div>
            )}
          </div>

          {/* History */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
            <h3 className="text-sm text-slate-400 mb-4">Conversation History</h3>
            
            {transcripts.length === 0 ? (
              <p className="text-xs text-slate-600 text-center py-8">No conversation history yet</p>
            ) : (
              <div className="space-y-4 max-h-64 overflow-y-auto">
                {transcripts.map((segment) => (
                  <div key={segment.id} className="bg-slate-800/50 rounded-lg p-4 space-y-2">
                    <p className="text-xs text-slate-500">
                      {segment.timestamp.toLocaleTimeString()}
                    </p>
                    <p className="text-xs text-slate-400">{segment.text}</p>
                    <p className="text-sm text-slate-200">{segment.translation}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* AI Suggestions Panel */}
        <div className="space-y-4">
          {/* Control Panel */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
            <button
              onClick={handleToggleListening}
              className={`w-full py-4 px-6 rounded-xl transition-all flex items-center justify-center gap-3 ${
                listeningState === 'listening'
                  ? 'bg-red-600 hover:bg-red-700 text-white shadow-lg shadow-red-500/20'
                  : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg shadow-blue-500/20'
              }`}
            >
              {listeningState === 'listening' ? (
                <>
                  <MicOff className="w-6 h-6" />
                  <span>Stop Listening</span>
                </>
              ) : (
                <>
                  <Mic className="w-6 h-6" />
                  <span>Start Listening</span>
                </>
              )}
            </button>
            
            <div className="mt-4 pt-4 border-t border-slate-800">
              <p className="text-xs text-slate-500 mb-2">Microphone Access</p>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full" />
                <span className="text-xs text-slate-400">Granted</span>
              </div>
            </div>
          </div>

          {/* AI Suggestion */}
          <div className="bg-gradient-to-br from-purple-900/30 to-blue-900/30 border-2 border-purple-700/50 rounded-xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="w-5 h-5 text-purple-400" />
              <h3 className="text-sm text-purple-300">AI Suggested Response</h3>
            </div>
            
            {transcripts.length > 0 ? (
              <div className="space-y-4">
                <p className="text-sm text-slate-300 leading-relaxed">
                  {transcripts[0].aiSuggestion}
                </p>
                
                <div className="flex gap-2">
                  <button className="flex-1 px-3 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg text-xs text-white transition-colors">
                    Copy Response
                  </button>
                  <button className="flex-1 px-3 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-xs text-slate-300 transition-colors">
                    Regenerate
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-xs text-purple-400/50">
                AI-generated response suggestions will appear here based on the interviewer's questions.
              </p>
            )}
          </div>

          {/* Performance Stats */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
            <h3 className="text-sm text-slate-400 mb-4">Performance Metrics</h3>
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-500">Transcription Accuracy</span>
                  <span className="text-green-400">98.5%</span>
                </div>
                <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-green-500 w-[98.5%]" />
                </div>
              </div>
              
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-500">Translation Speed</span>
                  <span className="text-blue-400">340ms</span>
                </div>
                <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-500 w-[85%]" />
                </div>
              </div>
              
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-500">Network Stability</span>
                  <span className="text-purple-400">Excellent</span>
                </div>
                <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-purple-500 w-[95%]" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Error State (conditional) */}
      {listeningState === 'error' && (
        <div className="bg-red-900/20 border border-red-700 rounded-xl p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm text-red-300 mb-1">Connection Error</p>
              <p className="text-xs text-red-400/80">Unable to connect to translation service. Please check your internet connection and try again.</p>
              <button className="mt-3 px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg text-xs text-white transition-colors">
                Retry Connection
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
