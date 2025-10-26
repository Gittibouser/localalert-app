
export enum AlertCategory {
  TRAFFIC = 'TRAFFIC',
  WEATHER = 'WEATHER',
  COMMUNITY = 'COMMUNITY',
  SAFETY = 'SAFETY',
  EVENT = 'EVENT',
}

export interface Alert {
  id: string;
  category: AlertCategory;
  title: string;
  description: string;
  location: string;
  timestamp: string;
}
