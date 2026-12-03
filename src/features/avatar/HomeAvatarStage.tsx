import { useState } from 'react';
import { Platform, useWindowDimensions } from 'react-native';
import { EnergyAvatar } from './EnergyAvatar';

/** Home uses only the live 3D scene; decorative PNGs are kept for later work. */
export function HomeAvatarStage({ physicalProgress, mentalProgress, complete, lowVitality }: { physicalProgress: number; mentalProgress: number; complete: boolean; lowVitality: boolean }) {
  const { width } = useWindowDimensions();
  const initialMotion = complete ? 'celebrate' : lowVitality ? 'tired' : 'wave';
  const [greeting, setGreeting] = useState({ initialMotion, request: 0 });
  if (greeting.initialMotion !== initialMotion) {
    setGreeting({ initialMotion, request: 0 });
  }
  const waving = greeting.initialMotion === initialMotion && greeting.request > 0;
  // Keep the framing verified on the iOS simulator.
  const height = Platform.OS === 'ios' ? 420 : Math.round(Math.min(width, 520) * 1.2);
  return <EnergyAvatar greenProgress={physicalProgress} blueProgress={mentalProgress} height={height} zoom={1.08} beanPreview
    showPlatform={false}
    beanFraming={{ scale: 1.17, lowerByHalo: .1 }}
    emblemPreview={{ opacity: 'surround', relief: true }}
    motion={waving ? 'wave' : initialMotion}
    restMotion={lowVitality ? 'tired' : 'idle'}
    motionRequest={greeting.request}
    onPress={() => setGreeting(current => ({ initialMotion, request: current.request + 1 }))}
  />;
}
