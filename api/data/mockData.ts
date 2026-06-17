import type { Lab, Device, Material, Booking, Experiment, User, LabType } from '../types.js';

const today = new Date();
const formatDate = (d: Date) => d.toISOString().split('T')[0];
const formatDateTime = (d: Date) => d.toISOString();

const addDays = (d: Date, days: number) => {
  const result = new Date(d);
  result.setDate(result.getDate() + days);
  return result;
};

const addHours = (d: Date, hours: number) => {
  const result = new Date(d);
  result.setHours(result.getHours() + hours);
  return result;
};

const setTime = (d: Date, hour: number, minute: number = 0) => {
  const result = new Date(d);
  result.setHours(hour, minute, 0, 0);
  return result;
};

export const labs: Lab[] = [
  { id: 'lab-p-1', name: '物理实验室 A1', type: 'physics', floor: 1, roomNumber: '101', position: { x: 50, y: 50, width: 320, height: 220 }, devices: ['d1', 'd2', 'd3'] },
  { id: 'lab-p-2', name: '物理实验室 A2', type: 'physics', floor: 1, roomNumber: '102', position: { x: 420, y: 50, width: 320, height: 220 }, devices: ['d4', 'd5'] },
  { id: 'lab-p-3', name: '光学实验室 A3', type: 'physics', floor: 1, roomNumber: '103', position: { x: 50, y: 320, width: 320, height: 220 }, devices: ['d6', 'd7'] },
  { id: 'lab-c-1', name: '化学实验室 B1', type: 'chemistry', floor: 2, roomNumber: '201', position: { x: 50, y: 50, width: 320, height: 220 }, devices: ['d8', 'd9'] },
  { id: 'lab-c-2', name: '分析化学 B2', type: 'chemistry', floor: 2, roomNumber: '202', position: { x: 420, y: 50, width: 320, height: 220 }, devices: ['d10', 'd11'] },
  { id: 'lab-c-3', name: '有机化学 B3', type: 'chemistry', floor: 2, roomNumber: '203', position: { x: 50, y: 320, width: 320, height: 220 }, devices: ['d12', 'd13'] },
  { id: 'lab-b-1', name: '生物实验室 C1', type: 'biology', floor: 3, roomNumber: '301', position: { x: 50, y: 50, width: 320, height: 220 }, devices: ['d14', 'd15'] },
  { id: 'lab-b-2', name: '细胞生物学 C2', type: 'biology', floor: 3, roomNumber: '302', position: { x: 420, y: 50, width: 320, height: 220 }, devices: ['d16', 'd17'] },
  { id: 'lab-co-1', name: '算力中心 D1', type: 'computing', floor: 3, roomNumber: '303', position: { x: 50, y: 320, width: 690, height: 220 }, devices: ['d18', 'd19', 'd20', 'd21', 'd22'] },
];

const deviceTemplates = [
  { name: '扫描电子显微镜', model: 'SEM-2000', type: 'physics' as LabType, precision: '纳米级', description: '用于材料表面形貌表征，分辨率可达1nm', materials: [{ id: 'm1', name: '液氮', amount: 2 }] },
  { name: 'X射线衍射仪', model: 'XRD-500', type: 'physics' as LabType, precision: '0.001°', description: '用于晶体结构分析和物相鉴定', materials: [{ id: 'm2', name: '靶材', amount: 0.5 }] },
  { name: '原子力显微镜', model: 'AFM-100', type: 'physics' as LabType, precision: '皮米级', description: '用于表面纳米形貌和力学性能表征', materials: [] },
  { name: '拉曼光谱仪', model: 'Raman-Pro', type: 'physics' as LabType, precision: '1cm⁻¹', description: '用于分子结构和化学键分析', materials: [] },
  { name: '等离子体刻蚀机', model: 'ICP-300', type: 'physics' as LabType, precision: '10nm', description: '用于半导体纳米加工', materials: [{ id: 'm3', name: '氩气', amount: 5 }] },
  { name: '气相色谱仪', model: 'GC-7890', type: 'chemistry' as LabType, precision: 'ppb级', description: '用于有机化合物分离和定量分析', materials: [{ id: 'm4', name: '载气', amount: 3 }] },
  { name: '液相色谱仪', model: 'LC-1260', type: 'chemistry' as LabType, precision: 'ppm级', description: '用于复杂混合物的分离分析', materials: [{ id: 'm5', name: '乙腈', amount: 1 }] },
  { name: '质谱分析仪', model: 'MS-6460', type: 'chemistry' as LabType, precision: 'ppm级', description: '用于化合物结构鉴定和分子量测定', materials: [{ id: 'm6', name: '甲醇', amount: 2 }] },
  { name: '红外光谱仪', model: 'IR-Tracer', type: 'chemistry' as LabType, precision: '0.5cm⁻¹', description: '用于有机官能团和结构分析', materials: [] },
  { name: '核磁共振仪', model: 'NMR-400', type: 'chemistry' as LabType, precision: '0.001ppm', description: '用于有机化合物结构解析', materials: [{ id: 'm7', name: '氘代试剂', amount: 0.2 }] },
  { name: '荧光显微镜', model: 'FM-IX83', type: 'biology' as LabType, precision: '200nm', description: '用于活细胞荧光成像观察', materials: [{ id: 'm8', name: '荧光染料', amount: 0.1 }] },
  { name: '共聚焦显微镜', model: 'LSM-900', type: 'biology' as LabType, precision: '100nm', description: '用于高分辨率三维荧光成像', materials: [{ id: 'm8', name: '荧光染料', amount: 0.2 }] },
  { name: '流式细胞仪', model: 'FACS-Aria', type: 'biology' as LabType, precision: '单细胞', description: '用于细胞分选和多参数分析', materials: [{ id: 'm9', name: '抗体', amount: 0.05 }] },
  { name: 'PCR扩增仪', model: 'ProFlex', type: 'biology' as LabType, precision: '0.1°C', description: '用于核酸扩增和基因表达分析', materials: [{ id: 'm10', name: '引物', amount: 0.1 }] },
  { name: '高速离心机', model: 'Optima-XE', type: 'biology' as LabType, precision: '1rpm', description: '用于细胞器分离和样品制备', materials: [] },
  { name: 'GPU计算节点 A100', model: 'NVIDIA-A100', type: 'computing' as LabType, precision: 'FP64 19.5 TFLOPS', description: '高性能AI训练和科学计算节点', materials: [] },
  { name: 'GPU计算节点 H100', model: 'NVIDIA-H100', type: 'computing' as LabType, precision: 'FP64 67 TFLOPS', description: '最新一代高性能计算节点', materials: [] },
  { name: 'CPU计算集群', model: 'Intel-8380', type: 'computing' as LabType, precision: '双路40核', description: '通用高性能计算集群', materials: [] },
  { name: '量子计算模拟器', model: 'QSim-Pro', type: 'computing' as LabType, precision: '32量子比特', description: '用于量子算法仿真验证', materials: [] },
  { name: 'AI训练集群', model: 'DGX-H100', type: 'computing' as LabType, precision: '8卡H100', description: '大规模AI模型训练专用集群', materials: [] },
  { name: '存储阵列', model: 'Pure-Flash', type: 'computing' as LabType, precision: '10PB', description: '高性能全闪存储系统', materials: [] },
  { name: '高速互联交换机', model: 'InfiniBand-400G', type: 'computing' as LabType, precision: '400Gbps', description: '计算节点高速互联网络', materials: [] },
];

const statuses: Array<'available' | 'occupied' | 'maintenance'> = ['available', 'available', 'available', 'available', 'occupied', 'occupied', 'maintenance'];

function getRandomStatus() {
  return statuses[Math.floor(Math.random() * statuses.length)];
}

function getDevicePosition(labPos: { x: number; y: number; width: number; height: number }, index: number, total: number) {
  const padding = 40;
  const usableWidth = labPos.width - padding * 2;
  const usableHeight = labPos.height - padding * 2;
  const cols = Math.ceil(Math.sqrt(total));
  const rows = Math.ceil(total / cols);
  const col = index % cols;
  const row = Math.floor(index / cols);
  return {
    x: labPos.x + padding + (col + 0.5) * (usableWidth / cols),
    y: labPos.y + padding + (row + 0.5) * (usableHeight / rows),
  };
}

export const devices: Device[] = [];
let deviceIndex = 0;

for (const lab of labs) {
  const labDevices = deviceTemplates.filter(d => d.type === lab.type);
  const deviceIds = lab.devices;
  
  for (let i = 0; i < deviceIds.length; i++) {
    const template = labDevices[i % labDevices.length];
    const status = getRandomStatus();
    const maintenanceCycle = 30 + Math.floor(Math.random() * 60);
    const lastMaintenance = addDays(today, -Math.floor(Math.random() * maintenanceCycle));
    const nextMaintenance = addDays(lastMaintenance, maintenanceCycle);
    
    devices.push({
      id: deviceIds[i],
      name: template.name,
      model: template.model,
      labId: lab.id,
      status,
      position: getDevicePosition(lab.position, i, deviceIds.length),
      precision: template.precision,
      description: template.description,
      maintenanceCycle,
      lastMaintenanceDate: formatDate(lastMaintenance),
      nextMaintenanceDate: formatDate(nextMaintenance),
      requiredMaterials: template.materials.map(m => ({
        materialId: m.id,
        materialName: m.name,
        amountPerHour: m.amount,
      })),
    });
    deviceIndex++;
  }
}

export const materials: Material[] = [
  { id: 'm1', name: '液氮', stock: 100, unit: 'L', warningThreshold: 20 },
  { id: 'm2', name: '靶材', stock: 50, unit: '个', warningThreshold: 10 },
  { id: 'm3', name: '氩气', stock: 200, unit: 'L', warningThreshold: 30 },
  { id: 'm4', name: '载气', stock: 150, unit: 'L', warningThreshold: 25 },
  { id: 'm5', name: '乙腈', stock: 80, unit: 'L', warningThreshold: 15 },
  { id: 'm6', name: '甲醇', stock: 120, unit: 'L', warningThreshold: 20 },
  { id: 'm7', name: '氘代试剂', stock: 30, unit: 'mL', warningThreshold: 5 },
  { id: 'm8', name: '荧光染料', stock: 25, unit: 'mL', warningThreshold: 5 },
  { id: 'm9', name: '抗体', stock: 40, unit: 'mg', warningThreshold: 8 },
  { id: 'm10', name: '引物', stock: 60, unit: 'nmol', warningThreshold: 10 },
];

const groups = [
  { id: 'g1', name: '凝聚态物理组' },
  { id: 'g2', name: '量子材料组' },
  { id: 'g3', name: '有机合成组' },
  { id: 'g4', name: '分析化学组' },
  { id: 'g5', name: '细胞生物学组' },
  { id: 'g6', name: '神经科学组' },
  { id: 'g7', name: 'AI计算组' },
  { id: 'g8', name: '高性能计算组' },
];

const users = [
  { id: 'u1', name: '张教授', role: 'groupLeader' as const, groupId: 'g1' },
  { id: 'u2', name: '李研究员', role: 'researcher' as const, groupId: 'g1' },
  { id: 'u3', name: '王博士', role: 'researcher' as const, groupId: 'g2' },
  { id: 'u4', name: '陈教授', role: 'groupLeader' as const, groupId: 'g3' },
  { id: 'u5', name: '刘研究员', role: 'researcher' as const, groupId: 'g4' },
  { id: 'u6', name: '赵教授', role: 'groupLeader' as const, groupId: 'g5' },
  { id: 'u7', name: '孙研究员', role: 'researcher' as const, groupId: 'g6' },
  { id: 'u8', name: '周教授', role: 'groupLeader' as const, groupId: 'g7' },
  { id: 'u9', name: '吴博士', role: 'researcher' as const, groupId: 'g8' },
  { id: 'admin', name: '系统管理员', role: 'admin' as const },
];

export const currentUser: User = users[9];

const experimentNames = [
  '二维材料超导特性研究',
  '拓扑绝缘体输运测量',
  '有机光电材料合成',
  '药物分子对接模拟',
  '细胞信号通路分析',
  '神经元成像实验',
  '大语言模型微调',
  '量子算法仿真',
  '蛋白质结构预测',
  '催化反应动力学',
  '高熵合金制备',
  '纳米光子器件',
];

export const bookings: Booking[] = [];
export const experiments: Experiment[] = [];

const occupiedDevices = devices.filter(d => d.status === 'occupied');
for (let i = 0; i < Math.min(occupiedDevices.length, 8); i++) {
  const device = occupiedDevices[i];
  const user = users[i % users.length];
  const group = groups.find(g => g.id === user.groupId) || groups[0];
  const startTime = setTime(today, 8 + i, 0);
  const endTime = addHours(startTime, 2 + Math.floor(Math.random() * 3));
  const expName = experimentNames[i % experimentNames.length];
  
  const booking: Booking = {
    id: `b${i + 1}`,
    deviceId: device.id,
    userId: user.id,
    userName: user.name,
    groupId: group.id,
    groupName: group.name,
    experimentName: expName,
    startTime: formatDateTime(startTime),
    endTime: formatDateTime(endTime),
    status: 'confirmed',
    materials: device.requiredMaterials.map(rm => ({
      materialId: rm.materialId,
      amount: rm.amountPerHour * ((endTime.getTime() - startTime.getTime()) / (1000 * 60 * 60)),
    })),
    createdAt: formatDateTime(addDays(today, -1)),
  };
  bookings.push(booking);
  
  const progress = Math.min(100, Math.max(0, Math.floor(((today.getTime() - startTime.getTime()) / (endTime.getTime() - startTime.getTime())) * 100)));
  let status: 'waiting' | 'running' | 'completed' = 'waiting';
  if (progress >= 100) status = 'completed';
  else if (progress > 0) status = 'running';
  
  experiments.push({
    id: `e${i + 1}`,
    name: expName,
    groupId: group.id,
    groupName: group.name,
    leader: user.name,
    deviceId: device.id,
    deviceName: device.name,
    startTime: formatDateTime(startTime),
    endTime: formatDateTime(endTime),
    status,
    progress,
  });
}

const idleDevices = devices.filter(d => d.status === 'available');
for (let i = 0; i < Math.min(idleDevices.length, 5); i++) {
  const device = idleDevices[i];
  const user = users[(i + 3) % users.length];
  const group = groups.find(g => g.id === user.groupId) || groups[0];
  const startTime = addHours(setTime(today, 13), i);
  const endTime = addHours(startTime, 2);
  const expName = experimentNames[(i + 5) % experimentNames.length];
  
  const booking: Booking = {
    id: `b${bookings.length + 1}`,
    deviceId: device.id,
    userId: user.id,
    userName: user.name,
    groupId: group.id,
    groupName: group.name,
    experimentName: expName,
    startTime: formatDateTime(startTime),
    endTime: formatDateTime(endTime),
    status: 'confirmed',
    materials: device.requiredMaterials.map(rm => ({
      materialId: rm.materialId,
      amount: rm.amountPerHour * 2,
    })),
    createdAt: formatDateTime(addDays(today, -2)),
  };
  bookings.push(booking);
  
  experiments.push({
    id: `e${experiments.length + 1}`,
    name: expName,
    groupId: group.id,
    groupName: group.name,
    leader: user.name,
    deviceId: device.id,
    deviceName: device.name,
    startTime: formatDateTime(startTime),
    endTime: formatDateTime(endTime),
    status: 'waiting',
    progress: 0,
  });
}
