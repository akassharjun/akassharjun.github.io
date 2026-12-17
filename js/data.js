// ============================================================================
// Akassharjun Shanmugarajah — Portfolio & Blended Platformer Data
// Clean, concise copy synced with latest CV
// ============================================================================

window.PORTFOLIO_DATA = {
    profile: {
        name: "Akassharjun Shanmugarajah",
        shortName: "Akassharjun",
        handle: "~/akassharjun",
        role: "Backend Software Engineer",
        location: "Melbourne, Australia",
        links: {
            email: "akassharjun@gmail.com",
            github: "https://github.com/akassharjun",
            linkedin: "https://linkedin.com/in/akassharjun",
            cv: "assets/Akassharjun-Shanmugarajah-CV.pdf"
        }
    },

    hero: {
        kicker: "01 // START",
        headlinePrefix: "Akassharjun",
        headlineShine: "Shanmugarajah.",
        leadHtml: "I'm a Melbourne-based <strong>backend software engineer</strong> building APIs and services that hold up in production. I work across <span class=\"hl-green\">Go</span>, <span class=\"hl-cyan\">Node.js</span>, and <span class=\"hl-amber\">Python</span>.",
        metaLine: "4+ years in backend engineering · Melbourne, Australia · Full Australian working rights"
    },

    skillsSection: {
        kicker: "02 // STACK",
        headlinePrefix: "Built for",
        headlineShine: "the backend.",
        leadHtml: "<strong>Go, Node.js, and Python</strong> for APIs and services; PostgreSQL, Redis, messaging, testing, and the work of keeping systems dependable after release."
    },

    skills: [
        {
            id: "skill-lang",
            category: "Languages",
            icon: "code-2",
            color: "#39ff14",
            plainText: "Golang, TypeScript, JavaScript (Node.js), Python, Java, Rust, C#, Swift",
            items: [
                { name: "Golang", devicon: "devicon-go-plain colored" },
                { name: "TypeScript", devicon: "devicon-typescript-plain colored" },
                { name: "Node.js", devicon: "devicon-nodejs-plain colored" },
                { name: "Python", devicon: "devicon-python-plain colored" },
                { name: "Java", devicon: "devicon-java-plain colored" },
                { name: "Rust", devicon: "devicon-rust-original", color: "#dea584" },
                { name: "C#", devicon: "devicon-csharp-plain colored" },
                { name: "Swift", devicon: "devicon-swift-plain colored" }
            ]
        },
        {
            id: "skill-api",
            category: "Backend & APIs",
            icon: "server",
            color: "#38bdf8",
            plainText: "REST, gRPC, GraphQL, Microservices, Gin, Echo, FastAPI, ExpressJS, OpenAPI / Swagger",
            items: [
                { name: "REST", devicon: "devicon-openapi-plain colored" },
                { name: "gRPC", devicon: "devicon-grpc-plain colored" },
                { name: "GraphQL", devicon: "devicon-graphql-plain colored" },
                { name: "Microservices", devicon: "devicon-kubernetes-plain colored" },
                { name: "Gin / Echo", devicon: "devicon-go-original-wordmark colored" },
                { name: "FastAPI", devicon: "devicon-fastapi-plain colored" },
                { name: "ExpressJS", devicon: "devicon-express-original", color: "#f0f0f0" }
            ]
        },
        {
            id: "skill-data",
            category: "Data & Messaging",
            icon: "database",
            color: "#f59e0b",
            plainText: "PostgreSQL, MySQL, MongoDB, Redis, RabbitMQ, Prisma",
            items: [
                { name: "PostgreSQL", devicon: "devicon-postgresql-plain colored" },
                { name: "MySQL", devicon: "devicon-mysql-original colored" },
                { name: "MongoDB", devicon: "devicon-mongodb-plain colored" },
                { name: "Redis", devicon: "devicon-redis-plain colored" },
                { name: "RabbitMQ", devicon: "devicon-rabbitmq-original colored" },
                { name: "Prisma", devicon: "devicon-prisma-original", color: "#f0f0f0" }
            ]
        },
        {
            id: "skill-cloud",
            category: "Cloud, AI & Ops",
            icon: "cloud",
            color: "#a78bfa",
            plainText: "AWS (EC2, Cognito, Secrets Manager), Docker, Nginx, Linux, LLM APIs, GitHub Actions, Jenkins, Playwright, New Relic, Opsgenie",
            items: [
                { name: "AWS (EC2, Cognito)", devicon: "devicon-amazonwebservices-plain-wordmark colored" },
                { name: "Docker", devicon: "devicon-docker-plain colored" },
                { name: "Linux / Nginx", devicon: "devicon-linux-plain", color: "#f0f0f0" },
                { name: "LLM APIs & Agents", devicon: "devicon-python-plain colored" },
                { name: "GitHub Actions", devicon: "devicon-githubactions-plain colored" },
                { name: "Playwright", devicon: "devicon-playwright-plain colored" },
                { name: "New Relic / Opsgenie", devicon: "devicon-opentelemetry-plain colored" }
            ]
        }
    ],

    experienceSection: {
        currentKicker: "03 // EXPERIENCE · MELBOURNE",
        currentHeadlinePrefix: "Working in",
        currentHeadlineShine: "Melbourne.",
        currentLeadHtml: "Building production backend services for a logistics startup and mentoring software project teams at the University of Melbourne.",
        priorKicker: "03 // PRIOR WORK EXPERIENCE · 2020 – 2024",
        priorHeadlinePrefix: "Prior work",
        priorHeadlineShine: "experience.",
        priorLeadHtml: "Earlier backend roles across telecom platforms and high-growth food delivery.",
        roles: [
            {
                id: "role-nda",
                group: "current",
                role: "Backend Software Engineer — Contractor",
                company: "Confidential logistics startup — NDA",
                location: "Melbourne, Australia",
                period: "Jul 2025 – Present",
                badge: "CURRENT",
                pitchHtml: "Building <strong>Go and PostgreSQL services</strong> from schema to production. Customs integrations handle EDIFACT submissions, acknowledgements, and error reconciliation alongside automated data and document pipelines.",
                tags: ["Go", "PostgreSQL", "EDIFACT", "APIs", "Event-driven pipelines"]
            },
            {
                id: "role-unimelb",
                group: "current",
                role: "Project Mentor (Casual)",
                company: "The University of Melbourne",
                location: "Melbourne, Australia",
                period: "Feb 2025 – Present",
                badge: "MENTOR",
                pitchHtml: "Mentoring <strong>COMP90082 Software Project</strong> teams through regular check-ins, technical guidance, and milestone reviews.",
                tags: ["COMP90082", "Mentoring", "Technical guidance"]
            },
            {
                id: "role-circles",
                group: "prior",
                role: "Software Engineer",
                company: "Circles.Life",
                location: "Colombo, Sri Lanka",
                period: "Jul 2022 – Jul 2024",
                badge: "POVO 2.0",
                pitchHtml: "Built backend services for KDDI's <strong>povo2.0</strong> across subscriptions, porting, roaming, and recharge. Upgraded a core microservice from Node.js v8 to v18, cutting <strong>10 minutes</strong> from CI/CD, and automated recovery workflows previously handled through L2 rulebooks.",
                tags: ["Node.js", "Microservices", "Telecom APIs", "On-call"]
            },
            {
                id: "role-thinksmart",
                group: "prior",
                role: "Associate Software Engineer",
                company: "ThinkSmart Solutions",
                location: "Colombo, Sri Lanka",
                period: "Jun 2020 – Jul 2022",
                badge: "INTERN → ASE",
                pitchHtml: "Joined as an intern and promoted to ASE in 2021. Built ordering, promotions, and payments for <strong>EatMealFirst V2</strong> while helping migrate the platform from a Node.js monolith to <strong>Go microservices</strong>.",
                tags: ["Go", "Node.js", "Microservices", "GraphQL", "Payments"]
            }
        ]
    },

    educationSection: {
        kicker: "04 // EDUCATION",
        headlinePrefix: "Education",
        headlineShine: "& research.",
        leadHtml: "Two degrees, academic honours, and published computer vision research.",
        degrees: [
            {
                id: "edu-unimelb",
                degree: "Master of Software Engineering",
                institution: "The University of Melbourne",
                location: "Melbourne, Australia",
                period: "Jul 2024 – Jul 2026",
                badge: "DISTINCTION",
                pitchHtml: "Graduated <strong>with Distinction</strong> and named to the <strong>2025 Dean's Honour List</strong>, recognising the top 5% of the cohort."
            },
            {
                id: "edu-uow",
                degree: "BSc (Hons) in Computer Science",
                institution: "University of Westminster / Informatics Institute of Technology",
                location: "Colombo, Sri Lanka",
                period: "Jan 2019 – Nov 2022",
                badge: "FIRST CLASS HONOURS",
                pitchHtml: "Graduated with <strong>First Class Honours</strong> and received the <strong>University of Westminster Prize</strong> for Outstanding Achievements & All-Round Performance."
            }
        ],
        publication: {
            id: "edu-pub",
            badge: "IEEE INOCON 2020",
            title: "Speculo: Pattern Recognition with a Deep Convolutional Inverse Graphics Network for Face-Indexing",
            pitchHtml: "Published research on <strong>face-indexing</strong> with a deep convolutional inverse graphics network.",
            url: "https://ieeexplore.ieee.org/document/9298340/"
        }
    },

    projectsSection: {
        kicker: "05 // PROJECTS",
        headlinePrefix: "Ideas put",
        headlineShine: "to work.",
        leadHtml: "Recent builds — an industry capstone and a solo companion web app.",
        group2Kicker: "05 // RESEARCH & OPEN SOURCE",
        group2HeadlinePrefix: "Federated",
        group2HeadlineShine: "learning.",
        group3Kicker: "05 // OPEN SOURCE & MORE",
        group3HeadlinePrefix: "Open source",
        group3HeadlineShine: "& more.",
        featured: [
            {
                id: "proj-zara",
                name: "ZARA — AI Reporting Agent",
                badge: "UNIMELB CAPSTONE",
                badgeColor: "#8BE9A8",
                period: "Sep 2025 – May 2026",
                pitchHtml: "Led an <strong>11-person team</strong> as Back-End Lead & Scrum Master for client <strong>Dr. James Quach</strong> (with Dr. Kieran Hymes). Built the FastAPI reporting backend and presented at <strong>UniMelb Endeavour 2026</strong>.",
                tags: ["FastAPI", "PostgreSQL", "Redis", "SQLAlchemy", "RBAC"],
                links: []
            },
            {
                id: "proj-ntewiz",
                name: "ntewiz",
                badge: "RETIRED",
                badgeColor: "#F8C879",
                period: "2026 · Retired",
                pitchHtml: "Solo-built companion app for a live-service game that reached <strong>5,700 monthly visitors</strong> and <strong>22,000 page views</strong> before retirement, with offline-first IndexedDB storage and an OCR import pipeline.",
                tags: ["Next.js", "React", "TypeScript", "IndexedDB", "OCR", "Playwright"],
                links: []
            }
        ],
        research: [
            {
                id: "proj-peacemaker",
                name: "PeaceMaker",
                badge: "BSC DISSERTATION",
                badgeColor: "#8BE9A8",
                period: "Sep 2021 – May 2022",
                pitchHtml: "Final-year research exploring <strong>Shapley Value incentives</strong> for cross-silo federated learning between competing organisations.",
                tags: ["Python", "FastAPI", "RabbitMQ", "Federated Learning"],
                links: [
                    { label: "GitHub", url: "https://github.com/akassharjun/peacemaker" },
                    { label: "Thesis", url: "https://drive.google.com/file/d/1bb05WTNSgj42xEbE7MH6LKW1mtOMs9rl/view" }
                ]
            },
            {
                id: "proj-svfl",
                name: "ShapleyValueFL",
                badge: "PYPI PACKAGE",
                badgeColor: "#8BE9A8",
                period: "Open source",
                pitchHtml: "Python package for calculating <strong>marginal client contributions</strong> in federated learning, published on PyPI as <em>svfl</em>.",
                tags: ["Python", "PyPI", "Federated Learning"],
                links: [
                    { label: "GitHub", url: "https://github.com/akassharjun/ShapleyValueFL" },
                    { label: "PyPI", url: "https://pypi.org/project/svfl/" }
                ]
            }
        ],
        more: [
            {
                id: "proj-speculo",
                name: "Speculo",
                badge: "IEEE PUBLISHED",
                badgeColor: "#78DCE8",
                period: "2020 – 2021",
                pitchHtml: "Open-source platform using <strong>DCIGN to index faces in video</strong>. Designed its backend microservices and ML pipeline services.",
                tags: ["Python", "Node.js", "TypeScript"],
                links: [
                    { label: "GitHub", url: "https://github.com/isala404/speculo" },
                    { label: "IEEE Paper", url: "https://ieeexplore.ieee.org/document/9298340/" }
                ]
            },
            {
                id: "proj-recyclomedia",
                name: "RecycloMedia",
                badge: "TOP 20 WORLDWIDE",
                badgeColor: "#8BE9A8",
                period: "Hack20 Flutter",
                pitchHtml: "Recycling and sustainability platform that placed <strong>Top 20 Worldwide</strong> in Hack20 Flutter by Google.",
                tags: ["Flutter", "Dart", "Python", "Docker"],
                links: [
                    { label: "GitHub", url: "https://github.com/Iconicto/recyclomedia" }
                ]
            },
            {
                id: "proj-scaler",
                name: "Flutter Screen Scaler",
                badge: "PUB.DEV",
                badgeColor: "#78DCE8",
                period: "Open source",
                pitchHtml: "Dart package for <strong>percentage-based responsive scaling</strong> of Flutter widgets.",
                tags: ["Dart", "Flutter"],
                links: [
                    { label: "pub.dev", url: "https://pub.dev/packages/flutter_screen_scaler" }
                ]
            }
        ]
    },

    communitySection: {
        kicker: "06 // COMMUNITY",
        headlinePrefix: "Clubs, societies",
        headlineShine: "& volunteering.",
        leadHtml: "Helping students build things together and contributing to developer events across Sri Lanka.",
        items: [
            {
                id: "comm-ieee",
                role: "President",
                org: "IEEE Computer Society of IIT",
                period: "2019–2020",
                pitchHtml: "Led the student society and helped organise <strong>CodeRally</strong> for more than 60 participants."
            },
            {
                id: "comm-rotaract",
                role: "IT Director",
                org: "Rotaract Club of IIT",
                period: "2019",
                pitchHtml: "Built the <strong>IIT Game Festival</strong> website and a counter app for <strong>Hotdog Showdown</strong>."
            },
            {
                id: "comm-mozilla",
                role: "Student Director",
                org: "Mozilla Campus Club of IIT",
                period: "2019",
                pitchHtml: "Served as Student Director of IIT's Mozilla Campus Club."
            },
            {
                id: "comm-gdg",
                role: "Technical Volunteer",
                org: "Google Developer Group Sri Lanka",
                period: "2019",
                pitchHtml: "Contributed to the official <strong>DevFest Sri Lanka 2019</strong> app."
            },
            {
                id: "comm-hacktober",
                role: "Speaker",
                org: "Hacktoberfest Sri Lanka",
                period: "2019",
                pitchHtml: "Gave a <strong>Flutter talk</strong> at Richmond College."
            }
        ]
    },

    contactSection: {
        kicker: "07 // CONTACT",
        headlinePrefix: "Let's build",
        headlineShine: "something useful.",
        leadHtml: "I'm based in Melbourne and open to backend software engineering opportunities. <strong>Get in touch</strong> to talk about a role, a project, or the work behind this portfolio.",
        metaLine: "akassharjun@gmail.com · Melbourne, Australia · Full Australian working rights · CV available as PDF"
    },

    // ========================================================================
    // BLENDED PLATFORMER LEVEL GEOMETRY (12,450px · 7 Stops)
    // ========================================================================
    platformer: {
        worldWidth: 12450,
        finishX: 11880,
        zones: [
            { id: "about",     index: "01", label: "Start",      accent: "#39ff14", startX: 0,     endX: 1160,  checkpointX: 200 },
            { id: "skills",    index: "02", label: "Stack",      accent: "#38bdf8", startX: 1160,  endX: 2440,  checkpointX: 1380 },
            { id: "work",      index: "03", label: "Experience", accent: "#fb923c", startX: 2440,  endX: 4980,  checkpointX: 2660 },
            { id: "education", index: "04", label: "Education",  accent: "#a78bfa", startX: 4980,  endX: 6320,  checkpointX: 5260 },
            { id: "projects",  index: "05", label: "Projects",   accent: "#f59e0b", startX: 6320,  endX: 10140, checkpointX: 6580 },
            { id: "community", index: "06", label: "Community",  accent: "#2dd4bf", startX: 10140, endX: 11320, checkpointX: 10380 },
            { id: "contact",   index: "07", label: "Contact",    accent: "#f472b6", startX: 11320, endX: 12450, checkpointX: 11580 }
        ],

        platforms: [
            { x: 640,   y: 78,  w: 150, label: "GO",              linkId: "skill-lang" },
            { x: 900,   y: 128, w: 150, label: "NODE.JS",         linkId: "skill-lang" },
            { x: 1560,  y: 80,  w: 160, label: "POSTGRES",        linkId: "skill-data", traceSpan: 0 },
            { x: 1860,  y: 134, w: 160, label: "ASYNC QUEUE",     linkId: "skill-api", moveX: 70, speed: 1.5, traceSpan: 1 },
            { x: 2150,  y: 86,  w: 145, label: "AWS · DOCKER",    linkId: "skill-cloud", traceSpan: 2 },
            { x: 2880,  y: 82,  w: 165, label: "EDIFACT",         linkId: "role-nda" },
            { x: 3200,  y: 132, w: 165, label: "COMP90082",       linkId: "role-unimelb" },
            { x: 4000,  y: 84,  w: 165, label: "POVO 2.0",        linkId: "role-circles" },
            { x: 4440,  y: 132, w: 170, label: "GO SERVICES",     linkId: "role-thinksmart", moveX: 55, speed: 1.4 },
            { x: 5420,  y: 84,  w: 165, label: "UNIMELB · TOP 5%",linkId: "edu-unimelb" },
            { x: 5740,  y: 136, w: 170, label: "UOW · FIRST CLASS",linkId: "edu-uow" },
            { x: 6760,  y: 84,  w: 160, label: "ZARA · AI",       linkId: "proj-zara" },
            { x: 7100,  y: 136, w: 165, label: "NTEWIZ · RETIRED",linkId: "proj-ntewiz" },
            { x: 7980,  y: 84,  w: 160, label: "PEACEMAKER",      linkId: "proj-peacemaker" },
            { x: 8320,  y: 134, w: 160, label: "SVFL · PYPI",     linkId: "proj-svfl", moveX: 55, speed: 1.5 },
            { x: 9220,  y: 84,  w: 165, label: "SPECULO · IEEE",  linkId: "proj-speculo" },
            { x: 9560,  y: 132, w: 165, label: "RECYCLOMEDIA",    linkId: "proj-recyclomedia" },
            { x: 10540, y: 84,  w: 165, label: "CODERALLY · 60+", linkId: "comm-ieee" },
            { x: 10860, y: 130, w: 160, label: "DEVFEST · FLUTTER",linkId: "comm-gdg" },
            { x: 11440, y: 78,  w: 140, label: "MELBOURNE" }
        ],

        jumpPads: [
            { x: 840 },
            { x: 1780 },
            { x: 3140 },
            { x: 5670 },
            { x: 7030 },
            { x: 9490 },
            { x: 10790 }
        ],

        boostPads: [
            { x: 4220, w: 110, label: "-10m CI/CD >>>", boostVx: 860, toast: "TURBO // Node v8→v18 (-10m CI/CD)" },
            { x: 8740, w: 100, label: "DEPLOY >>>",    boostVx: 820, toast: "TURBO // Trunk-based ship!" }
        ],

        bounceNodes: [
            { x: 1110,  y: 155 },
            { x: 3560,  y: 150 },
            { x: 6080,  y: 155 },
            { x: 7600,  y: 155 },
            { x: 10020, y: 150 }
        ],

        orbs: [
            { id: "orb-1",  x: 715,   y: 120, tag: "Go" },
            { id: "orb-2",  x: 975,   y: 172, tag: "Node.js" },
            { id: "orb-3",  x: 1640,  y: 122, tag: "PostgreSQL" },
            { id: "orb-4",  x: 1940,  y: 178, tag: "Async Queue" },
            { id: "orb-5",  x: 2960,  y: 124, tag: "EDIFACT" },
            { id: "orb-6",  x: 3280,  y: 176, tag: "COMP90082" },
            { id: "orb-7",  x: 4080,  y: 126, tag: "povo2.0" },
            { id: "orb-8",  x: 4525,  y: 178, tag: "EatMealFirst" },
            { id: "orb-9",  x: 5500,  y: 126, tag: "UniMelb" },
            { id: "orb-10", x: 5825,  y: 180, tag: "First Class" },
            { id: "orb-11", x: 6840,  y: 126, tag: "ZARA" },
            { id: "orb-12", x: 7180,  y: 180, tag: "ntewiz" },
            { id: "orb-13", x: 8060,  y: 126, tag: "PeaceMaker" },
            { id: "orb-14", x: 10620, y: 126, tag: "CodeRally" }
        ]
    }
};
