const projects = [
  {
    id: "portrait", folder: "email-collection", title: "Email Collection", image: "assets/placeholders/jacometto.webp", position: "50% 38%",
    overview: {
      copy: "A selection of email designs for key touchpoints in the customer journey, from welcome sequences to seasonal campaigns and collection launches. Each email was designed to introduce the brand, make a collection worth exploring, or give the reader a clear next step.",
      storyAction: "View Projects →",
      experienceTitle: "My Roles",
      experience: [
        { year: 2026, company: "GetBetter.ltd", type: "Klaviyo Elite Master Partner",
          role: "Maintaining retention design systems and building reusable email components across 10+ e-commerce brands." },
        { year: 2025, company: "Remotion.TheAgency", type: "Marketing boutique",
          role: "Art direction and email design for seasonal launches at MAYSON Cosmetics, a seven-figure premium beauty brand." },
        { company: "PROGS", type: "Klaviyo Gold Master Partner",
          role: "Email campaigns from design to send-ready setup in Klaviyo." },
        { company: "GrowthHorizon", type: "Marketing agency",
          role: "Creative research and art direction across email design systems, lifecycle flows and weekly campaigns for multiple DTC brands." }
      ]
    },
    cover: {
      title: "Email campaign preview", position: "50% 50%", width: 1440, height: 1800,
      alt: "HUUG summer campaign email on a phone resting on dark green tufted upholstery",
      previewFrames: Array.from({ length: 12 }, (_, index) =>
        `assets/projects/email-collection/cover-frames/${String(index + 2).padStart(2, "0")}.webp`)
    },
    caseStudies: [{
      layout: "image-led",
      introOnRight: false,
      coverArtOnLeft: true,
      preview: {
        title: "MUSE Cosmetics", context: "Premium Bulgarian skincare",
        motion: true,
        role: "Email art direction & design", featured: "Lifecycle flows · Campaigns"
      },
      intro: {
        title: "A visual language for MUSE’s emails",
        copy: "MUSE Cosmetics is a premium Bulgarian skincare brand with an Instagram audience of over\u200260,000. Its founder, Stefani Krasteva, was featured by Forbes Bulgaria.",
        figures: [{ image: "assets/placeholders/barocci.webp", position: "31% 42%", alt: "MUSE skincare products and an email mockup arranged in a wire basket" }]
      },
      approach: {
        studioTerritory: "muse",
        title: "Design approach",
        copy: [
          "I led the email art direction and designed layouts across lifecycle flows and campaigns, giving the brand a consistent look across every message.",
          "I wanted MUSE’s emails to feel like a continuation of the conversation MUSE already had with its community. I kept the art direction clean and editorial, giving each product room to show where it could fit into someone’s routine. Offers supported the message and stayed secondary to the product story."
        ],
        figures: [{ image: "assets/placeholders/monet.webp", position: "70% 50%", alt: "A hand holding a phone displaying the MUSE skincare routine email" }]
      }
    }, {
      layout: "offset-images",
      introOnRight: true,
      coverArtOnLeft: false,
      preview: {
        title: "Motocross4U", context: "Official Revvi dealer",
        motion: true,
        role: "Email art direction & design", featured: "Lifecycle flows · Campaigns"
      },
      intro: {
        title: "Bringing the track into the inbox",
        copy: "Motocross4U is a Northern Irish motocross retailer and official Revvi dealer. The brand backed a youth race team that competed in the 2025 Ulster Club Championship.",
        impact: "The goal was to bring Motocross4U’s trackside identity into the inbox. I was responsible for taking that idea from visual direction through to the final layouts for lifecycle flows and campaigns.",
        figures: [{ image: "assets/placeholders/barocci.webp", position: "69% 61%", source: "assets/projects/email-collection/motocross4u/intro-01.webp?v=9e69174257", alt: "Motocross4U welcome email displayed on a phone against red studio lighting" }]
      },
      approach: {
        studioTerritory: "motocross4u",
        title: "Design approach",
        copy: "The creative put young riders at the centre of the story. The pace and energy came from youth motocross, so the bikes felt like a way into the sport. From that first impression, parents had a clear path to see who each bike was for and what gear went with it.",
        figures: [{ image: "assets/placeholders/coastal-cover.webp", position: "50% 59%", source: "assets/projects/email-collection/motocross4u/approach-01.webp?v=038b5179a4", alt: "Motocross4U customer reviews displayed on a phone against a dark checkerboard backdrop" }]
      }
    }, {
      layout: "caption-above-image",
      introOnRight: false,
      coverArtOnLeft: false,
      preview: {
        title: "Vitaminesperpost.nl", context: "Dutch supplement retailer · 1M+ customers · 800+ products",
        motion: true,
        role: "Email art direction & design", featured: "Master template · Lifecycle flows · Campaigns"
      },
      intro: {
        title: "Making supplement emails easier to read",
        copy: "Vitaminesperpost.nl is a Dutch supplement retailer with a catalogue of 800+ products.",
        impact: "I created the master template, lifecycle flows, and campaigns, giving product education, restocks, and promotions a consistent visual language.",
        figures: [{ image: "assets/placeholders/botticelli.webp", position: "55% 38%", caption: "Product education", hideCaption: true, backdrop: true,
          alt: "Close-up of a Vitaminesperpost email with product benefits and customer favorites" }]
      },
      approach: {
        studioTerritory: "vitaminesperpost",
        title: "Design approach",
        copy: "The master template gave campaigns and lifecycle flows a shared structure, with room to change the order and depth of the content for each send. I used clear headings and short sections to keep product information easy to scan, then placed supporting details, customer testimonials, and calls to action where they were most useful to the reader.",
        figures: [{ image: "assets/placeholders/jacometto.webp", position: "49% 37%", caption: "Email campaign", hideCaption: true,
          alt: "Vitaminesperpost email displayed on a phone lying in moss" }]
      }
    }, {
      layout: "paired-images",
      introOnRight: true,
      coverArtOnLeft: true,
      preview: {
        title: "AC Products", context: "Dutch 3D-printing retailer · Turnover up to €2M",
        motion: true,
        role: "Email art direction & design", featured: "Reusable email system · Lifecycle flows · Campaigns",
        contextSource: "https://www.3dprintatlas.nl/business-listing/ac-products"
      },
      intro: {
        title: "An email system built around 3D imagery",
        copy: "AC Products is a 3D-printing specialist with Dutch and German storefronts and a catalogue of more than 900 products. It serves hobbyists, businesses, and schools, and is listed by Polymaker as a Dutch reseller.",
        figures: [{ image: "assets/placeholders/barocci.webp", position: "50% 50%", alt: "AC Products Magigoo email on a phone balanced on a metal rail" }]
      },
      approach: {
        studioTerritory: "ac-products",
        title: "Design approach",
        copy: "I shaped the email art direction around vibrant, immersive 3D imagery and carried it through the full set of lifecycle flows and campaigns. The goal was to create a reusable design system so future designers could extend that visual direction across new emails and flows.",
        figures: [
          { image: "assets/placeholders/botticelli.webp", position: "50% 50%", alt: "AC Products Magigoo product email on a tilted phone" },
          { image: "assets/placeholders/monet.webp", position: "50% 50%", alt: "Close-up of the German AC Products email on a phone" }
        ]
      }
    }],
    studioWallPreview: {
      title: "A wider view of the work",
      copy: "The projects in this book are a selection of my email work. On the Studio Wall, you’ll find more campaigns and lifecycle flows from brands beyond these pages.",
      impact: "For the past two and a half years, I’ve designed emails for multiple e-commerce brands as part of my day-to-day work. The collection lets you see how the art direction changes from one brand to the next, from the imagery and typography to the way each email is laid out.",
      figures: [
        { alt: "Huggs email design on a phone" },
        { alt: "Kitebuddy email design on a phone" },
        { alt: "SwimOutlet email design on a phone" }
      ]
    },
    alt: "Renaissance portrait of a woman in a white head covering",
    summary: "A study in how an intimate crop and a restrained palette can shape a first impression. The pale fabric, distant landscape and space in front of the subject’s gaze give the portrait its quiet tension.",
    note: "The profile, pale head covering and distant landscape each hold a different amount of space. Cropping closer makes the face immediate; pulling back gives the gaze somewhere to go.",
    credit: "Jacometto Veneziano, Portrait of a Woman, Possibly a Nun of San Secondo · The Metropolitan Museum of Art",
    source: "https://unsplash.com/photos/K_68nQgo3tk"
  },
  {
    id: "colour", folder: "just", title: "JUST - Branding", image: "assets/placeholders/story.svg", position: "50% 50%",
    cover: {
      position: "50% 50%", width: 2906, height: 2000,
      alt: "Just’s red and silver Ginger & Lime packaging against a warm off-white background"
    },
    overview: {
      title: "JUST",
      copy: "JUST is a non-alcoholic social drink for people who want to feel part of the night without feeling pressured to keep drinking.",
      metadata: [
        { label: "Brand", value: "Non-alcoholic social drink" },
        { label: "My role", value: "Brand identity & packaging design" },
        { label: "Work featured", value: "Visual identity · Stationery · Packaging" }
      ]
    },
    guide: [
      {
        layout: "opening",
        inset: { source: projectArtwork("just", "bottle-03"), alt: "Angled view of the JUST bottle showing how the cap fits into its base" }
      },
      { layout: "statement", title: "Brand positioning" },
      {
        layout: "statistic", title: "47%",
        copy: "of UK drinkers aged 18–34 surveyed said they had drunk more than they expected because they wanted to keep up with others.",
        credit: "Drinkaware Monitor, 2019",
        creditUrl: "https://www.drinkaware.co.uk/news/peer-pressure-to-drink-is-experienced-among-adults-of-all-ages"
      },
      {
        chapter: "Brand Foundations", layout: "values", title: "Brand Foundations",
        blocks: [
          { title: "Brand Mission", copy: "We make drinks that let people join in and still set their own pace." },
          { title: "Brand Vision", copy: "With JUST, nobody has to justify what’s in their hand to get along." },
          { title: "Brand Values", items: ["Transparency", "Dignity", "Intent"] },
          { title: "Brand Proposition", copy: [
            "JUST is a functional drink for people who want to join the toast and still feel like themselves.",
            "Nothing hidden. Nothing more than they intend to feel."
          ] }
        ]
      },
      {
        title: "Brand Persona",
        copy: "Someone aged 18 to 35 who’s comfortable in their own skin, quick with a joke and happy to laugh at their own imperfections.",
        items: ["Self-aware", "Easy-going", "Considerate", "Grounded", "Quick-witted", "Comfortably imperfect"],
        layout: "persona", visuals: [
          { source: projectArtwork("just", "persona-03"), alt: "Accessories, gallery visit and French bulldog" },
          { source: projectArtwork("just", "persona-style"), alt: "Blue shirt, scarf, jeans and loafers" },
          { source: projectArtwork("just", "persona-04"), alt: "Friends gathered at a warmly lit venue" },
          { source: projectArtwork("just", "persona-02"), alt: "People sharing drinks at outdoor tables at night" }
        ]
      },
      {
        chapter: "Visual Identity", layout: "visual-concept", title: "Brand Visual Concept",
        copy: [
          "JUST gives people room to join the toast and drink at their own pace.",
          "Wood joinery gives that idea a visual form. Each piece keeps its shape while making room for another to fit. The JUST identity carries this through in the J mark, which can stand on its own or interlock with another."
        ],
        visuals: [
          { source: projectArtwork("just", "logo-visual-concept"), alt: "JUST visual concept inspired by wood joinery" }
        ]
      },
      {
        title: "Logotype Construction",
        copy: "The JUST logotype sits on a square grid. The main stroke spans four squares and defines one unit, or 1×. Each letter is four units tall, with a quarter unit between letters.",
        visuals: [
          { source: projectArtwork("just", "logotype-construction"), alt: "JUST logotype construction grid" }
        ]
      },
      {
        title: "Logomark Construction",
        copy: "The J is nine grid squares wide and sixteen high. Its top bar and stem are each four squares thick. The rounded base and angled inner cut follow the same grid.",
        visuals: [
          { source: projectArtwork("just", "logomark-construction"), alt: "J logomark construction grid" }
        ]
      },
      {
        title: "Why the “J”?",
        copy: "The J can stand alone or interlock. Turn one to face another and its hook fits into the other’s opening, just like a wood joint.",
        visuals: [
          { source: projectArtwork("just", "why-the-j"), alt: "How two J marks interlock" }
        ]
      },
      {
        chapter: "Applications", title: "Primary and Secondary Colours",
        copy: "JUST Red is the signature colour. JUST Blush brings warmth to the background, while JUST Ink gives the type its contrast. Gold, white and black complete the palette.",
        layout: "palette",
        palette: [
          { label: "Primary", swatches: [
            { name: "JUST Red", hex: "#961111", cmyk: "0, 89, 89, 41", lightText: true },
            { name: "JUST Blush", hex: "#F9F3F2", cmyk: "0, 2, 3, 2" },
            { name: "JUST Ink", hex: "#160B0B", cmyk: "0, 50, 50, 91", lightText: true }
          ] },
          { label: "Secondary", swatches: [
            { name: "JUST Gold", hex: "#E1B571", cmyk: "0, 20, 50, 12" },
            { name: "JUST White", hex: "#FFFFFF", cmyk: "0, 0, 0, 0" },
            { name: "JUST Black", hex: "#000000", cmyk: "0, 0, 0, 100", lightText: true }
          ] }
        ]
      },
      {
        title: "Visual Design Applications",
        copy: "A 12 × 12 modular grid guides the placement of the logo, text and contact details. It keeps margins and alignment consistent from a business card to a letterhead.",
        layout: "stationery", visuals: [
          { source: projectArtwork("just", "business-card-front"), alt: "Red business card front with the JUST wordmark" },
          { source: projectArtwork("just", "business-card-back"), alt: "Light business card back with contact details" },
          { source: projectArtwork("just", "letterhead-sheet"), alt: "JUST letterhead with a red wordmark and dark type" }
        ]
      },
      {
        title: "Bottle Design and Application",
        copy: "The bottle takes its silhouette from the J. A slot at the base holds the cap while you drink, so it stays with the bottle.",
        layout: "bottle", visuals: [
          { source: projectArtwork("just", "bottle-02"), alt: "JUST bottle design view 2" },
          { source: projectArtwork("just", "bottle-01"), alt: "JUST bottle design view 1" },
          { source: projectArtwork("just", "bottle-04"), alt: "JUST bottle design view 4" },
          { source: projectArtwork("just", "bottle-03"), alt: "JUST bottle design view 3" }
        ]
      },
      {
        title: "Interlocking J Pattern",
        copy: "The hook of one J fits into the next. Repeated in JUST Red and JUST Gold, the marks form a continuous band around the four-pack.",
        visuals: [
          { source: projectArtwork("just", "bottle-package"), alt: "JUST four-pack with the interlocking J pattern" }
        ]
      }
    ]
  },
  {
    id: "interior", folder: "synergy-english", title: "SynergyEnglish - Branding", image: "assets/placeholders/barocci.webp", position: "48% 35%",
    cover: {
      position: "50% 50%", width: 1000, height: 1000,
      alt: "A Synergy English tote with illustrated stickers against an orange backdrop"
    },
    overview: {
      title: "Synergy English",
      copy: "Synergy English is a school in Myanmar where children practise English through play, group activities and conversation. When the school entered a new market in 2025, its founders wanted new families to see that playful approach from the start. That became the brief for the brand refresh.",
      metadata: [
        { label: "Brand", value: "An English school for young learners in Myanmar" },
        { label: "My role", value: "Brand design, UX/UI and front-end development" },
        { label: "Work featured", value: "Re-branding · Visual Identity · Landing Page · UIUX" }
      ]
    },
    guide: [
      { layout: "opening", inset: { placeholder: "Sticker detail" } },
      { layout: "statement", title: "Introducing the School to New Families", highlights: ["Synergy English", "a new market", "2025"] },
      {
        title: "Why Rebrand?", layout: "comparison",
        copy: [
          "Two teachers started Synergy English during the pandemic so children in Myanmar could keep learning from home.",
          "In 2025, the school began reaching families in a new market. The founders wanted the new identity to show parents what lessons were like, from practising conversation to working on group projects."
        ],
        visuals: ["Original identity", "Refreshed identity"]
      },
      {
        chapter: "Visual Identity", title: "Brand Visual Concept",
        copy: [
          "The founders wanted children to feel comfortable speaking English with each other. In group activities, they practise listening and taking turns. Teachers also plan short programmes around interests such as art and design.",
          "We used illustrations to bring that creative side of the school into the identity. The symbols form the logo and also work as stickers children can arrange themselves."
        ],
        visuals: ["Complete identity with illustrated symbols"]
      },
      {
        title: "The Symbols Behind the Logo", layout: "symbol-grid",
        copy: "The logo brings together four symbols inspired by the founders’ stories. These studies show each symbol on its own.",
        visuals: ["First symbol study", "Second symbol study", "Third symbol study", "Fourth symbol study"]
      },
      {
        title: "Logotype and Logomark Construction", layout: "comparison",
        copy: "The two grids show how we spaced the letters in the school’s name and aligned the shapes in its symbol.",
        visuals: ["Logotype construction grid", "Logomark construction grid"]
      },
      {
        title: "The Identity in Use", layout: "applications",
        copy: "We used the same illustrations on the student artwork, sticker sheet and tote.",
        visuals: ["Student campaign artwork", "Sticker sheet", "Illustrated tote"]
      },
      {
        chapter: "Website and Operations", title: "A Clearer Course Website",
        copy: "Parents often messaged the teachers with the same questions about courses. We brought the course information together on a website so families could explore their options before getting in touch.",
        link: { label: "Visit the School Website", href: "https://synergyenglish.github.io/site/" },
        visuals: ["Course website on desktop"]
      },
      {
        title: "Mobile and Myanmar Language Support", layout: "comparison",
        copy: "Parents can browse courses on their phones and read the details in Burmese.",
        visuals: ["Course page on mobile", "Myanmar-language course view"]
      },
      {
        title: "How the Teachers Run the School",
        copy: "We moved student records and social media plans into one shared Notion workspace. In workshops, both teachers learned to update it themselves.",
        visuals: ["Student records in the shared Notion workspace"]
      },
      {
        chapter: "Outcomes", layout: "statistic", title: "2×",
        copy: "Page interactions doubled after the refresh.",
        visuals: ["Page interaction results"],
        credit: "Original Synergy English case study", creditUrl: "https://synergyenglish-portfolio.framer.website/"
      },
      {
        chapter: "Organic Engagement", layout: "statistic", title: "35%+",
        copy: "The school also reported an increase of over 35% in organic messaging and engagement with returning customers.",
        visuals: ["Organic engagement results"],
        credit: "Original Synergy English case study", creditUrl: "https://synergyenglish-portfolio.framer.website/"
      }
    ]
  },
  {
    id: "coast", folder: "splitnow", title: "SplitNow - UXUI/Interaction Design", image: "assets/placeholders/monet.webp", position: "49% 45%",
    cover: {
      position: "50% 50%", width: 1676, height: 1000,
      alt: "SplitNow’s bill-splitting dashboard shown on angled phone mockups"
    },
    overview: {
      title: "SplitNow",
      copy: "One friend covers dinner. Everyone else pays them back, sometimes days later. We designed SplitNow to help friends agree on each person’s share and keep track of what’s still owed.",
      metadata: [
        { label: "My role", value: "UX research, UI and interaction design" },
        { label: "Team", value: "Alex and Kai" },
        { label: "Duration", value: "6 months" },
        { label: "Deliverables", value: "Information architecture, wireframes and a high-fidelity prototype" }
      ],
      visual: "SplitNow · Product overview"
    },
    spreads: [
      {
        layout: "dinner",
        title: "Who’s paying for dinner?",
        copy: "Imagine you’ve ordered a main and a drink. The friend beside you only had a starter. Someone suggests splitting the bill evenly. Do you speak up?",
        response: {
          title: "What feels fair?",
          copy: "That small negotiation can feel especially awkward when you’ve just met some of the people at the table. We wanted to understand how friends decide what’s fair and what happens when someone pays for the group."
        },
        visual: "The group bill", details: ["Individual orders"]
      },
      {
        chapter: "Research",
        layout: "research",
        title: "What happens after the bill arrives?",
        copy: "We interviewed five people individually about how they split expenses with friends. We coded their accounts by theme, looking for moments when people needed to check something with one another.",
        response: {
          title: "Three questions kept coming up",
          copy: "How much does each person owe? Who should send the reminder? And how do you know when everyone has paid?"
        },
        visual: "Interview notes", details: ["Splitting the bill", "Following up"]
      },
      {
        chapter: "Research",
        layout: "split",
        title: "A flexible split",
        copy: "We let the person paying adjust individual amounts and add or remove friends as they go. If the group decides to split evenly after all, one tap recalculates everyone’s share.",
        response: {
          title: "When an equal split feels unfair",
          copy: "People liked the convenience of dividing a total evenly. They also wanted to account for the friend who ordered less or joined the group late."
        },
        visual: "Adjusting a split", details: ["Split evenly"]
      },
      {
        chapter: "Research",
        layout: "paired-images",
        title: "The awkward follow-up",
        copy: "Some people felt uneasy asking a friend to pay them back. Once dinner was over, bringing up the bill again meant starting a conversation about money.",
        response: {
          title: "A reminder from SplitNow",
          copy: "We gave SplitNow the job of sending the reminder. A friend could see the request on their phone without the person who paid having to write that message."
        },
        visual: "Payment request", details: ["Reminder", "Notification detail"]
      },
      {
        chapter: "Research",
        layout: "image-led",
        title: "One payment now, several later",
        copy: "Friends often paid their share at different times. The person who covered the bill sometimes just needed to check who had paid. Sending another reminder could wait.",
        response: {
          title: "Keeping track",
          copy: "We separated paying the bill from collecting each share. The person paying could settle the full amount first, then return to a record of the split to see which payments were still outstanding."
        },
        visual: "Split history", details: ["Payment status"]
      },
      {
        chapter: "Design and testing",
        layout: "paired-images",
        title: "Sketching the split",
        copy: "We used Crazy 8s to sketch different ways into the same task. Where would you start a split? How would you find a friend? Where would you look to divide the total evenly again?",
        response: {
          title: "From sketches to wireframes",
          copy: "We took several versions of the home screen, search and equal split control into mid-fidelity wireframes. I reviewed the options with my mentor before we tested the prototype."
        },
        visual: "Crazy 8s sketches", details: ["Search", "Equal split"]
      },
      {
        chapter: "Design and testing",
        layout: "comparison",
        title: "The first tap took nearly three minutes",
        copy: "In our first round of usability testing, only two of four participants found where to start a split. One spent nearly three minutes looking for the button.",
        response: {
          title: "Making the first step clearer",
          copy: "We simplified the home screen and increased the contrast between the main action and the secondary controls. Starting a split needed to be the easiest choice to spot."
        },
        visual: "Home · Before", details: ["Home · After"]
      },
      {
        chapter: "Design and testing",
        layout: "comparison",
        title: "What does “edit” change?",
        copy: "Participants expected the edit icon beside a friend’s name to change how much that person owed. We had put the option to remove someone behind the same icon.",
        response: {
          title: "Removing a friend",
          copy: "We replaced the icon with a selection control beside each name. People could choose who to remove directly from the list, cutting a step from the process."
        },
        visual: "Edit · Before", details: ["Remove · After"]
      },
      {
        chapter: "Final prototype",
        layout: "preview",
        title: "From the first tap to the last payment",
        copy: [
          "In the final prototype, you start a split from the home screen, find your friends and check the amounts beside their names. You can adjust a share before sliding to confirm.",
          "The request then reaches each friend as a notification. On your side, the transaction details keep everyone’s payment status together.",
          "We built a shared set of components for the high-fidelity screens, including the error messages and confirmation states along the way."
        ],
        visual: "Final prototype · Payment flow", details: ["Slide to confirm"]
      },
      {
        chapter: "Final prototype",
        layout: "paired-images",
        title: "Could people find their way in?",
        copy: [
          "We returned to the task that had given people the most trouble. In the second round of testing, more participants found where to start a split on the redesigned home screen.",
          "Everyone in the second round completed the remaining tasks. The prototype earned a Net Promoter Score of 40."
        ],
        response: {
          title: "What I’d test next",
          copy: "I’d still like to see how a group of friends responds to a reminder a few days after dinner. That part of the experience is harder to judge in a test session."
        },
        visual: "Usability testing · Round two", details: ["Request", "Reminder"]
      },
      {
        chapter: "Reflection",
        layout: "image-led",
        title: "What I’d take into the next project",
        copy: "The edit icon stayed with me. We knew what it did because we’d designed the flow. The people using it saw a price beside a name and drew a different, perfectly reasonable conclusion.",
        response: {
          title: "Sketching before Figma",
          copy: "I learned to put the question on paper before opening Figma. A few sketches gave Alex and me something concrete to compare. Watching someone try the task showed us which assumptions we’d carried into the design."
        },
        visual: "Early explorations", details: ["Design notes"]
      }
    ]
  }
];
