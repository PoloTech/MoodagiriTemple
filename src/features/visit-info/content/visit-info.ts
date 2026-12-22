export interface VisitInfoField {
  value: string | null;
  isPlaceholder: boolean;
}

export const timings: VisitInfoField = {
  value: "6:00 AM – 8:00 PM",
  isPlaceholder: true,
};

export const location: VisitInfoField = {
  value: "Pollapoil, Kodakkad PO, Kasaragod District, Kerala",
  isPlaceholder: false,
};

export const dressCode: VisitInfoField = {
  value: "Traditional Attire",
  isPlaceholder: true,
};

export const phone: VisitInfoField = { value: null, isPlaceholder: true };
export const email: VisitInfoField = { value: null, isPlaceholder: true };
export const address: VisitInfoField = { value: null, isPlaceholder: true };
