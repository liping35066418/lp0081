import type { Lab, Device } from '../../types';
import { LAB_TYPE_COLORS, DEVICE_STATUS_COLORS } from '../../types';
import { DeviceMarker } from './DeviceMarker';
import { useAppStore } from '../../store/useAppStore';
import { cn } from '../../lib/utils';

interface LabRoomProps {
  lab: Lab;
  devices: Device[];
  maintenanceWarningIds: Set<string>;
}

export function LabRoom({ lab, devices, maintenanceWarningIds }: LabRoomProps) {
  const { selectDevice, setShowBookingModal } = useAppStore();
  const typeColor = LAB_TYPE_COLORS[lab.type];

  const getStatusCounts = () => {
    const counts = { available: 0, occupied: 0, maintenance: 0 };
    devices.forEach((d) => {
      counts[d.status]++;
    });
    return counts;
  };

  const statusCounts = getStatusCounts();

  return (
    <g
      onClick={() => {
        selectDevice(null);
        setShowBookingModal(true);
      }}
      className="cursor-pointer"
    >
      <rect
        x={lab.position.x}
        y={lab.position.y}
        width={lab.position.width}
        height={lab.position.height}
        rx="12"
        className={cn(typeColor.bg, 'transition-all duration-300 hover:opacity-80')}
        fill={
          lab.type === 'physics'
            ? 'rgba(59, 130, 246, 0.1)'
            : lab.type === 'chemistry'
            ? 'rgba(16, 185, 129, 0.1)'
            : lab.type === 'biology'
            ? 'rgba(239, 68, 68, 0.1)'
            : 'rgba(139, 92, 246, 0.1)'
        }
        stroke={
          lab.type === 'physics'
            ? '#3b82f6'
            : lab.type === 'chemistry'
            ? '#10b981'
            : lab.type === 'biology'
            ? '#ef4444'
            : '#8b5cf6'
        }
        strokeWidth="2"
      />

      <rect
        x={lab.position.x}
        y={lab.position.y}
        width={lab.position.width}
        height="36"
        rx="12"
        fill={
          lab.type === 'physics'
            ? 'rgba(59, 130, 246, 0.3)'
            : lab.type === 'chemistry'
            ? 'rgba(16, 185, 129, 0.3)'
            : lab.type === 'biology'
            ? 'rgba(239, 68, 68, 0.3)'
            : 'rgba(139, 92, 246, 0.3)'
        }
      />

      <text
        x={lab.position.x + 16}
        y={lab.position.y + 24}
        fill="white"
        fontSize="14"
        fontWeight="600"
      >
        {lab.name}
      </text>

      <g transform={`translate(${lab.position.x + lab.position.width - 100}, ${lab.position.y + 10})`}>
        <g transform="translate(0, 0)">
          <circle cx="6" cy="8" r="4" fill="#22c55e" />
          <text x="16" y="12" fill="#94a3b8" fontSize="11">
            {statusCounts.available} 空闲
          </text>
        </g>
        <g transform="translate(55, 0)">
          <circle cx="6" cy="8" r="4" fill="#3b82f6" />
          <text x="16" y="12" fill="#94a3b8" fontSize="11">
            {statusCounts.occupied} 占用
          </text>
        </g>
      </g>

      {devices.map((device) => (
        <DeviceMarker
          key={device.id}
          device={device}
          isMaintenanceWarning={maintenanceWarningIds.has(device.id)}
        />
      ))}

      <text
        x={lab.position.x + 16}
        y={lab.position.y + lab.position.height - 12}
        fill="#64748b"
        fontSize="11"
      >
        {typeColor.label}实验室 · {devices.length} 台设备
      </text>
    </g>
  );
}
