import { useState, useRef } from 'react';
import { Cpu, GripVertical } from 'lucide-react';
import type { Device } from '../../types';
import { DEVICE_STATUS_COLORS } from '../../types';
import { useAppStore } from '../../store/useAppStore';
import { cn } from '../../lib/utils';

interface DeviceMarkerProps {
  device: Device;
  isMaintenanceWarning?: boolean;
}

export function DeviceMarker({ device, isMaintenanceWarning }: DeviceMarkerProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const markerRef = useRef<HTMLDivElement>(null);
  const dragOffset = useRef({ x: 0, y: 0 });

  const { selectDevice, setShowBookingModal, updateDevicePosition, currentUser } = useAppStore();
  const statusColor = DEVICE_STATUS_COLORS[device.status];
  const isAdmin = currentUser?.role === 'admin';

  const handleClick = () => {
    if (!isDragging) {
      selectDevice(device);
      setShowBookingModal(true);
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!isAdmin) return;
    e.preventDefault();
    const rect = markerRef.current?.getBoundingClientRect();
    if (rect) {
      dragOffset.current = {
        x: e.clientX - rect.left - rect.width / 2,
        y: e.clientY - rect.top - rect.height / 2,
      };
    }

    let moveTimeout: NodeJS.Timeout;
    let hasMoved = false;

    const handleMouseMove = (e: MouseEvent) => {
      if (!hasMoved) {
        hasMoved = true;
        setIsDragging(true);
      }

      const svg = markerRef.current?.closest('svg');
      if (svg) {
        const pt = svg.createSVGPoint();
        pt.x = e.clientX - dragOffset.current.x;
        pt.y = e.clientY - dragOffset.current.y;
        const svgP = pt.matrixTransform(svg.getScreenCTM()?.inverse());
        
        markerRef.current?.style.setProperty('--drag-x', `${svgP.x}px`);
        markerRef.current?.style.setProperty('--drag-y', `${svgP.y}px`);
      }
    };

    const handleMouseUp = () => {
      clearTimeout(moveTimeout);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);

      if (isDragging && markerRef.current) {
        const x = parseFloat(markerRef.current.style.getPropertyValue('--drag-x') || '0');
        const y = parseFloat(markerRef.current.style.getPropertyValue('--drag-y') || '0');
        if (x && y) {
          updateDevicePosition(device.id, x, y);
        }
      }

      setTimeout(() => setIsDragging(false), 50);
    };

    moveTimeout = setTimeout(() => {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }, 150);
  };

  return (
    <g
      ref={markerRef as any}
      transform={`translate(${device.position.x}, ${device.position.y})`}
      onMouseEnter={() => {
        setIsHovered(true);
        setShowTooltip(true);
      }}
      onMouseLeave={() => {
        setIsHovered(false);
        setShowTooltip(false);
      }}
      onClick={handleClick}
      onMouseDown={isAdmin ? handleMouseDown : undefined}
      className={cn(
        'cursor-pointer transition-transform duration-200',
        isHovered && 'scale-125',
        isDragging && 'opacity-70 cursor-grabbing',
        isAdmin && 'cursor-grab'
      )}
    >
      {isMaintenanceWarning && (
        <circle
          cx="0"
          cy="0"
          r="18"
          fill="none"
          stroke="#f59e0b"
          strokeWidth="2"
          className="animate-pulse"
          strokeDasharray="4 2"
        />
      )}

      <circle
        cx="0"
        cy="0"
        r="14"
        className={cn(
          statusColor.bg,
          'transition-all duration-300',
          isHovered && 'ring-4 ring-white/20'
        )}
        fill={
          device.status === 'available'
            ? '#22c55e'
            : device.status === 'occupied'
            ? '#3b82f6'
            : '#f59e0b'
        }
      />

      <foreignObject x="-10" y="-10" width="20" height="20">
        <div className="w-full h-full flex items-center justify-center">
          <Cpu className="w-4 h-4 text-white" />
        </div>
      </foreignObject>

      {isAdmin && isHovered && (
        <foreignObject x="-8" y="-26" width="16" height="16">
          <div className="w-full h-full flex items-center justify-center bg-slate-800 rounded">
            <GripVertical className="w-3 h-3 text-slate-400" />
          </div>
        </foreignObject>
      )}

      {showTooltip && (
        <foreignObject x="20" y="-40" width="220" height="100">
          <div className="bg-slate-900 border border-slate-700 rounded-lg p-3 shadow-xl backdrop-blur-sm animate-fadeIn">
            <div className="flex items-center gap-2 mb-2">
              <div
                className="w-2 h-2 rounded-full"
                style={{
                  backgroundColor:
                    device.status === 'available'
                      ? '#22c55e'
                      : device.status === 'occupied'
                      ? '#3b82f6'
                      : '#f59e0b',
                }}
              />
              <span className="font-semibold text-white text-sm">{device.name}</span>
            </div>
            <p className="text-xs text-slate-400 mb-1">型号：{device.model}</p>
            <div className="flex items-center gap-2">
              <span
                className={cn(
                  'px-2 py-0.5 rounded text-xs font-medium',
                  statusColor.bg,
                  statusColor.text
                )}
              >
                {statusColor.label}
              </span>
              {isMaintenanceWarning && (
                <span className="px-2 py-0.5 rounded text-xs font-medium bg-amber-500/20 text-amber-400">
                  待检修
                </span>
              )}
            </div>
            {isAdmin && (
              <p className="text-xs text-slate-500 mt-2">点击预约 · 拖拽移动</p>
            )}
          </div>
        </foreignObject>
      )}
    </g>
  );
}
