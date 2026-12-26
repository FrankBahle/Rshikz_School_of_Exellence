
export interface Programme {
  id: string
  numberLabel: string
  title: string
  meta: string
  modules: string[]
  note?: string
  monthlyFee: string
  registrationFee: string
  totalTuition: string
}

export const PROGRAMMES: Programme[] = [
  {
    id: 'full-time-phase-1',
    numberLabel: 'PROGRAMME 01',
    title: 'Full-Time Phase 1',
    meta: 'Full-time · 4 months',
    modules: [
      'Introduction to basic sewing',
      'Terminology',
      'Tools and equipment',
      'Operating a machine',
      'Basic skirt',
      'Basic shirt',
      'Introduction to fashion drawing',
    ],
    monthlyFee: 'R1 700',
    registrationFee: 'R1 200',
    totalTuition: 'R6 800',
  },
  {
    id: 'full-time-phase-2',
    numberLabel: 'PROGRAMME 02',
    title: 'Full-Time Phase 2',
    meta: 'Full-time · 4 months',
    modules: [
      'Introduction to basic ladies trouser',
      'Manipulation of skirts',
      'Fashion drawing',
      'Ladies jacket',
    ],
    monthlyFee: 'R1 700',
    registrationFee: 'R1 200',
    totalTuition: 'R6 800',
  },
  {
    id: 'full-time-phase-4',
    numberLabel: 'PROGRAMME 04',
    title: 'Full-Time Phase 4',
    meta: 'Full-time · 4 months',
    modules: [
      'Advanced learning',
      'Corset',
      "Men's jacket",
      'Wedding gown',
      'Introduction to business management',
    ],
    monthlyFee: 'R1 700',
    registrationFee: 'R1 200',
    totalTuition: 'R6 800',
  },
  {
    id: 'luggage-and-bag',
    numberLabel: 'PROGRAMME 05',
    title: 'Luggage & Bag',
    meta: 'Specialist programme · 6 months',
    modules: [
      'Upholstery',
      'Patterns and measurement',
      'Ladies handbags',
      'Side bags',
      'Backpacks',
    ],
    monthlyFee: 'R3 083',
    registrationFee: 'R1 200',
    totalTuition: 'R18 500',
  },
  {
    id: 'designers-refiner',
    numberLabel: 'PROGRAMME 06',
    title: 'Designers Refiner',
    meta: 'Specialist programme · 6 months',
    note: 'Detailed module information will be provided by the academy.',
    modules: [],
    monthlyFee: 'R2 350',
    registrationFee: 'R1 200',
    totalTuition: 'R14 100',
  },
  {
    id: 'part-time',
    numberLabel: 'PROGRAMME 07',
    title: 'Part-Time',
    meta: 'Part-time · 18 months',
    note: 'Detailed module information will be provided by the academy.',
    modules: [],
    monthlyFee: 'R1 500',
    registrationFee: 'R1 200',
    totalTuition: 'R27 000',
  },
  {
    id: 'short-course',
    numberLabel: 'PROGRAMME 08',
    title: 'Short Course',
    meta: 'Short course · 6 months',
    modules: [
      'Introduction to basic sewing',
      'Terminology',
      'Tools and equipment',
      'Operating a machine',
      'Basic pencil skirt',
      'Basic shirt',
      'Circle skirt',
    ],
    monthlyFee: 'R2 000',
    registrationFee: 'R1 200',
    totalTuition: 'R12 000',
  },
]

export function getProgrammeById(id: string): Programme | undefined {
  return PROGRAMMES.find((programme) => programme.id === id)
}
