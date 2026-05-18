export type Source = {
  id: string;
  title: string;
  authors: string;
  year: number;
  url: string;
};

export const sources: Record<string, Source> = {
  joSpt2021Cpg: {
    id: "joSpt2021Cpg",
    title:
      "Ankle Stability and Movement Coordination Impairments: Lateral Ankle Ligament Sprains Revision 2021 (CPG)",
    authors: "Martin RL, Davenport TE, Fraser JJ, et al.",
    year: 2021,
    url: "https://www.jospt.org/doi/10.2519/jospt.2021.0302",
  },
  peaceAndLove: {
    id: "peaceAndLove",
    title: "Soft-tissue injuries simply need PEACE and LOVE",
    authors: "Dubois B, Esculier J-F",
    year: 2020,
    url: "https://bjsm.bmj.com/content/54/2/72",
  },
  syndesmoticReview: {
    id: "syndesmoticReview",
    title: "Rehabilitation of Syndesmotic (High) Ankle Sprains",
    authors: "Williams BT, Allen AA, Jette JL, et al.",
    year: 2012,
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC3438867/",
  },
  brostromMgh: {
    id: "brostromMgh",
    title: "Rehabilitation Protocol for Brostrom Lateral Ankle Ligament Repair",
    authors: "Mass General Sports Medicine",
    year: 2023,
    url: "https://www.massgeneral.org/assets/MGH/pdf/orthopaedics/sports-medicine/physical-therapy/rehabilitation-protocol-for-brostrom-repair.pdf",
  },
  ottawaRules: {
    id: "ottawaRules",
    title: "Ottawa Ankle Rules",
    authors: "Stiell IG, et al.",
    year: 1992,
    url: "https://www.theottawarules.ca/ankle_rules",
  },
  wbltNorms: {
    id: "wbltNorms",
    title:
      "International normative values for the weight-bearing lunge test across age and sex",
    authors: "Hoch MC, et al.",
    year: 2024,
    url: "https://www.sciencedirect.com/science/article/pii/S2468781226000408",
  },
  sideHopDocherty: {
    id: "sideHopDocherty",
    title:
      "Postural-Stability Tests That Identify Individuals With Chronic Ankle Instability",
    authors: "Linens SW, Ross SE, Arnold BL, et al.",
    year: 2014,
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC3917291/",
  },
  faamMartin: {
    id: "faamMartin",
    title: "Evidence of Validity for the Foot and Ankle Ability Measure (FAAM)",
    authors: "Martin RL, Irrgang JJ, Burdett RG, et al.",
    year: 2005,
    url: "https://pubmed.ncbi.nlm.nih.gov/16309613/",
  },
  figureEightGirth: {
    id: "figureEightGirth",
    title: "Reliability of the Figure-of-Eight Method of Ankle Measurement",
    authors: "Tatro-Adams D, McGann SF, Carbone W",
    year: 1995,
    url: "https://www.jospt.org/doi/pdf/10.2519/jospt.1995.22.4.161",
  },
  yBalance: {
    id: "yBalance",
    title: "Y Balance Test — Lower Quarter normative values & injury risk",
    authors: "Plisky PJ, et al.",
    year: 2009,
    url: "https://www.sralab.org/rehabilitation-measures/lower-quarter-y-balance-test",
  },
  heelRaise: {
    id: "heelRaise",
    title:
      "Updated reliability and normative values for the standing heel-rise test",
    authors: "Hébert-Losier K, et al.",
    year: 2017,
    url: "https://pubmed.ncbi.nlm.nih.gov/28886865/",
  },
  hopLSI: {
    id: "hopLSI",
    title:
      "Less than half of youth athletes can achieve 90% limb symmetry on a battery of single leg hop tests",
    authors: "Greenberg EM, et al.",
    year: 2019,
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC6446361/",
  },
};
