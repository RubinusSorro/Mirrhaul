import { useState } from 'react';
import App from './App';
import { Splash } from '../ui/screens/Splash';
import { Welcome } from '../ui/screens/Welcome';

// Launch flow: splash, then Continue, then the app. It plays on every launch.
export default function Root() {
  const [stage, setStage] = useState<'splash' | 'welcome' | 'app'>('splash');
  if (stage === 'splash') return <Splash onDone={() => setStage('welcome')} />;
  if (stage === 'welcome') return <Welcome onContinue={() => setStage('app')} />;
  return <App />;
}
