import { useEffect, useRef, useState } from 'react';

// 8 tech stack and project tiles — unified monochrome + single accent palette
export const GALAXY_TILES = [
  {
    id: 'python',
    name: 'Python',
    subtitle: 'Backend Language',
    colors: ['#1e2028', '#121316'],
    shadowColor: 'rgba(45, 129, 255, 0.22)',
  },
  {
    id: 'fastapi',
    name: 'FastAPI',
    subtitle: 'REST APIs',
    colors: ['#1e2028', '#121316'],
    shadowColor: 'rgba(45, 129, 255, 0.22)',
  },
  {
    id: 'react',
    name: 'React.js',
    subtitle: 'Web Interfaces',
    colors: ['#1e2028', '#121316'],
    shadowColor: 'rgba(45, 129, 255, 0.22)',
  },
  {
    id: 'postgresql',
    name: 'PostgreSQL',
    subtitle: 'Relational Database',
    colors: ['#1e2028', '#121316'],
    shadowColor: 'rgba(45, 129, 255, 0.22)',
  },
  {
    id: 'javascript',
    name: 'JavaScript',
    subtitle: 'ES6+ Logic',
    colors: ['#1e2028', '#121316'],
    shadowColor: 'rgba(45, 129, 255, 0.22)',
  },
  {
    id: 'tailwind',
    name: 'Tailwind CSS',
    subtitle: 'UI Styling',
    colors: ['#1e2028', '#121316'],
    shadowColor: 'rgba(45, 129, 255, 0.22)',
  },
  {
    id: 'smartats',
    name: 'SmartATS',
    subtitle: 'Resume Screening App',
    colors: ['#1659c4', '#2d81ff'],
    shadowColor: 'rgba(45, 129, 255, 0.35)',
  },
  {
    id: 'flowstock',
    name: 'FlowStock',
    subtitle: 'Inventory & Orders App',
    colors: ['#1659c4', '#2d81ff'],
    shadowColor: 'rgba(45, 129, 255, 0.35)',
  },
];

export default function ArtCraftGalaxy({ defer = false }) {
  const mountRef = useRef(null);
  const loadedRef = useRef(false);
  const cleanupRef = useRef(null);
  const [hoveredTile, setHoveredTile] = useState(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (defer || loadedRef.current) return undefined;

    let disposed = false;
    let idleHandle = null;
    let timerHandle = null;

    const loadGalaxy = () => {
      import('./galaxyScene.js')
        .then(({ initGalaxyScene }) => {
          if (disposed) return;
          const container = mountRef.current;
          if (!container) return;
          loadedRef.current = true;
          cleanupRef.current = initGalaxyScene(container, {
            tiles: GALAXY_TILES,
            onHover: (tile) => setHoveredTile(tile),
            onTooltipMove: (pos) => setTooltipPos(pos),
          });
          if (disposed && cleanupRef.current) {
            cleanupRef.current();
            cleanupRef.current = null;
            loadedRef.current = false;
          }
        })
        .catch((err) => {
          console.error('Failed to load Three.js galaxy scene:', err);
        });
    };

    // Defer initial Three.js scene setup until after intro finishes/starts reveal
    if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
      idleHandle = window.requestIdleCallback(loadGalaxy, { timeout: 1500 });
    } else {
      timerHandle = window.setTimeout(loadGalaxy, 100);
    }

    return () => {
      disposed = true;
      if (idleHandle && typeof window !== 'undefined' && 'cancelIdleCallback' in window) {
        window.cancelIdleCallback(idleHandle);
      }
      if (timerHandle) {
        window.clearTimeout(timerHandle);
      }
    };
  }, [defer]);

  useEffect(
    () => () => {
      if (cleanupRef.current) {
        cleanupRef.current();
        cleanupRef.current = null;
      }
      loadedRef.current = false;
    },
    []
  );

  return (
    <>
      <div ref={mountRef} className="hero-webgl-canvas-container" aria-hidden="true" />
      {/* Floating tooltip on hover */}
      {hoveredTile && (
        <div
          className="webgl-tile-floating-tooltip"
          style={{
            left: `${tooltipPos.x}px`,
            top: `${tooltipPos.y - 45}px`,
          }}
          role="tooltip"
        >
          <span className="tooltip-name">{hoveredTile.name}</span>
          <span className="tooltip-sub">{hoveredTile.subtitle}</span>
        </div>
      )}
    </>
  );
}
