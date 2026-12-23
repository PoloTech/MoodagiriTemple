import { siteConfig } from "../../../site-config";

export interface VisitInfoField {
  value: string | null;
  isPlaceholder: boolean;
}

export const location: VisitInfoField = {
  value: siteConfig.address,
  isPlaceholder: false,
};

export const dressCode: VisitInfoField = {
  value: "Traditional Attire",
  isPlaceholder: true,
};

export const phone: VisitInfoField = { value: null, isPlaceholder: true };
export const email: VisitInfoField = { value: null, isPlaceholder: true };

/** The temple's own Google Maps listing, supplied by the temple. */
export const mapPin = { lat: 12.211468, lng: 75.188243 };
const placeId = "0x3ba46f000217c44f:0x50f4265bb1c9b711";
const placeName = encodeURIComponent(
  `${siteConfig.templeName} Pollapoyil, Kodakkad`,
);

export const placeUrl = `https://www.google.com/maps/place/${placeName}/@${mapPin.lat},${mapPin.lng},17z/data=!4m2!3m1!1s${placeId}`;
export const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${mapPin.lat},${mapPin.lng}`;
export const mapEmbedUrl = `https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d6000!2d${mapPin.lng}!3d${mapPin.lat}!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s${encodeURIComponent(placeId)}!2s${placeName}!5e0!3m2!1sen!2sin`;

/** Straight-line distances from the map pin to stations on OpenStreetMap. */
export const nearbyStations = [
  { name: "Cheruvathur", km: 3.7 },
  { name: "Nileshwar", km: 7.5 },
  { name: "Payyanur", km: 13.3 },
];
