/**
 * Seed data for the development mock service.
 * SEO records mirror the real public routes of the Janatha Garage website.
 */
const SITE_IMG = 'https://domaindude.in/janathagarrage/img'

const daysAgo = (days, hour = 10) => {
  const date = new Date()
  date.setDate(date.getDate() - days)
  date.setHours(hour, 15, 0, 0)
  return date.toISOString()
}

const SERVICES = [
  ['Electrical and Mechanical Jobs', 'electrical-and-mechanical-jobs', 'Car Electrical & Mechanical Repairs in Ajman | Janatha Garage', 'Full mechanical and electrical repairs for all makes and models in Ajman. Wiring diagnostics, engine work and suspension by experienced technicians.'],
  ['AC Repair and Maintenance', 'ac-repair-and-maintenance', 'Car AC Repair & Maintenance in Ajman | Janatha Garage', 'Keep your car cool through the UAE summer. A/C diagnostics, gas refill, compressor and condenser repairs at Janatha Garage, Ajman.'],
  ['Auto Accessories Fixing', 'auto-accessories-fixing', 'Auto Accessories Fitting & Repair in Ajman | Janatha Garage', 'Professional fitting and repair of car accessories in Ajman, from mirrors and roof fittings to upgrades that improve function and looks.'],
  ['Vehicle Detailing', 'vehicle-detailing', 'Car Detailing Services in Ajman | Janatha Garage', 'Interior and exterior car detailing in Ajman that keeps your vehicle looking its best, with lower environmental impact.'],
  ['Battery Trading and Service', 'battery-trading-and-service', 'Car Battery Sales & Service in Ajman | Janatha Garage', 'Car battery testing, replacement and maintenance in Ajman. Quality batteries fitted fast so you can drive with confidence.'],
  ['Oil Service and Repairs', 'oil-service-and-repairs', 'Car Oil Change & Service in Ajman | Janatha Garage', 'Engine oil and filter changes using quality oil at affordable prices. Book an oil service at Janatha Garage in Al Jerf, Ajman.'],
  ['Onsite Emergency Services', 'onsite-emergency-services', '24-Hour Onsite Car Emergency Service in Ajman | Janatha Garage', 'Breakdown, flat tyre or dead battery? Our onsite emergency team responds fast across Ajman to get you back on the road.'],
]

export function createSeoSeed() {
  const core = [
    ['Home', '/', 'Janatha Garage Ajman | Car Repair and Service Centre', 'Trusted car repair and service centre in Al Jerf Industrial 3, Ajman. Mechanical, electrical, A/C, battery and oil services for all makes.'],
    ['About Us', '/about-us/', 'About Janatha Garage | Car Workshop in Ajman', 'Learn about Janatha Garage, an Ajman car workshop repairing all makes of automobiles with a focus on quality, reliability and honest service.'],
    ['Services', '/services/', 'Car Repair Services in Ajman | Janatha Garage', 'Seven car services under one roof: mechanical and electrical repairs, A/C, accessories, detailing, batteries, oil service and emergency help.'],
  ]
  const tail = [
    ['Gallery', '/gallery/', 'Workshop Gallery | Janatha Garage Ajman', 'Take a look inside the Janatha Garage workshop in Ajman and see our team at work on cars of every make and model.'],
    ['Blog', '/blog/', 'Car Care Tips & News | Janatha Garage Blog', ''],
    ['Contact Us', '/contacts/', 'Contact Janatha Garage | Book a Car Service in Ajman', 'Call, email or visit Janatha Garage at Al Jerf Industrial 3, Ajman. 24-hour breakdown support and easy service booking.'],
  ]
  const services = SERVICES.map(([name, slug, title, description]) => [name, `/car-services/${slug}/`, title, description])

  return [...core, ...services, ...tail].map(([page_name, page_url, meta_title, meta_description], index) => ({
    id: index + 1,
    page_name,
    page_url,
    page_type: page_url.startsWith('/car-services/') ? 'service' : 'page',
    meta_title,
    meta_description,
    updated_at: daysAgo(30 - index, 9 + (index % 8)),
  }))
}

const paragraph = (text) => `<p>${text}</p>`

const BLOG_SEED = [
  {
    title: 'How to Keep Your Car AC Running Through the UAE Summer',
    image: 'tyre-inspection.jpg',
    excerpt: 'Simple checks that keep your air conditioning cold when temperatures climb above 45°C.',
    status: 'published',
    body: [
      '<h2>Why AC systems struggle in the UAE</h2>',
      paragraph('Extreme heat, dust and long idling in traffic put constant load on your compressor and condenser. Small problems quickly turn into warm air at the vents.'),
      '<h3>Quick checks you can do</h3>',
      '<ul><li><p>Listen for unusual noises when the AC switches on.</p></li><li><p>Check that the condenser in front of the radiator is free of dust and debris.</p></li><li><p>Replace the cabin filter every 10,000 km.</p></li></ul>',
      paragraph('If the air is not as cold as it used to be, book an <strong>AC inspection</strong> before the peak of summer.'),
    ],
  },
  {
    title: 'Signs Your Car Battery Needs Replacing',
    image: 'carrepair-dubai-ajman.jpg',
    excerpt: 'Heat shortens battery life. Here is how to spot a failing battery before it leaves you stranded.',
    status: 'published',
    body: [
      paragraph('In the UAE, car batteries typically last two to three years. High temperatures speed up the chemical wear inside the battery.'),
      '<h2>Warning signs</h2>',
      '<ol><li><p>Slow engine crank on start-up.</p></li><li><p>Dim headlights at idle.</p></li><li><p>Battery warning light on the dashboard.</p></li><li><p>Swollen or corroded battery case.</p></li></ol>',
      paragraph('A free battery and charging system test takes only a few minutes at our workshop.'),
    ],
  },
  {
    title: 'How Often Should You Change Your Engine Oil?',
    image: 'ajman-best-car-workshop.jpg',
    excerpt: 'Oil change intervals depend on your car, your oil and how you drive. We explain the basics.',
    status: 'published',
    body: [
      paragraph('Most modern cars using fully synthetic oil can go 10,000 km between changes, but stop-start city driving and heat are considered severe conditions.'),
      '<blockquote><p>When in doubt, follow the shorter interval in your owner\'s manual.</p></blockquote>',
      paragraph('Regular oil service protects the engine and helps keep fuel consumption down.'),
    ],
  },
  {
    title: 'What to Do When Your Car Breaks Down on the Highway',
    image: 'mechanic-customer.jpg',
    excerpt: 'Stay safe and get help quickly with this short roadside checklist.',
    status: 'published',
    body: [
      paragraph('Move to the hard shoulder, switch on your hazard lights and place a warning triangle well behind the car.'),
      '<h2>Call for onsite help</h2>',
      paragraph('Our 24-hour emergency team can handle flat tyres, dead batteries and minor faults on the spot across Ajman.'),
    ],
  },
  {
    title: 'Interior Detailing: Protecting Your Cabin From Sun Damage',
    image: 'carworkshop-ajman-dubai.jpg',
    excerpt: 'Dashboards and leather seats fade and crack in strong sun. Detailing helps them last.',
    status: 'draft',
    body: [
      paragraph('UV exposure dries out leather and plastics. Regular cleaning and protective treatments keep your cabin looking new.'),
      '<ul><li><p>Use a windscreen sunshade when parked.</p></li><li><p>Condition leather seats every few months.</p></li></ul>',
    ],
  },
  {
    title: 'Why Your Check Engine Light Is On',
    image: 'best-american-cars-repairs-1.jpg',
    excerpt: 'From a loose fuel cap to a sensor fault, the check engine light can mean many things.',
    status: 'published',
    body: [
      paragraph('The check engine light is triggered by the engine control unit when it detects a fault. A diagnostic scan reads the stored code.'),
      '<h2>Common causes</h2>',
      '<ul><li><p>Loose or damaged fuel cap</p></li><li><p>Faulty oxygen sensor</p></li><li><p>Ignition coil or spark plug failure</p></li></ul>',
    ],
  },
  {
    title: 'Choosing the Right Tyres for UAE Roads',
    image: 'tyre-inspection.jpg',
    excerpt: 'Heat-resistant compounds, correct pressure and regular rotation make tyres last longer.',
    status: 'draft',
    body: [paragraph('Tyre pressure rises with temperature. Check it in the morning when tyres are cold for an accurate reading.')],
  },
  {
    title: 'Preparing Your Car for a Long Road Trip',
    image: 'hero-customer.jpg',
    excerpt: 'A quick pre-trip inspection can save you from breakdowns far from home.',
    status: 'published',
    body: [
      paragraph('Before heading to the mountains or across the Emirates, check fluids, tyres, lights and your spare wheel.'),
      '<h2>Our pre-trip checklist</h2>',
      '<ol><li><p>Engine oil and coolant levels</p></li><li><p>Brake pads and fluid</p></li><li><p>Tyre condition and pressure</p></li><li><p>AC performance</p></li></ol>',
    ],
  },
  {
    title: 'Brake Noise Explained: Squeals, Grinding and Clicks',
    image: 'janatha-garage-best-workshopinajman-1.jpg',
    excerpt: 'Different brake noises point to different problems. Learn when to book an inspection.',
    status: 'published',
    body: [paragraph('A high-pitched squeal often means the pad wear indicator is touching the disc. Grinding means the pads may be worn through — get it checked immediately.')],
  },
  {
    title: 'Car Accessories That Are Worth Fitting',
    image: 'carrepair-dubai-ajman.jpg',
    excerpt: 'Dash cams, sunshades and parking sensors that make everyday driving easier.',
    status: 'draft',
    body: [paragraph('Professional fitting avoids electrical faults and keeps your warranty intact.')],
  },
  {
    title: 'Understanding Your Car Service Schedule',
    image: 'ajman-best-car-workshop.jpg',
    excerpt: 'Minor and major services explained, and what each one includes.',
    status: 'published',
    body: [paragraph('A minor service usually covers oil, filters and a safety inspection. A major service adds spark plugs, fluids and a more detailed check of wear items.')],
  },
  {
    title: 'Coolant and Overheating: What Every Driver Should Know',
    image: 'mechanic-customer.jpg',
    excerpt: 'Overheating can cause serious engine damage. Here is how the cooling system works.',
    status: 'published',
    body: [paragraph('If your temperature gauge climbs into the red, pull over safely and switch off the engine. Never open a hot radiator cap.')],
  },
]

export function createBlogSeed() {
  return BLOG_SEED.map((post, index) => {
    const id = index + 1
    const created = daysAgo(80 - index * 6, 9 + (index % 7))
    const updated = daysAgo(Math.max(0, 70 - index * 6), 11 + (index % 6))
    const slug = post.title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-')
    return {
      id,
      title: post.title,
      slug,
      excerpt: post.excerpt,
      content: post.body.join(''),
      featured_image: `${SITE_IMG}/${post.image}`,
      featured_image_alt: post.title,
      meta_title: `${post.title} | Janatha Garage`.slice(0, 70),
      meta_description: post.excerpt,
      status: post.status,
      published_at: post.status === 'published' ? updated : null,
      created_at: created,
      updated_at: updated,
    }
  })
}
