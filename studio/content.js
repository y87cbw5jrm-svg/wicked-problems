const lenses = [
  [
    'hourglass',
    'Lindy Effect',
    'The Lindy Effect',
    'Explore what has endured over time and what its longevity might reveal about the problem.',
    'Age can be a clue to staying power for practices and institutions. Check whether the conditions that sustained them still hold. Survival alone says little about value.',
    [
      'What has stood the test of time?',
      'Identify enduring practices, beliefs, or structures…',
      'Local zoning hearings have survived multiple housing cycles.',
    ],
    [
      'How long has it persisted, and what has it survived?',
      'Consider past shocks, reforms, and changes in leadership…',
      'In this example, a 40-year-old hearing process outlasted two attempts to simplify permits.',
    ],
    [
      'What might explain its staying power?',
      'Look for recurring needs, dependencies, or protections…',
      'Residents rely on hearings to raise drainage concerns. Existing owners also have a reliable way to delay new supply.',
    ],
  ],
  [
    'dna',
    'Natural Selection',
    'Natural Selection',
    'Trace which behaviors survive and what the environment rewards.',
    'Compare survivors with alternatives that disappeared. A practice can benefit one group while imposing costs on another.',
    [
      'What survives, and what disappeared?',
      'Compare competing approaches…',
      'Large builders stay in the market while smaller firms withdraw.',
    ],
    [
      'What gives the survivors an advantage?',
      'Identify the pressure and the trait it favors…',
      'Larger firms can finance long waits for approval.',
    ],
    [
      'What useful function might a harmful practice serve?',
      'Describe who benefits and how you could verify it…',
      'Delays sometimes uncover drainage risks. Check how often plans change after hearings.',
    ],
  ],
  [
    'users',
    'Wisdom of Crowds',
    'Wisdom of Crowds',
    'Separate independent judgments from widely repeated beliefs.',
    'Check diversity, independence, local knowledge and how opinions were combined. Look for sources that appear independent but repeat one original claim.',
    [
      'What is the mainstream belief?',
      'Trace the claim to its original sources…',
      'Neighbors say every new building makes flooding worse. Several cite the same newsletter.',
    ],
    [
      'How independent and diverse are the voices?',
      'Who is missing or copying someone else?',
      'Renters and civil engineers rarely attend evening hearings.',
    ],
    [
      'What would distinguish collective wisdom from conformity?',
      'Record evidence and a provisional verdict…',
      'Collect independent flood estimates before discussion and compare with measured runoff. Current evidence is weak.',
    ],
  ],
  [
    'anchor',
    'Minority Rule',
    'The Minority Rule',
    'Find the few who won’t bend, and check whether everyone else ends up following them.',
    'A small group can set the rule for all when it refuses the alternative, going along costs the others little, and nearly every setting includes at least one of them. Check all three. Some of the few won’t bend and others can’t. Minority here means few in number. The rule can hold a bad habit in place or spread a better one.',
    [
      'Who won’t bend, and how few are they?',
      'Name the group, its size and what it refuses…',
      'Four households appeal every plan above two floors. They are fewer than 1 in 100 residents.',
    ],
    [
      'What does it cost everyone else to go along?',
      'Small costs spread over many people rarely meet resistance…',
      'Redrawing a plan costs less than a six-month appeal. Most builders now propose two floors everywhere.',
    ],
    [
      'What would break the rule, or turn it to good use?',
      'Give the few their own option, or back a better rule…',
      'Offer the four households an early say on drainage. Two streets already insist on runoff figures, and builders now supply them with every plan.',
    ],
  ],
  [
    'waves',
    'Daoist Lens',
    'The Daoist Lens',
    'Notice what arises organically and what takes continuous effort to maintain.',
    'Imagine a requirement lapsing. Ask what people would keep doing voluntarily and whose needs might go unmet.',
    [
      'What happens organically?',
      'Notice informal cooperation and recurring behavior…',
      'Neighbors share photos of flooded streets.',
    ],
    [
      'What depends on continuous pressure?',
      'Identify mandates, subsidies, or enforcement…',
      'Staff must schedule a formal hearing even for minor changes.',
    ],
    [
      'Where could less effort preserve the same benefit?',
      'Consider a small, reversible simplification…',
      'Test an optional map for reporting drainage issues alongside existing hearings.',
    ],
  ],
  [
    'network',
    'Value Extraction',
    'Value Extraction',
    'Investigate who captures value, who pays, and why change might meet resistance.',
    'Treat extraction as a hypothesis about a mechanism. Test it against legitimate services, risks and costs before drawing conclusions.',
    [
      'Where might value be extracted?',
      'Follow money, time, access, or influence…',
      'Repeated filings create extra fees and consulting work.',
    ],
    [
      'What would justify that cost?',
      'Seek evidence for a useful service or hidden risk…',
      'Compare the fee with staff time and safety issues caught.',
    ],
    [
      'Who might resist change, and why?',
      'Anticipate objections, adaptations, and fair alternatives…',
      'Residents may fear losing their voice. Keep a public appeal route.',
    ],
  ],
  [
    'fingerprint',
    'Tacit Knowledge',
    'Tacit Knowledge',
    'Understand local judgment and hidden work before proposing a change.',
    'Watch a full cycle with people who do the work and those affected. Ask about exceptions that never appear in a manual.',
    [
      'Who understands the details firsthand?',
      'List practitioners and affected people to consult…',
      'Permit clerks, basement tenants and drainage engineers.',
    ],
    [
      'What did you learn from observing the work?',
      'Record exceptions, workarounds, and their purpose…',
      'A clerk checks old paper maps for buried streams missing from the digital record.',
    ],
    [
      'What remains uncertain, and what would make you pause?',
      'Name gaps to close before intervening…',
      'Coverage of the old maps is unknown. Pause any change to review until this is checked.',
    ],
  ],
  [
    'funnel',
    'Bottlenecks & Incentives',
    'Bottlenecks & Incentives',
    'Find where work stalls and which rewards keep it there.',
    'Compare queues, throughput and rework. Ask where the queue would move if one constraint disappeared.',
    [
      'Where is the binding constraint?',
      'Use wait times or capacity to test your claim…',
      'Files wait six weeks for one drainage reviewer.',
    ],
    [
      'Which incentives sustain it?',
      'Compare what each participant is rewarded for…',
      'Teams track completed submissions, even if they need rework.',
    ],
    [
      'What might shift the constraint?',
      'Predict the next bottleneck and unintended costs…',
      'An early completeness check could reduce rework but overwhelm intake staff.',
    ],
  ],
  [
    'route',
    'Strategic Leverage',
    'Strategic Leverage',
    'Use Sun Tzu’s emphasis on logistics to examine dependencies and long-term costs.',
    'Map the resources needed to sustain the current system and any alternative. Include recurring costs, recovery time and risks to essential services.',
    [
      'Which resources keep the system running?',
      'Map funding, staffing, information, and substitutes…',
      'Review depends on one specialist and access to archived maps.',
    ],
    [
      'How do the long-term costs compare?',
      'Compare ongoing costs, reserves, and who bears them…',
      'At 10 hours of rework a week, a 60-hour training effort breaks even in 12 weeks if it halves rework.',
    ],
    [
      'What reversible test could you run once the gaps are closed?',
      'Include a measure, a stop condition, and a rollback plan…',
      'After verifying maps, shadow a checklist for four weeks. Stop if it misses any hazard. Keep all existing reviews.',
    ],
  ],
]
// The screens of an analysis in reading order. A lens gets its number from its
// place in this list, and links use its name. The last screen is the conclusion.
const lensKeys = [
  'lindy',
  'selection',
  'crowds',
  'minority',
  'daoist',
  'extraction',
  'tacit',
  'bottlenecks',
  'leverage',
]
const lensAt = Object.fromEntries([...lensKeys, 'end'].map((key, j) => [key, j]))
const lensWord = 'nine'
// What the lenses help to find out together, with the color that stands for it.
const findings = [
  ['Persistence', 'coral', ['lindy', 'selection', 'minority', 'daoist']],
  ['Evidence', 'blue', ['crowds', 'tacit']],
  ['Intervention', 'mint', ['extraction', 'bottlenecks', 'leverage']],
]
const answerAt = (key, j) => 3 * lensAt[key] + j
// The popular version of the minority rule comes with a percentage. These are
// the studies behind the warning that no fixed share makes it work.
const shareEssay = [
  'Taleb · The Most Intolerant Wins',
  'https://medium.com/incerto/the-most-intolerant-wins-the-dictatorship-ofthe-small-minority-3f1f83ce4e15',
]
const shareStudies = [
  [
    'Everall et al. · 2025',
    '10.5194/esd-16-189-2025',
    'A review of studies on social norms puts the tipping point near 25%, with a range of 10% to 43%. It describes change at that size as possible, not inevitable.',
  ],
  [
    'Centola et al. · 2018',
    '10.1126/science.aas8827',
    'In an experiment with an established convention, minority groups overturned it once they reached a critical size. The authors expect that size to differ between settings.',
  ],
]
const cycles = [
  [
    'More fossil capacity',
    'More local dependence',
    'Pressure to extend plant life',
    'More fossil investment',
    'Plant payrolls and tax revenue can make retirement politically costly. Long contracts then encourage further investment in the same equipment.',
    'Check whether plants close on schedule in similar towns with diversified tax bases. If they do, local dependence may matter more than plant age.',
  ],
  [
    'Smaller cash buffer',
    'More emergency borrowing',
    'Higher debt payments',
    'Less ability to save',
    'A family may protect its livelihood today by borrowing, only to lose its margin for the next shock.',
    'Check loan terms and outcomes. If borrowing protects earnings enough to replenish savings, it may break the cycle.',
  ],
  [
    'Less food',
    'Poorer health',
    'Fewer paid workdays',
    'Less money for food',
    'A seasonal price spike can become a lasting income shock if missed meals reduce working capacity.',
    'Compare food prices, workdays and wages across seasons. Illness or lost employment may precede the price change.',
  ],
  [
    'Less reliable service',
    'More private substitutes',
    'Lower utility revenue',
    'Less maintenance',
    'If households with alternatives reduce purchases, the network can lose the revenue it needs for repairs.',
    'Check whether maintenance depends on volume-based charges or stable public funding.',
  ],
  [
    'More forest clearing',
    'Easier road access',
    'Higher returns to conversion',
    'More demand for land',
    'Roads built for one clearing can make the next conversion cheaper. The same roads may also improve access to schools and markets.',
    'Compare land-use changes along similar roads where customary rights differ. Check whether access actually came before clearing.',
  ],
  [
    'Less usable power',
    'Fewer business hours',
    'Lower household income',
    'More unpaid bills',
    'Outages or disconnections can shrink the income needed to stay connected.',
    'Check whether bills or technical failures explain lost hours. Billing changes will have little effect on a failing transformer.',
  ],
  [
    'More traffic emissions',
    'More exposure on foot',
    'More trips by car',
    'More congestion',
    'Where families can choose, polluted walking routes may encourage driving, exposing those who still walk.',
    'Ask travelers about actual mode choices. Unsafe crossings or long distances may explain driving better than air quality.',
  ],
  [
    'Higher housing costs',
    'Longer commutes',
    'Higher travel expenses',
    'Less room in the rent budget',
    'Moving outward may cut rent and still leave a family with fewer affordable options near work.',
    'Compare total monthly costs and travel time before and after a move. Better transit can reverse this pattern.',
  ],
  [
    'More failed referrals',
    'Less trust in services',
    'Later care seeking',
    'More severe cases',
    'If previous referrals fail, families may hesitate next time. Severe illness on arrival can further strain limited care capacity.',
    'Use anonymized timelines to separate loss of trust from price, distance and the severity of illness at onset.',
  ],
  [
    'Less reliable collection',
    'Fewer paying users',
    'Lower fee revenue',
    'Less capacity for service',
    'Poor service can push households out of a fee-funded system, leaving fewer resources to maintain it.',
    'Compare service disruptions with payment records. A tax-funded service or seasonal flooding may follow a different pattern.',
  ],
]
const edges = [
  [0, 1, 'Heat can reduce paid outdoor work. Lower savings can leave households less able to adapt.'],
  [0, 2, 'Drought and extreme heat can reduce yields and drive food price spikes.'],
  [0, 3, 'Changing rainfall can strain sources and overwhelm treatment during floods.'],
  [
    0,
    4,
    'Clearing forest releases stored carbon. Warming and drought can increase fire risk in remaining forest.',
  ],
  [
    0,
    5,
    'Clean power can expand access while avoiding emissions, provided households can afford the service.',
  ],
  [
    0,
    6,
    'Burning fossil fuels releases CO₂ and pollutants or their precursors. Cleaner combustion alone may leave carbon emissions unchanged.',
  ],
  [
    0,
    7,
    'Floods and heat threaten poorly protected homes. Rebuilding can push rents beyond existing residents’ budgets.',
  ],
  [
    1,
    2,
    'Higher food prices take a larger share of low incomes. Poor nutrition can then restrict earning potential.',
  ],
  [
    1,
    5,
    'Connection fees can exclude low-income households. Unreliable electricity limits income from home businesses.',
  ],
  [1, 7, 'High rents compete with food and medical spending. Displacement can sever access to work.'],
  [1, 9, 'Installation fees and recurring charges can put sanitation services beyond a family’s budget.'],
  [2, 3, 'Irrigation can support harvests while drawing down drinking water supplies.'],
  [
    2,
    4,
    'Expanding farmland can increase local production at the cost of forest cover and future ecosystem services.',
  ],
  [2, 8, 'Undernutrition increases vulnerability to illness in early childhood.'],
  [3, 8, 'Unsafe drinking water increases the risk of diarrheal illness in young children.'],
  [3, 9, 'Poor waste containment can contaminate nearby water sources and increase treatment costs.'],
  [4, 6, 'Smoke from forest fires can raise particle exposure far from the burned area.'],
  [5, 6, 'Unreliable power can make households depend on smoky backup fuels.'],
  [6, 8, 'Fine particle exposure can worsen respiratory illness in young children.'],
  [7, 9, 'Insecure tenure can discourage investment in toilets and waste collection.'],
  [7, 8, 'Crowding and unsafe structures can increase infection and injury risks for children.'],
  [8, 9, 'Safe sanitation can reduce exposure to pathogens that cause childhood illness.'],
]
const limits = [
  'Excludes land-use change. Annual CO₂ emissions measure one driver of warming, not the temperature response or other gases.',
  'The $3 international line uses 2021 purchasing power parity. It misses local living costs and vulnerability just above the line.',
  'An estimate of chronic dietary energy shortfalls. It can miss food quality, sudden shortages and seasonal hunger.',
  'Safe access requires an improved source on premises, available when needed and free from specified contamination. National averages hide local interruptions.',
  'Total forest area includes planted forests. Net changes can conceal the loss of native habitat.',
  'Access does not show hours of service, affordability or clean cooking availability.',
  'Population-weighted outdoor fine particle exposure. A global average hides neighborhood peaks and indoor exposure.',
  'A measure of urban housing deprivation. Housing insecurity also includes high rent burdens, eviction risk and homelessness.',
  'Estimated probability of dying before age five. The average obscures variation by age, location and cause.',
  'Basic service means an improved facility that is not shared with other households. It does not establish safe treatment of waste.',
]
