/**
 * The 32 target keywords of every page, keyed by path.
 *
 * All 32 go into the page's `keywords` meta tag. Pages that sell something also
 * show 24 of them on the page, as three groups of eight (`scope` sets). The
 * other eight are the location search phrases: a visible block of
 * "... in Nepal" repeats reads as keyword stuffing, so they stay in the head.
 *
 * Google ignores the meta tag. What can affect ranking is the visible copy,
 * titles and headings, so write terms here that are true and worth reading.
 * Never add a certification, approval, ranking or result that cannot be shown.
 *
 * Phrases are separated by "|". Every page must have exactly 32 different ones.
 */
export type KeywordGroup = { title: string; terms: string[] };

export type KeywordSet = {
  /** All 32 phrases. */
  all: string[];
  /** The groups shown on the page. Empty for meta-only pages. */
  groups: KeywordGroup[];
  heading?: string;
  lead?: string;
};

const split = (phrases: string) => phrases.split("|");

/** A meta-only page: 32 phrases, nothing shown. */
function meta(phrases: string): KeywordSet {
  return { all: split(phrases), groups: [] };
}

/** A page that shows its scope: 8 search phrases plus 3 groups of 8. */
function scope(
  heading: string,
  search: string,
  groups: [title: string, terms: string][],
  lead?: string
): KeywordSet {
  const shown = groups.map(([title, terms]) => ({ title, terms: split(terms) }));
  return {
    heading,
    lead,
    groups: shown,
    all: [...split(search), ...shown.flatMap((g) => g.terms)],
  };
}

const PRODUCT_LEAD =
  "Tell us which of these you need. We confirm what is included today, and what would be custom work, before you commit.";

export const KEYWORDS: Record<string, KeywordSet> = {
  // ---- Whole site ----
  "/": scope(
    "What we build and support",
    "IT company in Nepal|best IT company in Nepal|IT company in Kathmandu|software company in Nepal|software development company in Nepal|software company in Kathmandu|IT services in Nepal|Kodedristi",
    [
      ["Business software", "custom software development|ERP software|CRM software|HR and payroll software|inventory management software|billing software|accounting software|learning management system"],
      ["Websites and apps", "business website development|web application development|Android app development|iOS app development|cross-platform mobile apps|e-commerce development|SaaS product development|UI/UX design"],
      ["AI, cloud and delivery", "AI and automation|chatbot development|cloud migration|DevOps and security|domain registration and hosting|software outsourcing|white-label development|IT courses"],
    ]
  ),

  // ---- SEO agency ----
  "/seo-services-nepal": scope(
    "Everything our SEO work can cover",
    "SEO company in Nepal|SEO agency in Nepal|SEO services in Nepal|best SEO company in Nepal|SEO company in Kathmandu|SEO agency in Kathmandu|SEO expert in Nepal|SEO service provider in Nepal",
    [
      ["Technical and on-page SEO", "technical SEO audit|crawl and indexing fixes|Core Web Vitals optimisation|XML sitemap and robots.txt setup|schema markup|title and meta description writing|internal linking|redirect and canonical fixes"],
      ["Content and keywords", "keyword research|search intent mapping|competitor analysis|SEO content writing|blog content planning|landing page optimisation|content refresh and pruning|Nepali and English keyword targeting"],
      ["Local, off-page and reporting", "local SEO|Google Business Profile optimisation|local citation building|ethical link building|e-commerce SEO|Google Search Console setup|Google Analytics 4 setup|monthly SEO reporting"],
    ]
  ),

  // ---- Services ----
  "/solutions/website-development": scope(
    "Website development: what we cover",
    "website development in Nepal|website development company in Nepal|web development company in Nepal|website design in Nepal|web design company in Kathmandu|website developer in Kathmandu|website development cost in Nepal|website design price in Nepal",
    [
      ["Types of websites", "business website|company profile website|e-commerce website|school and college website|hotel and travel website|NGO website|portfolio website|news and magazine website"],
      ["Design and build", "responsive web design|custom web design|landing page design|content management system|admin dashboard|online payment integration|contact and booking forms|multilingual website"],
      ["Launch and care", "website redesign|website speed optimisation|domain and hosting setup|SSL certificate setup|website security hardening|website maintenance|content migration|analytics setup"],
    ]
  ),
  "/solutions/web-mobile-apps": scope(
    "App development: what we cover",
    "mobile app development company in Nepal|app development in Nepal|app developer in Nepal|Android app development company in Nepal|iOS app development in Nepal|mobile app development in Kathmandu|app development cost in Nepal|web app development company in Nepal",
    [
      ["Platforms", "Android app development|iOS app development|Flutter app development|cross-platform app development|React web applications|Next.js development|progressive web app|website to app conversion"],
      ["Kinds of apps", "e-commerce app|delivery app|booking and appointment app|education app|field staff app|customer portal|marketplace app|internal business app"],
      ["Product work", "app UI/UX design|MVP development|API development|payment gateway integration|push notifications|app testing and QA|app store publishing|app maintenance and support"],
    ]
  ),
  "/solutions/saas-products": scope(
    "SaaS development: what we cover",
    "SaaS development company in Nepal|SaaS product development Nepal|SaaS developers in Kathmandu|software as a service Nepal|SaaS MVP development|SaaS development outsourcing|hire SaaS developers|custom SaaS platform development",
    [
      ["Architecture", "multi-tenant architecture|role-based access control|tenant data isolation|REST API design|PostgreSQL database design|scalable cloud infrastructure|background job processing|single sign-on"],
      ["Product features", "subscription billing|plans and free trials|user onboarding|admin dashboard|usage analytics|email notifications|third-party integrations|audit logs"],
      ["Delivery", "product discovery|MVP build|product roadmap planning|UI and UX for SaaS|automated testing|release pipeline|uptime monitoring|ongoing product development"],
    ]
  ),
  "/solutions/ai-automation": scope(
    "AI and automation: what we cover",
    "AI development company in Nepal|AI company in Kathmandu|AI automation services Nepal|chatbot development in Nepal|machine learning company Nepal|AI solutions for Nepali businesses|hire AI developers|LLM application development",
    [
      ["AI applications", "AI chatbot|customer support assistant|document data extraction|retrieval augmented generation|AI search over company documents|Nepali language processing|recommendation system|predictive analytics"],
      ["Automation", "business process automation|workflow automation|data entry automation|invoice processing|report generation|email automation|approval workflows|system-to-system integration"],
      ["Getting it right", "automation audit|use case selection|proof of concept|LLM API integration|human review steps|data privacy controls|accuracy testing|monitoring and handover training"],
    ]
  ),
  "/solutions/custom-software": scope(
    "Custom software: what we cover",
    "custom software development in Nepal|custom software company in Nepal|bespoke software development|software developers in Kathmandu|business software development Nepal|hire software developers in Nepal|software development cost in Nepal|enterprise software development Nepal",
    [
      ["Systems we build", "management information system|order management system|school management system|cooperative management system|booking and reservation system|ticketing and helpdesk system|document management system|reporting dashboards"],
      ["Process", "requirements analysis|process mapping|system design|prototype review|phased delivery|user acceptance testing|user training|source code handover"],
      ["Modernisation and support", "legacy system replacement|spreadsheet to software|data migration|API integration|performance tuning|bug fixing|feature additions|support agreement"],
    ]
  ),
  "/solutions/cloud": scope(
    "Cloud: what we cover",
    "cloud services in Nepal|cloud migration company Nepal|cloud consulting in Kathmandu|AWS consultant in Nepal|Azure services in Nepal|cloud solutions provider Nepal|cloud cost optimisation services|managed cloud services Nepal",
    [
      ["Assessment and design", "cloud readiness assessment|architecture review|solution architecture|capacity planning|high availability design|disaster recovery planning|backup strategy|cost estimation"],
      ["Migration", "server migration|database migration|application migration|staged cutover|rollback planning|containerisation with Docker|serverless adoption|storage and CDN setup"],
      ["Operations", "infrastructure as code|Terraform automation|Linux server management|access management|log management|performance monitoring|cloud bill review|autoscaling setup"],
    ]
  ),
  "/solutions/devops-security": scope(
    "DevOps and security: what we cover",
    "DevOps services in Nepal|DevOps company in Kathmandu|cyber security services in Nepal|website security Nepal|DevOps consulting Nepal|security audit company in Nepal|server security services|hire DevOps engineers",
    [
      ["Delivery pipeline", "CI/CD pipeline setup|automated build and test|deployment automation|release rollback|environment management|container orchestration|code review workflow|version control setup"],
      ["Security", "security audit|server hardening|secrets management|access review|dependency scanning|vulnerability remediation|firewall configuration|HTTPS and SSL setup"],
      ["Reliability", "monitoring and alerting|centralised logging|incident response runbook|backup verification|restore testing|uptime tracking|load testing|post-incident review"],
    ]
  ),
  "/solutions/domain-hosting": scope(
    "Domain and hosting: what we cover",
    "domain registration in Nepal|web hosting in Nepal|hosting company in Nepal|domain and hosting price in Nepal|.com.np domain registration|cheap web hosting Nepal|business email hosting Nepal|VPS hosting in Nepal",
    [
      ["Domains", "domain registration|domain transfer|domain renewal|DNS management|subdomain setup|domain privacy|.com domain|.np domain"],
      ["Hosting", "shared hosting|VPS setup|cloud hosting|managed hosting|WordPress hosting|application hosting|business email setup|website migration"],
      ["Security and care", "SSL certificates|automated backups|uptime monitoring|malware cleanup|server updates|CDN configuration|email spam protection|hosting support"],
    ]
  ),
  "/solutions/graphic-design": scope(
    "Graphic design: what we cover",
    "graphic design in Nepal|graphic design company in Kathmandu|logo design in Nepal|branding agency in Nepal|graphic designer in Kathmandu|social media design Nepal|brochure design Nepal|brand identity design Nepal",
    [
      ["Brand identity", "logo design|brand guidelines|colour palette|typography selection|brand refresh|business cards|letterheads|email signatures"],
      ["Marketing creatives", "social media posts|ad banners|campaign visuals|posters|flyers|infographics|presentation design|video thumbnails"],
      ["Print and product", "brochures|company profile design|packaging design|signage|event backdrops|merchandise design|icon design|print-ready files"],
    ]
  ),
  "/solutions/ui-ux-design": scope(
    "UI/UX design: what we cover",
    "UI/UX design in Nepal|UI UX design company in Kathmandu|UI/UX designer in Nepal|product design agency Nepal|app design company Nepal|web UI design Nepal|UX consultancy Nepal|Figma design services",
    [
      ["Research", "user research|stakeholder interviews|user personas|user journey mapping|competitor review|information architecture|user flows|UX audit"],
      ["Design", "wireframes|clickable prototypes|web interface design|mobile interface design|dashboard design|design system|component library|microcopy"],
      ["Validation and handover", "usability testing|accessibility review|responsive layouts|design iteration|developer handoff|design QA|conversion review|redesign planning"],
    ]
  ),
  "/solutions/digital-marketing": scope(
    "Digital marketing: what we cover",
    "digital marketing in Nepal|digital marketing company in Nepal|digital marketing agency in Kathmandu|social media marketing Nepal|online advertising in Nepal|Facebook marketing Nepal|Google Ads agency Nepal|digital marketing services price Nepal",
    [
      ["Strategy", "marketing strategy|audience research|channel planning|campaign calendar|brand messaging|offer and landing page planning|budget planning|competitor tracking"],
      ["Channels", "Facebook and Instagram ads|Google Ads|TikTok marketing|LinkedIn marketing|social media management|email marketing|video marketing|content marketing"],
      ["Measurement", "conversion tracking|pixel and tag setup|lead generation|retargeting campaigns|A/B testing|cost per lead reporting|analytics dashboards|monthly review"],
    ]
  ),

  // ---- Products and business systems ----
  "/products/billing-software": scope(
    "Billing needs we can help with",
    "billing software in Nepal|invoicing software Nepal|billing system for small business Nepal|online billing software Nepal|billing software price in Nepal|VAT billing software Nepal|retail billing software Nepal|best billing software Nepal",
    [
      ["Invoicing", "recurring invoices|one-off invoices|quotations|credit notes|invoice templates|VAT on invoices|discounts|invoice numbering"],
      ["Payments and clients", "payment tracking|payment reminders|overdue follow-up|partial payments|client catalogue|product catalogue|client statements|online payment links"],
      ["Reports and control", "sales reports|outstanding balance report|exportable reports|user roles|audit history|data backup|accounting integration|spreadsheet import"],
    ],
    PRODUCT_LEAD
  ),
  "/products/accounting-software": scope(
    "Accounting needs we can help with",
    "accounting software in Nepal|accounting software for small business Nepal|online accounting software Nepal|account software price in Nepal|best accounting software Nepal|cloud accounting software Nepal|VAT accounting software Nepal|bookkeeping software Nepal",
    [
      ["Books", "general ledger|chart of accounts|journal vouchers|payment and receipt vouchers|bank reconciliation|cash book|fiscal year closing|opening balances"],
      ["Reports", "trial balance|profit and loss statement|balance sheet|cash flow report|receivables ageing|payables ageing|tax-ready reports|report export"],
      ["Control", "multi-user roles|approval workflow|audit trail|branch accounting|cost centres|data backup|data import|billing and inventory links"],
    ],
    PRODUCT_LEAD
  ),
  "/products/lms": scope(
    "Learning platform needs we can help with",
    "LMS in Nepal|learning management system Nepal|LMS software for colleges|e-learning platform Nepal|online course platform Nepal|LMS development company Nepal|training management software Nepal|school LMS Nepal",
    [
      ["Teaching", "course management|cohort management|lesson content|video lessons|assignments|quizzes|grading|live class links"],
      ["Learners", "student enrolment|progress tracking|certificates|attendance|discussion space|notifications|mobile-friendly learning|learner dashboard"],
      ["Administration", "fee payments|instructor roles|admin reports|completion reports|bulk student import|custom branding|course catalogue|corporate training"],
    ],
    PRODUCT_LEAD
  ),
  "/erp-software-nepal": scope(
    "ERP scope we can build",
    "ERP software in Nepal|ERP company in Nepal|custom ERP development Nepal|enterprise resource planning software Nepal|ERP software price in Nepal|ERP for manufacturing Nepal|ERP for trading companies Nepal|best ERP software in Nepal",
    [
      ["Finance and trade", "ERP accounting module|VAT-aware invoicing|sales management|purchase management|vendor management|expense tracking|budgeting|financial reporting"],
      ["Operations", "ERP inventory module|warehouse management|production planning|bill of materials|order fulfilment|asset management|project costing|branch management"],
      ["People and control", "HR module|payroll module|attendance integration|approval workflows|role-based permissions|management dashboard|data migration from spreadsheets|phased ERP rollout"],
    ]
  ),
  "/crm-software-nepal": scope(
    "CRM scope we can build",
    "CRM software in Nepal|CRM company in Nepal|custom CRM development Nepal|CRM for small business Nepal|CRM software price in Nepal|best CRM software in Nepal|sales CRM Nepal|customer management software Nepal",
    [
      ["Leads and sales", "lead capture|lead assignment|sales pipeline|deal stages|follow-up reminders|quotation management|sales targets|sales forecasting"],
      ["Customers", "contact management|interaction history|call logging|email integration|support tickets|customer segmentation|renewal tracking|document attachments"],
      ["Management", "team activity reports|conversion reports|user permissions|mobile access|website form integration|data import|duplicate detection|custom fields"],
    ]
  ),
  "/hr-payroll-software-nepal": scope(
    "HR and payroll scope we can build",
    "HR software in Nepal|payroll software in Nepal|HR and payroll software Nepal|attendance management software Nepal|HRMS software Nepal|payroll software price in Nepal|leave management system Nepal|employee management software Nepal",
    [
      ["People", "employee records|recruitment tracking|onboarding checklists|contract and document storage|organisation chart|performance reviews|training records|exit process"],
      ["Time", "attendance tracking|biometric device integration|shift scheduling|leave requests|holiday calendar|overtime calculation|timesheets|late arrival reports"],
      ["Payroll", "salary structure|monthly payroll run|payslips|tax deduction calculation|social security contributions|provident fund records|advances and loans|bank payment file"],
    ]
  ),
  "/inventory-management-software-nepal": scope(
    "Inventory scope we can build",
    "inventory management software in Nepal|stock management software Nepal|inventory software price in Nepal|warehouse management software Nepal|pharmacy inventory software Nepal|retail inventory system Nepal|best inventory software Nepal|POS and inventory software Nepal",
    [
      ["Stock", "real-time stock levels|batch tracking|expiry tracking|serial numbers|barcode scanning|unit conversion|stock adjustments|physical count"],
      ["Purchasing and sales", "purchase orders|goods received notes|supplier records|sales orders|sales returns|purchase returns|point of sale|price lists"],
      ["Control and reporting", "low stock alerts|reorder levels|multiple warehouses|stock transfers|stock valuation|fast and slow moving items|user permissions|accounting links"],
    ]
  ),
  "/digital-transformation-nepal": scope(
    "Digital transformation: where we can help",
    "digital transformation in Nepal|digital transformation company Nepal|IT consulting in Nepal|IT consultancy in Kathmandu|business automation Nepal|digitalisation of business Nepal|digital solutions company Nepal|technology consulting Nepal",
    [
      ["Plan", "process audit|digital roadmap|priority assessment|system selection|build or buy advice|change planning|success measures|budget phasing"],
      ["Digitise", "paperless workflows|online forms|document digitisation|approval automation|customer self-service portal|online payments|central database|management dashboards"],
      ["Connect and adopt", "system integration|cloud adoption|data migration|AI assistance|staff training|security basics|support after launch|continuous improvement"],
    ]
  ),

  // ---- Outsourcing ----
  "/outsourcing": scope(
    "What you can outsource to us",
    "software outsourcing Nepal|outsource software development to Nepal|white-label software development|offshore development company Nepal|hire developers in Nepal|dedicated development team Nepal|IT outsourcing company in Nepal|outsourcing company in Kathmandu",
    [
      ["Engagements", "dedicated developers|staff augmentation|fixed-scope projects|time and materials|white-label delivery|agency overflow work|product team for startups|maintenance retainer"],
      ["Roles", "frontend developers|backend developers|full-stack developers|mobile developers|UI/UX designers|QA testers|DevOps engineers|AI engineers"],
      ["Ways of working", "sprint planning|weekly demos|shared repository access|time zone overlap|non-disclosure agreement|code ownership transfer|documentation|English communication"],
    ]
  ),

  // ---- Industries ----
  "/industries/fintech": scope(
    "Fintech software we can build",
    "fintech software development Nepal|fintech company in Nepal|banking software Nepal|digital wallet development|cooperative software Nepal|loan management software Nepal|payment app development Nepal|financial software company Nepal",
    [
      ["Payments", "digital wallet|QR payments|payment gateway integration|bill payments|fund transfers|merchant portal|transaction history|refund handling"],
      ["Lending and savings", "loan origination|repayment schedules|interest calculation|savings accounts|member management|collection tracking|credit assessment workflow|overdue alerts"],
      ["Control", "customer verification workflow|maker-checker approval|audit logging|access control|data encryption|reconciliation|compliance reports|management dashboard"],
    ]
  ),
  "/industries/healthcare": scope(
    "Healthcare software we can build",
    "healthcare software development Nepal|hospital management software Nepal|clinic management system Nepal|pharmacy software Nepal|medical app development Nepal|lab management software Nepal|health IT company Nepal|telemedicine app Nepal",
    [
      ["Patients", "patient registration|appointment booking|queue management|electronic health records|prescriptions|follow-up reminders|patient portal|video consultation"],
      ["Departments", "outpatient module|inpatient module|laboratory reports|pharmacy stock|billing counter|insurance claims|ward management|doctor schedules"],
      ["Management", "staff roles|record privacy|access audit|daily collection report|department analytics|data backup|SMS notifications|system integration"],
    ]
  ),
  "/industries/education": scope(
    "Education software we can build",
    "education software development Nepal|school management software Nepal|college management system Nepal|EdTech company in Nepal|e-learning app development Nepal|exam management software Nepal|school app Nepal|institute management software Nepal",
    [
      ["Administration", "online admissions|student information system|fee collection|timetable management|staff records|transport management|library system|hostel management"],
      ["Learning", "online classes|learning management|homework and assignments|online exams|question bank|result processing|certificates|study materials"],
      ["Communication", "parent app|attendance alerts|notice board|teacher portal|student portal|messaging|event calendar|performance reports"],
    ]
  ),
  "/industries/ecommerce": scope(
    "E-commerce and retail software we can build",
    "e-commerce website development Nepal|e-commerce development company Nepal|online store development Nepal|shopping app development Nepal|multi-vendor marketplace Nepal|retail software Nepal|POS software Nepal|online shop website price Nepal",
    [
      ["Storefront", "product catalogue|search and filters|shopping cart|checkout|customer accounts|wishlists|product reviews|mobile shopping app"],
      ["Orders and payments", "eSewa integration|Khalti integration|cash on delivery|order tracking|delivery zones|returns and refunds|coupons and offers|invoices"],
      ["Back office", "inventory sync|vendor dashboard|commission management|sales analytics|point of sale|multi-branch stock|customer loyalty|courier integration"],
    ]
  ),
  "/industries/logistics": scope(
    "Logistics software we can build",
    "logistics software development Nepal|transport management system Nepal|courier management software Nepal|fleet management software Nepal|delivery app development Nepal|supply chain software Nepal|warehouse software development|cargo management system Nepal",
    [
      ["Shipments", "shipment booking|consignment tracking|barcode labels|proof of delivery|pickup requests|status notifications|customer tracking page|rate calculation"],
      ["Fleet and field", "vehicle records|driver app|route planning|trip sheets|GPS integration|fuel tracking|maintenance schedules|dispatch board"],
      ["Warehouse and finance", "inbound and outbound stock|bin locations|picking and packing|cash on delivery settlement|vendor statements|branch transfers|delivery performance reports|billing integration"],
    ]
  ),
  "/industries/hospitality": scope(
    "Travel and hospitality software we can build",
    "hotel management software Nepal|travel website development Nepal|trekking agency website Nepal|booking system development Nepal|restaurant software Nepal|tourism software company Nepal|hotel booking website Nepal|travel app development Nepal",
    [
      ["Booking", "online room booking|availability calendar|trek and tour packages|itinerary builder|enquiry management|online deposits|booking confirmations|cancellation rules"],
      ["Hotel and restaurant", "front desk system|room status|housekeeping tasks|restaurant point of sale|table ordering|kitchen display|guest billing|stock control"],
      ["Marketing and reporting", "multilingual website|photo galleries|guest reviews|seasonal offers|channel integration|occupancy reports|revenue reports|repeat guest records"],
    ]
  ),

  // ---- Courses (meta only: the curriculum on the page is the source of truth) ----
  "/learn/ai-machine-learning": meta(
    "AI course in Nepal|machine learning course in Nepal|AI training in Kathmandu|artificial intelligence course Kathmandu|machine learning training Nepal|AI bootcamp Nepal|data science and AI classes|learn AI in Nepal|Python for machine learning|deep learning course|neural networks training|generative AI course|LLM course Nepal|prompt engineering training|supervised learning|unsupervised learning|model evaluation|feature engineering|natural language processing course|computer vision course|AI projects for students|MLOps basics|model deployment|NumPy and pandas|scikit-learn training|PyTorch course|AI course fee in Nepal|AI course with certificate|AI course after plus two|AI course for working professionals|AI career in Nepal|practical AI mentorship"
  ),
  "/learn/full-stack-web-development": meta(
    "full stack web development course in Nepal|web development training in Kathmandu|web development course Nepal|MERN stack course Nepal|web design and development classes|coding bootcamp Nepal|programming classes in Kathmandu|learn web development Nepal|HTML and CSS training|JavaScript course|TypeScript training|React course in Nepal|Next.js training|Node.js course|backend development training|frontend development course|REST API development|database and SQL course|PostgreSQL training|Git and GitHub training|authentication and security basics|deployment training|responsive design course|real project portfolio|web developer internship preparation|web development course fee|web development course duration|web course with certificate|evening coding classes|web developer career in Nepal|job-ready web skills|mentor-led coding course"
  ),
  "/learn/cloud-devops": meta(
    "DevOps course in Nepal|cloud computing course in Nepal|AWS training in Kathmandu|DevOps training Nepal|cloud course Kathmandu|AWS course in Nepal|Azure training Nepal|learn DevOps in Nepal|Linux administration course|networking fundamentals|shell scripting training|Git workflows|Docker training|Kubernetes course|CI/CD training|GitHub Actions|Terraform course|infrastructure as code training|monitoring and logging|cloud security basics|server deployment practice|cloud architecture basics|serverless concepts|database operations|DevOps projects|cloud certification preparation|DevOps course fee|DevOps course duration|DevOps career in Nepal|system administrator training|site reliability basics|hands-on cloud labs"
  ),
  "/learn/mobile-app-development": meta(
    "mobile app development course in Nepal|app development training in Kathmandu|Flutter course in Nepal|Android development course Nepal|Flutter training Kathmandu|iOS development training|app development classes|learn app development Nepal|Dart programming|Flutter widgets|state management|responsive mobile layouts|mobile UI design|navigation and routing|REST API integration|Firebase course|local storage|push notifications training|authentication in apps|app testing|Play Store publishing|App Store publishing|cross-platform development course|mobile app projects|app developer portfolio|app course fee in Nepal|app course duration|app course with certificate|app developer career in Nepal|internship preparation|mentor-led app course|build your first app"
  ),
  "/learn/data-analytics": meta(
    "data analytics course in Nepal|data analyst training in Kathmandu|data science course in Nepal|Power BI training Nepal|data analysis classes Kathmandu|business analytics course Nepal|learn data analytics Nepal|data analyst course fee Nepal|Excel for data analysis|SQL for analysts|Python data analysis|pandas training|data cleaning|data visualisation|Power BI dashboards|Tableau basics|descriptive statistics|exploratory data analysis|business reporting|KPI design|data storytelling|database queries|pivot tables|analytics projects|analyst portfolio|data analyst career in Nepal|analytics for working professionals|analytics for students|data course with certificate|data course duration|practical analytics training|mentor-led data course"
  ),
  "/learn/ui-ux-for-product-teams": meta(
    "UI UX course in Nepal|UI/UX design training in Kathmandu|Figma course in Nepal|UX design course Nepal|product design course Kathmandu|UI design classes|learn UI UX in Nepal|UI UX course fee Nepal|user research training|personas and journeys|information architecture course|wireframing|prototyping in Figma|visual hierarchy|typography basics|colour in interfaces|layout and grid systems|design systems course|component design|mobile app design|web design principles|accessibility basics|usability testing training|developer handoff|UX writing|design portfolio|designer career in Nepal|UI UX course for developers|design course for product managers|UI UX course with certificate|UI UX course duration|mentor-led design course"
  ),

  // ---- Company and index pages (meta only) ----
  "/about": meta(
    "about Kodedristi|Kodedristi Software Pvt. Ltd.|software company profile Nepal|Nepali software company|tech company in Kathmandu|IT firm in Nepal|software firm in Kathmandu|trusted IT partner Nepal|our mission|our values|engineering culture|leadership team|software capabilities|product engineering team|AI engineering team|design and development studio|technology partner for businesses|software company for startups|software company for enterprises|software company for NGOs|software company for institutions|local software vendor|long-term software support|transparent delivery process|agile software team|registered software company Nepal|Kathmandu technology company|software delivery and training|industry academia collaboration|innovation in Nepal|IT solutions company|technology company in Nepal"
  ),
  "/team": meta(
    "Kodedristi team|software developers in Nepal|software engineers in Kathmandu|Nepali developers|web developers team|mobile developers team|AI engineers in Nepal|UI/UX designers in Nepal|product engineers|full-stack engineers|backend engineers|frontend engineers|DevOps engineers team|QA team|project managers|tech leads|software mentors|IT instructors|company leadership|founders|meet our team|engineering team profiles|designers and developers|Kathmandu tech team|experienced software team|dedicated development team|cross-functional team|remote-ready developers|team expertise|authors of our articles|people behind Kodedristi|software talent in Nepal"
  ),
  "/careers": meta(
    "software jobs in Nepal|IT jobs in Kathmandu|developer jobs in Nepal|software engineer vacancy Nepal|web developer job Kathmandu|React developer jobs Nepal|Node.js developer vacancy|Flutter developer jobs Nepal|Python developer jobs|AI engineer jobs in Nepal|UI/UX designer vacancy|graphic designer job Kathmandu|DevOps jobs Nepal|QA engineer vacancy|project manager IT jobs|digital marketing jobs Nepal|IT internship in Nepal|software internship Kathmandu|fresher developer jobs|junior developer vacancy|senior developer jobs|full-time IT jobs|part-time tech jobs|remote developer jobs Nepal|tech careers Nepal|IT career growth|work at Kodedristi|software company hiring|open roles|how we hire|developer mentorship|join a product team"
  ),
  "/solutions": meta(
    "software services in Nepal|software solutions company Nepal|software development services|IT solutions in Nepal|technology services Kathmandu|web and app services|software delivery tracks|end-to-end software development|product development services|application development|system development|software consulting|software design services|software maintenance services|software support Nepal|managed technology services|startup software services|enterprise software services|SME software solutions|NGO technology solutions|software project delivery|fixed price software projects|dedicated team services|software proposal|software consultation|software development process|software project timeline|software deliverables|modern tech stack|secure software development|scalable software solutions|one accountable software team"
  ),
  "/products": meta(
    "software products in Nepal|Nepali software products|SaaS products Nepal|business software Nepal|ready-made software Nepal|billing and accounting software|invoicing product|accounting product|LMS product|software for SMEs|software for retailers|software for service businesses|software for institutes|software for finance teams|cloud-based business software|web-based software Nepal|software demo Nepal|software pricing Nepal|software subscription Nepal|customisable software|software with local support|office management software|business management system|finance management software|education technology product|software for Nepali companies|software to replace spreadsheets|multi-user software|secure business software|software implementation|software training and onboarding|Kodedristi products"
  ),
  "/projects": meta(
    "software projects in Nepal|software case studies|Kodedristi portfolio|web development portfolio Nepal|mobile app portfolio|SaaS case studies|AI project examples|software company work samples|client projects|website portfolio Nepal|app development examples|custom software examples|education platform project|e-commerce project|business system project|startup MVP projects|product design case studies|UI/UX portfolio|cloud project examples|automation case study|problem to result case study|delivered software|project approach|technology stack used|project outcomes|software built in Kathmandu|Nepali tech projects|recent software work|featured projects|software delivery examples|development company portfolio|see our work"
  ),
  "/industries": meta(
    "industry software solutions Nepal|software by industry|fintech software|healthcare software|education software|e-commerce software|logistics software|hospitality software|banking technology Nepal|cooperative software|hospital software|school software|retail technology|transport software|hotel software|travel technology|NGO software|manufacturing software|real estate software|government IT solutions|SME technology|startup technology partner|sector-specific software|vertical software development|domain expertise|industry workflows|industry integrations|compliance-aware software|software for Nepali industries|business software by sector|industry digitalisation|custom industry systems"
  ),
  "/learn": meta(
    "IT courses in Kathmandu|IT courses in Nepal|IT training institute in Nepal|computer training in Kathmandu|programming courses in Nepal|coding classes Nepal|software training Kathmandu|IT bootcamp Nepal|AI courses|machine learning classes|web development courses|mobile app courses|cloud courses|DevOps classes|data analytics courses|UI/UX courses|Python classes|JavaScript classes|courses after plus two|courses for bachelor students|courses for working professionals|corporate IT training|live instructor-led classes|practical project-based training|mentorship programme|course certificate|IT course fees|course schedule|next course intake|career-focused IT training|job preparation for developers|learn tech skills in Nepal"
  ),
  "/insights": meta(
    "tech blog Nepal|software development articles|AI articles Nepal|technology news Nepal|software insights|programming guides|web development guides|mobile app guides|cloud migration guides|DevOps articles|cyber security tips Nepal|SaaS articles|outsourcing guides|digital transformation articles|ERP guides|accounting software guides|software testing articles|software career advice|AI for business|automation ideas|product design articles|startup technology advice|software cost guides|choosing a software company|custom versus off-the-shelf software|website speed guides|online payments in Nepal|technology trends for Nepal|engineering case notes|developer learning resources|company updates|Kodedristi blog"
  ),
  "/partners": meta(
    "technology partners Nepal|software outsourcing partner|white-label partner|agency development partner|institutional partners|academic partners|university collaboration Nepal|college IT partnership|industry academia partnership|MOU with software company|training partnership|hackathon sponsors|hackathon partners|channel partner software Nepal|reseller partnership|referral partnership|implementation partner|technology collaboration|international partnership Nepal|offshore partner|delivery partner for agencies|startup partnership|NGO technology partner|corporate IT partnership|internship collaboration|research collaboration|curriculum collaboration|become a partner|partner with Kodedristi|partnership benefits|joint projects|trusted organisations"
  ),
  "/hackathon": meta(
    "National AI Hackathon|AI hackathon Nepal|hackathon in Nepal|hackathon in Kathmandu|48 hour hackathon|coding competition Nepal|AI competition Nepal|student hackathon Nepal|developer event Kathmandu|tech competition Nepal|hackathon registration|hackathon prizes|hackathon mentors|hackathon tracks|hackathon timeline|hackathon teams|hackathon for beginners|college hackathon|machine learning challenge|innovation challenge Nepal|prototype building|pitch to judges|hackathon sponsors Nepal|sponsor a hackathon|hiring through hackathons|AI community Nepal|tech events in Nepal|programming contest Kathmandu|build AI projects|startup ideas competition|demo day|Kodedristi hackathon"
  ),
  "/dristi-lagani": meta(
    "Dristi Lagani|startup investment in Nepal|seed funding Nepal|software startup funding|early-stage investment Nepal|investors for startups in Nepal|tech startup investor Kathmandu|venture funding Nepal|capital and engineering support|startup incubation Nepal|startup accelerator Nepal|technical co-founder support|MVP funding|funding for SaaS startups|funding for AI startups|startup mentorship Nepal|pitch for investment|apply for startup funding|founder support programme|product development investment|equity investment Nepal|startup portfolio|startup selection process|startup due diligence|idea to product|startup growth support|Nepali entrepreneurs|student startups|software venture studio|investment with engineering team|startup opportunities in Nepal|Kodedristi investment"
  ),
  "/contact": meta(
    "contact software company Nepal|hire a software company in Nepal|IT company contact Kathmandu|software development quote|website development quote|app development quote|SEO quote Nepal|request a software proposal|free project consultation|software project enquiry|talk to developers|book a consultation|Kodedristi phone number|Kodedristi email|Kodedristi address|software office in Kathmandu|software company near me|IT company near me|get an estimate|project discussion|partnership enquiry|course enquiry|hire developers enquiry|outsourcing enquiry|white-label enquiry|product demo request|support request|business hours|send requirements|upload a proposal|start a project|contact Kodedristi"
  ),
};

export function keywordsFor(path: string): string[] | undefined {
  return KEYWORDS[path]?.all;
}
