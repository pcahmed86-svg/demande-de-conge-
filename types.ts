export enum LeaveType {
  VACATION = 'VACATION',
  SICK = 'SICK',
  PERSONAL = 'PERSONAL',
  CUSTOM = 'CUSTOM',
}

export interface LeaveRequest {
  managerName: string;
  employeeName: string;
  employeeFunction: string;
  employeeGroup: string;
  leaveType: LeaveType;
  customLeaveTypeDetails?: string;
  startDate: string;
  endDate: string;
  numberOfDays: number;
  justification: string;
}