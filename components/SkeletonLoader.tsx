
import React from 'react';

export const SkeletonLoader: React.FC = () => {
  return (
    <div className="w-full max-w-4xl mx-auto space-y-16 animate-pulse">
      <div className="h-6 w-32 bg-white/5 rounded-full mx-auto" />
      
      <div className="aspect-video w-full rounded-[3rem] bg-white/5 border border-white/10 flex items-center justify-center">
        <div className="w-16 h-16 border-2 border-amber-500/10 border-t-amber-500/40 rounded-full animate-spin" />
      </div>

      <div className="space-y-8">
        <div className="h-16 w-3/4 bg-white/5 rounded-[2rem] mx-auto" />
        <div className="space-y-4">
          <div className="h-4 w-full bg-white/5 rounded-full" />
          <div className="h-4 w-5/6 bg-white/5 rounded-full" />
          <div className="h-4 w-4/6 bg-white/5 rounded-full" />
        </div>
      </div>

      <div className="flex gap-6 justify-center">
        <div className="h-14 w-48 bg-white/5 rounded-[1.5rem]" />
        <div className="h-14 w-14 bg-white/5 rounded-full" />
      </div>
    </div>
  );
};
