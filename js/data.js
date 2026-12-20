// ============================================================================
// Akassharjun Shanmugarajah — Portfolio & Left-Side Thruster Shaft Data
// Concrete, concise engineering copy synced with latest CV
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
        kicker: "Backend Software Engineer",
        headline: "Akassharjun Shanmugarajah",
        leadHtml: "I've spent over four years writing backend services in Go, Node.js and Python. These days I work on customs software for an Australian logistics startup.",
        metaLine: "Melbourne, Australia · Full Australian working rights (485 visa to 2028)"
    },

    skillsSection: {
        kicker: "Skills",
        headline: "What I use",
        leadHtml: "Most of my day-to-day work is in Go and PostgreSQL. I used FastAPI for my master's project."
    },

    skills: [
        {
            id: "skill-lang",
            category: "Languages",
            icon: "code-2",
            color: "#39ff14",
            plainText: "Go, TypeScript, JavaScript (Node.js), Python, Java, Rust, C#, Swift",
            items: [
                { name: "Go", devicon: "devicon-go-plain colored" },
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
            category: "Databases & Messaging",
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
            plainText: "AWS (EC2, RDS, Lambda, SES, Amplify, Cognito, Secrets Manager), Docker, Linux, Nginx, LLM APIs, GitHub Actions, Jenkins, Playwright, New Relic, Opsgenie",
            items: [
                { name: "AWS (EC2, RDS, Lambda, SES, Amplify, Cognito, Secrets Manager)", devicon: "devicon-amazonwebservices-plain-wordmark colored" },
                { name: "Docker", devicon: "devicon-docker-plain colored" },
                { name: "Linux", devicon: "devicon-linux-plain", color: "#f0f0f0" },
                { name: "Nginx", devicon: "devicon-nginx-original colored" },
                { name: "LLM APIs & Agents", devicon: "devicon-python-plain colored" },
                { name: "GitHub Actions", devicon: "devicon-githubactions-plain colored" },
                { name: "Playwright", devicon: "devicon-playwright-plain colored" },
                { name: "New Relic", lucide: "activity", color: "#1ce783" },
                { name: "Opsgenie", lucide: "bell-ring", color: "#2684ff" }
            ]
        }
    ],

    experienceSection: {
        currentKicker: "Work experience",
        currentHeadline: "Current roles",
        currentLeadHtml: "I split my time between contract work and mentoring students at the University of Melbourne.",
        priorKicker: "Previous roles",
        priorHeadline: "Working in Colombo",
        priorLeadHtml: "Before moving to Melbourne, I worked on food delivery and mobile phone services in Colombo.",
        roles: [
            {
                id: "role-nda",
                group: "current",
                role: "Backend Software Engineer (Contractor)",
                company: "Australian logistics startup (NDA)",
                location: "Melbourne, Australia",
                period: "Jul 2025 - Present",
                badge: "Current",
                pitchHtml: "I write the Go services that send customs declarations to government and third-party systems. They check EDIFACT messages before submission and match replies to the original requests so we can track down errors.",
                tags: ["Go", "PostgreSQL", "EDIFACT", "Event-driven pipelines"]
            },
            {
                id: "role-unimelb",
                group: "current",
                role: "Project Mentor (Casual)",
                company: "The University of Melbourne",
                location: "Melbourne, Australia",
                period: "Feb 2025 - Present",
                badge: "Current",
                pitchHtml: "I meet with Master of IT teams taking COMP90082 (Software Project). We talk through problems they're stuck on, and I mark their work and give feedback at each milestone.",
                tags: ["COMP90082", "Code review", "Software delivery"]
            },
            {
                id: "role-circles",
                group: "prior",
                role: "Software Engineer",
                company: "Circles.Life",
                location: "Colombo, Sri Lanka",
                period: "Jul 2022 - Jul 2024",
                badge: "povo2.0",
                pitchHtml: "I worked on number transfers and international roaming for KDDI's povo2.0. I also automated account fixes that support staff used to do by hand. Upgrading one service from Node.js 8 to 18 cut 10 minutes off our CI/CD pipeline.",
                tags: ["Node.js", "Microservices", "Idempotency", "Distributed tracing"]
            },
            {
                id: "role-thinksmart",
                group: "prior",
                role: "Associate Software Engineer",
                company: "ThinkSmart Solutions",
                location: "Colombo, Sri Lanka",
                period: "Jun 2020 - Jul 2022",
                badge: "Intern to associate",
                pitchHtml: "I joined as an intern and became an associate engineer in June 2021. I helped move EatMealFirst from a Node.js monolith to Go services. For EatMealFirst V2, I built support for ordering from multiple restaurants and sending food to different addresses in a single order.",
                tags: ["Go", "Node.js", "GraphQL", "Payments"]
            }
        ]
    },

    educationSection: {
        kicker: "Education",
        headline: "Where I studied",
        leadHtml: "I studied computer science in Colombo before moving to Melbourne for my master's.",
        degrees: [
            {
                id: "edu-unimelb",
                degree: "Master of Software Engineering",
                institution: "The University of Melbourne",
                location: "Melbourne, Australia",
                period: "Jul 2024 - Jul 2026",
                badge: "Distinction",
                pitchHtml: "I focused on distributed systems and backend infrastructure. I graduated with Distinction and made the 2025 Dean's Honour List (top 5% of my cohort)."
            },
            {
                id: "edu-uow",
                degree: "BSc (Hons) in Computer Science",
                institution: "University of Westminster / IIT",
                location: "Colombo, Sri Lanka",
                period: "Jan 2019 - Nov 2022",
                badge: "First Class Honours",
                pitchHtml: "My degree included industrial experience. I graduated with First Class Honours and received the University of Westminster Prize for Outstanding Achievements and All-Round Performance."
            }
        ],
        publication: {
            id: "edu-pub",
            badge: "IEEE INOCON 2020",
            title: "Speculo: Pattern Recognition with a Deep Convolutional Inverse Graphics Network for Face-Indexing",
            pitchHtml: "I co-wrote this paper about how Speculo finds where someone appears in a video.",
            url: "https://ieeexplore.ieee.org/document/9298340/"
        }
    },

    projectsSection: {
        kicker: "Projects",
        headline: "Things I've built",
        leadHtml: "For ntewiz, I wrote an importer that reads game history from screenshots and screen recordings.",
        featured: [
            {
                id: "proj-ntewiz",
                name: "ntewiz",
                badge: "",
                badgeColor: "#f59e0b",
                period: "2026 - Present",
                pitchHtml: "Players use ntewiz to track their progress and plan how to spend in-game resources. The app works offline and stores their data in the browser. I built and maintain it myself. It gets 5,700 monthly visitors and 22,000 page views.",
                tags: ["Next.js", "React", "TypeScript", "IndexedDB", "OCR", "Playwright"],
                links: []
            },
            {
                id: "proj-zara",
                name: "ZARA",
                badge: "Master's Capstone",
                badgeColor: "#8be9a8",
                period: "Sep 2025 - May 2026",
                pitchHtml: "We built ZARA to turn research papers into news drafts that editors can revise. I led the FastAPI backend work and was Scrum Master for our team of 11. Our clients were Dr. James Quach and Dr. Kieran Hymes, both at CSIRO. We presented ZARA at UniMelb Endeavour 2026.",
                tags: ["FastAPI", "PostgreSQL", "Redis", "SQLAlchemy", "RBAC"],
                links: []
            }
        ],
        research: [
            {
                id: "proj-peacemaker",
                name: "PeaceMaker",
                badge: "BSc Dissertation",
                badgeColor: "#8be9a8",
                period: "Sep 2021 - May 2022",
                pitchHtml: "For my dissertation, I looked at why competing organisations might agree to train a model together. I built a prototype that uses Shapley values to reward each organisation based on its contribution.",
                tags: ["Python", "FastAPI", "RabbitMQ", "Federated Learning"],
                links: [
                    { label: "GitHub", url: "https://github.com/akassharjun/peacemaker" },
                    { label: "Thesis", url: "https://drive.google.com/file/d/1bb05WTNSgj42xEbE7MH6LKW1mtOMs9rl/view" }
                ]
            },
            {
                id: "proj-svfl",
                name: "ShapleyValueFL",
                badge: "PyPI Package",
                badgeColor: "#8be9a8",
                period: "Open source",
                pitchHtml: "I wrote this Python library to calculate how much each participant contributes to a federated learning model. It's on PyPI as svfl.",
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
                badge: "IEEE Published",
                badgeColor: "#38bdf8",
                period: "2020 - 2021",
                pitchHtml: "Speculo indexes faces in videos. I designed the backend, including the services that run the machine learning pipeline.",
                tags: ["Python", "Node.js", "TypeScript"],
                links: [
                    { label: "GitHub", url: "https://github.com/isala404/speculo" },
                    { label: "IEEE Paper", url: "https://ieeexplore.ieee.org/document/9298340/" }
                ]
            },
            {
                id: "proj-recyclomedia",
                name: "RecycloMedia",
                badge: "Top 20 Worldwide",
                badgeColor: "#8be9a8",
                period: "Hack20 Flutter",
                pitchHtml: "Our recycling app placed in the top 20 worldwide in Google's Hack20 Flutter competition.",
                tags: ["Flutter", "Dart", "Python", "Docker"],
                links: [
                    { label: "GitHub", url: "https://github.com/Iconicto/recyclomedia" }
                ]
            },
            {
                id: "proj-scaler",
                name: "Flutter Screen Scaler",
                badge: "pub.dev",
                badgeColor: "#38bdf8",
                period: "Open source",
                pitchHtml: "I wrote this Dart package so you can size Flutter widgets as a percentage of the screen.",
                tags: ["Dart", "Flutter"],
                links: [
                    { label: "pub.dev", url: "https://pub.dev/packages/flutter_screen_scaler" }
                ]
            }
        ]
    },

    communitySection: {
        kicker: "Community",
        headline: "Clubs and volunteering",
        leadHtml: "While I was at IIT in Colombo, I helped run coding events and volunteered at DevFest Sri Lanka.",
        items: [
            {
                id: "comm-ieee",
                role: "President",
                org: "IEEE Computer Society of IIT",
                period: "2019 - 2020",
                pitchHtml: "I organised CodeRally, a programming competition for more than 60 undergraduates."
            },
            {
                id: "comm-rotaract",
                role: "IT Director",
                org: "Rotaract Club of IIT",
                period: "2019",
                pitchHtml: "I built the IIT Game Festival website and an Android app to keep count at Hotdog Showdown, a charity eating contest."
            },
            {
                id: "comm-mozilla",
                role: "Student Director",
                org: "Mozilla Campus Club of IIT",
                period: "2019",
                pitchHtml: "I ran workshops at IIT on the open web."
            },
            {
                id: "comm-gdg",
                role: "Technical Volunteer",
                org: "Google Developer Group Sri Lanka",
                period: "2019",
                pitchHtml: "I contributed code to the DevFest Sri Lanka 2019 app."
            },
            {
                id: "comm-hacktober",
                role: "Speaker",
                org: "Hacktoberfest Sri Lanka",
                period: "2019",
                pitchHtml: "I gave an introductory talk on Flutter at Richmond College."
            }
        ]
    },

    contactSection: {
        kicker: "Contact",
        headline: "Get in touch",
        leadHtml: "I'm open to backend engineering roles in Melbourne. Email is the easiest way to reach me.",
        metaLine: "akassharjun@gmail.com · Melbourne, Australia · Full Australian working rights"
    },

    // ========================================================================
    // LEFT-SIDE THRUSTER SHAFT SPECIFICATION
    // Y coordinates are dynamically synced to the real rendered DOM sections!
    // ========================================================================
    platformer: {
        zones: [
            { id: "about",     label: "Start",      accent: "#39ff14" },
            { id: "skills",    label: "Stack",      accent: "#38bdf8" },
            { id: "work",      label: "Experience", accent: "#fb923c" },
            { id: "education", label: "Education",  accent: "#a78bfa" },
            { id: "projects",  label: "Projects",   accent: "#f59e0b" },
            { id: "community", label: "Community",  accent: "#2dd4bf" },
            { id: "contact",   label: "Contact",    accent: "#f472b6" }
        ],

        platforms: [
            { xPct: 0.12, wPct: 0.76, label: "START",          anchorType: "section", anchorId: "about", offsetY: 160 },
            { xPct: 0.44, wPct: 0.48, label: "GO · NODE",      anchorType: "card",    linkId: "skill-lang",      traceSpan: 0 },
            { xPct: 0.08, wPct: 0.48, label: "APIS · GRPC",    anchorType: "card",    linkId: "skill-api",       traceSpan: 1, moveY: 16, speed: 1.4 },
            { xPct: 0.44, wPct: 0.48, label: "POSTGRES · AWS", anchorType: "card",    linkId: "skill-cloud",     traceSpan: 2 },
            { xPct: 0.08, wPct: 0.48, label: "EDIFACT",        anchorType: "card",    linkId: "role-nda" },
            { xPct: 0.46, wPct: 0.46, label: "COMP90082",      anchorType: "card",    linkId: "role-unimelb",    offsetY: 95 },
            { xPct: 0.08, wPct: 0.48, label: "POVO 2.0",       anchorType: "card",    linkId: "role-circles",    cicdTurbo: true },
            { xPct: 0.44, wPct: 0.48, label: "GO SERVICES",    anchorType: "card",    linkId: "role-thinksmart", offsetY: 105, moveX: 0.1, speed: 1.3 },
            { xPct: 0.08, wPct: 0.48, label: "UNIMELB TOP 5%", anchorType: "card",    linkId: "edu-unimelb" },
            { xPct: 0.44, wPct: 0.48, label: "IEEE INOCON",    anchorType: "card",    linkId: "edu-pub" },
            { xPct: 0.08, wPct: 0.48, label: "NTEWIZ",         anchorType: "card",    linkId: "proj-ntewiz" },
            { xPct: 0.44, wPct: 0.48, label: "ZARA · FASTAPI", anchorType: "card",    linkId: "proj-zara",       offsetY: 105 },
            { xPct: 0.08, wPct: 0.48, label: "SHAPLEY FL",     anchorType: "card",    linkId: "proj-peacemaker" },
            { xPct: 0.44, wPct: 0.48, label: "SPECULO · OSS",  anchorType: "card",    linkId: "proj-speculo" },
            { xPct: 0.08, wPct: 0.48, label: "CODERALLY",      anchorType: "card",    linkId: "comm-ieee" },
            { xPct: 0.44, wPct: 0.48, label: "DEVFEST",        anchorType: "card",    linkId: "comm-gdg" },
            { xPct: 0.06, wPct: 0.88, label: "MELBOURNE",      anchorType: "floor",   linkId: "contact-card",    solid: true }
        ]
    }
};
