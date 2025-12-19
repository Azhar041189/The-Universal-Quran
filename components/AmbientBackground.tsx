
import React, { useMemo, useEffect, useState, useRef } from 'react';

export const AmbientBackground: React.FC = () => {
  const [mousePos, setMousePos] = useState({ x: 50, y: 50 });
  const requestRef = useRef<number>(null);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (requestRef.current) return;

      requestRef.current = requestAnimationFrame(() => {
        const x = (e.clientX / window.innerWidth) * 100;
        const y = (e.clientY / window.innerHeight) * 100;
        setMousePos({ x, y });
        document.documentElement.style.setProperty('--mouse-x', `${x}%`);
        document.documentElement.style.setProperty('--mouse-y', `${y}%`);
        requestRef.current = null;
      });
    };
    
    window.addEventListener('mousemove', handleMouseMove);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, []);

  const particles = useMemo(() => {
    return Array.from({ length: 60 }).map((_, i) => ({
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100 + 10}%`,
      delay: `${Math.random() * -60}s`,
      duration: `${30 + Math.random() * 40}s`,
      size: `${0.8 + Math.random() * 2.5}px`,
      opacity: 0.05 + Math.random() * 0.2,
      color: Math.random() > 0.7 ? 'rgba(212, 175, 55, 0.4)' : 'rgba(16, 185, 129, 0.2)'
    }));
  }, []);

  const lightRays = useMemo(() => {
    return Array.from({ length: 4 }).map((_, i) => ({
      left: `${15 + i * 25}%`,
      delay: `${i * -10}s`,
      duration: `${25 + Math.random() * 15}s`,
      width: `${20 + Math.random() * 25}vw`
    }));
  }, []);

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0 bg-[#060a08]">
      {/* Dynamic Glow following mouse */}
      <div className="sacred-glow" />

      {/* Film Grain Texture Overlay */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none mix-blend-overlay" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.95' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")` }} />

      {/* Rotating Sacred Geometric Pattern */}
      <div 
        className="absolute inset-[-30%] opacity-[0.04] animate-rotate-sacred" 
        style={{ 
          backgroundImage: `radial-gradient(circle at 1px 1px, rgba(212, 175, 55, 0.5) 1px, transparent 0)`, 
          backgroundSize: '100px 100px',
          transform: `translate(${(mousePos.x - 50) * -0.05}px, ${(mousePos.y - 50) * -0.05}px)`
        }} 
      />

      {/* Sacred Pulse - Breathing Mandala logic */}
      <div className="absolute inset-0 flex items-center justify-center opacity-[0.02]">
        <div className="w-[80vw] h-[80vw] rounded-full border border-amber-500 animate-[pulse_12s_ease-in-out_infinite]" />
        <div className="absolute w-[60vw] h-[60vw] rounded-full border border-amber-500 animate-[pulse_12s_ease-in-out_infinite_2s]" />
      </div>

      {/* Ethereal Light Rays */}
      <div className="absolute inset-0 overflow-hidden opacity-10">
        {lightRays.map((ray, i) => (
          <div
            key={i}
            className="absolute h-[250%] bg-gradient-to-b from-transparent via-amber-500/5 to-transparent blur-[100px] transform rotate-[40deg]"
            style={{
              left: ray.left,
              width: ray.width,
              animation: `ray-shimmer ${ray.duration} ease-in-out infinite`,
              animationDelay: ray.delay,
              opacity: 0.4 + (i * 0.1)
            }}
          />
        ))}
      </div>

      {/* Parallax Glowing Orbs */}
      <div 
        className="ambient-orb absolute top-[-20%] right-[-10%] w-[100%] h-[100%] bg-emerald-900/20 rounded-full blur-[150px]" 
        style={{ 
          transform: `translate(${(mousePos.x - 50) * 0.15}px, ${(mousePos.y - 50) * 0.15}px)`,
          transition: 'transform 2s cubic-bezier(0.16, 1, 0.3, 1)'
        }}
      />
      <div 
        className="ambient-orb absolute bottom-[-15%] left-[-5%] w-[80%] h-[80%] bg-amber-900/15 rounded-full blur-[120px]" 
        style={{ 
          transform: `translate(${(mousePos.x - 50) * -0.1}px, ${(mousePos.y - 50) * -0.1}px)`,
          transition: 'transform 2s cubic-bezier(0.16, 1, 0.3, 1)'
        }}
      />
      
      {/* Drifting Celestial Dust Particles */}
      <div className="absolute inset-0">
        {particles.map((p, i) => (
          <div
            key={i}
            className="absolute rounded-full"
            style={{
              left: p.left,
              top: p.top,
              width: p.size,
              height: p.size,
              animation: `drift ${p.duration} linear infinite`,
              animationDelay: p.delay,
              opacity: p.opacity,
              background: p.color,
              filter: 'blur(1px)'
            }}
          />
        ))}
      </div>
      
      {/* Dynamic Radial Gradient Vignette */}
      <div className="absolute inset-0" style={{ background: 'radial-gradient(circle at 50% 50%, transparent 40%, rgba(6, 10, 8, 0.95) 100%)' }} />
    </div>
  );
};
