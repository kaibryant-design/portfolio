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
    id: "colour", folder: "just", title: "Just - Branding", image: "assets/placeholders/botticelli.webp", position: "50% 34%",
    cover: {
      position: "50% 50%", width: 2906, height: 2000,
      alt: "Just’s red and silver Ginger & Lime packaging against a warm off-white background"
    },
    alt: "Botticelli painting of the Virgin and Child with an angel",
    summary: "An exploration of warm colour, repetition and the way a small detail can hold an image together. Ochre appears first in the folds of the clothes and again in the architecture, quietly connecting the figures to their setting.",
    note: "The ochre details recur across the figures and the architecture. Keeping those small accents in view makes the colour feel deliberate, even when the crop changes.",
    credit: "Sandro Botticelli, Virgin and Child with an Angel · Art Institute of Chicago",
    source: "https://unsplash.com/photos/cUPm85UlgtM"
  },
  {
    id: "interior", folder: "synergy-english", title: "SynergyEnglish - Branding", image: "assets/placeholders/barocci.webp", position: "48% 35%",
    cover: {
      position: "50% 50%", width: 1000, height: 1000,
      alt: "A Synergy English tote with illustrated stickers against an orange backdrop"
    },
    alt: "Barocci’s Annunciation in a softly lit interior",
    summary: "A study in using light and negative space to guide the eye through a layered composition. The crop lets the dark room take up space so that the movement between the figures can emerge gradually.",
    note: "The light falls across the figures unevenly. Leaving some of the dark room in the crop keeps that contrast visible and gives the eye time to move through the scene.",
    credit: "Federico Barocci, The Annunciation · Europeana and the National Gallery of Denmark",
    source: "https://unsplash.com/photos/WEV7wiaZ3m4"
  },
  {
    id: "coast", folder: "splitnow", title: "SplitNow - UXUI/Interaction Design", image: "assets/placeholders/monet.webp", position: "49% 45%",
    cover: {
      position: "50% 50%", width: 1676, height: 1000,
      alt: "SplitNow’s bill-splitting dashboard shown on angled phone mockups"
    },
    alt: "A windswept cliff overlooking the sea in a painting by Claude Monet",
    summary: "An exploration of atmosphere and movement through broad shapes, texture and a softened horizon. The shape of the cliff holds the frame while loose brushwork carries the eye out across the water.",
    note: "The cliff edge gives the composition a firm shape, while the brushwork makes the water feel mobile. An off-centre crop keeps both qualities in view.",
    credit: "Claude Monet, Cliff Walk at Pourville · Art Institute of Chicago",
    source: "https://unsplash.com/photos/fja2UYOT6jg"
  }
];
