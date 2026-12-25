import type { Locale } from '@/types/domain';

export interface Messages {
  sampleBanner: string;
  sampleFeedMeta: string;
  searchPlaceholder: string;
  reportIssue: string;
  allStatuses: string;
  allCategories: string;
  showRejected: string;
  overdueOnly: string;
  hazardsOnly: string;
  filters: string;
  clusterHint: string;
  issuesCount: string;
  activeCount: string;
  overdueBadge: string;
  hazardBadge: string;
  locationUnverified: string;
  votes: string;
  vote: string;
  upvoted: string;
  confirmFixed: string;
  notFixed: string;
  submitAppeal: string;
  cancel: string;
  appealReasonLabel: string;
  appealReasonPlaceholder: string;
  appealRequiredError: string;
  photosTitle: string;
  beforeLabel: string;
  afterLabel: string;
  noPhotoLabel: string;
  sampleRuleNote: string;
  localDemoLabel: string;
  resetDemo: string;
  close: string;
  tabMap: string;
  tabFeed: string;
  tabDetail: string;
  wardLabel: string;
  zoneLabel: string;
  departmentLabel: string;
  reportedLabel: string;
  timelineTitle: string;
  selectHint: string;
  emptyTitle: string;
  emptyBody: string;
  clearFilters: string;
  loadingTitle: string;
  loadingBody: string;
  offlineTitle: string;
  offlineBody: string;
  draftSavedLabel: string;
  draftsCountLabel: string;
  errorTitle: string;
  errorBody: string;
  retry: string;
  stateNormal: string;
  stateEmpty: string;
  stateLoading: string;
  stateOffline: string;
  stateError: string;
  daysAgo: string;
  today: string;
  sampleTranslation: string;
  phaseNote: string;
  switchToLight: string;
  switchToDark: string;
  switchLanguage: string;
  openDetails: string;
  // Report Flow
  reportTitle: string;
  reportSubtitle: string;
  reportCategoryLabel: string;
  reportTitleLabel: string;
  reportTitlePlaceholder: string;
  reportDescLabel: string;
  reportDescPlaceholder: string;
  reportHazardLabel: string;
  reportPinTitle: string;
  reportPickOnMap: string;
  reportPickingHint: string;
  reportDonePicking: string;
  reportUseMyLocation: string;
  reportLocating: string;
  reportLocationFailed: string;
  reportManualFallback: string;
  reportDerivedWardLabel: string;
  reportSampleBoundaryNote: string;
  reportOutOfBoundsWarning: string;
  reportDuplicatesTitle: string;
  reportDuplicatesBody: string;
  reportMetersAway: string;
  reportUpvoteInstead: string;
  reportSubmitSeparate: string;
  reportPhotoTitle: string;
  reportPhotoRequiredHint: string;
  reportPhotoOptionalHint: string;
  reportTakeOrUploadPhoto: string;
  reportAttachSamplePhoto: string;
  reportRemovePhoto: string;
  reportCompressing: string;
  reportPhotoError: string;
  reportSubmitBtn: string;
  reportSaveDraftBtn: string;
  reportSaveDraftOfflineBtn: string;
  reportOfflineAutoNote: string;
  reportDraftSavedToast: string;
  reportCreatedToast: string;
  reportValidationTitle: string;
  reportValidationDesc: string;
  reportValidationPin: string;
  reportValidationPhoto: string;
  // Saved drafts drawer
  savedDraftsBtn: string;
  savedDraftsTitle: string;
  savedDraftsEmpty: string;
  draftResumeBtn: string;
  draftDeleteBtn: string;
  draftSubmitBtn: string;
  draftOfflineNote: string;
  draftPhotoAttached: string;
  draftNoPhoto: string;
}

export const MESSAGES: Record<Locale, Messages> = {
  en: {
    sampleBanner: 'Sample data — not official records',
    sampleFeedMeta: 'Sample feed · Chennai',
    searchPlaceholder: 'Search street, ward, or ID…',
    reportIssue: 'Report issue',
    allStatuses: 'All active',
    allCategories: 'All categories',
    showRejected: 'Show rejected',
    overdueOnly: 'Overdue',
    hazardsOnly: 'Safety hazards',
    filters: 'Filters',
    clusterHint: 'Octagonal GRP badge shows issue count (distinct from vote badges)',
    issuesCount: 'issues',
    activeCount: 'active',
    overdueBadge: 'Overdue',
    hazardBadge: 'Safety hazard',
    locationUnverified: 'Location unverified',
    votes: 'votes',
    vote: 'Upvote',
    upvoted: 'Upvoted',
    confirmFixed: 'Confirm fixed',
    notFixed: 'Not fixed',
    submitAppeal: 'Submit appeal',
    cancel: 'Cancel',
    appealReasonLabel: 'Why is this not fixed?',
    appealReasonPlaceholder: 'Describe what still needs work (e.g., patch sank after rain)',
    appealRequiredError: 'Please enter a short reason before submitting an appeal.',
    photosTitle: 'Evidence photos',
    beforeLabel: 'Before',
    afterLabel: 'After',
    noPhotoLabel: 'No photo submitted (optional for service issue)',
    sampleRuleNote:
      '(sample rule — proposed): reporter "No" or 3 upvoters opens an appeal. 7 days with no reply closes as uncontested, with 14 more days to appeal.',
    localDemoLabel: 'Local demo actions — changes stay in this session.',
    resetDemo: 'Reset demo',
    close: 'Close',
    tabMap: 'Map',
    tabFeed: 'Feed',
    tabDetail: 'Detail',
    wardLabel: 'Ward',
    zoneLabel: 'Zone',
    departmentLabel: 'Department',
    reportedLabel: 'Reported',
    timelineTitle: 'History timeline',
    selectHint: 'Select a pin on the map or an item in the feed to inspect it.',
    emptyTitle: 'No issues match these filters',
    emptyBody: 'Clear a filter or search term to see Chennai sample issues.',
    clearFilters: 'Clear filters',
    loadingTitle: 'Loading Chennai map issues…',
    loadingBody: 'Preparing ward pins and clusters.',
    offlineTitle: 'Offline mode',
    offlineBody: 'Saved on device — not submitted until you reconnect.',
    draftSavedLabel: 'Saved on device — not submitted',
    draftsCountLabel: 'local drafts',
    errorTitle: 'Could not load issue list',
    errorBody: 'Simulated error preview — retry restores the feed without resetting the map.',
    retry: 'Retry',
    stateNormal: 'Normal',
    stateEmpty: 'Empty',
    stateLoading: 'Loading',
    stateOffline: 'Offline',
    stateError: 'Error',
    daysAgo: 'd ago',
    today: 'Today',
    sampleTranslation: 'Sample translation',
    phaseNote: 'Full Complaint Detail actions & Report Flow arrive in the next Phase 1 step.',
    switchToLight: 'Switch to light mode',
    switchToDark: 'Switch to dark mode',
    switchLanguage: 'Switch language',
    openDetails: 'Inspect',
    reportTitle: 'Report issue',
    reportSubtitle: 'Place pin on map · Ward derived automatically',
    reportCategoryLabel: 'Category',
    reportTitleLabel: 'Short title',
    reportTitlePlaceholder: 'e.g., Deep pothole near bus bay',
    reportDescLabel: 'Description',
    reportDescPlaceholder: 'Describe what citizens or ward staff should look for',
    reportHazardLabel: 'Immediate safety hazard',
    reportPinTitle: 'Pin location',
    reportPickOnMap: 'Adjust pin on map',
    reportPickingHint: 'Click or tap anywhere on the map to place the pin, or drag the target marker.',
    reportDonePicking: 'Done adjusting',
    reportUseMyLocation: 'Use my location',
    reportLocating: 'Getting GPS…',
    reportLocationFailed: 'Could not read device GPS. Place pin on the map manually.',
    reportManualFallback: 'Manual / poor GPS (mark location unverified)',
    reportDerivedWardLabel: 'Derived ward & zone',
    reportSampleBoundaryNote: 'Sample boundary lookup (GCC GeoJSON import next)',
    reportOutOfBoundsWarning: 'Pin looks outside Chennai sample bounds — nearest ward shown.',
    reportDuplicatesTitle: 'Nearby active issues of this category (within 50 m)',
    reportDuplicatesBody: 'Consider upvoting an existing issue instead of creating a duplicate.',
    reportMetersAway: 'm away',
    reportUpvoteInstead: 'Upvote instead',
    reportSubmitSeparate: 'Submit as separate issue',
    reportPhotoTitle: 'Evidence photo',
    reportPhotoRequiredHint: 'Required for visible civic issues (compressed on device, max 1280px).',
    reportPhotoOptionalHint: 'Optional for service issues (water supply, power cut).',
    reportTakeOrUploadPhoto: 'Take or upload photo',
    reportAttachSamplePhoto: 'Attach sample photo (demo)',
    reportRemovePhoto: 'Remove',
    reportCompressing: 'Compressing photo…',
    reportPhotoError: 'Could not process image. Please try another photo.',
    reportSubmitBtn: 'Submit report',
    reportSaveDraftBtn: 'Save draft',
    reportSaveDraftOfflineBtn: 'Save draft on device',
    reportOfflineAutoNote: 'You are offline — submitting will save this report and photo on your device.',
    reportDraftSavedToast: 'Saved on device — not submitted',
    reportCreatedToast: 'Report submitted (local demo)',
    reportValidationTitle: 'Please enter a short issue title.',
    reportValidationDesc: 'Please enter a brief description.',
    reportValidationPin: 'Please place a pin on the map or use your location.',
    reportValidationPhoto: 'A photo is required for this visible issue category.',
    savedDraftsBtn: 'Drafts',
    savedDraftsTitle: 'Saved drafts on device',
    savedDraftsEmpty: 'No drafts saved on this device.',
    draftResumeBtn: 'Resume',
    draftDeleteBtn: 'Delete',
    draftSubmitBtn: 'Submit now',
    draftOfflineNote: 'Reconnect to submit drafts.',
    draftPhotoAttached: 'Photo attached',
    draftNoPhoto: 'No photo'
  },
  ta: {
    sampleBanner: 'மாதிரி தரவு — அதிகாரப்பூர்வ பதிவுகள் அல்ல',
    sampleFeedMeta: 'மாதிரி பதிவுகள் · சென்னை',
    searchPlaceholder: 'தெரு, வார்டு அல்லது எண் தேடு…',
    reportIssue: 'புகார் அளி',
    allStatuses: 'செயலில் உள்ளவை',
    allCategories: 'அனைத்து வகைகள்',
    showRejected: 'நிராகரிக்கப்பட்டவை',
    overdueOnly: 'தாமதம்',
    hazardsOnly: 'பாதுகாப்பு ஆபத்து',
    filters: 'வடிகட்டி',
    clusterHint: 'GRP குழு பேட்ஜ் புகார் எண்ணிக்கையைக் காட்டும்',
    issuesCount: 'புகார்கள்',
    activeCount: 'செயலில்',
    overdueBadge: 'தாமதம்',
    hazardBadge: 'பாதுகாப்பு ஆபத்து',
    locationUnverified: 'இடம் சரிபார்க்கப்படவில்லை',
    votes: 'வாக்குகள்',
    vote: 'ஆதரி',
    upvoted: 'ஆதரித்தது',
    confirmFixed: 'சரியாகியது',
    notFixed: 'சரியாகவில்லை',
    submitAppeal: 'மேல்முறையீடு அனுப்பு',
    cancel: 'ரத்து செய்',
    appealReasonLabel: 'ஏன் இன்னும் சரியாகவில்லை?',
    appealReasonPlaceholder: 'எஞ்சியுள்ள பிரச்சினையைச் சுருக்கமாக எழுதவும்',
    appealRequiredError: 'மேல்முறையீடு அனுப்பும் முன் சுருக்கமான காரணத்தை எழுதவும்.',
    photosTitle: 'ஆதாரப் புகைப்படங்கள்',
    beforeLabel: 'முன்பு',
    afterLabel: 'பின்பு',
    noPhotoLabel: 'புகைப்படம் இல்லை (சேவைப் புகாருக்கு கட்டாயமில்லை)',
    sampleRuleNote:
      '(மாதிரி விதி — பரிந்துரை): புகார்தாரர் "சரியாகவில்லை" அல்லது 3 ஆதரவாளர்கள் மேல்முறையீட்டைத் திறக்கலாம். 7 நாட்கள் பதில் இல்லையெனில் முடித்து, 14 நாட்கள் மேல்முறையீடு வாய்ப்பு.',
    localDemoLabel: 'உள்ளூர் மாதிரி செயல் — இந்த அமர்வில் மட்டுமே சேமிக்கப்படும்.',
    resetDemo: 'மீட்டமை',
    close: 'மூடு',
    tabMap: 'வரைபடம்',
    tabFeed: 'பதிவுகள்',
    tabDetail: 'விவரம்',
    wardLabel: 'வார்டு',
    zoneLabel: 'மண்டலம்',
    departmentLabel: 'துறை',
    reportedLabel: 'பதிவு தேதி',
    timelineTitle: 'நடவடிக்கை வரலாறு',
    selectHint: 'வரைபடப் பின்னை அல்லது பட்டியல் பதிவைத் தேர்ந்தெடுக்கவும்.',
    emptyTitle: 'இந்த வடிகட்டலுக்கு புகார்கள் இல்லை',
    emptyBody: 'வடிகட்டல் அல்லது தேடலை நீக்கி மாதிரி புகார்களைக் காணவும்.',
    clearFilters: 'வடிகட்டல் நீக்கு',
    loadingTitle: 'சென்னை வரைபடப் புகார்கள் ஏற்றப்படுகின்றன…',
    loadingBody: 'மாதிரி வார்டு பதிவுகள் தயாராகின்றன.',
    offlineTitle: 'ஆஃப்லைன் நிலை',
    offlineBody: 'சாதனத்தில் சேமிக்கப்பட்டது — இணையம் வந்த பின்னரே சமர்ப்பிக்கப்படும்.',
    draftSavedLabel: 'சாதனத்தில் சேமிக்கப்பட்டது — சமர்ப்பிக்கப்படவில்லை',
    draftsCountLabel: 'உள்ளூர் வரைவுகள்',
    errorTitle: 'புகார் பட்டியலை ஏற்ற முடியவில்லை',
    errorBody: 'மீண்டும் முயற்சிக்கவும்; வரைபட நிலை பாதுகாக்கப்படும்.',
    retry: 'மீண்டும் முயற்சி',
    stateNormal: 'இயல்பு',
    stateEmpty: 'காலி',
    stateLoading: 'ஏற்றுகிறது',
    stateOffline: 'ஆஃப்லைன்',
    stateError: 'பிழை',
    daysAgo: 'நாள் முன்பு',
    today: 'இன்று',
    sampleTranslation: 'மாதிரி மொழிபெயர்ப்பு',
    phaseNote: 'முழு புகார் நடவடிக்கைகளும் புகார் படிவமும் அடுத்த கட்டத்தில் சேர்க்கப்படும்.',
    switchToLight: 'ஒளி பயன்முறைக்கு மாற்று',
    switchToDark: 'இருள் பயன்முறைக்கு மாற்று',
    switchLanguage: 'மொழியை மாற்று',
    openDetails: 'பார்',
    reportTitle: 'புகார் அளி',
    reportSubtitle: 'வரைபடத்தில் பின் வைக்கவும் · வார்டு தானாக கண்டறியப்படும்',
    reportCategoryLabel: 'வகை',
    reportTitleLabel: 'சுருக்கமான தலைப்பு',
    reportTitlePlaceholder: 'எ.கா., பேருந்து நிறுத்தம் அருகே சாலை குழி',
    reportDescLabel: 'விவரம்',
    reportDescPlaceholder: 'குடிமக்களும் வார்டு பணியாளர்களும் கவனிக்க வேண்டியதை எழுதவும்',
    reportHazardLabel: 'உடனடி பாதுகாப்பு ஆபத்து',
    reportPinTitle: 'பின் இடம்',
    reportPickOnMap: 'வரைபடத்தில் பின் அமை',
    reportPickingHint: 'பின் வைக்க வரைபடத்தைத் தட்டவும் அல்லது குறியை நகர்த்தவும்.',
    reportDonePicking: 'அமைப்பு முடிந்தது',
    reportUseMyLocation: 'என் இடத்தைப் பயன்படுத்து',
    reportLocating: 'GPS பெறுகிறது…',
    reportLocationFailed: 'GPS பெற முடியவில்லை. வரைபடத்தில் பின் வைக்கவும்.',
    reportManualFallback: 'கையேடு / பலவீனமான GPS (இடம் சரிபார்க்கப்படவில்லை)',
    reportDerivedWardLabel: 'கண்டறியப்பட்ட வார்டு & மண்டலம்',
    reportSampleBoundaryNote: 'மாதிரி எல்லை தேடல் (GCC GeoJSON அடுத்த கட்டம்)',
    reportOutOfBoundsWarning: 'சென்னை மாதிரி எல்லைக்கு வெளியே — அருகிலுள்ள வார்டு காட்டப்பட்டுள்ளது.',
    reportDuplicatesTitle: '50 மீட்டருக்குள் உள்ள இதே வகை புகார்கள்',
    reportDuplicatesBody: 'நகல் புகார் அளிப்பதற்குப் பதிலாக உள்ளதை ஆதரிக்கவும்.',
    reportMetersAway: 'மீ தூரம்',
    reportUpvoteInstead: 'இதை ஆதரி',
    reportSubmitSeparate: 'தனிப் புகாராக சமர்ப்பி',
    reportPhotoTitle: 'ஆதாரப் புகைப்படம்',
    reportPhotoRequiredHint: 'கண்ணுக்குத் தெரியும் புகார்களுக்கு கட்டாயம் (அதிகபட்சம் 1280px).',
    reportPhotoOptionalHint: 'சேவைப் புகார்களுக்கு கட்டாயமில்லை (குடிநீர், மின்வெட்டு).',
    reportTakeOrUploadPhoto: 'புகைப்படம் எடு / பதிவேற்று',
    reportAttachSamplePhoto: 'மாதிரி புகைப்படம் சேர் (டெமோ)',
    reportRemovePhoto: 'நீக்கு',
    reportCompressing: 'சுருக்கப்படுகிறது…',
    reportPhotoError: 'படத்தைச் செயலாக்க முடியவில்லை. வேறு படத்தை முயற்சிக்கவும்.',
    reportSubmitBtn: 'புகாரை சமர்ப்பி',
    reportSaveDraftBtn: 'வரைவாக சேமி',
    reportSaveDraftOfflineBtn: 'சாதனத்தில் வரைவாக சேமி',
    reportOfflineAutoNote: 'ஆஃப்லைனில் உள்ளீர்கள் — புகைப்படத்துடன் சாதனத்தில் சேமிக்கப்படும்.',
    reportDraftSavedToast: 'சாதனத்தில் சேமிக்கப்பட்டது — சமர்ப்பிக்கப்படவில்லை',
    reportCreatedToast: 'புகார் சமர்ப்பிக்கப்பட்டது (உள்ளூர் மாதிரி)',
    reportValidationTitle: 'சுருக்கமான தலைப்பை உள்ளிடவும்.',
    reportValidationDesc: 'சுருக்கமான விவரத்தை உள்ளிடவும்.',
    reportValidationPin: 'வரைபடத்தில் பின் வைக்கவும் அல்லது GPS பயன்படுத்தவும்.',
    reportValidationPhoto: 'இந்த வகைப் புகாருக்கு புகைப்படம் கட்டாயம்.',
    savedDraftsBtn: 'வரைவுகள்',
    savedDraftsTitle: 'சாதனத்தில் சேமிக்கப்பட்ட வரைவுகள்',
    savedDraftsEmpty: 'இந்த சாதனத்தில் வரைவுகள் இல்லை.',
    draftResumeBtn: 'தொடர்',
    draftDeleteBtn: 'நீக்கு',
    draftSubmitBtn: 'இப்போது சமர்ப்பி',
    draftOfflineNote: 'சமர்ப்பிக்க இணையத்தில் இணையவும்.',
    draftPhotoAttached: 'புகைப்படம் உள்ளது',
    draftNoPhoto: 'புகைப்படம் இல்லை'
  }
};
