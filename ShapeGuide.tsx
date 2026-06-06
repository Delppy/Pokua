import React from 'react';

interface RoadSignProps {
  signId: string;
  className?: string;
  imagePath?: string;
  hasSubmitted?: boolean;
}

const REAL_SIGN_IMAGES: Record<string, string> = {
  'no-entry': '/signs/no-entry.png',
  'no-stopping': '/signs/no-stopping.png',
  'no-waiting': '/signs/no-waiting.png',
  'stop': '/signs/stop.png',
  'give-way': '/signs/give-way.png',
  'no-vehicles': '/signs/no-vehicles.png',
  'maximum-speed-30': '/signs/maximum-speed-30.png',
  'maximum-speed-50': '/signs/maximum-speed-50.png',
  'national-speed-limit': '/signs/national-speed-limit.png',
  'no-right-turn': '/signs/no-right-turn.png',
  'no-left-turn': '/signs/no-left-turn.png',
  'no-u-turns': '/signs/no-u-turns.png',
  'no-cycling': '/signs/no-cycling.png',
  'no-overtaking': '/signs/no-overtaking.png',
  'ahead-only': '/signs/ahead-only.png',
  'keep-left': '/signs/keep-left.png',
  'turn-left': '/signs/turn-left.png',
  'route-for-cycles': '/signs/route-for-cycles.png',
  'one-way': '/signs/one-way.png',
  'crossroads': '/signs/crossroads.png',
  'roundabout-warning': '/signs/roundabout-warning.png',
  'slippery-road': '/signs/slippery-road.svg',
  'zebra-crossing': '/signs/zebra-crossing.svg',
  'traffic-signals': '/signs/traffic-signals.png',
  'double-bend': '/signs/double-bend.png',
  'road-narrows': '/signs/road-narrows.svg',
  'road-narrows-right': '/signs/road-narrows-right.svg',
  'school-crossing': '/signs/school-crossing.svg',
  'maximum-speed-20': '/signs/maximum-speed-20.svg',
  'maximum-speed-40': '/signs/maximum-speed-40.svg',
  'turn-right': '/signs/turn-right.svg',
  'keep-right': '/signs/keep-right.svg',
  'mini-roundabout': '/signs/mini-roundabout.svg',
  'two-way-traffic': '/signs/two-way-traffic.svg',
  'wild-animals': '/signs/wild-animals.svg',
  'priority-over-oncoming': '/signs/priority-over-oncoming.svg',
  'oncoming-priority-red': '/signs/oncoming-priority-red.svg',
  'triangle': '/signs/triangle.png',
  'circle': '/signs/circle.png',
  'blue-circle': '/signs/blue-circle.png',
  'red-circle': '/signs/red-circle.png',
  'square': '/signs/square.png',
  'square-rectangle': '/signs/square-rectangle.png',
};

export const RoadSign: React.FC<RoadSignProps> = ({ signId, className = '', imagePath, hasSubmitted = false }) => {
  const [loadStage, setLoadStage] = React.useState<number>(0);
  const initialPath = REAL_SIGN_IMAGES[signId] || imagePath;

  // Track signId or imagePath changes to reset loader state
  React.useEffect(() => {
    setLoadStage(0);
  }, [signId, imagePath]);

  // Handle ultimate Image Missing fallback UI

  if (loadStage === 3) {
    console.error(`[RoadSign] All image fallbacks failed for signId: "${signId}" (path: ${initialPath}). Showing 'Image missing' card.`);
    return (
      <div 
        id={`image-missing-${signId}`}
        className={`relative flex flex-col items-center justify-center bg-purple-50/50 border border-dashed border-purple-200 rounded-2xl p-4 gap-2 text-center text-purple-600 ${className}`} 
        style={{ minHeight: '120px' }}
      >
        <span className="text-xl">⚠️</span>
        <span className="text-[11px] font-bold font-mono uppercase tracking-wider">Image missing</span>
        <span className="text-[9px] text-purple-400 font-mono break-all leading-normal max-w-[140px] block opacity-80" title={initialPath}>
          {signId}
        </span>
      </div>
    );
  }

  // If we have a mapped real sign image or a custom path, use the standard <img> tag with self-healing stages
  if (initialPath && !initialPath.startsWith('placeholder-') && loadStage < 2) {
    let currentPath = initialPath;
    if (loadStage === 1) {
      currentPath = initialPath.endsWith('.png') 
        ? initialPath.slice(0, -4) + '.svg' 
        : initialPath.endsWith('.svg') 
          ? initialPath.slice(0, -4) + '.png' 
          : initialPath;
    }

    const handleError = () => {
      console.warn(`[RoadSign] Load stage ${loadStage} failed for path: ${currentPath}. Moving to next stage.`);
      setLoadStage((prev) => prev + 1);
    };

    return (
      <div className={`relative flex items-center justify-center bg-white rounded-lg p-1.5 ${className}`}>
        <img
          src={currentPath}
          alt="Road Sign"
          className="max-h-full max-w-full object-contain animate-fade-in"
          referrerPolicy="no-referrer"
          onError={handleError}
        />
      </div>
    );
  }

  // Fallback to beautiful, high-quality, pixel-perfect, crisp SVGs that look hand-designed.
  // This allows the app to be fully interactive and styled from Day 1 on any device.
  const renderSvg = () => {
    switch (signId) {
      case 'no-entry':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full" aria-label="No Entry Sign">
            <circle cx="50" cy="50" r="46" fill="#dc2626" stroke="#ffffff" strokeWidth="2" />
            <rect x="18" y="42" width="64" height="16" rx="2" fill="#ffffff" />
          </svg>
        );

      case 'no-stopping':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full" aria-label="No Stopping / Clearway Sign">
            <circle cx="50" cy="50" r="46" fill="#1e40af" stroke="#dc2626" strokeWidth="10" />
            <line x1="17" y1="17" x2="83" y2="83" stroke="#dc2626" strokeWidth="10" />
            <line x1="83" y1="17" x2="17" y2="83" stroke="#dc2626" strokeWidth="10" />
          </svg>
        );

      case 'no-waiting':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full" aria-label="No Waiting Sign">
            <circle cx="50" cy="50" r="46" fill="#1e40af" stroke="#dc2626" strokeWidth="10" />
            <line x1="17" y1="17" x2="83" y2="83" stroke="#dc2626" strokeWidth="10" />
          </svg>
        );

      case 'stop':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full" aria-label="Stop Sign">
            {/* Standard Red Octagon */}
            <polygon
              points="14.6,14.6 50,0 85.4,14.6 100,50 85.4,85.4 50,100 14.6,85.4 0,50"
              transform="scale(0.92) translate(4, 4)"
              fill="#dc2626"
              stroke="#ffffff"
              strokeWidth="2.5"
            />
            {/* Pure white text centering */}
            <text
              x="50%"
              y="58%"
              textAnchor="middle"
              fill="#ffffff"
              fontFamily="var(--font-display), sans-serif"
              fontWeight="bold"
              fontSize="24"
              letterSpacing="0.5"
            >
              STOP
            </text>
          </svg>
        );

      case 'give-way':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full" aria-label="Give Way Sign">
            <polygon points="50,95 5,16 95,16" fill="#ffffff" stroke="#dc2626" strokeWidth="10" strokeLinejoin="miter" />
            <text
              x="50%"
              y="45%"
              textAnchor="middle"
              fill="#dc2626"
              fontFamily="var(--font-display), sans-serif"
              fontWeight="bold"
              fontSize="12"
            >
              GIVE
            </text>
            <text
              x="50%"
              y="60%"
              textAnchor="middle"
              fill="#dc2626"
              fontFamily="var(--font-display), sans-serif"
              fontWeight="bold"
              fontSize="12"
            >
              WAY
            </text>
          </svg>
        );

      case 'no-vehicles':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full" aria-label="No Vehicles Sign">
            <circle cx="50" cy="50" r="46" fill="#ffffff" stroke="#dc2626" strokeWidth="10" />
          </svg>
        );

      case 'maximum-speed-30':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full" aria-label="Speed Limit 30 Sign">
            <circle cx="50" cy="50" r="46" fill="#ffffff" stroke="#dc2626" strokeWidth="10" />
            <text
              x="50%"
              y="64%"
              textAnchor="middle"
              fill="#000000"
              fontFamily="var(--font-display), sans-serif"
              fontWeight="bold"
              fontSize="38"
            >
              30
            </text>
          </svg>
        );

      case 'maximum-speed-50':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full" aria-label="Speed Limit 50 Sign">
            <circle cx="50" cy="50" r="46" fill="#ffffff" stroke="#dc2626" strokeWidth="10" />
            <text
              x="50%"
              y="64%"
              textAnchor="middle"
              fill="#000000"
              fontFamily="var(--font-display), sans-serif"
              fontWeight="bold"
              fontSize="38"
            >
              50
            </text>
          </svg>
        );

      case 'national-speed-limit':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full" aria-label="National Speed Limit Sign">
            <circle cx="50" cy="50" r="46" fill="#ffffff" stroke="#000000" strokeWidth="1.5" />
            <line x1="16" y1="84" x2="84" y2="16" stroke="#000000" strokeWidth="12" />
          </svg>
        );

      case 'no-right-turn':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full" aria-label="No Right Turn Sign">
            <circle cx="50" cy="50" r="46" fill="#ffffff" stroke="#dc2626" strokeWidth="10" />
            <path
              d="M36,70 L36,44 A10,10 0 0,1 46,34 L56,34 M48,26 L60,34 L48,42 Z"
              fill="none"
              stroke="#000000"
              strokeWidth="6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Diagonal prohibition bar */}
            <line x1="24" y1="76" x2="76" y2="24" stroke="#dc2626" strokeWidth="10" />
          </svg>
        );

      case 'no-left-turn':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full" aria-label="No Left Turn Sign">
            <circle cx="50" cy="50" r="46" fill="#ffffff" stroke="#dc2626" strokeWidth="10" />
            <path
              d="M64,70 L64,44 A10,10 0 0,0 54,34 L44,34 M52,26 L40,34 L52,42 Z"
              fill="none"
              stroke="#000000"
              strokeWidth="6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <line x1="24" y1="24" x2="76" y2="76" stroke="#dc2626" strokeWidth="10" />
          </svg>
        );

      case 'no-u-turns':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full" aria-label="No U-Turns Sign">
            <circle cx="50" cy="50" r="46" fill="#ffffff" stroke="#dc2626" strokeWidth="10" />
            <path
              d="M38,64 L38,48 C38,36 62,36 62,48 L62,68 M54,60 L62,68 L70,60"
              fill="none"
              stroke="#000000"
              strokeWidth="6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <line x1="20" y1="80" x2="80" y2="20" stroke="#dc2626" strokeWidth="10" />
          </svg>
        );

      case 'no-cycling':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full" aria-label="No Cycling Sign">
            <circle cx="50" cy="50" r="46" fill="#ffffff" stroke="#dc2626" strokeWidth="10" />
            {/* Simple bicycle icon */}
            <g transform="translate(22, 34) scale(0.65)" stroke="#000000" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none">
              <circle cx="15" cy="25" r="12" />
              <circle cx="65" cy="25" r="12" />
              <polygon points="15,25 35,5 55,25 45,25 30,10 15,25" />
              <line x1="35" y1="5" x2="28" y2="5" />
              <line x1="55" y1="25" x2="48" y2="10" />
              <line x1="40" y1="10" x2="56" y2="10" />
            </g>
            <line x1="22" y1="78" x2="78" y2="22" stroke="#dc2626" strokeWidth="10" />
          </svg>
        );

      case 'no-overtaking':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full" aria-label="No Overtaking Sign">
            <circle cx="50" cy="50" r="46" fill="#ffffff" stroke="#dc2626" strokeWidth="10" />
            {/* Black car left, Red car right */}
            <g transform="translate(22, 36) scale(0.8)">
              {/* Left Car (Black) */}
              <rect x="4" y="16" width="22" height="14" rx="3" fill="#000000" />
              <rect x="8" y="8" width="14" height="8" rx="2" fill="#000000" />
              <circle cx="8" cy="30" r="3" fill="#000000" />
              <circle cx="22" cy="30" r="3" fill="#000000" />
              {/* Right Car (Red) */}
              <rect x="34" y="16" width="22" height="14" rx="3" fill="#dc2626" />
              <rect x="38" y="8" width="14" height="8" rx="2" fill="#dc2626" />
              <circle cx="38" cy="30" r="3" fill="#dc2626" />
              <circle cx="52" cy="30" r="3" fill="#dc2626" />
            </g>
          </svg>
        );

      case 'ahead-only':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full" aria-label="Ahead Only Sign">
            <circle cx="50" cy="50" r="46" fill="#1d4ed8" stroke="#ffffff" strokeWidth="2.5" />
            <path d="M50,18 L70,44 L58,44 L58,82 L42,82 L42,44 L30,44 Z" fill="#ffffff" />
          </svg>
        );

      case 'keep-left':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full" aria-label="Keep Left Sign">
            <circle cx="50" cy="50" r="46" fill="#1d4ed8" stroke="#ffffff" strokeWidth="2.5" />
            <g transform="rotate(-135, 50, 50)">
              <path d="M50,18 L70,44 L58,44 L58,82 L42,82 L42,44 L30,44 Z" fill="#ffffff" />
            </g>
          </svg>
        );

      case 'turn-left':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full" aria-label="Turn Left Sign">
            <circle cx="50" cy="50" r="46" fill="#1d4ed8" stroke="#ffffff" strokeWidth="2.5" />
            <g transform="rotate(-90, 50, 50)">
              <path d="M50,18 L70,44 L58,44 L58,82 L42,82 L42,44 L30,44 Z" fill="#ffffff" />
            </g>
          </svg>
        );

      case 'route-for-cycles':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full" aria-label="Cycles Only Route Sign">
            <circle cx="50" cy="50" r="46" fill="#1d4ed8" stroke="#ffffff" strokeWidth="2.5" />
            {/* White bicycle */}
            <g transform="translate(18, 30) scale(0.8)" stroke="#ffffff" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none">
              <circle cx="15" cy="25" r="12" />
              <circle cx="65" cy="25" r="12" />
              <polygon points="15,25 35,5 55,25 45,25 30,10 15,25" />
              <line x1="35" y1="5" x2="28" y2="5" />
              <line x1="55" y1="25" x2="48" y2="10" />
              <line x1="40" y1="10" x2="56" y2="10" />
            </g>
          </svg>
        );

      case 'one-way':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full" aria-label="One Way Sign">
            <rect x="10" y="10" width="80" height="80" rx="8" fill="#1d4ed8" stroke="#ffffff" strokeWidth="2.5" />
            <path d="M50,22 L72,50 L58,50 L58,80 L42,80 L42,50 L28,50 Z" fill="#ffffff" />
          </svg>
        );

      case 'crossroads':
        return (
          <svg viewBox="0 0 110 100" className="w-full h-full" aria-label="Crossroads Warning Sign">
            <polygon points="55,6 102,87 8,87" fill="#ffffff" stroke="#dc2626" strokeWidth="9" strokeLinejoin="round" />
            {/* Black symmetric cross */}
            <rect x="51" y="32" width="8" height="34" rx="2" fill="#000000" />
            <rect x="38" y="45" width="34" height="8" rx="2" fill="#000000" />
          </svg>
        );

      case 'roundabout-warning':
        return (
          <svg viewBox="0 0 110 100" className="w-full h-full" aria-label="Roundabout Ahead Warning Sign">
            <polygon points="55,6 102,87 8,87" fill="#ffffff" stroke="#dc2626" strokeWidth="9" strokeLinejoin="round" />
            {/* Rotating 3 arrows */}
            <g transform="translate(55, 54) scale(0.9)" stroke="#000000" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" fill="none">
              <path d="M-15,-6 C-15,10 0,16 10,13" />
              <path d="M14,4 C14,-10 -2,-17 -11,-11" />
              <path d="M-5,-16 C10,-14 17,2 10,13" />
              {/* Arrowheads */}
              <path d="M6,16 L12,13 L8,7" fill="none" />
              <path d="M16,-2 L14,4 L7,2" fill="none" />
              <path d="m -12,-5 -2,-6 6,1" fill="none" />
            </g>
          </svg>
        );

      case 'slippery-road':
        return (
          <svg viewBox="0 0 110 100" className="w-full h-full" aria-label="Slippery Road Warning Sign">
            <polygon points="55,6 102,87 8,87" fill="#ffffff" stroke="#dc2626" strokeWidth="9" strokeLinejoin="round" />
            <g stroke="#000000" strokeWidth="3.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
              <path d="M 41,39 C 29,48 29,56 42,59 C 55,62 57,69 43,71 C 37,72 31,71 29,69" />
              <path d="M 61,43 C 51,52 49,60 60,63 C 71,66 73,71 67,73 C 65,74 61,74 58,73" />
            </g>
            <g transform="translate(35, 17) rotate(16, 16, 18)">
              <rect x="5.5" y="24" width="4.5" height="9" rx="1.5" fill="#000000" />
              <rect x="22" y="24" width="4.5" height="9" rx="1.5" fill="#000000" />
              <rect x="3" y="14" width="26" height="11" rx="3" fill="#000000" />
              <path d="M 5,14 L 8.5,5 C 9,4 10,4 11,4 L 21,4 C 22,4 23,4 23.5,5 L 27,14 Z" fill="#000000" />
              <path d="M 8,13 L 10.5,6 L 21.5,6 L 24,13 Z" fill="#ffffff" />
            </g>
          </svg>
        );

      case 'zebra-crossing':
        return (
          <svg viewBox="0 0 110 100" className="w-full h-full" aria-label="Zebra Crossing Warning Sign">
            <polygon points="55,6 102,87 8,87" fill="#ffffff" stroke="#dc2626" strokeWidth="9" strokeLinejoin="round" />
            <line x1="25" y1="73" x2="85" y2="73" stroke="#111827" strokeWidth="2.5" strokeDasharray="6,4" />
            <line x1="18" y1="83" x2="92" y2="83" stroke="#111827" strokeWidth="2.5" strokeDasharray="6,4" />
            <circle cx="56" cy="28.5" r="4.5" fill="#111827" />
            <path d="M 54.5,33.5 C 50.5,34.5 45.5,39 44.5,43.5 C 43.5,48 40.5,52 38,52.5 C 36.5,52.8 36,54.5 38.5,55 C 41,55.5 43,51 45,46.5 C 47,42 49.5,42.5 50,45.5 C 50.5,48.5 49,56.5 44,63 C 39,69.5 35,74.5 34,77 C 33,79.5 35,80.5 39.5,79 C 41.5,78.3 43,76.5 44,74.5 C 45,72.5 47,68.5 50.5,63.5 C 54,58.5 54.5,61.5 55.5,66 C 56.5,70.5 58.5,80 59,81.5 C 59.5,83 61.2,82.8 62.2,81.5 L 68,78.5 C 69.5,77.7 69,76.5 67,76 L 63.5,75 C 61,71 59.5,64 58.5,58.5 C 57.5,53 57.8,49 57.5,44.5 C 57.2,40 61,43.5 64.5,47.5 C 68,51.5 70.3,53.5 72,52 C 73.7,50.5 70,47 66.5,42 C 63,37 59.5,34.5 54.5,33.5 Z" fill="#111827" />
          </svg>
        );

      case 'traffic-signals':
        return (
          <svg viewBox="0 0 110 100" className="w-full h-full" aria-label="Traffic Signals Warning Sign">
            <polygon points="55,6 102,87 8,87" fill="#ffffff" stroke="#dc2626" strokeWidth="9" strokeLinejoin="round" />
            {/* Traffic lights inside */}
            <g transform="translate(48, 30)">
              <rect x="1" y="1" width="14" height="38" rx="3" fill="#000000" />
              <circle cx="8" cy="8" r="4.5" fill="#ef4444" />
              <circle cx="8" cy="20" r="4.5" fill="#f59e0b" />
              <circle cx="8" cy="32" r="4.5" fill="#10b981" />
            </g>
          </svg>
        );

      case 'double-bend':
        return (
          <svg viewBox="0 0 110 100" className="w-full h-full" aria-label="Double Bend Warning Sign">
            <polygon points="55,6 102,87 8,87" fill="#ffffff" stroke="#dc2626" strokeWidth="9" strokeLinejoin="round" />
            {/* Double bend arrow */}
            <path
              d="M50,72 L50,56 L64,48 L64,36 M58,42 L64,34 L70,42"
              fill="none"
              stroke="#000000"
              strokeWidth="6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        );

      case 'road-narrows':
        return (
          <svg viewBox="0 0 110 100" className="w-full h-full" aria-label="Road Narrows Warning Sign">
            <polygon points="55,6 102,87 8,87" fill="#ffffff" stroke="#dc2626" strokeWidth="9" strokeLinejoin="round" />
            <path d="M 41,83 L 41,61 C 41,54 48,53 48,46 L 48,35" fill="none" stroke="#000000" strokeWidth="7.2" strokeLinecap="butt" strokeLinejoin="miter" />
            <path d="M 69,83 L 69,61 C 69,54 62,53 62,46 L 62,35" fill="none" stroke="#000000" strokeWidth="7.2" strokeLinecap="butt" strokeLinejoin="miter" />
          </svg>
        );

      case 'road-narrows-right':
        return (
          <svg viewBox="0 0 110 100" className="w-full h-full" aria-label="Road Narrows Right Warning Sign">
            <polygon points="55,6 102,87 8,87" fill="#ffffff" stroke="#dc2626" strokeWidth="9" strokeLinejoin="round" />
            <path d="M 44.5,35 L 44.5,87" stroke="#000000" strokeWidth="7.2" strokeLinecap="butt" />
            <path d="M 61.5,87 L 61.5,58 C 61.5,52 55.5,50 55.5,44 L 55.5,35" fill="none" stroke="#000000" strokeWidth="7.2" strokeLinecap="butt" strokeLinejoin="miter" />
          </svg>
        );

      case 'school-crossing':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full" aria-label="School Crossing Ahead Warning Sign">
            {/* Outer red warning triangle */}
            <polygon points="50,10 92,84 8,84" fill="#ffffff" stroke="#dc2626" strokeWidth="10" strokeLinejoin="round" />
            
            {/* Children Silhouettes */}
            <g fill="#000000">
              {/* Boy Silhouette */}
              <circle cx="38" cy="52" r="4.5" />
              <path d="M 38,57 C 35,57.5 33.5,60 32,63 L 26.5,71.5 C 26,72.5 27,73.5 28,73 L 29.5,71.5 L 34,65 L 34,70 L 26.5,75 C 25,76 24,77 L 24.5,79 L 26,79 L 27.5,77.5 L 35.5,71.5 L 39,83 L 41,83 L 39.5,81 L 37.5,71 L 43.5,62 L 45.5,59.5 C 46,59 46,58.5 45,58 L 41.5,56.5 C 40,56.5 39,56.5 38,57 Z" />
              
              {/* Girl Silhouette */}
              <circle cx="57" cy="45" r="5" />
              <path d="M 57,50.5 C 54.5,51 52.5,53 51,56 L 48.5,61 C 48,62 48.5,63 49.5,63 L 52,60.5 L 52.5,58 C 53,57 54,56.5 55,57.5 L 53.5,63.5 L 51,70 L 61,70 L 65,63 L 64,57.5 C 64,56.5 65,57 65.5,58 L 68,62.5 L 72.5,66 C 73.5,66.5 74.5,66 74,65 L 70.5,61 C 69,59.5 66.5,55.5 64,51.5 C 61.5,50.7 59.5,50.3 57,50.5 Z" />
              <path d="M 54.5,70 L 48,81 C 47,82.5 46.5,83.5 48,84 L 50,84 L 50.5,83.5 L 56,73 Z" />
              <path d="M 60,70 L 63,81 C 63.5,82.5 64,83.5 65.5,84 L 67.5,84 L 67.5,83 C 67,82 64.5,73 62,70 Z" />
            </g>
          </svg>
        );

      case 'triangle':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full" aria-label="Warning Triangle Shape">
            <polygon points="50,10 92,85 8,85" fill="#ffffff" stroke="#dc2626" strokeWidth="10" strokeLinejoin="round" />
          </svg>
        );

      case 'circle':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full" aria-label="Circle Shape">
            <circle cx="50" cy="50" r="42" fill="#ffffff" stroke="#64748b" strokeWidth="8" />
          </svg>
        );

      case 'blue-circle':
      case 'blue circle':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full" aria-label="Blue Circle Shape">
            <circle cx="50" cy="50" r="44" fill="#1e40af" stroke="#ffffff" strokeWidth="3.5" />
          </svg>
        );

      case 'red-circle':
      case 'red circle':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full" aria-label="Red Circle Shape">
            <circle cx="50" cy="50" r="42" fill="#ffffff" stroke="#dc2626" strokeWidth="9" />
          </svg>
        );

      case 'square':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full" aria-label="Square Shape">
            <rect x="10" y="10" width="80" height="80" rx="10" fill="#1e40af" stroke="#ffffff" strokeWidth="3.5" />
          </svg>
        );

      case 'square-rectangle':
      case 'square or rectangle':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full" aria-label="Square or Rectangle Shape">
            <rect x="5" y="18" width="90" height="64" rx="8" fill="#15803d" stroke="#ffffff" strokeWidth="3.5" />
          </svg>
        );

      case 'maximum-speed-20':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full" aria-label="Speed Limit 20 Sign">
            <circle cx="50" cy="50" r="46" fill="#ffffff" stroke="#dc2626" strokeWidth="10" />
            <text
              x="50%"
              y="64%"
              textAnchor="middle"
              fill="#000000"
              fontFamily="var(--font-display), sans-serif"
              fontWeight="bold"
              fontSize="38"
            >
              20
            </text>
          </svg>
        );

      case 'maximum-speed-40':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full" aria-label="Speed Limit 40 Sign">
            <circle cx="50" cy="50" r="46" fill="#ffffff" stroke="#dc2626" strokeWidth="10" />
            <text
              x="50%"
              y="64%"
              textAnchor="middle"
              fill="#000000"
              fontFamily="var(--font-display), sans-serif"
              fontWeight="bold"
              fontSize="38"
            >
              40
            </text>
          </svg>
        );

      case 'turn-right':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full" aria-label="Turn Right Sign">
            <circle cx="50" cy="50" r="46" fill="#1d4ed8" stroke="#ffffff" strokeWidth="2.5" />
            <g transform="rotate(90, 50, 50)">
              <path d="M50,18 L70,44 L58,44 L58,82 L42,82 L42,44 L30,44 Z" fill="#ffffff" />
            </g>
          </svg>
        );

      case 'keep-right':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full" aria-label="Keep Right Sign">
            <circle cx="50" cy="50" r="46" fill="#1d4ed8" stroke="#ffffff" strokeWidth="2.5" />
            <g transform="rotate(135, 50, 50)">
              <path d="M50,18 L70,44 L58,44 L58,82 L42,82 L42,44 L30,44 Z" fill="#ffffff" />
            </g>
          </svg>
        );

      case 'mini-roundabout':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full" aria-label="Mini-roundabout Sign">
            {/* Base Blue Circle with White Border matching standard UK sign styles */}
            <circle cx="50" cy="50" r="46" fill="#2552a5" stroke="#ffffff" strokeWidth="2.5" />
            
            {/* Three symmetric curved arrows pointing clockwise */}
            <g fill="#ffffff">
              {/* Arrow 1 (base arrow) */}
              <path d="M 24.89 56.73 L 14.26 59.58 A 37 37 0 0 1 53.23 13.14 L 53.58 9.16 L 63.31 21.45 L 51.92 28.08 L 52.27 24.10 A 26 26 0 0 0 24.89 56.73 Z" />
              
              {/* Arrow 2 (rotated 120 degrees) */}
              <path 
                d="M 24.89 56.73 L 14.26 59.58 A 37 37 0 0 1 53.23 13.14 L 53.58 9.16 L 63.31 21.45 L 51.92 28.08 L 52.27 24.10 A 26 26 0 0 0 24.89 56.73 Z" 
                transform="rotate(120, 50, 50)" 
              />
              
              {/* Arrow 3 (rotated 240 degrees) */}
              <path 
                d="M 24.89 56.73 L 14.26 59.58 A 37 37 0 0 1 53.23 13.14 L 53.58 9.16 L 63.31 21.45 L 51.92 28.08 L 52.27 24.10 A 26 26 0 0 0 24.89 56.73 Z" 
                transform="rotate(240, 50, 50)" 
              />
            </g>
          </svg>
        );

      case 'two-way-traffic':
        return (
          <svg viewBox="0 0 110 100" className="w-full h-full" aria-label="Two Way Traffic Warning Sign">
            <polygon points="55,6 102,87 8,87" fill="#ffffff" stroke="#dc2626" strokeWidth="9" strokeLinejoin="round" />
            <g fill="#000000" stroke="#000000" strokeWidth="1" strokeLinejoin="round">
              <path d="M 40,32 L 40,70 L 32,70 L 32,32 Z" />
              <path d="M 36,18 L 46,32 L 26,32 Z" />
              <path d="M 64,30 L 64,68 L 72,68 L 72,30 Z" />
              <path d="M 68,82 L 58,68 L 78,68 Z" />
            </g>
          </svg>
        );

      case 'wild-animals':
        return (
          <svg viewBox="0 0 110 100" className="w-full h-full" aria-label="Wild Animals Warning Sign">
            <polygon points="55,6 102,87 8,87" fill="#ffffff" stroke="#dc2626" strokeWidth="9" strokeLinejoin="round" />
            <path d="M 42,42 C 45,40 48,35 48,32 C 48,29 45,26 43,24 L 38,20 L 40,20 L 45,24 L 46,20 L 48,20 L 48,24 C 50,23 52,20 52,18 L 54,18 L 51,26 C 53,28 55,30 55,34 C 55,38 52,41 51,43 L 53,46 C 55,48 57,49 59,48 L 72,42 C 75,41 77,43 76,46 L 73,50 C 72,51 68,52 64,53 L 64,66 C 64,71 63,78 61,82 C 60,84 58,84 58,81 L 59,72 L 54,58 L 47,56 L 41,72 L 38,81 C 37,83 35,83 35,80 L 38,70 L 43,51 L 40,49 C 39,48 39,47 41,45 Z" fill="#000000" />
          </svg>
        );

      case 'priority-over-oncoming':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full" aria-label="Priority Over Oncoming Sign">
            <rect x="10" y="10" width="80" height="80" rx="8" fill="#1d4ed8" stroke="#ffffff" strokeWidth="2.5" />
            <path d="M 38,18 L 54,38 L 44,38 L 44,78 L 32,78 L 32,38 L 22,38 Z" fill="#ffffff" />
            <path d="M 62,78 L 74,58 L 68,58 L 68,36 L 56,36 L 56,58 L 50,58 Z" fill="#ef4444" />
          </svg>
        );

      case 'oncoming-priority-red':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full" aria-label="Oncoming Traffic Priority Sign">
            <circle cx="50" cy="50" r="46" fill="#ffffff" stroke="#dc2626" strokeWidth="10" />
            <path d="M 38,74 L 50,54 L 44,54 L 44,22 L 32,22 L 32,54 L 26,54 Z" fill="#000000" />
            <path d="M 62,22 L 74,42 L 68,42 L 68,74 L 56,74 L 56,42 L 50,42 Z" fill="#ef4444" />
          </svg>
        );

      default:
        // fallback generic stylized badge
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full">
            <circle cx="50" cy="50" r="44" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="4" />
            <text
              x="50%"
              y="58%"
              textAnchor="middle"
              fill="#64748b"
              fontFamily="var(--font-mono)"
              fontWeight="bold"
              fontSize={hasSubmitted ? 10 : 18}
            >
              {hasSubmitted ? signId.replace(/-/g, ' ').toUpperCase() : "?"}
            </text>
          </svg>
        );
    }
  };

  return (
    <div className={`aspect-square w-full max-w-[200px] select-none mx-auto flex items-center justify-center p-1 ${className}`}>
      {renderSvg()}
    </div>
  );
};
