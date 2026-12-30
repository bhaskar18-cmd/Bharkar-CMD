import React, { useState } from 'react';
import { Orbit, Satellite } from 'lucide-react';
import SolarSystem from './SolarSystem';
import SatelliteTracker from './SatelliteTracker';

export default function SpaceObservatory() {
  const [activeTab, setActiveTab] = useState('solar'); // 'solar' | 'satellites'

  return (
    <section id="solar-system" className="solar-section" aria-label="Live Space Observatory">
      <div className="container">
        <div className="observatory-tabs" role="tablist" aria-label="Observatory view">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'solar'}
            className={`obs-tab ${activeTab === 'solar' ? 'active' : ''}`}
            onClick={() => setActiveTab('solar')}
          >
            <Orbit size={16} />
            <span>Solar System (Live)</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'satellites'}
            className={`obs-tab ${activeTab === 'satellites' ? 'active' : ''}`}
            onClick={() => setActiveTab('satellites')}
          >
            <Satellite size={16} />
            <span>Earth &amp; Satellites (Live)</span>
          </button>
        </div>

        {activeTab === 'solar' ? <SolarSystem embedded /> : <SatelliteTracker />}
      </div>
    </section>
  );
}
