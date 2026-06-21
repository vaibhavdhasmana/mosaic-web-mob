import React, { useEffect, useRef, useState } from 'react';

const SIZE = 180;

export default function FlyingTile({ cellId, imageUrl, onLanded }) {
  const [pos, setPos] = useState({
    x: window.innerWidth / 2 - SIZE / 2,
    y: window.innerHeight / 2 - SIZE / 2,
  });
  const [flying, setFlying] = useState(false);
  const landedRef = useRef(false);

  useEffect(() => {
    const t = setTimeout(() => {
      const cell = document.querySelector(`[data-cell-id="${cellId}"]`);
      if (!cell) {
        onLanded();
        return;
      }
      const rect = cell.getBoundingClientRect();
      setPos({
        x: rect.left + rect.width / 2 - SIZE / 2,
        y: rect.top + rect.height / 2 - SIZE / 2,
      });
      setFlying(true);
    }, 420);
    return () => clearTimeout(t);
  }, [cellId, onLanded]);

  const handleTransitionEnd = () => {
    if (!landedRef.current) {
      landedRef.current = true;
      onLanded();
    }
  };

  return (
    <div
      onTransitionEnd={handleTransitionEnd}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: SIZE,
        height: SIZE,
        transform: `translate(${pos.x}px, ${pos.y}px)`,
        transition: flying ? 'transform 0.85s cubic-bezier(0.4, 0, 0.2, 1), border-radius 0.85s' : 'none',
        borderRadius: flying ? '3px' : '14px',
        zIndex: 1000,
        overflow: 'hidden',
        pointerEvents: 'none',
        boxShadow: '0 0 56px 18px rgba(255, 216, 122, 0.85)',
      }}
    >
      <img
        src={imageUrl}
        alt=""
        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
      />
    </div>
  );
}
