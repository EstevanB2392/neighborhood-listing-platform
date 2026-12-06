export type Property = {
  id: string;
  address: string;
  city: string;
  price: number;
  bedrooms: number;
  bathrooms: number;
  imageUrl: string;
  imageAlt: string;
  description: string;
};

export type Sponsor = {
  id: string;
  name: string;
  description: string;
  href: string;
};

export type PropertyFilters = {
  city: string;
  minBedrooms: number;
  maxPrice: number | null;
};
