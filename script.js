// TranscribePro - Complete Transcription Tool
// Version 2.0 - Full Featured OTranscribe Clone

class TranscribePro {
    constructor() {
        this.initElements();
        this.initState();
        this.bindEvents();
        this.loadSettings();
        this.initDemoFiles();
    }

    initElements() {
        // File Upload
        this.fileInput = document.getElementById('file-input');
        this.uploadArea = document.getElementById('upload-area');
        this.workspace = document.getElementById('workspace');
        
        // Media Players
        this.audioPlayer = document.getElementById('audio-player');
        this.videoPlayer = document.getElementById('video-player');
        this.currentPlayer = this.audioPlayer;
        
        // Editor
        this.editor = document.getElementById('transcript-editor');
        
        // Controls
        this.playPauseBtn = document.getElementById('play-pause');
        this.rewindBtn = document.getElementById('rewind');
        this.forwardBtn = document.getElementById('forward');
        this.slowDownBtn = document.getElementById('slow-down');
        this.speedUpBtn = document.getElementById('speed-up');
        this.insertTimestampBtn = document.getElementById('insert-timestamp');
        
        // Display Elements
        this.speedDisplay = document.getElementById('speed-display');
        this.progressBar = document.getElementById('progress-bar');
        this.currentTimeEl = document.getElementById('current-time');
        this.totalTimeEl = document.getElementById('total-time');
        this.fileInfoEl = document.getElementById('file-info');
        
        // Stats
        this.wordCountEl = document.getElementById('word-count');
        this.charCountEl = document.getElementById('char-count');
        this.timeEstimateEl = document.getElementById('time-estimate');
        this.saveStatusEl = document.getElementById('save-status');
        
        // Buttons
        this.exportBtn = document.getElementById('export-btn');
        this.helpBtn = document.getElementById('help-btn');
        this.darkModeToggle = document.getElementById('dark-mode-toggle');
        this.clearBtn = document.getElementById('clear-btn');
        this.copyBtn = document.getElementById('copy-btn');
        this.formatBtn = document.getElementById('format-btn');
        this.settingsLink = document.getElementById('settings-link');
        
        // Modals
        this.shortcutsModal = document.getElementById('shortcuts-modal');
        this.settingsModal = document.getElementById('settings-modal');
        this.closeModalBtns = document.querySelectorAll('.close-modal');
        
        // Settings
        this.skipBackwardInput = document.getElementById('skip-backward');
        this.skipForwardInput = document.getElementById('skip-forward');
        this.skipBackwardRange = document.getElementById('skip-backward-range');
        this.skipForwardRange = document.getElementById('skip-forward-range');
        this.fontSizeRange = document.getElementById('font-size-range');
        this.exportFormat = document.getElementById('export-format');
        
        // Demo buttons
        this.demoAudioBtn = document.getElementById('demo-audio');
        this.demoVideoBtn = document.getElementById('demo-video');
    }

    initState() {
        this.state = {
            playbackSpeed: 1.0,
            isPlaying: false,
            mediaSource: null,
            lastActionTime: Date.now(),
            undoStack: [],
            redoStack: [],
            autoTimestamp: true,
            autoSave: true,
            skipBackward: 3,
            skipForward: 3,
            lastInsertedTimestamp: 0,
            darkMode: localStorage.getItem('darkMode') === 'true'
        };
        
        this.initializeUndoRedo();
        this.updateDarkMode();
    }

    bindEvents() {
        // File Upload
        this.uploadArea.addEventListener('click', () => this.fileInput.click());
        this.uploadArea.addEventListener('dragover', this.handleDragOver.bind(this));
        this.uploadArea.addEventListener('drop', this.handleDrop.bind(this));
        this.fileInput.addEventListener('change', this.handleFileSelect.bind(this));

        // Playback Controls
        this.playPauseBtn.addEventListener('click', this.togglePlayPause.bind(this));
        this.rewindBtn.addEventListener('click', () => this.seek(-this.state.skipBackward));
        this.forwardBtn.addEventListener('click', () => this.seek(this.state.skipForward));
        this.slowDownBtn.addEventListener('click', () => this.adjustSpeed(-0.25));
        this.speedUpBtn.addEventListener('click', () => this.adjustSpeed(0.25));
        this.insertTimestampBtn.addEventListener('click', this.insertTimestamp.bind(this));

        // Player Events
        this.audioPlayer.addEventListener('timeupdate', this.updateProgress.bind(this));
        this.videoPlayer.addEventListener('timeupdate', this.updateProgress.bind(this));
        this.audioPlayer.addEventListener('loadedmetadata', this.updateDuration.bind(this));
        this.videoPlayer.addEventListener('loadedmetadata', this.updateDuration.bind(this));
        this.progressBar.addEventListener('input', this.seekToProgress.bind(this));
        this.audioPlayer.addEventListener('ended', this.handleMediaEnd.bind(this));
        this.videoPlayer.addEventListener('ended', this.handleMediaEnd.bind(this));

        // Editor Events
        this.editor.addEventListener('input', this.handleEditorInput.bind(this));
        this.editor.addEventListener('keydown', this.handleEditorKeydown.bind(this));

        // Control Inputs
        this.skipBackwardInput.addEventListener('change', (e) => {
            this.state.skipBackward = parseInt(e.target.value);
            this.skipBackwardRange.value = this.state.skipBackward;
            this.saveSettings();
        });
        
        this.skipForwardInput.addEventListener('change', (e) => {
            this.state.skipForward = parseInt(e.target.value);
            this.skipForwardRange.value = this.state.skipForward;
            this.saveSettings();
        });
        
        this.skipBackwardRange.addEventListener('input', (e) => {
            this.state.skipBackward = parseInt(e.target.value);
            this.skipBackwardInput.value = this.state.skipBackward;
            document.getElementById('skip-backward-value').textContent = `${this.state.skipBackward}s`;
            this.saveSettings();
        });
        
        this.skipForwardRange.addEventListener('input', (e) => {
            this.state.skipForward = parseInt(e.target.value);
            this.skipForwardInput.value = this.state.skipForward;
            document.getElementById('skip-forward-value').textContent = `${this.state.skipForward}s`;
            this.saveSettings();
        });
        
        this.fontSizeRange.addEventListener('input', (e) => {
            const size = e.target.value;
            this.editor.style.fontSize = `${size}px`;
            document.getElementById('font-size-value').textContent = `${size}px`;
            this.saveSettings();
        });

        // Buttons
        this.exportBtn.addEventListener('click', this.exportTranscript.bind(this));
        this.helpBtn.addEventListener('click', () => this.showModal('shortcuts-modal'));
        this.darkModeToggle.addEventListener('click', this.toggleDarkMode.bind(this));
        this.clearBtn.addEventListener('click', this.clearAll.bind(this));
        this.copyBtn.addEventListener('click', this.copyTranscript.bind(this));
        this.formatBtn.addEventListener('click', this.formatTranscript.bind(this));
        this.settingsLink.addEventListener('click', (e) => {
            e.preventDefault();
            this.showModal('settings-modal');
        });

        // Modal Controls
        this.closeModalBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                this.shortcutsModal.style.display = 'none';
                this.settingsModal.style.display = 'none';
            });
        });

        // Settings
        document.getElementById('enable-hotkeys').addEventListener('change', (e) => {
            this.state.hotkeysEnabled = e.target.checked;
            this.saveSettings();
        });
        
        document.getElementById('auto-timestamp').addEventListener('change', (e) => {
            this.state.autoTimestamp = e.target.checked;
            document.getElementById('timestamp-toggle').classList.toggle('active', this.state.autoTimestamp);
            this.saveSettings();
        });
        
        document.getElementById('auto-save').addEventListener('change', (e) => {
            this.state.autoSave = e.target.checked;
            this.saveSettings();
        });
        
        document.getElementById('include-timestamps').addEventListener('change', (e) => {
            this.state.includeTimestamps = e.target.checked;
            this.saveSettings();
        });
        
        document.getElementById('save-settings').addEventListener('click', this.saveSettings.bind(this));
        document.getElementById('reset-settings').addEventListener('click', this.resetSettings.bind(this));
        document.getElementById('timestamp-toggle').addEventListener('click', this.toggleAutoTimestamp.bind(this));

        // Demo Files
        this.demoAudioBtn.addEventListener('click', () => this.loadDemoFile('audio'));
        this.demoVideoBtn.addEventListener('click', () => this.loadDemoFile('video'));

        // Keyboard Shortcuts
        document.addEventListener('keydown', this.handleGlobalKeydown.bind(this));

        // Auto-save
        setInterval(() => this.autoSave(), 5000);

        // Auto-timestamp check
        setInterval(() => this.checkAutoTimestamp(), 1000);

        // Prevent accidental navigation
        window.addEventListener('beforeunload', (e) => {
            if (this.editor.value.trim().length > 0) {
                e.preventDefault();
                e.returnValue = 'You have unsaved changes. Are you sure you want to leave?';
            }
        });

        // Click outside modal to close
        window.addEventListener('click', (e) => {
            if (e.target === this.shortcutsModal) this.shortcutsModal.style.display = 'none';
            if (e.target === this.settingsModal) this.settingsModal.style.display = 'none';
        });
    }

    // File Handling Methods
    handleDragOver(e) {
        e.preventDefault();
        e.stopPropagation();
        this.uploadArea.style.backgroundColor = 'rgba(52, 152, 219, 0.1)';
    }

    handleDrop(e) {
        e.preventDefault();
        e.stopPropagation();
        this.uploadArea.style.backgroundColor = '';
        
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            this.handleFile(files[0]);
        }
    }

    handleFileSelect(e) {
        const file = e.target.files[0];
        if (file) {
            this.handleFile(file);
        }
    }

    handleFile(file) {
        if (!file.type.match('audio.*') && !file.type.match('video.*')) {
            this.showNotification('Please select an audio or video file.', 'error');
            return;
        }

        // Update file info
        this.fileInfoEl.textContent = `${file.name} (${this.formatFileSize(file.size)})`;
        this.state.mediaSource = file;

        // Create object URL
        const objectUrl = URL.createObjectURL(file);

        if (file.type.match('video.*')) {
            // Video file
            this.audioPlayer.style.display = 'none';
            this.videoPlayer.style.display = 'block';
            this.currentPlayer = this.videoPlayer;
            this.videoPlayer.src = objectUrl;
        } else {
            // Audio file
            this.videoPlayer.style.display = 'none';
            this.audioPlayer.style.display = 'block';
            this.currentPlayer = this.audioPlayer;
            this.audioPlayer.src = objectUrl;
        }

        // Show workspace
        this.uploadArea.style.display = 'none';
        this.workspace.style.display = 'block';

        // Reset speed
        this.state.playbackSpeed = 1.0;
        this.currentPlayer.playbackRate = this.state.playbackSpeed;
        this.speedDisplay.textContent = `${this.state.playbackSpeed.toFixed(1)}x`;

        // Save file info to localStorage
        localStorage.setItem('currentFile', file.name);
        
        this.showNotification('File loaded successfully!', 'success');
    }

    // Playback Control Methods
    togglePlayPause() {
        if (this.currentPlayer.paused) {
            this.currentPlayer.play();
            this.playPauseBtn.innerHTML = '<i class="fas fa-pause"></i>';
            this.state.isPlaying = true;
        } else {
            this.currentPlayer.pause();
            this.playPauseBtn.innerHTML = '<i class="fas fa-play"></i>';
            this.state.isPlaying = false;
        }
    }

    seek(seconds) {
        this.currentPlayer.currentTime += seconds;
        this.visualFeedback(seconds < 0 ? this.rewindBtn : this.forwardBtn);
    }

    seekToProgress() {
        const time = (this.progressBar.value / 100) * this.currentPlayer.duration;
        this.currentPlayer.currentTime = time;
    }

    adjustSpeed(delta) {
        this.state.playbackSpeed = Math.max(0.25, Math.min(4.0, this.state.playbackSpeed + delta));
        this.currentPlayer.playbackRate = this.state.playbackSpeed;
        this.speedDisplay.textContent = `${this.state.playbackSpeed.toFixed(1)}x`;
        
        // Visual feedback
        this.visualFeedback(this.speedDisplay);
    }

    // Editor Methods
    handleEditorInput() {
        this.updateStats();
        this.state.lastActionTime = Date.now();
        this.saveStatusEl.textContent = 'Saving...';
        
        // Save for undo/redo
        if (this.editor.value.length > 0) {
            this.state.undoStack.push(this.editor.value);
            this.state.redoStack = [];
        }
    }

    handleEditorKeydown(e) {
        // Save for undo/redo
        if ((e.ctrlKey || e.metaKey) && !e.altKey) {
            if (e.key === 'z' && !e.shiftKey) {
                e.preventDefault();
                this.undo();
                return;
            } else if (e.key === 'y' || (e.key === 'z' && e.shiftKey)) {
                e.preventDefault();
                this.redo();
                return;
            }
        }
    }

    insertTimestamp() {
        const time = this.currentPlayer.currentTime;
        const timestamp = `[${this.formatTime(time)}] `;
        
        const start = this.editor.selectionStart;
        const end = this.editor.selectionEnd;
        const text = this.editor.value;
        
        this.editor.value = text.substring(0, start) + timestamp + text.substring(end);
        this.editor.selectionStart = this.editor.selectionEnd = start + timestamp.length;
        
        this.editor.focus();
        this.updateStats();
        this.state.lastInsertedTimestamp = time;
        
        this.visualFeedback(this.insertTimestampBtn, '#2ecc71');
        this.showNotification('Timestamp inserted', 'success');
    }

    checkAutoTimestamp() {
        if (!this.state.autoTimestamp || !this.currentPlayer || this.currentPlayer.paused) return;
        
        const currentTime = this.currentPlayer.currentTime;
        if (currentTime - this.state.lastInsertedTimestamp >= 30) {
            this.insertTimestamp();
        }
    }

    toggleAutoTimestamp() {
        this.state.autoTimestamp = !this.state.autoTimestamp;
        document.getElementById('timestamp-toggle').classList.toggle('active', this.state.autoTimestamp);
        document.getElementById('auto-timestamp').checked = this.state.autoTimestamp;
        this.saveSettings();
        
        this.showNotification(
            this.state.autoTimestamp ? 'Auto-timestamp enabled' : 'Auto-timestamp disabled',
            this.state.autoTimestamp ? 'success' : 'warning'
        );
    }

    // Undo/Redo Methods
    initializeUndoRedo() {
        this.state.undoStack = [];
        this.state.redoStack = [];
        
        document.getElementById('undo-btn').addEventListener('click', () => this.undo());
        document.getElementById('redo-btn').addEventListener('click', () => this.redo());
    }

    undo() {
        if (this.state.undoStack.length > 0) {
            const currentText = this.editor.value;
            this.state.redoStack.push(currentText);
            
            const previousText = this.state.undoStack.pop();
            this.editor.value = previousText;
            this.updateStats();
            
            this.showNotification('Undo performed', 'info');
        }
    }

    redo() {
        if (this.state.redoStack.length > 0) {
            const currentText = this.editor.value;
            this.state.undoStack.push(currentText);
            
            const nextText = this.state.redoStack.pop();
            this.editor.value = nextText;
            this.updateStats();
            
            this.showNotification('Redo performed', 'info');
        }
    }

    // Stats and Save Methods
    updateStats() {
        const text = this.editor.value;
        const words = text.trim() ? text.trim().split(/\s+/).length : 0;
        const chars = text.length;
        const timeEstimate = Math.ceil(words / 130); // Average reading speed
        
        this.wordCountEl.textContent = `${words} words`;
        this.charCountEl.textContent = `${chars} chars`;
        this.timeEstimateEl.textContent = `~${timeEstimate} min read`;
    }

    autoSave() {
        if (!this.state.autoSave || Date.now() - this.state.lastActionTime < 1000) return;
        
        const text = this.editor.value;
        localStorage.setItem('transcript', text);
        
        this.saveStatusEl.textContent = 'Auto-saved';
        setTimeout(() => {
            if (this.saveStatusEl.textContent === 'Auto-saved') {
                this.saveStatusEl.textContent = 'Auto-saved locally';
            }
        }, 2000);
    }

    forceSave() {
        const text = this.editor.value;
        localStorage.setItem('transcript', text);
        
        this.saveStatusEl.textContent = 'Saved!';
        this.showNotification('Transcript saved successfully', 'success');
        setTimeout(() => {
            this.saveStatusEl.textContent = 'Auto-saved locally';
        }, 1000);
    }

    loadFromLocalStorage() {
        const savedTranscript = localStorage.getItem('transcript');
        if (savedTranscript) {
            this.editor.value = savedTranscript;
            this.updateStats();
        }
    }

    // Export Methods
    exportTranscript() {
        const text = this.editor.value;
        if (!text.trim()) {
            this.showNotification('No transcript to export.', 'error');
            return;
        }

        const format = this.exportFormat.value;
        let content = text;
        let extension = '.txt';
        let mimeType = 'text/plain';

        switch (format) {
            case 'doc':
                content = this.formatAsWordDocument(text);
                extension = '.doc';
                mimeType = 'application/msword';
                break;
            case 'srt':
                content = this.formatAsSRT(text);
                extension = '.srt';
                mimeType = 'text/plain';
                break;
            case 'json':
                content = JSON.stringify({
                    transcript: text,
                    metadata: {
                        exportedAt: new Date().toISOString(),
                        wordCount: text.trim().split(/\s+/).length,
                        characterCount: text.length
                    }
                }, null, 2);
                extension = '.json';
                mimeType = 'application/json';
                break;
        }

        const blob = new Blob([content], { type: mimeType });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `transcript_${new Date().toISOString().slice(0,10)}${extension}`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        this.visualFeedback(this.exportBtn, '#2ecc71');
        this.showNotification(`Exported as ${format.toUpperCase()}`, 'success');
    }

    formatAsWordDocument(text) {
        return `<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Transcript</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; margin: 40px; }
        .timestamp { color: #666; font-style: italic; }
        .content { margin-bottom: 20px; }
    </style>
</head>
<body>
    <h1>Transcript</h1>
    <p>Generated: ${new Date().toLocaleString()}</p>
    <hr>
    <div>${text.replace(/\n/g, '<br>').replace(/\[(.*?)\]/g, '<span class="timestamp">[$1]</span>')}</div>
</body>
</html>`;
    }

    formatAsSRT(text) {
        const lines = text.split('\n');
        let srt = '';
        let index = 1;
        let currentTime = '00:00:00,000';
        
        lines.forEach(line => {
            if (line.trim()) {
                const nextTime = this.addSecondsToTime(currentTime, 5);
                srt += `${index}\n${currentTime} --> ${nextTime}\n${line.replace(/\[.*?\]/g, '').trim()}\n\n`;
                currentTime = nextTime;
                index++;
            }
        });
        
        return srt;
    }

    addSecondsToTime(time, seconds) {
        const parts = time.split(/[:,]/);
        let ms = parseInt(parts[3]);
        let s = parseInt(parts[2]);
        let m = parseInt(parts[1]);
        let h = parseInt(parts[0]);
        
        s += seconds;
        if (s >= 60) {
            m += Math.floor(s / 60);
            s %= 60;
        }
        if (m >= 60) {
            h += Math.floor(m / 60);
            m %= 60;
        }
        
        return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')},${ms.toString().padStart(3, '0')}`;
    }

    copyTranscript() {
        const text = this.editor.value;
        if (!text.trim()) {
            this.showNotification('No transcript to copy.', 'error');
            return;
        }

        navigator.clipboard.writeText(text).then(() => {
            this.visualFeedback(this.copyBtn, '#2ecc71');
            this.showNotification('Transcript copied to clipboard', 'success');
        }).catch(err => {
            console.error('Failed to copy: ', err);
            this.showNotification('Failed to copy transcript', 'error');
        });
    }

    formatTranscript() {
        let text = this.editor.value;
        
        // Remove extra whitespace
        text = text.replace(/\s+/g, ' ').trim();
        
        // Add proper line breaks after sentences
        text = text.replace(/([.!?])\s+/g, '$1\n\n');
        
        // Format timestamps
        text = text.replace(/\[(\d{2}:\d{2}:\d{2})\]/g, '\n[$1]\n');
        
        this.editor.value = text;
        this.updateStats();
        this.showNotification('Transcript formatted', 'success');
    }

    // UI Methods
    showModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.style.display = 'flex';
        }
    }

    toggleDarkMode() {
        this.state.darkMode = !this.state.darkMode;
        this.updateDarkMode();
        this.saveSettings();
        
        const icon = this.darkModeToggle.querySelector('i');
        icon.className = this.state.darkMode ? 'fas fa-sun' : 'fas fa-moon';
        
        this.showNotification(
            this.state.darkMode ? 'Dark mode enabled' : 'Light mode enabled',
            'info'
        );
    }

    updateDarkMode() {
        if (this.state.darkMode) {
            document.documentElement.setAttribute('data-theme', 'dark');
        } else {
            document.documentElement.removeAttribute('data-theme');
        }
        localStorage.setItem('darkMode', this.state.darkMode);
    }

    clearAll() {
        if (this.editor.value.trim().length > 0) {
            if (confirm('Are you sure you want to clear the transcript? This cannot be undone.')) {
                this.editor.value = '';
                localStorage.removeItem('transcript');
                this.state.undoStack = [];
                this.state.redoStack = [];
                this.updateStats();
                
                this.editor.style.backgroundColor = '#ffeaa7';
                setTimeout(() => {
                    this.editor.style.backgroundColor = '';
                }, 500);
                
                this.showNotification('Transcript cleared', 'warning');
            }
        }
    }

    // Progress and Time Methods
    updateProgress() {
        const progress = (this.currentPlayer.currentTime / this.currentPlayer.duration) * 100 || 0;
        this.progressBar.value = progress;
        this.currentTimeEl.textContent = this.formatTime(this.currentPlayer.currentTime);
    }

    updateDuration() {
        this.totalTimeEl.textContent = this.formatTime(this.currentPlayer.duration);
    }

    handleMediaEnd() {
        this.playPauseBtn.innerHTML = '<i class="fas fa-play"></i>';
        this.state.isPlaying = false;
        this.showNotification('Playback finished', 'info');
    }

    // Keyboard Shortcuts
    handleGlobalKeydown(e) {
        // Skip if hotkeys are disabled
        if (this.state.hotkeysEnabled === false) return;
        
        // Prevent shortcuts when typing in input/textarea
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
            if (e.key === 'Tab') {
                e.preventDefault();
                this.seek(-this.state.skipBackward);
                return;
            }
            
            // Editor-specific shortcuts
            if (e.ctrlKey || e.metaKey) {
                switch(e.key.toLowerCase()) {
                    case 'b':
                        e.preventDefault();
                        document.execCommand('bold');
                        break;
                    case 'i':
                        e.preventDefault();
                        document.execCommand('italic');
                        break;
                    case 'u':
                        e.preventDefault();
                        document.execCommand('underline');
                        break;
                    case 't':
                        e.preventDefault();
                        this.insertTimestamp();
                        break;
                    case ',':
                        e.preventDefault();
                        this.adjustSpeed(-0.25);
                        break;
                    case '.':
                        e.preventDefault();
                        this.adjustSpeed(0.25);
                        break;
                    case 's':
                        e.preventDefault();
                        this.forceSave();
                        break;
                }
            }
            
            // Speed shortcuts 1-4
            if (e.key >= '1' && e.key <= '4') {
                e.preventDefault();
                this.state.playbackSpeed = parseFloat(e.key);
                this.currentPlayer.playbackRate = this.state.playbackSpeed;
                this.speedDisplay.textContent = `${this.state.playbackSpeed.toFixed(1)}x`;
                this.visualFeedback(this.speedDisplay);
            }
            
            return;
        }

        // Global shortcuts
        switch(e.key) {
            case ' ':
                e.preventDefault();
                this.togglePlayPause();
                break;
            case 'Tab':
                e.preventDefault();
                this.seek(-this.state.skipBackward);
                break;
            case 'ArrowLeft':
                if (e.ctrlKey) {
                    e.preventDefault();
                    this.seek(-this.state.skipBackward);
                }
                break;
            case 'ArrowRight':
                if (e.ctrlKey) {
                    e.preventDefault();
                    this.seek(this.state.skipForward);
                }
                break;
        }
    }

    // Settings Methods
    loadSettings() {
        const settings = JSON.parse(localStorage.getItem('transcribepro-settings')) || {};
        
        // Apply settings
        this.state.hotkeysEnabled = settings.hotkeysEnabled !== undefined ? settings.hotkeysEnabled : true;
        this.state.autoTimestamp = settings.autoTimestamp !== undefined ? settings.autoTimestamp : true;
        this.state.autoSave = settings.autoSave !== undefined ? settings.autoSave : true;
        this.state.includeTimestamps = settings.includeTimestamps !== undefined ? settings.includeTimestamps : true;
        this.state.skipBackward = settings.skipBackward || 3;
        this.state.skipForward = settings.skipForward || 3;
        this.state.darkMode = settings.darkMode || false;
        
        // Update UI
        document.getElementById('enable-hotkeys').checked = this.state.hotkeysEnabled;
        document.getElementById('auto-timestamp').checked = this.state.autoTimestamp;
        document.getElementById('auto-save').checked = this.state.autoSave;
        document.getElementById('include-timestamps').checked = this.state.includeTimestamps;
        document.getElementById('timestamp-toggle').classList.toggle('active', this.state.autoTimestamp);
        
        this.skipBackwardInput.value = this.state.skipBackward;
        this.skipForwardInput.value = this.state.skipForward;
        this.skipBackwardRange.value = this.state.skipBackward;
        this.skipForwardRange.value = this.state.skipForward;
        document.getElementById('skip-backward-value').textContent = `${this.state.skipBackward}s`;
        document.getElementById('skip-forward-value').textContent = `${this.state.skipForward}s`;
        
        // Font size
        const fontSize = settings.fontSize || 16;
        this.fontSizeRange.value = fontSize;
        this.editor.style.fontSize = `${fontSize}px`;
        document.getElementById('font-size-value').textContent = `${fontSize}px`;
        
        // Export format
        this.exportFormat.value = settings.exportFormat || 'txt';
        
        // Load transcript
        this.loadFromLocalStorage();
        
        // Apply dark mode
        this.updateDarkMode();
    }

    saveSettings() {
        const settings = {
            hotkeysEnabled: document.getElementById('enable-hotkeys').checked,
            autoTimestamp: document.getElementById('auto-timestamp').checked,
            autoSave: document.getElementById('auto-save').checked,
            includeTimestamps: document.getElementById('include-timestamps').checked,
            skipBackward: this.state.skipBackward,
            skipForward: this.state.skipForward,
            darkMode: this.state.darkMode,
            fontSize: this.fontSizeRange.value,
            exportFormat: this.exportFormat.value
        };
        
        localStorage.setItem('transcribepro-settings', JSON.stringify(settings));
        this.showNotification('Settings saved', 'success');
    }

    resetSettings() {
        if (confirm('Are you sure you want to reset all settings to default?')) {
            localStorage.removeItem('transcribepro-settings');
            this.loadSettings();
            this.showNotification('Settings reset to default', 'info');
        }
    }

    // Demo Files
    initDemoFiles() {
        // Create demo audio (sine wave)
        this.demoAudioUrl = this.generateDemoAudio();
        this.demoVideoUrl = this.generateDemoVideo();
    }

    generateDemoAudio() {
        // Create a simple audio context for demo
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = 440; // A4 note
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 2);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 2);
        
        // For actual implementation, you would need to create a blob
        // This is a simplified version for demonstration
        return 'data:audio/wav;base64,UklGRnoAAABXQVZFZm10IBIAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
    }

    generateDemoVideo() {
        // Create a canvas-based demo video
        const canvas = document.createElement('canvas');
        canvas.width = 640;
        canvas.height = 480;
        const ctx = canvas.getContext('2d');
        
        // Draw something on canvas
        ctx.fillStyle = '#3498db';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = 'white';
        ctx.font = '48px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('Demo Video', canvas.width/2, canvas.height/2);
        
        // Convert to data URL (simplified)
        return canvas.toDataURL('image/png');
    }

    loadDemoFile(type) {
        const demoFiles = {
            audio: {
                name: 'demo_audio.wav',
                size: '2.5 MB',
                type: 'audio/wav',
                url: this.demoAudioUrl
            },
            video: {
                name: 'demo_video.mp4',
                size: '4.7 MB',
                type: 'video/mp4',
                url: this.demoVideoUrl
            }
        };
        
        const demo = demoFiles[type];
        
        // Create a fake file object
        const file = new File([demo.url], demo.name, { type: demo.type });
        
        // Update file info
        this.fileInfoEl.textContent = `${demo.name} (${demo.size})`;
        this.state.mediaSource = file;
        
        // Load the demo
        if (type === 'video') {
            this.audioPlayer.style.display = 'none';
            this.videoPlayer.style.display = 'block';
            this.currentPlayer = this.videoPlayer;
            this.videoPlayer.src = demo.url;
        } else {
            this.videoPlayer.style.display = 'none';
            this.audioPlayer.style.display = 'block';
            this.currentPlayer = this.audioPlayer;
            this.audioPlayer.src = demo.url;
        }
        
        // Show workspace
        this.uploadArea.style.display = 'none';
        this.workspace.style.display = 'block';
        
        // Reset speed
        this.state.playbackSpeed = 1.0;
        this.currentPlayer.playbackRate = this.state.playbackSpeed;
        this.speedDisplay.textContent = `${this.state.playbackSpeed.toFixed(1)}x`;
        
        this.showNotification(`Loaded ${type} demo file`, 'success');
    }

    // Utility Methods
    formatTime(seconds) {
        if (isNaN(seconds)) return '00:00';
        
        const hours = Math.floor(seconds / 3600);
        const mins = Math.floor((seconds % 3600) / 60);
        const secs = Math.floor(seconds % 60);
        
        if (hours > 0) {
            return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
        } else {
            return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
        }
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    visualFeedback(element, color = '') {
        const originalColor = element.style.backgroundColor;
        const originalTransform = element.style.transform;
        
        if (color) {
            element.style.backgroundColor = color;
        }
        element.style.transform = 'scale(0.95)';
        
        setTimeout(() => {
            element.style.backgroundColor = originalColor;
            element.style.transform = originalTransform;
        }, 200);
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        `;
        
        // Add styles
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 16px 24px;
            background: ${type === 'success' ? '#2ecc71' : type === 'error' ? '#e74c3c' : '#3498db'};
            color: white;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.2);
            display: flex;
            align-items: center;
            gap: 12px;
            z-index: 10000;
            animation: slideIn 0.3s ease;
        `;
        
        // Add animation
        const style = document.createElement('style');
        style.textContent = `
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
        `;
        document.head.appendChild(style);
        
        document.body.appendChild(notification);
        
        // Remove after 3 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease forwards';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.transcribePro = new TranscribePro();
    console.log('TranscribePro v2.0 loaded successfully!');
    
    // Add CSS for notifications
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideOut {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(100%); opacity: 0; }
        }
        .notification {
            font-family: inherit;
            font-weight: 500;
        }
    `;
    document.head.appendChild(style);
});