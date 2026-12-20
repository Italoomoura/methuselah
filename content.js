// Methuselah: Victorian track, section 1. Everything is in English: modern English (mod) <-> Victorian English (en).
// Sentences and explanations are original; short quotes come from public-domain works (Doyle 1887, Stoker 1897).
// Item fields: en (Victorian), mod (modern English), ipa (words only), tag (mistake label), rule (shown when wrong).
window.METHUSELAH = {
  track: { id: "vic", name: "Victorian", period: "1837 to 1901" },
  section: { n: 1, title: "Introductions and courtesies", goal: "Greet, introduce yourself and make conversation with the politeness of a Victorian drawing room." },

  themes: [
    { id: "vocab", name: "Vocabulary" },
    { id: "gram", name: "Grammar" },
    { id: "conv", name: "Conversation" },
    { id: "listen", name: "Listening" },
    { id: "speak", name: "Speaking" },
    { id: "read", name: "Reading" }
  ],
  tasksPerBubble: 3,

  parts: [
    {
      title: "Greetings and introductions",
      tips: [
        ["How do you do?", "It is not a question about your health. It is the formal greeting when you are introduced, and the correct reply is to say it back: <i>How do you do?</i> Answering <i>I'm fine, thanks</i> sounds modern and breaks the spell."],
        ["To make someone's acquaintance", "<i>I am delighted to make your acquaintance</i> is the Victorian <i>nice to meet you</i>. An <i>acquaintance</i> is someone you know, and also the act of getting to know them."],
        ["Pray", "At the start of a sentence, <i>pray</i> simply means <i>please</i>: <i>Pray, take a seat.</i> Nothing religious about it."],
        ["No contractions", "Polite Victorian speech avoids <i>I'm, don't, it's</i>. Spell it out: <i>I am, do not, it is</i>."],
        ["Etiquette", "A gentleman was introduced to a lady, never the other way round: <i>Allow me to introduce Mr. Hale to you, madam.</i>"]
      ],
      sentences: [
        { en: "Good morning, sir.", mod: "Morning!", tag: "Greeting formula", rule: "Formal greeting: Good morning + sir or madam." },
        { en: "How do you do?", mod: "Nice to meet you.", tag: "Greeting formula", rule: "How do you do? is the greeting on being introduced, and you answer with the same words." },
        { en: "I am delighted to make your acquaintance.", mod: "I'm happy to meet you.", tag: "Modern register", rule: "Use make your acquaintance instead of meet you." },
        { en: "Allow me to introduce my sister.", mod: "This is my sister.", tag: "Greeting formula", rule: "Allow me to introduce... is the polite way to present someone." },
        { en: "Pray, take a seat.", mod: "Please sit down.", tag: "Politeness formula", rule: "Pray at the start of a sentence means please." },
        { en: "I trust you are well.", mod: "I hope you're well.", tag: "Modern register", rule: "I trust means I hope. No contraction: you are." },
        { en: "Good evening, madam.", mod: "Evening!", tag: "Greeting formula", rule: "Good evening when you arrive; good night when you leave." },
        { en: "I bid you good night.", mod: "Night!", tag: "Vocabulary", rule: "To bid someone good night means to wish them good night." },
        { en: "It is a pleasure to see you again.", mod: "Good to see you again.", tag: "Modern register", rule: "No contraction: it is." },
        { en: "I am much obliged to you.", mod: "Thanks a lot.", tag: "Vocabulary", rule: "Much obliged means very grateful." }
      ],
      words: [
        { en: "presently", ipa: "ˈprezntli", mod: "soon" },
        { en: "madam", ipa: "ˈmædəm", mod: "ma'am" },
        { en: "acquaintance", ipa: "əˈkweɪntəns", mod: "someone you know" },
        { en: "pray", ipa: "preɪ", mod: "please (to start a request)" },
        { en: "delighted", ipa: "dɪˈlaɪtɪd", mod: "very happy" },
        { en: "obliged", ipa: "əˈblaɪdʒd", mod: "thankful" },
        { en: "to bid", ipa: "bɪd", mod: "to say (a greeting)" },
        { en: "to trust", ipa: "trʌst", mod: "to hope" }
      ],
      fills: [
        { before: "I am delighted to make your", after: ".", answer: "acquaintance", options: ["acquaintance", "friend", "meeting", "knowing"], tag: "Vocabulary", rule: "The fixed phrase is make your acquaintance." },
        { before: "", after: ", take a seat.", answer: "Pray", options: ["Pray", "Hey", "Yo", "Gonna"], tag: "Politeness formula", rule: "Pray opens a polite request, like please." },
        { before: "I", after: "you good night.", answer: "bid", options: ["bid", "say", "tell", "wish to"], tag: "Vocabulary", rule: "To bid someone good night: bid + person + greeting." },
        { before: "How", after: "you do?", answer: "do", options: ["do", "are", "does", "is"], tag: "Conjugation", rule: "How do you do? takes the auxiliary do with you." }
      ],
      dialogues: [
        { who: "ophelia", line: "How do you do?", answer: "How do you do?", options: ["How do you do?", "I'm fine, thanks, and you?", "Good, you?", "Sup?"], tag: "Modern register", rule: "The correct reply to How do you do? is the same phrase." },
        { who: "ophelia", line: "Allow me to introduce my cousin, Mr. Hale.", answer: "I am delighted to make your acquaintance.", options: ["I am delighted to make your acquaintance.", "Hey man, what's up?", "Nice, cool.", "Hi there!"], tag: "Modern register", rule: "When introduced: I am delighted to make your acquaintance." }
      ],
      readings: [
        { src: "Original letter, in the style of the 1880s", passage: "Dear Mr. Holloway,\nI trust this letter finds you well. Allow me to introduce my sister, Miss Ada Fenwick, who arrives in London on Tuesday. I should be much obliged if you would receive her.\nYours faithfully, E. Fenwick", q: "What does the writer ask Mr. Holloway to do?", answer: "Welcome his sister in London", options: ["Welcome his sister in London", "Lend him some money", "Reply by Tuesday", "Visit his sister in Paris"] }
      ],
      sayToday: "I bid you good night."
    },
    {
      title: "Polite formulas",
      tips: [
        ["Would you be so kind as to...", "The most courteous request of the age: <i>Would you be so kind as to pass the salt?</i> Notice the <i>as to</i> before the verb."],
        ["I dare say", "<i>I dare say</i> means <i>I suppose</i>. It is fixed: no <i>to</i>, no <i>-s</i>. Wrong: <i>I dare to say</i>."],
        ["Might I...?", "<i>Might I trouble you for...?</i> is far politer than <i>Can I have...?</i>. <i>Might</i> asks permission; <i>can</i> talks about ability."],
        ["Declining gracefully", "<i>I am afraid I must decline.</i> Never a bare <i>no</i>. Here <i>I am afraid</i> means <i>I regret to say</i>, not fear."],
        ["Etiquette", "Victorian thanks tend to overflow: <i>You are too kind</i>, <i>I should be most grateful</i>. When in doubt, be more courteous."]
      ],
      sentences: [
        { en: "Would you be so kind as to pass the salt?", mod: "Could you pass the salt?", tag: "Politeness formula", rule: "Would you be so kind as to + verb." },
        { en: "I beg your pardon?", mod: "Sorry, what?", tag: "Politeness formula", rule: "I beg your pardon? politely asks someone to repeat." },
        { en: "If you please, sir.", mod: "Please, sir.", tag: "Politeness formula", rule: "If you please is the courteous please." },
        { en: "I should be most grateful.", mod: "I'd really appreciate it.", tag: "Conjugation", rule: "With I, Victorians used should where we use would." },
        { en: "I dare say it will rain.", mod: "I guess it'll rain.", tag: "Conjugation", rule: "I dare say is fixed: no to, no -s." },
        { en: "Might I trouble you for a cup of tea?", mod: "Can I have a cup of tea?", tag: "Politeness formula", rule: "Might I trouble you for... is the polite request." },
        { en: "You are too kind.", mod: "That's so nice of you.", tag: "Modern register", rule: "No contraction: you are." },
        { en: "Forgive me for intruding.", mod: "Sorry to interrupt.", tag: "Vocabulary", rule: "To intrude means to interrupt or disturb." },
        { en: "Not at all, I assure you.", mod: "No problem, really.", tag: "Vocabulary", rule: "I assure you means I promise you." },
        { en: "I am afraid I must decline.", mod: "Sorry, I can't.", tag: "Politeness formula", rule: "I am afraid means I regret; must decline means have to say no." }
      ],
      words: [
        { en: "kind", ipa: "kaɪnd", mod: "sweet" },
        { en: "pardon", ipa: "ˈpɑːdn", mod: "sorry" },
        { en: "grateful", ipa: "ˈɡreɪtfl", mod: "thankful" },
        { en: "agreeable", ipa: "əˈɡriːəbl", mod: "nice" },
        { en: "to trouble", ipa: "ˈtrʌbl", mod: "to bother" },
        { en: "to assure", ipa: "əˈʃʊə", mod: "to promise" },
        { en: "to decline", ipa: "dɪˈklaɪn", mod: "to say no" },
        { en: "to intrude", ipa: "ɪnˈtruːd", mod: "to interrupt" }
      ],
      fills: [
        { before: "Would you be so", after: "as to help me?", answer: "kind", options: ["kind", "nice", "cool", "good"], tag: "Politeness formula", rule: "The formula is Would you be so kind as to..." },
        { before: "I", after: "say he is right.", answer: "dare", options: ["dare", "dares", "dare to", "dared to"], tag: "Conjugation", rule: "I dare say: dare with no to and no -s." },
        { before: "I beg your", after: "?", answer: "pardon", options: ["pardon", "sorry", "excuse", "what"], tag: "Politeness formula", rule: "The fixed phrase is I beg your pardon." },
        { before: "", after: "I trouble you for the newspaper?", answer: "Might", options: ["Might", "Can", "Gonna", "Wanna"], tag: "Politeness formula", rule: "Might I... is the polite way to ask permission." }
      ],
      dialogues: [
        { who: "ophelia", line: "Would you care for some tea?", answer: "That would be most agreeable, thank you.", options: ["That would be most agreeable, thank you.", "Yeah, sure.", "Gimme.", "Okay, cool."], tag: "Modern register", rule: "Accept with That would be most agreeable." },
        { who: "ophelia", line: "Would you join us for supper tonight?", answer: "I am afraid I must decline.", options: ["I am afraid I must decline.", "Nah, I'm busy.", "Can't, sorry!", "No way."], tag: "Politeness formula", rule: "Decline with I am afraid I must decline." }
      ],
      readings: [
        { src: "Original note, in the style of the 1890s", passage: "Mrs. Lacey presents her compliments to Mr. Webb, and would be most grateful if he would be so kind as to return the umbrella he borrowed on Sunday.", q: "What does Mrs. Lacey want?", answer: "Her umbrella back", options: ["Her umbrella back", "An invitation for Sunday", "To apologise to Mr. Webb", "To lend him an umbrella"] }
      ],
      sayToday: "Would you be so kind as to pass the salt?"
    },
    {
      title: "Refined words",
      tips: [
        ["whilst and amongst", "The preferred forms of <i>while</i> and <i>among</i> in refined Victorian writing. They sound British and elegant."],
        ["rather and quite", "<i>rather</i> means <i>fairly, somewhat</i>: <i>rather cold</i>. <i>quite</i> means <i>completely</i>: <i>quite right</i>."],
        ["shall", "With <i>I</i> and <i>we</i>, the formal future uses <i>shall</i>: <i>I shall return</i>. With <i>you, he, she</i>, use <i>will</i>."],
        ["Refined negation", "<i>I have not the faintest idea</i>: with <i>have</i> meaning possession, Victorian negation drops the <i>do</i>. Do not confuse it with the Renaissance: no <i>thou</i> here."],
        ["fortnight", "Two weeks. Still common in Britain today."]
      ],
      sentences: [
        { en: "She read whilst I wrote.", mod: "She read while I wrote.", tag: "Vocabulary", rule: "whilst is the refined form of while." },
        { en: "It is rather cold this evening.", mod: "It's pretty cold tonight.", tag: "Vocabulary", rule: "rather means fairly, somewhat." },
        { en: "Indeed, you are quite right.", mod: "Yes, you're totally right.", tag: "Vocabulary", rule: "indeed means truly; quite means completely." },
        { en: "That is most peculiar.", mod: "That's really weird.", tag: "Vocabulary", rule: "most + adjective means very; peculiar means strange." },
        { en: "I shall return within a fortnight.", mod: "I'll be back in two weeks.", tag: "Conjugation", rule: "Formal future with I: I shall." },
        { en: "He is amongst friends.", mod: "He's with friends.", tag: "Vocabulary", rule: "amongst is the refined form of among." },
        { en: "I am quite certain of it.", mod: "I'm totally sure.", tag: "Modern register", rule: "quite certain means completely sure." },
        { en: "Perhaps we ought to leave.", mod: "Maybe we should go.", tag: "Conjugation", rule: "ought to + verb means should." },
        { en: "I have not the faintest idea.", mod: "I have no idea.", tag: "Negation", rule: "With have of possession: I have not the faintest idea." },
        { en: "Upon my word, what a splendid evening!", mod: "Wow, what a great night!", tag: "Vocabulary", rule: "Upon my word! is an exclamation of surprise." }
      ],
      words: [
        { en: "whilst", ipa: "waɪlst", mod: "while" },
        { en: "rather", ipa: "ˈrɑːðə", mod: "pretty, fairly" },
        { en: "indeed", ipa: "ɪnˈdiːd", mod: "really" },
        { en: "peculiar", ipa: "pɪˈkjuːliə", mod: "weird" },
        { en: "fortnight", ipa: "ˈfɔːtnaɪt", mod: "two weeks" },
        { en: "amongst", ipa: "əˈmʌŋst", mod: "among" },
        { en: "ought to", ipa: "ˈɔːt tə", mod: "should" },
        { en: "splendid", ipa: "ˈsplendɪd", mod: "great" }
      ],
      fills: [
        { before: "I", after: "return tomorrow.", answer: "shall", options: ["shall", "gonna", "shalt", "wilt"], tag: "Conjugation", rule: "Formal future with I: shall. Shalt and wilt belong to the Renaissance." },
        { before: "She sang", after: "he played.", answer: "whilst", options: ["whilst", "whence", "ere", "anon"], tag: "Vocabulary", rule: "whilst means while. Whence, ere and anon belong to the Renaissance." },
        { before: "It is", after: "late, I fear.", answer: "rather", options: ["rather", "kinda", "rath", "rathly"], tag: "Vocabulary", rule: "rather + adjective means somewhat." },
        { before: "We", after: "to go.", answer: "ought", options: ["ought", "should", "must", "need"], tag: "Conjugation", rule: "Only ought takes to before the verb: ought to go." }
      ],
      dialogues: [
        { who: "ophelia", line: "Did you enjoy the opera?", answer: "Indeed, it was quite splendid.", options: ["Indeed, it was quite splendid.", "It was lit.", "Yeah, awesome, dude.", "Thou didst enjoy it."], tag: "Mixed register", rule: "Thou didst is Renaissance, and lit is modern. Stay in the Victorian era." },
        { who: "ophelia", line: "When shall we meet again?", answer: "I shall return within a fortnight.", options: ["I shall return within a fortnight.", "See ya in two weeks.", "I'll be back, bro.", "Anon, ere the morrow."], tag: "Mixed register", rule: "Anon and ere are Renaissance. Use I shall return..." }
      ],
      readings: [
        { src: "A. C. Doyle, A Study in Scarlet (1887), public domain", passage: "\"How are you?\" he said cordially. \"You have been in Afghanistan, I perceive.\"", q: "In modern English, \"I perceive\" means:", answer: "I can tell / I notice", options: ["I can tell / I notice", "I ask", "I promise", "I forbid"] }
      ],
      sayToday: "I have not the faintest idea."
    },
    {
      title: "The Victorian gothic tone",
      tips: [
        ["The gothic tone", "Sentences that announce danger slowly: <i>The hour grows late</i>, <i>I fear something dreadful has happened</i>. The effect comes from rhythm, not shouting."],
        ["I fear", "<i>I fear</i> means <i>I'm worried that</i>. More dramatic than <i>I'm afraid</i>."],
        ["Places", "<i>moor</i> (open wild land), <i>fog</i>, <i>draught</i> (a current of air; British spelling of <i>draft</i>)."],
        ["Negative commands", "<i>Do not venture out</i>: in the Victorian era, <i>do not</i> already exists. <i>Venture not</i> is Renaissance."],
        ["Culture", "Dracula (1897) and Doyle's Sherlock Holmes were born here: foggy London, gas lamps and carriages."]
      ],
      sentences: [
        { en: "The hour grows late.", mod: "It's getting late.", tag: "Vocabulary", rule: "To grow late means to get late." },
        { en: "I fear something dreadful has happened.", mod: "I think something terrible happened.", tag: "Vocabulary", rule: "I fear means I'm worried; dreadful means terrible." },
        { en: "A thick fog lay upon the moor.", mod: "There was thick fog on the moor.", tag: "Conjugation", rule: "lay is the past tense of lie (to rest on something)." },
        { en: "What a ghastly sight!", mod: "That looks horrible!", tag: "Vocabulary", rule: "ghastly means horrible." },
        { en: "Do not venture out after nightfall.", mod: "Don't go out after dark.", tag: "Negation", rule: "Victorian negative command: Do not + verb, no contraction." },
        { en: "The candle flickered in the draught.", mod: "The candle flickered in the breeze.", tag: "Spelling", rule: "British spelling: draught." },
        { en: "I could not sleep a wink.", mod: "I couldn't sleep at all.", tag: "Negation", rule: "No contraction: could not." },
        { en: "Who goes there?", mod: "Who's there?", tag: "Greeting formula", rule: "Who goes there? is the watchman's challenge." },
        { en: "The house was strangely silent.", mod: "The house was weirdly quiet.", tag: "Vocabulary", rule: "strangely means oddly." },
        { en: "Make haste, the carriage awaits!", mod: "Hurry, the car is waiting!", tag: "Vocabulary", rule: "Make haste means hurry up." }
      ],
      words: [
        { en: "dreadful", ipa: "ˈdredfl", mod: "terrible" },
        { en: "ghastly", ipa: "ˈɡɑːstli", mod: "horrible" },
        { en: "moor", ipa: "mɔː", mod: "open wild land" },
        { en: "nightfall", ipa: "ˈnaɪtfɔːl", mod: "dusk" },
        { en: "draught", ipa: "drɑːft", mod: "draft, breeze" },
        { en: "haste", ipa: "heɪst", mod: "hurry" },
        { en: "carriage", ipa: "ˈkærɪdʒ", mod: "car" },
        { en: "to venture", ipa: "ˈventʃə", mod: "to dare to go" }
      ],
      fills: [
        { before: "Make", after: ", the carriage awaits!", answer: "haste", options: ["haste", "hurry up", "fast", "speed"], tag: "Vocabulary", rule: "The phrase is make haste." },
        { before: "I", after: "the worst.", answer: "fear", options: ["fear", "fears", "feareth", "am fear"], tag: "Conjugation", rule: "I fear, no -s. Feareth is a Renaissance ending." },
        { before: "Do not", after: "out after nightfall.", answer: "venture", options: ["venture", "ventures", "venturest", "to venture"], tag: "Conjugation", rule: "After do not comes the bare verb." },
        { before: "The hour", after: "late.", answer: "grows", options: ["grows", "grow", "groweth", "growing"], tag: "Conjugation", rule: "The hour (it) + grows. Groweth is Renaissance." }
      ],
      dialogues: [
        { who: "ophelia", line: "Welcome to my house! Enter freely and of your own will!", answer: "I thank you, madam. Your house is most remarkable.", options: ["I thank you, madam. Your house is most remarkable.", "Cool crib, lady.", "Nice place, thx.", "Thou art most kind, m'lady."], tag: "Mixed register", rule: "Thou art is Renaissance; reply in the Victorian register." },
        { who: "ophelia", line: "Did you hear that dreadful noise?", answer: "Indeed. I fear we are not alone.", options: ["Indeed. I fear we are not alone.", "Yeah, creepy.", "OMG what was that?", "Hark! Wherefore that sound?"], tag: "Mixed register", rule: "Hark and wherefore are Renaissance. Stay Victorian." }
      ],
      readings: [
        { src: "B. Stoker, Dracula (1897), public domain", passage: "\"Welcome to my house! Enter freely and of your own will!\"", q: "In modern English, \"of your own will\" means:", answer: "because you want to", options: ["because you want to", "with your testament", "with your luggage", "right now"] }
      ],
      sayToday: "The hour grows late."
    }
  ],

  // Placement test: modern English -> each era, rising in difficulty.
  placement: [
    { era: "vic", q: "Modern: \"Nice to meet you.\" — Victorian (on being introduced):", answer: "How do you do?", options: ["How do you do?", "I'm fine, thanks.", "Good, and you?", "Not much."] },
    { era: "vic", q: "Modern: \"Could you open the window?\" — Victorian:", answer: "Would you be so kind as to open the window?", options: ["Would you be so kind as to open the window?", "Wouldst thou open the window?", "Open the window, would ya?", "Can you open the window pls?"] },
    { era: "vic", q: "Modern: \"while\" — Victorian, formal:", answer: "whilst", options: ["whilst", "whence", "ere", "anon"] },
    { era: "vic", q: "Modern: \"I'll be back in two weeks.\" — Victorian:", answer: "I shall return within a fortnight.", options: ["I shall return within a fortnight.", "I'll be back in a fortnight, mate.", "I shalt return anon.", "I will be returning in two weeks."] },
    { era: "ren", q: "Modern: \"You are\" (to a friend) — Renaissance:", answer: "Thou art", options: ["Thou art", "Thee art", "Thou is", "You art"] },
    { era: "ren", q: "Modern: \"He has a sword.\" — Renaissance:", answer: "He hath a sword.", options: ["He hath a sword.", "He hast a sword.", "He art a sword.", "He doth a sword."] },
    { era: "ren", q: "Modern: \"Why?\" — Renaissance:", answer: "Wherefore?", options: ["Wherefore?", "Whence?", "Whither?", "Hither?"] },
    { era: "ren", q: "Modern: \"I don't know.\" — Renaissance:", answer: "I know not.", options: ["I know not.", "I do not knoweth.", "I knowest not.", "Not I know."] },
    { era: "med", q: "Modern: \"April\" — Middle English (Chaucer):", answer: "Aprille", options: ["Aprille", "Aprel", "Apryl", "Eaprile"] },
    { era: "med", q: "Modern: \"knight\" — Middle English spelling:", answer: "knyght", options: ["knyght", "cniht", "nite", "knait"] },
    { era: "old", q: "Modern: \"father\" — Old English:", answer: "fæder", options: ["fæder", "fadir", "pater", "vader"] },
    { era: "old", q: "Modern: \"king\" — Old English:", answer: "cyning", options: ["cyning", "kyng", "rex", "konung"] }
  ],

  // Forms accepted from speech recognition for period words
  speechAlias: {
    whilst: ["while", "whilce", "wilst", "wildest"], amongst: ["among", "amount", "a monk"], fortnight: ["fort night", "fourth night", "4 night"],
    draught: ["draft"], ghastly: ["ghostly", "gastly"], acquaintance: ["acquaintances"], pray: ["prey", "pre"], bid: ["bed", "bit"],
    obliged: ["oblige"], moor: ["more", "mor"], haste: ["hayst", "taste"], peculiar: ["particular"], ought: ["aught", "odd"], madam: ["madame", "ma'am"]
  },

  leagues: [
    { name: "Squire", up: 100, stay: 0 }, { name: "Knight", up: 150, stay: 45 }, { name: "Baron", up: 200, stay: 60 },
    { name: "Earl", up: 250, stay: 75 }, { name: "Marquess", up: 300, stay: 90 }, { name: "Duke", up: 350, stay: 105 },
    { name: "Methuselah", up: null, stay: 120 }
  ],

  econ: { taskNew: 10, perfectBonus: 5, practice: 5, levelSov: 20, leagueSov: 50, chestMin: 30, chestMax: 80,
    chestPotion: 0.25, chestPotionMin: 10, chestPotionMax: 30, potionPrice: 20, potionMin: 15, freezePrice: 30, freezeMax: 2,
    legendary: 20, legendPass: 80, eventMission: 25 }
};

// Renaissance track, section 1. Parts are appended to METHUSELAH.parts with track "ren"; part indices stay global.
// Quotes come from public-domain works (Shakespeare, King James Bible of 1611).
(function (M) {
  M.tracks = [
    { id: "vic", name: "Victorian", period: "1837 to 1901", guide: "ophelia", section: M.section },
    { id: "ren", name: "Renaissance", period: "c. 1500 to 1700", guide: "bess",
      section: { n: 1, title: "Tavern talk", goal: "Greet, question and banter in the English of Shakespeare's London." } }
  ];
  M.parts.forEach(p => p.track = p.track || "vic");
  const ren = [
    {
      title: "Thou, thee, thy and thine",
      tips: [
        ["Thou is singular and friendly", "In the Renaissance, <i>thou</i> was the familiar <i>you</i>: for one friend, a child, a servant or God. <i>You</i> was for several people, or for one person you treat with respect."],
        ["Four forms", "<i>thou</i> is the subject (<i>thou art</i>), <i>thee</i> the object (<i>I thank thee</i>), <i>thy</i> goes before a noun (<i>thy name</i>) and <i>thine</i> stands alone (<i>the cup is thine</i>)."],
        ["thy or thine?", "Before a vowel sound, <i>thy</i> becomes <i>thine</i>: <i>thine eyes</i>, <i>thine own</i>. <i>My</i> works the same way: <i>mine host</i>."],
        ["Thou art", "With <i>thou</i>, the verb <i>to be</i> is <i>art</i>. Never <i>thou is</i> or <i>thou are</i>."],
        ["Culture", "Bess keeps a tavern near the Globe theatre in 1600. She says <i>thou</i> to her regulars and <i>you</i> to strangers, until they pay."]
      ],
      sentences: [
        { en: "Good morrow to thee.", mod: "Good morning to you.", tag: "Greeting formula", rule: "Good morrow means good morning; after to, use thee." },
        { en: "Thou art welcome here.", mod: "You're welcome here.", tag: "Conjugation", rule: "With thou, the verb to be is art." },
        { en: "What is thy name?", mod: "What's your name?", tag: "thou/thee mix-up", rule: "thy goes before a noun: thy name." },
        { en: "I thank thee, good friend.", mod: "Thanks, buddy.", tag: "thou/thee mix-up", rule: "After a verb, use thee: I thank thee." },
        { en: "Is this cup thine?", mod: "Is this cup yours?", tag: "thou/thee mix-up", rule: "thine stands alone, like yours." },
        { en: "Thine eyes are kind.", mod: "Your eyes are kind.", tag: "thou/thee mix-up", rule: "Before a vowel sound, thy becomes thine." },
        { en: "Thou art my friend.", mod: "You're my friend.", tag: "Conjugation", rule: "thou art: never thou is or thou are." },
        { en: "God be with thee.", mod: "Goodbye.", tag: "Greeting formula", rule: "God be with thee is the farewell that later shrank into goodbye." },
        { en: "Sit thee down, sir.", mod: "Sit down, sir.", tag: "Vocabulary", rule: "Sit thee down is the Renaissance sit down." },
        { en: "Mine host, a cup of ale!", mod: "Bartender, a beer please!", tag: "thou/thee mix-up", rule: "Mine host hails the innkeeper: mine before a vowel sound." }
      ],
      words: [
        { en: "thou", ipa: "ðaʊ", mod: "you (one friend, as subject)" },
        { en: "thee", ipa: "ðiː", mod: "you (as object)" },
        { en: "thy", ipa: "ðaɪ", mod: "your" },
        { en: "thine", ipa: "ðaɪn", mod: "yours" },
        { en: "art", ipa: "ɑːt", mod: "are (with thou)" },
        { en: "good morrow", ipa: "ɡʊd ˈmɒrəʊ", mod: "good morning" },
        { en: "ale", ipa: "eɪl", mod: "beer" },
        { en: "host", ipa: "həʊst", mod: "innkeeper" }
      ],
      fills: [
        { before: "Thou", after: "welcome here.", answer: "art", options: ["art", "is", "are", "be"], tag: "Conjugation", rule: "With thou, to be is art." },
        { before: "I thank", after: ", good friend.", answer: "thee", options: ["thee", "thou", "thy", "thine"], tag: "thou/thee mix-up", rule: "After a verb, the object form is thee." },
        { before: "What is", after: "name?", answer: "thy", options: ["thy", "thou", "thee", "thine"], tag: "thou/thee mix-up", rule: "thy goes before a noun that starts with a consonant." },
        { before: "", after: "eyes are kind.", answer: "Thine", options: ["Thine", "Thy", "Thou", "Thee"], tag: "thou/thee mix-up", rule: "Before a vowel sound, use thine." }
      ],
      dialogues: [
        { who: "bess", line: "Good morrow! What is thy name, stranger?", answer: "Good morrow to thee. My name is Will.", options: ["Good morrow to thee. My name is Will.", "Hey, I'm Will.", "Good morrow to thou. Mine name is Will.", "How do you do? I am Will."], tag: "Mixed register", rule: "After to, use thee. How do you do? is Victorian." },
        { who: "bess", line: "Thou art welcome. A cup of ale for thee?", answer: "Aye, I thank thee.", options: ["Aye, I thank thee.", "Sure, thanks.", "Aye, I thank thou.", "That would be most agreeable."], tag: "thou/thee mix-up", rule: "After thank, use thee. Most agreeable is Victorian." }
      ],
      readings: [
        { src: "W. Shakespeare, Sonnet 18 (1609), public domain", passage: "Shall I compare thee to a summer's day?\nThou art more lovely and more temperate.", q: "Who is \"thee\" in the first line?", answer: "The person the poet is speaking to", options: ["The person the poet is speaking to", "The poet himself", "The summer", "A group of friends"] }
      ],
      sayToday: "Good morrow to thee."
    },
    {
      title: "Hast, doth and the -eth verbs",
      tips: [
        ["-est with thou", "Verbs with <i>thou</i> take <i>-est</i> or <i>-st</i>: <i>thou knowest, thou speakest, thou lovest</i>."],
        ["-eth with he and she", "With <i>he, she, it</i>, the ending is <i>-eth</i>: <i>he speaketh, she knoweth, it raineth</i>. It is the old form of the modern <i>-s</i>."],
        ["The irregular ones", "have: <i>thou hast, he hath</i>. do: <i>thou dost, he doth</i>. will: <i>thou wilt</i>. shall: <i>thou shalt</i>. can: <i>thou canst</i>."],
        ["Don't mix them", "<i>-est</i> only goes with <i>thou</i>, and <i>-eth</i> only with <i>he, she, it</i>. With <i>I</i>, the verb stays plain: <i>I know</i>. <i>I knoweth</i> is wrong."],
        ["Culture", "The King James Bible (1611) is full of <i>-eth</i>: <i>he leadeth me</i>. In everyday speech, the modern <i>-s</i> was already winning by 1600."]
      ],
      sentences: [
        { en: "Thou hast a fine voice.", mod: "You have a nice voice.", tag: "Conjugation", rule: "have with thou is hast." },
        { en: "He hath three horses.", mod: "He has three horses.", tag: "Conjugation", rule: "has with he or she is hath." },
        { en: "She speaketh the truth.", mod: "She's telling the truth.", tag: "Wrong ending", rule: "With he or she, the ending is -eth." },
        { en: "Thou knowest my name.", mod: "You know my name.", tag: "Wrong ending", rule: "With thou, the ending is -est." },
        { en: "Thou canst sing well.", mod: "You can sing well.", tag: "Conjugation", rule: "can with thou is canst." },
        { en: "Thou shalt pay for the ale.", mod: "You're paying for the beer.", tag: "Conjugation", rule: "shall with thou is shalt." },
        { en: "Wilt thou dance with me?", mod: "Will you dance with me?", tag: "Conjugation", rule: "will with thou is wilt; in questions the verb comes first." },
        { en: "The lady doth protest too much.", mod: "She's objecting way too much.", tag: "Conjugation", rule: "does with he or she is doth." },
        { en: "It raineth every day.", mod: "It rains every day.", tag: "Wrong ending", rule: "With it, the ending is -eth." },
        { en: "Thou lovest a good story.", mod: "You love a good story.", tag: "Wrong ending", rule: "With thou, the ending is -est: lovest." }
      ],
      words: [
        { en: "hast", ipa: "hæst", mod: "have (with thou)" },
        { en: "hath", ipa: "hæθ", mod: "has" },
        { en: "doth", ipa: "dʌθ", mod: "does" },
        { en: "dost", ipa: "dʌst", mod: "do (with thou)" },
        { en: "canst", ipa: "kænst", mod: "can (with thou)" },
        { en: "shalt", ipa: "ʃælt", mod: "shall (with thou)" },
        { en: "wilt", ipa: "wɪlt", mod: "will (with thou)" },
        { en: "knowest", ipa: "ˈnəʊɪst", mod: "know (with thou)" }
      ],
      fills: [
        { before: "He", after: "three horses.", answer: "hath", options: ["hath", "hast", "have", "haveth"], tag: "Conjugation", rule: "With he, have becomes hath. Hast is only for thou." },
        { before: "Thou", after: "my name.", answer: "knowest", options: ["knowest", "knoweth", "know", "knows"], tag: "Wrong ending", rule: "With thou, -est: knowest." },
        { before: "She", after: "the truth.", answer: "speaketh", options: ["speaketh", "speakest", "speak", "speaked"], tag: "Wrong ending", rule: "With she, -eth: speaketh." },
        { before: "", after: "thou dance with me?", answer: "Wilt", options: ["Wilt", "Wills", "Willeth", "Wiltest"], tag: "Conjugation", rule: "will with thou is wilt." }
      ],
      dialogues: [
        { who: "bess", line: "Canst thou sing, traveller?", answer: "Aye, I can sing a little.", options: ["Aye, I can sing a little.", "Aye, I canst sing a little.", "Yeah, kinda.", "Indeed, I dare say I can."], tag: "Wrong ending", rule: "With I, the verb stays plain: I can. Canst is only for thou. I dare say is Victorian." },
        { who: "bess", line: "Thy friend hath drunk three cups already!", answer: "He hath a great thirst.", options: ["He hath a great thirst.", "He hast a great thirst.", "He's super thirsty, lol.", "He haveth a great thirst."], tag: "Conjugation", rule: "With he, have is hath. Hast is only for thou." }
      ],
      readings: [
        { src: "King James Bible, Psalm 23 (1611), public domain", passage: "The LORD is my shepherd; I shall not want.\nHe maketh me to lie down in green pastures: he leadeth me beside the still waters.", q: "\"He leadeth me\" in modern English:", answer: "He leads me", options: ["He leads me", "He led me", "You lead me", "He will lead me"] }
      ],
      sayToday: "Thou hast a fine voice."
    },
    {
      title: "I know not: negation and questions",
      tips: [
        ["Negation without do", "Renaissance English puts <i>not</i> after the verb: <i>I know not</i>, <i>I care not</i>, <i>fear not</i>. No <i>don't</i> needed."],
        ["Questions without do", "Swap the verb and the subject: <i>Knowest thou the way?</i> means <i>Do you know the way?</i>"],
        ["wherefore", "<i>Wherefore</i> means <i>why</i>, not <i>where</i>. When Juliet asks <i>wherefore art thou Romeo?</i>, she means: why must you be a Montague?"],
        ["Negative commands", "<i>Fear not</i>, <i>speak not</i>, <i>tarry not</i>: verb + not."],
        ["methinks", "<i>Methinks</i> means <i>I think</i>, in one word: <i>methinks it will rain</i>."]
      ],
      sentences: [
        { en: "I know not.", mod: "I don't know.", tag: "Negation", rule: "Renaissance negation: verb + not." },
        { en: "Knowest thou the way?", mod: "Do you know the way?", tag: "Question order", rule: "Questions swap verb and subject, with no do." },
        { en: "Fear not, my friend.", mod: "Don't be afraid, my friend.", tag: "Negation", rule: "Negative command: verb + not." },
        { en: "Wherefore dost thou weep?", mod: "Why are you crying?", tag: "Vocabulary", rule: "wherefore means why." },
        { en: "I care not for gold.", mod: "I don't care about money.", tag: "Negation", rule: "verb + not: I care not." },
        { en: "Speakest thou English?", mod: "Do you speak English?", tag: "Question order", rule: "The verb with -est comes first, then thou." },
        { en: "Methinks it will rain.", mod: "I think it's going to rain.", tag: "Vocabulary", rule: "methinks means I think." },
        { en: "Thou art not alone.", mod: "You're not alone.", tag: "Negation", rule: "not comes after art: thou art not." },
        { en: "What sayest thou?", mod: "What do you say?", tag: "Question order", rule: "What + verb with -est + thou, without do." },
        { en: "Tarry not, the hour is late.", mod: "Don't hang around, it's late.", tag: "Negation", rule: "to tarry means to linger; tarry not means don't linger." }
      ],
      words: [
        { en: "wherefore", ipa: "ˈweəfɔː", mod: "why" },
        { en: "methinks", ipa: "mɪˈθɪŋks", mod: "I think" },
        { en: "to tarry", ipa: "ˈtæri", mod: "to linger" },
        { en: "to weep", ipa: "wiːp", mod: "to cry" },
        { en: "sayest", ipa: "ˈseɪɪst", mod: "say (with thou)" },
        { en: "nay", ipa: "neɪ", mod: "no" },
        { en: "aye", ipa: "aɪ", mod: "yes" },
        { en: "verily", ipa: "ˈverɪli", mod: "truly" }
      ],
      fills: [
        { before: "I know", after: ".", answer: "not", options: ["not", "don't", "no", "nay"], tag: "Negation", rule: "Renaissance negation: I know not." },
        { before: "", after: "thou the way?", answer: "Knowest", options: ["Knowest", "Do", "Knoweth", "Know"], tag: "Question order", rule: "No do: Knowest thou...?" },
        { before: "", after: "dost thou weep?", answer: "Wherefore", options: ["Wherefore", "Hither", "Anon", "Thine"], tag: "Vocabulary", rule: "wherefore means why." },
        { before: "Fear", after: ", my friend.", answer: "not", options: ["not", "don't", "no", "never to"], tag: "Negation", rule: "Negative command: verb + not." }
      ],
      dialogues: [
        { who: "bess", line: "Knowest thou where the Globe theatre is?", answer: "Nay, I know not.", options: ["Nay, I know not.", "Nah, I don't know.", "Nay, I knowest not.", "I have not the faintest idea."], tag: "Negation", rule: "With I, the verb stays plain: I know not. I have not the faintest idea is Victorian." },
        { who: "bess", line: "Wherefore art thou so sad?", answer: "Methinks I have lost my purse.", options: ["Methinks I have lost my purse.", "Where? I'm right here.", "I think I lost my wallet, ugh.", "Methink I hath lost my purse."], tag: "Vocabulary", rule: "wherefore means why, not where. With I, use have." }
      ],
      readings: [
        { src: "W. Shakespeare, Romeo and Juliet (1597), public domain", passage: "O Romeo, Romeo! wherefore art thou Romeo?\nDeny thy father and refuse thy name.", q: "What is Juliet asking?", answer: "Why he has to be Romeo, a Montague", options: ["Why he has to be Romeo, a Montague", "Where Romeo is hiding", "Who Romeo is", "When Romeo will come"] }
      ],
      sayToday: "I know not."
    },
    {
      title: "Whence, whither, ere and anon",
      tips: [
        ["Place words", "<i>whence</i> = from where, <i>whither</i> = to where, <i>hither</i> = here (to this place), <i>thither</i> = there (to that place)."],
        ["Time words", "<i>ere</i> = before, <i>anon</i> = soon, in a moment."],
        ["prithee", "<i>Prithee</i> is <i>I pray thee</i> squashed into one word, and means <i>please</i>. Victorians said <i>pray</i>; Shakespeare's London said <i>prithee</i>."],
        ["Exclamations", "<i>Forsooth!</i> (truly!) and <i>Fie!</i> (shame!). Use them sparingly, or you will sound like a stage pirate."],
        ["Culture", "In 1600, London taverns served ale and wine; tea had not yet arrived. A Victorian <i>cup of tea</i> is out of place here."]
      ],
      sentences: [
        { en: "Whence comest thou?", mod: "Where are you from?", tag: "Vocabulary", rule: "whence means from where." },
        { en: "Whither goest thou?", mod: "Where are you going?", tag: "Vocabulary", rule: "whither means to where." },
        { en: "Come hither, lad.", mod: "Come here, kid.", tag: "Vocabulary", rule: "hither means to this place." },
        { en: "I shall return anon.", mod: "I'll be right back.", tag: "Vocabulary", rule: "anon means soon." },
        { en: "Ere the sun sets, we ride.", mod: "We ride before sunset.", tag: "Vocabulary", rule: "ere means before." },
        { en: "Prithee, fill my cup.", mod: "Please fill my glass.", tag: "Politeness formula", rule: "prithee means please." },
        { en: "Forsooth, this ale is good.", mod: "Honestly, this beer is great.", tag: "Vocabulary", rule: "forsooth means truly." },
        { en: "Fie upon thee, knave!", mod: "Shame on you, you rascal!", tag: "Vocabulary", rule: "fie means shame; a knave is a rascal." },
        { en: "Go thither and wait.", mod: "Go over there and wait.", tag: "Vocabulary", rule: "thither means to that place." },
        { en: "Farewell, till we meet anon.", mod: "Bye, see you soon.", tag: "Greeting formula", rule: "farewell means goodbye; anon means soon." }
      ],
      words: [
        { en: "whence", ipa: "wens", mod: "from where" },
        { en: "whither", ipa: "ˈwɪðə", mod: "to where" },
        { en: "hither", ipa: "ˈhɪðə", mod: "to this place" },
        { en: "thither", ipa: "ˈðɪðə", mod: "to that place" },
        { en: "ere", ipa: "eə", mod: "before" },
        { en: "anon", ipa: "əˈnɒn", mod: "soon" },
        { en: "prithee", ipa: "ˈprɪðiː", mod: "please (I pray thee)" },
        { en: "forsooth", ipa: "fəˈsuːθ", mod: "truly" }
      ],
      fills: [
        { before: "", after: "goest thou?", answer: "Whither", options: ["Whither", "Whilst", "Anon", "Hither"], tag: "Vocabulary", rule: "whither means to where." },
        { before: "I shall return", after: ".", answer: "anon", options: ["anon", "ere", "whence", "whilst"], tag: "Vocabulary", rule: "anon means soon." },
        { before: "", after: ", fill my cup.", answer: "Prithee", options: ["Prithee", "Pray thou", "Pls", "Thine"], tag: "Politeness formula", rule: "prithee means please; it comes from I pray thee." },
        { before: "", after: "the sun sets, we ride.", answer: "Ere", options: ["Ere", "Whence", "Hither", "Anon"], tag: "Vocabulary", rule: "ere means before." }
      ],
      dialogues: [
        { who: "bess", line: "Whence comest thou, stranger?", answer: "I come from York, good woman.", options: ["I come from York, good woman.", "From York, why?", "I cometh from York.", "Whither York, forsooth."], tag: "Wrong ending", rule: "With I, the verb stays plain: I come. -eth is for he and she." },
        { who: "bess", line: "Prithee, wilt thou stay for supper?", answer: "Nay, I must ride ere the sun sets.", options: ["Nay, I must ride ere the sun sets.", "Nah, gotta go.", "I am afraid I must decline.", "Nay, I must rideth anon."], tag: "Mixed register", rule: "I am afraid I must decline is Victorian. With I, ride stays plain." }
      ],
      readings: [
        { src: "W. Shakespeare, Macbeth (1606), public domain", passage: "When shall we three meet again\nIn thunder, lightning, or in rain?\nWhen the hurlyburly's done,\nWhen the battle's lost and won.\nThat will be ere the set of sun.", q: "When will the witches meet again?", answer: "Before sunset", options: ["Before sunset", "At midnight", "Next year", "Never"] }
      ],
      sayToday: "Prithee, fill my cup."
    }
  ];
  ren.forEach(p => { p.track = "ren"; M.parts.push(p); });
  Object.assign(M.speechAlias, {
    thou: ["though", "thow", "now"], thee: ["the", "tea", "free"], thy: ["thigh", "die", "by"], thine: ["fine", "thin", "dine"],
    art: ["are", "heart"], hast: ["has", "haste", "has t"], hath: ["has", "half", "hats"], doth: ["does", "dove", "dust"], dost: ["dust", "does"],
    canst: ["can", "cans"], shalt: ["shall", "salt"], wilt: ["will", "wilts"], knowest: ["knows", "know is", "no is"], speaketh: ["speak it", "speaks"],
    raineth: ["rain it", "rains"], lovest: ["love is", "loves"], sayest: ["say is", "say"], comest: ["come is", "comes"], goest: ["go is", "guest"],
    speakest: ["speak is", "speaks"], morrow: ["marrow", "moro"], methinks: ["me thinks", "my thinks"], wherefore: ["where for", "therefore"],
    tarry: ["terry", "carry"], nay: ["neigh", "no"], aye: ["i", "eye"], whence: ["once", "wins"], whither: ["whether", "wither"],
    hither: ["either", "hitter"], thither: ["either", "dither"], ere: ["air", "err", "here"], anon: ["a non", "and on"],
    prithee: ["pretty", "prithy"], forsooth: ["for sooth", "for soothe"], fie: ["fi", "fly"], knave: ["nave", "knife"]
  });
})(window.METHUSELAH);

// Middle English track, section 1: the London English of Chaucer (late 1300s). Parts are appended with track "med".
// Quotes come from Chaucer's General Prologue to the Canterbury Tales (c. 1387-1400), public domain.
(function (M) {
  M.tracks.push({ id: "med", name: "Middle English", period: "c. 1150 to 1500", guide: "wulfric", lang: "Middle English", ask: "How would Chaucer write:", noSpeak: true,
    section: { n: 1, title: "Pilgrims at the Tabard", goal: "Read and write simple Middle English in the spelling of Chaucer's London." } });
  M.tracks.forEach(t => { t.lang = t.lang || t.name + " English"; });
  M.tracks[0].ask = "How would a Victorian say:"; M.tracks[1].ask = "How would Shakespeare's London say:";
  const med = [
    {
      title: "Spelling the old way",
      tips: [
        ["y for i", "Chaucer's scribes often wrote <i>y</i> where we write <i>i</i>: <i>myn</i> (mine), <i>lyf</i> (life), <i>wyf</i> (wife, woman). A long <i>y</i> sounded like the <i>ee</i> in <i>see</i>: <i>myn</i> rhymes with <i>seen</i>."],
        ["ou for ow", "<i>toun</i>, <i>hous</i> and <i>flour</i> are our <i>town</i>, <i>house</i> and <i>flower</i>. The <i>ou</i> sounded like the <i>oo</i> in <i>moon</i>: <i>toun</i> is said <i>toon</i>."],
        ["gh is a sound", "In <i>knyght</i> and <i>nyght</i>, <i>gh</i> was a soft scrape in the throat, like German <i>ich</i>. And the <i>k</i> of <i>knyght</i> was spoken too: <i>k-nicht</i>."],
        ["Final -e", "A final <i>-e</i> was often still spoken as a light <i>uh</i>: <i>sonne</i> is <i>sun-nuh</i>, <i>wyde</i> is <i>wee-duh</i>."],
        ["Not Old English", "Middle English comes after the Norman Conquest of 1066 and is full of French words. <i>cniht</i> and <i>hus</i> are the older Old English spellings: don't mix them in."]
      ],
      sentences: [
        { en: "The knyght rood to the toun.", mod: "The knight rode to the town.", tag: "Spelling", rule: "knyght: y for i and gh for the throat sound; toun: ou for ow." },
        { en: "It is nyght.", mod: "It's night.", tag: "Spelling", rule: "nyght: y for i, gh spoken." },
        { en: "This hous is myn.", mod: "This house is mine.", tag: "Spelling", rule: "hous: ou for the oo sound; myn: y for i, no final e." },
        { en: "She is a good wyf.", mod: "She's a good woman.", tag: "Vocabulary", rule: "wyf meant woman in general, not only wife." },
        { en: "The sonne is hoot.", mod: "The sun is hot.", tag: "Spelling", rule: "sonne, hoot: Middle English spellings of sun and hot." },
        { en: "I see a fair flour.", mod: "I see a beautiful flower.", tag: "Vocabulary", rule: "fair meant beautiful; flour is the spelling of flower." },
        { en: "He hath a long lyf.", mod: "He has a long life.", tag: "Spelling", rule: "lyf: y for i. hath was already the form for he." },
        { en: "The toun is ful of folk.", mod: "The town is full of people.", tag: "Vocabulary", rule: "ful is full; folk means people." },
        { en: "My fader is old.", mod: "My father is old.", tag: "Spelling", rule: "fader is the Middle English spelling of father." },
        { en: "Al the world is wyde.", mod: "The whole world is wide.", tag: "Spelling", rule: "al means all, the whole; wyde: y for i, final e spoken." }
      ],
      words: [
        { en: "knyght", ipa: "kniçt", mod: "knight" },
        { en: "nyght", ipa: "niçt", mod: "night" },
        { en: "toun", ipa: "tuːn", mod: "town" },
        { en: "hous", ipa: "huːs", mod: "house" },
        { en: "lyf", ipa: "liːf", mod: "life" },
        { en: "wyf", ipa: "wiːf", mod: "woman, wife" },
        { en: "flour", ipa: "fluːr", mod: "flower" },
        { en: "folk", ipa: "folk", mod: "people" }
      ],
      fills: [
        { before: "The", after: "rood to the toun.", answer: "knyght", options: ["knyght", "knight", "nite", "cniht"], tag: "Spelling", rule: "Middle English writes knyght. cniht is Old English, knight is modern." },
        { before: "It is", after: ".", answer: "nyght", options: ["nyght", "night", "nite", "niht"], tag: "Spelling", rule: "nyght: y for i and gh. niht is Old English." },
        { before: "This", after: "is myn.", answer: "hous", options: ["hous", "house", "haus", "hus"], tag: "Spelling", rule: "hous: ou for the oo sound. hus is Old English." },
        { before: "The", after: "is ful of folk.", answer: "toun", options: ["toun", "town", "tun", "toon"], tag: "Spelling", rule: "toun: ou for the oo sound. tun is Old English." }
      ],
      dialogues: [
        { who: "wulfric", line: "Good day! Wher is the toun?", answer: "The toun is ther, sire.", options: ["The toun is ther, sire.", "The town's over there, mate.", "The toune be yonder, forsooth.", "It is just there, I dare say."], tag: "Mixed register", rule: "Stay in Middle English: toun, ther. Forsooth is Renaissance; I dare say is Victorian." },
        { who: "wulfric", line: "Who is that lady?", answer: "She is a good wyf.", options: ["She is a good wyf.", "She's a nice woman.", "She be a fine wench, prithee.", "She is a most agreeable lady."], tag: "Mixed register", rule: "wyf means woman. Prithee is Renaissance; most agreeable is Victorian." }
      ],
      readings: [
        { src: "G. Chaucer, The Canterbury Tales, General Prologue (c. 1400), public domain", passage: "Bifil that in that seson on a day,\nIn Southwerk at the Tabard as I lay,\nRedy to wenden on my pilgrymage\nTo Caunterbury with ful devout corage", q: "Where was the narrator staying?", answer: "At the Tabard inn in Southwark", options: ["At the Tabard inn in Southwark", "In a castle in Canterbury", "On a ship to France", "At home in Oxford"] }
      ],
      sayToday: "The toun is ful of folk."
    },
    {
      title: "He speketh, they speken",
      tips: [
        ["-eth for he and she", "With <i>he, she, it</i>, the verb ends in <i>-eth</i>: <i>he speketh</i>, <i>she loveth</i>. You met this in the Renaissance track: it is older still."],
        ["-en for they", "With <i>we, ye, they</i>, the present tense often ends in <i>-en</i>: <i>they speken</i>, <i>we seken</i>. Modern English dropped it."],
        ["hem and hir", "Chaucer's London had no <i>them</i> or <i>their</i>: it said <i>hem</i> (them) and <i>hir</i> (their, and also her). <i>They</i> was already in use."],
        ["Double negatives", "<i>ne</i> before the verb and <i>nat</i> after it: <i>he ne was nat wys</i>. The more negatives, the stronger the no. This was good grammar then."],
        ["y- in the past", "Many past participles start with <i>y-</i>: <i>ycleped</i> (called, named), <i>ydrawe</i> (drawn). It is what is left of Old English <i>ge-</i>."]
      ],
      sentences: [
        { en: "They speken of the knyght.", mod: "They talk about the knight.", tag: "Wrong ending", rule: "With they, the verb takes -en: speken." },
        { en: "He speketh wel.", mod: "He speaks well.", tag: "Wrong ending", rule: "With he, the verb takes -eth: speketh." },
        { en: "I seyde nat so.", mod: "I didn't say so.", tag: "Negation", rule: "nat after the verb, no do: I seyde nat." },
        { en: "He ne was nat wys.", mod: "He wasn't wise.", tag: "Negation", rule: "Double negative: ne before the verb, nat after it." },
        { en: "A clerk ther was of Oxenford also.", mod: "There was a student from Oxford too.", tag: "Vocabulary", rule: "A clerk was a student or scholar; Oxenford is Oxford." },
        { en: "Hir name was Alisoun.", mod: "Her name was Alison.", tag: "Vocabulary", rule: "hir means her (and also their)." },
        { en: "I yaf hem breed.", mod: "I gave them bread.", tag: "Vocabulary", rule: "yaf means gave; hem means them." },
        { en: "She was ycleped Emelye.", mod: "She was called Emily.", tag: "Conjugation", rule: "ycleped means called, named: y- marks the past participle." },
        { en: "And eek he was a good man.", mod: "And he was also a good man.", tag: "Vocabulary", rule: "eek means also." },
        { en: "Ye been welcome.", mod: "You're welcome (all of you).", tag: "Conjugation", rule: "ye been: the plural of to be with ye." }
      ],
      words: [
        { en: "speken", ipa: "ˈspeːkən", mod: "speak (with they)" },
        { en: "speketh", ipa: "ˈspeːkəθ", mod: "speaks" },
        { en: "seyde", ipa: "ˈsɛidə", mod: "said" },
        { en: "nat", ipa: "nat", mod: "not" },
        { en: "hem", ipa: "hɛm", mod: "them" },
        { en: "hir", ipa: "hir", mod: "her, their" },
        { en: "ycleped", ipa: "iˈkleːpəd", mod: "called, named" },
        { en: "eek", ipa: "eːk", mod: "also" }
      ],
      fills: [
        { before: "They", after: "of the knyght.", answer: "speken", options: ["speken", "speketh", "spekest", "speaks"], tag: "Wrong ending", rule: "With they, -en: speken." },
        { before: "He", after: "wel.", answer: "speketh", options: ["speketh", "speken", "spekest", "speakes"], tag: "Wrong ending", rule: "With he, -eth: speketh." },
        { before: "She was", after: "Emelye.", answer: "ycleped", options: ["ycleped", "gecleped", "clepeth", "clepen"], tag: "Conjugation", rule: "The past participle takes y-: ycleped. ge- is the Old English form." },
        { before: "I yaf", after: "breed.", answer: "hem", options: ["hem", "them", "heom", "they"], tag: "Vocabulary", rule: "Chaucer's London said hem for them. heom is Old English." }
      ],
      dialogues: [
        { who: "wulfric", line: "Speketh the clerk wel?", answer: "Yis, he speketh wel.", options: ["Yis, he speketh wel.", "Yeah, he talks well.", "Yis, he speken wel.", "Aye, he speaketh well, forsooth."], tag: "Wrong ending", rule: "He + -eth: speketh. -en goes with they. Forsooth is Renaissance." },
        { who: "wulfric", line: "What was hir name?", answer: "She was ycleped Emelye.", options: ["She was ycleped Emelye.", "She was called Emily, I believe.", "She was clepen Emelye.", "Her name be Emily, prithee."], tag: "Conjugation", rule: "ycleped: y- and -ed for the past participle. Prithee is Renaissance." }
      ],
      readings: [
        { src: "G. Chaucer, The Canterbury Tales, General Prologue (c. 1400), public domain", passage: "A Clerk ther was of Oxenford also,\nThat unto logyk hadde longe ygo.\nAs leene was his hors as is a rake,\nAnd he nas nat right fat, I undertake", q: "What had the clerk studied for a long time?", answer: "Logic", options: ["Logic", "Medicine", "Law", "Cooking"] }
      ],
      sayToday: "Ye been welcome."
    },
    {
      title: "On the road to Caunterbury",
      tips: [
        ["Pilgrims", "A <i>pilgrimage</i> was a journey to a holy place. Chaucer's pilgrims ride from London to Canterbury, to the shrine of the <i>hooly blisful martir</i>, Thomas Becket."],
        ["wende and goon", "<i>wende</i> means to go, to travel (we still say <i>wend your way</i>). <i>goon</i> is to go: <i>to goon on pilgrimages</i>."],
        ["Words from French", "<i>hostelrye</i> (inn), <i>compaignye</i> (company), <i>martir</i> (martyr): French gave English thousands of words after 1066."],
        ["myrie", "<i>myrie</i> is merry, cheerful. The innkeeper of the Tabard, the <i>hoost</i>, is the merriest of them all."],
        ["lat us", "<i>Lat us ryde!</i> means let's ride. <i>lat</i> is let."]
      ],
      sentences: [
        { en: "Thanne longen folk to goon on pilgrimages.", mod: "Then people long to go on pilgrimages.", tag: "Vocabulary", rule: "thanne means then; longen: plural -en; goon means to go." },
        { en: "We wende to Caunterbury.", mod: "We're travelling to Canterbury.", tag: "Vocabulary", rule: "wende means to go, to travel." },
        { en: "This is a good hostelrye.", mod: "This is a good inn.", tag: "Vocabulary", rule: "hostelrye means inn (from French)." },
        { en: "Oure compaignye is greet.", mod: "Our group is big.", tag: "Spelling", rule: "oure, compaignye, greet: Middle English spellings of our, company, great." },
        { en: "He rood upon a good hors.", mod: "He rode on a good horse.", tag: "Spelling", rule: "rood is rode; hors is horse." },
        { en: "Thou art my felawe.", mod: "You're my companion.", tag: "Vocabulary", rule: "felawe means companion, fellow." },
        { en: "Wher is the wey?", mod: "Where is the road?", tag: "Spelling", rule: "wher, wey: Middle English spellings of where and way." },
        { en: "We seken the hooly martir.", mod: "We're looking for the holy martyr.", tag: "Wrong ending", rule: "With we, -en: seken. hooly is holy." },
        { en: "The hoost is myrie.", mod: "The innkeeper is cheerful.", tag: "Vocabulary", rule: "hoost means innkeeper; myrie means merry." },
        { en: "Lat us ryde!", mod: "Let's ride!", tag: "Vocabulary", rule: "lat us means let us." }
      ],
      words: [
        { en: "pilgrimage", ipa: "ˈpilgrimaːdʒə", mod: "journey to a holy place" },
        { en: "wende", ipa: "ˈwɛndə", mod: "to go, to travel" },
        { en: "hostelrye", ipa: "ɔstəlˈriːə", mod: "inn" },
        { en: "compaignye", ipa: "kumpaiˈniːə", mod: "company, group" },
        { en: "hors", ipa: "hors", mod: "horse" },
        { en: "felawe", ipa: "ˈfɛlauə", mod: "companion" },
        { en: "hoost", ipa: "hɔːst", mod: "innkeeper" },
        { en: "myrie", ipa: "ˈmiriə", mod: "merry" }
      ],
      fills: [
        { before: "We", after: "to Caunterbury.", answer: "wende", options: ["wende", "goeth", "wendest", "gooth"], tag: "Wrong ending", rule: "With we, the plain plural: wende. gooth and goeth go with he." },
        { before: "This is a good", after: ".", answer: "hostelrye", options: ["hostelrye", "hotel", "motel", "innkeep"], tag: "Vocabulary", rule: "hostelrye means inn." },
        { before: "He rood upon a good", after: ".", answer: "hors", options: ["hors", "horse", "hross", "steedeth"], tag: "Spelling", rule: "Middle English spells it hors. hross is Old Norse." },
        { before: "Lat", after: "ryde!", answer: "us", options: ["us", "we", "oure", "hem"], tag: "Vocabulary", rule: "lat us: let us." }
      ],
      dialogues: [
        { who: "wulfric", line: "Whider wende ye?", answer: "We wende to Caunterbury.", options: ["We wende to Caunterbury.", "We're off to Canterbury.", "We gooth to Caunterbury.", "Thither we go, forsooth."], tag: "Wrong ending", rule: "With we, the plain plural: wende. gooth is for he; forsooth is Renaissance." },
        { who: "wulfric", line: "Is this a good hostelrye?", answer: "Yis, and the hoost is myrie.", options: ["Yis, and the hoost is myrie.", "Yep, the host is fun.", "Yis, and the hoost be merry, I dare say.", "Aye, and mine host is jolly."], tag: "Mixed register", rule: "hoost, myrie: stay in Middle English. I dare say is Victorian." }
      ],
      readings: [
        { src: "G. Chaucer, The Canterbury Tales, General Prologue (c. 1400), public domain", passage: "Thanne longen folk to goon on pilgrimages,\nAnd palmeres for to seken straunge strondes\n...\nAnd specially from every shires ende\nOf Engelond to Caunterbury they wende", q: "Where do the pilgrims of England travel?", answer: "To Canterbury", options: ["To Canterbury", "To London", "To Rome", "To the sea"] }
      ],
      sayToday: "Lat us ryde!"
    },
    {
      title: "Reading Chaucer",
      tips: [
        ["The first lines", "The Canterbury Tales open in spring: <i>Whan that Aprill with his shoures soote</i>, when April with its sweet showers. <i>soote</i> means sweet."],
        ["his for its", "Middle English had no <i>its</i>: things were <i>his</i> or <i>hir</i>. April and <i>his</i> showers."],
        ["gentil", "<i>gentil</i> meant noble, well-born, courteous. A <i>verray, parfit gentil knyght</i> is a true, perfect, noble knight."],
        ["wolde", "<i>wolde</i> is would. <i>Gladly wolde he lerne</i>: he would gladly learn."],
        ["Culture", "Geoffrey Chaucer (about 1343 to 1400) wrote in the English of London, not in French or Latin. That choice helped make London English the standard."]
      ],
      sentences: [
        { en: "Whan that Aprill with his shoures soote", mod: "When April with its sweet showers", tag: "Vocabulary", rule: "whan is when; soote means sweet; his means its." },
        { en: "The droghte of March hath perced to the roote", mod: "has pierced the dryness of March to the root", tag: "Spelling", rule: "droghte is drought; perced is pierced; roote is root." },
        { en: "And smale foweles maken melodye", mod: "And little birds make music", tag: "Vocabulary", rule: "smale foweles means little birds; maken: plural -en." },
        { en: "He was a verray, parfit gentil knyght.", mod: "He was a true, perfect, noble knight.", tag: "Vocabulary", rule: "verray means true; parfit means perfect; gentil means noble." },
        { en: "And gladly wolde he lerne and gladly teche.", mod: "And he would gladly learn and gladly teach.", tag: "Spelling", rule: "wolde is would; lerne, teche: learn, teach." },
        { en: "Ful wel she song the service dyvyne.", mod: "She sang the holy service very well.", tag: "Vocabulary", rule: "ful wel means very well; song is sang; dyvyne is divine." },
        { en: "A good man was ther of religioun.", mod: "There was a good man of the Church.", tag: "Spelling", rule: "religioun: ou for the oo sound." },
        { en: "He loved chivalrie, trouthe and honour.", mod: "He loved knighthood, loyalty and honour.", tag: "Vocabulary", rule: "chivalrie is knighthood; trouthe is loyalty, truth." },
        { en: "Of studie took he moost cure and moost heede.", mod: "He cared most about study and gave it most attention.", tag: "Vocabulary", rule: "cure means care; heede means attention." },
        { en: "So priketh hem nature in hir corages", mod: "So nature spurs them on in their hearts", tag: "Wrong ending", rule: "priketh: -eth with nature (it); hem is them, hir is their; corages means hearts." }
      ],
      words: [
        { en: "soote", ipa: "ˈsoːtə", mod: "sweet" },
        { en: "foweles", ipa: "ˈfuːləs", mod: "birds" },
        { en: "verray", ipa: "ˈvɛrai", mod: "true" },
        { en: "parfit", ipa: "ˈparfit", mod: "perfect" },
        { en: "gentil", ipa: "dʒɛnˈtiːl", mod: "noble" },
        { en: "wolde", ipa: "ˈwoldə", mod: "would" },
        { en: "trouthe", ipa: "ˈtruːθə", mod: "loyalty, truth" },
        { en: "corage", ipa: "kuˈraːdʒə", mod: "heart, spirit" }
      ],
      fills: [
        { before: "Whan that Aprill with his shoures", after: "", answer: "soote", options: ["soote", "sweet", "sugary", "soothe"], tag: "Vocabulary", rule: "soote means sweet." },
        { before: "And smale", after: "maken melodye", answer: "foweles", options: ["foweles", "birds", "fowlen", "fugelas"], tag: "Vocabulary", rule: "foweles means birds. fugelas is Old English." },
        { before: "He was a verray,", after: "gentil knyght.", answer: "parfit", options: ["parfit", "perfect", "parfait", "perfekt"], tag: "Spelling", rule: "Chaucer spells it parfit. parfait is French." },
        { before: "And gladly wolde he lerne and gladly", after: ".", answer: "teche", options: ["teche", "teach", "techeth", "taught"], tag: "Spelling", rule: "After wolde comes the plain verb: teche." }
      ],
      dialogues: [
        { who: "wulfric", line: "Who was the knyght?", answer: "He was a verray, parfit gentil knyght.", options: ["He was a verray, parfit gentil knyght.", "He was a really perfect gentle knight.", "He was a verray parfit knight, forsooth.", "He was a most splendid gentleman."], tag: "Mixed register", rule: "Keep Chaucer's spelling: verray, parfit, gentil, knyght." },
        { who: "wulfric", line: "What dide the clerk?", answer: "Gladly wolde he lerne and gladly teche.", options: ["Gladly wolde he lerne and gladly teche.", "He liked learning and teaching.", "Gladly wouldst he learneth.", "He was most fond of study, I dare say."], tag: "Mixed register", rule: "wolde + plain verb. Wouldst and -eth after wolde are wrong; I dare say is Victorian." }
      ],
      readings: [
        { src: "G. Chaucer, The Canterbury Tales, General Prologue (c. 1400), public domain", passage: "Whan that Aprill with his shoures soote\nThe droghte of March hath perced to the roote,\nAnd bathed every veyne in swich licour\nOf which vertu engendred is the flour", q: "What season do these lines describe?", answer: "Spring", options: ["Spring", "Winter", "Autumn", "A summer night"] }
      ],
      sayToday: "Lat us ryde!"
    }
  ];
  med.forEach(p => { p.track = "med"; M.parts.push(p); });
})(window.METHUSELAH);

// Old English track, section 1: West Saxon English of about the year 1000. Parts are appended with track "old".
// Quotes: Beowulf, the West Saxon Lord's Prayer, Ælfric's Colloquy and Cædmon's Hymn, all public domain.
(function (M) {
  M.tracks.push({ id: "old", name: "Old English", period: "c. 450 to 1150", guide: "wulfric", lang: "Old English", ask: "How would an Anglo-Saxon say:", noSpeak: true, letters: ["æ", "þ", "ð"],
    section: { n: 1, title: "Hwæt! In the mead hall", goal: "Greet, describe and read simple Old English, the language of Beowulf." } });
  const old = [
    {
      title: "Hwæt! Letters and greetings",
      tips: [
        ["Three new letters", "<i>æ</i> (ash) is the vowel of <i>cat</i>. <i>þ</i> (thorn) and <i>ð</i> (eth) both mean <i>th</i>, and scribes used them freely. Can't type them? Write <i>ae</i> and <i>th</i>, or tap the letter buttons."],
        ["sc and c", "<i>sc</i> sounds like <i>sh</i>: <i>scip</i> is ship. Before <i>i</i> and <i>e</i>, <i>c</i> often sounds like <i>ch</i>: <i>cild</i> is child."],
        ["Every letter counts", "There are no silent letters: <i>hlaf</i> starts with a breathy <i>h</i>, and a final <i>-e</i> is spoken too."],
        ["Wes þu hal", "The greeting <i>Wes þu hal</i> means <i>be well</i>, literally <i>be thou whole</i>. To a group: <i>Wesað hale</i>. Our word <i>hail</i> comes from it."],
        ["Hwæt!", "Old English is the language of the Anglo-Saxons, from about 450 to 1150. <i>Beowulf</i> opens with <i>Hwæt!</i>, a call for attention: <i>Listen!</i>"]
      ],
      sentences: [
        { en: "Wes þu hal!", mod: "Hello!", tag: "Greeting formula", rule: "Wes þu hal: be well, said to one person." },
        { en: "Wesað hale!", mod: "Hello, everyone!", tag: "Greeting formula", rule: "Wesað hale: the same greeting, said to a group." },
        { en: "Ic eom Ælfred.", mod: "I'm Alfred.", tag: "Conjugation", rule: "ic eom: I am." },
        { en: "Hu hatest þu?", mod: "What's your name?", tag: "Vocabulary", rule: "hatan: to be called. Hu hatest þu? How are you called?" },
        { en: "Ic hatte Eadgyð.", mod: "My name is Edith.", tag: "Vocabulary", rule: "ic hatte: I am called." },
        { en: "Hwæt is þin nama?", mod: "What's your name?", tag: "Vocabulary", rule: "þin nama: your name." },
        { en: "Min nama is Wulfstan.", mod: "My name is Wulfstan.", tag: "Vocabulary", rule: "min nama: my name." },
        { en: "Þis is min hus.", mod: "This is my house.", tag: "Spelling", rule: "hus is house; þ is th." },
        { en: "Hwær eart þu?", mod: "Where are you?", tag: "Conjugation", rule: "þu eart: you are, to one person. hwær is where." },
        { en: "Ic eom her.", mod: "I'm here.", tag: "Spelling", rule: "her is here." }
      ],
      words: [
        { en: "hwæt", ipa: "hwæt", mod: "what; listen!" },
        { en: "hal", ipa: "hɑːl", mod: "healthy, whole" },
        { en: "nama", ipa: "ˈnɑmɑ", mod: "name" },
        { en: "hus", ipa: "huːs", mod: "house" },
        { en: "ic", ipa: "itʃ", mod: "I" },
        { en: "þu", ipa: "θuː", mod: "you (one person)" },
        { en: "hwær", ipa: "hwæːr", mod: "where" },
        { en: "min", ipa: "miːn", mod: "my" }
      ],
      fills: [
        { before: "", after: "þu hal!", answer: "Wes", options: ["Wes", "Eom", "Is", "Hwæt"], tag: "Greeting formula", rule: "Wes þu hal: be well." },
        { before: "Ic", after: "Ælfred.", answer: "eom", options: ["eom", "eart", "is", "sindon"], tag: "Conjugation", rule: "With ic, the verb to be is eom." },
        { before: "Þis is", after: "hus.", answer: "min", options: ["min", "ic", "þu", "me"], tag: "Vocabulary", rule: "min: my." },
        { before: "Hwæt is þin", after: "?", answer: "nama", options: ["nama", "name", "nom", "hus"], tag: "Spelling", rule: "Old English nama; name is the modern spelling." }
      ],
      dialogues: [
        { who: "wulfric", line: "Wes þu hal! Hu hatest þu?", answer: "Ic hatte Eadgyð.", options: ["Ic hatte Eadgyð.", "Hi, I'm Edith.", "Men clepen me Edith.", "Pray, call me Edith."], tag: "Mixed register", rule: "Old English: ic hatte. Men clepen is Middle English; pray is Victorian." },
        { who: "wulfric", line: "Hwær eart þu?", answer: "Ic eom her.", options: ["Ic eom her.", "I'm over here.", "Ich am heer.", "Here I be, forsooth."], tag: "Mixed register", rule: "ic eom her. Ich am is Middle English; forsooth is Renaissance." }
      ],
      readings: [
        { src: "Beowulf, lines 1 to 3 (c. 1000), public domain", passage: "Hwæt! We Gardena in geardagum,\nþeodcyninga þrym gefrunon,\nhu ða æþelingas ellen fremedon.", q: "Whose glory have \u201cwe\u201d heard of?", answer: "The kings of the Spear-Danes", options: ["The kings of the Spear-Danes", "The Roman emperors", "The Norman lords", "The monks of Canterbury"] }
      ],
      sayToday: "Wes þu hal!"
    },
    {
      title: "Ic eom, þu eart",
      tips: [
        ["To be", "<i>ic eom</i> (I am), <i>þu eart</i> (you are), <i>he, heo, hit is</i> (he, she, it is), <i>we, ge, hie sindon</i> (we, you, they are)."],
        ["Pronouns", "<i>heo</i> is she and <i>hie</i> is they. <i>ge</i> is you for more than one person, like <i>ye</i> in later English."],
        ["ne before the verb", "To say no, put <i>ne</i> before the verb: <i>ic ne eom</i>, I am not. Some verbs fuse with it: <i>ne is</i> becomes <i>nis</i>, <i>ne wat</i> becomes <i>nat</i> (I don't know)."],
        ["Yes and no", "<i>gea</i> or <i>gise</i> is yes; <i>na</i> or <i>nese</i> is no. <i>Gise</i> is where <i>yes</i> comes from."],
        ["freond", "<i>freond</i> is friend, and it can stay the same in the plural: <i>we sindon freond</i>, we are friends."]
      ],
      sentences: [
        { en: "Heo is min sweostor.", mod: "She's my sister.", tag: "Vocabulary", rule: "heo is she; sweostor is sister." },
        { en: "He is god cyning.", mod: "He's a good king.", tag: "Vocabulary", rule: "god is good; cyning is king. No word for a." },
        { en: "We sindon freond.", mod: "We're friends.", tag: "Conjugation", rule: "we sindon: we are." },
        { en: "Ge sindon wise.", mod: "You're wise (all of you).", tag: "Conjugation", rule: "ge sindon: you are, to a group. wise: the plural ending -e." },
        { en: "Hie sindon on þæm huse.", mod: "They're in the house.", tag: "Conjugation", rule: "hie sindon: they are. on þæm huse: in the house." },
        { en: "Þu eart min freond.", mod: "You're my friend.", tag: "Conjugation", rule: "þu eart: you are, to one person." },
        { en: "Hit is ceald.", mod: "It's cold.", tag: "Spelling", rule: "ceald is cold." },
        { en: "Ic ne eom cyning.", mod: "I'm not a king.", tag: "Negation", rule: "ne before the verb: ic ne eom." },
        { en: "Hit nis god.", mod: "It isn't good.", tag: "Negation", rule: "nis is ne is fused: is not." },
        { en: "Ic nat.", mod: "I don't know.", tag: "Negation", rule: "nat is ne wat fused: don't know." }
      ],
      words: [
        { en: "heo", ipa: "heːo", mod: "she" },
        { en: "hie", ipa: "hiːe", mod: "they" },
        { en: "ge", ipa: "jeː", mod: "you (all of you)" },
        { en: "eart", ipa: "æɑrt", mod: "are (with þu)" },
        { en: "sindon", ipa: "ˈsindon", mod: "are (plural)" },
        { en: "nis", ipa: "nis", mod: "is not" },
        { en: "nat", ipa: "nɑːt", mod: "don't know" },
        { en: "freond", ipa: "freːond", mod: "friend" }
      ],
      fills: [
        { before: "Þu", after: "min freond.", answer: "eart", options: ["eart", "eom", "is", "sindon"], tag: "Conjugation", rule: "With þu, the verb to be is eart." },
        { before: "We", after: "freond.", answer: "sindon", options: ["sindon", "eom", "eart", "is"], tag: "Conjugation", rule: "With we, ge and hie: sindon." },
        { before: "", after: "is min sweostor.", answer: "Heo", options: ["Heo", "Ge", "Hie", "Ic"], tag: "Vocabulary", rule: "heo: she. With is, the subject is one person." },
        { before: "Hie", after: "on þæm huse.", answer: "sindon", options: ["sindon", "is", "eart", "eom"], tag: "Conjugation", rule: "hie (they) takes sindon." }
      ],
      dialogues: [
        { who: "wulfric", line: "Eart þu cyning?", answer: "Nese, ic ne eom cyning.", options: ["Nese, ic ne eom cyning.", "Nah, I'm not a king.", "Nay, I am no king, forsooth.", "Nay, ich am nat kyng."], tag: "Mixed register", rule: "Old English: nese, ic ne eom. Ich am nat is Middle English." },
        { who: "wulfric", line: "Hwa is heo?", answer: "Heo is min sweostor.", options: ["Heo is min sweostor.", "She's my sister.", "She be my sister, prithee.", "She is my suster, ywis."], tag: "Mixed register", rule: "heo, sweostor: stay in Old English. Prithee is Renaissance." }
      ],
      readings: [
        { src: "The Lord's Prayer, West Saxon (c. 1000), public domain", passage: "Fæder ure þu þe eart on heofonum,\nsi þin nama gehalgod.\nTobecume þin rice,\ngewurþe ðin willa, on eorðan swa swa on heofonum.", q: "Where is the Father, in the first line?", answer: "In heaven", options: ["In heaven", "In the hall", "On the sea", "In Rome"] }
      ],
      sayToday: "Hit is ceald."
    },
    {
      title: "Se cyning and seo cwen",
      tips: [
        ["Three genders", "Every noun is masculine, feminine or neuter, and <i>the</i> changes with it: <i>se cyning</i> (the king), <i>seo cwen</i> (the queen), <i>þæt hus</i> (the house)."],
        ["Plural þa", "In the plural, <i>the</i> is <i>þa</i> for all genders: <i>þa cyningas</i>, the kings."],
        ["The -as plural", "Many masculine nouns add <i>-as</i>: <i>cyning, cyningas</i>; <i>stan, stanas</i>. This ending became our plural <i>-s</i>."],
        ["Words that lived on", "<i>hus, mann, wif, cild, scip, fisc, hlaf</i>: house, man, wife (woman), child, ship, fish, loaf. <i>mann</i> meant any person, man or woman."],
        ["hæbbe, hæfst, hæfð", "To have: <i>ic hæbbe</i>, <i>þu hæfst</i>, <i>he hæfð</i>. The <i>-ð</i> ending is the ancestor of <i>hath</i>."]
      ],
      sentences: [
        { en: "Se cyning is wis.", mod: "The king is wise.", tag: "Gender", rule: "cyning is masculine: se cyning." },
        { en: "Seo cwen is god.", mod: "The queen is good.", tag: "Gender", rule: "cwen is feminine: seo cwen." },
        { en: "Þæt hus is micel.", mod: "The house is big.", tag: "Gender", rule: "hus is neuter: þæt hus. micel means big." },
        { en: "Se mann hæfð hlaf.", mod: "The man has bread.", tag: "Conjugation", rule: "he hæfð: he has. hlaf is bread, a loaf." },
        { en: "Þæt wif hæfð fisc.", mod: "The woman has a fish.", tag: "Gender", rule: "wif (woman) is neuter: þæt wif." },
        { en: "Þæt cild is lytel.", mod: "The child is small.", tag: "Gender", rule: "cild is neuter: þæt cild. lytel is little." },
        { en: "Þa cyningas sindon rice.", mod: "The kings are powerful.", tag: "Conjugation", rule: "Plural: þa cyningas sindon. rice means powerful." },
        { en: "Ic hæbbe scip.", mod: "I have a ship.", tag: "Conjugation", rule: "ic hæbbe: I have. scip: sc sounds like sh." },
        { en: "Ic ete hlaf.", mod: "I'm eating bread.", tag: "Conjugation", rule: "ic ete: I eat." },
        { en: "Se hund is god.", mod: "The dog is good.", tag: "Vocabulary", rule: "hund is dog (our hound)." }
      ],
      words: [
        { en: "cyning", ipa: "ˈkyning", mod: "king" },
        { en: "cwen", ipa: "kweːn", mod: "queen" },
        { en: "mann", ipa: "mɑnn", mod: "person, man" },
        { en: "wif", ipa: "wiːf", mod: "woman" },
        { en: "cild", ipa: "tʃild", mod: "child" },
        { en: "hlaf", ipa: "hlɑːf", mod: "bread, loaf" },
        { en: "scip", ipa: "ʃip", mod: "ship" },
        { en: "fisc", ipa: "fiʃ", mod: "fish" }
      ],
      fills: [
        { before: "", after: "cyning is wis.", answer: "Se", options: ["Se", "Seo", "Þæt", "Þa"], tag: "Gender", rule: "cyning is masculine: se." },
        { before: "", after: "cwen is god.", answer: "Seo", options: ["Seo", "Se", "Þæt", "Þa"], tag: "Gender", rule: "cwen is feminine: seo." },
        { before: "Þa", after: "sindon rice.", answer: "cyningas", options: ["cyningas", "cyning", "kings", "kynges"], tag: "Conjugation", rule: "Plural with þa and sindon: cyningas." },
        { before: "Ic", after: "hlaf.", answer: "ete", options: ["ete", "eteð", "etað", "eats"], tag: "Conjugation", rule: "With ic: ete. -eð goes with he; -að with the plural." }
      ],
      dialogues: [
        { who: "wulfric", line: "Hwæt hæfst þu?", answer: "Ic hæbbe hlaf.", options: ["Ic hæbbe hlaf.", "I've got bread.", "Ich have breed.", "I have bread, forsooth."], tag: "Mixed register", rule: "Old English: ic hæbbe hlaf. Ich have breed is Middle English." },
        { who: "wulfric", line: "Hwa is se mann?", answer: "He is se cyning.", options: ["He is se cyning.", "That's the king.", "He is the kyng, ywis.", "He is the king, I dare say."], tag: "Mixed register", rule: "se cyning: the king, in Old English. Kyng is Middle English." }
      ],
      readings: [
        { src: "Ælfric's Colloquy (c. 1000), Old English gloss, public domain", passage: "Hwæt sægest þu, yrþlingc? Hu begæst þu weorc þin?\nEala, leof hlaford, þearle ic deorfe.", q: "Who is asked about his work?", answer: "A ploughman", options: ["A ploughman", "A king", "A fisherman's wife", "A monk"] }
      ],
      sayToday: "Ic ete hlaf."
    },
    {
      title: "Beowulf and the scop",
      tips: [
        ["Kennings", "Poets made riddling compounds called kennings: <i>hronrad</i> (whale-road) is the sea, <i>banhus</i> (bone-house) is the body."],
        ["The scop", "A <i>scop</i> was a poet who sang in the mead hall (<i>heall</i>), often to a harp. Poems were heard long before they were written down."],
        ["Alliteration", "Old English verse rhymes at the start of words, not the end: <i>Nu sculon herigean heofonrices weard</i>. Listen for the repeated <i>h</i>."],
        ["Past tense", "<i>wæs</i> (was), <i>com</i> (came), <i>for</i> (went, travelled), <i>sungon</i> (they sang). Many strong verbs change their vowel, as <i>sing, sang</i> still do."],
        ["Cædmon", "Cædmon was a cowherd at Whitby who, the story goes, learned to sing in a dream. His hymn (about 670) is the oldest English poem whose poet we can name."]
      ],
      sentences: [
        { en: "Hwæt! We Gardena in geardagum", mod: "Listen! We have heard of the Spear-Danes in days of old", tag: "Vocabulary", rule: "geardagum: in days of old (year-days)." },
        { en: "Nu sculon herigean heofonrices weard", mod: "Now we must praise the guardian of heaven's kingdom", tag: "Vocabulary", rule: "nu is now; herigean is to praise; weard is guardian." },
        { en: "Þæt wæs god cyning!", mod: "That was a good king!", tag: "Conjugation", rule: "wæs: was. A line from Beowulf." },
        { en: "Seo hronrad is wid.", mod: "The sea is wide.", tag: "Vocabulary", rule: "hronrad, whale-road: a kenning for the sea." },
        { en: "Beowulf wæs strang.", mod: "Beowulf was strong.", tag: "Conjugation", rule: "wæs: was; strang: strong." },
        { en: "He for ofer hronrade.", mod: "He travelled over the sea.", tag: "Conjugation", rule: "for: went, travelled (past of faran)." },
        { en: "Grendel com of þæm more.", mod: "Grendel came from the moor.", tag: "Conjugation", rule: "com: came. of þæm more: from the moor." },
        { en: "Þæt banhus is werig.", mod: "The body is tired.", tag: "Vocabulary", rule: "banhus, bone-house: a kenning for the body. werig is weary." },
        { en: "Hie sungon on healle.", mod: "They sang in the hall.", tag: "Conjugation", rule: "sungon: they sang. on healle: in the hall." },
        { en: "Se scop singð.", mod: "The poet sings.", tag: "Conjugation", rule: "he singð: he sings. scop: poet." }
      ],
      words: [
        { en: "hronrad", ipa: "ˈhronrɑːd", mod: "sea (whale-road)" },
        { en: "banhus", ipa: "ˈbɑːnhuːs", mod: "body (bone-house)" },
        { en: "scop", ipa: "ʃop", mod: "poet" },
        { en: "heall", ipa: "hæɑll", mod: "hall" },
        { en: "weard", ipa: "wæɑrd", mod: "guardian" },
        { en: "strang", ipa: "strɑng", mod: "strong" },
        { en: "werig", ipa: "ˈweːrij", mod: "tired, weary" },
        { en: "com", ipa: "koːm", mod: "came" }
      ],
      fills: [
        { before: "Þæt wæs god", after: "!", answer: "cyning", options: ["cyning", "kyng", "king", "cyningas"], tag: "Spelling", rule: "Old English cyning. Kyng is Middle English." },
        { before: "Grendel", after: "of þæm more.", answer: "com", options: ["com", "came", "cam", "comen"], tag: "Conjugation", rule: "com: came. Comen is Middle English." },
        { before: "Se", after: "singð.", answer: "scop", options: ["scop", "scip", "poet", "scopas"], tag: "Vocabulary", rule: "scop: poet. scip is ship." },
        { before: "Hie sungon on", after: ".", answer: "healle", options: ["healle", "hall", "halle", "hallen"], tag: "Spelling", rule: "on healle: in the hall, with the ending -e after on." }
      ],
      dialogues: [
        { who: "wulfric", line: "Hwa wæs Beowulf?", answer: "Beowulf wæs strang.", options: ["Beowulf wæs strang.", "Beowulf was strong.", "Beowulf was strong, forsooth.", "Beowulf was a stalwart fellow."], tag: "Mixed register", rule: "Stay in Old English: wæs strang." },
        { who: "wulfric", line: "Hwæt deð se scop?", answer: "Se scop singð.", options: ["Se scop singð.", "The poet sings.", "The poete syngeth.", "The bard doth sing."], tag: "Mixed register", rule: "Old English: se scop singð. Syngeth is Middle English; doth is Renaissance." }
      ],
      readings: [
        { src: "Cædmon's Hymn, West Saxon version (c. 700), public domain", passage: "Nu sculon herigean heofonrices weard,\nmeotodes meahte and his modgeþanc,\nweorc wuldorfæder.", q: "Whom does the hymn praise?", answer: "The guardian of heaven", options: ["The guardian of heaven", "A king of the Danes", "The poet's lord", "A great ship"] }
      ],
      sayToday: "Þæt wæs god cyning!"
    }
  ];
  old.forEach(p => { p.track = "old"; M.parts.push(p); });
})(window.METHUSELAH);

// Victorian track, section 2. Parts are appended with track "vic" and sec 2; part indices stay global, so old progress keeps its keys.
// All sentences, letters and notices are original, written in the style of the period.
(function (M) {
  M.tracks.forEach(T => T.sections = T.sections || [T.section]);
  M.parts.forEach(p => p.sec = p.sec || 1);
  const vic = M.tracks.find(T => T.id === "vic");
  vic.sections.push({ n: 2, title: "Society and the town", goal: "Pay calls, write letters, dine, go about London and speak of the heart as a Victorian would." });
  const D = (line, answer, wrong, rule) => ({ who: "ophelia", line, answer, options: [answer, ...wrong], tag: "Modern register", rule });
  const parts = [
    {
      title: "Calls and correspondence",
      tips: [
        ["Paying a call", "A <i>call</i> was a short formal visit, made in the afternoon and lasting about a quarter of an hour. <i>I shall call upon you on Thursday</i> means I will visit you."],
        ["At home", "<i>Mrs. Hale is not at home</i> did not always mean she was out. It meant she was not receiving visitors that day, and nobody took offence."],
        ["Calling cards", "Visitors gave their card to the servant at the door. A card with one corner folded down showed you had called in person."],
        ["Closing a letter", "<i>Yours faithfully</i> ends a letter that begins <i>Dear Sir</i>. <i>Yours sincerely</i> ends one to someone you name: <i>Dear Mr. Hale</i>."],
        ["I shall", "With <i>I</i> and <i>we</i>, polite Victorian English uses <i>shall</i> for the plain future: <i>I shall write tomorrow.</i>"]
      ],
      sentences: [
        { en: "I shall call upon you tomorrow afternoon.", mod: "I'll come by tomorrow afternoon.", tag: "Vocabulary", rule: "To call upon someone means to visit them." },
        { en: "Is Mrs. Hale at home?", mod: "Is Mrs. Hale in?", tag: "Vocabulary", rule: "At home means ready to receive visitors." },
        { en: "I regret that my mistress is not at home.", mod: "Sorry, she's not available.", tag: "Modern register", rule: "Not at home is the polite way to say someone cannot receive you." },
        { en: "Pray, leave your card with the maid.", mod: "Just leave your details with her.", tag: "Politeness formula", rule: "Pray + verb is a polite request." },
        { en: "I received your letter this morning.", mod: "Got your message this morning.", tag: "Modern register", rule: "Say received, not got, and letter, not message." },
        { en: "I beg your pardon for not writing sooner.", mod: "Sorry I didn't text back sooner.", tag: "Politeness formula", rule: "I beg your pardon is a formal apology." },
        { en: "Kindly reply at your earliest convenience.", mod: "Get back to me as soon as you can.", tag: "Modern register", rule: "At your earliest convenience means as soon as you can." },
        { en: "I remain, sir, your humble servant.", mod: "Cheers, talk soon.", tag: "Greeting formula", rule: "I remain, your humble servant closes a very formal letter." },
        { en: "We shall be glad to receive you on Thursday.", mod: "Come over on Thursday, we'd love that.", tag: "Conjugation", rule: "We shall expresses the future politely." },
        { en: "The post has not yet arrived.", mod: "The mail hasn't come yet.", tag: "Vocabulary", rule: "In Britain the mail is the post. No contraction: has not." }
      ],
      words: [
        { en: "to call upon", ipa: "kɔːl əˈpɒn", mod: "to visit" },
        { en: "correspondence", ipa: "ˌkɒrɪˈspɒndəns", mod: "letters" },
        { en: "the post", ipa: "pəʊst", mod: "the mail" },
        { en: "convenience", ipa: "kənˈviːniəns", mod: "a suitable time" },
        { en: "a missive", ipa: "ˈmɪsɪv", mod: "a letter" },
        { en: "forthwith", ipa: "ˌfɔːθˈwɪθ", mod: "right away" },
        { en: "hitherto", ipa: "ˌhɪðəˈtuː", mod: "until now" },
        { en: "to enclose", ipa: "ɪnˈkləʊz", mod: "to attach" }
      ],
      fills: [
        { before: "I shall call", after: "you tomorrow afternoon.", answer: "upon", options: ["upon", "at", "by", "over"], tag: "Vocabulary", rule: "The phrase is to call upon someone." },
        { before: "Kindly reply at your earliest", after: ".", answer: "convenience", options: ["convenience", "comfort", "hurry", "ease"], tag: "Vocabulary", rule: "At your earliest convenience means as soon as you can." },
        { before: "I remain, sir, your humble", after: ".", answer: "servant", options: ["servant", "buddy", "mate", "fan"], tag: "Greeting formula", rule: "A formal letter closes with your humble servant." },
        { before: "Is Mrs. Hale at", after: "?", answer: "home", options: ["home", "house", "inside", "online"], tag: "Vocabulary", rule: "At home means receiving visitors." }
      ],
      dialogues: [
        D("I shall be at home on Thursday afternoon.", "Then I shall call upon you on Thursday.", ["Cool, I'll swing by.", "K, see ya.", "Text me the address."], "Answer an invitation with I shall call upon you."),
        D("Did you receive my letter?", "I did, and I beg your pardon for not replying sooner.", ["Yeah, sorry, was busy.", "Nope, lol.", "Which one?"], "Apologise for a late reply with I beg your pardon.")
      ],
      readings: [
        { src: "Original note, in the style of the 1890s", passage: "Mrs. Fenwick presents her compliments to Miss Hale, and begs to inform her that she will be at home on Thursday, from three until five o'clock.\nAn early reply would much oblige.", q: "What is Mrs. Fenwick telling Miss Hale?", answer: "When she can receive visitors", options: ["When she can receive visitors", "That she is leaving town", "That she has lost a card", "Why she did not write"] }
      ],
      sayToday: "I shall call upon you tomorrow afternoon."
    },
    {
      title: "At table and at tea",
      tips: [
        ["Luncheon, dinner, supper", "<i>Luncheon</i> was the midday meal and <i>dinner</i> the grand evening one. <i>Supper</i> was a light meal late at night."],
        ["Would you care for...?", "<i>Would you care for some tea?</i> is the polite offer. Accept with <i>I should like that very much</i>; decline with <i>Thank you, no.</i>"],
        ["I should like", "<i>I should like</i> is the Victorian <i>I'd like</i>. With <i>I</i> and <i>we</i>, careful speakers chose <i>should</i>."],
        ["Afternoon tea", "Afternoon tea became fashionable in the 1840s. It came at about four o'clock, with thin bread and butter and cake."],
        ["Etiquette", "Praise the dinner, never mention its price. Speaking of money at table was thought ill-bred."]
      ],
      sentences: [
        { en: "Would you care for a cup of tea?", mod: "Want some tea?", tag: "Politeness formula", rule: "Would you care for + noun is a polite offer." },
        { en: "I should like that very much.", mod: "I'd love that.", tag: "Conjugation", rule: "I should like replaces I'd like." },
        { en: "Dinner is served.", mod: "Food's ready!", tag: "Vocabulary", rule: "The formal announcement that dinner is on the table." },
        { en: "Would you pass me the butter, if you please?", mod: "Pass the butter, please.", tag: "Politeness formula", rule: "If you please is a polite please at the end of a request." },
        { en: "Thank you, no; I have dined very well.", mod: "No thanks, I'm full.", tag: "Modern register", rule: "Decline politely with Thank you, no." },
        { en: "The soup is excellent this evening.", mod: "The soup is really good tonight.", tag: "Vocabulary", rule: "Praise a dish with excellent; this evening is the polite tonight." },
        { en: "Shall I pour?", mod: "Should I pour the tea?", tag: "Conjugation", rule: "Shall I...? offers to do something." },
        { en: "We take luncheon at one o'clock.", mod: "We have lunch at one.", tag: "Vocabulary", rule: "Luncheon is the midday meal, and one takes a meal." },
        { en: "Pray, help yourself to more cake.", mod: "Have some more cake.", tag: "Politeness formula", rule: "Help yourself to means take as much as you like." },
        { en: "It was a most agreeable dinner.", mod: "Dinner was really nice.", tag: "Vocabulary", rule: "Agreeable means pleasant." }
      ],
      words: [
        { en: "luncheon", ipa: "ˈlʌntʃən", mod: "lunch" },
        { en: "to dine", ipa: "daɪn", mod: "to have dinner" },
        { en: "a decanter", ipa: "dɪˈkæntə", mod: "a glass wine bottle" },
        { en: "agreeable", ipa: "əˈɡriːəbl", mod: "pleasant" },
        { en: "a repast", ipa: "rɪˈpɑːst", mod: "a meal" },
        { en: "victuals", ipa: "ˈvɪtlz", mod: "food" },
        { en: "a sideboard", ipa: "ˈsaɪdbɔːd", mod: "a dining-room cabinet" },
        { en: "to partake", ipa: "pɑːˈteɪk", mod: "to eat or drink some" }
      ],
      fills: [
        { before: "Would you", after: "for a cup of tea?", answer: "care", options: ["care", "want", "need", "fancy to"], tag: "Politeness formula", rule: "The polite offer is Would you care for...?" },
        { before: "I", after: "like that very much.", answer: "should", options: ["should", "gonna", "wanna", "shall to"], tag: "Conjugation", rule: "I should like is the Victorian I'd like." },
        { before: "We take", after: "at one o'clock.", answer: "luncheon", options: ["luncheon", "brunch", "snacks", "lunchtime"], tag: "Vocabulary", rule: "Luncheon is the midday meal." },
        { before: "Pray, help", after: "to more cake.", answer: "yourself", options: ["yourself", "you", "thee", "yours"], tag: "Vocabulary", rule: "The phrase is help yourself to." }
      ],
      dialogues: [
        D("Would you care for a cup of tea?", "I should like that very much, thank you.", ["Yeah, sure, whatever.", "Nah.", "Got any coffee?"], "Accept with I should like that very much."),
        D("Will you take a second helping of the pudding?", "Thank you, no; I have dined very well.", ["Nope, stuffed!", "Ugh, too much food.", "Just give me the whole thing."], "Decline with Thank you, no.")
      ],
      readings: [
        { src: "Original diary entry, in the style of the 1870s", passage: "Wednesday. Dined with the Fenwicks. The soup was excellent and the mutton very tender, though Mr. Fenwick would talk of railway shares all through the fish, which Mama declared most ill-bred. We took tea in the drawing-room at ten.", q: "What did Mama dislike?", answer: "Talking about money at table", options: ["Talking about money at table", "The mutton", "Taking tea late", "The fish"] }
      ],
      sayToday: "I should like that very much."
    },
    {
      title: "About town",
      tips: [
        ["Hansom cabs", "The <i>hansom</i> was the two-wheeled cab of Victorian London, and its driver was the <i>cabman</i>. <i>Call me a cab</i> meant fetch one."],
        ["Omnibus and railway", "The <i>omnibus</i> was a horse-drawn bus. Longer journeys went by <i>railway</i>, with tickets from the <i>booking office</i>."],
        ["Shops", "A <i>chemist</i> sold medicines, a <i>draper</i> sold cloth and a <i>haberdasher</i> sold ribbons and buttons."],
        ["Weather", "A <i>pea-souper</i> was London's thick yellow fog. <i>Inclement weather</i> is cold, wet or stormy weather."],
        ["Asking the way", "<i>Pray, could you direct me to...?</i> is how a lost Victorian asked for directions."]
      ],
      sentences: [
        { en: "Pray, could you direct me to the railway station?", mod: "How do I get to the train station?", tag: "Politeness formula", rule: "To direct someone means to show them the way." },
        { en: "Cabman, take me to Baker Street.", mod: "Driver, Baker Street please.", tag: "Vocabulary", rule: "The cab driver was the cabman." },
        { en: "Shall we take an omnibus?", mod: "Should we catch a bus?", tag: "Vocabulary", rule: "The omnibus was the horse-drawn bus." },
        { en: "The fog is uncommonly thick today.", mod: "The fog's really bad today.", tag: "Vocabulary", rule: "Uncommonly means unusually." },
        { en: "I must go to the chemist for my mother.", mod: "I've got to go to the pharmacy for my mum.", tag: "Vocabulary", rule: "A chemist sells medicines." },
        { en: "The weather is most inclement.", mod: "The weather is awful.", tag: "Vocabulary", rule: "Inclement weather is cold, wet or stormy." },
        { en: "The train departs at a quarter past nine.", mod: "The train leaves at nine fifteen.", tag: "Modern register", rule: "Say departs, and give the time in words." },
        { en: "I have business in the City.", mod: "I've got work stuff downtown.", tag: "Vocabulary", rule: "The City is London's business district." },
        { en: "Do mind the puddles, my dear.", mod: "Watch out for the puddles!", tag: "Politeness formula", rule: "Do + verb makes a warning gentler." },
        { en: "We are bound for Brighton.", mod: "We're heading to Brighton.", tag: "Vocabulary", rule: "Bound for means travelling to." }
      ],
      words: [
        { en: "a hansom", ipa: "ˈhænsəm", mod: "a two-wheeled cab" },
        { en: "an omnibus", ipa: "ˈɒmnɪbəs", mod: "a bus" },
        { en: "a chemist", ipa: "ˈkemɪst", mod: "a pharmacist" },
        { en: "inclement", ipa: "ɪnˈklemənt", mod: "stormy" },
        { en: "uncommonly", ipa: "ʌnˈkɒmənli", mod: "unusually" },
        { en: "bound for", ipa: "baʊnd fɔː", mod: "heading to" },
        { en: "a thoroughfare", ipa: "ˈθʌrəfeə", mod: "a main street" },
        { en: "a pea-souper", ipa: "ˌpiːˈsuːpə", mod: "a thick fog" }
      ],
      fills: [
        { before: "Pray, could you", after: "me to the station?", answer: "direct", options: ["direct", "google", "text", "drive to"], tag: "Politeness formula", rule: "To direct someone is to show them the way." },
        { before: "We are", after: "for Brighton.", answer: "bound", options: ["bound", "gonna", "off to", "headed to"], tag: "Vocabulary", rule: "Bound for means travelling to." },
        { before: "The weather is most", after: ".", answer: "inclement", options: ["inclement", "sucky", "crummy", "meh"], tag: "Vocabulary", rule: "Inclement means stormy or wet." },
        { before: "", after: ", take me to Baker Street.", answer: "Cabman", options: ["Cabman", "Uber", "Bro", "Dude"], tag: "Vocabulary", rule: "The cab driver was the cabman." }
      ],
      dialogues: [
        D("Shall I call you a cab, or will you walk?", "A cab, if you please; the fog is uncommonly thick.", ["Nah, I'll grab an Uber.", "Whatever's quicker, man.", "Walk? No way."], "Accept with if you please."),
        D("Where are you bound, my dear?", "We are bound for Brighton, by the morning train.", ["Brighton, gonna be lit!", "Somewhere, why?", "None of your business."], "Bound for means travelling to.")
      ],
      readings: [
        { src: "Original notice, in the style of the 1890s", passage: "MESSRS. PIKE & SONS, Chemists, 14 Wigmore Street.\nRemedies for coughs and colds, so common in this inclement season.\nOpen from eight o'clock in the morning until nine in the evening. Orders delivered by hand within the City.", q: "When is the shop open?", answer: "From eight in the morning until nine at night", options: ["From eight in the morning until nine at night", "Only in the evening", "On Sundays only", "From nine until eight in the morning"] }
      ],
      sayToday: "The fog is uncommonly thick today."
    },
    {
      title: "Matters of the heart",
      tips: [
        ["Courtship", "A young man <i>paid his addresses</i> to a lady: he courted her, always under the eye of a <i>chaperone</i>."],
        ["Fond and smitten", "<i>I am very fond of her</i> was a bold confession. <i>Smitten</i> meant suddenly and deeply in love."],
        ["Asking for her hand", "<i>May I ask for your daughter's hand?</i> Before proposing, a gentleman asked the father's permission."],
        ["Feelings, with restraint", "Victorians spoke of strong feelings mildly: <i>I confess I was a little vexed</i> rather than <i>I was furious</i>."],
        ["The language of flowers", "Lovers sent flowers with meanings: a red rose for love, a yellow rose for jealousy, a forget-me-not for true love."]
      ],
      sentences: [
        { en: "I confess I am very fond of her.", mod: "I'll admit I really like her.", tag: "Vocabulary", rule: "I confess means I admit; fond of means liking very much." },
        { en: "He has been paying his addresses to my sister.", mod: "He's been dating my sister.", tag: "Vocabulary", rule: "To pay one's addresses means to court someone." },
        { en: "May I ask for your daughter's hand?", mod: "Can I marry your daughter?", tag: "Politeness formula", rule: "To ask for someone's hand is to ask to marry them." },
        { en: "I was a little vexed by his remark.", mod: "His comment really annoyed me.", tag: "Vocabulary", rule: "Vexed means annoyed." },
        { en: "She is quite smitten with the young officer.", mod: "She's got a crush on the young officer.", tag: "Vocabulary", rule: "Smitten means deeply in love." },
        { en: "You have quite broken my heart.", mod: "You totally broke my heart.", tag: "Modern register", rule: "Quite here means completely. No contraction: you have." },
        { en: "Pray, do not trifle with my feelings.", mod: "Don't play with my feelings.", tag: "Vocabulary", rule: "To trifle with means to treat lightly." },
        { en: "I shall think of you every day.", mod: "I'll think about you every day.", tag: "Conjugation", rule: "I shall expresses the future; think of, not think about." },
        { en: "Will you do me the honour of becoming my wife?", mod: "Will you marry me?", tag: "Politeness formula", rule: "The formal proposal: Will you do me the honour...?" },
        { en: "My heart is not my own.", mod: "I'm in love.", tag: "Vocabulary", rule: "A poetic way to say I am in love." }
      ],
      words: [
        { en: "fond", ipa: "fɒnd", mod: "loving" },
        { en: "smitten", ipa: "ˈsmɪtn", mod: "in love" },
        { en: "vexed", ipa: "vekst", mod: "annoyed" },
        { en: "a suitor", ipa: "ˈsuːtə", mod: "a man who courts a woman" },
        { en: "a chaperone", ipa: "ˈʃæpərəʊn", mod: "a young lady's escort" },
        { en: "to trifle", ipa: "ˈtraɪfl", mod: "to toy (with feelings)" },
        { en: "betrothed", ipa: "bɪˈtrəʊðd", mod: "engaged" },
        { en: "ardent", ipa: "ˈɑːdnt", mod: "passionate" }
      ],
      fills: [
        { before: "I confess I am very", after: "of her.", answer: "fond", options: ["fond", "into", "keen on", "crazy"], tag: "Vocabulary", rule: "To be fond of someone is to like them very much." },
        { before: "Will you do me the", after: "of becoming my wife?", answer: "honour", options: ["honour", "solid", "job", "deal"], tag: "Politeness formula", rule: "The formal proposal: do me the honour of..." },
        { before: "Pray, do not", after: "with my feelings.", answer: "trifle", options: ["trifle", "mess", "play around", "vibe"], tag: "Vocabulary", rule: "To trifle with means to treat lightly." },
        { before: "She is quite", after: "with the young officer.", answer: "smitten", options: ["smitten", "crushing", "lit", "into"], tag: "Vocabulary", rule: "Smitten with means in love with." }
      ],
      dialogues: [
        D("I hear Captain Ward has been paying his addresses to you.", "I confess I am very fond of him.", ["Ugh, he's so cringe.", "Yeah, we're kinda a thing.", "Who told you that?!"], "Admit a feeling with I confess."),
        D("Will you do me the honour of becoming my wife?", "With all my heart, I will.", ["OMG yes, totally!", "Let me think about it, lol.", "Sure, why not."], "Accept a proposal with With all my heart.")
      ],
      readings: [
        { src: "Original letter, in the style of the 1860s", passage: "My dearest Ada,\nI confess I can think of nothing but you. Your father has given his consent, and I shall call upon him on Sunday to ask, in proper form, for your hand. Until then, my heart is not my own.\nEver yours, Edward", q: "What will Edward do on Sunday?", answer: "Formally ask her father to marry her", options: ["Formally ask her father to marry her", "Leave for India", "Return her letters", "Meet her chaperone"] }
      ],
      sayToday: "My heart is not my own."
    }
  ];
  parts.forEach(p => { p.track = "vic"; p.sec = 2; M.parts.push(p); });
})(window.METHUSELAH);

// Seasonal events: themed weeks that come back every year, with missions and one exclusive avatar piece each.
// Dates are month-day; an event may cross the new year. Mission kinds: lessons, xp, perfect, days, legend, words.
window.METHUSELAH.events = [
  { id: "courtly", name: "Courtly Love", from: "02-10", to: "02-17", col: ["#6d0f20", "#b3263f"], piece: "rosebrooch", who: "ophelia",
    intro: "Lady Ophelia declares a week of courtly manners. Woo thy studies with constancy, and a rose shall be thine.",
    missions: [{ k: "lessons", n: 8, t: "Finish 8 lessons or practices" }, { k: "perfect", n: 2, t: "Finish 2 flawless lessons" }, { k: "xp", n: 150, t: "Earn 150 XP" }, { k: "days", n: 4, t: "Study on 4 different days" }] },
  { id: "bard", name: "The Bard's Birthday", from: "04-20", to: "04-27", col: ["#1f3d30", "#2f5d4a"], piece: "laurel", who: "bess",
    intro: "Bess raises a cup: Master Shakespeare was born this week in 1564. Earn thy laurels, good friend!",
    missions: [{ k: "lessons", n: 8, t: "Finish 8 lessons or practices" }, { k: "words", n: 15, t: "Learn or review 15 words and phrases" }, { k: "xp", n: 150, t: "Earn 150 XP" }, { k: "days", n: 4, t: "Study on 4 different days" }] },
  { id: "midsummer", name: "Midsummer Revels", from: "06-18", to: "06-25", col: ["#8a5a12", "#c79328"], piece: "flowercrown", who: "bess",
    intro: "The shortest night of the year, and the merriest. Dance through thy lessons and crown thyself with flowers.",
    missions: [{ k: "lessons", n: 10, t: "Finish 10 lessons or practices" }, { k: "perfect", n: 3, t: "Finish 3 flawless lessons" }, { k: "xp", n: 200, t: "Earn 200 XP" }, { k: "days", n: 5, t: "Study on 5 different days" }] },
  { id: "gothic", name: "Gothic Night", from: "10-25", to: "11-01", col: ["#14111a", "#5b2340"], piece: "batwings", who: "ophelia",
    intro: "The candles gutter, the ravens gather. Lady Ophelia opens her castle for one week of gothic study. Dare ye enter?",
    missions: [{ k: "lessons", n: 10, t: "Finish 10 lessons or practices" }, { k: "legend", n: 1, t: "Win or defend 1 legendary crown" }, { k: "xp", n: 200, t: "Earn 200 XP" }, { k: "days", n: 5, t: "Study on 5 different days" }] },
  { id: "yule", name: "Yuletide at the Manor", from: "12-18", to: "01-01", col: ["#1f3d30", "#8a1d2c"], piece: "hollycrown", who: "edgar",
    intro: "Edgar has hung the holly and lit the Yule log. Keep thy studies warm through the festive fortnight, and the holly crown is thine.",
    missions: [{ k: "lessons", n: 12, t: "Finish 12 lessons or practices" }, { k: "perfect", n: 3, t: "Finish 3 flawless lessons" }, { k: "xp", n: 250, t: "Earn 250 XP" }, { k: "days", n: 6, t: "Study on 6 different days" }] }
];
