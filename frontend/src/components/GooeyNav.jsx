import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';

const GooeyNav = ({
  items,
  particleCount = 15,
  particleDistances = [90, 10],
  particleR = 100,
  initialActiveIndex = 0,
  animationTime = 600,
  timeVariance = 300,
  colors = [1, 2, 3, 1, 2, 3, 1, 4]
}) => {
  const [activeIndex, setActiveIndex] = useState(initialActiveIndex);
  const [particles, setParticles] = useState([]);
  const navRef = useRef(null);
  const location = useLocation();

  useEffect(() => {
    // Set active index based on current route
    const currentIndex = items.findIndex(item => item.href === location.pathname);
    if (currentIndex !== -1) {
      setActiveIndex(currentIndex);
    }
  }, [location.pathname, items]);

  const handleClick = (index) => {
    setActiveIndex(index);
    // Generate particles
    const newParticles = [];
    for (let i = 0; i < particleCount; i++) {
      const angle = (Math.PI * 2 * i) / particleCount;
      const distance = particleDistances[i % particleDistances.length];
      const x = Math.cos(angle) * distance;
      const y = Math.sin(angle) * distance;
      const delay = Math.random() * timeVariance;
      newParticles.push({
        id: i,
        x,
        y,
        delay,
        color: colors[i % colors.length]
      });
    }
    setParticles(newParticles);
    setTimeout(() => setParticles([]), animationTime + timeVariance);
  };

  return (
    <div className="gooey-nav-container relative">
      <nav ref={navRef} className="flex flex-col md:flex-row space-y-2 md:space-y-0 md:space-x-4 relative">
        {items.map((item, index) => (
          <Link
            key={index}
            to={item.href}
            onClick={() => handleClick(index)}
            className={`relative px-4 py-2 rounded-full transition-all duration-300 ${
              activeIndex === index
                ? 'bg-neon-cyan text-black font-bold'
                : 'text-gray-300 hover:text-neon-cyan'
            }`}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      {/* Particles */}
      {particles.map((particle) => (
        <div
          key={particle.id}
          className={`absolute w-2 h-2 rounded-full pointer-events-none transition-all duration-600`}
          style={{
            left: '50%',
            top: '50%',
            transform: `translate(${particle.x}px, ${particle.y}px)`,
            backgroundColor: particle.color === 1 ? '#00ffff' : particle.color === 2 ? '#ff00ff' : particle.color === 3 ? '#ffff00' : '#ffffff',
            animationDelay: `${particle.delay}ms`,
            animation: `particleFade ${animationTime}ms ease-out forwards`
          }}
        />
      ))}

      <style jsx>{`
        @keyframes particleFade {
          0% {
            opacity: 1;
            transform: translate(0, 0) scale(1);
          }
          100% {
            opacity: 0;
            transform: translate(${particleR}px, ${particleR}px) scale(0);
          }
        }

        .gooey-nav-container::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 255, 255, 0.1);
          filter: blur(20px);
          z-index: -1;
          border-radius: 50px;
        }
      `}</style>
    </div>
  );
};

export default GooeyNav;