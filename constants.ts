
import { LeaveType } from './types';

export const LEAVE_TYPE_OPTIONS = [
  { value: LeaveType.VACATION, label: 'Congés Payés' },
  { value: LeaveType.SICK, label: 'Congé Maladie' },
  { value: LeaveType.PERSONAL, label: 'Raison Personnelle' },
  { value: LeaveType.CUSTOM, label: 'Autre (préciser)' },
];

export const MANAGERS = [
  { value: '', label: 'Sélectionnez un demandeur' },
  { value: 'WASSIM MELKI', label: 'WASSIM MELKI' },
  { value: 'MAKRAM MOHAMED', label: 'MAKRAM MOHAMED' },
];

export const DEPARTMENTS = [
  { value: '', label: 'Sélectionnez un département' },
  { value: 'BUREAU', label: 'BUREAU' },
  { value: 'ATELIER', label: 'ATELIER' },
  { value: 'SDMO', label: 'SDMO' },
  { value: 'ELECTRICITE', label: 'ELECTRICITE' },
];