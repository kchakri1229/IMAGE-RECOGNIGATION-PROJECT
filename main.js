/* ==========================================================================
   AI Image Classifier JS Front-End Logic
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // ---------------------------------------------------------
    // 1. Drag and Drop + File Upload Logic (Predict Page)
    // ---------------------------------------------------------
    const dropZone = document.getElementById('drop-zone');
    const fileInput = document.getElementById('file-input');
    const btnBrowse = document.getElementById('btn-browse');
    const btnPredict = document.getElementById('btn-predict');
    const btnClear = document.getElementById('btn-clear');
    
    const stateAwaiting = document.getElementById('upload-state-awaiting');
    const statePreview = document.getElementById('upload-state-preview');
    const imgPreview = document.getElementById('image-preview');
    
    const fileNameDisplay = document.getElementById('file-name-display');
    const fileSizeDisplay = document.getElementById('file-size-display');
    
    const clientErrorBox = document.getElementById('client-error-box');
    const clientErrorMessage = document.getElementById('client-error-message');
    
    const uploadForm = document.getElementById('upload-form');
    const loadingSpinner = document.getElementById('loading-spinner');

    if (dropZone && fileInput) {
        // Trigger file browser on click
        dropZone.addEventListener('click', (e) => {
            // Avoid triggering double click if we clicked inside the preview or clear button
            if (e.target !== btnClear && !btnClear.contains(e.target) && e.target !== btnBrowse) {
                fileInput.click();
            }
        });

        if (btnBrowse) {
            btnBrowse.addEventListener('click', (e) => {
                e.stopPropagation(); // Avoid triggering parent click
                fileInput.click();
            });
        }

        // Prevent defaults for all drag/drop events
        ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
            dropZone.addEventListener(eventName, preventDefaults, false);
            document.body.addEventListener(eventName, preventDefaults, false);
        });

        // Highlight drop zone when dragging over
        ['dragenter', 'dragover'].forEach(eventName => {
            dropZone.addEventListener(eventName, () => {
                dropZone.classList.add('dragover');
            }, false);
        });

        // Unhighlight drop zone when dragging out
        ['dragleave', 'drop'].forEach(eventName => {
            dropZone.addEventListener(eventName, () => {
                dropZone.classList.remove('dragover');
            }, false);
        });

        // Handle dropped files
        dropZone.addEventListener('drop', (e) => {
            const dt = e.dataTransfer;
            const files = dt.files;
            
            if (files.length > 0) {
                fileInput.files = files; // Assign files to input element
                handleFileSelect(files[0]);
            }
        });

        // Handle standard file selection
        fileInput.addEventListener('change', (e) => {
            if (fileInput.files.length > 0) {
                handleFileSelect(fileInput.files[0]);
            }
        });

        // Clear selected file
        if (btnClear) {
            btnClear.addEventListener('click', (e) => {
                e.stopPropagation(); // Prevent opening browser file dialog
                resetUploadForm();
            });
        }
    }

    // Common functions for file handling
    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }

    function handleFileSelect(file) {
        // Clear old errors
        hideError();

        // 1. Validation: File Format
        const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg'];
        if (!allowedTypes.includes(file.type)) {
            showError("Invalid file type. Please upload a PNG, JPG, or JPEG image.");
            resetUploadForm();
            return;
        }

        // 2. Validation: File Size (5MB = 5 * 1024 * 1024 bytes)
        const maxSize = 5 * 1024 * 1024;
        if (file.size > maxSize) {
            showError("File is too large. Maximum allowed size is 5.0 MB.");
            resetUploadForm();
            return;
        }

        // 3. Render Preview using FileReader
        const reader = new FileReader();
        reader.onload = (e) => {
            imgPreview.src = e.target.result;
            
            // Toggle view states
            stateAwaiting.classList.add('d-none');
            statePreview.classList.remove('d-none');
            
            // Set file meta information
            fileNameDisplay.textContent = truncateString(file.name, 25);
            fileSizeDisplay.textContent = formatBytes(file.size);
            
            // Enable Predict Button
            btnPredict.disabled = false;
        };
        reader.readAsDataURL(file);
    }

    function resetUploadForm() {
        if (fileInput) fileInput.value = '';
        if (imgPreview) imgPreview.src = '';
        if (stateAwaiting) stateAwaiting.classList.remove('d-none');
        if (statePreview) statePreview.classList.add('d-none');
        if (btnPredict) btnPredict.disabled = true;
    }

    function showError(message) {
        if (clientErrorBox && clientErrorMessage) {
            clientErrorMessage.textContent = message;
            clientErrorBox.classList.remove('d-none');
            clientErrorBox.classList.add('d-flex');
        }
    }

    function hideError() {
        if (clientErrorBox) {
            clientErrorBox.classList.add('d-none');
            clientErrorBox.classList.remove('d-flex');
        }
    }

    // Helper: format bytes to human readable format
    function formatBytes(bytes, decimals = 2) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const dm = decimals < 0 ? 0 : decimals;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
    }

    // Helper: truncate string
    function truncateString(str, num) {
        if (str.length <= num) return str;
        return str.slice(0, num) + '...';
    }

    // ---------------------------------------------------------
    // 2. Loading Spinner Activation on Form Submit
    // ---------------------------------------------------------
    if (uploadForm && loadingSpinner) {
        uploadForm.addEventListener('submit', (e) => {
            // Confirm a file is present
            if (fileInput.files.length === 0) {
                e.preventDefault();
                showError("Please select or drop an image first.");
                return;
            }
            
            // Display loading screen
            loadingSpinner.classList.remove('d-none');
        });
    }

    // ---------------------------------------------------------
    // 3. Clear History API (Dashboard Page)
    // ---------------------------------------------------------
    const btnClearHistory = document.getElementById('btn-clear-history');
    const historyContainer = document.getElementById('history-container');
    const historySection = document.getElementById('history-section');

    if (btnClearHistory) {
        btnClearHistory.addEventListener('click', () => {
            if (confirm("Are you sure you want to permanently clear the prediction history and all uploaded files from the database?")) {
                // Set loading status on button
                btnClearHistory.disabled = true;
                btnClearHistory.innerHTML = '<i class="fa-solid fa-spinner fa-spin me-2"></i>Clearing...';

                fetch('/api/clear_history', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    }
                })
                .then(response => response.json())
                .then(data => {
                    if (data.status === 'success') {
                        // Dynamically update UI to empty state
                        if (historyContainer) {
                            // Fade out cards
                            const items = historyContainer.querySelectorAll('.history-item-card');
                            items.forEach((item, index) => {
                                setTimeout(() => {
                                    item.style.opacity = '0';
                                    item.style.transform = 'translateY(10px)';
                                    item.style.transition = 'all 0.3s ease';
                                }, index * 50);
                            });

                            // After animation, replace content with empty state
                            setTimeout(() => {
                                historySection.querySelector('.container').innerHTML = `
                                    <div class="d-flex justify-content-between align-items-end mb-5">
                                        <div>
                                            <h2 class="fw-bold text-slate-900 m-0">Recent Analyses</h2>
                                            <p class="text-slate-500 m-0">View predictions logged by the SQLite backend engine.</p>
                                        </div>
                                    </div>
                                    <div class="card border-0 shadow-sm rounded-5 p-5 text-center bg-slate-50/50">
                                        <div class="empty-state-icon bg-slate-100 text-slate-400 mx-auto mb-3 d-flex align-items-center justify-content-center rounded-circle" style="width: 80px; height: 80px;">
                                            <i class="fa-solid fa-folder-open fs-3"></i>
                                        </div>
                                        <h5 class="fw-bold text-slate-800">No predictions logged yet</h5>
                                        <p class="text-slate-500 text-sm max-w-sm mx-auto mb-4">Analyze an image using the prediction route to generate SQLite logs.</p>
                                        <a href="/predict" class="btn btn-primary px-4 py-2 rounded-pill">
                                            Start Classification
                                        </a>
                                    </div>
                                `;
                            }, items.length * 50 + 350);
                        }
                        
                        // Show success flash
                        const alertContainer = document.querySelector('main .container');
                        if (alertContainer) {
                            alertContainer.innerHTML = `
                                <div class="alert alert-success alert-dismissible fade show shadow-sm rounded-4 border-0 d-flex align-items-center p-3" role="alert">
                                    <i class="fa-solid fa-circle-check fs-4 me-3 text-success"></i>
                                    <div>History database and uploads directory cleared successfully.</div>
                                    <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
                                </div>
                            `;
                        }
                    } else {
                        alert("Error: " + data.message);
                        resetButton();
                    }
                })
                .catch(error => {
                    console.error('Error:', error);
                    alert("An error occurred while clearing history.");
                    resetButton();
                });
            }
        });
        
        function resetButton() {
            btnClearHistory.disabled = false;
            btnClearHistory.innerHTML = '<i class="fa-solid fa-trash-can me-2"></i>Clear Analysis Logs';
        }
    }
});
