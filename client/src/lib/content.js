export const SERVICES = [
  {
    slug: 'grooming',
    title: 'Pet Grooming',
    icon: 'scissors',
    image: '/images/grooming.jpg',
    short: 'Bathing, hair trimming and cleaning.',
    description:
      'Professional grooming keeps coats healthy and skin free of mats, ticks and infections. Our groomers work gently at your pet\'s pace, using pet-safe products for every coat type.',
    price: 'From ₹499',
    includes: [
      'Warm bath with pet-safe shampoo',
      'Coat brushing, de-matting and trimming',
      'Nail clipping, ear cleaning and eye care',
      'Tick and flea check with a health note',
    ],
  },
  {
    slug: 'veterinary',
    title: 'Veterinary Care',
    icon: 'stethoscope',
    image: '/images/vet.jpg',
    short: 'Health checkups and consultations.',
    description:
      'Qualified veterinarians for routine checkups, vaccinations, dental care and specialist referrals. Book a slot online and keep every visit recorded in your pet\'s health history.',
    price: 'From ₹600',
    includes: [
      'Full physical examination and weight check',
      'Vaccination planning and reminders',
      'Nutrition and preventive care advice',
      'Digital visit summary in your dashboard',
    ],
  },
  {
    slug: 'nutrition',
    title: 'Pet Nutrition',
    icon: 'utensils',
    image: '/images/nutrition.jpg',
    short: 'Healthy food and diet recommendations.',
    description:
      'A diet plan built around your pet\'s age, breed, weight and health conditions — with practical Indian ingredient options and portion sizes that are easy to follow.',
    price: 'From ₹299',
    includes: [
      'Body-condition and weight assessment',
      'Portion and feeding schedule plan',
      'Safe and unsafe food guidance',
      'Follow-up review after four weeks',
    ],
  },
  {
    slug: 'daycare',
    title: 'Daycare & Boarding',
    icon: 'home',
    image: '/images/daycare.jpg',
    short: 'Safe pet accommodation and supervision.',
    description:
      'Supervised daycare and overnight boarding with separate quiet zones, play sessions and regular photo updates, so you can travel without worrying.',
    price: 'From ₹399 / day',
    includes: [
      'Climate-controlled, sanitised suites',
      'Supervised play and rest schedule',
      'Medication administration on request',
      'Daily updates and photo messages',
    ],
  },
];

export const WHY_CHOOSE = [
  {
    icon: 'award',
    title: 'Experienced pet care professionals',
    text: 'Qualified veterinarians and trained groomers with years of hands-on experience across dogs, cats and small pets.',
  },
  {
    icon: 'wallet',
    title: 'Affordable services',
    text: 'Transparent starting prices, no hidden charges, and free follow-up advice after every appointment.',
  },
  {
    icon: 'shield',
    title: 'Safe and friendly environment',
    text: 'Sanitised spaces, separate zones for large and small pets, and gentle handling for nervous animals.',
  },
  {
    icon: 'heart',
    title: 'Personalised pet care',
    text: 'Care plans built around your pet\'s age, breed, allergies and temperament — never one-size-fits-all.',
  },
  {
    icon: 'calendar',
    title: 'Easy online booking',
    text: 'Check real-time slot availability, book in under a minute, and manage or cancel visits from your dashboard.',
  },
];

export const SHOP_CATEGORIES = [
  'Dog Food',
  'Cat Food',
  'Bird Food',
  'Rabbit Food',
  'Pet Toys',
  'Pet Accessories',
  'Grooming Products',
];

export const BLOG_CATEGORIES = [
  'Pet Health Tips',
  'Pet Grooming Tips',
  'Pet Nutrition',
  'Dog Care',
  'Cat Care',
  'Bird Care',
  'Rabbit Care',
];

export const PET_SPECIES = [
  { value: 'dog', label: 'Dog' },
  { value: 'cat', label: 'Cat' },
  { value: 'bird', label: 'Bird' },
  { value: 'rabbit', label: 'Rabbit' },
  { value: 'hamster', label: 'Hamster' },
  { value: 'fish', label: 'Fish' },
];

export const HEALTH_NOTICE =
  'PetHub provides general pet care information and is not a replacement for professional veterinary diagnosis or treatment.';
