// =========================================================================
// LOOTY BAY OPS — COMPLETE ROB RUN GAME DATABASE & ENCYCLOPEDIA
// Steam App ID: 4262460 (Developed by Kefir)
// =========================================================================

window.ROBRUN_DATA = {
  // =========================================================================
  // TIMER PRESETS (HEISTS, DRILLS, BASE, GROW ROOMS, PRISON, WIPE)
  // =========================================================================
  TIMER_PRESETS: {
    heist: [
      { id: 'mini-drill', name: 'Mini-Drill Safe Breach', durationSec: 60, category: 'heist', note: '60s loud drill timer for Bank, Grand Hotel, and Art Gallery safes. Watch doors & alarms!' },
      { id: 'bank-vault-drill', name: 'Bank Main Vault Drill', durationSec: 180, category: 'heist', note: 'Main Vault breach window — city-wide alarm broadcasts immediately. Hold choke points!' },
      { id: 'usb-hack', name: 'Computer USB Hack', durationSec: 45, category: 'heist', note: 'Locked-room computer hack (Grand Hotel / Police Station = +2 USB points).' },
      { id: 'alarm-heat', name: 'City Alarm Heat Cooldown', durationSec: 120, category: 'heist', note: 'Wait out cop response before approaching Fence drop-offs or city exits.' },
      { id: 'fence-scout', name: 'Fence Ambush Check', durationSec: 30, category: 'heist', note: 'Scout Fence perimeter for camping cops/rivals before unloading cargo.' }
    ],
    base: [
      { id: 'grow-cycle', name: 'Grow Room Harvest Cycle', durationSec: 20 * 60, category: 'base', note: 'Bushes auto-regrow after harvest — collect packages regularly and sell to Fence.' },
      { id: 'chem-lab', name: 'Chemical Lab Production', durationSec: 30 * 60, category: 'base', note: 'Base passive contraband production batch reminder.' },
      { id: 'cargo-bench', name: 'Cargo Workbench Crack', durationSec: 90, category: 'base', note: 'Opening stolen safes/crates on your Base Cargo Workbench yields higher payout than direct Fence sales!' },
      { id: 'raid-block', name: 'Base Raid-Block Lockout', durationSec: 15 * 60, category: 'base', note: 'Structure relocation/editing locked while raided — internal laptops/terminals stay usable.' },
      { id: 'district-tax', name: 'District Tax / Plot Rent Check', durationSec: 12 * 3600, category: 'base', note: 'Keep district taxes & plot upkeep paid so you do not lose your hideout!' }
    ],
    law: [
      { id: 'prison-short', name: 'Prison Sentence (Short — 5m)', durationSec: 5 * 60, category: 'law', note: 'Serving sentence counts toward Veteran server Jail Time unlock.' },
      { id: 'prison-med', name: 'Prison Sentence (Medium — 15m)', durationSec: 15 * 60, category: 'law', note: 'Remember: Surrendering saves your core equipped gear vs dying!' },
      { id: 'prison-long', name: 'Prison Sentence (Heavy — 30m)', durationSec: 30 * 60, category: 'law', note: 'High notoriety arrest sentence or attempt a coordinated prison break.' },
      { id: 'cop-shift', name: 'Police Shift Patrol', durationSec: 30 * 60, category: 'law', note: 'Free station kit! Great for learning criminal escape routes & earning bounties.' }
    ]
  },

  // =========================================================================
  // LOOTY BAY DISTRICTS & GLOBAL STATE MAP GUIDE
  // =========================================================================
  LOCATIONS: [
    {
      id: 'downtown',
      name: 'Downtown (Looty Bay)',
      layer: 'Looty Bay Raid City',
      tier: 'High Risk / Endgame Heist',
      summary: 'Financial heart of Looty Bay and home to the Looty Bay Bank. Highest cash density on the map, heavy cop patrol presence, and fierce clan PvP around vault alarms.',
      targets: [
        'Looty Bay Bank (Main Vault, Inner Gold Vault, Deposit Boxes, Mini-Drill Safes)',
        'Downtown Commercial Offices & Manager Rooms',
        'High-value ATMs, Cash Registers & Store Safes'
      ],
      keysNeeded: [
        'Bank Main Vault Drill (Bartered at Lenny\'s Suspicious Door)',
        'Gold Vault ID Card (Trade full Deposit Box Key set at Lenny\'s)',
        'Mini-Drills (for Bank & office large safes)',
        'Lockpicks (quiet store entries)'
      ],
      exitsAndRoutes: [
        'East & West City Exits — loot is ONLY secured once physically transported past the exits!',
        'Keep a fast getaway vehicle or cargo van parked in a side alley (hidden from main road cops).'
      ],
      dangerNotes: 'Triggering the Bank alarm broadcasts to the ENTIRE server. Real-player cops and rival clans will rush Downtown within 30–60 seconds.'
    },
    {
      id: 'sunny-beach',
      name: 'Sunny Beach (Looty Bay)',
      layer: 'Looty Bay Raid City',
      tier: 'Medium-High Risk / Luxury Heist',
      summary: 'Coastal luxury strip housing the Grand Hotel, beachfront cafés, convenience stores, and the famous Buletti Soltempra hypercar exhibition.',
      targets: [
        'Grand Hotel (Buletti Soltempra exhibition car, 2 Mini-Drill safes, jewelry & cash stacks)',
        'Grand Hotel Locked Computer Room (+2 USB Hacking Tool points — essential for Bank prep!)',
        'Sunny Beach Cafés, Convenience Stores & Hotel Room Safes (Green/Uncommon Safe Keys)'
      ],
      keysNeeded: [
        'Jammer (rare high-notoriety Bank Vault drop — required to steal Buletti Soltempra)',
        'Hotel Room Keys & Keycards (backrooms & manager safes)',
        'Mini-Drills (2 hotel safes)',
        'USB Hacking Tool (charge +2 points on Hotel computer)'
      ],
      exitsAndRoutes: [
        'Coastal highway provides a fast straightaway toward the city exit for vehicle extractions.',
        'Watch for player-cops camping beachfront roads and nearby Fence turn-ins.'
      ],
      dangerNotes: 'Grand Hotel is one of the best stops to charge your USB Hacking Tool (+2 pts) and farm Action Camera points before attempting the Bank.'
    },
    {
      id: 'parkside',
      name: 'Parkside (Looty Bay)',
      layer: 'Looty Bay Raid City',
      tier: 'High Risk / Cop HQ & Art Gallery',
      summary: 'Civic & cultural district containing BOTH the Police Station (real player-cop spawn & armory) and the Art Gallery (Legendary Keycard #6 vault).',
      targets: [
        'Art Gallery (Inner Vault Golden Egg / Statues, multiple 60s Mini-Drill basement safes, gun racks)',
        'Art Gallery Computer (USB Hacking Tool points)',
        'Police Station (Armory ID loot, Station Computer +2 USB points — extreme cop danger!)'
      ],
      keysNeeded: [
        'Keycard #6 (Legendary) — unlocks Art Gallery inner vault areas',
        'Police Armory ID Card — high-tier weapon/armor caches',
        'Mini-Drills (60s per basement safe in Art Gallery)',
        'USB Hacking Tool (+2 points at Police Station computer)'
      ],
      exitsAndRoutes: [
        'Parkside sits right next to active Police shifts — NEVER linger after an alarm.',
        'Stage a getaway driver outside the Art Gallery perimeter to load heavy statues & cargo fast.'
      ],
      dangerNotes: 'Because player-cops gear up and start shifts at the Parkside Police Station, assume cops are always within sprint distance.'
    },
    {
      id: 'loraine-hills',
      name: 'Loraine Hills (Looty Bay)',
      layer: 'Looty Bay Raid City',
      tier: 'Low-Medium Risk / Stealth & Starter Farming',
      summary: 'Upscale hillside neighborhood with lower immediate cop density than Downtown/Parkside. Prime district for quiet lockpick runs, starter cash, and safes.',
      targets: [
        'Hillside Residences & Hidden Safes',
        'Neighborhood Convenience Stores & Cash Registers',
        'Quiet Action Camera point farming (with Mask on)'
      ],
      keysNeeded: [
        'Lockpicks (silent entry without broadcasting immediate city alarms)',
        'Uncommon / Green Safe Keys',
        'Mini-Drills for larger residential safes'
      ],
      exitsAndRoutes: [
        'Elevated roads let you spot approaching cop headlights early.',
        'Ideal warm-up route for First-Timers servers or solo masked runs.'
      ],
      dangerNotes: 'Even in quieter districts, every player you pass is a real human — stay Unmasked (Citizen) while scouting, then Mask Up only when ready to hit.'
    },
    {
      id: 'lennys-motel',
      name: 'Lenny\'s Motel (Central Desert Hub)',
      layer: 'Global / State Map',
      tier: 'Primary Safe Hub & Progression HQ',
      summary: 'Your desert highway home base before buying a plot. Houses Lenny\'s Research Tree, the Suspicious Barter Door, Cash Stash, Roulette Table, and free Parking Terminal rentals.',
      targets: [
        'Lenny\'s Research Tree (unlock Black Market shipments, gear, tools & base upgrades)',
        'Suspicious Barter Door (Craft Bank Main Vault Drill & trade Deposit Box Keys for Gold Vault ID)',
        'Black Market Laptop (gear up before heading into Looty Bay)',
        'Parking Terminal (grab free rental cars to reach Looty Bay)'
      ],
      keysNeeded: [
        'Bank Drill Barter: 1× Filled Action Cam (70 pts @ Notoriety 3+) + 2× Full USB Hacking Tools + $50,000',
        'Gold Vault ID Barter: Full set of Deposit Box Keys'
      ],
      exitsAndRoutes: [
        'Direct highway straight into Looty Bay and neighboring State settlement districts.',
        'Accessible anytime; once you build a base, you can also open Lenny\'s Tree from your base laptop!'
      ],
      dangerNotes: 'Remember: Cash stored in your bank/stash is STILL WIPED every 7 days during the Federal Raid wipe — spend it and run big heists!'
    },
    {
      id: 'state-tier1',
      name: 'Tier 1 Districts (Dustbowl, Redstone, Fairfield, Rustvale)',
      layer: 'Global / State Map',
      tier: 'Starter Base Plots & Low Tax',
      summary: 'Outer desert & highway settlement zones where new players and solo grinders rent their first plots, drop a Trailer or Starter House, and build their first Grow Room.',
      targets: [
        'Starter Base Plots (Trailers & Small Houses)',
        'Early Grow Rooms & Cargo Workbenches',
        'Low-profile vehicle storage away from mega-clans'
      ],
      keysNeeded: [
        'Electronic Fuses (NEVER leave a plot with 0 fuses — instant decoder raid target!)',
        'Alarm System module for your Security Panel'
      ],
      exitsAndRoutes: [
        'Easy highway access back to Lenny\'s Motel and Looty Bay outskirts.',
        'Hide personal cars inside/behind structures so carjackers don\'t spot them.'
      ],
      dangerNotes: 'Trailers have low natural defense points — pack your Security Panel full of Electronic Fuses immediately after placing workbenches or safes.'
    },
    {
      id: 'state-tier2',
      name: 'Tier 2 Districts (Rivertown, Fallrock, El Peso)',
      layer: 'Global / State Map',
      tier: 'Mid-Game Clan Settlements',
      summary: 'Mid-tier residential and industrial districts supporting larger Houses, multi-table Grow Rooms, Chemical Labs, and coordinated small-gang hideouts.',
      targets: [
        'Medium/Large House Plots & Expanded Stashes',
        'Multi-Table Grow Rooms & Chemical Labs',
        'Mid-tier rival base raiding opportunities (scout Fuse counts first!)'
      ],
      keysNeeded: [
        'Epic (+3) & Legendary (+5) Electronic Fuses for base security',
        'Decoders (bring exact count calculated from target base tier + fuses)'
      ],
      exitsAndRoutes: [
        'Centralized positioning between outer starter zones and the Highlands endgame.'
      ],
      dangerNotes: 'The more lavish your base looks, the more raiders it attracts. Always install an Alarm System so your clan gets alerted the second a Decoder starts.'
    },
    {
      id: 'state-tier3',
      name: 'Tier 3 Central District (Highlands)',
      layer: 'Global / State Map',
      tier: 'Endgame Villas & Clan Warfare',
      summary: 'Premier central district reserved for dominant crime families, fortified Villas, territory control, district tax wars, and massive endgame loot stashes.',
      targets: [
        'Luxury Villas & Heavily Fortified Clan Compounds',
        'Territory Control & City Business Taxation',
        'High-stakes Syndicate Raids & Counter-Raids'
      ],
      keysNeeded: [
        'Legendary (+5) & Red/Top Electronic Fuses in every security slot',
        'Large stockpiles of high-tier Decoders for rival Villa breaches'
      ],
      exitsAndRoutes: [
        'Prime central access to Looty Bay heists — expect constant rival scouts and ambush squads.'
      ],
      dangerNotes: 'Organize clan roles (scouts, drivers, breacher, defense). Never leave high-tier guns or unlaundered cash in an unfused annex.'
    }
  ],

  // =========================================================================
  // MAJOR HEIST & OPERATION PLAYBOOKS
  // =========================================================================
  HEISTS: [
    {
      id: 'bank-heist',
      name: 'Looty Bay Bank (Main Vault & Gold Vault)',
      district: 'Downtown',
      difficulty: 'Extreme (Server-Wide Alarm)',
      payout: '$150,000 – $500,000+ (Gold Bars, Cash Stacks, Rare Jammer)',
      prepChecklist: [
        '1× Filled Action Camera (earn 70 criminal points while at Notoriety Level 3+)',
        '2× Fully Charged USB Hacking Tools (hack locked computers at Grand Hotel & Police Station = +2 pts each)',
        '$50,000 Cash -> Barter all three at Lenny\'s Motel Suspicious Door for the Bank Main Vault Drill',
        'Optional: Full set of Deposit Box Keys -> Barter at Lenny\'s for Gold Vault ID Card',
        '2–4 Mini-Drills for inner large safes + Cargo Van / fast getaway car + Full Squad'
      ],
      steps: [
        'Scout Downtown Unmasked (Citizen) to verify cop density before parking your getaway vehicle.',
        'Mask up together, clear security/rivals, and plant the Main Vault Drill (alarm broadcasts city-wide!).',
        'Assign 1–2 shooters to hold entrances while teammates run Mini-Drills (60s) on deposit boxes & safes.',
        'Use Gold Vault ID Card to breach the inner Gold Vault — check for Gold Bars AND ultra-rare Jammer (higher drop chance at Notoriety 5!).',
        'Load heavy cargo into your vehicle and sprint for the East or West city exit. Nothing is safe until past the exit!',
        'Bring portable safes/cargo back to your Base Cargo Workbench to crack for maximum payout instead of rushing Fence.'
      ],
      quickLoot: [
        { name: 'Gold Bar', value: 25000, category: 'Bank Vault' },
        { name: 'Bank Cash Stack', value: 15000, category: 'Bank Vault' },
        { name: 'Gold Safe Cargo', value: 65000, category: 'Cargo' },
        { name: 'Jammer (Rare Drop!)', value: 120000, category: 'Heist Tool' },
        { name: 'Deposit Box Key', value: 12000, category: 'Key' }
      ]
    },
    {
      id: 'grand-hotel',
      name: 'Grand Hotel Heist (Buletti Soltempra)',
      district: 'Sunny Beach',
      difficulty: 'Hard (Loud Exhibition Alarm)',
      payout: '$80,000 – $250,000+ (Hypercar, Jewelry, Safes, +2 USB)',
      prepChecklist: [
        'Jammer (required to steal the luxury exhibition Buletti Soltempra car)',
        '2× Mini-Drills (for the two Hotel safes)',
        'USB Hacking Tool (to siphon +2 points from the locked Hotel computer)',
        'Hotel Room Keycards / Lockpicks'
      ],
      steps: [
        'Enter Sunny Beach and hit the locked Hotel computer first for +2 USB Hacking Tool points.',
        'Sweep cash stacks, jewelry displays, and start Mini-Drills (60s each) on the 2 hotel safes.',
        'If carrying a Jammer, disable the exhibition security and claim the Buletti Soltempra.',
        'Alarm alerts the entire city — blast straight down the coastal highway toward the city exit!',
        'Avoid main Fence choke points if cops are trailing; stash vehicle at your hidden base plot first.'
      ],
      quickLoot: [
        { name: 'Buletti Soltempra (Exhibition Car)', value: 180000, category: 'Vehicle' },
        { name: 'Hotel Jewelry Case', value: 18000, category: 'Contraband' },
        { name: 'Hotel Safe Cargo', value: 32000, category: 'Cargo' },
        { name: 'Hotel Cash Stack', value: 10000, category: 'Cash' },
        { name: 'USB Hack (+2 pts)', value: 5000, category: 'Intel' }
      ]
    },
    {
      id: 'art-gallery',
      name: 'Art Gallery Vault Heist (Keycard #6)',
      district: 'Parkside',
      difficulty: 'Hard (Next to Police HQ!)',
      payout: '$90,000 – $220,000+ (Golden Egg, Statues, Gun Racks)',
      prepChecklist: [
        'Keycard #6 (Legendary) — mandatory for inner vault access',
        '2–3 Mini-Drills (60s per basement/inner safe)',
        'USB Hacking Tool (for Gallery computer hack points)',
        'Fast getaway vehicle + dedicated lookout (Police Station is right in Parkside!)'
      ],
      steps: [
        'Check Police Station activity in Parkside before masking up — cops spawn seconds away.',
        'Swipe Keycard #6 to enter the inner vault and grab high-value centerpieces (Golden Egg / Statues).',
        'Loot high-end gun racks and run 60s Mini-Drills on the basement safes.',
        'Hack the gallery computer for USB points while drills tick down.',
        'Extract immediately via side streets — NEVER fight a prolonged gunfight in Parkside against respawning cops!'
      ],
      quickLoot: [
        { name: 'Golden Egg Centerpiece', value: 95000, category: 'Artifact' },
        { name: 'Rare Gallery Statue', value: 42000, category: 'Artifact' },
        { name: 'Gallery Basement Safe', value: 35000, category: 'Cargo' },
        { name: 'Gallery Gun Rack Rifle', value: 28000, category: 'Weapon' },
        { name: 'Keycard #6 (Legendary)', value: 75000, category: 'Keycard' }
      ]
    },
    {
      id: 'quiet-streets',
      name: 'Stealth Store, Safe & USB Prep Route',
      district: 'Loraine Hills / Sunny Beach',
      difficulty: 'Easy-Medium (Best Solo Loop)',
      payout: '$30,000 – $85,000 / run (Low Risk)',
      prepChecklist: [
        'Mask + Lockpicks + Action Camera (to build 70 pts)',
        'Green/Uncommon Store & Café Safe Keys',
        'Free Rental Car from Parking Terminal (zero vehicle risk!)'
      ],
      steps: [
        'Grab a free rental car at Lenny\'s Motel Parking Terminal so you risk zero personal vehicles.',
        'Use Lockpicks on convenience stores, cafés, and backroom registers to avoid loud alarms.',
        'Keep your Action Camera active while hitting Notoriety 3+ to fill the 70-point Bank Drill requirement.',
        'Remember the Golden Rule: If cornered by player-cops with no escape, SURRENDER to keep your core equipped gear instead of dying and losing everything!',
        'Sell small loot to a scouted Fence, or haul portable safes back to your base Cargo Workbench.'
      ],
      quickLoot: [
        { name: 'Store Safe Cargo', value: 14000, category: 'Cargo' },
        { name: 'Cash Register Bundle', value: 4500, category: 'Cash' },
        { name: 'Green Safe Key', value: 6000, category: 'Key' },
        { name: 'Holiday / Special Gift Cargo', value: 18000, category: 'Cargo' },
        { name: 'Electronic Fuse (Uncommon)', value: 5000, category: 'Base' }
      ]
    },
    {
      id: 'base-raid',
      name: 'Rival Base Raid & Grow Room Takedown',
      district: 'State Map (Tier 1–3 Districts)',
      difficulty: 'Medium-Extreme (Depends on Fuses)',
      payout: 'Stashed Safes, Guns, Grow Packages, Unlaundered Cash',
      prepChecklist: [
        'Use our Raid Calculator tab to bring exact Decoders needed (Base Defense + Fuse Points)',
        'Extra Ammo & Armor (guns cannot be repaired and lose durability on death!)',
        'Cargo Vehicle with large trunk capacity to haul out enemy safes & grow packages',
        'Clan lookout watching for the defending owner responding to their Alarm System'
      ],
      steps: [
        'Scout target settlement plots first: Trailers & small houses with low Fuse counts yield the best Decoder ROI.',
        'Check if an Alarm System is mounted on the Security Panel — expect the owner/clan to respond as soon as hacking begins!',
        'Breach with Decoders; once inside, trigger Raid-Block prevents the owner from editing/moving walls.',
        'Prioritize Grow Room packages, unlocked safes, high-tier weapons, Electronic Fuses, and Keycards.',
        'Extract back to your own fortified plot and immediately launder/stash your gains.'
      ],
      quickLoot: [
        { name: 'Grow Room Package', value: 12000, category: 'Contraband' },
        { name: 'Stolen AK / Assault Rifle', value: 32000, category: 'Weapon' },
        { name: 'Legendary Electronic Fuse', value: 25000, category: 'Base' },
        { name: 'Raided Base Safe', value: 45000, category: 'Cargo' },
        { name: 'Stolen Decoder', value: 15000, category: 'Raid Tool' }
      ]
    }
  ],

  // =========================================================================
  // COMPLETE ITEM, KEY, TOOL, WEAPON & VEHICLE DATABASE
  // =========================================================================
  ITEMS: [
    // KEYS & KEYCARDS
    { name: 'Gold Vault ID Card', category: 'Keys & Cards', rarity: 'Legendary', location: 'Lenny\'s Motel Barter (Full Deposit Box Key Set)', use: 'Unlocks the inner Gold Vault inside Looty Bay Bank.' },
    { name: 'Keycard #6', category: 'Keys & Cards', rarity: 'Legendary', location: 'High-tier Loot / Barter / Safes', use: 'Unlocks the Art Gallery inner vault (Golden Egg & statues).' },
    { name: 'Police Armory ID Card', category: 'Keys & Cards', rarity: 'Epic', location: 'Parkside / High-tier Barter & Drops', use: 'Unlocks restricted Police Station Armory caches.' },
    { name: 'Deposit Box Keys (Set)', category: 'Keys & Cards', rarity: 'Rare', location: 'Looty Bay Bank / Safes / Looting', use: 'Collect a full set to barter at Lenny\'s for the Gold Vault ID Card.' },
    { name: 'Grand Hotel Room / Manager Key', category: 'Keys & Cards', rarity: 'Uncommon', location: 'Sunny Beach / City Looting', use: 'Opens locked Grand Hotel rooms, backrooms & USB computer room.' },
    { name: 'Store & Café Safe Keys (Green)', category: 'Keys & Cards', rarity: 'Uncommon', location: 'Sunny Beach, Downtown & Loraine Hills', use: 'Opens mapped cash registers, cafés, convenience store safes.' },

    // HEIST TOOLS
    { name: 'Bank Main Vault Drill', category: 'Heist Tools', rarity: 'Legendary', location: 'Lenny\'s Suspicious Door Barter ONLY', use: 'Recipe: 1× Action Cam (70 pts @ Notoriety 3+) + 2× Full USB Tools + $50,000.' },
    { name: 'Jammer', category: 'Heist Tools', rarity: 'Legendary', location: 'Ultra-rare Bank Vault drop (best chance at Notoriety 5)', use: 'Required to disable alarms and steal the Buletti Soltempra at Grand Hotel.' },
    { name: 'Mini-Drill', category: 'Heist Tools', rarity: 'Rare', location: 'Black Market / Lenny\'s Tree / City Drops', use: 'Cracks large safes in Bank, Grand Hotel, and Art Gallery (~60s loud timer).' },
    { name: 'USB Hacking Tool', category: 'Heist Tools', rarity: 'Rare', location: 'Lenny\'s / Black Market', use: 'Charge at locked keycard computers (Grand Hotel & Police Station = +2 pts each). Need 2 full for Bank Drill.' },
    { name: 'Action Camera', category: 'Heist Tools', rarity: 'Uncommon', location: 'Black Market / Lenny\'s', use: 'Record 70 criminal action points at Notoriety Level 3+ to barter for Bank Vault Drill.' },
    { name: 'Lockpicks', category: 'Heist Tools', rarity: 'Common', location: 'Black Market / Starter Loot', use: 'Silent store/door entry — pull quiet robberies without triggering instant cop alarms.' },
    { name: 'Criminal Mask', category: 'Heist Tools', rarity: 'Common', location: 'Starter / Black Market', use: 'Toggle ON to become Criminal (can rob & loot, full inventory drop on death). OFF = Safe Citizen.' },

    // BASE DEFENSE & RAIDING
    { name: 'Electronic Fuse (Uncommon — Tier I)', category: 'Base & Raiding', rarity: 'Uncommon', location: 'City Loot / Black Market', use: 'Adds +1 Defense Point to a building Security Panel slot.' },
    { name: 'Electronic Fuse (Epic — Tier II)', category: 'Base & Raiding', rarity: 'Epic', location: 'Safes / Black Market / Lenny\'s Tree', use: 'Adds +3 Defense Points to a building Security Panel slot.' },
    { name: 'Electronic Fuse (Legendary — Tier III)', category: 'Base & Raiding', rarity: 'Legendary', location: 'High-tier Vaults / Barter', use: 'Adds +5 Defense Points to a Security Panel slot — strong raid deterrent.' },
    { name: 'Electronic Fuse (Red / Endgame)', category: 'Base & Raiding', rarity: 'Mythic', location: 'Endgame Vaults / Shipments', use: 'Adds +7 Defense Points — makes Villas extremely expensive to decode.' },
    { name: 'Decoder (Tier I — Standard)', category: 'Base & Raiding', rarity: 'Uncommon', location: 'Black Market / Lenny\'s Tree', use: 'Removes 1 Defense Point per breach charge on enemy base panels.' },
    { name: 'Decoder (Tier II — Advanced)', category: 'Base & Raiding', rarity: 'Epic', location: 'Lenny\'s Research Shipments', use: 'Removes 3 Defense Points per charge — efficient for Houses & Grow Rooms.' },
    { name: 'Decoder (Tier III — Master)', category: 'Base & Raiding', rarity: 'Legendary', location: 'High-tier Lenny\'s Tree / Vaults', use: 'Removes 5 Defense Points per charge — required for fortified Villas.' },
    { name: 'Base Alarm System', category: 'Base & Raiding', rarity: 'Rare', location: 'Lenny\'s Tree / Black Market', use: 'Fits Security Panel alarm slot; broadcasts instant alert to you & clan the second a raid begins.' },
    { name: 'Cargo Workbench', category: 'Base & Raiding', rarity: 'Rare', location: 'Base Building Menu', use: 'Cracks stolen safes, crates, and gift cargo at your base for MUCH higher payout than raw Fence sales.' },
    { name: 'Grow Table (Grow Room)', category: 'Base & Raiding', rarity: 'Rare', location: 'Base Building / Lenny\'s Tree', use: 'Cultivates regenerating bushes for passive contraband packages to sell to Fence.' },

    // SAFES & CARGO
    { name: 'Gold Safe / Bank Cargo', category: 'Safes & Cargo', rarity: 'Legendary', location: 'Looty Bay Bank / High-tier Vaults', use: 'Heavy portable cargo — haul in vehicle trunk to Base Cargo Workbench for huge cash/gold payouts.' },
    { name: 'Store & Hotel Safe', category: 'Safes & Cargo', rarity: 'Rare', location: 'Grand Hotel, Art Gallery, Stores', use: 'Open at Base Cargo Workbench or sell directly to a Fence (watch for cop campers!).' },
    { name: 'Holiday Gift Box Cargo', category: 'Safes & Cargo', rarity: 'Special', location: 'Looty Bay Seasonal Update Spots', use: 'Special event portable cargo added in the Christmas update — crack at Workbench or Fence.' },

    // WEAPONS & GEAR
    { name: 'Starter Pistol / Sidearm', category: 'Weapons & Gear', rarity: 'Common', location: 'Black Market / Street Loot', use: 'Cheap early defense. NOTE: Weapons cannot be repaired and lose durability on death!' },
    { name: 'Tactical SMG / Shotgun', category: 'Weapons & Gear', rarity: 'Uncommon', location: 'Black Market / Art Gallery / Cops', use: 'Dominates close-quarters inside Bank hallways, Hotel rooms, and Base raids.' },
    { name: 'Assault Rifle (AK Series)', category: 'Weapons & Gear', rarity: 'Epic', location: 'Lenny\'s Tree Research / Armory / Raids', use: 'Top mid/late PvP rifle. Use First-Person ADS for tighter recoil control.' },
    { name: 'Police Issue Shift Kit', category: 'Weapons & Gear', rarity: 'Special', location: 'Parkside Police Station (On-Duty)', use: 'FREE loadout while working a Police Shift — zero personal gear risk while learning routes!' },

    // VEHICLES
    { name: 'Parking Terminal Rental Car', category: 'Vehicles', rarity: 'Common', location: 'Lenny\'s Motel & City Parking Terminals', use: 'FREE starter transport! Zero loss if destroyed or abandoned during a hot escape.' },
    { name: 'Cargo Van / Heavy Truck', category: 'Vehicles', rarity: 'Rare', location: 'Lenny\'s Shipments / Base Garage', use: 'Essential trunk space for hauling multiple stolen Safes, Gold Cargo, and Raid loot.' },
    { name: 'Buletti Soltempra', category: 'Vehicles', rarity: 'Legendary', location: 'Grand Hotel Exhibition (Requires Jammer)', use: 'Top getaway hypercar in Looty Bay — keep hidden inside your fortified base plot!' }
  ],

  // =========================================================================
  // BASE DEFENSE TIERS & DECODER CALCULATOR DATA
  // =========================================================================
  BASE_BUILDINGS: [
    { id: 'trailer', name: 'Trailer (Starter)', baseDef: 3, fuseSlots: 4, note: 'Cheap Tier 1 starter hideout — easy raid target unless all 4 fuse slots are filled.' },
    { id: 'grow-room', name: 'Grow Room / Chem Lab', baseDef: 5, fuseSlots: 6, note: 'High-value passive production building — ALWAYS install an Alarm System + high-tier fuses.' },
    { id: 'small-house', name: 'Small House', baseDef: 6, fuseSlots: 6, note: 'Solid solo/duo base for Cargo Workbench + vehicle cover.' },
    { id: 'large-house', name: 'Large House (Tier 2)', baseDef: 10, fuseSlots: 8, note: 'Mid-game squad HQ with generous safe & stash space.' },
    { id: 'villa', name: 'Luxury Villa (Highlands Tier 3)', baseDef: 16, fuseSlots: 12, note: 'Endgame clan fortress — fully fused Villas require huge Decoder stockpiles to breach.' }
  ],

  DECODER_TIERS: [
    { name: 'Tier I Decoder (Standard)', power: 1, estCost: 4500 },
    { name: 'Tier II Decoder (Advanced)', power: 3, estCost: 12000 },
    { name: 'Tier III Decoder (Master)', power: 5, estCost: 22000 }
  ],

  // =========================================================================
  // LENNY'S TREE & WIPE PROGRESSION CHECKLIST
  // =========================================================================
  LENNY_MILESTONES: [
    { id: 'lm-firstserver', tier: 'Day 1', name: 'Start on First-Timers Server & Grab Free Rental Car', detail: 'Use Parking Terminal at Lenny\'s Motel to scout Looty Bay with zero vehicle risk.' },
    { id: 'lm-copshift', tier: 'Day 1', name: 'Complete 1 Police Shift at Parkside Station', detail: 'Free kit, bounty income, and lets you learn where criminals & Fence campers hang out.' },
    { id: 'lm-plot', tier: 'Day 1–2', name: 'Rent First Base Plot (Tier 1 District) & Place Trailer', detail: 'Claim plot in Dustbowl/Redstone/Fairfield/Rustvale and immediately add Electronic Fuses.' },
    { id: 'lm-workbench', tier: 'Day 2', name: 'Build Cargo Workbench & Security Alarm System', detail: 'Crack stolen safes at your base for higher payouts than raw Fence sales; never get offline-raided silently.' },
    { id: 'lm-grow', tier: 'Day 2–3', name: 'Set Up Grow Room + Grow Tables', detail: 'Start passive regenerating bush income to fund weapons, fuses, and decoders.' },
    { id: 'lm-ak', tier: 'Day 3–4', name: 'Unlock Assault Rifle (AK) & Mini-Drills in Lenny\'s Tree', detail: 'Access via Lenny\'s Motel or Base Laptop; required for Art Gallery & Bank safes.' },
    { id: 'lm-usb', tier: 'Day 4', name: 'Fill 2× USB Hacking Tools (Grand Hotel + Police Station)', detail: 'Each locked room computer gives +2 points toward Bank Vault Drill barter.' },
    { id: 'lm-cam', tier: 'Day 4–5', name: 'Fill Action Camera (70 pts at Notoriety 3+)', detail: 'Combine with 2× USB Tools + $50,000 at Lenny\'s Suspicious Door -> Bank Main Vault Drill!' },
    { id: 'lm-gallery', tier: 'Day 5', name: 'Run Art Gallery Vault (Keycard #6)', detail: 'Extract Golden Egg centerpiece, statues, and basement safe cargo.' },
    { id: 'lm-bank', tier: 'Day 5–6', name: 'Execute Looty Bay Bank Main Vault & Gold Vault Heist', detail: 'Coordinate clan getaway past East/West exits; check for rare Jammer drop!' },
    { id: 'lm-hotel', tier: 'Day 6', name: 'Steal Buletti Soltempra from Grand Hotel (Jammer)', detail: 'Ultimate showcase heist before the 7-day Federal Raid server wipe.' },
    { id: 'lm-vet', tier: 'Persistent', name: 'Build Veteran Jail Time Record (Carries Across Wipes!)', detail: 'While bases/cash/weapons wipe every 7 days, Cosmetics and Jail Time persist permanently!' }
  ],

  // =========================================================================
  // COPS, SURRENDER & SURVIVAL RULES MATRIX
  // =========================================================================
  SURVIVAL_RULES: [
    { role: 'Unmasked (Citizen)', risk: 'Safe Exploration', deathPenalty: 'Keep items — cannot rob stores or pull heists.', tip: 'Always scout Downtown, Fences, and Grand Hotel Unmasked first!' },
    { role: 'Masked (Criminal) — KILLED', risk: 'Full PvP & Cop Target', deathPenalty: 'LOSE ENTIRE INVENTORY + Weapon Durability Loss!', tip: 'Never carry unbanked cash or spare keycards into a hot shootout.' },
    { role: 'Masked (Criminal) — SURRENDER', risk: 'Arrested -> Prison Sentence', deathPenalty: 'Lose Backpack/Bag ONLY — KEEP CORE EQUIPPED GEAR!', tip: 'If outnumbered by cops with no exit, SURRENDER to save your rifle & armor!' },
    { role: 'On-Duty Police Officer', risk: 'Hunting Criminals', deathPenalty: 'Free station shift kit — zero personal stash risk.', tip: 'Great money early on & teaches you every heist escape route.' },
    { role: 'Weekly Federal Raid Wipe (7 Days)', risk: 'Server Reset', deathPenalty: 'Wipes Plots, Bases, Weapons & ALL Cash (even banked!).', tip: 'Cosmetics & Jail Time carry over. Spend your gear & pull huge heists before wipe!' }
  ]
};
