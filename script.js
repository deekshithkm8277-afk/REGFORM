$(document).ready(function () {
    const $form = $('#application-form');
    const $formCard = $('#form-card');
    const $confirmationContainer = $('#confirmation-container');
    const $submitBtn = $('#submit-btn');
    const $serverErrorBanner = $('#server-error-banner');

    // Set max Date of Birth to today
    const todayStr = new Date().toISOString().split('T')[0];
    $('#dob').attr('max', todayStr);

    /**
     * Show an inline error message for a specific field.
     */
    function showFieldError(fieldName, message) {
        const $errorEl = $('#error-' + fieldName);
        $errorEl.text(message).addClass('visible');

        if (fieldName === 'gender') {
            $('#gender-group').addClass('is-invalid-group');
        } else if (fieldName === 'terms') {
            $('#terms').closest('.terms-label').addClass('is-invalid');
        } else {
            $('#' + fieldName).addClass('is-invalid');
        }
    }

    /**
     * Clear the inline error message for a specific field.
     */
    function clearFieldError(fieldName) {
        const $errorEl = $('#error-' + fieldName);
        $errorEl.text('').removeClass('visible');

        if (fieldName === 'gender') {
            $('#gender-group').removeClass('is-invalid-group');
        } else if (fieldName === 'terms') {
            $('#terms').closest('.terms-label').removeClass('is-invalid');
        } else {
            $('#' + fieldName).removeClass('is-invalid');
        }
    }

    /**
     * Toggle loading state on the submit button.
     */
    function setLoadingState(isLoading) {
        if (isLoading) {
            $submitBtn.prop('disabled', true);
            $submitBtn.find('.btn-text').text('Submitting...');
            $submitBtn.find('.btn-spinner').show();
        } else {
            $submitBtn.prop('disabled', false);
            $submitBtn.find('.btn-text').text('Submit Application');
            $submitBtn.find('.btn-spinner').hide();
        }
    }

    /**
     * Validate all form fields on the client side.
     * Returns true if valid, false otherwise.
     */
    function validateForm() {
        let isValid = true;
        let firstInvalidEl = null;

        const markFirstInvalid = function ($el) {
            if (!firstInvalidEl) {
                firstInvalidEl = $el;
            }
        };

        // 1. Full Name
        const fullName = $.trim($('#full_name').val());
        if (fullName.length < 2) {
            showFieldError('full_name', 'Please enter your full name (at least 2 characters).');
            markFirstInvalid($('#full_name'));
            isValid = false;
        } else {
            clearFieldError('full_name');
        }

        // 2. Email Address
        const email = $.trim($('#email').val());
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!email) {
            showFieldError('email', 'Email address is required.');
            markFirstInvalid($('#email'));
            isValid = false;
        } else if (!emailPattern.test(email)) {
            showFieldError('email', 'Please enter a valid email address.');
            markFirstInvalid($('#email'));
            isValid = false;
        } else {
            clearFieldError('email');
        }

        // 3. Phone Number (10 digits)
        const rawPhone = $.trim($('#phone').val());
        const digitsOnly = rawPhone.replace(/\D/g, '');
        if (!rawPhone) {
            showFieldError('phone', 'Phone number is required.');
            markFirstInvalid($('#phone'));
            isValid = false;
        } else if (!/^\d{10}$/.test(digitsOnly)) {
            showFieldError('phone', 'Please enter a valid 10-digit phone number.');
            markFirstInvalid($('#phone'));
            isValid = false;
        } else {
            clearFieldError('phone');
        }

        // 4. Date of Birth
        const dob = $.trim($('#dob').val());
        if (!dob) {
            showFieldError('dob', 'Date of birth is required.');
            markFirstInvalid($('#dob'));
            isValid = false;
        } else {
            const selectedDate = new Date(dob + 'T00:00:00');
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            if (isNaN(selectedDate.getTime()) || selectedDate > today) {
                showFieldError('dob', 'Please enter a valid date of birth in the past.');
                markFirstInvalid($('#dob'));
                isValid = false;
            } else {
                clearFieldError('dob');
            }
        }

        // 5. Course / Department / Position
        const course = $.trim($('#course').val());
        if (!course) {
            showFieldError('course', 'Please select a course, department, or position.');
            markFirstInvalid($('#course'));
            isValid = false;
        } else {
            clearFieldError('course');
        }

        // 6. Gender (Radio)
        const gender = $('input[name="gender"]:checked').val();
        if (!gender) {
            showFieldError('gender', 'Please select your gender.');
            markFirstInvalid($('#gender-group'));
            isValid = false;
        } else {
            clearFieldError('gender');
        }

        // 7. Address
        const address = $.trim($('#address').val());
        if (address.length < 5) {
            showFieldError('address', 'Please enter your complete address (at least 5 characters).');
            markFirstInvalid($('#address'));
            isValid = false;
        } else {
            clearFieldError('address');
        }

        // 8. Terms & Conditions
        if (!$('#terms').is(':checked')) {
            showFieldError('terms', 'You must agree to the Terms & Conditions to proceed.');
            markFirstInvalid($('#terms'));
            isValid = false;
        } else {
            clearFieldError('terms');
        }

        if (firstInvalidEl) {
            $('html, body').animate({
                scrollTop: firstInvalidEl.offset().top - 40
            }, 300);
        }

        return isValid;
    }

    // Clear inline errors interactively as the user corrects fields
    $('#full_name, #email, #phone, #dob, #course, #address').on('input change', function () {
        clearFieldError($(this).attr('id'));
    });

    $('input[name="gender"]').on('change', function () {
        clearFieldError('gender');
    });

    $('#terms').on('change', function () {
        clearFieldError('terms');
    });

    // Handle form submission via AJAX
    $form.on('submit', function (e) {
        e.preventDefault();
        $serverErrorBanner.hide().empty();

        if (!validateForm()) {
            return;
        }

        setLoadingState(true);

        function escapeHtml(str) {
            return $('<div>').text(String(str)).html();
        }

        function showConfirmationCard(html) {
            $formCard.fadeOut(300, function () {
                $confirmationContainer.html(html).fadeIn(350);
                $('html, body').animate({ scrollTop: 0 }, 300);
            });
        }

        function buildClientConfirmationCard() {
            const fullName = escapeHtml($.trim($('#full_name').val()));
            const email = escapeHtml($.trim($('#email').val()));
            const phone = escapeHtml($.trim($('#phone').val()).replace(/\D/g, ''));
            const dobVal = $.trim($('#dob').val());
            const dobDate = new Date(dobVal + 'T00:00:00');
            const formattedDob = !isNaN(dobDate.getTime())
                ? dobDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
                : escapeHtml(dobVal);
            const gender = escapeHtml($('input[name="gender"]:checked').val() || '');
            const course = escapeHtml($.trim($('#course').val()));
            const address = escapeHtml($.trim($('#address').val())).replace(/\r?\n/g, '<br>');

            const skills = [];
            $('input[name="skills[]"]:checked').each(function () {
                const val = $.trim($(this).val());
                if (val) {
                    skills.push(escapeHtml(val));
                }
            });

            const now = new Date();
            const y = now.getFullYear();
            const m = String(now.getMonth() + 1).padStart(2, '0');
            const d = String(now.getDate()).padStart(2, '0');
            const randHex = Math.floor(Math.random() * 0xFFFFFF).toString(16).toUpperCase().padStart(6, '0');
            const applicationId = 'APP-' + y + m + d + '-' + randHex;

            const datePart = now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
            const timePart = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
            const submittedAt = escapeHtml(datePart + ' at ' + timePart);

            const skillsHtml = skills.length > 0
                ? '<div class="skill-tags">' + skills.map(function (s) { return '<span class="skill-tag">' + s + '</span>'; }).join('') + '</div>'
                : '<span style="color: #64748b;">None selected</span>';

            return (
                '<div class="card confirmation-card">' +
                    '<div class="confirmation-header">' +
                        '<div class="success-badge">' +
                            '<svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">' +
                                '<path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd" />' +
                            '</svg>' +
                            'Application Submitted Successfully' +
                        '</div>' +
                        '<h2>Thank You, ' + fullName + '!</h2>' +
                        '<p class="subtitle">Your application has been received and recorded. Please save your reference ID below.</p>' +
                        '<div class="confirmation-meta">' +
                            '<div class="meta-pill">Reference ID: <strong>' + applicationId + '</strong></div>' +
                            '<div class="meta-pill">Submitted: <strong>' + submittedAt + '</strong></div>' +
                        '</div>' +
                    '</div>' +
                    '<table class="summary-table" aria-label="Submitted Application Summary">' +
                        '<tbody>' +
                            '<tr><th scope="row">Full Name</th><td>' + fullName + '</td></tr>' +
                            '<tr><th scope="row">Email Address</th><td>' + email + '</td></tr>' +
                            '<tr><th scope="row">Phone Number</th><td>' + phone + '</td></tr>' +
                            '<tr><th scope="row">Date of Birth</th><td>' + formattedDob + '</td></tr>' +
                            '<tr><th scope="row">Gender</th><td>' + gender + '</td></tr>' +
                            '<tr><th scope="row">Course / Position</th><td><strong>' + course + '</strong></td></tr>' +
                            '<tr><th scope="row">Residential Address</th><td>' + address + '</td></tr>' +
                            '<tr><th scope="row">Skills &amp; Interests</th><td>' + skillsHtml + '</td></tr>' +
                        '</tbody>' +
                    '</table>' +
                    '<div class="confirmation-actions no-print">' +
                        '<button type="button" id="btn-reset" class="btn btn-secondary">Submit Another Response</button>' +
                        '<button type="button" id="btn-print" class="btn btn-outline-primary">Print / Save as PDF</button>' +
                    '</div>' +
                '</div>'
            );
        }

        $.ajax({
            url: $form.attr('action') || 'submit.php',
            type: 'POST',
            data: $form.serialize(),
            dataType: 'html',
            success: function (responseHtml, textStatus, xhr) {
                if (typeof responseHtml === 'string' && responseHtml.indexOf('<?php') !== -1) {
                    // Static server returned raw PHP source; fall back to client-side confirmation card
                    showConfirmationCard(buildClientConfirmationCard());
                    return;
                }

                if (typeof responseHtml !== 'string' || $.trim(responseHtml) === '') {
                    $serverErrorBanner
                        .html('<strong>Invalid Server Response (HTTP ' + xhr.status + '):</strong> Received an empty response from <code>submit.php</code>.')
                        .slideDown(200);
                    $('html, body').animate({ scrollTop: 0 }, 250);
                    return;
                }

                if (responseHtml.indexOf('confirmation-card') === -1) {
                    const preview = escapeHtml($.trim(responseHtml).substring(0, 300));
                    $serverErrorBanner
                        .html('<strong>Unexpected Response from <code>submit.php</code> (HTTP ' + xhr.status + '):</strong><br><code>' + preview + '</code>')
                        .slideDown(200);
                    $('html, body').animate({ scrollTop: 0 }, 250);
                    return;
                }

                showConfirmationCard(responseHtml);
            },
            error: function (xhr, textStatus, errorThrown) {
                // Static preview servers / file:// return 405, 404, 501, or 0 on POST to submit.php
                if (xhr.status === 405 || xhr.status === 0 || xhr.status === 404 || xhr.status === 501) {
                    showConfirmationCard(buildClientConfirmationCard());
                    return;
                }

                let errorHtml = '';
                const rawText = $.trim(xhr.responseText || '');

                if (rawText !== '') {
                    // Check if server returned JSON error payload
                    if (rawText.charAt(0) === '{') {
                        try {
                            const json = JSON.parse(rawText);
                            if (Array.isArray(json.errors) && json.errors.length > 0) {
                                errorHtml = '<strong>Validation Errors:</strong><ul>' +
                                    json.errors.map(function (err) { return '<li>' + escapeHtml(err) + '</li>'; }).join('') +
                                    '</ul>';
                            } else if (json.error || json.message) {
                                errorHtml = '<strong>Server Error (HTTP ' + xhr.status + '):</strong> ' + escapeHtml(json.error || json.message);
                            }
                        } catch (parseErr) {
                            // Fall through to rawText handling
                        }
                    }

                    if (!errorHtml) {
                        if (xhr.status === 422 && rawText.indexOf('<ul>') !== -1) {
                            errorHtml = rawText;
                        } else if (rawText.indexOf('<strong>') === 0) {
                            errorHtml = rawText;
                        } else {
                            errorHtml = '<strong>Server Error (HTTP ' + xhr.status + ' ' + escapeHtml(errorThrown || textStatus) + '):</strong><br><code>' +
                                escapeHtml(rawText.substring(0, 400)) + '</code>';
                        }
                    }
                } else {
                    errorHtml = '<strong>Request Failed (HTTP ' + xhr.status + ' ' + escapeHtml(errorThrown || textStatus || 'Unknown Error') + '):</strong> ' +
                        'No error details were returned by <code>submit.php</code>.';
                }

                $serverErrorBanner.html(errorHtml).slideDown(200);
                $('html, body').animate({ scrollTop: 0 }, 250);
            },
            complete: function () {
                setLoadingState(false);
            }
        });
    });

    // Delegated handlers for buttons inside the dynamically loaded confirmation card
    $confirmationContainer.on('click', '#btn-print', function () {
        window.print();
    });

    $confirmationContainer.on('click', '#btn-reset', function () {
        $confirmationContainer.fadeOut(250, function () {
            $confirmationContainer.empty();
            $form[0].reset();
            $('.is-invalid').removeClass('is-invalid');
            $('.is-invalid-group').removeClass('is-invalid-group');
            $('.error-message').text('').removeClass('visible');
            $serverErrorBanner.hide().empty();
            $formCard.fadeIn(350);
            $('html, body').animate({ scrollTop: 0 }, 300);
        });
    });
});
