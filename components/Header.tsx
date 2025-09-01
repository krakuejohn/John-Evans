
import React from 'react';
import { BrainCircuitIcon } from './Icons';

const Header: React.FC = () => {
  return (
    <header className="bg-base-200/50 backdrop-blur-sm shadow-lg sticky top-0 z-50">
      <div className="container mx-auto px-4 md:px-8 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <BrainCircuitIcon className="w-8 h-8 text-accent" />
          <h1 className="text-2xl font-bold text-white">
            SMC Chart Analyst
          </h1>
        </div>
        <p className="text-sm text-base-content hidden md:block">AI-Powered Market Insights</p>
      </div>
    </header>
  );
};

export default Header;
