## 1. 架构设计

```mermaid
graph TB
    subgraph "前端 (端口 3831)"
        A1["React 18 + TypeScript"]
        A2["Vite 构建工具"]
        A3["TailwindCSS 样式"]
        A4["Zustand 状态管理"]
        A5["React Router 路由"]
        A6["Lucide React 图标"]
        A7["原生拖拽 API"]
    end
    
    subgraph "后端 (端口 8831)"
        B1["Express 4"]
        B2["TypeScript + tsx"]
        B3["CORS 跨域"]
        B4["RESTful API"]
    end
    
    subgraph "数据层"
        C1["内存数据存储"]
        C2["Mock 数据"]
    end
    
    subgraph "交互层"
        D1["HTTP 请求 (fetch)"]
        D2["WebSocket (可选)"]
    end
    
    A1 --> D1
    D1 --> B1
    B1 --> C1
    C1 --> C2
    
    style A1 fill:#60A5FA,stroke:#3B82F6,color:#fff
    style B1 fill:#34D399,stroke:#10B981,color:#fff
    style C1 fill:#F472B6,stroke:#EC4899,color:#fff
```

## 2. 技术描述

- **前端技术栈**：React@18.3.1 + TypeScript@5.8 + Vite@6.3 + TailwindCSS@3.4
- **状态管理**：Zustand@5.0.3（轻量级状态管理，无需 Provider 包裹）
- **路由管理**：React Router DOM@7.3
- **图标库**：Lucide React@0.511.0
- **样式工具**：clsx + tailwind-merge（条件类名合并）
- **后端技术栈**：Express@4.21 + TypeScript + tsx（直接运行 TS）
- **跨域处理**：cors@2.8.5
- **开发工具**：concurrently（前后端并行启动）+ nodemon（后端热重载）
- **数据存储**：内存存储 + Mock 数据（无数据库依赖）

## 3. 路由定义

| 路由路径 | 页面名称 | 用途说明 |
|----------|----------|----------|
| `/` | 首页仪表盘 | 当日实验组进度、数据统计、检修提醒 |
| `/layout` | 实验室平面图 | 全园区楼层布局、设备状态展示 |
| `/booking/:deviceId` | 设备预约 | 时段选择、冲突校验、耗材校验 |
| `/schedule` | 排班管理 | 拖拽式时间轴排班、调整预约 |
| `/devices` | 设备管理 | 设备列表、检修周期设置 |

## 4. API 定义

### 4.1 类型定义

```typescript
// 实验室类型
type LabType = 'physics' | 'chemistry' | 'biology' | 'computing';

// 设备状态
type DeviceStatus = 'idle' | 'occupied' | 'maintenance';

// 预约状态
type BookingStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed';

// 实验进度状态
type ExperimentStatus = 'waiting' | 'running' | 'paused' | 'completed';

interface Lab {
  id: string;
  name: string;
  type: LabType;
  floor: number;
  position: { x: number; y: number; width: number; height: number };
  devices: string[];
}

interface Device {
  id: string;
  name: string;
  model: string;
  labId: string;
  status: DeviceStatus;
  position: { x: number; y: number };
  maintenanceCycle: number; // 天
  lastMaintenance: string; // ISO date
  nextMaintenance: string; // ISO date
  requiredMaterials: MaterialRequirement[];
}

interface MaterialRequirement {
  materialId: string;
  materialName: string;
  amountPerHour: number;
}

interface Material {
  id: string;
  name: string;
  stock: number;
  unit: string;
  warningThreshold: number;
}

interface Booking {
  id: string;
  deviceId: string;
  userId: string;
  userName: string;
  groupId: string;
  groupName: string;
  experimentName: string;
  startTime: string;
  endTime: string;
  status: BookingStatus;
  materials: { materialId: string; amount: number }[];
  createdAt: string;
}

interface Experiment {
  id: string;
  name: string;
  groupId: string;
  groupName: string;
  leader: string;
  deviceId: string;
  deviceName: string;
  startTime: string;
  endTime: string;
  status: ExperimentStatus;
  progress: number; // 0-100
}

interface User {
  id: string;
  name: string;
  role: 'researcher' | 'admin' | 'groupLeader';
  groupId?: string;
}
```

### 4.2 API 接口列表

| 方法 | 路径 | 描述 | 请求参数 | 响应 |
|------|------|------|----------|------|
| GET | `/api/labs` | 获取所有实验室列表 | - | `Lab[]` |
| GET | `/api/labs/:floor` | 按楼层获取实验室 | floor: number | `Lab[]` |
| GET | `/api/devices` | 获取所有设备 | labId? (可选) | `Device[]` |
| GET | `/api/devices/:id` | 获取设备详情 | id: string | `Device & { lab: Lab }` |
| GET | `/api/devices/:id/availability` | 获取设备可用时段 | date: string | `{ available: TimeSlot[], booked: Booking[] }` |
| POST | `/api/bookings/check` | 预约校验 | `{ deviceId, startTime, endTime, materials }` | `{ available: boolean, conflicts: string[], materialWarnings: string[] }` |
| POST | `/api/bookings` | 创建预约 | `BookingCreate` | `Booking` |
| GET | `/api/bookings` | 获取预约列表 | date?, deviceId?, groupId? | `Booking[]` |
| PUT | `/api/bookings/:id` | 更新预约（拖拽调整） | `{ startTime, endTime }` | `Booking` |
| DELETE | `/api/bookings/:id` | 取消预约 | - | `{ success: boolean }` |
| GET | `/api/experiments/today` | 获取今日实验组 | - | `Experiment[]` |
| GET | `/api/materials` | 获取耗材列表 | - | `Material[]` |
| GET | `/api/stats` | 获取统计数据 | - | `StatsResponse` |
| GET | `/api/maintenance/warnings` | 获取检修提醒 | days?: number | `Device[]` |
| GET | `/api/users/current` | 获取当前用户 | - | `User` |

### 4.3 预约校验响应示例

```typescript
interface BookingCheckResponse {
  available: boolean;
  conflicts: {
    type: 'time' | 'material';
    message: string;
    details?: any;
  }[];
  suggestedSlots?: {
    startTime: string;
    endTime: string;
  }[];
}
```

## 5. 服务器架构图

```mermaid
graph TD
    subgraph "Express 服务器 (8831)"
        A["API 入口 (server.ts)"] --> B["CORS 中间件"]
        B --> C["JSON 解析中间件"]
        C --> D["路由分发器"]
        
        D --> E["实验室路由 /api/labs"]
        D --> F["设备路由 /api/devices"]
        D --> G["预约路由 /api/bookings"]
        D --> H["实验组路由 /api/experiments"]
        D --> I["耗材路由 /api/materials"]
        D --> J["统计路由 /api/stats"]
        
        E --> K["数据存储层 (memory)"]
        F --> K
        G --> K
        H --> K
        I --> K
        J --> K
        
        K --> L["Mock 数据初始化"]
        
        G --> M["预约校验服务"]
        M --> N["时长冲突检测"]
        M --> O["耗材储备检测"]
    end
    
    style A fill:#0F172A,stroke:#1E40AF,color:#fff
    style M fill:#DC2626,stroke:#B91C1C,color:#fff
```

## 6. 数据模型

### 6.1 ER 图

```mermaid
erDiagram
    LAB ||--o{ DEVICE : contains
    LAB {
        string id PK
        string name
        string type
        int floor
        json position
    }
    
    DEVICE ||--o{ BOOKING : has
    DEVICE {
        string id PK
        string name
        string model
        string labId FK
        string status
        json position
        int maintenanceCycle
        date lastMaintenance
        date nextMaintenance
    }
    
    USER ||--o{ BOOKING : creates
    USER {
        string id PK
        string name
        string role
        string groupId FK
    }
    
    GROUP ||--o{ USER : has
    GROUP {
        string id PK
        string name
    }
    
    BOOKING }o--|| MATERIAL : uses
    BOOKING {
        string id PK
        string deviceId FK
        string userId FK
        string groupId FK
        string experimentName
        datetime startTime
        datetime endTime
        string status
    }
    
    MATERIAL {
        string id PK
        string name
        int stock
        string unit
        int warningThreshold
    }
    
    EXPERIMENT ||--|| BOOKING : based_on
    EXPERIMENT {
        string id PK
        string name
        string groupId FK
        string deviceId FK
        datetime startTime
        datetime endTime
        string status
        int progress
    }
```

### 6.2 初始 Mock 数据结构

```typescript
// 楼层配置
const FLOORS = [1, 2, 3];

// 实验室数据 - 每层配置不同类型
const LABS: Lab[] = [
  // 1楼 - 物理实验室
  { id: 'lab-p-1', name: '物理实验室 A1', type: 'physics', floor: 1, position: { x: 50, y: 50, width: 300, height: 200 }, devices: ['d1', 'd2', 'd3'] },
  { id: 'lab-p-2', name: '物理实验室 A2', type: 'physics', floor: 1, position: { x: 400, y: 50, width: 300, height: 200 }, devices: ['d4', 'd5'] },
  // 2楼 - 化学实验室
  { id: 'lab-c-1', name: '化学实验室 B1', type: 'chemistry', floor: 2, position: { x: 50, y: 50, width: 300, height: 200 }, devices: ['d6', 'd7'] },
  { id: 'lab-c-2', name: '化学实验室 B2', type: 'chemistry', floor: 2, position: { x: 400, y: 50, width: 300, height: 200 }, devices: ['d8', 'd9'] },
  // 3楼 - 生物 + 算力
  { id: 'lab-b-1', name: '生物实验室 C1', type: 'biology', floor: 3, position: { x: 50, y: 50, width: 300, height: 200 }, devices: ['d10', 'd11'] },
  { id: 'lab-co-1', name: '算力中心 D1', type: 'computing', floor: 3, position: { x: 400, y: 50, width: 300, height: 200 }, devices: ['d12', 'd13', 'd14', 'd15'] },
];

// 设备状态分布
// 60% 空闲, 30% 占用, 10% 检修
const DEVICE_STATUSES: DeviceStatus[] = ['idle', 'idle', 'idle', 'occupied', 'occupied', 'maintenance'];
```

## 7. 前端状态管理设计

使用 Zustand 创建单一 store 管理所有状态：

```typescript
interface AppState {
  // 数据
  labs: Lab[];
  devices: Device[];
  bookings: Booking[];
  experiments: Experiment[];
  materials: Material[];
  maintenanceWarnings: Device[];
  currentUser: User | null;
  
  // UI 状态
  currentFloor: number;
  selectedDevice: Device | null;
  showBookingModal: boolean;
  stats: StatsData | null;
  
  // 操作方法
  fetchData: () => Promise<void>;
  setCurrentFloor: (floor: number) => void;
  selectDevice: (device: Device | null) => void;
  createBooking: (data: BookingCreate) => Promise<Booking>;
  updateBooking: (id: string, data: BookingUpdate) => Promise<Booking>;
  checkBooking: (data: BookingCheck) => Promise<BookingCheckResponse>;
  loadTodayExperiments: () => Promise<void>;
  loadStats: () => Promise<void>;
}
```

## 8. 核心业务逻辑

### 8.1 时段冲突检测算法

```typescript
function hasTimeConflict(
  existingBookings: Booking[],
  newStartTime: Date,
  newEndTime: Date,
  excludeBookingId?: string
): boolean {
  return existingBookings.some(booking => {
    if (excludeBookingId && booking.id === excludeBookingId) return false;
    if (booking.status === 'cancelled') return false;
    
    const start = new Date(booking.startTime);
    const end = new Date(booking.endTime);
    
    // 检查时间重叠
    return !(newEndTime <= start || newStartTime >= end);
  });
}
```

### 8.2 耗材检测算法

```typescript
function checkMaterialAvailability(
  deviceId: string,
  startTime: Date,
  endTime: Date,
  materials: Material[],
  bookings: Booking[]
): { sufficient: boolean; warnings: string[] } {
  const durationHours = (endTime.getTime() - startTime.getTime()) / (1000 * 60 * 60);
  const warnings: string[] = [];
  
  // 获取设备所需耗材
  const device = devices.find(d => d.id === deviceId);
  if (!device) return { sufficient: false, warnings: ['设备不存在'] };
  
  // 计算同时段其他预约的耗材使用量
  const concurrentBookings = bookings.filter(b => {
    if (b.status === 'cancelled') return false;
    const bStart = new Date(b.startTime);
    const bEnd = new Date(b.endTime);
    return !(endTime <= bStart || startTime >= bEnd);
  });
  
  for (const req of device.requiredMaterials) {
    const material = materials.find(m => m.id === req.materialId);
    if (!material) {
      warnings.push(`耗材 ${req.materialName} 不存在`);
      continue;
    }
    
    // 计算已有预约的耗材用量
    const usedAmount = concurrentBookings.reduce((sum, b) => {
      const bMaterials = b.materials.find(m => m.materialId === req.materialId);
      return sum + (bMaterials?.amount || 0);
    }, 0);
    
    // 本次预约需要的用量
    const neededAmount = req.amountPerHour * durationHours;
    const totalNeeded = usedAmount + neededAmount;
    
    if (totalNeeded > material.stock) {
      warnings.push(
        `耗材 ${material.name} 库存不足，需要 ${neededAmount}${material.unit}，` +
        `当前可用 ${material.stock - usedAmount}${material.unit}`
      );
    } else if (material.stock - totalNeeded < material.warningThreshold) {
      warnings.push(
        `耗材 ${material.name} 库存即将耗尽，剩余 ${material.stock - totalNeeded}${material.unit}`
      );
    }
  }
  
  return { sufficient: warnings.length === 0, warnings };
}
```

### 8.3 检修周期提醒算法

```typescript
function getMaintenanceWarnings(devices: Device[], daysThreshold: number = 7): Device[] {
  const now = new Date();
  const thresholdDate = new Date(now.getTime() + daysThreshold * 24 * 60 * 60 * 1000);
  
  return devices.filter(device => {
    const nextMaintenance = new Date(device.nextMaintenance);
    return nextMaintenance <= thresholdDate;
  }).sort((a, b) => 
    new Date(a.nextMaintenance).getTime() - new Date(b.nextMaintenance).getTime()
  );
}
```

## 9. 前端组件结构

```
src/
├── components/
│   ├── layout/
│   │   ├── Header.tsx          # 顶部导航
│   │   └── Sidebar.tsx         # 侧边导航
│   ├── dashboard/
│   │   ├── StatsCard.tsx       # 统计卡片
│   │   ├── ExperimentTimeline.tsx # 实验组时间轴
│   │   └── MaintenanceAlert.tsx # 检修提醒
│   ├── floorplan/
│   │   ├── FloorSelector.tsx   # 楼层选择器
│   │   ├── FloorPlanSVG.tsx    # 楼层平面图 SVG
│   │   ├── LabRoom.tsx         # 实验室区域组件
│   │   ├── DeviceMarker.tsx    # 设备标记点
│   │   └── DeviceTooltip.tsx   # 设备详情弹窗
│   ├── booking/
│   │   ├── TimeSlotPicker.tsx  # 时段选择器
│   │   ├── MaterialList.tsx    # 耗材列表
│   │   ├── BookingModal.tsx    # 预约弹窗
│   │   └── ConflictWarning.tsx # 冲突警告
│   └── schedule/
│       ├── TimelineHeader.tsx  # 时间轴头部
│       ├── TimelineGrid.tsx    # 时间轴网格
│       ├── BookingBlock.tsx    # 预约块（可拖拽）
│       └── ResizeHandle.tsx    # 拖拽调整手柄
├── store/
│   └── useAppStore.ts          # Zustand store
├── types/
│   └── index.ts                # 类型定义
├── pages/
│   ├── Dashboard.tsx           # 首页仪表盘
│   ├── FloorPlan.tsx           # 平面图页
│   ├── Booking.tsx             # 预约页
│   ├── Schedule.tsx            # 排班页
│   └── Devices.tsx             # 设备管理页
└── services/
    └── api.ts                  # API 封装
```

## 10. 拖拽交互实现

### 10.1 排班拖拽（基于原生 HTML5 Drag API）

- 预约块设置 `draggable="true"`
- `dragstart` 事件存储预约 ID 和原始时间
- `dragover` 事件计算目标时间位置，显示预览
- `drop` 事件触发 API 更新预约时间
- 实时冲突检测，冲突时显示红色边框

### 10.2 时段选择拖拽

- 鼠标按下记录开始时间
- 鼠标移动更新结束时间，实时高亮选择区域
- 鼠标松开完成选择，触发校验
- 支持左右边缘拖拽调整时长

### 10.3 设备点位拖拽（仅管理员）

- 长按设备点位进入拖拽模式
- 拖拽调整设备在平面图上的位置
- 松开后保存新位置坐标
