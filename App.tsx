
import React, { useState } from 'react';
import { SpecialsDesigner } from './components/SpecialsDesigner';
import { WatermarkDesigner } from './components/WatermarkDesigner';
import { Sidebar } from './components/Sidebar';

export type FeatureType = 'specials' | 'watermark';

const App: React.FC = () => {
  const [currentFeature, setCurrentFeature] = useState<FeatureType>('specials');

  return (
    <div className="flex min-h-screen bg-[#050505] text-white selection:bg-yellow-500 selection:text-black">
      {/* Sidebar Navigation */}
      <Sidebar activeFeature={currentFeature} onNavigate={setCurrentFeature} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <main className="flex-1 overflow-y-auto">
          {currentFeature === 'specials' ? (
            <SpecialsDesigner />
          ) : (
            <WatermarkDesigner />
          )}
        </main>
      </div>
    </div>
  );
};

export default App;