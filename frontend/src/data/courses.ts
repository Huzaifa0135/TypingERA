/**
 * Structured touch-typing courses in the classic Typing Master style:
 * home row first, then top and bottom rows, numbers/symbols, words and
 * sentences, paragraph speed work, and finally special workplace/code/
 * Roman Urdu material.
 *
 * Early lessons only use the target keys plus keys already learned, so a
 * learner is never asked for a letter that has not been introduced. The
 * stretch keys G/H, T/Y and B/N are introduced in the words/review lesson
 * of their row, exactly where a real course would add them.
 */

export interface CourseLesson {
  id: string;
  title: string;
  /** Finger-placement and technique guidance shown before the exercise. */
  instructions: string;
  /** Keys this lesson introduces or focuses on, e.g. ["f", "j"]. */
  targetKeys: string[];
  exerciseText: string;
  /** Minimum accuracy (%) needed to pass. */
  passAccuracy: number;
  /** Minimum net speed (words per minute) needed to pass. */
  passWpm: number;
}

export type CourseLevel = "Basic" | "Intermediate" | "Advanced" | "Special";

export interface Course {
  id: string;
  number: number;
  title: string;
  level: CourseLevel;
  description: string;
  lessons: CourseLesson[];
}

/** A lesson flattened out of its course, with its course context attached. */
export interface FlatCourseLesson extends CourseLesson {
  courseId: string;
  courseNumber: number;
  courseTitle: string;
}

function lesson(
  id: string,
  title: string,
  instructions: string,
  targetKeys: string[],
  exerciseText: string,
  passAccuracy: number,
  passWpm: number
): CourseLesson {
  return { id, title, instructions, targetKeys, exerciseText, passAccuracy, passWpm };
}

export const COURSES: Course[] = [
  {
    id: "course-1-home-row",
    number: 1,
    title: "Basic Home Row",
    level: "Basic",
    description:
      "Start where every touch typist starts: fingers resting on the home row, learning one pair of keys at a time without looking down.",
    lessons: [
      lesson(
        "c1-fj",
        "F and J — Index Fingers",
        "Rest your left index finger on F and your right index finger on J. Feel the small bumps on those two keys — they are your anchors. Press each key and return to rest. Keep your wrists up and your eyes on the screen, not the keyboard.",
        ["f", "j"],
        "fff jjj fjf jfj ff jj fj jf fff jjj fj fj jf jf ffjj jjff fjf jfj f j f j fj jf fj jf fff jjj fjf jfj",
        90,
        8
      ),
      lesson(
        "c1-dk",
        "D and K — Middle Fingers",
        "Keep your index fingers on F and J. Your left middle finger presses D and your right middle finger presses K. Move only the finger that is typing; the others stay resting on the home row.",
        ["d", "k"],
        "ddd kkk dkd kdk dd kk dk kd fdf jkj dfd kjk fjdk kdjf d f k j dk fj kd jf ddd kkk fjdk dkfj fkjd jdkf",
        90,
        9
      ),
      lesson(
        "c1-sl",
        "S and L — Ring Fingers",
        "Your left ring finger presses S and your right ring finger presses L. Ring fingers feel weak at first, so go slowly and press cleanly. Always come back to F and J with your index fingers between keys.",
        ["s", "l"],
        "sss lll sls lsl ss ll sl ls fsf jlj sfs ljl fjdk sl fjdk sl sld lsf dsl lkd skl lds fjdk slsl dkls",
        90,
        10
      ),
      lesson(
        "c1-a-semicolon",
        "A and ; — Little Fingers",
        "Your left little finger presses A and your right little finger presses the semicolon key ;. Little fingers are the weakest, so use a light, quick tap. Now all eight fingers have a home key: A S D F and J K L ;.",
        ["a", ";"],
        "aaa ;;; a;a ;a; aa ;; a; ;a asa l;l a sad lad; a fall; salad; flask; asks dad; alas; a lass; add salad;",
        92,
        10
      ),
      lesson(
        "c1-home-words",
        "Home-Row Words",
        "Now type real words using only home-row letters. Say each word in your head, keep a steady rhythm, and use the space bar with whichever thumb is free. Do not look down — trust the bumps on F and J.",
        ["a", "s", "d", "f", "j", "k", "l", ";"],
        "sad lad fall flask salad asks alas add dad lass all fall salad flask asks dad sad lad all alas salad flask",
        92,
        12
      ),
      lesson(
        "c1-review-gh",
        "Home Row Review + G and H",
        "Two stretch keys finish the home row: your left index finger stretches right to G and your right index finger stretches left to H, then both return to F and J. This review mixes every home-row key.",
        ["g", "h"],
        "ggg hhh ghg hgh gg hh gh hg fg jh gf hj glad half flag dash glass shall gash hall flash glad half dash; a glad lad had a glass flask; shall dad flash a flag; half a salad; glad dad;",
        92,
        12
      ),
    ],
  },
  {
    id: "course-2-top-row",
    number: 2,
    title: "Top Row",
    level: "Basic",
    description:
      "Reach up to the top row one finger pair at a time, always returning to the home row after every key.",
    lessons: [
      lesson(
        "c2-ru",
        "R and U — Index Fingers Up",
        "From F, your left index finger reaches up and slightly right to R. From J, your right index finger reaches up and slightly left to U. Reach, press, and come straight back home to F and J.",
        ["r", "u"],
        "rrr uuu rur uru rr uu ru ur frf juj rfr uju fur jar surf rural jury dusk rusks surds a fur rug fur jar surf",
        90,
        10
      ),
      lesson(
        "c2-ei",
        "E and I — Middle Fingers Up",
        "Your left middle finger reaches up from D to E, and your right middle finger reaches up from K to I. Keep the other fingers resting on the home row while one finger travels.",
        ["e", "i"],
        "eee iii eie iei ee ii ei ie ded kik efe jiji side ride fire like file life seed seek deer idea fields girls",
        90,
        11
      ),
      lesson(
        "c2-wo",
        "W and O — Ring Fingers Up",
        "Your left ring finger reaches up from S to W, and your right ring finger reaches up from L to O. Ring fingers need patience — slow and correct beats fast and wrong.",
        ["w", "o"],
        "www ooo wow owo ww oo wo ow sws lol wow wood wool word work slow flow glow how show also world sorrow wood",
        90,
        12
      ),
      lesson(
        "c2-qp",
        "Q and P — Little Fingers Up",
        "Your left little finger reaches up from A to Q, and your right little finger reaches up from ; to P. These are the longest reaches so far; stretch gently and return home every time.",
        ["q", "p"],
        "qqq ppp qpq pqp qq pp qp pq aqa ;p; quite quiet quote quip equip plaque squad quite quiet quote equip quip",
        92,
        12
      ),
      lesson(
        "c2-top-words-ty",
        "Top-Row Words + T and Y",
        "The last top-row keys are the index stretches: left index reaches up to T and right index reaches up to Y. Now you can type many common words with the home and top rows together.",
        ["t", "y"],
        "ttt yyy tyt yty ftf jyj the they that this with your day way say stay type try yet pretty quiet quality the day",
        92,
        14
      ),
      lesson(
        "c2-review",
        "Top Row Review",
        "Full sentences using the home and top rows. Keep your eyes on the screen, return to F and J after every reach, and aim for a smooth rhythm rather than short bursts of speed.",
        ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"],
        "the quiet girl walks to the lake; she likes the fresh air; your day starts with a good idea; we type words slowly; a pretty flower grows where you water it",
        93,
        15
      ),
    ],
  },
  {
    id: "course-3-bottom-row",
    number: 3,
    title: "Bottom Row",
    level: "Basic",
    description:
      "Reach down to the bottom row to complete the alphabet, then put all three rows together in real sentences.",
    lessons: [
      lesson(
        "c3-vm",
        "V and M — Index Fingers Down",
        "From F, your left index finger reaches down and right to V. From J, your right index finger reaches down and left to M. Curl the finger down, press, and return home.",
        ["v", "m"],
        "vvv mmm vmv mvm vv mm vm mv fvf jmj move home some time very warm swim make move home very warm some time",
        90,
        12
      ),
      lesson(
        "c3-c-comma",
        "C and , — Middle Fingers Down",
        "Your left middle finger reaches down from D to C. Your right middle finger reaches down from K to the comma key ,. The comma sits right after a word with no space before it, then one space after.",
        ["c", ","],
        "ccc ,,, c;c ,c, cc ,, c, ,c dcd k,k cat, cake, rice, come, clock, music, quick, crack, circle, cat, cake,",
        90,
        13
      ),
      lesson(
        "c3-x-period",
        "X and . — Ring Fingers Down",
        "Your left ring finger reaches down from S to X. Your right ring finger reaches down from L to the period key .. End each sentence with a period, then one space before the next word.",
        ["x", "."],
        "xxx ... x.x .x. xx .. x. .x sxs l.l six. box. fox. fix. exit. taxi. extra. foxes. boxes. mix it well. six foxes exit.",
        90,
        14
      ),
      lesson(
        "c3-z-slash",
        "Z and / — Little Fingers Down",
        "Your left little finger reaches down from A to Z. Your right little finger reaches down from ; to the slash key /. Slash is used in dates and choices like and/or, with no spaces around it.",
        ["z", "/"],
        "zzz /// z/z /z/ zz // z/ /z aza ;/; zoo / zip / jazz / zero / lazy / zigzag / and/or yes/no up/down left/right",
        92,
        14
      ),
      lesson(
        "c3-bottom-words-bn",
        "Bottom-Row Words + B and N",
        "The last letters are the index stretches down: left index reaches to B and right index reaches to N. With B and N you now know the whole alphabet — every letter has its own finger.",
        ["b", "n"],
        "bbb nnn bnb nbn fbf jnj banana bread brown number morning evening garden window brain brave noble banana bread",
        92,
        16
      ),
      lesson(
        "c3-review",
        "All Rows Review",
        "All three rows together in full sentences, including two famous pangrams that use every letter. Focus on accuracy first; speed grows on its own when your fingers know the way.",
        ["z", "x", "c", "v", "b", "n", "m", ",", ".", "/"],
        "the quick brown fox jumps over the lazy dog. pack my box with five dozen liquor jugs. typing every day makes your fingers faster, stronger and more accurate. practice small steps and your speed will grow.",
        93,
        18
      ),
    ],
  },
  {
    id: "course-4-numbers-symbols",
    number: 4,
    title: "Numbers & Symbols",
    level: "Intermediate",
    description:
      "The number row and everyday symbols: dates, prices, phone numbers, email signs and punctuation, typed without looking.",
    lessons: [
      lesson(
        "c4-numbers-left",
        "Numbers 1 to 5 — Left Hand",
        "Each number sits above a home key: left little finger reaches 1, ring finger 2, middle finger 3, and index finger covers both 4 and 5. Reach up, press, and return to the home row.",
        ["1", "2", "3", "4", "5"],
        "111 222 333 444 555 12345 54321 12 34 45 51 room 12, gate 34, floor 5, page 123, 45 chairs and 15 tables",
        92,
        12
      ),
      lesson(
        "c4-numbers-right",
        "Numbers 6 to 0 — Right Hand",
        "Right index finger covers 6 and 7, middle finger 8, ring finger 9, and little finger 0. The 6 and 7 stretch is the trickiest; keep your other fingers anchored at home.",
        ["6", "7", "8", "9", "0"],
        "666 777 888 999 000 67890 09876 67 89 90 06 call 98765, bus 70, house 86, year 1990, 60 minutes and 90 seconds",
        92,
        13
      ),
      lesson(
        "c4-dates-prices",
        "Dates, Prices and Phone Numbers",
        "Real number work: dates use slashes, prices use a decimal point, phone numbers use dashes, and times use a colon (Shift plus ;). Type each group as one smooth unit.",
        ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "/", "-", ":", "$", "%"],
        "12/03/2026 25/12/2026 0300-1234567 0321-7654321 $149.99 $37.50 75% 100% 9:30 5:45 invoice 8890 order 4521",
        93,
        14
      ),
      lesson(
        "c4-sentence-symbols",
        "Question, Exclaim, Quote",
        "Question mark is Shift plus /, exclamation is Shift plus 1, and the apostrophe sits beside ; under your right little finger. Use the opposite hand's Shift: left Shift for right-hand keys and right Shift for left-hand keys.",
        ["?", "!", "'", '"'],
        "are you ready? yes! type it again. don't rush; stay calm. \"practice daily\" she said. wow! what a great score? keep going!",
        93,
        16
      ),
      lesson(
        "c4-keyboard-symbols",
        "Email and Keyboard Symbols",
        "The symbols of daily computer work: @ is Shift plus 2, # is Shift plus 3, $ is Shift plus 4 and % is Shift plus 5. Underscore is Shift plus -, plus is Shift plus =, and brackets sit beside P.",
        ["@", "#", "$", "%", "&", "*", "(", ")", "-", "_", "=", "+"],
        "email me at name@example.com. use #typing and save 50% today. price = $25 + $5. file_name-final (copy) is ready. rock & roll * star",
        93,
        16
      ),
      lesson(
        "c4-symbols-review",
        "Symbols Review",
        "Brackets, braces and the remaining symbols used in code and file paths. These are rare keys, so accuracy matters more than speed here. Find each one by feel from the home row.",
        ["[", "]", "{", "}", "<", ">", "|", "\\", "~", "`", "^"],
        "a = [1, 2, 3]; b = {x: 10}; if (a < b) go; path C:\\folder\\file; x ^ y ~ z | pipe `code` done",
        92,
        15
      ),
    ],
  },
  {
    id: "course-5-words-sentences",
    number: 5,
    title: "Words & Sentences",
    level: "Intermediate",
    description:
      "Turn single keys into fluent words and sentences: common words, capital letters, punctuation and longer lines.",
    lessons: [
      lesson(
        "c5-common-words",
        "Common Words Speed",
        "The most common English words, typed as whole units. Read one word ahead of your fingers so there is no pause between words. Steady rhythm is the goal.",
        ["t", "h", "e", "a", "n", "d", "o", "f"],
        "the of and a to in is you that it he was for on are as with his they at be this have from or one had by word but not what all were we when your can said there use an each which she do how their if will up other about out many then them these so some her would make like him into time has look two more write go see",
        94,
        20
      ),
      lesson(
        "c5-capitals",
        "Capital Letters and Shift",
        "Hold Shift with the little finger of the opposite hand: right Shift for left-hand letters, left Shift for right-hand letters. Release Shift as soon as the capital is typed.",
        ["Shift"],
        "Ali Sara Lahore Karachi Pakistan Monday January English TypingERA Huzaifa Bhakkar Punjab. My name is Huzaifa. I live in Bhakkar. We learn typing on Monday in January.",
        94,
        18
      ),
      lesson(
        "c5-short-sentences",
        "Short Sentences",
        "Complete sentences with capitals and full stops. Look at the whole sentence first, then type it in one flow. Correct mistakes only if you notice them instantly; otherwise keep moving.",
        [".", "Shift"],
        "The sun rises early in the morning. Birds sing in the green trees. We drink tea and start our work. A good typist keeps both eyes on the screen. Practice makes every finger faster.",
        94,
        22
      ),
      lesson(
        "c5-punctuation",
        "Punctuation in Sentences",
        "Commas, questions, quotes and apostrophes inside real sentences. Remember: no space before punctuation, one space after it.",
        [",", "?", "!", "'", '"', ";"],
        "When the bell rang, the students opened their books. \"Are you ready?\" asked the teacher. Yes, we are ready; we don't want to waste a minute. What a bright morning it is!",
        94,
        23
      ),
      lesson(
        "c5-long-sentences",
        "Longer Sentences",
        "Longer lines need breath control for your fingers: keep the same pace from the first word to the last, and let your eyes stay two or three words ahead.",
        [",", ".", ";"],
        "Learning to type without looking at the keyboard takes patience, but the reward is worth every minute of practice. When your fingers know their places, your mind is free to think about the words instead of hunting for letters one by one.",
        95,
        25
      ),
      lesson(
        "c5-review",
        "Words and Sentences Review",
        "A mixed review at intermediate speed: capitals, punctuation and common words together. Aim to pass with accuracy first, then repeat it faster.",
        ["Shift", ",", ".", "?", "!"],
        "Every expert was once a beginner who refused to give up. Type a little every day, measure your progress each week, and watch small gains turn into real speed. Are you ready for the next level? Yes, you are!",
        95,
        28
      ),
    ],
  },
  {
    id: "course-6-paragraphs-speed",
    number: 6,
    title: "Paragraphs & Speed",
    level: "Advanced",
    description:
      "Full paragraphs, speed bursts and tricky words. This is where typing stops being an exercise and becomes a skill.",
    lessons: [
      lesson(
        "c6-paragraph-steady",
        "Steady Paragraph",
        "One full paragraph at a steady pace. Do not sprint the easy words and stall on the hard ones; keep one even rhythm from start to finish.",
        ["a", "e", "i", "o", "u"],
        "Good typing is built on small daily habits. Sit straight, keep your wrists relaxed, and let each finger return to its home key after every press. Ten focused minutes every day will teach your hands more than one long session once a week, because steady practice turns careful movements into automatic ones.",
        95,
        30
      ),
      lesson(
        "c6-speed-bursts",
        "Speed Bursts",
        "Short bursts of very common words. Push your speed a little beyond comfort, but stop the burst the moment accuracy falls apart. Speed without control is just fast mistakes.",
        ["t", "h", "e", "a", "n", "d"],
        "the and the and that with have this will your from they know want been good much some time very when come here just like long make many more only over such take than them well were",
        94,
        35
      ),
      lesson(
        "c6-tricky-words",
        "Tricky Words Accuracy",
        "Words people commonly misspell or mistype. Slow down just enough to type every letter in order; these words punish guessing.",
        ["c", "e", "s", "r", "y"],
        "necessary separate occurrence definitely environment government independent knowledge library occasion possession questionnaire receive recommend rhythm secretary successful tomorrow truly unfortunately Wednesday",
        95,
        28
      ),
      lesson(
        "c6-long-paragraph",
        "Long Paragraph Endurance",
        "A longer paragraph to build endurance. If your hands tire, relax your shoulders and lighten your touch instead of stopping; light fingers last longer.",
        [",", ".", ";"],
        "In every town there are people who dream of a better future, and in every workshop there are tools waiting for skilled hands. The distance between the dream and the result is filled with ordinary days of practice. Those who show up on the ordinary days, who repeat the basics when nobody is watching, are the ones who quietly become excellent at their craft.",
        95,
        34
      ),
      lesson(
        "c6-mixed-numbers",
        "Text with Numbers",
        "Advanced mixed work: words, numbers, dates and prices in one flow, like real office documents. Switch between letters and numbers without looking down.",
        ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "$", "%"],
        "On 14/08/2026 the office sold 250 notebooks at $3.50 each, a rise of 18% over July. The team of 12 people finished 96 orders before 5:30 PM and planned 40 more for the next morning shift.",
        95,
        32
      ),
      lesson(
        "c6-final-speed",
        "Final Speed Review",
        "The advanced final: a full paragraph at speed. Pass this and you type faster and cleaner than most office workers. Breathe, sit tall, and trust your fingers.",
        [".", ",", "Shift"],
        "Speed is not a gift that some people are born with; it is a skill that anyone can build with honest practice. Measure your words per minute, protect your accuracy, and raise the target a little every week. One day you will look up from the screen and realise the keyboard has disappeared.",
        96,
        40
      ),
    ],
  },
  {
    id: "course-7-special",
    number: 7,
    title: "Workplace, Code & Roman Urdu",
    level: "Special",
    description:
      "Special material for real life: office email and reports, programming code with its symbols, and Roman Urdu typing.",
    lessons: [
      lesson(
        "c7-workplace-email",
        "Workplace Email",
        "A professional email with greeting, body and sign-off. Capitals, commas and polite phrases, typed exactly as you would send them.",
        ["Shift", ",", ".", "@"],
        "Dear Sir, I hope you are well. Please find attached the report for this week. The meeting is scheduled for Monday at 10:30 AM in the main office. Kindly confirm your attendance by replying to this email. Regards, Huzaifa",
        95,
        28
      ),
      lesson(
        "c7-office-report",
        "Office Report",
        "Report writing mixes sentences with figures and percentages. Keep the same rhythm through numbers as through words.",
        ["%", "$", ",", "."],
        "Monthly Report: Sales reached $48,250 in June, which is 12% higher than May. Customer complaints fell from 34 to 19, and the support team closed 412 tickets with an average reply time of 2 hours and 15 minutes.",
        95,
        30
      ),
      lesson(
        "c7-code-basics",
        "Code Basics",
        "Programming code has its own rhythm: brackets, semicolons and quotes in almost every line. Type each symbol deliberately; one wrong bracket breaks the whole program.",
        ["(", ")", "{", "}", ";", "=", "'", "+"],
        "const total = price * count; if (total > 100) { console.log('big order'); } function greet(name) { return 'Hello ' + name; } let score = 0; score = score + 10;",
        94,
        25
      ),
      lesson(
        "c7-code-symbols",
        "Code Symbols",
        "Arrays, objects, arrows and comparisons. The pairs [ ], { } and ( ) should become automatic: open and close them in one thought.",
        ["[", "]", "{", "}", "=", ">", "<", "&", "|", "?", ":"],
        "array[0] = { id: 1, done: true }; const sum = (a, b) => a + b; user?.name ?? 'guest'; x !== y && a <= b || c >= d; const list = [1, 2, 3].map(n => n * 2);",
        94,
        24
      ),
      lesson(
        "c7-roman-urdu",
        "Roman Urdu",
        "Urdu written in English letters, the way it is typed in chats every day. The finger movements are the same; only the word patterns change.",
        ["a", "e", "i", "k", "h"],
        "mera naam Huzaifa hai aur main roz typing ki practice karta hoon. aaj ka din bohot acha hai, hum doston ke saath chai peete hain aur kal phir milenge. mehnat karne wala kabhi haar nahi manta, is liye hamesha koshish karte raho.",
        95,
        28
      ),
      lesson(
        "c7-special-review",
        "Special Review",
        "Everything together: an office line, a code line and a Roman Urdu line. Switching styles without slowing down is the mark of a complete typist.",
        ["Shift", "{", "}", ";", "."],
        "Please review the attached file before Friday. const done = tasks.filter(t => t.complete).length; aap ki mehnat rang layegi, bas roz thodi practice karte raho aur kabhi himmat na haro.",
        95,
        32
      ),
    ],
  },
];

/** Every lesson in course order, flattened with its course context. */
export const ALL_LESSONS: FlatCourseLesson[] = COURSES.flatMap((course) =>
  course.lessons.map((l) => ({
    ...l,
    courseId: course.id,
    courseNumber: course.number,
    courseTitle: course.title,
  }))
);

export function findLesson(id: string): FlatCourseLesson | undefined {
  return ALL_LESSONS.find((l) => l.id === id);
}

/** The lesson after `id` in course order, or undefined at the very end. */
export function nextLesson(id: string): FlatCourseLesson | undefined {
  const index = ALL_LESSONS.findIndex((l) => l.id === id);
  if (index === -1) return undefined;
  return ALL_LESSONS[index + 1];
}
