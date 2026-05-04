export interface Property {
  id: string;
  title: string;
  description: string;
  type: 'Apartment' | 'House' | 'Villa' | 'Penthouse' | 'Plot' | 'Commercial' | 'Office' | 'Warehouse';
  listingType: 'sale' | 'rent' | 'both';
  status: 'active' | 'sold' | 'rented' | 'pending' | 'draft';
  price: number;
  rentPrice?: number;
  securityDeposit?: number;
  maintenanceFee?: number;
  pricePerSqft?: number;
  priceNegotiable?: boolean;
  area: { sqft: number; marla?: number; kanal?: number };
  coveredArea?: number;
  bedrooms: number;
  bathrooms: number;
  parking: number;
  floor?: number;
  totalFloors?: number;
  yearBuilt: number;
  furnishing: 'unfurnished' | 'semi-furnished' | 'fully-furnished';
  location: {
    address: string;
    area: string;
    city: string;
    province: string;
    coordinates: { lat: number; lng: number };
  };
  features: string[];
  images: string[];
  floorPlanImage?: string;
  videoUrl?: string;
  agentId: string;
  isFeatured: boolean;
  views: number;
  saves: number;
  listedAt: string;
  priceHistory: Array<{ date: string; price: number }>;
  internalNotes?: string;
}

export interface Agent {
  id: string;
  name: string;
  designation: string;
  agency: string;
  city: string;
  areas: string[];
  specializations: string[];
  languages: string[];
  phone: string;
  email: string;
  whatsapp: string;
  bio: string;
  rating: number;
  reviewCount: number;
  propertiesListed: number;
  dealsClosed: number;
  yearsActive: number;
  isVerified: boolean;
  certifications: string[];
  avatar?: string;
  joinedAt: string;
}

export interface Booking {
  id: string;
  propertyId: string;
  agentId: string;
  userName: string;
  userPhone: string;
  userEmail: string;
  preferredDate: string;
  preferredTime: string;
  viewingType: 'in-person' | 'virtual';
  message?: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  createdAt: string;
  notes?: string;
}

export interface Enquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  propertyId?: string;
  message: string;
  status: 'new' | 'read' | 'replied';
  createdAt: string;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: 'Market Trends' | 'Investment Tips' | 'Area Guides' | 'Legal' | 'Renovation' | 'Expat Guide';
  thumbnail: string;
  author: { name: string; avatar?: string; designation: string };
  tags: string[];
  readTime: number;
  views: number;
  status: 'published' | 'draft';
  publishedAt: string;
}

export interface Project {
  id: string;
  name: string;
  developer: string;
  location: string;
  city: string;
  unitsAvailable: number;
  startingPrice: number;
  completionDate: string;
  status: 'new-launch' | 'pre-launch' | 'under-construction' | 'completed';
  description: string;
  image: string;
  amenities: string[];
}

export interface SavedSearch {
  id: string;
  name: string;
  filters: Record<string, unknown>;
  resultCount: number;
  createdAt: string;
}

export interface SiteSettings {
  siteName: string;
  tagline: string;
  contactEmail: string;
  contactPhone: string;
  whatsapp: string;
  address: string;
  socialFacebook: string;
  socialInstagram: string;
  socialLinkedIn: string;
  socialYoutube: string;
  heroHeading: string;
  heroSubheading: string;
  featuredPropertyIds: string[];
  statsProperties: number;
  statsFamilies: number;
  statsAgents: number;
  statsCities: number;
  metaTitle: string;
  metaDescription: string;
  analyticsId: string;
}
