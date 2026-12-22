/**
 * Paragraph pool for timed typing tests. Every paragraph is original,
 * plain ASCII, and between 45 and 80 words, so a one-minute test at
 * ordinary speeds rarely runs out of text (the test can also append
 * another paragraph with LessonEngine.extendText).
 */

export interface TestParagraph {
  id: string;
  title: string;
  category: string;
  text: string;
}

export const TEST_PARAGRAPHS: TestParagraph[] = [
  {
    id: "para-typing-skill",
    title: "The Typing Skill",
    category: "Skills",
    text: "Typing looks simple from the outside, yet it rewards anyone who practises with patience. Your fingers learn the map of the keyboard through small daily sessions, and one morning the letters simply appear where your thoughts want them. That quiet moment, when the hands stop searching and start flowing, is the real prize of every typing course.",
  },
  {
    id: "para-morning-walk",
    title: "A Morning Walk",
    category: "Daily Life",
    text: "The street was still quiet when Ahmed stepped out for his morning walk. Cool air brushed his face, birds argued in the neem trees, and the baker was lifting the shutter of his small shop. He walked past the mosque, crossed the empty road, and promised himself that today he would finish every task on his list.",
  },
  {
    id: "para-computer-basics",
    title: "Inside a Computer",
    category: "Technology",
    text: "A computer follows instructions with astonishing speed, but it has no understanding of its own. The processor reads tiny commands, moves numbers between memory and storage, and draws the results on your screen millions of times each second. Programmers arrange those commands into useful tools, from a simple calculator to the browser you are using right now.",
  },
  {
    id: "para-healthy-habits",
    title: "Healthy Habits",
    category: "Health",
    text: "Good health is rarely built by one grand decision. It grows from ordinary choices repeated every day: a glass of water before tea, a short walk after dinner, enough sleep before an early start. Small habits feel almost too easy, which is exactly why they work. They survive busy weeks, bad weather, and the days when motivation disappears completely.",
  },
  {
    id: "para-school-library",
    title: "The School Library",
    category: "Education",
    text: "Our school library smelled of old paper and floor polish. Between tall shelves we discovered atlases with folded maps, story books with torn covers, and a dictionary heavier than any of us could lift with one hand. The librarian remembered every reader by name and always knew which shelf hid the book you needed most.",
  },
  {
    id: "para-small-business",
    title: "A Small Business",
    category: "Business",
    text: "Fatima started her online shop with a borrowed laptop and twelve handmade bags. She photographed each product near the window, answered messages politely, and packed every parcel as if it were a gift. Two years later she employs three neighbours, ships orders across the country, and still writes a thank you note in every single box.",
  },
  {
    id: "para-planting-trees",
    title: "Planting Trees",
    category: "Environment",
    text: "Every spring the students plant young trees along the boundary wall of their college. They dig deep holes, mix the soil with compost, and tie each sapling to a bamboo stick so the wind cannot bend it. Years from now those thin sticks will be forgotten, but the shade over the courtyard will belong to everyone.",
  },
  {
    id: "para-cricket-match",
    title: "The Cricket Match",
    category: "Sports",
    text: "The final over began with twelve runs needed and the whole ground holding its breath. The bowler ran in slowly, the batsman tapped his bat twice, and the first ball disappeared over long on for six. Two singles followed, then a boundary through the covers, and suddenly strangers were hugging each other like old friends.",
  },
  {
    id: "para-train-journey",
    title: "A Train Journey",
    category: "Travel",
    text: "The train rolled out of the station just as the sky turned orange. Fields, canals, and small villages slid past the window while the vendor moved through the carriage selling hot tea. By the time darkness covered the plains, the rhythm of the wheels had rocked half the passengers into a deep and peaceful sleep.",
  },
  {
    id: "para-old-city",
    title: "The Old City",
    category: "History",
    text: "Centuries ago, merchants travelled for months to reach the old city with silk, spices, and stories from distant ports. Its gates opened at sunrise, its bazaars echoed with bargaining in five languages, and its caravanserais offered travellers water, shade, and a safe place to rest. The stones remember what the history books sometimes forget.",
  },
  {
    id: "para-water-cycle",
    title: "The Water Cycle",
    category: "Science",
    text: "Rain that falls on a mountain may travel through rivers, fields, and cities before it returns to the sea. The sun lifts it again as invisible vapour, clouds gather the moisture, and winds carry it far inland. This endless circle means the water in your glass is older than every civilisation that has ever existed.",
  },
  {
    id: "para-office-day",
    title: "A Day at the Office",
    category: "Workplace",
    text: "The office day began with a short meeting and a long list of emails. By noon the team had fixed the report, called two clients, and argued politely about the colour of a presentation slide. At five, the manager thanked everyone for their work, and the building emptied into the warm evening traffic.",
  },
  {
    id: "para-learning-code",
    title: "Learning to Code",
    category: "Technology",
    text: "Every programmer remembers the first program that finally worked. It may have printed a name or added two numbers, but it felt like magic. Later come loops, functions, and long evenings hunting a missing bracket. The secret is not talent; it is breaking a big problem into small pieces and solving them one at a time.",
  },
  {
    id: "para-monsoon-rain",
    title: "Monsoon Rain",
    category: "Nature",
    text: "The first monsoon rain arrived with thunder rolling over the rooftops. Dust turned to mud in minutes, children ran outside to splash in the warm water, and the smell of wet earth filled every street. Farmers watched the clouds with relief, because a good rain this month decides the harvest for the whole year.",
  },
  {
    id: "para-saving-money",
    title: "Saving Money",
    category: "Finance",
    text: "Saving money is less about income than about attention. When Bilal began writing down every small expense, he discovered that daily snacks cost more than his monthly bus pass. He did not stop enjoying life; he simply chose where his rupees should go. Within a year, the small choices had grown into a comfortable emergency fund.",
  },
  {
    id: "para-good-teacher",
    title: "A Good Teacher",
    category: "Education",
    text: "A good teacher explains a difficult idea in three different ways until every student finds a door into it. She asks questions instead of only giving answers, and she treats mistakes as information rather than failure. Long after the syllabus is forgotten, students remember how her classroom made them feel capable, curious, and respected.",
  },
  {
    id: "para-internet-history",
    title: "How the Internet Grew",
    category: "Technology",
    text: "The internet began as a small network connecting a handful of university computers. Email arrived first, then the web turned documents into linked pages that anyone could publish. Today billions of phones carry maps, banks, classrooms, and libraries in a pocket, yet the basic idea remains the same: machines passing messages to one another.",
  },
  {
    id: "para-garden-work",
    title: "Work in the Garden",
    category: "Daily Life",
    text: "Grandfather believes a garden teaches patience better than any book. Seeds refuse to hurry, weeds return after every rain, and tomatoes ripen exactly when they choose. Yet each morning he walks between the rows with his watering can, checking leaves, pulling weeds, and greeting his plants like neighbours he has known for years.",
  },
  {
    id: "para-space-telescope",
    title: "Eyes on the Sky",
    category: "Science",
    text: "Telescopes floating above the atmosphere see the universe with a clarity no ground observatory can match. Their mirrors collect light that left distant galaxies before our planet existed. Each photograph is therefore a kind of time travel, showing astronomers how stars are born, how they shine, and how they eventually scatter their elements into space.",
  },
  {
    id: "para-teamwork",
    title: "Working as a Team",
    category: "Workplace",
    text: "A strong team is not a group of people who never disagree. It is a group that disagrees early, listens properly, and then commits to one plan together. Clear roles prevent confusion, honest updates prevent surprises, and shared credit keeps everyone willing to help. Talent wins moments, but teamwork finishes long projects on schedule.",
  },
  {
    id: "para-mountain-village",
    title: "A Mountain Village",
    category: "Travel",
    text: "The road to the mountain village climbs through pine forests and crosses three narrow bridges. Stone houses cluster around a spring, apricot trees lean over the paths, and every roof carries a stack of firewood for winter. Visitors arrive tired from the journey and leave reluctantly, carrying walnuts, photographs, and promises to return next summer.",
  },
  {
    id: "para-clean-water",
    title: "Clean Water for All",
    category: "Environment",
    text: "Clean drinking water changes everything in a village. Children miss fewer school days, mothers walk shorter distances, and clinics treat far fewer illnesses. Engineers can drill wells and install filters, but lasting success needs local people trained to maintain the system. A pump that nobody can repair is only a monument to good intentions.",
  },
  {
    id: "para-chess-game",
    title: "The Chess Game",
    category: "Sports",
    text: "Chess punishes the player who only looks at the next move. While beginners chase pieces, experienced players study squares, weaknesses, and the quiet strength of a well placed pawn. In the club final, one patient move in the corner decided everything twenty moves later, and the loser smiled because he had seen it too late.",
  },
  {
    id: "para-mobile-phones",
    title: "Phones Everywhere",
    category: "Technology",
    text: "The mobile phone quietly replaced the camera, the alarm clock, the map, and the family photo album. Farmers check weather forecasts, students attend classes from their homes, and grandparents see grandchildren across oceans. The same device can also steal an evening with endless scrolling, so the smartest feature remains the power to put it down.",
  },
  {
    id: "para-bread-baking",
    title: "Baking Bread",
    category: "Daily Life",
    text: "Baking bread at home needs flour, water, yeast, salt, and time. The dough must be kneaded until smooth, left alone until it doubles, and shaped gently so the air stays inside. When the crust turns deep golden and the kitchen smells like a bakery, even the simplest meal feels like a celebration.",
  },
  {
    id: "para-river-bridge",
    title: "The River Bridge",
    category: "History",
    text: "Before the bridge was built, travellers waited for the ferry or risked the shallow crossing in winter. Engineers surveyed the river for two years, studying floods, currents, and the softness of the banks. When the first bus crossed to cheering crowds, two districts that had faced each other for centuries finally became neighbours.",
  },
  {
    id: "para-exercise-science",
    title: "Why Exercise Works",
    category: "Health",
    text: "Regular exercise strengthens the heart, sharpens memory, and improves sleep, yet its most powerful effect may be on mood. Movement tells the brain that the body is capable and safe, releasing chemicals that calm anxiety. Doctors therefore prescribe walking the way they prescribe medicine: a modest dose, taken daily, works better than rare heroic efforts.",
  },
  {
    id: "para-library-of-things",
    title: "Borrowing Tools",
    category: "Community",
    text: "In one neighbourhood, residents share a small library of tools instead of books. Members borrow drills, ladders, and sewing machines for a weekend and return them cleaned. The idea saves money, reduces clutter in small homes, and quietly builds trust, because every returned tool is a promise kept between people who might otherwise stay strangers.",
  },
  {
    id: "para-desert-night",
    title: "A Desert Night",
    category: "Nature",
    text: "Night in the desert arrives quickly and completely. The heat of the day escapes into a sky crowded with stars, and the sand holds the footprints of foxes that hunt in the cool darkness. Travellers sit close to the fire, drinking sweet tea, while the silence grows so deep that they can hear their own breathing.",
  },
  {
    id: "para-exam-week",
    title: "Exam Week",
    category: "Education",
    text: "Exam week turned the hostel corridor into a library that never closed. Students revised notes at midnight, shared summary charts, and quizzed each other over cups of strong tea. The wisest ones also slept properly, because a rested brain remembers formulas that an exhausted brain drops somewhere between the desk and the examination hall.",
  },
  {
    id: "para-startup-lessons",
    title: "Lessons from a Startup",
    category: "Business",
    text: "The founders learned that customers rarely buy features; they buy relief from a problem. Their first product tried to do everything and impressed nobody. The second version did one job beautifully, answered support messages within an hour, and grew through recommendations. Focus, they discovered, is not a limitation. It is the whole strategy.",
  },
  {
    id: "para-bird-migration",
    title: "Birds on the Move",
    category: "Science",
    text: "Every autumn, millions of birds leave cooling northern lakes and fly thousands of kilometres to warmer wetlands. They navigate by the sun, the stars, and a magnetic sense scientists still study. A crane that weighs less than a school bag crosses mountains and deserts, then returns to the same marsh the following spring.",
  },
  {
    id: "para-kindness",
    title: "Small Kindness",
    category: "Community",
    text: "The bus was crowded when an old man climbed aboard with a heavy bag. A student stood up without being asked, an auntie shifted her shopping to make room, and the conductor waited patiently before ringing the bell. Nobody filmed it and nobody applauded, yet the whole bus travelled the next mile in a better mood.",
  },
  {
    id: "para-keyboard-history",
    title: "Why Keyboards Look Like This",
    category: "Technology",
    text: "The letters on your keyboard were arranged in the age of mechanical typewriters, when metal arms could jam if common letter pairs sat side by side. Designers spread those pairs apart, and the layout survived into the computer era. Modern typists inherit that old compromise every day, which makes fluent touch typing an even finer achievement.",
  },
  {
    id: "para-farmers-market",
    title: "The Farmers Market",
    category: "Daily Life",
    text: "Saturday market begins before sunrise, when farmers unload crates of tomatoes, greens, and oranges still cool from the fields. Shoppers squeeze melons, taste a slice of mango, and bargain with smiles rather than anger. By ten the best produce is gone, the tea stall is crowded, and everyone carries home more than they planned.",
  },
  {
    id: "para-goal-setting",
    title: "Setting a Goal",
    category: "Skills",
    text: "A goal becomes real when it is written down with a date and a daily action attached. Wanting to type faster is a wish; practising fifteen minutes every morning for sixty days is a plan. Measure your speed each Sunday, forgive the slow weeks, and let the calendar quietly carry you further than motivation alone.",
  },
];

/**
 * Pick a random paragraph. When `excludeId` is given and the pool has more
 * than one paragraph, the excluded one is never returned, so back-to-back
 * tests do not repeat the same text. `rng` is injectable for tests.
 */
export function pickRandomParagraph(
  excludeId?: string,
  rng: () => number = Math.random
): TestParagraph {
  const pool =
    excludeId && TEST_PARAGRAPHS.length > 1
      ? TEST_PARAGRAPHS.filter((p) => p.id !== excludeId)
      : TEST_PARAGRAPHS;
  const roll = Math.min(Math.max(rng(), 0), 0.999999999);
  return pool[Math.floor(roll * pool.length)];
}
