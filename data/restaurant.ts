/**
 * Single source of truth for restaurant details.
 * Edit values here; every page reads from this file.
 */

/** 0 = Sunday … 6 = Saturday (same as Date#getDay). */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export type OpeningPeriod = {
  /** Which weekdays this row covers. The period STARTS on these days. */
  days: Weekday[];
  /** Label shown on the site, e.g. "Monday - Thursday". */
  label: string;
  /** "HH:MM", 24h. */
  open: string;
  /** "HH:MM", 24h. A close time at or before `open` means the period ends the next day. */
  close: string;
};

export type ServiceType = "collection" | "delivery" | "dine-in";

const standardHours: OpeningPeriod[] = [
  { days: [1, 2, 3, 4], label: "Monday - Thursday", open: "13:00", close: "01:00" },
  { days: [5, 6], label: "Friday - Saturday", open: "13:00", close: "03:00" },
  { days: [0], label: "Sunday", open: "13:00", close: "00:00" },
];

export const restaurant = {
  name: "Red Best Restaurant",
  /** Short name used in the navbar. */
  shortName: "Red Best",
  locality: "Clondalkin Village, Dublin 22",

  hero: {
    title: "Welcome to Red Best Takeaway & Restaurant",
    subtitle: "Authentic Indian and Asian Cuisine",
    services: "Order for collection, delivery or dine in",
  },

  address: {
    line1: "Unit 2, Main Street",
    line2: "Clondalkin",
    city: "Dublin 22",
    country: "Ireland",
    full: "Unit 2, Main Street, Clondalkin, Dublin 22, Ireland",
  },

  phone: {
    display: "01 457 4680",
    /** E.164 for tel: links. */
    tel: "+35314574680",
  },

  /** Placeholder: replace with the real address. */
  email: "info@redbestrestaurant.example",

  currency: "EUR",
  locale: "en-IE",
  timeZone: "Europe/Dublin",

  /** Collection and Delivery share the same hours. */
  hours: {
    collection: standardHours,
    delivery: standardHours,
  } satisfies Partial<Record<ServiceType, OpeningPeriod[]>>,

  mapEmbedUrl:
    "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2383.253226019138!2d-6.396681287501854!3d53.3208191765173!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x486773e952d0785d%3A0x90fd0a64f1abc4c0!2sRed%20Best%20Pizza!5e0!3m2!1sen!2sie!4v1770645853695!5m2!1sen!2sie",

  appLinks: {
    ios: "#",
    android: "#",
  },

  /** `**text**` is rendered bold. */
  about: [
    "**Red Best Restaurant** brings bold flavours and generous portions to **Unit 2, Main Street, Clondalkin, Dublin 22**. Known for hand-stretched pizzas, juicy burgers and loaded kebabs alongside a full desi kitchen serving biryanis, karahis, rich curries and fresh tandoori naan, we offer a delicious experience whether you’re dining in, collecting on your way home, or enjoying delivery at home. Our menu brings together takeaway favourites and South Asian cooking, made with fresh ingredients and real spice.",
    "Located in the heart of Clondalkin Village, Red Best is a favourite among families, friends, and late-night food lovers looking for everything from a 16” pepperoni pizza to chicken karahi and lamb biryani. With quick collection, reliable delivery and a welcoming dine-in, we make it easy to enjoy great food your way.",
  ],

  reservation: {
    text: "Planning a family meal or a night out with friends? Book a table for dine-in by giving us a call or sending us an email with your name, the date and time, and how many people are coming. We’ll confirm your booking as soon as possible.",
    emailSubject: "Table reservation",
  },

  /** Ordering site settings. All money in cents. */
  ordering: {
    /** Zouq's app uses €10,00. */
    minimumOrderCents: 1000,
    /** Minutes from ordering until ready, used for ASAP estimates and the earliest slot. */
    leadMinutes: { collection: 20, delivery: 45, "dine-in": 15 } satisfies Record<ServiceType, number>,
    /** Scheduled-time slot size. */
    slotMinutes: 15,
    /** How many days ahead customers can pre-order (today counts as day 1). */
    preorderDays: 3,
  },

  images: {
    logo: "/images/logo.jpg",
    heroBg: "/images/hero-bg.jpg",
    about: "/images/about.jpg",
    appStoreBadge: "/images/ios.png",
    googlePlayBadge: "/images/android.png",
    gallery: [1, 2, 3, 4, 5, 6, 7, 8].map((n) => `/images/gallery/${n}.jpg`),
  },
} as const;

export type Restaurant = typeof restaurant;
