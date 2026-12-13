export type SampleExpectedLabel = 'human' | 'ai';
export type SampleDatasetLabel = 'OR' | 'CG';

export interface SampleReview {
  id: string;
  text: string;
  expectedLabel: SampleExpectedLabel;
  datasetLabel: SampleDatasetLabel;
  category: string;
}

export const sampleReviews: SampleReview[] = [
  {
    id: 'human-1',
    text: "I am loving this!!  It's the perfect size... big enough for any dish!  Nothing sticks, it heats quickly, and the two handles are great!!",
    expectedLabel: 'human',
    datasetLabel: 'OR',
    category: 'Home_and_Kitchen_5',
  },
  {
    id: 'human-2',
    text: "These are great! They are air tight so much so that I would even put liquids in them. Also, they are dishwasher safe even though it didn't state that on the website.",
    expectedLabel: 'human',
    datasetLabel: 'OR',
    category: 'Home_and_Kitchen_5',
  },
  {
    id: 'human-3',
    text: "My dog did not seem to care for the taste and even when he did eat them they did not seem to do much for him.",
    expectedLabel: 'human',
    datasetLabel: 'OR',
    category: 'Pet_Supplies_5',
  },
  {
    id: 'ai-1',
    text: "This thing screams!  It's a real professional quality product. It's also a very strong one. If you want to get your feet wet with the TRS-80, go for it.",
    expectedLabel: 'ai',
    datasetLabel: 'CG',
    category: 'Electronics_5',
  },
  {
    id: 'ai-2',
    text: "Fits perfectly, washes very well, has a wide width and is comfortable.",
    expectedLabel: 'ai',
    datasetLabel: 'CG',
    category: 'Clothing_Shoes_and_Jewelry_5',
  },
  {
    id: 'ai-3',
    text: "These boots are so comfortable and stretchy.  I've worn them for a couple of hours.",
    expectedLabel: 'ai',
    datasetLabel: 'CG',
    category: 'Clothing_Shoes_and_Jewelry_5',
  },
];

export const humanSamples = sampleReviews.filter(
  (sample) => sample.expectedLabel === 'human',
);

export const aiSamples = sampleReviews.filter(
  (sample) => sample.expectedLabel === 'ai',
);
