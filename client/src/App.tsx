import React from 'react';
import Chat from './components/Chat';
import './App.css';

// Replace this with your actual Ably API key
const ABLY_API_KEY = "Lk8JlQ.pbM92A:NNB3WgI1_SezpyVCs7-3dCMnKlhkGBf0FIGUxIS3SdY";

function App() {
  return (
    <div className="App">
      <Chat apiKey={ABLY_API_KEY} />
    </div>
  );
}

export default App;
