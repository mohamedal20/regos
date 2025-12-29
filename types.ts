export enum Category {
  Cleaning = 'Cleaning',
  Office = 'Office',
  Pantry = 'Pantry',
  Maintenance = 'Maintenance',
  Other = 'Other',
}

export enum Priority {
  Low = 'Low',
  Medium = 'Medium',
  High = 'High',
}

export interface MissingItem {
  id: string;
  name: string;
  category: Category;
  quantity: number;
  priority: Priority;
  dateRecorded: string;
  notes: string;
}

export enum ReservationType {
  PrivateOffice = 'Private Office',
  MeetingRoom = 'Meeting Room',
  Lounge = 'Lounge',
}

export interface Reservation {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  type: ReservationType;
  roomNumber: string;
  date: string;
  startTime: string;
  endTime: string;
  notes: string;
}

// Type definition for the global jsPDF object loaded via CDN
export interface JsPDFGlobal {
  jsPDF: any;
}
