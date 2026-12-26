// The degree requirements My Course Plan checks a student's choices against.

export type Course = { id: string; label: string; name: string };
export type TrackRequirements = {
  core: Course[];
  trackRequired: Course[];
  intermediate?: { choose: number; options: string[]; note: string };
  methodsSlot?: { required: string; exception: string };
  electiveCount: number;
  electiveOptions: string[];
  electiveNote: string | null;
  electiveRule: string;
};

// ── Degree requirements ────────────────────────────
// Source: MC Checksheets_Updated_2025.docx (department SharePoint,
// Curriculum/Working Documents on Curriculum). The published 2025-26 catalog
// (PDF pages 203-204) differs on every track; which one governs is a question
// for the department. Titles follow SIUE's course listing. These are REQUIREMENTS, not
// recommendations: they do not depend on the career a student picks, and the
// tool must never let a plan look complete while one of them is unmet.
const CORE_ALL = [
  { id: 'MC201', label: 'MC 201', name: 'Media in the Information Society (formerly Mass Media in Society)' },
  { id: 'MC202', label: 'MC 202', name: 'Writing for the Media' },
  { id: 'MC204', label: 'MC 204', name: 'Introduction to Audio and Video Production' },
  { id: 'MC327', label: 'MC 327', name: 'Essentials of Web Design' },
  { id: 'MC401', label: 'MC 401', name: 'Media Law and Policy' },
  { id: 'MC403', label: 'MC 403', name: 'Cultural Studies in Media' },
  { id: 'MC481', label: 'MC 481', name: 'Internship/Senior Portfolio' }
];
const CATALOG_2025: Record<string, TrackRequirements> = {
  'Advertising & Strategic Media': {
    core: [...CORE_ALL, { id: 'MC455', label: 'MC 455', name: 'Media Ethics' }],
    methodsSlot: {
      required: 'MC 451 Research Methods in Mass Media',
      exception: 'The only substitution is ACS 329, and only if you are an ACS minor. There is no statistics substitute on this track.'
    },
    trackRequired: [
      { id: 'MC325', label: 'MC 325', name: 'Fundamentals of Advertising' },
      { id: 'MC389', label: 'MC 389', name: 'Media Planning' },
      { id: 'MC422', label: 'MC 422', name: 'Strategic Media Writing' }
    ],
    electiveCount: 2,
    electiveOptions: ['MC323','MC326','MC334','MC342','MC402','MC421','MC431','MC440','MC441','MC449','MC453','MC471','MC478'],
    electiveNote: null,
    electiveRule: 'Choose two track electives from MC 323, 326, 334, 342, 402, 421, 431, 440, 441, 449, 453, 471, 478.'
  },
  'Media Production': {
    core: [...CORE_ALL, { id: 'MC455', label: 'MC 455', name: 'Media Ethics' }],
    methodsSlot: {
      required: 'MC 451 Research Methods in Mass Media',
      exception: 'Substitutions exist but are exceptions, not equivalents: ACS 329 if you are an ACS minor, or STAT 244 or STAT 380. Ask your advisor before planning around one.'
    },
    trackRequired: [
      { id: 'MC330', label: 'MC 330', name: 'Advanced Media Writing' }
    ],
    electiveCount: 4,
    electiveOptions: ['MC301','MC331','MC332','MC333','MC334','MC342','MC402','MC431','MC433','MC440','MC441','MC443','MC454','MC456'],
    electiveNote: 'At least one of the four must be 300-level.',
    electiveRule: 'Choose four Media Production electives from MC 301, 331, 332, 333, 334, 342, 402, 431, 433, 440, 441, 443, 454, 456. At least one must be 300-level.'
  },
  'Journalism': {
    core: [...CORE_ALL, { id: 'MC455', label: 'MC 455', name: "Media Ethics (The checksheet says PHIL 481, which SIUE no longer lists. The 2025-26 catalog requires MC 455.)" }],
    methodsSlot: {
      required: 'MC 451 Research Methods in Mass Media',
      exception: 'Substitutions exist but are exceptions, not equivalents: ACS 329 if you are an ACS minor, or STAT 244 or STAT 380. Ask your advisor before planning around one.'
    },
    trackRequired: [
      { id: 'MC322', label: 'MC 322', name: 'Copy Editing For News Media' },
      { id: 'MC324', label: 'MC 324', name: 'Advanced News Reporting' }
    ],
    electiveCount: 3,
    electiveOptions: ['MC321','MC323','MC330','MC332','MC341','MC342','MC424','MC447','MC453','MC471','MC472'],
    electiveNote: null,
    electiveRule: 'Choose three Journalism electives from MC 321, 323, 330, 332, 341, 342, 424, 447, 453, 471, 472.'
  }
};

// 2026-27 onward. Source: the published undergraduate catalog,
// siue.edu/academics/undergraduate/degrees-and-programs/mass-communications/
// degree-requirements.shtml, read 2026-12-25. Captured alongside the audit as
// data/catalog-2026-27.json.
const INTRO_2026 = [
  { id: 'MC201', label: 'MC 201', name: 'Media in the Information Society (formerly Mass Media in Society)' },
  { id: 'MC202', label: 'MC 202', name: 'Writing for the Media' },
  { id: 'MC204', label: 'MC 204', name: 'Introduction to Audio and Video Production' }
];
const ADVANCED_2026 = [
  { id: 'MC401', label: 'MC 401', name: 'Media Law and Policy' },
  { id: 'MC403', label: 'MC 403', name: 'Cultural Studies in Media' },
  { id: 'MC451', label: 'MC 451', name: 'Research Methods in Mass Media' },
  { id: 'MC455', label: 'MC 455', name: 'Media Ethics' },
  { id: 'MC481', label: 'MC 481', name: 'Internship/Senior Portfolio' }
];
const INTERMEDIATE_2026 = {
  choose: 2,
  options: ['MC301', 'MC327', 'MC331', 'MC332', 'MC333', 'MC334', 'MC342'],
  note: 'Chosen in consultation with a Mass Communications Department Advisor. ' +
        'A course used here cannot also count as a specialization elective.'
};
const CATALOG_2026: Record<string, TrackRequirements> = {
  'Advertising & Strategic Media': {
    core: [...INTRO_2026, ...ADVANCED_2026],
    intermediate: INTERMEDIATE_2026,
    trackRequired: [
      { id: 'MC325', label: 'MC 325', name: 'Fundamentals of Advertising' },
      { id: 'MC389', label: 'MC 389', name: 'Media Planning' },
      { id: 'MC422', label: 'MC 422', name: 'Strategic Media Writing' }
    ],
    electiveCount: 2,
    electiveOptions: ['MC321','MC326','MC328','MC334','MC342','MC402','MC421',
                      'MC440','MC441','MC449','MC472','MC478'],
    electiveNote: null,
    electiveRule: 'Choose two electives from MC 321, 326, 328, 334, 342, 402, 421, 440, 441, 449, 472, or 478, in consultation with an advisor.'
  },
  'Journalism': {
    core: [...INTRO_2026, ...ADVANCED_2026],
    intermediate: INTERMEDIATE_2026,
    trackRequired: [
      { id: 'MC322', label: 'MC 322', name: 'Copy Editing For News Media' },
      { id: 'MC324', label: 'MC 324', name: 'Advanced News Reporting' }
    ],
    electiveCount: 3,
    electiveOptions: ['MC321','MC328','MC330','MC332','MC341','MC342','MC424',
                      'MC447','MC453','MC454','MC472'],
    electiveNote: null,
    electiveRule: 'Choose three electives from MC 321, 328, 330, 332, 341, 342, 424, 447, 453, 454, or 472, in consultation with an advisor.'
  },
  'Media Production': {
    core: [...INTRO_2026, ...ADVANCED_2026],
    intermediate: INTERMEDIATE_2026,
    trackRequired: [
      { id: 'MC330', label: 'MC 330', name: 'Advanced Media Writing' }
    ],
    electiveCount: 4,
    electiveOptions: ['MC301','MC328','MC331','MC332','MC333','MC334','MC342',
                      'MC402','MC431','MC433','MC435','MC443','MC453','MC454','MC456'],
    electiveNote: null,
    electiveRule: 'Choose four electives from MC 301, 328, 331, 332, 333, 334, 342, 402, 431, 433, 435, 443, 453, 454, or 456, in consultation with an advisor.'
  }
};

// The student picks the year they joined. Requirements differ by catalog and
// the department reconciles by advising, so guessing is not an option.
export const CATALOGS: Record<string, Record<string, TrackRequirements>> = {
  '2026-27 or later': CATALOG_2026,
  'Fall 2025 to Spring 2026': CATALOG_2025
};
// Where each year's lists come from, in the words the student reads.
export const REQUIREMENT_SOURCES: Record<string, { text: string; url: string; link: string }> = {
  '2026-27 or later': {
    text: 'This list follows the 2026-27 undergraduate catalog.',
    url: 'https://www.siue.edu/academics/undergraduate/degrees-and-programs/mass-communications/degree-requirements.shtml',
    link: 'Read the catalog requirements'
  },
  'Fall 2025 to Spring 2026': {
    text: "This list follows the department's 2025 advising checksheet. The published 2025-26 catalog " +
          'lists some requirements differently, so confirm yours with your advisor before you register.',
    url: 'https://www.siue.edu/academics/undergraduate/archived-catalogs/pdf/2025-26-undergraduate-catalog.pdf#page=203',
    link: 'Read the 2025-26 catalog (PDF, pages 203 and 204)'
  }
};
export const CATALOG_KEYS = ['2026-27 or later', 'Fall 2025 to Spring 2026', 'Before Fall 2025'];
