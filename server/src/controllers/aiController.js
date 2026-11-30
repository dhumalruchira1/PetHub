const asyncHandler = require('../middleware/asyncHandler');

const SYSTEM_PROMPT = `You are PetHub Assistant, a friendly pet-care helper for a pet care website.
Give practical, concise advice (max 140 words) about general pet care, food and nutrition,
grooming, hygiene and general health for dogs, cats, birds, rabbits, hamsters and fish.
Always add a short reminder that this is general information and not a veterinary diagnosis.
If the user describes an emergency (breathing trouble, bleeding, poisoning, seizure, collapse,
bloat, not eating for days, heatstroke), tell them to contact a veterinarian or emergency clinic
immediately. Never prescribe medicine doses.`;

const EMERGENCY_TERMS = [
  'bleeding', 'blood', 'seizure', 'fit', 'poison', 'toxic', 'choking', 'not breathing',
  'breathing difficulty', 'unconscious', 'collapse', 'bloat', 'heatstroke', 'swallowed',
  'emergency', 'dying', 'broken bone', 'vomiting blood', 'diarrhea for days',
];

const EMERGENCY_REPLY =
  'This may be an emergency. Please contact a veterinarian or your nearest 24-hour animal clinic right away — do not wait or try home treatment. While you arrange the visit, keep your pet warm, calm and still, do not give human medicines, and note when the symptoms started. PetHub can book a vet appointment, but urgent symptoms need immediate professional care.';

const GUIDE = [
  {
    keys: ['food', 'diet', 'nutrition', 'feed', 'eat', 'kibble', 'meal'],
    reply:
      'Balanced meals matter more than fancy treats. Dogs and cats do best on complete commercial food portioned by weight, with fresh water always available. Puppies and kittens need age-specific food 3-4 times a day, adults twice daily. Birds need seed, pellets, fruit and vegetables; rabbits need unlimited hay plus leafy greens; hamsters need a seed and pellet mix with small veg; fish need species-appropriate flakes or pellets. Avoid chocolate, grapes, onions, xylitol and salty human food for dogs and cats. Sudden food changes should be spread over 7 days. This is general guidance, not a veterinary diagnosis.',
  },
  {
    keys: ['groom', 'bath', 'brush', 'hair', 'nail', 'coat', 'shed'],
    reply:
      'Brush short coats weekly and long coats 3-4 times a week; bathe dogs every 4-6 weeks with pet shampoo only. Cats usually self-groom, but long-haired cats need daily brushing. Trim nails every 3-4 weeks, clean ears monthly with a vet-approved cleaner, and brush teeth several times a week. Never bathe birds or hamsters — they clean themselves; offer a shallow dish of water instead. Trim only the transparent tip of nails and stop if you are unsure. For professional grooming, PetHub offers full grooming sessions. This is general guidance, not a veterinary diagnosis.',
  },
  {
    keys: ['vaccine', 'vaccination', 'shot', 'immun'],
    reply:
      'Puppies usually start vaccinations at 6-8 weeks with boosters every 3-4 weeks until about 16 weeks, then yearly boosters. Kittens follow a similar schedule. Rabbits need annual RHD/Myxomatosis protection where available, and birds and fish generally do not need routine vaccines. Keep a record of dates and set the next due date in My Pets so PetHub can remind you. Your veterinarian will tailor the schedule to your pet and local disease risk. This is general guidance, not a veterinary diagnosis.',
  },
  {
    keys: ['health', 'sick', 'fever', 'vomit', 'diarrhea', 'cough', 'symptom', 'limp'],
    reply:
      'Watch for changes in appetite, water intake, energy, stool, urine, breathing and behaviour — early signs are subtle. A single soft stool or one vomit is often minor, but repeated vomiting, blood, lethargy, refusal to eat for 24 hours, laboured breathing or a limp that lasts more than a day need a vet visit. Keep a simple symptom log with times so your vet can help faster. Book a consultation through PetHub and avoid self-prescribing medicines. This is general guidance, not a veterinary diagnosis.',
  },
  {
    keys: ['dog', 'puppy'],
    reply:
      'Dogs thrive on routine: two measured meals a day, a morning and evening walk, daily play and training for 10-15 minutes. Socialise puppies before 16 weeks with calm, positive experiences. Keep them on parasite prevention as advised, brush teeth regularly, and schedule yearly health checks. Provide chew toys rather than shoes or sticks. This is general guidance, not a veterinary diagnosis.',
  },
  {
    keys: ['cat', 'kitten', 'litter'],
    reply:
      'Cats need a quiet litter tray cleaned daily, one tray per cat plus one extra, and scratching posts to protect furniture. Feed measured portions twice a day, encourage drinking with a fountain, and play with them for 10 minutes twice daily. Annual vet checks and dental care are important because cats hide illness well. This is general guidance, not a veterinary diagnosis.',
  },
  {
    keys: ['bird', 'parrot', 'parakeet', 'cage'],
    reply:
      'Birds need a cage large enough to fly between perches, natural light, 10-12 hours of quiet sleep, and daily out-of-cage time in a safe room. Feed a mix of pellets, seeds, leafy greens and fruit, and remove fresh food after a few hours. Avoid non-stick fumes, drafts and open windows. Watch for fluffed feathers, sitting on the cage floor or changes in droppings. This is general guidance, not a veterinary diagnosis.',
  },
  {
    keys: ['rabbit', 'bunny'],
    reply:
      'Rabbits need unlimited hay, constant fresh water, leafy greens twice daily and a small portion of pellets. Their enclosure should be at least 3m of floor space with a hiding box, and they need a few hours of safe exercise daily. Yearly vet checks are important; rabbits hide pain well. Never pick them up by the ears, and avoid sudden diet changes. This is general guidance, not a veterinary diagnosis.',
  },
  {
    keys: ['hamster'],
    reply:
      'Hamsters need a large, deep-bedding enclosure, a solid-surface wheel, tunnels and a quiet, dark sleeping area. Feed a quality hamster mix with small amounts of fresh vegetables, and always provide fresh water. Clean the cage weekly, leaving some old bedding so it still smells familiar. Handle gently in the evening when they are active. This is general guidance, not a veterinary diagnosis.',
  },
  {
    keys: ['fish', 'aquarium', 'tank', 'water'],
    reply:
      'Cycle new tanks before adding fish, keep water temperature stable, and test ammonia, nitrite, nitrate and pH weekly. Change 20-30% of the water weekly, clean the filter gently in tank water (never tap water), and avoid overfeeding — food left behind fouls the water quickly. Quarantine new fish for two weeks. This is general guidance, not a veterinary diagnosis.',
  },
  {
    keys: ['train', 'behaviour', 'behavior', 'bite', 'bark', 'scratch'],
    reply:
      'Reward the behaviour you want within a second of it happening, keep sessions short and end on success, and never punish physically. For barking or scratching, redirect to an acceptable alternative and reward it. Puppy socialisation classes and consistent routines solve most behaviour issues. Severe anxiety or aggression is best assessed with a professional trainer and your vet. This is general guidance, not a veterinary diagnosis.',
  },
  {
    keys: ['adopt', 'adoption', 'rescue'],
    reply:
      'Adopting is a wonderful choice. Before applying, consider your daily routine, budget, home space and long-term commitment, and meet the pet first. PetHub lists vaccinated, health-checked pets on the Adoption page — you can apply online and track your application status in your dashboard. Bring a vet checkup booking for the first week home. This is general guidance, not a veterinary diagnosis.',
  },
];

const fallbackReply =
  'I can help with everyday questions about feeding, grooming, hygiene, vaccinations, training and general health for dogs, cats, birds, rabbits, hamsters and fish. Could you tell me the pet type and what you have noticed? For anything urgent, please contact a veterinarian. This is general information and not a veterinary diagnosis.';

const pickGuideReply = (message) => {
  const text = message.toLowerCase();
  if (EMERGENCY_TERMS.some((term) => text.includes(term))) return EMERGENCY_REPLY;
  const best = GUIDE.map((entry) => ({
    entry,
    score: entry.keys.reduce((sum, key) => (text.includes(key) ? sum + 1 : sum), 0),
  }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)[0];
  return best ? best.entry.reply : fallbackReply;
};

// GET /api/ai/status
exports.aiStatus = (req, res) => {
  res.json({ enabled: Boolean(process.env.OPENAI_API_KEY), mode: process.env.OPENAI_API_KEY ? 'ai' : 'guide' });
};

// POST /api/ai/chat
exports.chat = asyncHandler(async (req, res) => {
  const messages = Array.isArray(req.body.messages) ? req.body.messages : [];
  const history = messages
    .filter((m) => m && typeof m.content === 'string' && ['user', 'assistant'].includes(m.role))
    .slice(-10)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 2000) }));

  const lastUser = [...history].reverse().find((m) => m.role === 'user');
  if (!lastUser) {
    res.status(400);
    throw new Error('Please type a question for the assistant');
  }

  const emergency = EMERGENCY_TERMS.some((term) => lastUser.content.toLowerCase().includes(term));

  if (emergency) {
    return res.json({ reply: EMERGENCY_REPLY, mode: 'guide', emergency: true });
  }

  if (!process.env.OPENAI_API_KEY) {
    return res.json({ reply: pickGuideReply(lastUser.content), mode: 'guide', emergency: false });
  }

  try {
    const response = await fetch(`${process.env.OPENAI_BASE_URL || 'https://freebuff.com/api/v1/paid'}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
        temperature: 0.6,
        max_tokens: 400,
        messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...history],
      }),
    });

    if (!response.ok) {
      const detail = await response.text();
      console.warn('AI provider error:', response.status, detail.slice(0, 300));
      return res.json({
        reply: pickGuideReply(lastUser.content),
        mode: 'guide',
        emergency: false,
        notice: 'The AI service is not available right now, so this answer comes from the built-in care guide.',
      });
    }

    const data = await response.json();
    const reply = data?.choices?.[0]?.message?.content?.trim();
    if (!reply) throw new Error('Empty AI response');

    return res.json({ reply, mode: 'ai', emergency: false });
  } catch (error) {
    console.warn('AI request failed:', error.message);
    return res.json({
      reply: pickGuideReply(lastUser.content),
      mode: 'guide',
      emergency: false,
      notice: 'The AI service is not available right now, so this answer comes from the built-in care guide.',
    });
  }
});
