import { useAppStore } from '../../store/useAppStore';
import { LabRoom } from './LabRoom';

export function FloorPlanSVG() {
  const { labs, devices, currentFloor, maintenanceWarnings } = useAppStore();

  const floorLabs = labs.filter((l) => l.floor === currentFloor);
  const labDevicesMap = new Map<string, typeof devices>();
  floorLabs.forEach((lab) => {
    labDevicesMap.set(
      lab.id,
      devices.filter((d) => d.labId === lab.id)
    );
  });

  const maintenanceWarningIds = new Set(maintenanceWarnings.map((d) => d.id));

  const svgWidth = 800;
  const svgHeight = 600;

  return (
    <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 animate-fadeInUp" style={{ animationDelay: '200ms' }}>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-bold text-white">
          {currentFloor}楼实验室布局
        </h2>
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-green-500" />
            <span className="text-slate-400">空闲</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500" />
            <span className="text-slate-400">占用</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-amber-500" />
            <span className="text-slate-400">检修</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full border-2 border-amber-500 border-dashed" />
            <span className="text-slate-400">待检修</span>
          </div>
        </div>
      </div>

      <div className="relative overflow-hidden rounded-xl bg-slate-950 border border-slate-800">
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="w-full h-auto"
          style={{ minHeight: '500px' }}
        >
          <defs>
            <pattern
              id="grid"
              width="40"
              height="40"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 40 0 L 0 0 0 40"
                fill="none"
                stroke="#1e293b"
                strokeWidth="1"
              />
            </pattern>
            <filter id="glow">
              <feGaussianBlur stdDeviation="2" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <rect width={svgWidth} height={svgHeight} fill="url(#grid)" />

          {floorLabs.map((lab) => (
            <LabRoom
              key={lab.id}
              lab={lab}
              devices={labDevicesMap.get(lab.id) || []}
              maintenanceWarningIds={maintenanceWarningIds}
            />
          ))}

          <g transform="translate(650, 520)">
            <rect
              x="0"
              y="0"
              width="120"
              height="60"
              rx="8"
              fill="#1e293b"
              stroke="#475569"
              strokeWidth="2"
              strokeDasharray="4 2"
            />
            <text
              x="60"
              y="28"
              fill="#94a3b8"
              fontSize="12"
              textAnchor="middle"
              fontWeight="500"
            >
              安全出口
            </text>
            <text
              x="60"
              y="45"
              fill="#64748b"
              fontSize="10"
              textAnchor="middle"
            >
              ↓ 楼梯间 ↓
            </text>
          </g>
        </svg>
      </div>

      <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
        <span>提示：点击设备可查看详情并预约，管理员可拖拽调整设备位置</span>
        <span>共 {floorLabs.length} 个实验室 · {Array.from(labDevicesMap.values()).flat().length} 台设备</span>
      </div>
    </div>
  );
}
