/**
 * Resume content, used by /resume/, /about/ and the home page. The PDF is
 * printed from /resume/ with `npm run resume:pdf`, so edit this file and run
 * that command instead of editing the PDF.
 *
 * Source: the August 2026 resume and the continuous-improvement resume.
 * No phone number here on purpose: this repo and site are public.
 */

export interface Role {
  title: string;
  org: string;
  place?: string;
  dates: string;
  points: string[];
  /** Slug of a related case study. */
  project?: string;
}

export const education = {
  school: 'University of Toronto',
  degree: 'B.A.Sc. in Mechanical Engineering, PEY Co-op',
  dates: 'Sep 2023 to May 2028 (expected)',
  details: [
    'CGPA 3.54, Dean’s Honour List five times',
    'Streams: Solid Mechanics & Design, Bioengineering',
    'Minors: Bioengineering, Engineering Business',
  ],
};

export const work: Role[] = [
  {
    title: 'Operational Excellence co-op (PEY)',
    org: 'FGF Brands',
    place: 'Toronto',
    dates: 'Sep 2026 to present, 12 months',
    points: ['Professional Experience Year placement in Operational Excellence, supply chain.'],
  },
  {
    title: 'Project Management and Operations co-op',
    org: 'Ageless by Tulee',
    place: 'Dhaka, Bangladesh',
    dates: 'May 2025 to Aug 2025',
    points: [
      'Standardized daily workflows for a five-person team, cutting processing time by about 50% and payment processing from 7 days to 2.',
      'Moved records into one system across Google Sheets, Excel and a Supabase (SQL) backend, making information about 30% faster to find.',
      'Built a Power BI dashboard that tracked throughput, task status and delays.',
    ],
  },
];

export const teams: Role[] = [
  {
    title: 'Design Team Co-Lead',
    org: 'UTBiome, True North Biomedical Competition 2027',
    dates: 'Sep 2026 to present',
    points: ['Co-leading four sub-teams (mechanical, electrical, software and physiology), 15 members in total.'],
  },
  {
    title: 'Mechanical Design and User Experience',
    org: 'UTBiome, ACL rehabilitation knee sleeve',
    dates: 'Sep 2025 to May 2026',
    project: 'knee-sleeve',
    points: [
      'Led the ISO 13485 and ISO 14971 research and contributed to the design FMEA, BOM and design inputs.',
      'Selected materials with CES EduPack and coordinated procurement so parts matched the drawings.',
      'The team placed 5th of 10 universities at the True North Biomedical Competition.',
    ],
  },
  {
    title: 'Hardware Designer',
    org: 'NeuroTechUofT, post-stroke hand exoskeleton',
    dates: 'Sep 2025 to Jun 2026',
    project: 'hand-exoskeleton',
    points: [
      'Modelled and 3D printed the finger attachment rings, and wrote requirements and BOMs.',
      'Presented the design rationale for the actuation system to the engineering, machine learning and physiology teams.',
    ],
  },
  {
    title: 'Manufacturing Validation Designer',
    org: 'RSX, Robotics for Space eXploration',
    dates: 'Jan 2024 to Apr 2026',
    project: 'rover-arm',
    points: [
      'Built a validation workflow with strain gauges, an Arduino-based data acquisition system and FEA, bringing simulation about 30% closer to measured load-at-failure results.',
      'Redesigned rover arm parts for composites and 3D printing, raising durability by 25% and cutting prototyping from about two weeks to three days.',
      'Wrote the SOPs for carbon fibre layups and forged-part testing, and trained five new recruits.',
    ],
  },
];

export const leadership: Role[] = [
  {
    title: 'Conference Director',
    org: 'Club for Undergraduate Biomedical Engineering (CUBE)',
    dates: 'Aug 2025 to May 2026',
    points: [
      'Led planning for a biomedical engineering conference of about 250 participants: industry fair, two panels, two workshops and a pitch competition.',
    ],
  },
  {
    title: 'Academic Mentor',
    org: 'University of Toronto, GEARS and EngSuccess',
    dates: '2024 to 2026',
    points: ['Helped first-year engineering students with course material and study strategies.'],
  },
];

export const independent: Role[] = [
  {
    title: 'Database audit and BI reporting (bKash MFS)',
    org: 'Independent project',
    dates: 'Apr 2026 to May 2026',
    points: [
      'Audited a 20-table SQL Server database in T-SQL and found more than 50 structural and data-quality issues.',
      'Wrote 15 analytical reports and a 10-query validation suite that confirmed zero orphan records.',
    ],
  },
];

export const awards = [
  { what: '2nd place, Re-engineering', where: 'University of Toronto Engineering Kompetitions (UTEK)', when: 'Jan 2026' },
  { what: '3rd place, Spark CAD Competition (Advanced)', where: 'Spark Design Club, University of Toronto', when: 'Jan 2026' },
  { what: '3rd place, Engineering Business Futures Case Competition', where: 'P&G', when: 'Oct 2025' },
  { what: 'International Scholar Award, four years', where: 'University of Toronto', when: 'May 2023' },
  { what: 'Bronze medal, International Biology Olympiad', where: 'Yerevan, Armenia', when: '2022' },
  { what: 'National Biology Olympiad champion, three times', where: 'Bangladesh', when: '' },
];

export const certifications = [
  { what: 'Certified SOLIDWORKS Professional (CSWP)', where: 'Dassault Systèmes', when: 'Apr 2025' },
  { what: 'Six Sigma Yellow Belt', where: 'Kennesaw State University', when: 'Oct 2025' },
  { what: 'Digital Manufacturing and Design', where: 'University at Buffalo and SUNY', when: 'Oct 2025' },
  { what: 'Pharmaceutical and Medical Device Innovations', where: 'University of Minnesota', when: 'Oct 2025' },
];

export const skills = [
  { area: 'Design and analysis', items: 'SOLIDWORKS, Fusion 360, ANSYS, CES EduPack, MATLAB, linear FEA, drawings and BOMs' },
  { area: 'Making and testing', items: '3D printing, carbon fibre layups, forged carbon, strain gauges, Arduino data acquisition, dimensional inspection' },
  { area: 'Quality', items: 'ISO 13485, ISO 14971, design FMEA, SOP writing, Six Sigma, process mapping' },
  { area: 'Data', items: 'SQL and T-SQL, Python, R, Power BI, Excel, Supabase' },
];
