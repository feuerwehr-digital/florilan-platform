
import type { BavarianRank } from '../../types';

interface Props {
  rank?: BavarianRank;
  showLabel?: boolean;
}

export function BavarianRankBadge({ rank, showLabel = true }: Props) {
  if (!rank || rank === 'Kein Dienstgrad') {
    return showLabel ? <span className="text-muted text-sm">—</span> : null;
  }

  type StripeConfig = {
    color: string; // 'red', 'silver', 'gold', 'gold-dashed'
    thickness: 'thin' | 'thick';
  };

  let stripes: StripeConfig[] = [];
  let borderColor = '#dc2626'; // red-600
  let borderWidth = '3px';

  switch (rank) {
    case 'Feuerwehranwärter': 
      break;
    case 'Feuerwehrmann': 
      stripes = [{ color: 'red', thickness: 'thin' }]; 
      break;
    case 'Oberfeuerwehrmann': 
      stripes = [{ color: 'red', thickness: 'thin' }, { color: 'red', thickness: 'thin' }]; 
      break;
    case 'Hauptfeuerwehrmann': 
      stripes = [{ color: 'red', thickness: 'thin' }, { color: 'red', thickness: 'thin' }, { color: 'red', thickness: 'thin' }]; 
      break;
    case 'Löschmeister': 
      stripes = [{ color: 'red', thickness: 'thin' }, { color: 'red', thickness: 'thin' }, { color: 'silver', thickness: 'thin' }]; 
      break;
    case 'Oberlöschmeister': 
      stripes = [{ color: 'red', thickness: 'thin' }, { color: 'silver', thickness: 'thin' }, { color: 'silver', thickness: 'thin' }]; 
      break;
    case 'Hauptlöschmeister': 
      stripes = [{ color: 'silver', thickness: 'thin' }, { color: 'silver', thickness: 'thin' }, { color: 'silver', thickness: 'thin' }]; 
      break;
    case 'Brandmeister': 
      stripes = [{ color: 'silver', thickness: 'thick' }, { color: 'silver', thickness: 'thick' }]; 
      break;
    case 'Oberbrandmeister': 
      stripes = [{ color: 'silver', thickness: 'thick' }, { color: 'silver', thickness: 'thick' }, { color: 'silver', thickness: 'thick' }]; 
      break;
    case 'Hauptbrandmeister': 
      borderWidth = '4px'; // Thicker red border
      stripes = [{ color: 'silver', thickness: 'thick' }, { color: 'silver', thickness: 'thick' }, { color: 'silver', thickness: 'thick' }]; 
      break;
    case 'Stellv. Kommandant': 
      stripes = [{ color: 'gold-dashed', thickness: 'thin' }];
      break;
    case 'Kommandant': 
      stripes = [{ color: 'gold', thickness: 'thin' }];
      break;
    case 'Kreisbrandmeister':
    case 'Stadtbrandmeister': 
      borderColor = '#eab308'; // gold
      stripes = [{ color: 'gold', thickness: 'thick' }, { color: 'gold', thickness: 'thick' }]; 
      break;
    case 'Kreisbrandinspektor':
    case 'Stadtbrandinspektor': 
      borderColor = '#eab308'; // gold
      stripes = [{ color: 'gold', thickness: 'thick' }, { color: 'gold', thickness: 'thick' }, { color: 'gold', thickness: 'thick' }]; 
      break;
    case 'Kreisbrandrat':
    case 'Stadtbrandrat': 
      borderColor = '#eab308'; // gold
      stripes = [{ color: 'gold', thickness: 'thick' }, { color: 'gold', thickness: 'thick' }, { color: 'gold', thickness: 'thick' }, { color: 'gold', thickness: 'thick' }]; 
      break;
  }

  const getBackgroundColor = (colorType: string) => {
    switch (colorType) {
      case 'red': return '#dc2626'; // red-600
      case 'silver': return '#f1f5f9'; // slate-100
      case 'gold': return '#eab308'; // yellow-500
      case 'gold-dashed': return 'repeating-linear-gradient(45deg, #eab308, #eab308 2px, #dc2626 2px, #dc2626 4px)';
      default: return '#fff';
    }
  };

  return (
    <div className="flex items-center gap-2">
      <div 
        className="flex flex-col items-center justify-center shrink-0"
        style={{
          width: '32px',
          height: '24px',
          background: '#0a0a0a', // Deep black felt
          border: `${borderWidth} solid ${borderColor}`,
          borderRadius: '2px',
          padding: '2px 0',
          gap: '2px', // space between stripes
          boxSizing: 'border-box'
        }}
        title={rank}
      >
        {stripes.map((stripe, i) => (
          <div 
            key={i} 
            style={{ 
              width: '85%', 
              height: stripe.thickness === 'thick' ? '5px' : '3px', 
              background: getBackgroundColor(stripe.color),
              borderRadius: '1px'
            }} 
          />
        ))}
      </div>
      
      {/* Label */}
      {showLabel && <span className="font-medium text-sm">{rank}</span>}
    </div>
  );
}
