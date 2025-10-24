/* ==========================================================================
   MUSICAL CONSTANTS
   ========================================================================== */

export const NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

export const CIRCLE_OF_FIFTHS = [
    'C', 'G', 'D', 'A', 'E', 'B', 
    'F# / Gb', 'C# / Db', 'G# / Ab', 'D# / Eb', 'A# / Bb', 'F'
];

export const INTERVAL_SEMITONES = {
    'R': 0,
    'm2': 1, 'b2': 1,
    'M2': 2, '2': 2,
    'm3': 3, 'b3': 3,
    'M3': 4, '3': 4,
    'P4': 5, '4': 5,
    '#4': 6,
    'b5': 6,
    'P5': 7, '5': 7,
    '#5': 8,
    'm6': 8, 'b6': 8,
    'M6': 9, '6': 9,
    '#6': 10,
    'bb7': 9,
    'm7': 10, 'b7': 10,
    'M7': 11, '7': 11,
    'P8': 12,
    'b9': 1,
    '9': 2,
    '#9': 3,
    '11': 5,
    '#11': 6,
    'b13': 8,
    '13': 9
};

/* ==========================================================================
   ID GENERATION
   ========================================================================== */

const existingIds = new Set();
/**
 * Simple hash function for a string.
 * @param {string} str The string to hash.
 * @returns {number} A 32-bit integer hash.
 */
function simpleHash(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0; // Convert to 31-bit integer
  }
  return Math.abs(hash);
}

/**
 * Generates a unique 5-character base36 ID from a string.
 * @param {string} str The string to generate an ID for.
 * @returns {string} A unique 5-character ID.
 */
function generateIdFromString(str) {
    const maxIdValue = Math.pow(36, 5) - 1;
    let hash = simpleHash(str);
    let id = '';
    do {
        let num = hash % maxIdValue;
        id = num.toString(36).padStart(5, '0');
        hash++; // Increment hash to find a new ID on collision
    } while(existingIds.has(id));
    existingIds.add(id);
    return id;
}


/* ==========================================================================
   DICE FACES & PRACTICE PARAMETERS
   ========================================================================== */

export const faces1 = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
export const faces2 = ['C', 'C# / Db', 'D', 'D# / Eb', 'E', 'F', 'F# / Gb', 'G', 'G# / Ab', 'A', 'A# / Bb', 'B'];
export const faces3 = ['R', 'm2', 'M2', 'm3', 'M3', 'P4', 'b5', 'P5', 'm6', 'M6', 'm7', 'M7'];
export const faces4 = Array.from({length: 16}, (_, i) => i + 1);
export const startFrets = Array.from({length: 13}, (_, i) => i);

/* ==========================================================================
   TUNINGS
   ========================================================================== */

export const TUNINGS = {
    // Standard tunings
    '6-string-standard': ['E', 'A', 'D', 'G', 'B', 'E'],
    '6-string-drop-d': ['D', 'A', 'D', 'G', 'B', 'E'],
    '6-string-dadgad': ['D', 'A', 'D', 'G', 'A', 'D'],
    '6-string-open-g': ['D', 'G', 'D', 'G', 'B', 'D'],
    '7-string-standard': ['B', 'E', 'A', 'D', 'G', 'B', 'E'],
    '8-string-standard': ['F#', 'B', 'E', 'A', 'D', 'G', 'B', 'E'],
    '4-string-bass-standard': ['E', 'A', 'D', 'G'],
    '5-string-standard-guitar': ['E', 'A', 'D', 'G', 'B'],
    '4-string-ukulele-standard': ['G', 'C', 'E', 'A'],
    '4-string-mandolin-standard': ['G', 'D', 'A', 'E'],
    '5-string-bass-standard': ['B', 'E', 'A', 'D', 'G'],
};

// Generate 1-string tunings for all keys
faces2.forEach(note => {
    const keyName = `1-string-${note.replace(' / ', '-').replace('#', '-sharp')}`;
    TUNINGS[keyName] = [note.split(' ')[0]];
});

// Generate 2-string pair tunings based on standard 6-string tuning
const standard6 = TUNINGS['6-string-standard'];
const stringNotes = { 6: standard6[0], 5: standard6[1], 4: standard6[2], 3: standard6[3], 2: standard6[4], 1: standard6[5] };

for (let i = 6; i > 1; i--) {
    for (let j = i - 1; j >= 1; j--) {
        const key = `pair-${i}-and-${j}`;
        TUNINGS[key] = [stringNotes[i], stringNotes[j]];
    }
}

// Generate 3-string set tunings
for (let i = 6; i > 2; i--) {
    for (let j = i - 1; j > 1; j--) {
        for (let k = j - 1; k >= 1; k--) {
            const key = `3-string-set-${i}-${j}-${k}`;
            TUNINGS[key] = [stringNotes[i], stringNotes[j], stringNotes[k]];
        }
    }
}

/* ==========================================================================
   CHORDS
   ========================================================================== */

export const chords = [
    { name: 'Major', intervals: 'R, M3, P5' },
    { name: 'Minor', intervals: 'R, m3, P5' },
    { name: 'Diminished', intervals: 'R, m3, b5' },
    { name: 'Augmented', intervals: 'R, M3, #5' },
    { name: 'Major 7th', intervals: 'R, M3, P5, M7' },
    { name: 'Minor 7th', intervals: 'R, m3, P5, m7' },
    { name: 'Dominant 7th', intervals: 'R, M3, P5, m7' },
    { name: 'Diminished 7th', intervals: 'R, m3, b5, bb7' },
    { name: 'Half-diminished 7th', intervals: 'R, m3, b5, m7' },
    { name: 'Major 6th', intervals: 'R, M3, P5, M6' },
    { name: 'Minor 6th', intervals: 'R, m3, P5, M6' },
    { name: 'Suspended 2nd', intervals: 'R, M2, P5' },
    { name: 'Suspended 4th', intervals: 'R, P4, P5' },
    { name: 'Dominant 7th sus 4th', intervals: 'R, P4, P5, m7' },
    { name: 'Dominant 9th', intervals: 'R, M3, P5, m7, M9' },
    { name: 'Major 9th', intervals: 'R, M3, P5, M7, M9' },
    { name: 'Minor 9th', intervals: 'R, m3, P5, m7, M9' },
    { name: 'Add 9', intervals: 'R, M3, P5, M9' },
    { name: 'Minor-Major 7th', intervals: 'R, m3, P5, M7' },
    { name: 'Dominant 11th', intervals: 'R, M3, P5, m7, P11' },
    { name: 'Major 11th', intervals: 'R, M3, P5, M7, P11' },
    { name: 'Minor 11th', intervals: 'R, m3, P5, m7, P11' },
    { name: 'Dominant 13th', intervals: 'R, M3, P5, m7, M13' },
    { name: 'Major 13th', intervals: 'R, M3, P5, M7, M13' },
    { name: 'Minor 13th', intervals: 'R, m3, P5, m7, M13' },
    { name: 'Dominant 7th #9', intervals: 'R, M3, P5, m7, #9' },
    { name: 'Dominant 7th b9', intervals: 'R, M3, P5, m7, b9' },
    { name: 'Dominant 7th #5', intervals: 'R, M3, #5, m7' },
    { name: 'Dominant 7th b5', intervals: 'R, M3, b5, m7' },
    { name: '6/9 Chord', intervals: 'R, M3, P5, M6, M9' },
    { name: 'Power Chord', intervals: 'R, P5' },
    { name: 'Major 7th #11', intervals: 'R, M3, P5, M7, #11' },
    { name: 'Dominant 7th b13', intervals: 'R, M3, P5, m7, b13' },
    { name: 'Minor 9th b5', intervals: 'R, m3, b5, m7, M9' },
    { name: 'Augmented 7th', intervals: 'R, M3, #5, m7' }
];

// Add unique IDs to chords
chords.forEach(chord => {
    chord.id = generateIdFromString(chord.name);
});

/* ==========================================================================
   SCALES
   ========================================================================== */

export const scales = [
    // Major & Natural Minor
    { name: 'Major (Ionian)', intervals: 'R, M2, M3, P4, P5, M6, M7', commonChords: 'I, ii, iii, IV, V, vi, vii°' },
    { name: 'Natural Minor (Aeolian)', intervals: 'R, M2, m3, P4, P5, m6, m7', commonChords: 'i, ii°, bIII, iv, v, bVI, bVII' },
    
    // Minor Scale Variations
    { name: 'Harmonic Minor', intervals: 'R, M2, m3, P4, P5, m6, M7', commonChords: 'i(maj7), ii°, bIII+, iv, V, bVI, vii°' },
    { name: 'Melodic Minor', intervals: 'R, M2, m3, P4, P5, M6, M7', commonChords: 'i(maj7), ii, bIII+, IV, V, vi°, vii°' },
    
    // Modal Scales
    { name: 'Dorian', intervals: 'R, M2, m3, P4, P5, M6, m7', commonChords: 'i, ii, bIII, IV, v, vi°, bVII' },
    { name: 'Phrygian', intervals: 'R, m2, m3, P4, P5, m6, m7', commonChords: 'i, bII, bIII, iv, v°, bVI, bvii' },
    { name: 'Lydian', intervals: 'R, M2, M3, #4, P5, M6, M7', commonChords: 'I, II, iii, #iv°, V, vi, vii' },
    { name: 'Mixolydian', intervals: 'R, M2, M3, P4, P5, M6, m7', commonChords: 'I, ii, iii°, IV, v, vi, bVII' },
    { name: 'Locrian', intervals: 'R, m2, m3, P4, b5, m6, m7', commonChords: 'i°, bII, biii, iv, bV, bVI, bvii' },
    
    // Pentatonic Scales
    { name: 'Major Pentatonic', intervals: 'R, M2, M3, P5, M6' },
    { name: 'Minor Pentatonic', intervals: 'R, m3, P4, P5, m7' },
    { name: 'Blues', intervals: 'R, m3, P4, b5, P5, m7' },
    
    // Symmetrical Scales
    { name: 'Whole Tone', intervals: 'R, M2, M3, #4, #5, #6' },
    { name: 'Chromatic', intervals: 'All 12 notes' },
    { name: 'Octatonic (W-H)', intervals: 'R, M2, m3, P4, b5, m6, M6, m7' },
    { name: 'Octatonic (H-W)', intervals: 'R, m2, m3, M3, b5, P5, M6, m7' },
    
    // Jazz & Altered Scales
    { name: 'Lydian Dominant', intervals: 'R, M2, M3, #4, P5, M6, m7' },
    { name: 'Phrygian Dominant', intervals: 'R, m2, M3, P4, P5, m6, m7' },
    { name: 'Altered (Super Locrian)', intervals: 'R, b2, b3, b4, b5, b6, b7' },
    
    // Exotic Scales
    { name: 'Hungarian Minor', intervals: 'R, M2, m3, #4, P5, m6, M7' },
    { name: 'Neapolitan Major', intervals: 'R, m2, m3, P4, P5, M6, M7' },
    { name: 'Neapolitan Minor', intervals: 'R, m2, m3, P4, P5, m6, M7' },
    { name: 'Enigmatic', intervals: 'R, m2, M3, #4, #5, #6, M7' },
    { name: 'Double Harmonic Major', intervals: 'R, m2, M3, P4, P5, m6, M7' },
    { name: 'Persian', intervals: 'R, m2, M3, P4, b5, m6, M7' },
    { name: 'Byzantine', intervals: 'R, m2, M3, P4, P5, m6, M7' },
    
    // Asian Scales
    { name: 'Hirajoshi', intervals: 'R, M2, m3, P5, m6' },
    { name: 'Insen', intervals: 'R, m2, P4, P5, m7' },
    { name: 'Iwato', intervals: 'R, m2, P4, b5, m7' },
    { name: 'Kumoi', intervals: 'R, M2, m3, P5, M6' },
    { name: 'Yo', intervals: 'R, M2, P4, P5, M6' },
    { name: 'Pelog', intervals: 'R, m2, m3, P5, m6' },
    
    // Additional Modal Variations
    { name: 'Lydian Augmented', intervals: 'R, M2, M3, #4, #5, M6, M7' },
    { name: 'Ionian Augmented', intervals: 'R, M2, M3, P4, #5, M6, M7' },
    { name: 'Mixolydian b6', intervals: 'R, M2, M3, P4, P5, m6, m7' },
    { name: 'Aeolian Dominant', intervals: 'R, M2, M3, P4, P5, m6, m7' },
    { name: 'Locrian #2', intervals: 'R, M2, m3, P4, b5, m6, m7' },
    { name: 'Mixolydian #11', intervals: 'R, M2, M3, #4, P5, M6, m7' },
    { name: 'Lydian b7', intervals: 'R, M2, M3, #4, P5, M6, m7' },
    { name: 'Dorian #4', intervals: 'R, M2, m3, #4, P5, M6, m7' },
    { name: 'Phrygian #6', intervals: 'R, m2, m3, P4, P5, M6, m7' },
    
    // Bebop Scales
    { name: 'Bebop Dominant', intervals: 'R, M2, M3, P4, P5, M6, m7, M7' },
    { name: 'Bebop Major', intervals: 'R, M2, M3, P4, P5, m6, M6, M7' },
    { name: 'Bebop Minor (Dorian)', intervals: 'R, M2, m3, M3, P4, P5, M6, m7' },
    { name: 'Bebop Minor (Melodic)', intervals: 'R, M2, m3, P4, P5, M6, m7, M7' },
    
    // Other Scales
    { name: 'Nine-Tone Scale', intervals: 'R, M2, m3, M3, P4, P5, m6, M6, M7' },
    { name: 'Prometheus', intervals: 'R, M2, M3, #4, M6, m7' },
    { name: 'Tristan', intervals: 'R, m3, #4, M6, m7' },
    { name: 'Ukrainian Dorian', intervals: 'R, M2, m3, #4, P5, M6, m7' },
    { name: 'Spanish 8-tone', intervals: 'R, m2, m3, M3, P4, b5, m6, m7' },
    { name: 'Algerian', intervals: 'R, M2, m3, #4, P5, m6, M7' },
    { name: 'Arabic', intervals: 'R, M2, M3, P4, P5, m6, m7', commonChords: 'I, iimaj7, iiim7, IVmaj7, V7, bVImaj7, bviim7' },
    { name: 'Gypsy', intervals: 'R, m2, M3, P4, P5, m6, M7' },
    { name: 'Hawaiian', intervals: 'R, M2, m3, P4, P5, M6, M7', commonChords: 'I, iim, iii, IV, V, vi, vii' },
    { name: 'Hindu', intervals: 'R, M2, M3, P4, P5, m6, m7', commonChords: 'I, ii, iii, IV, v, bVI, bVII' },
    { name: 'Japanese (A)', intervals: 'R, M2, P4, P5, m7', commonChords: 'i, iisus4, bIIImaj7, iv, v' },
    { name: 'Japanese (B)', intervals: 'R, m2, P4, P5, m6', commonChords: 'i, bIImaj7, iiisus4, iv, V' },
    { name: 'Jewish (Adonai Malakh)', intervals: 'R, M2, M3, #4, P5, M6, M7' },
    { name: 'Oriental', intervals: 'R, m2, M3, P4, b5, M6, m7' },
    { name: 'Romanian Minor', intervals: 'R, M2, m3, #4, P5, M6, m7' },
    { name: 'Russian Minor', intervals: 'R, M2, m3, P4, P5, m6, M7' },
    { name: 'Balinese', intervals: 'R, m2, m3, P5, m6' },
    { name: 'Egyptian', intervals: 'R, M2, P4, P5, m7' },
    { name: 'Eight Tone Spanish', intervals: 'R, m2, m3, M3, P4, b5, m6, m7' },
    { name: 'Ethiopian', intervals: 'R, M2, m3, P4, P5, m6, m7' },
    { name: 'Gong', intervals: 'R, M2, M3, P5, M6' },
    { name: 'Javanese', intervals: 'R, M2, M3, P4, P5, M6, m7' },
    { name: 'Leading Whole Tone', intervals: 'R, M2, M3, #4, #5, #6, m7' },
    { name: 'Mongolian', intervals: 'R, M2, M3, P5, M6' },
    { name: 'Scriabin', intervals: 'R, m2, M3, P5, M6' },
    
    // Interval "Scales"
    { name: 'Root', intervals: 'R' },
    { name: 'Minor Second Interval', intervals: 'R, m2' },
    { name: 'Major Second Interval', intervals: 'R, M2' },
    { name: 'Minor Third Interval', intervals: 'R, m3' },
    { name: 'Major Third Interval', intervals: 'R, M3' },
    { name: 'Perfect Fourth Interval', intervals: 'R, P4' },
    { name: 'Diminished Fifth Interval', intervals: 'R, b5' },
    { name: 'Perfect Fifth Interval', intervals: 'R, P5' },
    { name: 'Minor Sixth Interval', intervals: 'R, m6' },
    { name: 'Major Sixth Interval', intervals: 'R, M6' },
    { name: 'Minor Seventh Interval', intervals: 'R, m7' },
    { name: 'Major Seventh Interval', intervals: 'R, M7' },

    // Added Scales
    { name: 'Messiaen Mode 3', intervals: 'R, M2, m3, M3, #4, P5, m6, M6, M7' },
    { name: 'Messiaen Mode 4', intervals: 'R, m2, m3, M3, #4, P5, M6, M7' },
    { name: 'Messiaen Mode 5', intervals: 'R, m2, M3, #4, P5, M7' },
    { name: 'Messiaen Mode 6', intervals: 'R, M2, M3, #4, P5, M6, m7, M7' },
    { name: 'Messiaen Mode 7', intervals: 'R, m2, m3, M3, #4, P5, m6, M6, m7' },
    { name: 'Ryukyu', intervals: 'R, M3, P4, P5, M7' },
    { name: 'Marwa (thaat)', intervals: 'R, m2, M3, #4, P5, M6, M7' },
    { name: 'Purvi (thaat)', intervals: 'R, m2, M3, #4, P5, m6, M7' },
    { name: 'Charukeshi', intervals: 'R, M2, M3, P4, P5, m6, m7' },
    { name: 'Vachaspati', intervals: 'R, M2, M3, #4, P5, M6, m7' },
    { name: 'Hemavati', intervals: 'R, M2, m3, P4, b5, M6, m7' },
    { name: 'Chakravakam', intervals: 'R, m2, M3, P4, P5, M6, m7' },
    { name: 'Suryakantam', intervals: 'R, m2, M3, P4, P5, M6, M7' },
    { name: 'Senavati', intervals: 'R, m2, m3, #4, P5, M6, m7' },
    { name: 'Latangi', intervals: 'R, M2, M3, P4, b5, M6, M7' },
    { name: 'Shubhapantuvarali', intervals: 'R, m2, m3, #4, P5, m6, m7' },
    { name: 'Vietnamese', intervals: 'R, m2, m3, P4, P5, m6' },
    { name: 'Hungarian Major', intervals: 'R, #2, M3, #4, P5, M6, m7' },
    { name: 'Romanian Major', intervals: 'R, M2, m3, #4, P5, M6, m7' },
    { name: 'Maqam Hijaz', intervals: 'R, m2, M3, P4, P5, m6, M7' },
    { name: 'Maqam Lami', intervals: 'R, M2, m3, P4, P5, m6, m7' },
    { name: 'Gagaku Ryo', intervals: 'R, M2, m3, P4, P5, M6, m7' },
    { name: 'Istrian', intervals: 'R, m2, m3, P4, b5, m6' },
    { name: 'Tritone Scale', intervals: 'R, m2, M3, #4, P5, m7' },
    { name: 'Petrushka Chord', intervals: 'R, m2, M3, P4, #4, M6' },
    { name: 'Augmented Scale', intervals: 'R, m3, M3, P5, #5, M7' },
    { name: 'Major Locrian', intervals: 'R, M2, M3, P4, b5, m6, m7' },
    { name: 'Overtone Scale', intervals: 'R, M2, M3, #4, P5, M6, m7' },
    { name: 'Nine Jewel', intervals: 'R, m2, M2, m3, M3, P4, #4, P5, M6' },
    { name: 'Ichikosucho', intervals: 'R, M2, M3, P4, P5, M6, m7' },
    { name: 'Taishikicho', intervals: 'R, M2, m3, #4, P5, M6, M7' },
    { name: 'Oshikicho', intervals: 'R, M2, m3, P4, P5, M6, m7' },
    { name: 'Banshikicho', intervals: 'R, M2, M3, #4, P5, M6, M7' },
    { name: 'Hyojo', intervals: 'R, M2, m3, P4, P5, M6, M7' },
    { name: 'Kama-raga', intervals: 'R, m2, M2, P4, P5, m6, M6' },
    { name: 'Ahava Rabba', intervals: 'R, m2, M3, P4, P5, m6, m7' },
    { name: 'Magen Abot', intervals: 'R, m2, m3, P4, P5, M6, m7' },
    { name: 'Man Gong', intervals: 'R, m3, P4, P5, m7' },
    { name: 'Zokuso', intervals: 'R, m2, P4, P5, m6' },
    { name: 'Gorian Pentatonic', intervals: 'R, m2, P4, P5, m7' },
    { name: 'Phrygian Pentatonic', intervals: 'R, m2, P4, P5, m7' },
    { name: 'Locrian Pentatonic', intervals: 'R, m3, P4, b5, m7' },
    { name: 'Mixolydian Pentatonic', intervals: 'R, M2, P4, P5, M6' },
    { name: 'Lydian Pentatonic', intervals: 'R, M2, #4, P5, M6' },
    { name: 'Harmonics Scale', intervals: 'R, M2, M3, P5, M6, m7' },
    { name: 'Blues Variation 1', intervals: 'R, M2, m3, M3, P5, M6' },
    { name: 'Blues Variation 2', intervals: 'R, M2, P4, P5, m7' },
    { name: 'Blues Variation 3', intervals: 'R, m3, P4, b5, M6, m7' },
    { name: 'Leading Tone Scale', intervals: 'R, M2, M3, #4, #5, M6, M7' },
    { name: 'Neapolitan Scale', intervals: 'R, m2, m3, P4, P5, m6, M7' },
    { name: 'Spanish Gypsy', intervals: 'R, m2, M3, P4, P5, m6, M7' },
    { name: 'Maqam Bayati', intervals: 'R, m2, m3, P4, P5, m6, m7' },
    { name: 'Maqam Saba', intervals: 'R, m2, m3, b4, P5, m6, m7' },
    { name: 'Maqam Kurd', intervals: 'R, m2, m3, P4, P5, m6, m7' },
    { name: 'Maqam Ajam', intervals: 'R, M2, M3, P4, P5, M6, M7' }
];

// Chord lessons (added to scales array for unified access)
export const chordLessons = [
    { name: 'Chord: Major', intervals: 'R, M3, P5' },
    { name: 'Chord: Minor', intervals: 'R, m3, P5' },
    { name: 'Chord: Diminished', intervals: 'R, m3, b5' },
    { name: 'Chord: Augmented', intervals: 'R, M3, #5' },
    { name: 'Chord: Major 7th', intervals: 'R, M3, P5, M7' },
    { name: 'Chord: Minor 7th', intervals: 'R, m3, P5, m7' },
    { name: 'Chord: Dominant 7th', intervals: 'R, M3, P5, m7' },
    { name: 'Chord: Diminished 7th', intervals: 'R, m3, b5, bb7' },
    { name: 'Chord: Half-diminished 7th', intervals: 'R, m3, b5, m7' },
    { name: 'Chord: Major 6th', intervals: 'R, M3, P5, M6' },
    { name: 'Chord: Minor 6th', intervals: 'R, m3, P5, M6' },
    { name: 'Chord: Suspended 2nd', intervals: 'R, M2, P5' },
    { name: 'Chord: Suspended 4th', intervals: 'R, P4, P5' },
    { name: 'Chord: Dominant 7th sus 4th', intervals: 'R, P4, P5, m7' },
    { name: 'Chord: Dominant 9th', intervals: 'R, M3, P5, m7, 9' },
    { name: 'Chord: Major 9th', intervals: 'R, M3, P5, M7, 9' },
    { name: 'Chord: Minor 9th', intervals: 'R, m3, P5, m7, 9' },
    { name: 'Chord: Add 9', intervals: 'R, M3, P5, 9' },
    { name: 'Chord: Minor-Major 7th', intervals: 'R, m3, P5, M7' },
    { name: 'Chord: Dominant 11th', intervals: 'R, M3, P5, m7, 11' },
    { name: 'Chord: Major 11th', intervals: 'R, M3, P5, M7, 11' },
    { name: 'Chord: Minor 11th', intervals: 'R, m3, P5, m7, 11' },
    { name: 'Chord: Dominant 13th', intervals: 'R, M3, P5, m7, 13' },
    { name: 'Chord: Major 13th', intervals: 'R, M3, P5, M7, 13' },
    { name: 'Chord: Minor 13th', intervals: 'R, m3, P5, m7, 13' }
];

scales.push(...chordLessons);

// Add unique IDs to scales
scales.forEach(scale => {
    scale.id = generateIdFromString(scale.name);
});

/* ==========================================================================
   MELODIC PATTERNS
   ========================================================================== */

export const melodicPatterns = [
    // 3-note patterns
    '1-2-3', '3-2-1', '1-3-2', '2-1-3', '2-3-1', '3-1-2',
    '1-3-5', '5-3-1', '1-5-3', '3-1-5', '3-5-1', '5-1-3',
    '1-b3-5', '5-b3-1',
    '1-2-4', '1-4-2', '1-3-4', '4-3-1', '2-3-5', '5-3-2',
    '1-2-5', '5-2-1',
    
    // 4-note patterns
    '1-2-3-4', '4-3-2-1', '1-3-2-4', '4-2-3-1', '1-2-4-3', '3-4-2-1',
    '1-3-5-7', '7-5-3-1',
    '1-b3-5-b7', 'b7-5-b3-1',
    '1-3-5-b7', 'b7-5-3-1',
    '1-b3-b5-bb7', 'bb7-b5-b3-1',
    '1-2-3-5', '5-3-2-1', '1-2-4-5', '5-4-2-1', '1-3-4-5', '5-4-3-1',
    '1-3-4-6', '6-4-3-1',
    
    // 5-note patterns
    '1-2-3-4-5', '5-4-3-2-1',
    '1-3-5-7-9', '9-7-5-3-1',
    '1-b3-5-b7-9', '9-b7-5-b3-1',
    '1-2-3-2-1', '1-3-2-4-3', '1-2-4-3-5', '5-3-4-2-1', '1-3-2-5-4'
];

/* ==========================================================================
   GENERATED PATTERNS
   ========================================================================== */

/**
 * Generates all combinations of n intervals from a given array
 * @param {string[]} intervals - Array of interval names
 * @param {number} n - Number of intervals to combine
 * @returns {string[]} Array of interval combinations
 */
function generateIntervalCombinations(intervals, n) {
    const results = [];
    
    function combine(start, combo) {
        if (combo.length === n) {
            const name = `R, ${combo.join(', ')}`;
            results.push(name);
            return;
        }
        for (let i = start; i < intervals.length; i++) {
            combine(i + 1, [...combo, intervals[i]]);
        }
    }
    
    combine(0, []);
    return results;
}

// Generate transpose cards
const transposeIntervals = ['m2', 'M2', 'm3', 'M3', 'P4', 'b5', 'P5', 'm6', 'M6', 'm7', 'M7', 'P8'];
export const transposeCards = transposeIntervals.flatMap(interval => [
    `Up ${interval}`,
    `Down ${interval}`
]);

// Generate triads, tetrads, and pentads
const harmonicIntervals = ['m2', 'M2', 'm3', 'M3', 'P4', 'b5', 'P5', 'm6', 'M6', 'm7', 'M7'];
export const triads = generateIntervalCombinations(harmonicIntervals, 2);
export const tetrads = generateIntervalCombinations(harmonicIntervals, 3);
export const pentads = generateIntervalCombinations(harmonicIntervals, 4);

// Generate melodic patterns
const threeNoteMelodicIntervals = ['b2', '2', 'b3', '3', '4', 'b5', '5', 'b6', '6', 'b7', '7'];
export const threeNoteMelodicPatterns = threeNoteMelodicIntervals.slice(0, -1).flatMap((int1, i) =>
    threeNoteMelodicIntervals.slice(i + 1).map(int2 => `1, ${int1}, ${int2}`)
);

const fourNoteMelodicIntervals = ['b2', '2', 'b3', '3', '4', 'b5', '5', '6'];
export const fourNoteMelodicPatterns = generateIntervalCombinations(fourNoteMelodicIntervals, 3)
    .map(pattern => pattern.replace('R, ', '1, '));

/* ==========================================================================
   CHORD PROGRESSIONS
   ========================================================================== */

export const chordProgressions = [
    // Diatonic Major
    { progression: 'I-IV-V-I', type: 'major' },
    { progression: 'I-V-vi-IV', type: 'major' },
    { progression: 'ii-V-I', type: 'major' },
    { progression: 'I-vi-IV-V', type: 'major' },
    { progression: 'I-IV-I-V', type: 'major' },
    { progression: 'I-ii-iii-IV-V-vi-vii°', type: 'major' },
    { progression: 'IV-I-V-vi', type: 'major' },
    { progression: 'vi-V-IV-V', type: 'major' },
    { progression: 'I-iii-vi-IV', type: 'major' },
    { progression: 'I-IV-ii-V', type: 'major' },
    { progression: 'I-V-I-IV', type: 'major' },
    { progression: 'vi-IV-I-V', type: 'major' },
    { progression: 'I-IV-V-vi', type: 'major' },
    { progression: 'V-IV-I', type: 'major' },
    { progression: 'IV-V-iii-vi', type: 'major' },
    { progression: 'I-ii-V-I', type: 'major' },
    { progression: 'III-VI-ii-V', type: 'major' },
    { progression: 'I-vi-ii-V', type: 'major' },
    { progression: 'IV-I-ii-V', type: 'major' },
    { progression: 'I-iii-IV-V', type: 'major' },
    { progression: 'ii-vi-V-I', type: 'major' },
    
    // Diatonic Minor
    { progression: 'i-iv-v-i', type: 'minor' },
    { progression: 'i-VI-III-VII', type: 'minor' },
    { progression: 'i-iv-VII-III-VI-ii°-V-i', type: 'minor' },
    { progression: 'ii°-V-i', type: 'minor' },
    { progression: 'i-VII-VI-V', type: 'minor' },
    { progression: 'i-VI-iv-v', type: 'minor' },
    { progression: 'iv-v-i', type: 'minor' },
    { progression: 'vi°-i-v-iv', type: 'minor' },
    { progression: 'i-ii°-V-i', type: 'minor' },
    { progression: 'iv-V-i', type: 'minor' },
    { progression: 'i-v-VI-iv', type: 'minor' },
    { progression: 'v-iv-i', type: 'minor' },
    { progression: 'VI-VII-i', type: 'minor' },
    { progression: 'i-iv-v-VI', type: 'minor' },
    { progression: 'i-III-VII-VI', type: 'minor' },
    { progression: 'i-v-iv-III', type: 'minor' },
    { progression: 'i-bVI-bIII-bVII', type: 'minor' },
    { progression: 'Im-bVII-bVI-V', type: 'minor' },
    { progression: 'bVI-bVII-i', type: 'minor' },

    // Modal & Others
    { progression: 'I-bVII-IV-I', type: 'modal' },
    { progression: 'i-II-v-i', type: 'modal' },
    { progression: 'I-II-iii-IV', type: 'modal' },
    { progression: 'i-v-i-iv', type: 'modal' },
    { progression: 'I-IV-bVII-I', type: 'modal' },
    { progression: 'Im-IV-bVII-Im', type: 'modal' },
    { progression: 'I-bIII-IV-bVI', type: 'modal' },
    { progression: 'i-bII-III-bV', type: 'modal' },
    { progression: 'I-V-bVII-IV', type: 'modal' },
    { progression: 'I-bII-I-V', type: 'modal' },
    { progression: 'bII-I', type: 'modal' },
    { progression: 'I-bVI-I-bVII-I', type: 'modal' },
    { progression: 'IV-iv-I', type: 'major' },
    { progression: 'I-Imaj7-I7-IV', type: 'other' },
    { progression: 'I-Iaug-I6-I7', type: 'other' },
    { progression: 'i-i(maj7)-i7-iv', type: 'other' },
];

/* ==========================================================================
   STRING SETS
   ========================================================================== */

export const twoStringSets = [
    '6 & 5', '5 & 4', '4 & 3', '3 & 2', '2 & 1',
    '6 & 4', '5 & 3', '4 & 2', '3 & 1',
    '6 & 3', '5 & 2', '4 & 1',
    '6 & 2', '5 & 1',
    '6 & 1',
    // Duplicates to make 20
    '6 & 5', '5 & 4', '4 & 3', '3 & 2', '2 & 1'
];

export const threeStringSets = [
    '6 & 5 & 4', '6 & 5 & 3', '6 & 5 & 2', '6 & 5 & 1',
    '6 & 4 & 3', '6 & 4 & 2', '6 & 4 & 1',
    '6 & 3 & 2', '6 & 3 & 1',
    '6 & 2 & 1',
    '5 & 4 & 3', '5 & 4 & 2', '5 & 4 & 1',
    '5 & 3 & 2', '5 & 3 & 1',
    '5 & 2 & 1',
    '4 & 3 & 2', '4 & 3 & 1',
    '4 & 2 & 1',
    '3 & 2 & 1'
];

export const fourStringSets = [
    '6 & 5 & 4 & 3', '6 & 5 & 4 & 2', '6 & 5 & 4 & 1', '6 & 5 & 3 & 2', '6 & 5 & 3 & 1', 
    '6 & 5 & 2 & 1', '6 & 4 & 3 & 2', '6 & 4 & 3 & 1', '6 & 4 & 2 & 1', '6 & 3 & 2 & 1', 
    '5 & 4 & 3 & 2', '5 & 4 & 3 & 1', '5 & 4 & 2 & 1', '5 & 3 & 2 & 1', '4 & 3 & 2 & 1',
    // Repeats to reach 20
    '6 & 5 & 4 & 3', '5 & 4 & 3 & 2', '4 & 3 & 2 & 1', '6 & 5 & 3 & 2', '5 & 4 & 3 & 1'
];

/* ==========================================================================
   MODE GENERATION UTILITIES
   ========================================================================== */

const SEMITONES_TO_INTERVAL = {
    0: 'R', 1: 'm2', 2: 'M2', 3: 'm3', 4: 'M3', 5: 'P4', 
    6: 'b5', 7: 'P5', 8: 'm6', 9: 'M6', 10: 'm7', 11: 'M7'
};

/**
 * Generates all modes for a given scale.
 * @param {object} scale - The parent scale object { name, intervals }
 * @returns {object[]} Array of scale objects, one for each mode
 */
function generateModesForScale(scale) {
    if (!scale.intervals || scale.intervals === 'All 12 notes') {
        return [];
    }

    const parentIntervals = scale.intervals.split(', ').map(s => s.trim());
    const parentSemitones = parentIntervals.map(i => INTERVAL_SEMITONES[i]);
    
    if (parentSemitones.some(s => s === undefined)) {
        console.warn(`Scale "${scale.name}" has undefined intervals and will be skipped for mode generation.`);
        return [];
    }

    const modes = [];
    for (let i = 0; i < parentSemitones.length; i++) {
        const modeNumber = i + 1;
        const newRootSemitone = parentSemitones[i];

        const modeSemitones = parentSemitones
            .map(s => (s - newRootSemitone + 12) % 12)
            .sort((a, b) => a - b);
        
        const modeIntervals = modeSemitones.map(s => SEMITONES_TO_INTERVAL[s]).join(', ');
        
        modes.push({
            name: `${scale.name} - Mode ${modeNumber}`,
            intervals: modeIntervals
        });
    }
    return modes;
}

/* ==========================================================================
   LESSONS
   ========================================================================== */

export const lessons = [
    // Modal lessons (the classic 7 modes of the major scale)
    { name: 'Lesson 1: C Major (Ionian)', root: 'C', scale: 'Major (Ionian)' },
    { name: 'Lesson 2: D Dorian', root: 'D', scale: 'Dorian' },
    { name: 'Lesson 3: E Phrygian', root: 'E', scale: 'Phrygian' },
    { name: 'Lesson 4: F Lydian', root: 'F', scale: 'Lydian' },
    { name: 'Lesson 5: G Mixolydian', root: 'G', scale: 'Mixolydian' },
    { name: 'Lesson 6: A Natural Minor (Aeolian)', root: 'A', scale: 'Natural Minor (Aeolian)' },
    { name: 'Lesson 7: B Locrian', root: 'B', scale: 'Locrian' },
    
    // Scale lessons (25 important scales)
    { name: 'Scale: Harmonic Minor', root: 'C', scale: 'Harmonic Minor' },
    { name: 'Scale: Melodic Minor', root: 'C', scale: 'Melodic Minor' },
    { name: 'Scale: Major Pentatonic', root: 'C', scale: 'Major Pentatonic' },
    { name: 'Scale: Minor Pentatonic', root: 'C', scale: 'Minor Pentatonic' },
    { name: 'Scale: Blues', root: 'C', scale: 'Blues' },
    { name: 'Scale: Whole Tone', root: 'C', scale: 'Whole Tone' },
    { name: 'Scale: Chromatic', root: 'C', scale: 'Chromatic' },
    { name: 'Scale: Octatonic (W-H)', root: 'C', scale: 'Octatonic (W-H)' },
    { name: 'Scale: Lydian Dominant', root: 'C', scale: 'Lydian Dominant' },
    { name: 'Scale: Phrygian Dominant', root: 'C', scale: 'Phrygian Dominant' },
    { name: 'Scale: Altered (Super Locrian)', root: 'C', scale: 'Altered (Super Locrian)' },
    { name: 'Scale: Hungarian Minor', root: 'C', scale: 'Hungarian Minor' },
    { name: 'Scale: Double Harmonic Major', root: 'C', scale: 'Double Harmonic Major' },
    { name: 'Scale: Persian', root: 'C', scale: 'Persian' },
    { name: 'Scale: Hirajoshi', root: 'C', scale: 'Hirajoshi' },
    { name: 'Scale: Bebop Dominant', root: 'C', scale: 'Bebop Dominant' },
    { name: 'Scale: Bebop Major', root: 'C', scale: 'Bebop Major' },
    { name: 'Scale: Spanish 8-tone', root: 'C', scale: 'Spanish 8-tone' },
    { name: 'Scale: Arabic', root: 'C', scale: 'Arabic' },
    { name: 'Scale: Gypsy', root: 'C', scale: 'Gypsy' },
    { name: 'Scale: Neapolitan Major', root: 'C', scale: 'Neapolitan Major' },
    { name: 'Scale: Lydian Augmented', root: 'C', scale: 'Lydian Augmented' },
    { name: 'Scale: Mixolydian b6', root: 'C', scale: 'Mixolydian b6' },
    { name: 'Scale: Ukrainian Dorian', root: 'C', scale: 'Ukrainian Dorian' },
    { name: 'Scale: Enigmatic', root: 'C', scale: 'Enigmatic' },
    
    // Interval lessons
    { name: 'Interval: Root', root: 'C', scale: 'Root' },
    { name: 'Interval: Minor Second', root: 'C', scale: 'Minor Second Interval' },
    { name: 'Interval: Major Second', root: 'C', scale: 'Major Second Interval' },
    { name: 'Interval: Minor Third', root: 'C', scale: 'Minor Third Interval' },
    { name: 'Interval: Major Third', root: 'C', scale: 'Major Third Interval' },
    { name: 'Interval: Perfect Fourth', root: 'C', scale: 'Perfect Fourth Interval' },
    { name: 'Interval: Diminished Fifth', root: 'C', scale: 'Diminished Fifth Interval' },
    { name: 'Interval: Perfect Fifth', root: 'C', scale: 'Perfect Fifth Interval' },
    { name: 'Interval: Minor Sixth', root: 'C', scale: 'Minor Sixth Interval' },
    { name: 'Interval: Major Sixth', root: 'C', scale: 'Major Sixth Interval' },
    { name: 'Interval: Minor Seventh', root: 'C', scale: 'Minor Seventh Interval' },
    { name: 'Interval: Major Seventh', root: 'C', scale: 'Major Seventh Interval' }
];

// Add chord lessons with inversions
chordLessons.forEach(chord => {
    const chordName = chord.name.replace('Chord: ', '');
    lessons.push({
        name: `Chord: ${chordName} (Root Position)`,
        root: 'C',
        scale: chord.name
    });

    const numNotes = chord.intervals.split(',').length;
    const inversionSuffixes = ['1st', '2nd', '3rd'];

    for (let i = 1; i < numNotes; i++) {
        if (i > inversionSuffixes.length) break;
        lessons.push({
            name: `Chord: ${chordName} (${inversionSuffixes[i-1]} Inversion)`,
            root: 'C',
            scale: chord.name
        });
    }
});

// Generate and add modal lessons for selected scales
const scalesForModeGeneration = [
    'Harmonic Minor', 'Melodic Minor', 'Major Pentatonic', 'Minor Pentatonic', 'Blues', 
    'Whole Tone', 'Octatonic (W-H)', 'Lydian Dominant', 'Phrygian Dominant', 
    'Altered (Super Locrian)', 'Hungarian Minor', 'Double Harmonic Major', 'Persian', 
    'Hirajoshi', 'Bebop Dominant', 'Bebop Major', 'Spanish 8-tone', 'Arabic', 
    'Gypsy', 'Neapolitan Major', 'Lydian Augmented', 'Mixolydian b6', 
    'Ukrainian Dorian', 'Enigmatic'
];

scalesForModeGeneration.forEach(scaleName => {
    const parentScale = scales.find(s => s.name === scaleName);
    if (parentScale) {
        const modes = generateModesForScale(parentScale);
        modes.forEach((mode, index) => {
            if (!scales.some(s => s.name === mode.name)) {
                scales.push(mode);
            }
            lessons.push({
                name: `Mode: ${parentScale.name} (Mode ${index + 1})`,
                root: 'C',
                scale: mode.name
            });
        });
    }
});

/* ==========================================================================
   UTILITY FUNCTIONS
   ========================================================================== */

/**
 * Gets the note name from a chromatic index (0-11)
 * @param {number} index - Chromatic index (0 = C, 1 = C#, etc.)
 * @returns {string} Note name
 */
export function getNoteFromIndex(index) {
    return NOTES[index % 12];
}

/**
 * Gets the chromatic index of a note name
 * @param {string} note - Note name (can be sharp or flat)
 * @returns {number} Chromatic index (0-11), or -1 if not found
 */
export function getNoteIndex(note) {
    const noteMap = {
        'Db': 'C#', 'Eb': 'D#', 'Gb': 'F#', 'Ab': 'G#', 'Bb': 'A#'
    };
    const normalizedNote = noteMap[note] || note;
    return NOTES.indexOf(normalizedNote);
}