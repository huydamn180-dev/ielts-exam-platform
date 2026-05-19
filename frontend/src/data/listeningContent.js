export const RECORDINGS = [
  {
    id: 1,
    title: 'Recording 1: Student Bus Pass Application',
    audioSrc: '/audio/listening.mp3',
    description: 'A school administrator is completing a bus pass application for a student. Listen and complete the form.',
    questions: [
      {
        section: 'Questions 1–10',
        instruction: 'Complete the form below. Write NO MORE THAN THREE WORDS AND/OR A NUMBER for each answer.',
        formTitle: 'STUDENT BUS PASS APPLICATION FORM',
        items: [
          { id: 'listening_q1', label: 'Family name:', type: 'short-answer' },
          { id: 'listening_q2', label: 'Street: __________ Avenue, Newlands, Adelaide', type: 'short-answer' },
          { id: 'listening_q3', label: 'Postcode:', type: 'short-answer' },
          { id: 'listening_q4', label: 'Telephone number:', type: 'short-answer' },
          { id: 'listening_q5', label: 'Number of Zones required:', type: 'short-answer' },
          { id: 'listening_q6', label: 'MacDonald Nature Park – return departure time: __________ p.m.', type: 'short-answer' },
          { id: 'listening_q7', label: 'Pearl Bay – length of journey:', type: 'short-answer' },
          { id: 'listening_q8', label: 'Pearl Bay – what to bring: a __________', type: 'short-answer' },
          { id: 'listening_q9', label: 'Huron Gold Mine – students will see old __________', type: 'short-answer' },
          { id: 'listening_q10', label: 'Huron Gold Mine – what to bring:', type: 'short-answer' },
        ],
      },
    ],
  },
  {
    id: 2,
    title: 'Recording 2: Sydney Harbour Bridge',
    audioSrc: '/audio/listening.mp3',
    description: 'A tour guide is speaking about the Sydney Harbour Bridge. Listen and answer the questions.',
    questions: [
      {
        section: 'Questions 11–16',
        instruction: 'Choose the correct answer A, B or C.',
        items: [
          {
            id: 'listening_q11',
            label: 'Which of the following statements about the Sydney Harbour Bridge is TRUE?',
            type: 'multiple-choice',
            options: [
              { value: 'A', label: 'A. The bridge was opened in 1930.' },
              { value: 'B', label: 'B. The bridge took ten years to build.' },
              { value: 'C', label: 'C. The pylons are made of concrete and granite.' },
            ],
          },
          {
            id: 'listening_q12',
            label: 'What change occurs in the bridge on hot days?',
            type: 'multiple-choice',
            options: [
              { value: 'A', label: 'A. It requires extra maintenance.' },
              { value: 'B', label: 'B. The height of the bridge changes.' },
              { value: 'C', label: 'C. The toll price increases.' },
            ],
          },
          {
            id: 'listening_q13',
            label: 'Which of the following was considered unfair about the construction of the bridge?',
            type: 'multiple-choice',
            options: [
              { value: 'A', label: 'A. Workers were not paid adequately.' },
              { value: 'B', label: 'B. Many people lost their homes.' },
              { value: 'C', label: 'C. The project took too long.' },
            ],
          },
          {
            id: 'listening_q14',
            label: 'What else was considered unfair about the construction?',
            type: 'multiple-choice',
            options: [
              { value: 'A', label: 'A. Workers were not publicly acknowledged.' },
              { value: 'B', label: 'B. Workers lost their jobs after completion.' },
              { value: 'C', label: 'C. There was no compensation for those affected.' },
            ],
          },
          {
            id: 'listening_q15',
            label: 'When was the Sydney Harbour Bridge officially opened?',
            type: 'multiple-choice',
            options: [
              { value: 'A', label: 'A. 1932' },
              { value: 'B', label: 'B. 1930' },
              { value: 'C', label: 'C. 1933' },
            ],
          },
          {
            id: 'listening_q16',
            label: 'How has the Sydney Harbour Bridge been described?',
            type: 'multiple-choice',
            options: [
              { value: 'A', label: 'A. A national monument' },
              { value: 'B', label: 'B. A symbol of Australian culture' },
              { value: 'C', label: 'C. The greatest engineering masterpiece' },
            ],
          },
        ],
      },
      {
        section: 'Questions 17–20',
        instruction: 'Complete the sentences below. Write NO MORE THAN THREE WORDS AND/OR A NUMBER.',
        items: [
          { id: 'listening_q17', label: 'The tram lines were removed from the bridge in __________.' },
          { id: 'listening_q18', label: 'Today the bridge also carries __________.' },
          { id: 'listening_q19', label: '__________ are not permitted to cross the bridge.' },
          { id: 'listening_q20', label: 'The current toll for crossing the bridge is __________.' },
        ],
      },
    ],
  },
  {
    id: 3,
    title: 'Recording 3: University Survey Research',
    audioSrc: '/audio/listening.mp3',
    description: 'Two university students discuss a research survey project. Listen and complete the notes.',
    questions: [
      {
        section: 'Questions 21–27',
        instruction: 'Complete the notes below. Write NO MORE THAN THREE WORDS AND/OR A NUMBER for each answer.',
        items: [
          { id: 'listening_q21', label: 'First type of survey suggested but rejected: __________ survey' },
          { id: 'listening_q22', label: 'Mail survey was rejected because it would __________.' },
          { id: 'listening_q23', label: 'Main advantage of the street survey: __________.' },
          { id: 'listening_q24', label: 'One thousand people was described as the __________.' },
          { id: 'listening_q25', label: 'A sample of 100 people was considered not __________.' },
          { id: 'listening_q26', label: 'Number of people who actually agreed to participate: __________.' },
          { id: 'listening_q27', label: 'Number of questions in the final survey: __________.' },
        ],
      },
      {
        section: 'Questions 28–30',
        instruction: 'Where will each part of the survey be conducted? Choose THREE answers from the box.',
        matchOptions: [
          'A – Town square',
          'B – University campus',
          'C – Shopping centre',
          'D – High Street / College Road intersection',
          'E – Dobbins Street',
        ],
        matchValues: ['A', 'B', 'C', 'D', 'E'],
        items: [
          { id: 'listening_q28', label: 'First survey location', type: 'matching-location' },
          { id: 'listening_q29', label: 'Second survey location', type: 'matching-location' },
          { id: 'listening_q30', label: 'Third survey location', type: 'matching-location' },
        ],
      },
    ],
  },
  {
    id: 4,
    title: 'Recording 4: The Coelacanth',
    audioSrc: '/audio/listening.mp3',
    description: 'A lecture about the coelacanth, a rare prehistoric fish. Listen and answer the questions.',
    questions: [
      {
        section: 'Questions 31–34',
        instruction: 'Match each person with the correct description A–E.',
        matchOptions: [
          'A – Paid fishermen to bring in specimens',
          'B – Caught a strange fish in the Indian Ocean',
          'C – Found a specimen in a London museum',
          'D – Photographed a live specimen',
          'E – Identified the species from its photograph',
        ],
        matchValues: ['A', 'B', 'C', 'D', 'E'],
        items: [
          { id: 'listening_q31', label: 'Captain Goosen', type: 'matching-people' },
          { id: 'listening_q32', label: 'Marjorie Courtney-Latimer', type: 'matching-people' },
          { id: 'listening_q33', label: 'Dr J. L. B. Smith', type: 'matching-people' },
          { id: 'listening_q34', label: 'Dr Mark Erdmann', type: 'matching-people' },
        ],
      },
      {
        section: 'Questions 35–40',
        instruction: 'Choose the correct answer A, B or C.',
        items: [
          {
            id: 'listening_q35',
            label: 'What was surprising about the coelacanth found in Indonesian waters?',
            type: 'multiple-choice',
            options: [
              { value: 'A', label: 'A. It was already known to local Indonesian fishermen.' },
              { value: 'B', label: 'B. It lived much deeper than expected.' },
              { value: 'C', label: 'C. It was significantly larger than the African species.' },
            ],
          },
          {
            id: 'listening_q36',
            label: 'In what way did the two known species of coelacanth differ?',
            type: 'multiple-choice',
            options: [
              { value: 'A', label: 'A. Their size' },
              { value: 'B', label: 'B. Their habitat' },
              { value: 'C', label: 'C. Their colour' },
            ],
          },
          {
            id: 'listening_q37',
            label: "When was the coelacanth's population at its greatest?",
            type: 'multiple-choice',
            options: [
              { value: 'A', label: 'A. 100 million years ago' },
              { value: 'B', label: 'B. 240 million years ago' },
              { value: 'C', label: 'C. 65 million years ago' },
            ],
          },
          {
            id: 'listening_q38',
            label: 'Why have no coelacanth fossils been found from the last 80 million years?',
            type: 'multiple-choice',
            options: [
              { value: 'A', label: 'A. The species became very rare.' },
              { value: 'B', label: 'B. They lived in caves and underwater overhangs.' },
              { value: 'C', label: 'C. They lived in fresh water.' },
            ],
          },
          {
            id: 'listening_q39',
            label: 'What allowed scientists to better understand coelacanths after 1991?',
            type: 'multiple-choice',
            options: [
              { value: 'A', label: 'A. French restrictions on research in the area were lifted.' },
              { value: 'B', label: 'B. New underwater camera technology was developed.' },
              { value: 'C', label: 'C. A live specimen was successfully kept in captivity.' },
            ],
          },
          {
            id: 'listening_q40',
            label: 'How did scientists study coelacanths during the 1991 expedition?',
            type: 'multiple-choice',
            options: [
              { value: 'A', label: 'A. By catching and tagging specimens.' },
              { value: 'B', label: 'B. Through the portholes of a submarine.' },
              { value: 'C', label: 'C. Using underwater drones.' },
            ],
          },
        ],
      },
    ],
  },
];
