export type Motorcycle = {
  id: string;
  brand: string;
  model: string;
  slug: string;
  year: number;
  condition: "0km" | "usada";
  category: string;
  engine: string;
  cc: number;
  mileage: number;
  price: number | null;
  showPrice: boolean;
  financingText: string;
  description: string;
  color: string;
  transmission: string;
  status: "disponible" | "reservada" | "vendida";
  featured: boolean;
  offer: boolean;
  recent: boolean;
  published: boolean;
  images: string[];
  whatsappClicks: number;
  views: number;
  createdAt: Date;
  updatedAt: Date;
};

export type Announcement = {
  id: string;
  title?: string | null;
  text: string;
  image?: string | null;
  link?: string | null;
  icon?: string | null;
  active: boolean;
  featured: boolean;
  showOnHome: boolean;
  showOnCatalog: boolean;
  order: number;
  createdAt: Date;
  updatedAt: Date;
};

export const siteSettings = {
  businessName: "Mi Moto San Vicente",
  whatsapp: "5492224555555",
  instagram: "mimotosanvicente",
  address: "Av. Sarmiento 1240, San Vicente, Buenos Aires",
  openingHours: "Lunes a viernes 9 a 18 hs. Sabados 9 a 13 hs.",
  heroTitle: "Tu proxima moto esta en San Vicente",
  heroSubtitle: "Motos 0km y usadas seleccionadas, financiacion y atencion personalizada.",
  heroImage: "/assets/hero-showroom-premium.png",
  heroPrimaryCta: "Ver catalogo",
  heroSecondaryCta: "Consultar por WhatsApp",
  heroOverlayEnabled: true,
  primaryColor: "#ffcc00",
  secondaryColor: "#111111",
};

const now = new Date("2026-05-13T03:00:00.000Z");

export const motorcycles: Motorcycle[] = [
  ["Honda", "Wave S", "honda-wave-s-2025", 2025, "0km", "Cub", 110, 2350000, "/assets/honda-wave.png", true, true, false],
  ["Gilera", "Smash Full", "gilera-smash-full-2025", 2025, "0km", "Cub", 110, 1880000, "/assets/gilera-smash.png", true, false, true],
  ["Motomel", "B110", "motomel-b110-2025", 2025, "0km", "Cub", 110, 1640000, "/assets/motomel-b110.png", false, false, true],
  ["Corven", "Energy 110", "corven-energy-110-2025", 2025, "0km", "Cub", 110, 1690000, "/assets/corven-energy.png", false, true, false],
  ["Zanella", "ZB 110", "zanella-zb-110-2025", 2025, "0km", "Cub", 110, 1590000, "/assets/zanella-zb.png", false, false, false],
  ["Bajaj", "Rouser NS 200", "bajaj-rouser-ns-200-2024", 2024, "usada", "Street", 200, 4550000, "/assets/bajaj-rouser.png", true, false, true],
  ["Honda", "XR 150L", "honda-xr-150l-2024", 2024, "usada", "On/Off", 150, 5200000, "/assets/honda-xr.png", true, false, false],
  ["Yamaha", "FZ FI", "yamaha-fz-fi-2023", 2023, "usada", "Street", 149, 4850000, "/assets/yamaha-fz.png", false, false, false],
  ["Keller", "Crono Classic", "keller-crono-classic-2025", 2025, "0km", "Street", 110, 1450000, "/assets/keller-crono.png", false, true, true],
  ["Mondial", "LD 110 Max", "mondial-ld-110-max-2025", 2025, "0km", "Cub", 110, 1520000, "/assets/mondial-ld.png", false, false, false],
  ["Gilera", "VC 150", "gilera-vc-150-2024", 2024, "usada", "Street", 150, null, "/assets/gilera-vc.png", false, false, true],
  ["Corven", "Triax 150", "corven-triax-150-2024", 2024, "usada", "Enduro", 150, 3100000, "/assets/corven-triax.png", true, false, false],
].map(([brand, model, slug, year, condition, category, cc, price, image, featured, offer, recent], index) => ({
  id: `moto-${index + 1}`,
  brand: brand as string,
  model: model as string,
  slug: slug as string,
  year: year as number,
  condition: condition as "0km" | "usada",
  category: category as string,
  engine: "Monocilindrico 4T",
  cc: cc as number,
  mileage: condition === "0km" ? 0 : 5500 + index * 1300,
  price: price as number | null,
  showPrice: price !== null,
  financingText: "Financiacion flexible con entrega inicial y cuotas a medida.",
  description: `${brand} ${model} ${year}, seleccionada por Mi Moto San Vicente. Lista para retirar, con asesoramiento comercial, opciones de financiacion y toma de usado en parte de pago.`,
  color: ["Negro", "Rojo", "Gris", "Blanco"][index % 4],
  transmission: category === "Scooter" ? "Automatica" : "Manual",
  status: index === 4 ? "reservada" : index === 8 ? "vendida" : "disponible",
  featured: featured as boolean,
  offer: offer as boolean,
  recent: recent as boolean,
  published: true,
  images: [image as string, image as string, image as string],
  whatsappClicks: 18 + index * 7,
  views: 240 + index * 63,
  createdAt: now,
  updatedAt: now,
}));

export const categories = ["Cub", "Street", "Scooter", "Enduro", "On/Off", "ATV", "Deportiva", "Touring"];

export const announcements: Announcement[] = [
  "Financiacion hasta 24 cuotas",
  "Tomamos tu moto usada",
  "Entrega rapida en San Vicente",
  "Consulta disponibilidad por WhatsApp",
  "Motos 0km y usadas seleccionadas",
  "Promociones con bancos seleccionados",
  "Reserva tu moto hoy",
].map((text, index) => ({
  id: `announcement-${index + 1}`,
  title: null,
  text,
  image: null,
  link: null,
  icon: null,
  active: true,
  featured: index === 0,
  showOnHome: true,
  showOnCatalog: true,
  order: index + 1,
  createdAt: now,
  updatedAt: now,
}));

export function formatPrice(price: number | null, showPrice = true) {
  if (!price || !showPrice) return "Consultar";
  return new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 }).format(price);
}

export function whatsappUrl(message: string, phone = siteSettings.whatsapp) {
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}
