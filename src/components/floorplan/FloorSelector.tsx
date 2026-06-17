import { Building2 } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { cn } from '../../lib/utils';

const FLOORS = [
  { level: 1, name: '一楼', description: '物理实验室' },
  { level: 2, name: '二楼', description: '化学实验室' },
  { level: 3, name: '三楼', description: '生物/算力实验室' },
];

export function FloorSelector() {
  const { currentFloor, setCurrentFloor } = useAppStore();

  return (
    <div className="flex items-center gap-3 mb-6">
      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
        <Building2 className="w-5 h-5 text-white" />
      </div>
      <div className="flex items-center gap-2 bg-slate-900/50 border border-slate-800 rounded-xl p-1">
        {FLOORS.map((floor) => (
          <button
            key={floor.level}
            onClick={() => setCurrentFloor(floor.level)}
            className={cn(
              'relative px-5 py-2.5 rounded-lg text-sm font-medium transition-all duration-300',
              currentFloor === floor.level
                ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-lg shadow-blue-500/25'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            )}
          >
            <span className="font-bold">{floor.name}</span>
            <span
              className={cn(
                'ml-2 text-xs',
                currentFloor === floor.level ? 'text-blue-100' : 'text-slate-500'
              )}
            >
              {floor.description}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
