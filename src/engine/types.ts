export const GRID_SIZE = 9;
export const GRID_CENTER = 4;

export type EraId = 1 | 2 | 3 | 4 | 5;

export type RegimeTag =
  | 'tribal'
  | 'monarchy'
  | 'feudal'
  | 'divided'
  | 'republic'
  | 'merchant_league'
  | 'anarchy_commune'
  | 'technocracy';

export type CivTag =
  | 'martial'
  | 'enlightened'
  | 'decadent'
  | 'superstitious'
  | 'visionary'
  | 'poetic';

export type LegacyTagId =
  | 'starship_dream'
  | 'imperial_unity'
  | 'confucian_order'
  | 'daoist_harmony'
  | 'grand_strategy'
  | 'medical_mercy'
  | 'roman_glory'
  | 'poetic_spirit'
  | 'tang_splendor'
  | 'nomad_fury'
  | 'renaissance_mind'
  | 'enlightenment_revolution'
  | 'steam_industry'
  | 'scientific_method'
  | 'digital_logic'
  | 'design_obsession'
  | 'legalist_reform'
  | 'banking_credit'
  | 'invisible_hand'
  | 'mass_production';

export type PersonalityTag =
  | 'ruler'
  | 'ambitious'
  | 'general'
  | 'visionary'
  | 'scientist'
  | 'poet'
  | 'philosopher'
  | 'revolutionary'
  | 'medical'
  | 'hedonist'
  | 'merchant';

export type RelationType = 'mentor' | 'ally' | 'rival';

export type Rarity = 'R' | 'SR' | 'SSR';

export type RngFn = () => number;

export interface CityStats {
  tech: number;
  prosperity: number;
  military: number;
  stability: number; // 0-100
}

export interface EraDef {
  id: EraId;
  name: string;
  shortName: string;
  techThreshold: number;
  popCap: number;
  baseLifespan: number;
  yearFlavor: string;
  buildingTheme: string;
  accentColor: string;
}

export interface LegacyTagDef {
  id: LegacyTagId;
  name: string;
  icon: string;
  shortBuff: string;
  statBonus: Partial<CityStats>;
  civTagAffinity?: CivTag;
  tier: number; // 1-5 for multi-hop relay priority
}

export type StandeeHeadpiece =
  | 'emperor_crown'
  | 'scholar_hat'
  | 'daoist_bun'
  | 'strategist_fan'
  | 'warlord_helm'
  | 'doctor_cap'
  | 'laurel_wreath'
  | 'egypt_crown'
  | 'tang_crown'
  | 'nomad_fur'
  | 'hairpin_flower'
  | 'poet_gourd'
  | 'empress_phoenix'
  | 'beret'
  | 'powdered_wig'
  | 'tricorne'
  | 'bicorne'
  | 'top_hat'
  | 'nurse_cap'
  | 'wild_hair'
  | 'turtleneck'
  | 'jacket_tablet'
  | 'lab_coat'
  | 'bearded_thinker';

export interface FigureVisualProfile {
  robeColor: string;
  trimColor: string;
  skinTone: string;
  headpiece: StandeeHeadpiece;
  prop: string;
}

export interface FigureDef {
  id: string;
  name: string;
  title: string;
  origin: 'east' | 'west';
  nativeEra: EraId;
  rarity: Rarity;
  stats: {
    tech: number;
    prosperity: number;
    military: number;
    stability: number;
  };
  constitution: number; // 0.85 - 1.2 lifespan multiplier
  personalityTags: PersonalityTag[];
  nativeTag: LegacyTagId;
  shortBio: string;
  historicalBio?: string;
  traitSummary?: string;
  downgradedInvention: string;
  frictionQuip: string;
  reverseShockQuip: string;
  casualBubbles: string[];
  pairBanter?: Record<string, string[]>;
  visual: FigureVisualProfile;
}

export interface FigureInstance {
  uid: string;
  figureId: string;
  name: string;
  generation: number; // 1 = original, 2 = 二世, etc.
  age: number;
  maxLifespan: number;
  immortal: boolean;
  alive: boolean;
  deathYear?: number;
  deathCause?: string;
  nativeTag: LegacyTagId;
  inheritedTag?: LegacyTagId;
  inheritedFromName?: string;
  gridX: number;
  gridY: number;
  targetX: number;
  targetY: number;
  activeBubble?: string;
  bubbleTimer: number;
  sceneLockTicks?: number;
  contributionScore: number;
  spawnYear: number;
}

export type DisasterVfxType =
  | 'quake'
  | 'wildfire'
  | 'monsoon'
  | 'locust'
  | 'smog'
  | 'snow'
  | 'solar_storm'
  | 'drought'
  | 'plague';

export type DisasterId =
  | 'wildfire_conflagration'
  | 'river_flood_deluge'
  | 'scorching_drought_famine'
  | 'locust_swarm_blight'
  | 'tectonic_megaquake'
  | 'black_plague_pestilence'
  | 'volcanic_ash_winter'
  | 'industrial_smog_choke'
  | 'carrington_solar_emp';

export type InteractionMood = 'ally' | 'mentor' | 'rival' | 'debate';

export interface InteractionReward {
  tech?: number;
  prosperity?: number;
  military?: number;
  stability?: number;
  morale?: number;
  techBoost?: number;
}

export interface ActiveInteractionScene {
  id: string;
  sceneKey: string;
  mood: InteractionMood;
  aUid: string;
  bUid: string;
  aName: string;
  bName: string;
  lineA: string;
  lineB: string;
  deltaLabel?: string;
  reward?: InteractionReward;
  isSparkClickable?: boolean;
  sparkClaimed?: boolean;
  year: number;
  durationYears: number;
  yearsLeft: number;
}

export type BuildingKind =
  | 'campfire'
  | 'housing'
  | 'workshop'
  | 'market'
  | 'barracks'
  | 'academy'
  | 'wonder';

export interface BuildingInstance {
  id: string;
  kind: BuildingKind;
  name: string;
  wonderId?: string;
  eraBuilt: EraId;
  gridX: number;
  gridY: number;
  builtYear: number;
  builderName?: string;
  popAnim: number; // 0 -> 1 spring scale
  relayStage?: 1 | 2 | 3;
  relayHistory?: string[];
  lastRelayYear?: number;
  savedNote?: string;
  coCreators?: [string, string];
  coCreatedTitle?: string;
  coCreatedBonusText?: string;
}

export interface Relation {
  id: string;
  aUid: string;
  bUid: string;
  type: RelationType;
  strength: number; // 1-100
  formedYear: number;
  mentorUid?: string; // when type === 'mentor'
}

export interface CityMonument {
  id: string;
  tagId: LegacyTagId;
  founderName: string;
  year: number;
  inscription: string;
  isStartingTablet?: boolean;
}

export interface WonderDef {
  id: string;
  name: string;
  eraHint: EraId;
  description: string;
  statBonus: Partial<CityStats>;
  visualType:
    | 'stone_rocket'
    | 'terracotta'
    | 'liberty_plaza'
    | 'chibi_array'
    | 'guanghan_pavilion'
    | 'observatory'
    | 'steam_tower'
    | 'turing_hall'
    | 'starship_pad'
    | 'colosseum'
    | 'academy_gate'
    | 'davinci_wing'
    | 'grand_library'
    | 'penicillin_clinic'
    | 'minimalist_cube'
    | 'imperial_palace'
    | 'nomad_tent'
    | 'printing_press';
}

export type TechNodeId =
  | 'fire_and_tools'
  | 'agriculture'
  | 'tribal_ritual'
  | 'bronze_metallurgy'
  | 'writing_chronicles'
  | 'city_state_law'
  | 'iron_and_waterwheel'
  | 'movable_type_academy'
  | 'silk_road_maritime'
  | 'steam_power'
  | 'enlightenment_constitution'
  | 'modern_public_health'
  | 'electricity_semiconductors'
  | 'universal_computing'
  | 'liquid_rocketry';

export interface TechNodeDef {
  id: TechNodeId;
  era: EraId;
  branch: 'gate' | 'left' | 'right';
  name: string;
  icon: string;
  description: string;
  prereqs: TechNodeId[];
  minYear: number;
  baseResearchYears: number;
  conditions: {
    minTech?: number;
    minProsperity?: number;
    minMilitary?: number;
    minStability?: number;
    minBuildings?: number;
  };
  acceleratorPersonalities: PersonalityTag[];
  acceleratorTags?: LegacyTagId[];
  advancesToEra?: EraId;
  rewardStats?: Partial<CityStats>;
  chronicleOnUnlock: string;
}

export type CivScarId =
  | 'war_ravaged'
  | 'plague_shadow'
  | 'cultural_rupture'
  | 'credit_collapse'
  | 'volcanic_winter'
  | 'quake_ruins'
  | 'factional_paranoia';

export interface ActiveCivScar {
  id: CivScarId;
  yearsLeft: number;
  sourceTitle: string;
  startedYear: number;
}

export interface CivScarDef {
  id: CivScarId;
  name: string;
  icon: string;
  defaultYears: number;
  penaltySummary: string;
  upsideSummary: string;
  cureHint: string;
  techMult?: number;
  prosperityMult?: number;
  militaryMult?: number;
  stabilityDelta?: number;
  techTreeSpeedMult?: number;
  bonusTechNodeId?: TechNodeId;
  draftChargeMult?: number;
  cureFigureIds?: string[];
  curePersonalities?: PersonalityTag[];
}

export type PolicyCategory = 'property' | 'trade' | 'finance' | 'governance';

export type PolicyId =
  | 'private_land_deed'
  | 'public_granary_ration'
  | 'salt_iron_monopoly'
  | 'strict_sea_ban'
  | 'free_trade_port'
  | 'tariff_protection_wall'
  | 'silver_reserve_standard'
  | 'central_bank_lender'
  | 'free_press_charter'
  | 'eight_hour_labor_law'
  | 'compute_tax_ubi';

export interface ActivePolicy {
  id: PolicyId;
  enactedYear: number;
  enactedEra: EraId;
  sourceTitle: string;
  entrenched?: boolean; // becomes true once persisted >= 25 years (百年祖制)
}

export interface PolicyDef {
  id: PolicyId;
  category: PolicyCategory;
  name: string;
  icon: string;
  summary: string;
  benefitText: string;
  costText: string;
  techDelta?: number; // additive delta e.g. +0.08 or -0.10
  prosperityDelta?: number;
  militaryDelta?: number;
  stabilityDelta?: number; // per-year flat delta
  monarchyStabilityDelta?: number; // extra stability drag when under monarchy/feudal
  techTreeSpeedDelta?: number;
  draftChargeDelta?: number;
}

export interface CivTagDef {
  id: CivTag;
  name: string;
  icon: string;
  opposite?: CivTag;
  benefitText: string;
  costText: string;
  techDelta?: number;
  prosperityDelta?: number;
  militaryDelta?: number;
  stabilityDelta?: number;
  monarchyStabilityDelta?: number;
  techTreeSpeedDelta?: number;
  draftChargeDelta?: number;
}

export interface ChoiceUnlockCondition {
  figureIds?: string[];
  personalities?: PersonalityTag[];
  legacyTags?: LegacyTagId[];
  regimes?: RegimeTag[];
  techNodes?: TechNodeId[];
  civTags?: CivTag[];
  policies?: PolicyId[];
  forbiddenPolicies?: PolicyId[];
  forbiddenCivTags?: CivTag[];
}

export interface DelayedEcho {
  id: string;
  eventId: string;
  triggerYear: number;
  originTitle: string;
}

export type DiplomacyPosture = 'friendly' | 'tense' | 'hostile';
export type CitizenMoraleTier = 'boom' | 'steady' | 'grumbling' | 'uprising';
export type CrisisTrack = 'raid' | 'diplomacy' | 'unrest';

export interface DiplomacyState {
  posture: DiplomacyPosture;
  blockadeYearsLeft: number;
  lastCrisisYear: number;
}

export interface EventGambleOutcome {
  weight: number;
  outcomeBadge: string;
  stats?: Partial<CityStats>;
  setRegime?: RegimeTag;
  addCivTag?: CivTag;
  removeCivTag?: CivTag;
  applyScar?: { id: CivScarId; years?: number };
  destroyAnyBuildingCount?: number;
  killActorRole?: 'primary' | 'secondary' | 'both' | 'random';
  killDeathCause?: string;
  citizenPopDelta?: number;
  citizenMoraleDelta?: number;
  diplomacyShift?: 'improve' | 'worsen' | 'hostile' | 'friendly';
  applyBlockadeYears?: number;
  clearBlockade?: boolean;
  triggerBorderBeacon?: boolean;
  citizenBoomYears?: number;
  citizenStrikeYears?: number;
  activeTechBoost?: number;
  techProgressPenalty?: number;
  grantDraftCharges?: number;
  setRelationType?: 'ally' | 'rival';
  raidDefeatDelta?: number;
  upgradeWonderRelay?: boolean;
  chronicleResult: string;
}

export interface EventChoiceEffect {
  stats?: Partial<CityStats>;
  setRegime?: RegimeTag;
  addCivTag?: CivTag;
  removeCivTag?: CivTag;
  enactPolicy?: PolicyId;
  repealPolicy?: PolicyId;
  repealPolicyCategory?: PolicyCategory;
  repealAnyEntrenched?: PolicyId[];
  buildWonderId?: string;
  unlockTechNodeId?: TechNodeId;
  techProgressBoost?: { nodeId: TechNodeId; amount: number };
  activeTechBoost?: number;
  scheduleEcho?: { eventId: string; delayYears: number };
  applyScar?: { id: CivScarId; years?: number };
  destroyHousingCount?: number;
  destroyAnyBuildingCount?: number;
  grantDraftCharges?: number;
  advanceEraBoost?: number;
  alchemyGamble?: boolean; // Qin Shi Huang repeatable immortality gamble
  killActorRole?: 'primary' | 'secondary' | 'both' | 'random';
  killDeathCause?: string;
  lifePenaltyAll?: number;
  lifePenaltyActor?: number;
  techProgressPenalty?: number;
  sacrificeWonder?: boolean;
  citizenPopDelta?: number;
  citizenMoraleDelta?: number;
  diplomacyShift?: 'improve' | 'worsen' | 'hostile' | 'friendly';
  applyBlockadeYears?: number;
  clearBlockade?: boolean;
  triggerBorderBeacon?: boolean;
  citizenBoomYears?: number;
  citizenStrikeYears?: number;
  setElectedLeaderRole?: 'primary' | 'secondary';
  clearElectedLeader?: boolean;
  setRelationType?: 'ally' | 'rival';
  raidDefeatDelta?: number;
  upgradeWonderRelay?: boolean;
  destroyTargetWonder?: boolean;
  gamble?: EventGambleOutcome[];
  chronicleResult: string;
}

export interface EventChoice {
  id: string;
  label: string;
  hint: string;
  unlockCondition?: ChoiceUnlockCondition;
  unlockBadge?: string;
  badgeTone?: 'figure' | 'policy' | 'repeal' | 'civtag';
  effect: EventChoiceEffect;
}

export interface ActorCastRule {
  preferredFigureIds?: string[];
  preferredPersonalities?: PersonalityTag[];
  forbiddenPersonalities?: PersonalityTag[];
  forbiddenFigureIds?: string[];
  fallbackLabel?: string;
}

export interface ActiveToastBanner {
  id: string;
  eventId: string;
  title: string;
  text: string;
  summaryHint: string;
  effect?: DisasterVfxType;
  tone?: 'disaster' | 'era' | 'death' | 'gamble' | 'citizen' | 'diplomacy';
  targetBuildingId?: string;
  targetTile?: { gx: number; gy: number };
  heroRescue?: { figureUid: string; icon: string; badgeText: string };
  year: number;
}

export interface EventDef {
  id: string;
  title: string;
  category: 'curated' | 'emergent' | 'crisis' | 'friction' | 'negative';
  rarity: Rarity;
  isNegative?: boolean;
  unavoidable?: boolean;
  toastOnly?: boolean;
  toastEffect?: DisasterVfxType;
  supersededByDisasterEngine?: boolean;
  repeatable?: boolean;
  minEra?: EraId;
  maxEra?: EraId;
  minYear?: number;
  minLivingPop?: number;
  minCitizenPop?: number;
  requiredTechNodeId?: TechNodeId;
  forbiddenTechNodeId?: TechNodeId;
  requiredFigureIds?: string[];
  optionalBonusFigureId?: string;
  requiredTags?: LegacyTagId[];
  requiredPersonalities?: PersonalityTag[];
  requireTwoPersonalities?: PersonalityTag[];
  requirePersonalityPair?: [PersonalityTag[], PersonalityTag[]];
  requireRulerRival?: boolean;
  requireAnyRival?: { minStrength?: number; requireInstigatorTag?: boolean };
  requireAgingRuler?: { minTenure: number; minAge: number };
  requireWonder?: boolean;
  requireUpgradableWonder?: boolean;
  requireWorkshop?: boolean;
  requiredRegime?: RegimeTag;
  forbiddenRegimes?: RegimeTag[];
  requiredCivTags?: CivTag[];
  forbiddenCivTags?: CivTag[];
  requiredPolicies?: PolicyId[];
  requiredEntrenchedPolicies?: PolicyId[];
  forbiddenPolicies?: PolicyId[];
  civTagChanceBonus?: Partial<Record<CivTag, number>>;
  policyChanceBonus?: Partial<Record<PolicyId, number>>;
  actorCast?: ActorCastRule;
  maxStability?: number;
  minStability?: number;
  minTech?: number;
  minMilitary?: number;
  minProsperity?: number;
  requireRivals?: boolean;
  wonderId?: string;
  chronicleTemplate: string; // supports {city}, {actorA}, {actorB}, {year}, {wonder}
  choices: EventChoice[];
}

export interface ActiveEventModal {
  eventId: string;
  title: string;
  category: EventDef['category'];
  rarity: Rarity;
  isNegative?: boolean;
  unavoidable?: boolean;
  toastOnly?: boolean;
  toastEffect?: DisasterVfxType;
  chronicleText: string;
  actorNames: string[];
  actorUids: string[];
  targetBuildingId?: string;
  choices: EventChoice[];
  isCrisis?: boolean;
}

export interface DraftOption {
  figureId: string;
  generation: number;
  displayName: string;
}

export interface DraftOffer {
  options: DraftOption[];
  rerolledCount: number;
  isEmergency?: boolean;
}

export interface EndingDef {
  id: string;
  title: string;
  subtitle: string;
  stampText: string;
  isHidden: boolean;
  isVictory: boolean;
  chronicleEpilogue: string;
}

export interface EndingOffer {
  endingId: string;
  title: string;
  subtitle: string;
  chronicleEpilogue: string;
}

export interface LegacyPerkDef {
  id: string;
  name: string;
  icon: string;
  description: string;
  unlockHint: string;
  isUnlocked: (meta: MetaSave) => boolean;
}

export interface LogEntry {
  id: string;
  year: number;
  era: EraId;
  kind: 'casual' | 'chronicle' | 'era' | 'death' | 'relation' | 'wonder';
  text: string;
  highlight?: boolean;
}

export interface RaidWarning {
  arrivalYear: number;
  estimatedPower: number;
  enemyName: string;
}

export interface EndingCause {
  headline: string;
  conditionMet: string;
  summary: string;
  advice: string;
  year: number;
}

export type RunSeedId =
  | 'maritime_hub'
  | 'border_frontier'
  | 'fertile_basin'
  | 'academy_crossroads'
  | 'volcanic_leyline'
  | 'ancient_ruins';

export interface RunSeedDef {
  id: RunSeedId;
  name: string;
  icon: string;
  tagline: string;
  buffText: string;
  twistText: string;
  startingStats?: Partial<CityStats>;
  startingMoraleDelta?: number;
  startingCitizenDelta?: number;
  startingDiplomacyPosture?: DiplomacyPosture;
  startingDraftChargesDelta?: number;
  techMult?: number;
  prosperityMult?: number;
  militaryMult?: number;
  draftChargeMult?: number;
  techTreeSpeedDelta?: number;
  disasterChanceMult?: number;
}

export interface CityState {
  cityName: string;
  year: number;
  era: EraId;
  stats: CityStats;
  regime: RegimeTag;
  civTags: CivTag[];
  regimeFlipCount: number;
  figures: FigureInstance[];
  appearedFigureIds: string[];
  figureAppearCount: Record<string, number>;
  buildings: BuildingInstance[];
  relations: Relation[];
  legacyMonuments: CityMonument[];
  triggeredEvents: string[];
  eventCooldowns: Record<string, number>;
  delayedEchoes: DelayedEcho[];
  activeScars: ActiveCivScar[];
  activePolicies: ActivePolicy[];
  wondersBuilt: string[];
  unlockedTechNodes: TechNodeId[];
  techProgress: Partial<Record<TechNodeId, number>>;
  logs: LogEntry[];
  draftCharges: number;
  draftProgress: number; // 0-100
  freeRerolls: number;
  activeDraft: DraftOffer | null;
  activeEvent: ActiveEventModal | null;
  activeToast?: ActiveToastBanner | null;
  pendingEvents: ActiveEventModal[];
  pendingEndingOffer: EndingOffer | null;
  dismissedEndings: string[];
  completedEndingId: string | null;
  endingCause?: EndingCause | null;
  stabilityCrisisUsed: boolean;
  startingTabletTag: LegacyTagId | null;
  startingPerkId: string | null;
  runSeedId?: RunSeedId | null;
  recentGenericEventIds?: string[];
  immortalCrossedEras: Record<string, number>; // uid -> count of eras survived while immortal
  poetryStreakYears: number;
  emptyTownYears: number;
  leaderlessYears: number;
  citizenPop: number;
  citizenMorale?: number;
  lastCitizenPopDelta?: number;
  citizenBoomYears?: number;
  citizenStrikeYears?: number;
  electedLeaderUid: string | null;
  lastElectionYear: number;
  lastCitizenSparkYear: number;
  lastRaidYear: number;
  raidDefeats: number;
  raidWarning?: RaidWarning | null;
  diplomacy?: DiplomacyState;
  lastCrisisYear?: number;
  lastCrisisTrack?: CrisisTrack | null;
  lastDisasterYear?: number;
  disasterCooldowns?: Partial<Record<DisasterId, number>>;
  eraCataclysmUsed?: Partial<Record<EraId, boolean>>;
  activeInteraction?: ActiveInteractionScene | null;
  lastInteractionYear?: number;
  recentSceneKeys?: string[];
  nextUid: number;
}

export interface MetaSave {
  version: number;
  runsCompleted: number;
  highestEra: EraId;
  seenFigureIds: string[];
  unlockedLegacyTags: LegacyTagId[];
  triggeredEventIds: string[];
  builtWonderIds: string[];
  unlockedEndingIds: string[];
  unlockedDestinyIds?: string[];
  recentEventIds?: string[];
  bestScore: number;
}
