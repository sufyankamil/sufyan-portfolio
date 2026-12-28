// The CV file visitors download. To update it, replace the PDF in public/.
export const RESUME_PDF = "/Sufyan_Kamil-Senior_Software_Engineer.pdf";

// Content of the on-page resume dialog. Keep it in step with the PDF.
export const resume = {
  name: "Sufyan Kamil",
  headline: "Senior Software Engineer | Mobile Engineering | AI, Flutter & React Native",
  contact: [
    { text: "Dubai, UAE" },
    { text: "sufyankamil15@gmail.com", href: "mailto:sufyankamil15@gmail.com" },
    { text: "linkedin.com/in/sufyankamil", href: "https://www.linkedin.com/in/sufyankamil/" },
    { text: "github.com/sufyankamil", href: "https://github.com/sufyankamil" },
  ],
  experience: [
    {
      title: "Flutter Developer",
      company: "Lauren Information Technologies",
      period: "July 2023 - Oct 2026",
      achievements: [
        "Built Axis Bank (4th largest bank in India) internet banking features in Flutter with a user base of 50 Mn+, covering OAuth authentication, fraud and dispute management and transaction flows, with encrypted API calls and secure on-device storage.",
        "Developed React Native mobile applications for a real-time transportation platform, implementing GPS tracking, trip management, route planning, pre-trip inspections, notifications, localization, maps, and role-based workflows across iOS and Android.",
        "Developed the corresponding operations portal using Next.js, React, and TypeScript, supporting route planning, live trip monitoring, fleet management, analytics, and administrative workflows.",
        "Built the web portal for a Dubai education marketplace targeting 400,000+ school and university students (Next.js, React, TypeScript, Turborepo), with AI-based matching that recommends institutions from each user's fee range, course interests and location.",
        "Delivered verified institution microsites, admin approval workflows, multi-stage admissions with status tracking, and role-based access for students, parents and institutions.",
        "Integrated RESTful APIs, Firebase, Mapbox, third-party SDKs, cloud services, and native Android components, optimizing performance, reliability, and cross-platform functionality.",
        "Improved development velocity by ~30% and reduced production defects by ~60% through modular architecture, reusable components, CI/CD, automated testing, and structured release processes.",
      ],
    },
    {
      title: "Software Engineer",
      company: "Headstrait Software",
      period: "Jan 2021 - Apr 2023",
      achievements: [
        "Engineered and scaled backend and mobile infrastructure supporting 300,000+ concurrent users with 99.9% uptime through distributed architecture, database optimization, and high-availability design.",
        "Improved platform performance by ~20% and reduced API response times by ~30% through architectural refactoring, backend optimization, and database query tuning.",
        "Built a low-code application platform with Flutter Web and React UI modules, Node.js services, and automated code/service generators, accelerating app creation by ~50%, reducing manual errors by ~60%, and saving 14+ hours per project.",
        "Developed responsive, reusable frontend components using React (hooks, state management, REST integration) to improve scalability and maintainability.",
        "Delivered a Web3 cross-chain marketplace with smart contracts, decentralized identity, and token-based payments across 4 networks with 99.9% uptime, ~15% higher transaction success rates, and ~250ms lower latency.",
        "Led development of a secure digital banking platform with KYC workflows, user dashboards, and transaction controls, including React admin and analytics panels, reducing onboarding time by 30% and unauthorized transactions by ~20%.",
      ],
    },
  ],
  education: {
    degree: "B.E. in Computer Engineering",
    school: "Saraswati College of Engineering, University of Mumbai",
    period: "2019 - 2022",
    grade: "CGPA: 8.3 / 10",
  },
  skills: [
    { group: "Languages", items: ["Dart", "TypeScript", "JavaScript", "Kotlin", "Java"] },
    { group: "Mobile & Web", items: ["Flutter", "React Native", "React", "Next.js", "Flutter Web", "Node.js"] },
    { group: "Databases", items: ["PostgreSQL", "MongoDB", "MySQL", "Oracle"] },
    { group: "Cloud & DevOps", items: ["Firebase", "Supabase", "GitHub Actions", "CI/CD", "Automated Testing", "Agile/Scrum"] },
  ],
  certifications: [
    "Android ATC - Flutter Certified Application Developer",
    "National Level Project Competition Certificate",
    "Cisco NetAcad at ISTE National Level Codathon",
  ],
  achievements: [
    "Recognized as a Top Performer during the Internship at Internship Studio for outstanding contributions in web development and improving user engagement by 15%.",
    "Published research on Palm Vein Technology in IRJET Journal (Dec 2020), highlighting advancements in biometric authentication and secure personal identification systems.",
  ],
};
