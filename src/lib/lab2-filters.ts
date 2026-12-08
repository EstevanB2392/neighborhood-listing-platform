import type { Property, PropertyFilters } from "@/types";

export function parseMaxPrice(raw: string): number | null {
  if (!raw.trim()) return null;
  const price = Number(raw);
  if (!Number.isFinite(price) || price <= 0) {
    throw new Error("Enter a maximum price greater than zero, or leave it blank for any price.");
  }
  return price;
}

export function filterProperties(properties: Property[], filters: PropertyFilters): Property[] {
  return properties.filter((property) =>
    (!filters.city || property.city === filters.city) &&
    property.bedrooms >= filters.minBedrooms &&
    (filters.maxPrice === null || property.price <= filters.maxPrice));
}
