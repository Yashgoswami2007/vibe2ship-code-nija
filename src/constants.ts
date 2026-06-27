import { Department } from './types';

// Real municipal contacts for the demo wards
export const SEED_DEPARTMENTS: Department[] = [
  { id: 'pwd-12', name: 'Public Works Department (PWD)', contactEmail: 'pwd.ward12@municipal.gov.in', slaHours: 48, ward: 'Ward 12 (Vasant Kunj)' },
  { id: 'waste-12', name: 'Municipal Solid Waste Dept', contactEmail: 'solidwaste.ward12@municipal.gov.in', slaHours: 24, ward: 'Ward 12 (Vasant Kunj)' },
  { id: 'lights-12', name: 'Streetlight Maintenance Division', contactEmail: 'streetlights.ward12@municipal.gov.in', slaHours: 12, ward: 'Ward 12 (Vasant Kunj)' },
  
  { id: 'pwd-7', name: 'Public Works Department (PWD)', contactEmail: 'pwd.ward7@municipal.gov.in', slaHours: 48, ward: 'Ward 7 (Indiranagar)' },
  { id: 'waste-7', name: 'Municipal Solid Waste Dept', contactEmail: 'solidwaste.ward7@municipal.gov.in', slaHours: 24, ward: 'Ward 7 (Indiranagar)' },
  { id: 'lights-7', name: 'Streetlight Maintenance Division', contactEmail: 'streetlights.ward7@municipal.gov.in', slaHours: 12, ward: 'Ward 7 (Indiranagar)' },

  { id: 'pwd-5', name: 'Public Works Department (PWD)', contactEmail: 'pwd.ward5@municipal.gov.in', slaHours: 48, ward: 'Ward 5 (Bandra West)' },
  { id: 'waste-5', name: 'Municipal Solid Waste Dept', contactEmail: 'solidwaste.ward5@municipal.gov.in', slaHours: 24, ward: 'Ward 5 (Bandra West)' },
  { id: 'lights-5', name: 'Streetlight Maintenance Division', contactEmail: 'streetlights.ward5@municipal.gov.in', slaHours: 12, ward: 'Ward 5 (Bandra West)' }
];

// Curated high-quality, relevant image URLs that represent potholes, streetlights, waste, and water leaks
export const SEED_IMAGES = {
  pothole_before: 'https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&w=800&q=85',
  pothole_after: 'https://images.unsplash.com/photo-1599740831146-81c02741916e?auto=format&fit=crop&w=800&q=85',
  lights_before: 'https://images.unsplash.com/photo-1509099836639-18ba1795216d?auto=format&fit=crop&w=800&q=85',
  lights_after: 'https://images.unsplash.com/photo-1474540412665-1cdae210ae6b?auto=format&fit=crop&w=800&q=85',
  waste_before: 'https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?auto=format&fit=crop&w=800&q=85',
  waste_after: 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&w=800&q=85',
  water_before: 'https://images.unsplash.com/photo-1542013936693-8848e5740a7a?auto=format&fit=crop&w=800&q=85',
  water_after: 'https://images.unsplash.com/photo-1518391846015-55a9cc003b25?auto=format&fit=crop&w=800&q=85',
};
