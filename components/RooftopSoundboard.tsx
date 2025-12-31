import React, { useState, useEffect, useRef, useCallback } from 'react';
import { audioEngine } from '../services/AudioEngine';
import { SoundboardState, AudioChannelState } from '../types';

export const RooftopSoundboard: React.FC = () => {
  const [started, setStarted] = useState(false);
  const [state, setState] = useState<SoundboardState>({
    masterVolume: 0.8,
    fogDensity: 0,
    isRaidMode: false,
    isPlaying: false,
    channels: {
      dj: { id: 'dj', name: 'DJ Polash (Gulshan-1)', volume: 0.7, isMuted: false, isPlaying: true },
      fannush: { id: 'fannush', name: 'Fannush (Gas Burner)', volume: 0.5, isMuted: false, isPlaying: true },
      police: { id: 'police', name: 'DMP Patrol', volume: 0, isMuted: true, isPlaying: true },
      track1: { id: 'track1', name: 'DJ Baharul x Forhad', volume: 0.6, isMuted: false, isPlaying: true },
      track2: { id: 'track2', name: 'Tomar Didhay Bachi', volume: 0.6, isMuted: false, isPlaying: true },
    },

  });

  const [potkaStatus, setPotkaStatus] = useState<'idle' | 'bang' | 'fizz'>('idle');

  // Initialize audio on first user interaction
  const handleStart = async () => {
    audioEngine.init();

    // Load external samples
    await audioEngine.loadSample('track1', '/track1.mp3');
    await audioEngine.loadSample('track2', '/track2.mp3');

    audioEngine.startLoop('dj');
    audioEngine.startLoop('fannush');
    audioEngine.startLoop('police');
    audioEngine.startLoop('track1');
    audioEngine.startLoop('track2');

    // Apply initial volumes
    audioEngine.setChannelVolume('dj', 0.7);
    audioEngine.setChannelVolume('fannush', 0.5);
    audioEngine.setChannelVolume('police', 0); // Start silent
    audioEngine.setChannelVolume('track1', 0.6);
    audioEngine.setChannelVolume('track2', 0.6);

    setStarted(true);
  };


  // Sync state with audio engine
  useEffect(() => {
    if (!started) return;

    if (state.isRaidMode) {
      // RAID MODE LOGIC
      audioEngine.setChannelVolume('dj', 0);
      audioEngine.setChannelVolume('fannush', 0);
      audioEngine.setChannelVolume('track1', 0);
      audioEngine.setChannelVolume('track2', 0);
      audioEngine.setChannelVolume('police', 1.0);
    } else {
      // NORMAL MODE
      const { dj, fannush, police, track1, track2 } = state.channels;
      audioEngine.setChannelVolume('dj', dj.isMuted ? 0 : dj.volume);
      audioEngine.setChannelVolume('fannush', fannush.isMuted ? 0 : fannush.volume);
      audioEngine.setChannelVolume('police', police.isMuted ? 0 : police.volume);
      audioEngine.setChannelVolume('track1', track1.isMuted ? 0 : track1.volume);
      audioEngine.setChannelVolume('track2', track2.isMuted ? 0 : track2.volume);
    }


    audioEngine.setFogDensity(state.fogDensity);

  }, [state, started]);

  const toggleMute = (channelId: 'dj' | 'fannush' | 'police' | 'track1' | 'track2') => {
    setState(prev => ({
      ...prev,
      channels: {
        ...prev.channels,
        [channelId]: {
          ...prev.channels[channelId],
          isMuted: !prev.channels[channelId].isMuted
        }
      }
    }));
  };

  const setVolume = (channelId: 'dj' | 'fannush' | 'police' | 'track1' | 'track2', val: number) => {
    setState(prev => ({
      ...prev,
      channels: {
        ...prev.channels,
        [channelId]: {
          ...prev.channels[channelId],
          volume: val,
          isMuted: false // Unmute on slide
        }
      }
    }));
  };

  const triggerFirework = (type: 'chocolate' | 'rocket' | 'aerial') => {
    if (state.isRaidMode) return;

    const result = audioEngine.triggerFirework(type);

    // Visual feedback
    if (result === 'fizz') {
      setPotkaStatus('fizz');
    } else {
      setPotkaStatus('bang');
    }
    setTimeout(() => setPotkaStatus('idle'), 500);
  };


  const toggleRaidMode = () => {
    setState(prev => ({
      ...prev,
      isRaidMode: !prev.isRaidMode
    }));
  };

  const handleFogChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setState(prev => ({ ...prev, fogDensity: Number(e.target.value) }));
  };

  if (!started) {
    return (
      <div className="flex h-screen items-center justify-center bg-stone-900 bg-[url('/party.jpg')] bg-cover bg-center">

        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
        <div className="z-10 text-center p-8 border-4 border-amber-500/50 bg-black/80 rounded-lg shadow-2xl max-w-lg">
          <h1 className="text-4xl font-bold text-amber-500 mb-2 font-['Special_Elite']">Chat-e-Chill</h1>
          <h2 className="text-xl text-amber-200 mb-6 font-['Tiro_Bangla']">Virtual Dhaka Rooftop Simulator</h2>
          <p className="text-stone-400 mb-8 font-mono text-sm">
            Warning: Contains loud noises, EDM from blown-out speakers, and Aunty shouting.
            <br />Headphones recommended for maximum nostalgia.
          </p>
          <button
            onClick={handleStart}
            className="px-8 py-4 bg-amber-600 hover:bg-amber-500 text-white font-bold rounded-sm text-xl uppercase tracking-widest shadow-[0_0_20px_rgba(245,158,11,0.5)] transition-all transform hover:scale-105"
          >
            Enter Rooftop
          </button>
        </div>
      </div>
    );
  }

  const containerClass = state.isRaidMode
    ? "min-h-screen bg-black transition-colors duration-200 flex flex-col items-center justify-center relative overflow-hidden"
    : "min-h-screen bg-[url('/party.jpg')] bg-cover bg-center transition-colors duration-1000 flex flex-col items-center p-4 md:p-8 scanlines";


  return (
    <div className={containerClass}>

      {/* BACKGROUND OVERLAY FOR LEGIBILITY */}
      {!state.isRaidMode && <div className="absolute inset-0 bg-black/40 pointer-events-none z-0" />}

      {/* RAID MODE OVERLAY */}

      {state.isRaidMode && (
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center z-0">
          <div className="w-full h-full bg-red-900/10 animate-pulse absolute" />
          <div className="text-[20vw] font-bold text-red-600/20 rotate-[-15deg] select-none">RAID</div>
        </div>
      )}

      {/* HEADER */}
      <header className="w-full max-w-4xl flex justify-between items-end mb-8 border-b-2 border-stone-600 pb-4 z-10">
        <div>
          <h1 className={`text-3xl md:text-5xl font-['Special_Elite'] ${state.isRaidMode ? 'text-red-600 flicker' : 'text-amber-500 drop-shadow-[0_0_10px_rgba(245,158,11,0.5)]'}`}>
            {state.isRaidMode ? 'POLICE RAID' : 'Chat-e-Chill'}
          </h1>
          <p className="text-stone-400 font-mono text-xs md:text-sm mt-1">
            LOCATION: DHANMONDI 10/A • TIME: 11:59 PM
          </p>
        </div>
        <div className="text-right">
          <button
            onClick={toggleRaidMode}
            className={`px-4 py-2 font-bold uppercase tracking-wider border-2 ${state.isRaidMode
              ? 'bg-red-600 text-black border-red-600 animate-pulse'
              : 'bg-transparent text-red-500 border-red-900 hover:bg-red-900/20'
              } rounded-sm transition-all shadow-lg`}
          >
            {state.isRaidMode ? 'ESCAPE RAID' : '🚨 RAID MODE'}
          </button>
        </div>
      </header>

      {/* MAIN MIXER */}
      <main className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-12 gap-6 z-10">

        {/* LEFT COLUMN: FOG & MASTER */}
        <div className="md:col-span-3 bg-stone-800/80 border border-stone-600 p-4 rounded-sm shadow-xl backdrop-blur-md">
          <h3 className="text-stone-400 font-mono uppercase text-xs mb-6 tracking-widest text-center border-b border-stone-700 pb-2">Atmosphere</h3>

          <div className="flex flex-col h-64 items-center justify-center space-y-4">
            <div className="relative h-full w-12 bg-stone-900 rounded-full border border-stone-700 shadow-inner group">
              <div
                className="absolute bottom-0 w-full bg-stone-600/50 rounded-b-full transition-all duration-300 pointer-events-none"
                style={{ height: `${state.fogDensity}%` }}
              />
              <input
                type="range"
                min="0"
                max="100"
                value={state.fogDensity}
                onChange={handleFogChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                style={{ writingMode: 'bt-lr', WebkitAppearance: 'slider-vertical' } as any}
              />
              {/* Custom Thumb Visual */}
              <div
                className="absolute left-1/2 -translate-x-1/2 w-10 h-6 bg-stone-300 rounded-sm shadow-md border-y-2 border-stone-400 pointer-events-none transition-all duration-75"
                style={{ bottom: `calc(${state.fogDensity}% - 12px)` }}
              >
                <div className="w-full h-[1px] bg-stone-400 mt-[2px]" />
                <div className="w-full h-[1px] bg-stone-400 mt-[2px]" />
                <div className="w-full h-[1px] bg-stone-400 mt-[2px]" />
              </div>
            </div>
            <label className="text-amber-200/80 font-bold text-sm tracking-widest rotate-180 md:rotate-0 mt-2">FOG DENSITY</label>
          </div>
        </div>

        {/* CENTER COLUMN: CHANNELS */}
        <div className="md:col-span-6 space-y-4">

          {/* Channel Strip Component */}
          {Object.values(state.channels).map((channel: AudioChannelState) => (
            <div key={channel.id} className={`relative bg-stone-800/90 border ${channel.isPlaying && !channel.isMuted ? 'border-amber-900/50' : 'border-stone-700'} p-4 rounded-sm shadow-lg transition-all`}>
              {channel.isMuted && <div className="absolute inset-0 bg-black/40 z-10 pointer-events-none" />}

              <div className="flex justify-between items-center mb-2">
                <span className={`font-['Tiro_Bangla'] font-bold ${state.isRaidMode && channel.id === 'police' ? 'text-red-500 animate-pulse' : 'text-amber-100'}`}>
                  {channel.name}
                </span>
                <div className={`h-2 w-2 rounded-full ${!channel.isMuted && channel.volume > 0 ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.8)]' : 'bg-red-900'}`} />
              </div>

              <div className="flex items-center space-x-4">
                <button
                  onClick={() => toggleMute(channel.id as any)}
                  className={`w-12 h-12 flex items-center justify-center rounded-full border-2 transition-all ${channel.isMuted
                    ? 'bg-stone-700 border-stone-600 text-stone-500'
                    : 'bg-amber-900/40 border-amber-600 text-amber-500 shadow-[inset_0_0_10px_rgba(245,158,11,0.2)]'
                    }`}
                >
                  {channel.isMuted ? 'OFF' : 'ON'}
                </button>

                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  disabled={state.isRaidMode && channel.id !== 'police'}
                  value={channel.volume}
                  onChange={(e) => setVolume(channel.id as any, parseFloat(e.target.value))}
                  className="w-full h-2 bg-stone-900 rounded-lg appearance-none cursor-pointer accent-amber-500 disabled:opacity-30"
                />
              </div>
            </div>
          ))}

          {/* THE AUNTY INDICATOR */}
          <div className="mt-6 p-4 border border-dashed border-stone-600 rounded-sm bg-stone-900/50 text-center">
            <span className="text-stone-500 text-xs font-mono uppercase">Channel 4: The Aunty</span>
            <div className="text-amber-700/50 text-sm mt-1 italic">
              "Randomly shouting at unpredictable intervals..."
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: POTKA (ACTIONS) */}
        <div className="md:col-span-3 flex flex-col gap-4">
          <div className="flex-1 bg-stone-800/80 border border-stone-600 p-4 rounded-sm shadow-xl flex flex-col items-center justify-center relative overflow-hidden">
            <h3 className="text-stone-400 font-mono uppercase text-xs mb-4 tracking-widest text-center">Channel 5: Potka</h3>

            <div className="grid grid-cols-1 gap-3 w-full px-2 z-10">
              <button
                onMouseDown={() => triggerFirework('chocolate')}
                disabled={state.isRaidMode}
                className={`
                  p-3 rounded-sm border-2 font-bold text-sm uppercase tracking-wider transition-all active:scale-95
                  ${state.isRaidMode ? 'opacity-20 cursor-not-allowed border-stone-700 bg-stone-800' : 'border-red-900 bg-red-950 text-red-200 hover:bg-red-900 shadow-[0_0_15px_rgba(220,38,38,0.3)]'}
                `}
              >
                🍫 Chocolate
              </button>

              <button
                onMouseDown={() => triggerFirework('rocket')}
                disabled={state.isRaidMode}
                className={`
                  p-3 rounded-sm border-2 font-bold text-sm uppercase tracking-wider transition-all active:scale-95
                  ${state.isRaidMode ? 'opacity-20 cursor-not-allowed border-stone-700 bg-stone-800' : 'border-amber-700 bg-amber-950 text-amber-200 hover:bg-amber-900 shadow-[0_0_15px_rgba(245,158,11,0.3)]'}
                `}
              >
                🚀 Rocket
              </button>

              <button
                onMouseDown={() => triggerFirework('aerial')}
                disabled={state.isRaidMode}
                className={`
                  p-3 rounded-sm border-2 font-bold text-sm uppercase tracking-wider transition-all active:scale-95
                  ${state.isRaidMode ? 'opacity-20 cursor-not-allowed border-stone-700 bg-stone-800' : 'border-indigo-800 bg-indigo-950 text-indigo-200 hover:bg-indigo-900 shadow-[0_0_15px_rgba(99,102,241,0.3)]'}
                `}
              >
                🎆 Aerial
              </button>
            </div>

            {/* VISUAL FX FOR BANG/FIZZ */}
            {potkaStatus !== 'idle' && (
              <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                {potkaStatus === 'bang' ? (
                  <div className="w-full h-full bg-white/80 animate-ping rounded-full" />
                ) : (
                  <div className="text-stone-500 font-mono text-xs animate-bounce bg-black px-2 py-1">Fizz... (Dud)</div>
                )}
              </div>
            )}

            <p className="mt-4 text-xs text-stone-500 text-center px-4">
              10% chance of dud. <br />Warning: Loud.
            </p>
          </div>
        </div>

      </main>

      {/* FOOTER */}
      <footer className="mt-auto py-6 text-stone-600 font-mono text-xs z-10">
        Chat-e-Chill System v1.0.3 • Designed for 31st Night Simulation
      </footer>
    </div>
  );
};