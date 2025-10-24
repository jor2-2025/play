import * as dom from './dom.js';
import { scales, chords, triads, tetrads, pentads, transposeCards, melodicPatterns, threeNoteMelodicPatterns, fourNoteMelodicPatterns, startFrets, twoStringSets, threeStringSets, fourStringSets, chordProgressions, faces1, faces2, faces3, faces4, lessons, TUNINGS } from './data.js';
import { initFretboards, updateDependentElements, updateFretboardValueDisplays, updateFretboards } from './fretboard.js';
import { initSummary, closeDropdown, handleDropdownOverlayClick, updateDrawnValuesDisplay } from './summary.js';
import { rollDie, drawCard, drawScaleCard, clearScale, drawAll, handleCofView, redrawDependentOnScale } from './actions.js';
import { getState, updateState, resetDependentState } from './state.js';
import { initSlideshow, slideSources, getSlideshowData, toggleSlideshowMode, playSlideshow, pauseSlideshow, stopSlideshow, nextSlide, previousSlide, rerandomizeAll, updateSlideshowView } from './slideshow.js';
// GIF exporter removed
import { delay } from './utils.js';
import * as htmlToImage from 'html-to-image';
import JSZip from 'jszip';
import { createPiano, updatePianoDisplay } from './piano-viz.js';
import { createFretboard, updateFretboardDisplay } from './fretboard-viz.js';
import { initQuiz, startScaleQuiz, startIntervalQuiz } from './quiz.js';

function getTuningName(tuningArray) {
    if (!tuningArray) return '';
    for (const key in TUNINGS) {
        if (JSON.stringify(TUNINGS[key]) === JSON.stringify(tuningArray)) {
            let name = key.replace(/-/g, ' ');
            // Handle specific names like '6-string-standard'
            if (name.includes('string')) {
                name = name.split(' ').slice(1).join(' '); // "standard", "drop d", etc.
            }
            name = name.charAt(0).toUpperCase() + name.slice(1);
            return name;
        }
    }
    return 'Custom';
}

export function updateTransposeFilterButtonText() {
    const state = getState();
    if (!dom.toggleTransposeFilterButton) return;

    const value = state.currentTranspositionValue || '?';
    
    if (state.isTransposeFilterActive) {
        dom.toggleTransposeFilterButton.textContent = `Transpose Filter Active (${value})`;
    } else {
        let text = 'Apply Transpose Filter (Off)';
        if (state.currentTranspositionValue) {
            text += ` (${value})`;
        }
        dom.toggleTransposeFilterButton.textContent = text;
    }
}

async function exportCurrentFretboardToJpg() {
    const button = document.getElementById('export-fretboard-jpg-button');
    if (!button) return;
    
    button.disabled = true;
    button.textContent = 'Exporting...';

    try {
        const diagramPairContainer = dom.slideshowFretboardContainer.parentElement;
        if (!diagramPairContainer) {
            throw new Error("Could not find the diagram container to export.");
        }

        const dataUrl = await htmlToImage.toJpeg(diagramPairContainer, {
            quality: 0.95,
            backgroundColor: document.body.classList.contains('dark-mode') ? '#1b1b1b' : '#ffffff',
            pixelRatio: 2,
        });

        const link = document.createElement('a');
        
        const state = getState();
        const keyText = state.currentRootNote ? `Key-${state.currentRootNote.split(' ')[0]}` : '';
        const fretRangeText = `Frets-${state.startFret}-${state.endFret}`;
        const numStrings = state.currentTuning.length;
        const tuningName = getTuningName(state.currentTuning).replace(/\s+/g, '-');
        const tuningText = `${numStrings}str-${tuningName}`;

        const titleText = dom.slideshowFretboardTitle.textContent || 'fretboard';
        const valueText = dom.slideshowFretboardValue.textContent || '';
        
        const filenameParts = [titleText, valueText, keyText, fretRangeText, tuningText].filter(Boolean);
        const filename = filenameParts.join(' ').trim().replace(/[^a-z0-9\s-]/gi, '').replace(/\s+/g, '-') + '.jpg';
        
        link.download = filename;
        link.href = dataUrl;
        link.click();

    } catch (error) {
        console.error('Error exporting fretboard to JPG:', error);
        alert('An error occurred while exporting the fretboard.');
    } finally {
        button.disabled = false;
        button.textContent = 'Export Fretboard';
    }
}

async function exportFretboardOnlyToJpg() {
    const button = document.getElementById('export-fretboard-only-jpg-button');
    if (!button) return;

    button.disabled = true;
    button.textContent = 'Exporting...';

    try {
        const fretboardContainer = dom.slideshowFretboardContainer;
        if (!fretboardContainer) {
            throw new Error("Could not find the fretboard container to export.");
        }

        const dataUrl = await htmlToImage.toJpeg(fretboardContainer, {
            quality: 0.95,
            backgroundColor: document.body.classList.contains('dark-mode') ? '#1b1b1b' : '#ffffff',
            pixelRatio: 2,
        });

        const link = document.createElement('a');

        const state = getState();
        const keyText = state.currentRootNote ? `Key-${state.currentRootNote.split(' ')[0]}` : '';
        const fretRangeText = `Frets-${state.startFret}-${state.endFret}`;
        const numStrings = state.currentTuning.length;
        const tuningName = getTuningName(state.currentTuning).replace(/\s+/g, '-');
        const tuningText = `${numStrings}str-${tuningName}`;

        const titleText = dom.slideshowFretboardTitle.textContent || 'fretboard';
        const valueText = dom.slideshowFretboardValue.textContent || '';
        
        const filenameParts = [titleText, valueText, keyText, fretRangeText, tuningText, 'fretboard-only'].filter(Boolean);
        const filename = filenameParts.join(' ').trim().replace(/[^a-z0-9\s-]/gi, '').replace(/\s+/g, '-') + '.jpg';
        
        link.download = filename;
        link.href = dataUrl;
        link.click();

    } catch (error) {
        console.error('Error exporting fretboard only to JPG:', error);
        alert('An error occurred while exporting the fretboard.');
    } finally {
        button.disabled = false;
        button.textContent = 'Export Fretboard Only';
    }
}

async function exportPianoOnlyToJpg() {
    const button = document.getElementById('export-piano-only-jpg-button');
    if (!button) return;

    button.disabled = true;
    button.textContent = 'Exporting...';

    try {
        const pianoContainer = dom.slideshowPianoContainer;
        if (!pianoContainer) {
            throw new Error("Could not find the piano container to export.");
        }

        const dataUrl = await htmlToImage.toJpeg(pianoContainer, {
            quality: 0.95,
            backgroundColor: document.body.classList.contains('dark-mode') ? '#1b1b1b' : '#ffffff',
            pixelRatio: 2,
        });

        const link = document.createElement('a');
        
        const state = getState();
        const keyText = state.currentRootNote ? `Key-${state.currentRootNote.split(' ')[0]}` : '';
        const fretRangeText = `Frets-${state.startFret}-${state.endFret}`;
        const numStrings = state.currentTuning.length;
        const tuningName = getTuningName(state.currentTuning).replace(/\s+/g, '-');
        const tuningText = `${numStrings}str-${tuningName}`;

        const titleText = dom.slideshowFretboardTitle.textContent || 'piano';
        const valueText = dom.slideshowFretboardValue.textContent || '';

        const filenameParts = [titleText, valueText, keyText, fretRangeText, tuningText, 'piano-only'].filter(Boolean);
        const filename = filenameParts.join(' ').trim().replace(/[^a-z0-9\s-]/gi, '').replace(/\s+/g, '-') + '.jpg';
        
        link.download = filename;
        link.href = dataUrl;
        link.click();

    } catch (error) {
        console.error('Error exporting piano only to JPG:', error);
        alert('An error occurred while exporting the piano diagram.');
    } finally {
        button.disabled = false;
        button.textContent = 'Export Piano Only';
    }
}

async function exportAllScalesToZip() {
    const button = document.getElementById('export-all-scales-zip-button');
    if (!button) return;

    const originalState = getState();
    const originalScaleCardHTML = dom.card2.innerHTML; // Save original scale card content

    if (!originalState.currentRootNote) {
        alert("Please select a key first before exporting for all scales.");
        return;
    }

    const confirmation = confirm(`This will generate ${scales.length * 6} images for the key of ${originalState.currentRootNote} and zip them. This may take a very long time. Continue?`);
    if (!confirmation) return;

    button.disabled = true;
    
    const zip = new JSZip();
    const combinedFolder = zip.folder('combined');
    const fretboardOnlyFolder = zip.folder('fretboard-only');
    const pianoOnlyFolder = zip.folder('piano-only');
    const intervalOnlyFolder = zip.folder('interval-only');
    const dotOnlyFolder = zip.folder('dot-only');
    const noteNameOnlyFolder = zip.folder('note-name-only');
    const keyName = originalState.currentRootNote.replace(/\s+/g, '-').replace('/', '-');

    const { startFret, endFret } = originalState;
    const startFretPadded = String(startFret).padStart(2, '0');
    const endFretPadded = String(endFret).padStart(2, '0');
    const fretRangeText = `${startFretPadded}-${endFretPadded}`;

    try {
        for (let i = 0; i < scales.length; i++) {
            const scale = scales[i];
            button.textContent = `Processing ${i + 1}/${scales.length}...`;

            // Temporarily update state and UI for the current scale
            let intervals = scale.intervals.split(', ').map(s => s.trim());
            if (scale.intervals === 'All 12 notes') {
                intervals = [scale.intervals];
            } else if (!intervals.includes('R')) {
                intervals.unshift('R');
            }
            const scaleType = scale.name.toLowerCase().includes('minor') ? 'minor' : scale.name.toLowerCase().includes('major') ? 'major' : 'modal';
            
            updateState({
                currentScaleIntervals: intervals,
                currentScaleType: scaleType
            });

            // Update slideshow display for accurate screenshotting
            dom.slideshowFretboardTitle.textContent = 'Scale';
            dom.slideshowFretboardValue.textContent = scale.name;
            updateFretboards();
            
            // Wait for DOM to update
            await delay(150); 

            const sanitizedScaleName = scale.name.replace(/[^a-z0-9\s-]/gi, '').replace(/\s+/g, '-');
            const baseFilename = `${fretRangeText}-${keyName}-${scale.id}-${sanitizedScaleName}.jpg`;
            
            // --- Capture Combined View ---
            const diagramPairContainer = dom.slideshowFretboardContainer.parentElement;
            const combinedUrl = await htmlToImage.toJpeg(diagramPairContainer, { quality: 0.95, backgroundColor: document.body.classList.contains('dark-mode') ? '#1b1b1b' : '#ffffff', pixelRatio: 2 });
            combinedFolder.file(baseFilename, combinedUrl.split(',')[1], { base64: true });

            // --- Capture Fretboard Only View (Current User Setting) ---
            const fretboardUrl = await htmlToImage.toJpeg(dom.slideshowFretboardContainer, { quality: 0.95, backgroundColor: document.body.classList.contains('dark-mode') ? '#1b1b1b' : '#ffffff', pixelRatio: 2 });
            fretboardOnlyFolder.file(baseFilename, fretboardUrl.split(',')[1], { base64: true });

            // --- Capture Piano Only View ---
            const pianoUrl = await htmlToImage.toJpeg(dom.slideshowPianoContainer, { quality: 0.95, backgroundColor: document.body.classList.contains('dark-mode') ? '#1b1b1b' : '#ffffff', pixelRatio: 2 });
            pianoOnlyFolder.file(baseFilename, pianoUrl.split(',')[1], { base64: true });

            // --- Capture Interval Only View ---
            updateState({ fretboardDisplayMode: 'intervals' });
            updateFretboards();
            await delay(150);
            const intervalUrl = await htmlToImage.toJpeg(dom.slideshowFretboardContainer, { quality: 0.95, backgroundColor: document.body.classList.contains('dark-mode') ? '#1b1b1b' : '#ffffff', pixelRatio: 2 });
            intervalOnlyFolder.file(baseFilename, intervalUrl.split(',')[1], { base64: true });

            // --- Capture Dot Only View ---
            updateState({ fretboardDisplayMode: 'dots' });
            updateFretboards();
            await delay(150);
            const dotUrl = await htmlToImage.toJpeg(dom.slideshowFretboardContainer, { quality: 0.95, backgroundColor: document.body.classList.contains('dark-mode') ? '#1b1b1b' : '#ffffff', pixelRatio: 2 });
            dotOnlyFolder.file(baseFilename, dotUrl.split(',')[1], { base64: true });

            // --- Capture Note Name Only View ---
            updateState({ fretboardDisplayMode: 'notes' });
            updateFretboards();
            await delay(150);
            const noteNameUrl = await htmlToImage.toJpeg(dom.slideshowFretboardContainer, { quality: 0.95, backgroundColor: document.body.classList.contains('dark-mode') ? '#1b1b1b' : '#ffffff', pixelRatio: 2 });
            noteNameOnlyFolder.file(baseFilename, noteNameUrl.split(',')[1], { base64: true });
        }

        button.textContent = 'Zipping...';
        const zipContent = await zip.generateAsync({ type: 'blob' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(zipContent);
        link.download = `all-scales-for-${keyName}.zip`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(link.href);

    } catch (error) {
        console.error('Error exporting all scales to ZIP:', error);
        alert('An error occurred during the export process. Please check the console for details.');
    } finally {
        // Restore original state
        updateState({ 
            currentScaleIntervals: originalState.currentScaleIntervals,
            currentScaleType: originalState.currentScaleType,
            fretboardDisplayMode: originalState.fretboardDisplayMode, // Restore display mode
        });
        dom.card2.innerHTML = originalScaleCardHTML; // Restore scale card UI
        updateFretboards();
        button.disabled = false;
        button.textContent = 'Export All Scales to Zip';
    }
}

async function exportAllScalesIncrementallyToZip() {
    const button = document.getElementById('export-all-scales-incrementally-zip-button');
    if (!button) return;

    const originalState = getState();
    if (!originalState.currentRootNote) {
        alert("Please select a key first before exporting.");
        return;
    }

    const totalImages = scales.length * 12 * 3;
    const confirmation = confirm(`This will generate a large number of images (${totalImages}) for the key of ${originalState.currentRootNote} and zip them. This will take a very, very long time. Are you sure you want to continue?`);
    if (!confirmation) return;

    button.disabled = true;

    const zip = new JSZip();
    const keyName = originalState.currentRootNote.replace(/\s+/g, '-').replace('/', '-');
    const originalScaleCardHTML = dom.card2.innerHTML;
    const originalTitle = dom.slideshowFretboardTitle.textContent;
    const originalValue = dom.slideshowFretboardValue.textContent;

    try {
        // Outer loop for fret ranges
        for (let endFret = 1; endFret <= 12; endFret++) {
            const startFret = 0;
            const fretRangeText = `frets-${startFret}-${endFret}`;
            const fretRangeFolder = zip.folder(fretRangeText);

            // Inner loop for scales
            for (let i = 0; i < scales.length; i++) {
                const scale = scales[i];
                button.textContent = `Processing Fret Range ${endFret}/12, Scale ${i + 1}/${scales.length}...`;

                // Temporarily update state and UI
                let intervals = scale.intervals.split(', ').map(s => s.trim());
                if (scale.intervals === 'All 12 notes') intervals = [scale.intervals];
                else if (!intervals.includes('R')) intervals.unshift('R');
                const scaleType = scale.name.toLowerCase().includes('minor') ? 'minor' : (scale.name.toLowerCase().includes('major') ? 'major' : 'modal');

                updateState({ 
                    startFret: startFret,
                    endFret: endFret,
                    currentScaleIntervals: intervals,
                    currentScaleType: scaleType,
                });
                
                // Update display titles for accurate screenshots
                dom.slideshowFretboardTitle.textContent = 'Scale';
                dom.slideshowFretboardValue.textContent = scale.name;

                initFretboards(); 
                updateFretboards(); 
                
                await delay(200); 

                const sanitizedScaleName = scale.name.replace(/[^a-z0-9\s-]/gi, '').replace(/\s+/g, '-');
                const baseFilename = `${keyName}-${sanitizedScaleName}`;

                // --- Capture Combined View ---
                const diagramPairContainer = dom.slideshowFretboardContainer.parentElement;
                const combinedUrl = await htmlToImage.toJpeg(diagramPairContainer, { quality: 0.95, backgroundColor: document.body.classList.contains('dark-mode') ? '#1b1b1b' : '#ffffff', pixelRatio: 2 });
                fretRangeFolder.file(`${baseFilename}-combined.jpg`, combinedUrl.split(',')[1], { base64: true });

                // --- Capture Fretboard Only View ---
                const fretboardUrl = await htmlToImage.toJpeg(dom.slideshowFretboardContainer, { quality: 0.95, backgroundColor: document.body.classList.contains('dark-mode') ? '#1b1b1b' : '#ffffff', pixelRatio: 2 });
                fretRangeFolder.file(`${baseFilename}-fretboard-only.jpg`, fretboardUrl.split(',')[1], { base64: true });
                
                // --- Capture Piano Only View ---
                const pianoUrl = await htmlToImage.toJpeg(dom.slideshowPianoContainer, { quality: 0.95, backgroundColor: document.body.classList.contains('dark-mode') ? '#1b1b1b' : '#ffffff', pixelRatio: 2 });
                fretRangeFolder.file(`${baseFilename}-piano-only.jpg`, pianoUrl.split(',')[1], { base64: true });
            }
        }

        button.textContent = 'Zipping...';
        const zipContent = await zip.generateAsync({ type: 'blob' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(zipContent);
        link.download = `${keyName}-all-scales-incrementally.zip`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(link.href);

    } catch (error) {
        console.error('Error exporting all scales incrementally to ZIP:', error);
        alert('An error occurred during the export process. Please check the console for details.');
    } finally {
        // Restore original state
        updateState({ 
            startFret: originalState.startFret,
            endFret: originalState.endFret,
            currentScaleIntervals: originalState.currentScaleIntervals,
            currentScaleType: originalState.currentScaleType,
        });
        // Restore UI inputs and display
        dom.startFretInput.value = originalState.startFret;
        dom.endFretInput.value = originalState.endFret;
        dom.card2.innerHTML = originalScaleCardHTML;
        dom.slideshowFretboardTitle.textContent = originalTitle;
        dom.slideshowFretboardValue.textContent = originalValue;
        initFretboards();
        updateFretboards();
        button.disabled = false;
        button.textContent = 'Export All Scales Incrementally to Zip';
    }
}

async function exportAllScalesAllKeysToZip() {
    const button = document.getElementById('export-all-scales-all-keys-zip-button');
    if (!button) return;

    const totalZips = faces2.length;
    const confirmation = confirm(`This will generate and download ${totalZips} separate ZIP files, one for each key. This process will take a long time and will trigger multiple downloads. Do you want to continue?`);
    if (!confirmation) return;

    button.disabled = true;

    const originalState = getState();
    const originalScaleCardHTML = dom.card2.innerHTML;
    const originalKeyText = dom.die2.textContent;

    try {
        for (let j = 0; j < faces2.length; j++) {
            const key = faces2[j].split(' ')[0];
            const keyName = key.replace(/\s+/g, '-').replace('/', '-');
            const zip = new JSZip(); // Create a new zip for each key

            for (let i = 0; i < scales.length; i++) {
                const scale = scales[i];
                button.textContent = `Key ${j + 1}/${faces2.length}, Scale ${i + 1}/${scales.length}...`;

                // Temporarily update state and UI for the current scale and key
                let intervals = scale.intervals.split(', ').map(s => s.trim());
                if (scale.intervals === 'All 12 notes') {
                    intervals = [scale.intervals];
                } else if (!intervals.includes('R')) {
                    intervals.unshift('R');
                }
                const scaleType = scale.name.toLowerCase().includes('minor') ? 'minor' : scale.name.toLowerCase().includes('major') ? 'major' : 'modal';
                
                updateState({
                    currentRootNote: key,
                    currentScaleIntervals: intervals,
                    currentScaleType: scaleType
                });

                // Update slideshow display for accurate screenshotting
                dom.slideshowFretboardTitle.textContent = 'Scale';
                dom.slideshowFretboardValue.textContent = scale.name;
                updateFretboards();
                
                // Wait for DOM to update
                await delay(150); 

                const sanitizedScaleName = scale.name.replace(/[^a-z0-9\s-]/gi, '').replace(/\s+/g, '-');
                const baseFilename = `${sanitizedScaleName}`;
                
                // --- Capture Combined View ---
                const diagramPairContainer = dom.slideshowFretboardContainer.parentElement;
                const combinedUrl = await htmlToImage.toJpeg(diagramPairContainer, { quality: 0.95, backgroundColor: document.body.classList.contains('dark-mode') ? '#1b1b1b' : '#ffffff', pixelRatio: 2 });
                zip.file(`${baseFilename}-combined.jpg`, combinedUrl.split(',')[1], { base64: true });

                // --- Capture Fretboard Only View ---
                const fretboardUrl = await htmlToImage.toJpeg(dom.slideshowFretboardContainer, { quality: 0.95, backgroundColor: document.body.classList.contains('dark-mode') ? '#1b1b1b' : '#ffffff', pixelRatio: 2 });
                zip.file(`${baseFilename}-fretboard-only.jpg`, fretboardUrl.split(',')[1], { base64: true });

                // --- Capture Piano Only View ---
                const pianoUrl = await htmlToImage.toJpeg(dom.slideshowPianoContainer, { quality: 0.95, backgroundColor: document.body.classList.contains('dark-mode') ? '#1b1b1b' : '#ffffff', pixelRatio: 2 });
                zip.file(`${baseFilename}-piano-only.jpg`, pianoUrl.split(',')[1], { base64: true });
            }

            // Generate and download the zip for the current key
            button.textContent = `Zipping key: ${key}...`;
            const zipContent = await zip.generateAsync({ type: 'blob' });
            const link = document.createElement('a');
            link.href = URL.createObjectURL(zipContent);
            link.download = `all-scales-for-${keyName}.zip`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(link.href);

            // Add a small delay between downloads to prevent browser from blocking them
            if (j < faces2.length - 1) {
                await delay(1000);
            }
        }
    } catch (error) {
        console.error('Error exporting all scales for all keys to ZIP:', error);
        alert('An error occurred during the export process. Please check the console for details.');
    } finally {
        // Restore original state
        updateState({ 
            currentScaleIntervals: originalState.currentScaleIntervals,
            currentScaleType: originalState.currentScaleType,
            currentRootNote: originalState.currentRootNote,
        });
        dom.card2.innerHTML = originalScaleCardHTML;
        dom.die2.textContent = originalKeyText;
        updateFretboards();
        button.disabled = false;
        button.textContent = 'Export All Scales & Keys to Zip';
    }
}

async function exportAllKeysIncrementallyToZip() {
    const button = document.getElementById('export-all-keys-incrementally-zip-button');
    if (!button) return;

    const confirmation = confirm("This will generate a large number of images (12 keys * 12 fret ranges * 3 views = 432 images) and zip them. This will take a very long time. Are you sure you want to continue?");
    if (!confirmation) return;

    button.disabled = true;

    const originalState = getState();
    if (!originalState.currentScaleIntervals || !originalState.currentScaleType) {
        alert("Please select a scale first before exporting.");
        button.disabled = false;
        return;
    }

    const zip = new JSZip();
    const scaleName = dom.playModeScaleSelect.options[dom.playModeScaleSelect.selectedIndex]?.text || 'current-scale';
    const sanitizedScaleName = scaleName.replace(/[^a-z0-9\s-]/gi, '').replace(/\s+/g, '-');

    try {
        // Outer loop for fret ranges
        for (let endFret = 1; endFret <= 12; endFret++) {
            const startFret = 0;
            const fretRangeText = `frets-${startFret}-${endFret}`;

            // Create a folder for this fret range
            const fretRangeFolder = zip.folder(fretRangeText);

            // Inner loop for keys
            for (let i = 0; i < faces2.length; i++) {
                const key = faces2[i].split(' ')[0];
                button.textContent = `Processing Fret Range ${endFret}/12, Key ${key} (${i + 1}/12)...`;

                // Temporarily update state and UI
                updateState({ 
                    currentRootNote: key,
                    startFret: startFret,
                    endFret: endFret,
                });

                // Re-initialize fretboards with the new fret range
                initFretboards(); 
                // Redraw all diagrams with the new key and range
                updateFretboards(); 
                
                // Wait for DOM to update
                await delay(200); 

                const baseFilename = `${key}-${sanitizedScaleName}`;

                // --- Capture Combined View ---
                const diagramPairContainer = dom.slideshowFretboardContainer.parentElement;
                const combinedUrl = await htmlToImage.toJpeg(diagramPairContainer, { quality: 0.95, backgroundColor: document.body.classList.contains('dark-mode') ? '#1b1b1b' : '#ffffff', pixelRatio: 2 });
                fretRangeFolder.file(`${baseFilename}-combined.jpg`, combinedUrl.split(',')[1], { base64: true });

                // --- Capture Fretboard Only View ---
                const fretboardUrl = await htmlToImage.toJpeg(dom.slideshowFretboardContainer, { quality: 0.95, backgroundColor: document.body.classList.contains('dark-mode') ? '#1b1b1b' : '#ffffff', pixelRatio: 2 });
                fretRangeFolder.file(`${baseFilename}-fretboard-only.jpg`, fretboardUrl.split(',')[1], { base64: true });

                // --- Capture Piano Only View ---
                const pianoUrl = await htmlToImage.toJpeg(dom.slideshowPianoContainer, { quality: 0.95, backgroundColor: document.body.classList.contains('dark-mode') ? '#1b1b1b' : '#ffffff', pixelRatio: 2 });
                fretRangeFolder.file(`${baseFilename}-piano-only.jpg`, pianoUrl.split(',')[1], { base64: true });
            }
        }

        button.textContent = 'Zipping...';
        const zipContent = await zip.generateAsync({ type: 'blob' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(zipContent);
        link.download = `${sanitizedScaleName}-all-keys-incrementally.zip`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(link.href);

    } catch (error) {
        console.error('Error exporting all keys incrementally to ZIP:', error);
        alert('An error occurred during the export process. Please check the console for details.');
    } finally {
        // Restore original state
        updateState({ 
            currentRootNote: originalState.currentRootNote,
            startFret: originalState.startFret,
            endFret: originalState.endFret,
        });
        // Restore UI inputs
        dom.startFretInput.value = originalState.startFret;
        dom.endFretInput.value = originalState.endFret;
        initFretboards();
        updateFretboards();
        button.disabled = false;
        button.textContent = 'Export All Keys Incrementally to Zip';
    }
}

async function exportAllKeysToZip() {
    const button = document.getElementById('export-all-keys-zip-button');
    if (!button) return;

    const confirmation = confirm("This will generate 36 images (fretboard, piano, and combined for all 12 keys) and zip them. This may take a moment. Continue?");
    if (!confirmation) return;

    button.disabled = true;
    
    const originalState = getState();
    if (!originalState.currentScaleIntervals || !originalState.currentScaleType) {
        alert("Please select a scale first before exporting for all keys.");
        button.disabled = false;
        return;
    }

    const zip = new JSZip();
    const scaleName = dom.playModeScaleSelect.options[dom.playModeScaleSelect.selectedIndex]?.text || 'current-scale';
    const sanitizedScaleName = scaleName.replace(/[^a-z0-9\s-]/gi, '').replace(/\s+/g, '-');
    const baseFilename = `${sanitizedScaleName}`;

    try {
        for (let i = 0; i < faces2.length; i++) {
            const key = faces2[i].split(' ')[0];
            button.textContent = `Processing ${key} (${i + 1}/12)...`;

            // Temporarily update state and UI for the current key
            updateState({ currentRootNote: key });
            updateFretboards(); // This redraws all diagrams with the new key.
            
            // Wait for DOM to update
            await delay(100); 

            // --- Capture Combined View ---
            const diagramPairContainer = dom.slideshowFretboardContainer.parentElement;
            const combinedUrl = await htmlToImage.toJpeg(diagramPairContainer, {
                quality: 0.95,
                backgroundColor: document.body.classList.contains('dark-mode') ? '#1b1b1b' : '#ffffff',
                pixelRatio: 2,
            });
            zip.file(`${key}-${baseFilename}-combined.jpg`, combinedUrl.split(',')[1], { base64: true });

            // --- Capture Fretboard Only View ---
            const fretboardUrl = await htmlToImage.toJpeg(dom.slideshowFretboardContainer, {
                quality: 0.95,
                backgroundColor: document.body.classList.contains('dark-mode') ? '#1b1b1b' : '#ffffff',
                pixelRatio: 2,
            });
            zip.file(`${key}-${baseFilename}-fretboard-only.jpg`, fretboardUrl.split(',')[1], { base64: true });

            // --- Capture Piano Only View ---
            const pianoUrl = await htmlToImage.toJpeg(dom.slideshowPianoContainer, {
                quality: 0.95,
                backgroundColor: document.body.classList.contains('dark-mode') ? '#1b1b1b' : '#ffffff',
                pixelRatio: 2,
            });
            zip.file(`${key}-${baseFilename}-piano-only.jpg`, pianoUrl.split(',')[1], { base64: true });
        }

        button.textContent = 'Zipping...';
        const zipContent = await zip.generateAsync({ type: 'blob' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(zipContent);
        link.download = `${sanitizedScaleName}-all-keys.zip`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(link.href);

    } catch (error) {
        console.error('Error exporting all keys to ZIP:', error);
        alert('An error occurred during the export process. Please check the console for details.');
    } finally {
        // Restore original state
        updateState({ currentRootNote: originalState.currentRootNote });
        updateFretboards(); // Redraw with original key.
        button.disabled = false;
        button.textContent = 'Export All Keys to Zip';
    }
}

async function exportDiagramsToZip() {
    dom.exportDiagramsButton.disabled = true;
    dom.exportDiagramsButton.textContent = 'Exporting...';

    try {
        const zip = new JSZip();
        // Target all diagram pairs within the individual fretboards wrapper
        const diagramWrappers = document.querySelectorAll('#individual-fretboards-wrapper .diagram-pair-container');

        for (const diagramPair of diagramWrappers) {
            const fretboardContainer = diagramPair.querySelector('.fretboard-display');
            const pianoContainer = diagramPair.querySelector('.piano-display');
            
            // Find the title elements for the diagram to create a filename
            let titleElement = diagramPair.previousElementSibling;
            while (titleElement && !['H2', 'H3'].includes(titleElement.tagName)) {
                titleElement = titleElement.previousElementSibling;
            }
             
            let h2Title = diagramPair.parentElement.querySelector('h2');
            let h3Value = diagramPair.previousElementSibling;

            // Basic santization for filenames
            const sanitize = (str) => str.trim().toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');

            let baseName = 'diagram';
            if (h2Title) {
                baseName = sanitize(h2Title.textContent);
            }
            if (h3Value && h3Value.tagName === 'H3' && h3Value.textContent) {
                 const subName = sanitize(h3Value.textContent);
                 if (subName) {
                    baseName += `_${subName}`;
                 }
            }

            // Skip empty diagrams that aren't being displayed
            if (!fretboardContainer || fretboardContainer.clientHeight === 0) {
                continue;
            }

            // Convert and add fretboard
            if (fretboardContainer) {
                try {
                    const fretboardJpg = await htmlToImage.toJpeg(fretboardContainer, { quality: 0.95, backgroundColor: '#ffffff', pixelRatio: 2 });
                    // Extract base64 data from the data URL
                    zip.file(`${baseName}-fretboard.jpg`, fretboardJpg.split(',')[1], { base64: true });
                } catch (e) {
                    console.error(`Could not convert fretboard for ${baseName}:`, e);
                }
            }

            // Convert and add piano
            if (pianoContainer && pianoContainer.clientHeight > 0) {
                 try {
                    const pianoJpg = await htmlToImage.toJpeg(pianoContainer, { quality: 0.95, backgroundColor: '#ffffff', pixelRatio: 2 });
                    zip.file(`${baseName}-piano.jpg`, pianoJpg.split(',')[1], { base64: true });
                } catch (e) {
                    console.error(`Could not convert piano for ${baseName}:`, e);
                }
            }
        }

        // Generate and download zip
        if (Object.keys(zip.files).length > 0) {
            const zipContent = await zip.generateAsync({ type: 'blob' });
            const link = document.createElement('a');
            link.href = URL.createObjectURL(zipContent);
            link.download = 'practice-gen-diagrams.zip';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(link.href);
        } else {
            alert("No diagrams available to export.");
        }

    } catch (error) {
        console.error('Error creating zip file:', error);
        alert('An error occurred while exporting the diagrams.');
    } finally {
        dom.exportDiagramsButton.disabled = false;
        dom.exportDiagramsButton.textContent = 'Export Diagrams';
    }
}

function toggleFretboardDisplayMode() {
    const currentState = getState();
    const newMode = currentState.fretboardDisplayMode === 'intervals' ? 'notes' : 'intervals';
    updateState({ fretboardDisplayMode: newMode });
    
    dom.toggleDisplayModeButton.textContent = newMode === 'intervals' ? 'Show Note Names' : 'Show Intervals';
    
    // Redraw all fretboards
    updateFretboards();
}

function cycleFretboardDisplayMode() {
    const currentState = getState();
    const currentMode = currentState.fretboardDisplayMode;
    let newMode;
    let buttonText;

    if (currentMode === 'intervals') {
        newMode = 'notes';
        buttonText = 'Note';
    } else if (currentMode === 'notes') {
        newMode = 'dots';
        buttonText = 'Dot';
    } else if (currentMode === 'dots') {
        newMode = 'blank';
        buttonText = 'Blk';
    } else { // 'blank'
        newMode = 'intervals';
        buttonText = 'Int';
    }

    updateState({ fretboardDisplayMode: newMode });
    
    if (dom.footerDisplayModeButton) {
        dom.footerDisplayModeButton.textContent = buttonText;
    }
    
    // Also update old button for consistency if it's still used somewhere
    if (dom.toggleDisplayModeButton) {
        let fullText;
        switch(newMode) {
            case 'intervals': fullText = 'Show Note Names'; break;
            case 'notes': fullText = 'Show Dots Only'; break;
            case 'dots': fullText = 'Show Blank'; break;
            case 'blank': fullText = 'Show Intervals'; break;
            default: fullText = 'Show Intervals';
        }
        dom.toggleDisplayModeButton.textContent = fullText;
    }
    
    updateFretboards();
}

function handleFretboardColorChange(event) {
    const newColor = event.target.value;
    document.documentElement.style.setProperty('--fretboard-bg-color', newColor);
    localStorage.setItem('fretboardColor', newColor);
}

function toggleStartFretFilter() {
    // This function is no longer needed as the UI is removed.
    // The logic is now handled by the new start/end fret inputs.
}

function toggleTransposeFilter() {
    const state = getState();
    if (!state.currentTranspositionValue) {
        alert('Please draw a "Transpose Card" first.');
        return;
    }

    const newState = !state.isTransposeFilterActive;
    updateState({ isTransposeFilterActive: newState });

    updateTransposeFilterButtonText();
    updateFretboards();
}

function toggleDetailsVisibility() {
    const state = getState();
    const newDetailsVisible = !state.areDetailsVisible;
    updateState({ areDetailsVisible: newDetailsVisible });

    dom.toggleDetailsButton.textContent = newDetailsVisible ? 'Hide Details' : 'Show Details';

    if (newDetailsVisible) {
        document.body.classList.remove('details-hidden');
    } else {
        document.body.classList.add('details-hidden');
    }
}

function toggleDemoMode() {
    const state = getState();
    const newDemoMode = !state.isDemoMode;
    updateState({ isDemoMode: newDemoMode });

    // 1. Update button text and style
    dom.toggleDemoModeButton.textContent = newDemoMode ? 'Demo Mode (On)' : 'Demo Mode (Off)';
    dom.toggleDemoModeButton.style.backgroundColor = newDemoMode ? '#4CAF50' : '#ff9800';

    // 2. Apply class to body for CSS hiding/showing
    if (newDemoMode) {
        document.body.classList.add('demo-mode-active');
    } else {
        document.body.classList.remove('demo-mode-active');
    }
}

function updateAllControlDropdowns() {
    const { currentRootNote } = getState();
    const scaleName = dom.card2.querySelector('.card-name')?.textContent || '';

    if (currentRootNote) {
        // This is for the sidebar dropdown
        const keyOption = Array.from(dom.playModeKeySelect.options).find(opt => opt.value.startsWith(currentRootNote));
        if (keyOption) {
            dom.playModeKeySelect.value = keyOption.value;
        } else {
             dom.playModeKeySelect.value = currentRootNote;
        }
    }
    
    if (scaleName) {
        if (dom.playModeScaleSelect) dom.playModeScaleSelect.value = scaleName;
        if (dom.footerScaleSelect) dom.footerScaleSelect.value = scaleName;
    }
}

function updatePlayModeDropdowns() {
    const { currentRootNote, currentScaleType } = getState();
    const scaleName = dom.card2.querySelector('.card-name')?.textContent || '';

    if (currentRootNote) {
        // Find the option whose text starts with the note (e.g., "C# / Db" starts with "C#")
        const keyOption = Array.from(dom.playModeKeySelect.options).find(opt => opt.value.startsWith(currentRootNote));
        if (keyOption) {
            dom.playModeKeySelect.value = keyOption.value;
        } else {
             dom.playModeKeySelect.value = currentRootNote;
        }
    }
    
    if (scaleName) {
        dom.playModeScaleSelect.value = scaleName;
    }
}

function togglePlayMode() {
    const state = getState();
    const newPlayMode = !state.isPlayMode;
    updateState({ isPlayMode: newPlayMode });

    // 1. Update button text and style
    dom.togglePlayModeButton.textContent = newPlayMode ? 'Play Mode (On)' : 'Play Mode (Off)';
    dom.togglePlayModeButton.style.backgroundColor = newPlayMode ? '#4CAF50' : '#ff9800';

    // 2. Apply class to body for CSS hiding/showing
    if (newPlayMode) {
        document.body.classList.add('play-mode-active');
        // dom.drawnValuesSummary is permanently hidden via CSS
        updateAllControlDropdowns();
    } else {
        document.body.classList.remove('play-mode-active');
        // dom.drawnValuesSummary is permanently hidden via CSS
    }
}

function openSidebar() {
    closeRightSidebar(); // Ensure other sidebar is closed
    dom.sidebar.classList.add('open');
    document.body.classList.add('sidebar-open');
}

function closeSidebar() {
    dom.sidebar.classList.remove('open');
    document.body.classList.remove('sidebar-open');
}

function openRightSidebar() {
    closeSidebar(); // Ensure other sidebar is closed
    dom.rightSidebar.classList.add('open');
    document.body.classList.add('sidebar-open');
}

function closeRightSidebar() {
    dom.rightSidebar.classList.remove('open');
    document.body.classList.remove('sidebar-open');
}

function showIntervalsOverlay() {
    const { currentRootNote, startFret, endFret } = getState();

    if (!currentRootNote) {
        alert('Please select a root note first.');
        return;
    }

    const intervalsGrid = document.getElementById('intervals-grid');
    intervalsGrid.innerHTML = ''; // Clear previous content

    const intervals = ['R', 'm2', 'M2', 'm3', 'M3', 'P4', 'b5', 'P5', 'm6', 'M6', 'm7', 'M7'];

    intervals.forEach((interval, index) => {
        const thumbnailContainer = document.createElement('div');
        thumbnailContainer.className = 'interval-thumbnail';

        const title = document.createElement('h4');
        title.textContent = interval;
        thumbnailContainer.appendChild(title);

        const fretboardContainer = document.createElement('div');
        fretboardContainer.className = 'thumbnail-fretboard';
        const pianoContainer = document.createElement('div');
        pianoContainer.className = 'thumbnail-piano';

        thumbnailContainer.appendChild(fretboardContainer);
        thumbnailContainer.appendChild(pianoContainer);

        intervalsGrid.appendChild(thumbnailContainer);

        // Create diagrams
        createFretboard(fretboardContainer, `interval-thumb-fret-${index}`, startFret, endFret);
        createPiano(pianoContainer, `interval-thumb-piano-${index}`);

        // Update diagrams
        const intervalsToDisplay = ['R'];
        if (interval !== 'R') {
            intervalsToDisplay.push(interval);
        }
        updateFretboardDisplay(fretboardContainer, intervalsToDisplay, false); // isScale = false
        updatePianoDisplay(pianoContainer, intervalsToDisplay, false); // isScale = false
    });

    document.getElementById('intervals-overlay').style.display = 'flex';
}

function hideIntervalsOverlay() {
    document.getElementById('intervals-overlay').style.display = 'none';
}

function showScalesOverlay() {
    const { currentRootNote, startFret, endFret } = getState();

    if (!currentRootNote) {
        alert('Please select a root note first.');
        return;
    }

    const scalesGrid = document.getElementById('scales-grid');
    scalesGrid.innerHTML = ''; // Clear previous content

    // Use the comprehensive scales list from data.js
    const allScales = scales;

    allScales.forEach((scale, index) => {
        const thumbnailContainer = document.createElement('div');
        thumbnailContainer.className = 'interval-thumbnail'; // Re-use styling

        const title = document.createElement('h4');
        title.textContent = scale.name;
        thumbnailContainer.appendChild(title);

        const fretboardContainer = document.createElement('div');
        fretboardContainer.className = 'thumbnail-fretboard';
        const pianoContainer = document.createElement('div');
        pianoContainer.className = 'thumbnail-piano';

        thumbnailContainer.appendChild(fretboardContainer);
        thumbnailContainer.appendChild(pianoContainer);

        scalesGrid.appendChild(thumbnailContainer);

        // Create diagrams
        createFretboard(fretboardContainer, `scale-thumb-fret-${index}`, startFret, endFret);
        createPiano(pianoContainer, `scale-thumb-piano-${index}`);

        // Update diagrams
        let intervalsToDisplay = scale.intervals.split(', ').map(s => s.trim());
        if (scale.intervals === 'All 12 notes') {
            intervalsToDisplay = [scale.intervals];
        } else if (!intervalsToDisplay.includes('R')) {
            intervalsToDisplay.unshift('R');
        }
        
        updateFretboardDisplay(fretboardContainer, intervalsToDisplay, true); // isScale = true
        updatePianoDisplay(pianoContainer, intervalsToDisplay, true); // isScale = true
    });

    document.getElementById('scales-overlay').style.display = 'flex';
}

function hideScalesOverlay() {
    document.getElementById('scales-overlay').style.display = 'none';
}

function showChordsOverlay() {
    const { currentRootNote, startFret, endFret } = getState();

    if (!currentRootNote) {
        alert('Please select a root note first.');
        return;
    }

    const chordsGrid = document.getElementById('chords-grid');
    chordsGrid.innerHTML = ''; // Clear previous content

    // Use the comprehensive chords list from data.js
    const allChords = chords;

    allChords.forEach((chord, index) => {
        const thumbnailContainer = document.createElement('div');
        thumbnailContainer.className = 'interval-thumbnail'; // Re-use styling

        const title = document.createElement('h4');
        title.textContent = chord.name;
        thumbnailContainer.appendChild(title);

        const fretboardContainer = document.createElement('div');
        fretboardContainer.className = 'thumbnail-fretboard';
        const pianoContainer = document.createElement('div');
        pianoContainer.className = 'thumbnail-piano';

        thumbnailContainer.appendChild(fretboardContainer);
        thumbnailContainer.appendChild(pianoContainer);

        chordsGrid.appendChild(thumbnailContainer);

        // Create diagrams
        createFretboard(fretboardContainer, `chord-thumb-fret-${index}`, startFret, endFret);
        createPiano(pianoContainer, `chord-thumb-piano-${index}`);

        // Update diagrams
        let intervalsToDisplay = chord.intervals.split(', ').map(s => s.trim());
        if (!intervalsToDisplay.includes('R')) {
            intervalsToDisplay.unshift('R');
        }
        
        updateFretboardDisplay(fretboardContainer, intervalsToDisplay, false); // isScale = false
        updatePianoDisplay(pianoContainer, intervalsToDisplay, false); // isScale = false
    });

    document.getElementById('chords-overlay').style.display = 'flex';
}

function hideChordsOverlay() {
    document.getElementById('chords-overlay').style.display = 'none';
}

function showTriadsOverlay() {
    const { currentRootNote, startFret, endFret } = getState();

    if (!currentRootNote) {
        alert('Please select a root note first.');
        return;
    }

    const triadsGrid = document.getElementById('triads-grid');
    triadsGrid.innerHTML = ''; // Clear previous content

    // Use the triads list from data.js
    const allTriads = triads;

    allTriads.forEach((triadIntervals, index) => {
        const thumbnailContainer = document.createElement('div');
        thumbnailContainer.className = 'interval-thumbnail'; // Re-use styling

        const title = document.createElement('h4');
        title.textContent = triadIntervals; // The raw interval string is the title
        thumbnailContainer.appendChild(title);

        const fretboardContainer = document.createElement('div');
        fretboardContainer.className = 'thumbnail-fretboard';
        const pianoContainer = document.createElement('div');
        pianoContainer.className = 'thumbnail-piano';

        thumbnailContainer.appendChild(fretboardContainer);
        thumbnailContainer.appendChild(pianoContainer);

        triadsGrid.appendChild(thumbnailContainer);

        // Create diagrams
        createFretboard(fretboardContainer, `triad-thumb-fret-${index}`, startFret, endFret);
        createPiano(pianoContainer, `triad-thumb-piano-${index}`);

        // Update diagrams
        let intervalsToDisplay = triadIntervals.split(', ').map(s => s.trim());
        
        updateFretboardDisplay(fretboardContainer, intervalsToDisplay, false); // isScale = false
        updatePianoDisplay(pianoContainer, intervalsToDisplay, false); // isScale = false
    });

    document.getElementById('triads-overlay').style.display = 'flex';
}

function hideTriadsOverlay() {
    document.getElementById('triads-overlay').style.display = 'none';
}

function showTetradsOverlay() {
    const { currentRootNote, startFret, endFret } = getState();

    if (!currentRootNote) {
        alert('Please select a root note first.');
        return;
    }

    const tetradsGrid = document.getElementById('tetrads-grid');
    tetradsGrid.innerHTML = ''; // Clear previous content

    // Use the tetrads list from data.js
    const allTetrads = tetrads;

    allTetrads.forEach((tetradIntervals, index) => {
        const thumbnailContainer = document.createElement('div');
        thumbnailContainer.className = 'interval-thumbnail'; // Re-use styling

        const title = document.createElement('h4');
        title.textContent = tetradIntervals; // The raw interval string is the title
        thumbnailContainer.appendChild(title);

        const fretboardContainer = document.createElement('div');
        fretboardContainer.className = 'thumbnail-fretboard';
        const pianoContainer = document.createElement('div');
        pianoContainer.className = 'thumbnail-piano';

        thumbnailContainer.appendChild(fretboardContainer);
        thumbnailContainer.appendChild(pianoContainer);

        tetradsGrid.appendChild(thumbnailContainer);

        // Create diagrams
        createFretboard(fretboardContainer, `tetrad-thumb-fret-${index}`, startFret, endFret);
        createPiano(pianoContainer, `tetrad-thumb-piano-${index}`);

        // Update diagrams
        let intervalsToDisplay = tetradIntervals.split(', ').map(s => s.trim());
        
        updateFretboardDisplay(fretboardContainer, intervalsToDisplay, false); // isScale = false
        updatePianoDisplay(pianoContainer, intervalsToDisplay, false); // isScale = false
    });

    document.getElementById('tetrads-overlay').style.display = 'flex';
}

function hideTetradsOverlay() {
    document.getElementById('tetrads-overlay').style.display = 'none';
}

function showPentadsOverlay() {
    const { currentRootNote, startFret, endFret } = getState();

    if (!currentRootNote) {
        alert('Please select a root note first.');
        return;
    }

    const pentadsGrid = document.getElementById('pentads-grid');
    pentadsGrid.innerHTML = ''; // Clear previous content

    // Use the pentads list from data.js
    const allPentads = pentads;

    allPentads.forEach((pentadIntervals, index) => {
        const thumbnailContainer = document.createElement('div');
        thumbnailContainer.className = 'interval-thumbnail'; // Re-use styling

        const title = document.createElement('h4');
        title.textContent = pentadIntervals; // The raw interval string is the title
        thumbnailContainer.appendChild(title);

        const fretboardContainer = document.createElement('div');
        fretboardContainer.className = 'thumbnail-fretboard';
        const pianoContainer = document.createElement('div');
        pianoContainer.className = 'thumbnail-piano';

        thumbnailContainer.appendChild(fretboardContainer);
        thumbnailContainer.appendChild(pianoContainer);

        pentadsGrid.appendChild(thumbnailContainer);

        // Create diagrams
        createFretboard(fretboardContainer, `pentad-thumb-fret-${index}`, startFret, endFret);
        createPiano(pianoContainer, `pentad-thumb-piano-${index}`);

        // Update diagrams
        let intervalsToDisplay = pentadIntervals.split(', ').map(s => s.trim());
        
        updateFretboardDisplay(fretboardContainer, intervalsToDisplay, false); // isScale = false
        updatePianoDisplay(pianoContainer, intervalsToDisplay, false); // isScale = false
    });

    document.getElementById('pentads-overlay').style.display = 'flex';
}

function hidePentadsOverlay() {
    document.getElementById('pentads-overlay').style.display = 'none';
}

function showQuizSelection() {
    dom.quizSelectionOverlay.style.display = 'flex';
}

function hideQuizSelection() {
    dom.quizSelectionOverlay.style.display = 'none';
}

function initializeEventListeners() {
    dom.rollButton1.addEventListener('click', async () => {
        const keyChanged = await rollDie(dom.die1, faces1, dom.rollButton1);
        if (keyChanged) {
            updateCurrentKeyDisplay();
            updateAllControlDropdowns();
        }
    });
    dom.rollButton2.addEventListener('click', async () => {
        const keyChanged = await rollDie(dom.die2, faces2, dom.rollButton2);
        if (keyChanged) {
            updateCurrentKeyDisplay();
            updateAllControlDropdowns();
        }
    });
    dom.rollButton3.addEventListener('click', () => {
        const { currentScaleIntervals } = getState();
        const currentFaces = currentScaleIntervals ? faces3.filter(f => currentScaleIntervals.includes(f) || f === 'R') : faces3;
        rollDie(dom.die3, currentFaces, dom.rollButton3);
    });
    dom.rollButton4.addEventListener('click', () => rollDie(dom.die4, faces4, dom.rollButton4));
    dom.rollButton5.addEventListener('click', () => rollDie(dom.die5, startFrets, dom.rollButton5));

    dom.drawButton1.addEventListener('click', () => drawCard(dom.card1, chords, dom.drawButton1, true));
    dom.drawButtonChord2.addEventListener('click', () => drawCard(dom.cardChord2, chords, dom.drawButtonChord2, true, 'currentChordIntervals', dom.card1));
    dom.drawButton2.addEventListener('click', () => {
        drawScaleCard(dom.card2, scales, dom.drawButton2)
            .then(() => {
                updateCurrentKeyDisplay();
                updateAllControlDropdowns();
            });
    });
    dom.drawButton3.addEventListener('click', () => drawCard(dom.card3, triads, dom.drawButton3));
    dom.drawButtonTriad2.addEventListener('click', () => drawCard(dom.cardTriad2, triads, dom.drawButtonTriad2, false, 'currentTriadIntervals', dom.card3));
    dom.drawButton4.addEventListener('click', () => drawCard(dom.card4, tetrads, dom.drawButton4));
    dom.drawButtonTetrad2.addEventListener('click', () => drawCard(dom.cardTetrad2, tetrads, dom.drawButtonTetrad2, false, 'currentTetradIntervals', dom.card4));
    dom.drawButton5.addEventListener('click', () => drawCard(dom.card5, pentads, dom.drawButton5));
    dom.drawButtonPentad2.addEventListener('click', () => drawCard(dom.cardPentad2, pentads, dom.drawButtonPentad2, false, 'currentPentadIntervals', dom.card5));
    dom.drawButton6.addEventListener('click', () => drawCard(dom.card6, transposeCards, dom.drawButton6));
    dom.drawButton7.addEventListener('click', () => drawCard(dom.card7, melodicPatterns, dom.drawButton7));
    dom.drawButton8.addEventListener('click', () => drawCard(dom.card8, threeNoteMelodicPatterns, dom.drawButton8));
    dom.drawButton9.addEventListener('click', () => drawCard(dom.card9, fourNoteMelodicPatterns, dom.drawButton9));
    dom.drawButton10.addEventListener('click', () => drawCard(dom.card10, twoStringSets, dom.drawButton10));
    dom.drawButton11.addEventListener('click', () => drawCard(dom.card11, threeStringSets, dom.drawButton11));
    dom.drawButton13.addEventListener('click', () => drawCard(dom.card13, fourStringSets, dom.drawButton13));
    dom.drawButton12.addEventListener('click', () => drawCard(dom.card12, chordProgressions, dom.drawButton12, true));
    dom.drawButtonInterval2.addEventListener('click', () => drawCard(dom.cardInterval2, faces3, dom.drawButtonInterval2, false, 'currentInterval', dom.die3));
    
    // New listener for CoF
    dom.drawButtonCof.addEventListener('click', () => handleCofView(dom.drawButtonCof));

    dom.clearScaleButton.addEventListener('click', clearScale);
    dom.drawAllButton.addEventListener('click', drawAll);
    dom.exportDiagramsButton.addEventListener('click', exportDiagramsToZip);

    // New listener for quiz mode
    if (dom.quizModeButton) {
        dom.quizModeButton.addEventListener('click', showQuizSelection);
    }
    if (dom.quizSelectionCloseButton) {
        dom.quizSelectionCloseButton.addEventListener('click', hideQuizSelection);
    }
    if (dom.startScaleQuizButton) {
        dom.startScaleQuizButton.addEventListener('click', () => {
            hideQuizSelection();
            startScaleQuiz();
        });
    }
    if (dom.startIntervalQuizButton) {
        dom.startIntervalQuizButton.addEventListener('click', () => {
            hideQuizSelection();
            startIntervalQuiz();
        });
    }

    // New listener for single fretboard export
    const exportJpgButton = document.getElementById('export-fretboard-jpg-button');
    if(exportJpgButton) {
        exportJpgButton.addEventListener('click', exportCurrentFretboardToJpg);
    }
    const exportFretboardOnlyJpgButton = document.getElementById('export-fretboard-only-jpg-button');
    if (exportFretboardOnlyJpgButton) {
        exportFretboardOnlyJpgButton.addEventListener('click', exportFretboardOnlyToJpg);
    }
    
    const exportAllScalesIncrementallyButton = document.getElementById('export-all-scales-incrementally-zip-button');
    if (exportAllScalesIncrementallyButton) {
        exportAllScalesIncrementallyButton.addEventListener('click', exportAllScalesIncrementallyToZip);
    }

    const exportAllKeysIncrementallyButton = document.getElementById('export-all-keys-incrementally-zip-button');
    if (exportAllKeysIncrementallyButton) {
        exportAllKeysIncrementallyButton.addEventListener('click', exportAllKeysIncrementallyToZip);
    }

    const exportAllScalesButton = document.getElementById('export-all-scales-zip-button');
    if (exportAllScalesButton) {
        exportAllScalesButton.addEventListener('click', exportAllScalesToZip);
    }

    const exportAllScalesAllKeysButton = document.getElementById('export-all-scales-all-keys-zip-button');
    if (exportAllScalesAllKeysButton) {
        exportAllScalesAllKeysButton.addEventListener('click', exportAllScalesAllKeysToZip);
    }

    const exportPianoOnlyJpgButton = document.getElementById('export-piano-only-jpg-button');
    if (exportPianoOnlyJpgButton) {
        exportPianoOnlyJpgButton.addEventListener('click', exportPianoOnlyToJpg);
    }
    const exportAllKeysButton = document.getElementById('export-all-keys-zip-button');
    if (exportAllKeysButton) {
        exportAllKeysButton.addEventListener('click', exportAllKeysToZip);
    }

    // Export to GIF feature removed

    if (dom.toggleDisplayModeButton) dom.toggleDisplayModeButton.addEventListener('click', toggleFretboardDisplayMode);
    if (dom.footerDisplayModeButton) dom.footerDisplayModeButton.addEventListener('click', cycleFretboardDisplayMode);
    dom.toggleFretNumbersButton.addEventListener('click', toggleFretNumbersVisibility);
    dom.toggleStartFretFilterButton.addEventListener('click', toggleStartFretFilter);
    dom.toggleTransposeFilterButton.addEventListener('click', toggleTransposeFilter);
    
    dom.toggleDetailsButton.addEventListener('click', toggleDetailsVisibility);
    dom.toggleSlideshowModeButton.addEventListener('click', toggleSlideshowMode); // New listener
    
    // Add listener for the play mode slideshow button
    const toggleSlideshowModeButtonPlaymode = document.getElementById('toggle-slideshow-mode-button-playmode');
    if (toggleSlideshowModeButtonPlaymode) {
        toggleSlideshowModeButtonPlaymode.addEventListener('click', toggleSlideshowMode);
    }
    
    // Slideshow playback controls
    const playButton = document.getElementById('slideshow-play-button');
    const pauseButton = document.getElementById('slideshow-pause-button');
    const stopButton = document.getElementById('slideshow-stop-button');
    const backButton = document.getElementById('slideshow-back-button');
    const forwardButton = document.getElementById('slideshow-forward-button');
    const rerandomizeButton = document.getElementById('slideshow-rerandomize-button');
    
    if (playButton) playButton.addEventListener('click', playSlideshow);
    if (pauseButton) pauseButton.addEventListener('click', pauseSlideshow);
    if (stopButton) stopButton.addEventListener('click', stopSlideshow);
    if (backButton) backButton.addEventListener('click', previousSlide);
    if (forwardButton) forwardButton.addEventListener('click', nextSlide);
    if (rerandomizeButton) rerandomizeButton.addEventListener('click', rerandomizeAll);
    
    // New listener for Play Mode
    dom.togglePlayModeButton.addEventListener('click', togglePlayMode);

    // Sidebar listeners
    dom.hamburgerMenu.addEventListener('click', openSidebar);
    dom.closeSidebarButton.addEventListener('click', closeSidebar);
    dom.rightHamburgerMenu.addEventListener('click', openRightSidebar);
    dom.closeRightSidebarButton.addEventListener('click', closeRightSidebar);

    // Key Changer Listeners
    dom.keyUpButton.addEventListener('click', () => changeKey(1));
    dom.keyDownButton.addEventListener('click', () => changeKey(-1));

    // Dropdown/Modal listeners
    dom.dropdownCloseButton.addEventListener('click', closeDropdown);
    dom.dropdownOverlay.addEventListener('click', handleDropdownOverlayClick);

    // New intervals overlay listeners
    const generateIntervalsButton = document.getElementById('generate-intervals-button');
    if (generateIntervalsButton) {
        generateIntervalsButton.addEventListener('click', showIntervalsOverlay);
    }
    const intervalsOverlay = document.getElementById('intervals-overlay');
    const intervalsCloseButton = document.getElementById('intervals-close-button');
    if (intervalsCloseButton) {
        intervalsCloseButton.addEventListener('click', hideIntervalsOverlay);
    }
    if (intervalsOverlay) {
        intervalsOverlay.addEventListener('click', (e) => {
            if (e.target === intervalsOverlay) {
                hideIntervalsOverlay();
            }
        });
    }

    // New scales overlay listeners
    const generateScalesButton = document.getElementById('generate-scales-button');
    if (generateScalesButton) {
        generateScalesButton.addEventListener('click', showScalesOverlay);
    }
    const scalesOverlay = document.getElementById('scales-overlay');
    const scalesCloseButton = document.getElementById('scales-close-button');
    if (scalesCloseButton) {
        scalesCloseButton.addEventListener('click', hideScalesOverlay);
    }
    if (scalesOverlay) {
        scalesOverlay.addEventListener('click', (e) => {
            if (e.target === scalesOverlay) {
                hideScalesOverlay();
            }
        });
    }

    // New chords overlay listeners
    const generateChordsButton = document.getElementById('generate-chords-button');
    if (generateChordsButton) {
        generateChordsButton.addEventListener('click', showChordsOverlay);
    }
    const chordsOverlay = document.getElementById('chords-overlay');
    const chordsCloseButton = document.getElementById('chords-close-button');
    if (chordsCloseButton) {
        chordsCloseButton.addEventListener('click', hideChordsOverlay);
    }
    if (chordsOverlay) {
        chordsOverlay.addEventListener('click', (e) => {
            if (e.target === chordsOverlay) {
                hideChordsOverlay();
            }
        });
    }

    // New triads overlay listeners
    const generateTriadsButton = document.getElementById('generate-triads-button');
    if (generateTriadsButton) {
        generateTriadsButton.addEventListener('click', showTriadsOverlay);
    }
    const triadsOverlay = document.getElementById('triads-overlay');
    const triadsCloseButton = document.getElementById('triads-close-button');
    if (triadsCloseButton) {
        triadsCloseButton.addEventListener('click', hideTriadsOverlay);
    }
    if (triadsOverlay) {
        triadsOverlay.addEventListener('click', (e) => {
            if (e.target === triadsOverlay) {
                hideTriadsOverlay();
            }
        });
    }

    // New tetrads overlay listeners
    const generateTetradsButton = document.getElementById('generate-tetrads-button');
    if (generateTetradsButton) {
        generateTetradsButton.addEventListener('click', showTetradsOverlay);
    }
    const tetradsOverlay = document.getElementById('tetrads-overlay');
    const tetradsCloseButton = document.getElementById('tetrads-close-button');
    if (tetradsCloseButton) {
        tetradsCloseButton.addEventListener('click', hideTetradsOverlay);
    }
    if (tetradsOverlay) {
        tetradsOverlay.addEventListener('click', (e) => {
            if (e.target === tetradsOverlay) {
                hideTetradsOverlay();
            }
        });
    }

    // New pentads overlay listeners
    const generatePentadsButton = document.getElementById('generate-pentads-button');
    if (generatePentadsButton) {
        generatePentadsButton.addEventListener('click', showPentadsOverlay);
    }
    const pentadsOverlay = document.getElementById('pentads-overlay');
    const pentadsCloseButton = document.getElementById('pentads-close-button');
    if (pentadsCloseButton) {
        pentadsCloseButton.addEventListener('click', hidePentadsOverlay);
    }
    if (pentadsOverlay) {
        pentadsOverlay.addEventListener('click', (e) => {
            if (e.target === pentadsOverlay) {
                hidePentadsOverlay();
            }
        });
    }

    // Listener for collapsible generator buttons
    const toggleGeneratorButtons = document.getElementById('toggle-generator-buttons');
    if (toggleGeneratorButtons) {
        toggleGeneratorButtons.addEventListener('click', () => {
            document.getElementById('generator-buttons-container').classList.toggle('collapsed');
        });
    }

    // Lesson dropdown listener
    dom.lessonSelect.addEventListener('change', handleLessonChange);
    
    // Fretboard Color Picker
    if (dom.fretboardColorPicker) {
        dom.fretboardColorPicker.addEventListener('input', handleFretboardColorChange);
    }
    
    // Play Mode selector listeners
    dom.playModeKeySelect.addEventListener('change', handlePlayModeSelectionChange);
    dom.playModeScaleSelect.addEventListener('change', handlePlayModeSelectionChange);

    // Fret range input listeners
    dom.startFretInput.addEventListener('change', handleFretRangeChange);
    dom.endFretInput.addEventListener('change', handleFretRangeChange);
    dom.resetFretRangeButton.addEventListener('click', resetFretRange);
    dom.fretRangeUpButton.addEventListener('click', () => shiftFretRange(1));
    dom.fretRangeDownButton.addEventListener('click', () => shiftFretRange(-1));
    
    // New listener for tuning change
    dom.tuningSelect.addEventListener('change', handleTuningChange);

    // New listener for footer scale select
    dom.footerScaleSelect.addEventListener('change', handleFooterScaleChange);

    // New listeners for footer fret shifter
    dom.fretUpButton.addEventListener('click', () => shiftFretRange(1));
    dom.fretDownButton.addEventListener('click', () => shiftFretRange(-1));

    // New listener for extending fret range
    dom.fretExtendButton.addEventListener('click', extendFretRange);

    // New listener for reducing fret range
    dom.fretReduceButton.addEventListener('click', reduceFretRange);

    // Sync duration inputs
    const syncDurationInputs = (source, target) => {
        target.value = source.value;
    };
    dom.slideshowDurationInput.addEventListener('input', () => syncDurationInputs(dom.slideshowDurationInput, dom.playModeSlideDuration));
    dom.playModeSlideDuration.addEventListener('input', () => syncDurationInputs(dom.playModeSlideDuration, dom.slideshowDurationInput));

    // Difficulty buttons
    dom.difficultyBeginner.addEventListener('click', () => handleDifficultyChange('Beginner'));
    dom.difficultyNovice.addEventListener('click', () => handleDifficultyChange('Novice'));
    dom.difficultyEasy.addEventListener('click', () => handleDifficultyChange('Easy'));
    dom.difficultyIntermediate.addEventListener('click', () => handleDifficultyChange('Intermediate'));
    dom.difficultyAdvanced.addEventListener('click', () => handleDifficultyChange('Advanced'));
    dom.difficultyExpert.addEventListener('click', () => handleDifficultyChange('Expert'));

    // Collapsible sections in sidebar
    document.querySelectorAll('.collapsible-header').forEach(header => {
        header.addEventListener('click', () => {
            const section = header.closest('.collapsible-section');
            if (section) {
                section.classList.toggle('open');
            }
        });
    });
}

async function applyLesson(lesson) {
    if (!lesson) return;

    // 1. Find the scale object from data
    const selectedScale = scales.find(s => s.name === lesson.scale);
    if (!selectedScale) {
        console.error(`Scale not found: ${lesson.scale}`);
        return;
    }

    const scaleIntervals = selectedScale.intervals.split(', ').map(s => s.trim());
    if (selectedScale.intervals !== 'All 12 notes' && !scaleIntervals.includes('R')) {
        scaleIntervals.unshift('R');
    }

    const scaleType = selectedScale.name.toLowerCase().includes('minor') ? 'minor' : selectedScale.name.toLowerCase().includes('major') ? 'major' : 'modal';
    
    // 2. Clear previous state that depends on scale
    resetDependentState();
    
    // 3. Update state directly
    updateState({
        currentRootNote: lesson.root,
        currentScaleIntervals: scaleIntervals,
        currentScaleType: scaleType
    });
    updateCurrentKeyDisplay();

    // 4. Update UI elements for Key and Scale
    dom.die2.textContent = lesson.root;
    dom.card2.innerHTML = `<span class="card-name">${selectedScale.name}</span><span class="card-intervals">${selectedScale.intervals}</span>`;
    dom.clearScaleButton.style.display = 'block';

    // 5. Update dependencies and fretboards to show the new scale
    updateDependentElements();
    updateFretboards();

    // 6. Redraw all scale-dependent items
    await redrawDependentOnScale();
    
    // 7. Final UI update after all draws are complete
    updateDrawnValuesDisplay();
    updateFretboards();
    updateAllControlDropdowns();
}

function handleLessonChange(event) {
    const lessonName = event.target.value;
    if (lessonName) {
        const selectedLesson = lessons.find(l => l.name === lessonName);
        applyLesson(selectedLesson);
    }
    stopSlideshow();
}

async function handlePlayModeSelectionChange() {
    stopSlideshow();
    const selectedKey = dom.playModeKeySelect.value;
    const selectedScaleName = dom.playModeScaleSelect.value;

    const lesson = {
        root: selectedKey.split(' ')[0], // Handle "C# / Db"
        scale: selectedScaleName
    };
    
    // applyLesson does exactly what we need
    await applyLesson(lesson);

    // Ensure the slideshow updates to show the new scale, as it's the main view in play mode.
    // The slideshow should already be on the scale slide, but we call this to be safe.
    updateFretboards(); 
}

async function handleFooterScaleChange() {
    const selectedScaleName = dom.footerScaleSelect.value;
    const { currentRootNote } = getState();

    // No root note is a blocker.
    if (!currentRootNote) {
        alert("Please select a key first.");
        // Revert dropdown to the currently displayed scale, if any
        const currentScaleName = dom.card2.querySelector('.card-name')?.textContent;
        if (currentScaleName) {
            dom.footerScaleSelect.value = currentScaleName;
        }
        return;
    }

    const lesson = {
        root: currentRootNote.split(' ')[0], // Handle "C# / Db"
        scale: selectedScaleName
    };
    
    await applyLesson(lesson);
}

function resetFretRange() {
    const defaultStartFret = 0;
    const defaultEndFret = 1;

    dom.startFretInput.value = defaultStartFret;
    dom.endFretInput.value = defaultEndFret;

    updateState({ startFret: defaultStartFret, endFret: defaultEndFret });
    initFretboards();
    updateFretboards();
    updateFretRangeDisplay();
    stopSlideshow();
}

function handleFretRangeChange() {
    const startFret = parseInt(dom.startFretInput.value, 10);
    const endFret = parseInt(dom.endFretInput.value, 10);

    if (startFret >= endFret) {
        alert("Start fret must be less than end fret.");
        const oldState = getState();
        dom.startFretInput.value = oldState.startFret;
        dom.endFretInput.value = oldState.endFret;
        return;
    }

    updateState({ startFret, endFret });
    // This will re-initialize all fretboards with the new range
    initFretboards();
    // Re-initialize quiz diagrams with new fret span
    initQuiz();
    // This will update the notes on the newly created fretboards
    updateFretboards();
    updateFretRangeDisplay();
    stopSlideshow();
}

function shiftFretRange(direction) {
    const state = getState();
    let newStartFret = state.startFret + direction;
    let newEndFret = state.endFret + direction;

    // Clamp values to valid ranges
    if (newStartFret < 0) {
        newStartFret = 0;
        newEndFret = state.endFret - state.startFret; // Maintain range width
    }
    if (newEndFret > 24) {
        newEndFret = 24;
        newStartFret = 24 - (state.endFret - state.startFret); // Maintain range width
    }
    if (newStartFret < 0) newStartFret = 0;

    // Update inputs and state
    dom.startFretInput.value = newStartFret;
    dom.endFretInput.value = newEndFret;

    updateState({ startFret: newStartFret, endFret: newEndFret });
    initFretboards();
    initQuiz();
    updateFretboards();
    updateFretRangeDisplay();
    stopSlideshow();
}

function extendFretRange() {
    const state = getState();
    let newEndFret = state.endFret + 1;

    // Clamp value to valid range
    if (newEndFret > 24) {
        newEndFret = 24;
    }
    
    if (newEndFret === state.endFret) return; // No change

    // Update input and state
    dom.endFretInput.value = newEndFret;
    updateState({ endFret: newEndFret });
    
    initFretboards();
    initQuiz();
    updateFretboards();
    updateFretRangeDisplay();
    stopSlideshow();
}

function reduceFretRange() {
    const state = getState();
    let newEndFret = state.endFret - 1;

    // Clamp value to valid range. endFret must be > startFret.
    if (newEndFret <= state.startFret) {
        newEndFret = state.startFret + 1;
    }
    
    if (newEndFret === state.endFret) return; // No change

    // Update input and state
    dom.endFretInput.value = newEndFret;
    updateState({ endFret: newEndFret });
    
    initFretboards();
    initQuiz();
    updateFretboards();
    updateFretRangeDisplay();
    stopSlideshow();
}

function handleDifficultyChange(difficulty) {
    const difficultySettings = {
        'Beginner': { tuningKey: '1-string-E', startFret: 0, endFret: 5 },
        'Novice': { tuningKey: '6-string-standard', startFret: 0, endFret: 1 },
        'Easy': { tuningKey: 'pair-6-and-5', startFret: 0, endFret: 7 },
        'Intermediate': { tuningKey: '4-string-bass-standard', startFret: 0, endFret: 12 },
        'Advanced': { tuningKey: '5-string-standard-guitar', startFret: 0, endFret: 15 },
        'Expert': { tuningKey: '6-string-standard', startFret: 0, endFret: 15 }
    };

    const settings = difficultySettings[difficulty];
    if (!settings) return;

    // 1. Update State
    updateState({
        currentTuning: TUNINGS[settings.tuningKey],
        startFret: settings.startFret,
        endFret: settings.endFret,
        currentDifficulty: difficulty
    });

    // 2. Update UI Controls
    dom.tuningSelect.value = settings.tuningKey;
    dom.startFretInput.value = settings.startFret;
    dom.endFretInput.value = settings.endFret;

    // 3. Update active button class
    document.querySelectorAll('.difficulty-button').forEach(btn => btn.classList.remove('active'));
    document.getElementById(`difficulty-${difficulty.toLowerCase()}`).classList.add('active');

    // 4. Re-render fretboards
    initFretboards();
    initQuiz();
    updateFretboards();
    updateFretRangeDisplay();
    stopSlideshow(); // Stop any running slideshow as the context has changed
}

function handleTuningChange() {
    const tuningKey = dom.tuningSelect.value;
    const newTuning = TUNINGS[tuningKey];
    if (newTuning) {
        updateState({ currentTuning: newTuning });
        initFretboards(); // This will recreate the fretboards with the correct number of strings
        initQuiz();
        updateFretboards(); // This will redraw the notes
    }
    stopSlideshow();
}

function changeKey(semitoneChange) {
    const state = getState();
    if (!state.currentRootNote) {
        // If no key is set, default to C and then change
        updateState({ currentRootNote: 'C' });
    }

    const currentNote = getState().currentRootNote.split(' ')[0];
    const currentIndex = faces2.findIndex(n => n.startsWith(currentNote));
    if (currentIndex === -1) return;

    const newIndex = (currentIndex + semitoneChange + faces2.length) % faces2.length;
    const newNote = faces2[newIndex].split(' ')[0];

    updateState({ currentRootNote: newNote });

    // Update UI
    dom.die2.textContent = newNote; // Update the die display
    updateAllControlDropdowns();
    updateFretboards();
    updateDrawnValuesDisplay();
    updateCurrentKeyDisplay();
}

function updateCurrentKeyDisplay() {
    const { currentRootNote } = getState();
    if (currentRootNote) {
        dom.currentKeyDisplay.textContent = currentRootNote.split(' ')[0];
        dom.keyUpButton.disabled = false;
        dom.keyDownButton.disabled = false;
    } else {
        dom.currentKeyDisplay.textContent = '--';
        dom.keyUpButton.disabled = true;
        dom.keyDownButton.disabled = true;
    }
}

function updateFretRangeDisplay() {
    const { startFret, endFret } = getState();
    if (dom.currentFretRangeDisplay) {
        dom.currentFretRangeDisplay.textContent = `${startFret}-${endFret}`;
    }
}

function setupFooterToggle() {
    const toggleButton = document.getElementById('footer-toggle-button');
    const footer = document.querySelector('footer');

    if (!toggleButton || !footer) return;

    const isCollapsed = localStorage.getItem('footerCollapsed') === 'true';
    if (isCollapsed) {
        footer.classList.add('collapsed');
        toggleButton.innerHTML = '&#9650;'; // Up arrow
    } else {
        footer.classList.remove('collapsed');
        toggleButton.innerHTML = '&#9660;'; // Down arrow
    }

    toggleButton.addEventListener('click', () => {
        const collapsed = footer.classList.toggle('collapsed');
        localStorage.setItem('footerCollapsed', collapsed);
        toggleButton.innerHTML = collapsed ? '&#9650;' : '&#9660;';
    });
}

function setupMobileViewToggle() {
    const toggle = document.getElementById('mobile-view-toggle');
    if (!toggle) return;

    // Check localStorage for saved preference
    const isMobileView = localStorage.getItem('mobileView') === 'true';
    if (isMobileView) {
        document.body.classList.add('mobile-view');
        toggle.checked = true;
    }

    toggle.addEventListener('change', (e) => {
        if (e.target.checked) {
            document.body.classList.add('mobile-view');
            localStorage.setItem('mobileView', 'true');
        } else {
            document.body.classList.remove('mobile-view');
            localStorage.setItem('mobileView', 'false');
        }
        stopSlideshow();
    });
}

function setupDarkModeToggle() {
    const toggle = dom.darkModeToggle;
    if (!toggle) return;

    const saved = localStorage.getItem('darkMode') === 'true';
    if (saved) {
        document.body.classList.add('dark-mode');
        toggle.textContent = 'Light Mode';
    } else {
        document.body.classList.remove('dark-mode');
        toggle.textContent = 'Dark Mode';
    }

    toggle.addEventListener('click', () => {
        const isDark = document.body.classList.toggle('dark-mode');
        localStorage.setItem('darkMode', isDark ? 'true' : 'false');
        toggle.textContent = isDark ? 'Light Mode' : 'Dark Mode';
    });
}

function applySavedFretboardColor() {
    const savedColor = localStorage.getItem('fretboardColor');
    if (savedColor) {
        document.documentElement.style.setProperty('--fretboard-bg-color', savedColor);
        if (dom.fretboardColorPicker) {
            dom.fretboardColorPicker.value = savedColor;
        }
    }
}

function populatePlayModeDropdowns() {
    // Populate Key dropdown
    faces2.forEach(key => {
        const option = document.createElement('option');
        option.value = key;
        option.textContent = key;
        dom.playModeKeySelect.appendChild(option);
    });

    // Populate Scale dropdown
    scales.forEach(scale => {
        const option = document.createElement('option');
        option.value = scale.name;
        option.textContent = scale.name;
        dom.playModeScaleSelect.appendChild(option);
    });
}

function populateFooterScaleDropdown() {
    if (!dom.footerScaleSelect) return;
    scales.forEach(scale => {
        const option = document.createElement('option');
        option.value = scale.name;
        option.textContent = scale.name;
        dom.footerScaleSelect.appendChild(option);
    });
}

function populateLessonButtons() {
    if (!dom.lessonButtonsContainer) return;
    dom.lessonButtonsContainer.innerHTML = ''; // Clear existing buttons
    const lessonsToDisplay = lessons.slice(0, 25);

    lessonsToDisplay.forEach(lesson => {
        const button = document.createElement('button');
        button.className = 'lesson-button';
        button.textContent = lesson.name;
        button.addEventListener('click', async () => {
            await applyLesson(lesson);
            closeRightSidebar();
        });
        dom.lessonButtonsContainer.appendChild(button);
    });
}

function populateTuningDropdown() {
    if (!dom.tuningSelect) return;
    for (const key in TUNINGS) {
        const option = document.createElement('option');
        option.value = key;
        // Create a user-friendly name from the key
        let name = key.replace(/-/g, ' ');
        name = name.charAt(0).toUpperCase() + name.slice(1);
        option.textContent = name;
        dom.tuningSelect.appendChild(option);
    }
    // Set default value based on initial state
    const { currentTuning } = getState();
    const defaultKey = Object.keys(TUNINGS).find(key => JSON.stringify(TUNINGS[key]) === JSON.stringify(currentTuning)) || '6-string-standard';
    dom.tuningSelect.value = defaultKey;
}

async function loadDefaultsAndDraw() {
    // 1. Find Major (Ionian) scale from data
    const majorScale = scales.find(s => s.name === 'Major (Ionian)');
    if (!majorScale) return;

    const majorScaleIntervals = majorScale.intervals.split(', ').map(s => s.trim());
    if (!majorScaleIntervals.includes('R')) majorScaleIntervals.unshift('R');

    // 2. Update state directly
    updateState({
        currentRootNote: 'C',
        currentScaleIntervals: majorScaleIntervals,
        currentScaleType: 'major'
    });
    updateCurrentKeyDisplay();

    // 3. Update UI elements for Key and Scale
    dom.die2.textContent = 'C';
    dom.card2.innerHTML = `<span class="card-name">${majorScale.name}</span><span class="card-intervals">${majorScale.intervals}</span>`;
    dom.clearScaleButton.style.display = 'block';

    // 4. Update dependencies and fretboards to show the scale
    updateDependentElements();
    updateFretboards();

    // 5. Draw everything else that is not dependent on the scale
    [
        dom.rollButton4, // Measures
        dom.rollButton5, // Start Fret
        dom.drawButton6, // Transpose
        dom.drawButton10, // 2-string
        dom.drawButton11, // 3-string
        dom.drawButton13  // 4-string
    ].forEach(b => b.click());

    await delay(500); // Wait for animations to settle a bit

    // 6. Draw all scale-dependent items
    // This is a function from actions.js that clicks all dependent buttons
    await redrawDependentOnScale();

    await delay(500);

    // 7. Final UI update after all draws are complete
    updateDrawnValuesDisplay();
    updateFretboards();
    updateAllControlDropdowns();
}

function updateActiveDifficultyButton() {
    const { currentDifficulty } = getState();
    document.querySelectorAll('.difficulty-button').forEach(btn => {
        if (btn.id === `difficulty-${currentDifficulty.toLowerCase()}`) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
}

function toggleFretNumbersVisibility() {
    const state = getState();
    const newVisibility = !state.areFretNumbersVisible;
    updateState({ areFretNumbersVisible: newVisibility });

    if (newVisibility) {
        document.body.classList.remove('fret-numbers-hidden');
        dom.toggleFretNumbersButton.style.opacity = '1';
    } else {
        document.body.classList.add('fret-numbers-hidden');
        dom.toggleFretNumbersButton.style.opacity = '0.5';
    }
}

document.addEventListener('DOMContentLoaded', async () => {
    updateDependentElements();
    initFretboards();
    initSummary();
    applySavedFretboardColor(); // Apply saved color before initializing listeners
    initializeEventListeners();
    initSlideshow();
    initQuiz();
    updateFretboardValueDisplays();
    updateCurrentKeyDisplay();
    updateFretRangeDisplay();
    
    populatePlayModeDropdowns();
    populateTuningDropdown();
    populateFooterScaleDropdown();
    populateLessonButtons();

    // Populate lesson dropdown
    lessons.forEach(lesson => {
        const option = document.createElement('option');
        option.value = lesson.name;
        option.textContent = lesson.name;
        dom.lessonSelect.appendChild(option);
    });

    // Default to details hidden
    document.body.classList.add('details-hidden');
    dom.toggleDetailsButton.textContent = 'Show Details';

    // Initialize Play Mode state
    if (getState().isPlayMode) {
        document.body.classList.add('play-mode-active');
        dom.togglePlayModeButton.textContent = 'Play Mode (On)';
        dom.togglePlayModeButton.style.backgroundColor = '#4CAF50';
    } else {
        dom.togglePlayModeButton.textContent = 'Play Mode (Off)';
        dom.togglePlayModeButton.style.backgroundColor = '#ff9800';
    }

    // Set initial button text based on default state (intervals)
    dom.toggleDisplayModeButton.textContent = getState().fretboardDisplayMode === 'intervals' ? 'Show Note Names' : 'Show Intervals';
    
    if (!getState().areFretNumbersVisible) {
        document.body.classList.add('fret-numbers-hidden');
        dom.toggleFretNumbersButton.style.opacity = '0.5';
    }
    
    // Set initial Start Fret Filter button text
    const state = getState();
    dom.toggleStartFretFilterButton.textContent = state.isStartFretFilterActive 
        ? `Start Fret Filter Active (${state.currentStartFret || '?'})`
        : 'Apply Start Fret Filter (Off)';
    
    updateTransposeFilterButtonText();
    
    // Initialize Slideshow mode button text
    const mode = getState().slideshowMode;
    let modeText = 'Drawn Cards';
    if (mode === 'cof_fifths') modeText = 'Circle of Fifths';
    if (mode === 'cof_fourths') modeText = 'Circle of Fourths';
    if (mode === 'scale_intervals') modeText = 'Scale Intervals';
    if (mode === 'scale_triads') modeText = 'Scale Triads';
    if (mode === 'scale_tetrads') modeText = 'Scale Tetrads';
    if (mode === 'scale_pentads') modeText = 'Scale Pentads';
    if (mode === 'scale_sextads') modeText = 'Scale Sextads';
    if (mode === 'scale_septads') modeText = 'Scale Septads';
    dom.toggleSlideshowModeButton.textContent = `Mode: ${modeText}`;

    // Load default C Major scale and draw all dependent cards
    await loadDefaultsAndDraw();
    updateAllControlDropdowns();
    updateActiveDifficultyButton();

    // Register service worker for offline functionality
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('/sw.js').then(registration => {
                console.log('ServiceWorker registration successful with scope: ', registration.scope);
            }, err => {
                console.log('ServiceWorker registration failed: ', err);
            });
        });
    }

    // Setup mobile view toggle
    setupMobileViewToggle();

    // Setup dark mode toggle
    setupDarkModeToggle();

    // Setup footer toggle
    setupFooterToggle();
});

// Export the functions for use in other modules
export {
    toggleFretboardDisplayMode,
    toggleStartFretFilter,
    toggleTransposeFilter,
    toggleDetailsVisibility,
    toggleDemoMode,
    updateAllControlDropdowns,
    updatePlayModeDropdowns,
    updateCurrentKeyDisplay,
    updateFretRangeDisplay,
    togglePlayMode,
    toggleFretNumbersVisibility,
    openSidebar,
    closeSidebar,
    openRightSidebar,
    closeRightSidebar,
    initializeEventListeners,
    applyLesson,
    handleLessonChange,
    handlePlayModeSelectionChange,
    resetFretRange,
    handleFretRangeChange,
    extendFretRange,
    reduceFretRange,
    handleTuningChange,
    handleDifficultyChange,
    setupMobileViewToggle,
    setupDarkModeToggle,
    populatePlayModeDropdowns,
    populateFooterScaleDropdown,
    populateLessonButtons,
    populateTuningDropdown,
    loadDefaultsAndDraw
};