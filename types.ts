export enum AlertCategory {
  TRAFFIC = 'TRAFFIC',
  WEATHER = 'WEATHER',
  COMMUNITY = 'COMMUNITY',
  SAFETY = 'SAFETY',
  EVENT = 'EVENT',
  LOST_FOUND = 'LOST_FOUND',
  BUSINESS_OFFER = 'BUSINESS_OFFER',
}

export interface Alert {
  id: string;
  category: AlertCategory;
  title: string;
  description: string;
  location: string;
  timestamp: string;
}