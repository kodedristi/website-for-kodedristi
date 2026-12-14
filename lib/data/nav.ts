export type NavLink = {
  label: string;
  href: string;
  description?: string;
};

export type NavGroup = {
  label: string;
  href: string;
  items: NavLink[];
};

export const navGroups: NavGroup[] = [
  {
    label: "Solutions",
    href: "/solutions",
    items: [
      { label: "Web & Mobile Apps", href: "/solutions/web-mobile-apps", description: "Product-grade apps for web and mobile." },
      { label: "SaaS Products", href: "/solutions/saas-products", description: "Multi-tenant platforms built to scale." },
      { label: "AI & Automation", href: "/solutions/ai-automation", description: "Applied AI that removes manual work." },
      { label: "Custom Software", href: "/solutions/custom-software", description: "Purpose-built systems for your workflow." },
      { label: "Cloud", href: "/solutions/cloud", description: "Architecture, migration and cost control." },
      { label: "DevOps & Security", href: "/solutions/devops-security", description: "Ship faster, safer, with less downtime." },
      { label: "Domain & Hosting", href: "/solutions/domain-hosting", description: "Reliable domains, hosting and infrastructure." },
      { label: "Graphic Design", href: "/solutions/graphic-design", description: "Brand identity, creatives and print assets." },
      { label: "UI/UX Design", href: "/solutions/ui-ux-design", description: "Interfaces users find intuitive and enjoyable." },
      { label: "Digital Marketing", href: "/solutions/digital-marketing", description: "Campaigns and strategy that drive results." },
    ],
  },
  /* The Learn group is deliberately absent. Every one of its entries was a
     course detail page, and courses are presented on the homepage only —
     leaving the dropdown would put six links to pages the design no longer
     sends anyone to. */
  {
    label: "Company",
    href: "/about",
    items: [
      { label: "About", href: "/about", description: "Mission, values and how we work." },
      { label: "Outsourcing", href: "/outsourcing", description: "Dedicated teams and white-label development." },
      { label: "Team", href: "/team", description: "The people behind KodeDristi." },
      { label: "Careers", href: "/careers", description: "Open roles and how we hire." },
      { label: "News / Insights", href: "/insights", description: "Updates, articles and case notes." },
      { label: "Contact", href: "/contact", description: "Start a conversation with us." },
    ],
  },
  {
    label: "Partners",
    href: "/partners",
    items: [
      { label: "Institutional Partners", href: "/partners#institutional", description: "Universities and training bodies we work with." },
      { label: "Become a Partner", href: "/partners#become-a-partner", description: "Partner with KodeDristi." },
    ],
  },
  {
    label: "Work",
    href: "/projects",
    items: [
      { label: "All Projects", href: "/projects", description: "Case studies from problem to business result." },
      { label: "Industries", href: "/industries", description: "Software for fintech, healthcare, education and more." },
      { label: "Digital Transformation", href: "/digital-transformation-nepal", description: "Replace manual processes with software." },
      { label: "Solutions", href: "/solutions", description: "The delivery tracks behind the work." },
    ],
  },
  {
    label: "SEO",
    href: "/seo-services-nepal",
    items: [
      { label: "SEO Agency in Nepal", href: "/seo-services-nepal", description: "Our search optimisation service." },
      { label: "SEO Services", href: "/seo-services-nepal#services", description: "Technical, content and local SEO." },
      { label: "How We Work", href: "/seo-services-nepal#process", description: "From audit to monthly report." },
      { label: "SEO Questions", href: "/seo-services-nepal#faq", description: "Cost, timelines and guarantees." },
    ],
  },
  {
    label: "Products",
    href: "/products",
    items: [
      { label: "Billing Software", href: "/products/billing-software", description: "Invoicing and billing, simplified." },
      { label: "Accounting Software", href: "/products/accounting-software", description: "Books, reconciled and always current." },
      { label: "LMS", href: "/products/lms", description: "Learning management for institutions." },
      { label: "ERP Software", href: "/erp-software-nepal", description: "Custom ERP built around your business." },
      { label: "CRM Software", href: "/crm-software-nepal", description: "Leads, customers and follow-ups in one place." },
      { label: "HR & Payroll", href: "/hr-payroll-software-nepal", description: "Attendance, leave and payroll." },
      { label: "Inventory Software", href: "/inventory-management-software-nepal", description: "Stock, purchasing and sales." },
    ],
  },
];
