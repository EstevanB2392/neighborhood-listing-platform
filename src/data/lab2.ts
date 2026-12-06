import type { Property, Sponsor } from "@/types";

export const properties: Property[] = [
  {
    id: "elm-101", address: "123 Elm Street", city: "Los Angeles",
    price: 725000, bedrooms: 3, bathrooms: 2,
    imageUrl: "/lab2/house-placeholder.svg",
    imageAlt: "Illustrated house placeholder; not a photograph of 123 Elm Street",
    description: "A fictional three-bedroom home used to demonstrate listing cards and search filters.",
  },
  {
    id: "oak-102", address: "456 Oak Avenue", city: "Pasadena",
    price: 850000, bedrooms: 4, bathrooms: 3,
    imageUrl: "/lab2/house-placeholder.svg",
    imageAlt: "Illustrated house placeholder; not a photograph of 456 Oak Avenue",
    description: "A fictional four-bedroom home used to demonstrate a larger property and price filtering.",
  },
  {
    id: "pine-103", address: "789 Pine Lane", city: "Los Angeles",
    price: 540000, bedrooms: 2, bathrooms: 1,
    imageUrl: "/lab2/house-placeholder.svg",
    imageAlt: "Illustrated house placeholder; not a photograph of 789 Pine Lane",
    description: "A fictional two-bedroom home used to demonstrate a lower-priced listing.",
  },
];

export const sponsor: Sponsor = {
  id: "community-market", name: "Community Market",
  description: "A fictional neighborhood business supporting this component demonstration.",
  href: "#sponsor-details",
};
