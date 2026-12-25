export interface Clinician {
  name: string;
  qualification: string;
  focus: string;
}

export interface ServiceMetric {
  value: string;
  label: string;
}

export interface Service {
  id: string;
  number: string;
  name: string;
  category: string;
  categoryLabel: string;
  typeLabel: string;
  theme: string;
  emoji: string;
  icon: string;
  image: string;
  imageWidth: number;
  imageHeight: number;
  imageAlt: string;
  description: string;
  backSummary: string;
  metrics: ServiceMetric[];
  tags: string[];
  detail: string;
  points: string[];
}

export interface Filter {
  id: string;
  label: string;
}

export interface Faq {
  question: string;
  answer: string;
}

/** Minutes after midnight (IST). Single source of truth for all opening hours. */
export interface DayHours {
  /** 0 = Sunday … 6 = Saturday */
  days: number[];
  opens: number;
  closes: number;
}

export const openingHours: DayHours[] = [
  { days: [1, 2, 3, 4, 5, 6], opens: 600, closes: 1260 }, // Mon–Sat 10:00 AM – 9:00 PM
  { days: [0], opens: 600, closes: 840 }, // Sun 10:00 AM – 2:00 PM
];

export function hoursForDay(dayOfWeek: number): DayHours | undefined {
  return openingHours.find((entry) => entry.days.includes(dayOfWeek));
}

export function formatMinutes(minutes: number): string {
  const hour24 = Math.floor(minutes / 60);
  const minute = minutes % 60;
  const suffix = hour24 >= 12 ? 'PM' : 'AM';
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return minute === 0 ? `${hour12} ${suffix}` : `${hour12}:${String(minute).padStart(2, '0')} ${suffix}`;
}

export const clinic = {
  name: 'SARDA DENTAL CARE',
  phone: '+91 70207 51388',
  phoneHref: 'tel:+917020751388',
  whatsapp: 'https://wa.me/917020751388',
  maps: 'https://maps.google.com/?cid=3344108636029607667',
  directions: 'https://www.google.com/maps/dir/?api=1&destination=18.3971121%2C76.5697103',
  address: 'Near Shri Deshikendra High School Playground, Signal Camp, Latur, Maharashtra — 413531',
  rating: '5.0',
  reviewCount: 101,
  hours: {
    weekday: '10:00 AM – 9:00 PM',
    sunday: '10:00 AM – 2:00 PM',
  },
  /** Static Google snapshot — update all visible counts from this data only. */
  reviewBreakdown: [
    { stars: 5, count: 101 },
    { stars: 4, count: 0 },
    { stars: 3, count: 0 },
    { stars: 2, count: 0 },
    { stars: 1, count: 0 },
  ],
  clinicians: [
    { name: 'Dr. Nishant Sarda', qualification: 'MDS (Gold Medal)', focus: 'Root canal & smile designing' },
    { name: 'Dr. Prerana Sarda', qualification: 'MDS', focus: 'Gum surgery & implants' },
  ] as Clinician[],
};

export const services: Service[] = [
  {
    id: 'implants',
    number: '01',
    name: 'Dental implants',
    category: 'restore',
    categoryLabel: 'Restore & repair',
    typeLabel: 'Restorative',
    theme: 'blue',
    emoji: '🦷',
    icon: 'implant',
    image: './images/treatments/implants.webp',
    imageWidth: 1100,
    imageHeight: 727,
    imageAlt: 'Illustrative photograph of a dental implant being placed in a jaw model',
    description: 'A missing tooth needn’t be the end of your smile story. Explore implant-supported tooth replacement, with an assessment of your bone, gums and long-term care needs.',
    backSummary: 'Explore replacement options for missing teeth, with an individual assessment of your bone and gum health.',
    metrics: [{ value: 'Replace', label: 'Missing teeth' }, { value: 'Planned', label: 'In stages' }, { value: 'Guided', label: 'Aftercare' }],
    tags: ['Suitability first', 'Tooth replacement', 'Care planning'],
    detail: 'A dental implant is one option for replacing a missing tooth. A detailed assessment is needed to consider bone health, medical history, alternatives, and suitability.',
    points: ['Discuss missing-tooth replacement', 'Understand suitability and alternatives', 'Ask about stages, costs, and aftercare'],
  },
  {
    id: 'root-canal',
    number: '02',
    name: 'Root canal treatment',
    category: 'restore',
    categoryLabel: 'Restore & repair',
    typeLabel: 'Endodontic',
    theme: 'violet',
    emoji: '🔬',
    icon: 'root',
    image: './images/treatments/root-canal.webp',
    imageWidth: 1100,
    imageHeight: 727,
    imageAlt: 'Illustrative close-up of instruments used during root canal treatment',
    description: 'Tooth pain deserves a thoughtful next step. Root canal treatment removes infected or inflamed tissue inside a tooth, with restoration and aftercare planned around your needs.',
    backSummary: 'Understand how an affected tooth may be treated and restored. The number of visits depends on your assessment.',
    metrics: [{ value: 'Save', label: 'Natural tooth' }, { value: 'Assessed', label: 'Visit plan' }, { value: 'Guided', label: 'Aftercare' }],
    tags: ['Tooth assessment', 'Restoration', 'Follow-up care'],
    detail: 'Root canal treatment removes infected or inflamed tissue inside a tooth. A dentist will assess whether the tooth can be treated and explain the restoration it may need afterwards. Single-visit treatment may be considered in suitable cases; it is not appropriate for every tooth.',
    points: ['Assessment of the affected tooth', 'Discussion of treatment options and visits', 'Advice on restoration and aftercare'],
  },
  {
    id: 'alignment',
    number: '03',
    name: 'Orthodontics',
    category: 'smile',
    categoryLabel: 'Smile care',
    typeLabel: 'Alignment',
    theme: 'amber',
    emoji: '😁',
    icon: 'braces',
    image: './images/treatments/alignment.webp',
    imageWidth: 1100,
    imageHeight: 727,
    imageAlt: 'Illustrative close-up of braces on teeth',
    description: 'A more balanced smile begins with the right advice. Learn about braces and aligners for teeth alignment and bite concerns, with options and timelines tailored to an individual assessment.',
    backSummary: 'Explore teeth alignment and bite correction. An assessment helps determine which options may suit your smile.',
    metrics: [{ value: 'Align', label: 'Your smile' }, { value: 'Tailored', label: 'Care plan' }, { value: 'Reviewed', label: 'Follow-ups' }],
    tags: ['Braces', 'Ask about aligners', 'Bite assessment'],
    detail: 'Braces and clear aligners gradually move teeth to improve alignment. Suitability, the type of appliance, and the treatment timeline depend on an individual dental assessment.',
    points: ['Discuss teeth alignment concerns', 'Learn about suitable options', 'Understand ongoing care and follow-ups'],
  },
  {
    id: 'whitening',
    number: '04',
    name: 'Teeth whitening',
    category: 'smile',
    categoryLabel: 'Smile care',
    typeLabel: 'Cosmetic',
    theme: 'cyan',
    emoji: '✨',
    icon: 'whitening',
    image: './images/treatments/whitening.webp',
    imageWidth: 1100,
    imageHeight: 691,
    imageAlt: 'Illustrative close-up of a bright, healthy smile',
    description: 'A brighter-looking smile starts with a healthy foundation. Professional whitening may lighten some types of staining; your dentist will discuss suitability, sensitivity and realistic expectations.',
    backSummary: 'Discuss professional whitening options for tooth discolouration. Results vary with your teeth and the type of staining.',
    metrics: [{ value: 'Brighten', label: 'Your smile' }, { value: 'Assessed', label: 'Suitability' }, { value: 'Varies', label: 'Results' }],
    tags: ['Shade assessment', 'Sensitivity advice', 'Smile maintenance'],
    detail: 'Professional whitening may lighten some types of tooth discolouration. Results vary, and a dentist should assess your teeth and gums before recommending any whitening treatment. A particular number of shades or a permanent result cannot be guaranteed.',
    points: ['Assessment of tooth discolouration', 'Advice on safe whitening options', 'Guidance on sensitivity and maintenance'],
  },
  {
    id: 'extraction',
    number: '05',
    name: 'Tooth extraction',
    category: 'restore',
    categoryLabel: 'Restore & repair',
    typeLabel: 'Surgical',
    theme: 'rose',
    emoji: '🩺',
    icon: 'extraction',
    image: './images/treatments/extraction.webp',
    imageWidth: 1100,
    imageHeight: 727,
    imageAlt: 'Illustrative photograph of dental instruments during a procedure',
    description: 'When a tooth cannot be retained, an assessment can help you understand the next step. Discuss the procedure, comfort measures, replacement options and the aftercare appropriate for you.',
    backSummary: 'Understand when removing a tooth may be recommended, which alternatives exist, and how to look after the area afterwards.',
    metrics: [{ value: 'Assess', label: 'Options first' }, { value: 'Explained', label: 'Procedure' }, { value: 'Guided', label: 'Aftercare' }],
    tags: ['Dental assessment', 'Comfort options', 'Aftercare advice'],
    detail: 'An extraction may be recommended when a tooth cannot be retained or for other dental reasons. A dentist will assess the tooth, discuss alternatives, explain the procedure and provide appropriate aftercare instructions. Healing time varies with the procedure and your health.',
    points: ['Understand why an extraction may be needed', 'Discuss alternatives and comfort measures', 'Ask about healing, aftercare and tooth replacement'],
  },
  {
    id: 'cleaning',
    number: '06',
    name: 'Oral prophylaxis',
    category: 'everyday',
    categoryLabel: 'Everyday care',
    typeLabel: 'Preventive',
    theme: 'green',
    emoji: '🧼',
    icon: 'cleaning',
    image: './images/treatments/cleaning.webp',
    imageWidth: 1100,
    imageHeight: 614,
    imageAlt: 'Illustrative photograph of a patient receiving professional dental care',
    description: 'Give your teeth and gums a fresh start. Professional teeth cleaning helps manage plaque and hardened deposits, alongside everyday brushing, flossing and advice about gum health.',
    backSummary: 'Explore professional cleaning and oral-hygiene guidance. Your dentist can recommend an individual recall interval.',
    metrics: [{ value: 'Refresh', label: 'Teeth & gums' }, { value: 'Personal', label: 'Recall plan' }, { value: 'Everyday', label: 'Home care' }],
    tags: ['Plaque management', 'Gum health', 'Hygiene guidance'],
    detail: 'Professional dental cleaning helps remove plaque and hardened deposits that regular brushing cannot remove. Your dentist can advise how often you may need a cleaning based on your gum health and individual needs.',
    points: ['Gum health assessment', 'Plaque and tartar management', 'Everyday brushing and flossing guidance'],
  },
  {
    id: 'dentures',
    number: '07',
    name: 'Dentures & overdentures',
    category: 'restore',
    categoryLabel: 'Restore & repair',
    typeLabel: 'Prosthodontic',
    theme: 'purple',
    emoji: '🦷',
    icon: 'dentures',
    image: './images/treatments/dentures.webp',
    imageWidth: 1100,
    imageHeight: 727,
    imageAlt: 'Illustrative photograph of a denture used to explain missing-tooth replacement',
    description: 'Missing teeth can affect both comfort and confidence. Learn about complete, partial and implant-supported denture options, with fit, maintenance and suitability discussed at your consultation.',
    backSummary: 'Explore complete, partial and implant-supported options for replacing missing teeth, with fit and care planned around you.',
    metrics: [{ value: 'Restore', label: 'Function & fit' }, { value: 'Custom', label: 'Options' }, { value: 'Reviewed', label: 'Fit & care' }],
    tags: ['Full / partial', 'Ask about implants', 'Fit & maintenance'],
    detail: 'Dentures are removable appliances that replace missing teeth. Complete, partial and implant-supported options may be considered after an assessment. The number of appointments, adjustment needs, lifespan and care requirements depend on your individual situation.',
    points: ['Discuss complete and partial denture options', 'Ask about fit, comfort and maintenance', 'Understand adjustments, reviews and alternatives'],
  },
];

export const filters: Filter[] = [
  { id: 'all', label: 'All treatments' },
  { id: 'everyday', label: 'Everyday care' },
  { id: 'restore', label: 'Restore & repair' },
  { id: 'smile', label: 'Smile care' },
];

export const faqs: Faq[] = [
  {
    question: 'How can I book an appointment?',
    answer: 'Call us on +91 70207 51388, or fill in the appointment request form on this website. The form prepares a WhatsApp message for you to send to the clinic. Your appointment is confirmed only when the clinic responds and agrees on a time.',
  },
  {
    question: 'What are the clinic timings?',
    answer: 'SARDA DENTAL CARE is open Monday to Saturday, 10:00 AM to 9:00 PM, and Sunday, 10:00 AM to 2:00 PM. Please call before visiting on a public holiday or for an urgent concern.',
  },
  {
    question: 'Where is SARDA DENTAL CARE located?',
    answer: 'You can find us near Shri Deshikendra High School Playground, Signal Camp, Latur, Maharashtra — 413531. Use the Get Directions link below to navigate to the clinic on Google Maps.',
  },
  {
    question: 'How much does a consultation or treatment cost?',
    answer: 'Consultation fees and treatment prices are not listed online. Please contact the clinic directly for current fees. Treatment costs depend on your individual assessment and the care recommended by the dentist.',
  },
  {
    question: 'Which dental treatments can I enquire about?',
    answer: 'You can ask about a dental check-up, tooth pain, root canal treatment, implants, cleaning, orthodontics, whitening, extraction, dentures or another dental concern. The cards are general information, not a guarantee that every treatment is offered or suitable for you. Please call to confirm availability and discuss your individual needs.',
  },
  {
    question: 'Can I visit the clinic on a Sunday?',
    answer: 'Yes. The listed Sunday hours are 10:00 AM to 2:00 PM. We recommend calling or sending an appointment request before you visit so the clinic can confirm a convenient time.',
  },
];
